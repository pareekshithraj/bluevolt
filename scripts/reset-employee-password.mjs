#!/usr/bin/env node
// Set a new password for one employee portal account.
//
// Usage (PowerShell, from the project folder):
//   $env:DATABASE_URL = "<connection string from Vercel or Supabase>"
//   node scripts/reset-employee-password.mjs pareekshithraj@schools24.in
//
// - The password is typed with hidden input and never printed.
// - Shows the account it found and asks before changing anything.
// - Updates exactly one row, matched by the full email address.
// - If the email isn't found, lists accounts with a similar email.

import { randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline";
import pg from "pg";

const email = (process.argv[2] || "").trim().toLowerCase();
const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();

if (!email) {
  console.error("Usage: node scripts/reset-employee-password.mjs <email>");
  process.exit(1);
}
if (!url) {
  console.error('Set the database first:  $env:DATABASE_URL = "postgresql://..."');
  process.exit(1);
}

// Same format the portal uses (src/lib/employee/password.ts).
function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

// Line reader that works both in a real terminal (hidden password typing)
// and with piped input.
import { Writable } from "node:stream";

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const rl = readline.createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
const lines = [];
const waiting = [];
let closed = false;
rl.on("line", (line) => (waiting.length ? waiting.shift()(line) : lines.push(line)));
rl.on("close", () => {
  closed = true;
  while (waiting.length) waiting.shift()("");
});

function nextLine() {
  if (lines.length) return Promise.resolve(lines.shift());
  if (closed) return Promise.resolve("");
  return new Promise((resolve) => waiting.push(resolve));
}

async function ask(question) {
  process.stdout.write(question);
  return nextLine();
}

async function askHidden(question) {
  process.stdout.write(question);
  muted = true;
  const answer = await nextLine();
  muted = false;
  if (process.stdin.isTTY) process.stdout.write("\n");
  return answer;
}

function connectionConfig(connectionString) {
  let host = "";
  let clean = connectionString;
  try {
    const parsed = new URL(connectionString);
    host = parsed.hostname;
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("pgbouncer");
    parsed.searchParams.delete("connection_limit");
    clean = parsed.toString();
  } catch {
    // leave as is
  }
  const local = ["localhost", "127.0.0.1", "::1"].includes(host);
  return { connectionString: clean, ssl: local ? false : { rejectUnauthorized: false }, host };
}

const config = connectionConfig(url);
const db = new pg.Client({ connectionString: config.connectionString, ssl: config.ssl });

try {
  await db.connect();
  console.log(`Connected to ${config.host || "database"}.`);

  const found = await db.query(
    `SELECT id, name, email, role, status FROM "EmployeeUser" WHERE lower(email) = $1`,
    [email],
  );

  if (found.rowCount !== 1) {
    const local = email.split("@")[0];
    const similar = await db.query(
      `SELECT email, role FROM "EmployeeUser" WHERE lower(email) LIKE $1 ORDER BY email LIMIT 10`,
      [`%${local}%`],
    );
    console.log(`No account with the email ${email}.`);
    if (similar.rowCount) {
      console.log("Accounts with a similar email:");
      for (const row of similar.rows) console.log(`  ${row.email}  (${row.role})`);
    }
    process.exitCode = 1;
  } else {
    const user = found.rows[0];
    console.log(`Found: ${user.name} <${user.email}>, role ${user.role}, status ${user.status}.`);

    const first = await askHidden("New password (min 8 characters): ");
    if (first.length < 8) throw new Error("Password must be at least 8 characters.");
    if (first === "abc123") throw new Error("Choose something other than the default password.");
    const second = await askHidden("Type it again: ");
    if (first !== second) throw new Error("The two passwords don't match. Nothing changed.");

    const confirm = (await ask(`Set this as the new password for ${user.email}? (y/N) `)).trim().toLowerCase();
    if (confirm !== "y") {
      console.log("Cancelled. Nothing changed.");
    } else {
      const result = await db.query(
        `UPDATE "EmployeeUser" SET password = $1, "updatedAt" = NOW() WHERE id = $2`,
        [hashPassword(first), user.id],
      );
      console.log(result.rowCount === 1 ? "Password updated. Sign in with it now." : "Nothing was updated.");
    }
  }
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  rl.close();
  await db.end().catch(() => {});
}
