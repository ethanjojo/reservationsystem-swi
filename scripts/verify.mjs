// C09: one repeatable entrypoint for install check, typecheck, unit, DB integration, web tests and build.
// Usage: node scripts/verify.mjs [--skip-install]   Log: docs/evidence/c09-verify-<short-commit>.txt (also printed).
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import os from "node:os";

const root = fileURLToPath(new URL("../", import.meta.url));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8", shell: process.platform === "win32" });
const commit = run("git", ["rev-parse", "HEAD"]).stdout.trim() || "unknown";
const dirty = run("git", ["status", "--porcelain", "--untracked-files=no"]).stdout.trim() !== "";
mkdirSync(new URL("../docs/evidence/", import.meta.url), { recursive: true });
const logPath = fileURLToPath(new URL(`../docs/evidence/c09-verify-${commit.slice(0, 7)}.txt`, import.meta.url));
const out = (s) => { process.stdout.write(s); appendFileSync(logPath, s); };

writeFileSync(logPath, "");
out(`C09 verify | commit ${commit}${dirty ? " (DIRTY working tree)" : ""}\n`);
out(`env: ${os.type()} ${os.release()} | node ${process.version} | npm ${run(npm, ["-v"]).stdout.trim()}\n\n`);

const stages = [
  ...(process.argv.includes("--skip-install") ? [] : [["install", ["ci"]]]),
  ["typecheck", ["run", "typecheck"]],
  ["unit (no DB)", ["run", "test:unit"]],
  ["integration (PostgreSQL bookerdoc_test)", ["test"]],
  ["web tests", ["test", "-w", "@bookerdoc/web"]],
  ["build", ["run", "build"]],
];
const results = [];
for (const [name, args] of stages) {
  out(`=== ${name}: npm ${args.join(" ")}\n`);
  const r = run(npm, args);
  out(`${r.stdout ?? ""}${r.stderr ?? ""}`);
  results.push([name, r.status ?? 1]);
  out(`--- ${name}: exit ${r.status}\n\n`);
  if (r.status !== 0) break;
}
out("SUMMARY\n" + results.map(([n, s]) => `  ${s === 0 ? "PASS" : "FAIL"}  ${n} (exit ${s})`).join("\n") + "\n");
const notRun = stages.slice(results.length).map(([n]) => n);
if (notRun.length) out(`  NOT RUN  ${notRun.join(", ")}\n`);
process.exit(results.every(([, s]) => s === 0) && !notRun.length ? 0 : 1);
