import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "./crypto";

// Tables are created on first use, the same way the portal creates its chat
// table, so no migration step is needed. All three are new; nothing existing
// is altered.

export type SocialPlatform = "facebook" | "instagram" | "linkedin" | "x" | "youtube";
export type OAuthProvider = "linkedin" | "x" | "youtube";

let ensured = false;

export async function ensureSocialTables() {
  if (ensured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SocialConnection" (
      "provider" TEXT PRIMARY KEY,
      "accountId" TEXT NOT NULL DEFAULT '',
      "accountName" TEXT NOT NULL DEFAULT '',
      "accessToken" TEXT NOT NULL,
      "refreshToken" TEXT,
      "expiresAt" TIMESTAMPTZ,
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SocialPost" (
      "id" SERIAL PRIMARY KEY,
      "body" TEXT NOT NULL DEFAULT '',
      "link" TEXT,
      "mediaUrl" TEXT,
      "mediaType" TEXT,
      "platforms" TEXT NOT NULL,
      "scheduledAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "status" TEXT NOT NULL DEFAULT 'queued',
      "results" TEXT NOT NULL DEFAULT '{}',
      "createdBy" TEXT NOT NULL DEFAULT '',
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "SocialPost_due_idx" ON "SocialPost"("status", "scheduledAt")`);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SocialMedia" (
      "id" TEXT PRIMARY KEY,
      "mimeType" TEXT NOT NULL,
      "data" BYTEA NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);
  ensured = true;
}

/* ---------- Connections (OAuth tokens, encrypted) ---------- */

export type Connection = {
  provider: OAuthProvider;
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
};

type ConnectionRow = {
  provider: string;
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
};

export async function getConnection(provider: OAuthProvider): Promise<Connection | null> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<ConnectionRow[]>`SELECT * FROM "SocialConnection" WHERE "provider" = ${provider}`;
  const row = rows[0];
  if (!row) return null;
  return {
    provider,
    accountId: row.accountId,
    accountName: row.accountName,
    accessToken: decryptSecret(row.accessToken),
    refreshToken: row.refreshToken ? decryptSecret(row.refreshToken) : null,
    expiresAt: row.expiresAt,
  };
}

export async function saveConnection(connection: Connection) {
  await ensureSocialTables();
  const access = encryptSecret(connection.accessToken);
  const refresh = connection.refreshToken ? encryptSecret(connection.refreshToken) : null;
  await prisma.$executeRaw`
    INSERT INTO "SocialConnection" ("provider", "accountId", "accountName", "accessToken", "refreshToken", "expiresAt", "updatedAt")
    VALUES (${connection.provider}, ${connection.accountId}, ${connection.accountName}, ${access}, ${refresh}, ${connection.expiresAt}, NOW())
    ON CONFLICT ("provider") DO UPDATE SET
      "accountId" = EXCLUDED."accountId",
      "accountName" = EXCLUDED."accountName",
      "accessToken" = EXCLUDED."accessToken",
      "refreshToken" = COALESCE(EXCLUDED."refreshToken", "SocialConnection"."refreshToken"),
      "expiresAt" = EXCLUDED."expiresAt",
      "updatedAt" = NOW()`;
}

export async function deleteConnection(provider: OAuthProvider) {
  await ensureSocialTables();
  await prisma.$executeRaw`DELETE FROM "SocialConnection" WHERE "provider" = ${provider}`;
}

/* ---------- Posts ---------- */

export type PlatformResult = {
  status: "published" | "scheduled" | "processing" | "failed";
  id?: string;
  url?: string;
  error?: string;
  containerId?: string;
};

export type SocialPostRecord = {
  id: number;
  body: string;
  link: string | null;
  mediaUrl: string | null;
  mediaType: "image" | "video" | null;
  platforms: SocialPlatform[];
  scheduledAt: string;
  status: string;
  results: Partial<Record<SocialPlatform, PlatformResult>>;
  createdAt: string;
};

type PostRow = {
  id: number;
  body: string;
  link: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  platforms: string;
  scheduledAt: Date;
  status: string;
  results: string;
  createdAt: Date;
};

function toRecord(row: PostRow): SocialPostRecord {
  let results: SocialPostRecord["results"] = {};
  try {
    results = JSON.parse(row.results || "{}");
  } catch {
    results = {};
  }
  return {
    id: row.id,
    body: row.body,
    link: row.link,
    mediaUrl: row.mediaUrl,
    mediaType: row.mediaType === "image" || row.mediaType === "video" ? row.mediaType : null,
    platforms: row.platforms.split(",").filter(Boolean) as SocialPlatform[],
    scheduledAt: row.scheduledAt.toISOString(),
    status: row.status,
    results,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function createPost(input: {
  body: string;
  link: string | null;
  mediaUrl: string | null;
  mediaType: "image" | "video" | null;
  platforms: SocialPlatform[];
  scheduledAt: Date;
  createdBy: string;
}): Promise<SocialPostRecord> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<PostRow[]>`
    INSERT INTO "SocialPost" ("body", "link", "mediaUrl", "mediaType", "platforms", "scheduledAt", "createdBy")
    VALUES (${input.body}, ${input.link}, ${input.mediaUrl}, ${input.mediaType}, ${input.platforms.join(",")}, ${input.scheduledAt}, ${input.createdBy})
    RETURNING *`;
  return toRecord(rows[0]);
}

export async function listPosts(limit = 50): Promise<SocialPostRecord[]> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<PostRow[]>`SELECT * FROM "SocialPost" ORDER BY "scheduledAt" DESC LIMIT ${limit}`;
  return rows.map(toRecord);
}

export async function getPost(id: number): Promise<SocialPostRecord | null> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<PostRow[]>`SELECT * FROM "SocialPost" WHERE "id" = ${id}`;
  return rows[0] ? toRecord(rows[0]) : null;
}

/** Claims due posts so two runs never publish the same post twice. */
export async function claimDuePosts(limit = 10): Promise<SocialPostRecord[]> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<PostRow[]>`
    UPDATE "SocialPost" SET "status" = 'publishing', "updatedAt" = NOW()
    WHERE "id" IN (
      SELECT "id" FROM "SocialPost"
      WHERE ("status" = 'queued' AND "scheduledAt" <= NOW())
         OR ("status" = 'processing')
         OR ("status" = 'publishing' AND "updatedAt" < NOW() - INTERVAL '15 minutes')
      ORDER BY "scheduledAt" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING *`;
  return rows.map(toRecord);
}

export async function claimPost(id: number): Promise<SocialPostRecord | null> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<PostRow[]>`
    UPDATE "SocialPost" SET "status" = 'publishing', "updatedAt" = NOW()
    WHERE "id" = ${id} AND "status" IN ('queued', 'processing')
    RETURNING *`;
  return rows[0] ? toRecord(rows[0]) : null;
}

export async function finishPost(id: number, status: string, results: SocialPostRecord["results"]) {
  await prisma.$executeRaw`
    UPDATE "SocialPost" SET "status" = ${status}, "results" = ${JSON.stringify(results)}, "updatedAt" = NOW()
    WHERE "id" = ${id}`;
}

export async function cancelPost(id: number): Promise<boolean> {
  await ensureSocialTables();
  const count = await prisma.$executeRaw`
    UPDATE "SocialPost" SET "status" = 'cancelled', "updatedAt" = NOW()
    WHERE "id" = ${id} AND "status" = 'queued'`;
  return count > 0;
}

/* ---------- Media (images uploaded from the portal) ---------- */

export async function saveMedia(mimeType: string, data: Buffer): Promise<string> {
  await ensureSocialTables();
  const id = randomBytes(18).toString("base64url");
  await prisma.$executeRaw`INSERT INTO "SocialMedia" ("id", "mimeType", "data") VALUES (${id}, ${mimeType}, ${data})`;
  return id;
}

export async function readMedia(id: string): Promise<{ mimeType: string; data: Buffer } | null> {
  await ensureSocialTables();
  const rows = await prisma.$queryRaw<{ mimeType: string; data: Buffer }[]>`
    SELECT "mimeType", "data" FROM "SocialMedia" WHERE "id" = ${id}`;
  return rows[0] || null;
}
