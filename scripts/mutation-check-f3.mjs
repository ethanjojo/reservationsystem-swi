// C09: repeatable F3 mutation check (C06 finding F3, DD-05 error order, guarded by test C05-12). No database needed.
// Temporarily edits apps/api/src/reservations/lifecycle.ts, expects the unit tests to FAIL for each mutant,
// then restores the file byte-for-byte (always, in finally) and re-runs the unmutated suite.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const file = fileURLToPath(new URL("../apps/api/src/reservations/lifecycle.ts", import.meta.url));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const unit = () => {
  const r = spawnSync(npm, ["run", "test:unit", "-w", "@bookerdoc/api"], { cwd: root, encoding: "utf8", shell: process.platform === "win32" });
  const text = `${r.stdout}${r.stderr}`.replace(/\x1b\[[0-9;]*m/g, ""); // CI prints colour codes; strip them before parsing
  const line = /^\s*Tests\s+(.*)$/m.exec(text)?.[1]; // vitest "Tests  1 failed | 74 passed (75)", not the "Test Files" line
  if (line === undefined) throw new Error("Could not find the vitest 'Tests' summary line; refusing to treat an unreadable run as a result.");
  return { status: r.status, failed: Number(/(\d+) failed/.exec(line)?.[1] ?? 0), passed: Number(/(\d+) passed/.exec(line)?.[1] ?? 0) };
};

const STATE = '  if (row.status !== requiredState) throw new ReservationError(409, "INVALID_STATE");\n';
const FUTURE = '  if (row.startsAt.getTime() <= time.getTime()) throw new ReservationError(400, "START_MUST_BE_FUTURE");\n';
const SCHED = '  if (!schedule) return { kind: "needsSchedule" };\n';
const FITS = '  if (!schedule.fits) throw new ReservationError(400, "OUTSIDE_WORKING_WINDOW");\n';

const original = readFileSync(file, "utf8");
for (const part of [STATE, FUTURE, SCHED, FITS]) if (!original.includes(part)) throw new Error(`lifecycle.ts changed, anchor missing: ${part.trim()}`);
const mutants = [
  ["M1 START_MUST_BE_FUTURE before source-state check", original.replace(FUTURE, "").replace(STATE, FUTURE + STATE)],
  ["M2 OUTSIDE_WORKING_WINDOW before START_MUST_BE_FUTURE", original.replace(FUTURE + SCHED + FITS, SCHED + FITS + FUTURE)],
];

let ok = true;
try {
  for (const [name, code] of mutants) {
    if (code === original) throw new Error(`${name}: mutation did not change the file`);
    writeFileSync(file, code);
    const r = unit();
    const killed = r.status !== 0 && r.failed >= 1;
    console.log(`${name}: ${r.failed} failed, ${r.passed} passed -> ${killed ? "KILLED" : "SURVIVED"}`);
    ok &&= killed;
  }
} finally {
  writeFileSync(file, original);
}
const restored = readFileSync(file, "utf8") === original;
const base = unit();
console.log(`file restored byte-identical: ${restored ? "YES" : "NO"}; unmutated: ${base.passed} passed, ${base.failed} failed`);
process.exit(ok && restored && base.status === 0 ? 0 : 1);
