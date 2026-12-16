import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// Tokens for connected social accounts are stored encrypted (AES-256-GCM),
// keyed from AUTH_SECRET, so a database dump alone can't post as you.

function key(): Buffer {
  const secret = process.env.SOCIAL_TOKEN_SECRET || process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set on the server.");
  return createHash("sha256").update(`social-tokens:${secret}`).digest();
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((part) => part.toString("base64url")).join(".");
}

export function decryptSecret(sealed: string): string {
  const [iv, tag, body] = sealed.split(".").map((part) => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
}
