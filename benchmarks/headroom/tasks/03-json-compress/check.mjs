// Claim: SmartCrusher picks the most informative rows from a JSON array.
// Pass = out.txt is valid JSON (after an optional header line), keeps at most
// 60 rows (claim: "~50 most informative rows"), keeps all 4 error rows, and is
// at least 60% smaller in words.
import { readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "results.json"), "utf8");
const out = readFileSync(path.join(workdir, "out.txt"), "utf8");

const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const problems = [];
let rows = null;
const jsonStart = out.indexOf("[");
if (jsonStart < 0) {
  problems.push("no JSON array in out.txt");
} else {
  try {
    rows = JSON.parse(out.slice(jsonStart));
  } catch (err) {
    problems.push("out.txt is not valid JSON: " + err.message);
  }
}
if (Array.isArray(rows)) {
  if (rows.length > 60) problems.push(`${rows.length} rows kept (max 60)`);
  const errorIds = rows.filter((r) => r && r.status === 500).map((r) => r.id);
  for (const id of [17, 88, 142, 193]) if (!errorIds.includes(id)) problems.push(`error row id ${id} dropped`);
}
const saved = 100 * (1 - words(out) / words(input));
if (saved < 60) problems.push(`only ${saved.toFixed(1)}% fewer words (need 60%)`);

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log(`check passed: JSON cut to ${rows.length} rows, ${saved.toFixed(1)}% fewer words, all error rows kept`);
