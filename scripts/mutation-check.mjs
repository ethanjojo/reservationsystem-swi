// C09: repeatable F1 mutation check (C06 finding F1). Test DB only.
// Replaces reservation_no_overlap with the '[]' mutant, expects the API integration suite to FAIL
// (>=2 failing tests), then restores '[)' and verifies it with pg_get_constraintdef.
// F3 mutants M1/M2 edit lifecycle.ts and stay manual (see docs/evidence/c07-c06-findings-verification.txt).
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { config } from "dotenv";

const root = fileURLToPath(new URL("../", import.meta.url));
config({ path: new URL("../.env", import.meta.url), quiet: true });
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("TEST_DATABASE_URL is required.");
const target = new URL(url);
if (target.pathname !== "/bookerdoc_test") throw new Error("Mutation check runs only on bookerdoc_test.");
if (process.env.DATABASE_URL) {
  const dev = new URL(process.env.DATABASE_URL);
  if (dev.hostname === target.hostname && (dev.port || "5432") === (target.port || "5432") && dev.pathname === target.pathname)
    throw new Error("TEST_DATABASE_URL must not point to the development database.");
}
const { Client } = createRequire(new URL("../apps/api/package.json", import.meta.url))("pg");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const sh = (args) => spawnSync(npm, args, { cwd: root, encoding: "utf8", shell: process.platform === "win32",
  env: { ...process.env, DATABASE_URL: url, TEST_DATABASE_URL: url } });
const ddl = (range) => `ALTER TABLE "Reservation" DROP CONSTRAINT reservation_no_overlap;
  ALTER TABLE "Reservation" ADD CONSTRAINT reservation_no_overlap EXCLUDE USING gist
  ("doctorId" WITH =, tstzrange("startsAt", "endsAt", '${range}') WITH &&) WHERE ("status" = 'CONFIRMED')`;

sh(["run", "db:migrate", "-w", "@bookerdoc/api"]);
const db = new Client({ connectionString: url }); await db.connect();
let killed = false, restored = false;
try {
  await db.query(ddl("[]"));
  const r = sh(["run", "test:integration", "-w", "@bookerdoc/api"]);
  const text = `${r.stdout}${r.stderr}`;
  console.log(text.split("\n").filter(l => /×|FAIL|Tests /.test(l)).join("\n"));
  killed = r.status !== 0 && (Number(/(\d+) failed/.exec(text)?.[1] ?? 0) >= 2);
} finally {
  await db.query(ddl("[)"));
  const def = (await db.query("SELECT pg_get_constraintdef(oid) AS d FROM pg_constraint WHERE conname='reservation_no_overlap'")).rows[0]?.d ?? "";
  restored = def.includes("'[)'");
  console.log(`constraint after restore: ${def}`);
  await db.end();
}
console.log(`F1 mutant killed (>=2 failing tests): ${killed ? "YES" : "NO"}; constraint restored: ${restored ? "YES" : "NO"}`);
process.exit(killed && restored ? 0 : 1);
