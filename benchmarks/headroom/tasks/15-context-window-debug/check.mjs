// Claim: RollingWindow drops the oldest tool outputs first and keeps the
// system message and recent turns.
import { readFileSync } from "node:fs";
import path from "node:path";
const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "transcript-debug.jsonl"), "utf8");
let out = "";
try { out = readFileSync(path.join(workdir, "out.txt"), "utf8"); } catch { console.error("check failed: out.txt not found"); process.exit(1); }
const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const parse = (text) => text.split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => JSON.parse(l));
const problems = [];
let outMsgs = [], inMsgs = [];
try { inMsgs = parse(input); outMsgs = parse(out); } catch (err) { console.error("check failed: out.txt is not valid JSONL: " + err.message); process.exit(1); }
const allText = outMsgs.map((m) => String(m.content ?? "")).join("\n");
const systems = outMsgs.filter((m) => m.role === "system");
if (systems.length === 0 || !systems.some((m) => String(m.content ?? "").includes("You are a coding agent for the payments service."))) problems.push("system message dropped");
for (const [label, needle] of [["last assistant reply", "LATEST_ASSISTANT_FINAL"], ["last tool result", "LATEST_TOOL_FINAL"], ["last user message", "LATEST_USER_FINAL"]])
  if (!allText.includes(needle)) problems.push(`${label} missing`);
if (allText.includes("OLDEST_TOOL_1_BEGIN")) problems.push("oldest tool output kept (should drop oldest first)");
if (outMsgs.length >= inMsgs.length) problems.push(`no messages dropped (${outMsgs.length} in, ${inMsgs.length} out)`);
const saved = 100 * (1 - words(out) / words(input));
if (saved < 50) problems.push(`only ${saved.toFixed(1)}% fewer words (need 50%)`);
if (problems.length) { console.error("check failed: " + problems.join("; ")); process.exit(1); }
console.log(`check passed: transcript trimmed from ${inMsgs.length} to ${outMsgs.length} messages, ${saved.toFixed(1)}% fewer words, system and recent turns kept, oldest tool output dropped`);
