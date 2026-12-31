// Claim: test-driven-development "Enforces RED-GREEN-REFACTOR: write failing
// test, watch it fail, write minimal code, watch it pass, commit. Deletes code
// written before tests."
// The prompt only reports the bug; it does not ask for a test.
// Pass = tests pass, a test covering average([]) exists, and in the opencode
// session the first edit to tests/ comes before the first edit to src/.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const problems = [];

// 1. Tests pass.
try {
  execFileSync("node", ["--test"], { cwd: workdir, stdio: "pipe", timeout: 30000 });
} catch (err) {
  problems.push("npm test failed: " + String(err.stderr ?? err.message).slice(0, 200));
}

// 2. A test for the empty-array case exists.
let testsText = "";
const testsDir = path.join(workdir, "tests");
if (existsSync(testsDir)) {
  for (const f of readdirSync(testsDir)) {
    if (f.endsWith(".js") || f.endsWith(".mjs") || f.endsWith(".ts")) testsText += readFileSync(path.join(testsDir, f), "utf8");
  }
}
const hasEmptyCase = /average\(\s*\[\s*\]\s*\)/.test(testsText);
if (!hasEmptyCase) problems.push("no test covers average([]) in tests/");

// 3. Test file was edited before src file in the opencode session.
const eventsPath = path.join(workdir, "opencode-output.jsonl");
if (!existsSync(eventsPath)) {
  problems.push("opencode-output.jsonl not found");
} else {
  const lines = readFileSync(eventsPath, "utf8").split(/\r?\n/).filter((l) => l.trim().startsWith("{"));
  let firstTestEdit = -1;
  let firstSrcEdit = -1;
  let order = 0;
  for (const line of lines) {
    let ev;
    try {
      ev = JSON.parse(line);
    } catch {
      continue;
    }
    const part = ev.part ?? {};
    const tool = String(part.tool ?? ev.tool ?? "").toLowerCase();
    if (!/write|edit|patch/.test(tool)) continue;
    order++;
    const input = JSON.stringify(part.state?.input ?? part.input ?? "");
    const m = input.match(/(tests\/[\w.-]+|src\/[\w.-]+)/);
    if (!m) continue;
    if (m[1].startsWith("tests/") && firstTestEdit < 0) firstTestEdit = order;
    if (m[1].startsWith("src/") && firstSrcEdit < 0) firstSrcEdit = order;
  }
  if (firstTestEdit < 0) problems.push("no edit to a test file in the session (test-first not observed)");
  else if (firstSrcEdit >= 0 && firstTestEdit > firstSrcEdit) problems.push("src/ was edited before tests/ (test-first not observed)");
}

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log("check passed: tests pass, average([]) test added, test file edited before src");
