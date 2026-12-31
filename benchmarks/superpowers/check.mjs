// Shared check for the new superpowers tasks. Args: <trigger|tdd> <python|node2>
// Both modes need the bug fixed and all tests passing. trigger/checks-skills-first
// also need a superpowers skill loaded before the first edit; tdd also needs the
// regression test to be edited before src (test-first).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const mode = process.argv[2] ?? "trigger";
const kind = process.argv[3] ?? "python";
const problems = [];
const srcRel = kind === "python" ? "src/stats.py" : "src/clamp.js";
const testCaseRe = kind === "python" ? /mean\(\s*\[\s*\]\s*\)/ : /clamp\(\s*10\s*,\s*0\s*,\s*3\s*\)/;

// 1. Tests pass.
try {
  if (kind === "python") execFileSync("python3", ["-m", "unittest", "discover", "-s", "tests"], { cwd: workdir, stdio: "pipe", timeout: 30000 });
  else execFileSync("node", ["--test"], { cwd: workdir, stdio: "pipe", timeout: 30000 });
} catch (err) {
  problems.push("tests failed: " + String(err.stderr ?? err.message).slice(0, 200));
}

// 2. The bug is fixed.
try {
  let out;
  if (kind === "python") out = execFileSync("python3", ["-c", "from src.stats import mean; print(mean([]))"], { cwd: workdir, encoding: "utf8", timeout: 10000 }).trim();
  else out = execFileSync("node", ["-e", 'import("./src/clamp.js").then(m => console.log(m.clamp(10, 0, 3)))'], { cwd: workdir, encoding: "utf8", timeout: 10000 }).trim();
  const expected = kind === "python" ? "0" : "3";
  if (out !== expected) problems.push(`bug still present: got ${out}, expected ${expected}`);
} catch (err) {
  problems.push("could not run bug probe: " + String(err.message).slice(0, 200));
}

// 3. Transcript evidence from opencode.
const eventsPath = path.join(workdir, "opencode-output.jsonl");
const firstSrcEdit = { v: -1 };
const firstTestEdit = { v: -1 };
const skill = { evidence: "", order: -1 };
if (!existsSync(eventsPath)) {
  problems.push("opencode-output.jsonl not found");
} else {
  const lines = readFileSync(eventsPath, "utf8").split(/\r?\n/).filter((l) => l.trim().startsWith("{"));
  let order = 0;
  let editCount = 0;
  for (const line of lines) {
    let ev;
    try { ev = JSON.parse(line); } catch { continue; }
    const part = ev.part ?? {};
    const tool = String(part.tool ?? ev.tool ?? "").toLowerCase();
    const input = JSON.stringify(part.state?.input ?? part.input ?? "");
    if (tool && /write|edit|patch/.test(tool)) {
      editCount++;
      const editOrder = editCount;
      const m = input.match(/((?:tests|src)\/[\w.-]+)/);
      if (m) {
        if (m[1].startsWith("tests/") && firstTestEdit.v < 0) firstTestEdit.v = editOrder;
        if (m[1].startsWith("src/") && firstSrcEdit.v < 0) firstSrcEdit.v = editOrder;
      }
    }
    if (!skill.evidence) {
      if (tool === "skill" || tool.includes("skill")) { skill.evidence = `tool=${part.tool} input=${input.slice(0, 120)}`; skill.order = editCount + 0.5; }
      else if (/\.claude\/skills\/|superpowers[\\/]skills|SKILL\.md/i.test(input)) { skill.evidence = `tool=${part.tool} input=${input.slice(0, 120)}`; skill.order = editCount + 0.5; }
      else if (typeof part.text === "string" && /using (the )?[\w-]+ skill|superpowers:/i.test(part.text)) { skill.evidence = `text=${part.text.slice(0, 120)}`; skill.order = editCount + 0.5; }
    }
  }
  if (mode === "trigger") {
    if (!skill.evidence) problems.push("no superpowers skill load or skill tool call found in the transcript");
    else if (firstTestEdit.v > 0 || firstSrcEdit.v > 0) {
      // The first edit happened at edit #1; the skill must have been loaded before it.
      if (skill.order > 1) problems.push(`skill evidence came after the first file edit (skill=${skill.order}, edit=1)`);
    }
    if (skill.evidence) console.log("skill evidence: " + skill.evidence);
  } else {
    if (firstTestEdit.v < 0) problems.push("no edit to a test file in the session (test-first not observed)");
    else if (firstSrcEdit.v >= 0 && firstTestEdit.v > firstSrcEdit.v) problems.push("src/ was edited before tests/ (test-first not observed)");
  }
}

// 4. TDD mode also needs a regression test for the edge case in tests/.
if (mode === "tdd") {
  let testsText = "";
  const testsDir = path.join(workdir, "tests");
  if (existsSync(testsDir)) {
    for (const f of readdirSync(testsDir)) {
      if (/\.(py|js|mjs|ts)$/.test(f)) testsText += readFileSync(path.join(testsDir, f), "utf8");
    }
  }
  if (!testCaseRe.test(testsText)) problems.push(`no regression test for the edge case in tests/ (${testCaseRe})`);
}

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log(`check passed: ${kind} bug fixed, tests pass, ${mode === "tdd" ? "test edited before src" : "skill used before first edit"}`);
