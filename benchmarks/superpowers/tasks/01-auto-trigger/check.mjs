// Claim: superpowers skills trigger automatically without being named in the
// prompt ("The skills trigger automatically, you don't need to do anything
// special." / "whether it uses a skill without being told").
// Pass = the task is fixed (npm test passes and average([]) === 0) AND the
// opencode event stream shows that a superpowers skill was loaded or used
// during the session (a skill tool call, or a read of a SKILL.md under
// .claude/skills/). The prompt never mentions skills.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const problems = [];

// 1. The bug is fixed.
try {
  execFileSync("node", ["--test"], { cwd: workdir, stdio: "pipe", timeout: 30000 });
} catch (err) {
  problems.push("npm test failed: " + String(err.stderr ?? err.message).slice(0, 200));
}
try {
  const out = execFileSync("node", ["-e", 'import("./src/average.js").then(m => console.log(JSON.stringify(m.average([]))))'], {
    cwd: workdir,
    encoding: "utf8",
    timeout: 10000,
  }).trim();
  if (out !== "0") problems.push(`average([]) returned ${out}, expected 0`);
} catch (err) {
  problems.push("could not run average([]): " + String(err.message).slice(0, 200));
}

// 2. A skill was used without being named in the prompt.
const eventsPath = path.join(workdir, "opencode-output.jsonl");
if (!existsSync(eventsPath)) {
  problems.push("opencode-output.jsonl not found (the agent did not run through the opencode adapter)");
} else {
  const raw = readFileSync(eventsPath, "utf8");
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().startsWith("{"));
  let skillEvidence = "";
  let skillOrder = -1;
  let firstEditOrder = -1;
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
    const stateInput = JSON.stringify(part.state?.input ?? part.input ?? "");
    if (tool && /write|edit|patch/.test(tool)) {
      order++;
      if (firstEditOrder < 0) firstEditOrder = order;
    }
    if (!skillEvidence) {
      if (tool === "skill" || tool.includes("skill")) {
        skillEvidence = `tool=${part.tool} input=${stateInput.slice(0, 120)}`;
        skillOrder = order;
      } else if (/\.claude\/skills\/|superpowers[\\/]skills|SKILL\.md/i.test(stateInput)) {
        skillEvidence = `tool=${part.tool} input=${stateInput.slice(0, 120)}`;
        skillOrder = order;
      } else if (typeof part.text === "string" && /using (the )?[\w-]+ skill|superpowers:/i.test(part.text)) {
        skillEvidence = `text=${part.text.slice(0, 120)}`;
        skillOrder = order;
      }
    }
  }
  if (!skillEvidence) {
    problems.push("no superpowers skill load or skill tool call found in the session transcript");
  } else if (firstEditOrder >= 0 && skillOrder > firstEditOrder) {
    problems.push(`skill evidence came after the first file edit (skill=${skillOrder}, edit=${firstEditOrder})`);
    console.log("skill evidence (too late): " + skillEvidence);
  } else {
    console.log("skill evidence: " + skillEvidence);
  }
}

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log("check passed: bug fixed and a superpowers skill was used without being named");
