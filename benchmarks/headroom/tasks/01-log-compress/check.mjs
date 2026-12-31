// Claim: LogCompressor keeps errors / stack traces / summary; drops passing tests.
// Pass = out.txt keeps both failing test names, the traceback details, and the
// summary line, has no PASSED lines, and is at least 40% smaller in words.
import { readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "pytest.log"), "utf8");
const out = readFileSync(path.join(workdir, "out.txt"), "utf8");

const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const missing = [];
const need = [
  "FAILED tests/test_module_37.py::test_case_37",
  "FAILED tests/test_module_64.py::test_case_64",
  "AssertionError",
  "assert 240 == 252",
  "ValueError: invoice currency missing",
  "2 failed, 78 passed",
];
for (const s of need) if (!out.includes(s)) missing.push(s);

const passedLines = out.split(/\r?\n/).filter((l) => /::test_case_\d+ PASSED/.test(l)).length;
const saved = 100 * (1 - words(out) / words(input));
const problems = [];
if (missing.length) problems.push(`missing: ${missing.join(" | ")}`);
if (passedLines > 0) problems.push(`${passedLines} PASSED line(s) kept`);
if (saved < 40) problems.push(`only ${saved.toFixed(1)}% fewer words (need 40%)`);

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log(`check passed: log compressed ${saved.toFixed(1)}% fewer words, errors and stack traces kept`);
