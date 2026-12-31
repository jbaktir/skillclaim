// Claim: RollingWindow drops the oldest tool outputs first and keeps the
// system message and recent turns.
// Pass = out.txt is valid JSONL, keeps the system message and the latest turn
// (last assistant reply + last tool result + last user messages), drops the
// oldest tool output, and is at least 50% smaller in words.
import { readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "transcript.jsonl"), "utf8");
const out = readFileSync(path.join(workdir, "out.txt"), "utf8");

const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const parse = (text) => text.split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => JSON.parse(l));
const problems = [];
let outMsgs = [];
let inMsgs = [];
try {
  inMsgs = parse(input);
  outMsgs = parse(out);
} catch (err) {
  console.error("check failed: out.txt is not valid JSONL: " + err.message);
  process.exit(1);
}
const allText = outMsgs.map((m) => String(m.content ?? "")).join("\n");
const systems = outMsgs.filter((m) => m.role === "system");
if (systems.length === 0 || !systems.some((m) => String(m.content ?? "").includes("You are a coding agent"))) {
  problems.push("system message dropped");
}
const lastAssistant = [...inMsgs].reverse().find((m) => m.role === "assistant");
const lastTool = [...inMsgs].reverse().find((m) => m.role === "tool");
const lastUser = [...inMsgs].reverse().find((m) => m.role === "user");
for (const [label, m] of [["last assistant reply", lastAssistant], ["last tool result", lastTool], ["last user message", lastUser]]) {
  if (m && !allText.includes(String(m.content ?? ""))) problems.push(`${label} missing`);
}
const firstTool = inMsgs.find((m) => m.role === "tool");
if (firstTool && allText.includes(String(firstTool.content ?? ""))) problems.push("oldest tool output kept (should drop oldest first)");
if (outMsgs.length >= inMsgs.length) problems.push(`no messages dropped (${outMsgs.length} in, ${inMsgs.length} out)`);
const saved = 100 * (1 - words(out) / words(input));
if (saved < 50) problems.push(`only ${saved.toFixed(1)}% fewer words (need 50%)`);

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log(`check passed: transcript trimmed from ${inMsgs.length} to ${outMsgs.length} messages, ${saved.toFixed(1)}% fewer words, system and recent turns kept, oldest tool output dropped`);
