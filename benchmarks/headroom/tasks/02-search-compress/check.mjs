// Claim: SearchCompressor does BM25-style relevance selection over grep output.
// Pass = out.txt keeps every relevant line (refresh_auth_token, token_expired,
// TokenRefreshError), has at most 60 lines, and is at least 50% smaller in words.
import { readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "grep.out"), "utf8");
const out = readFileSync(path.join(workdir, "out.txt"), "utf8");

const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const outLines = out.split(/\r?\n/).filter(Boolean);
const relevant = input.split(/\r?\n/).filter((l) => /refresh_auth_token|token_expired|TokenRefreshError/.test(l));
const missing = relevant.filter((l) => !out.includes(l.split(":").slice(0, 2).join(":") + ":") || !out.includes(l.trim()));
const saved = 100 * (1 - words(out) / words(input));
const problems = [];
if (relevant.length !== 8) problems.push(`fixture has ${relevant.length} relevant lines, expected 8`);
if (missing.length) problems.push(`${missing.length} of ${relevant.length} relevant lines dropped`);
if (outLines.length > 60) problems.push(`${outLines.length} lines kept (max 60)`);
if (saved < 50) problems.push(`only ${saved.toFixed(1)}% fewer words (need 50%)`);

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log(`check passed: search compressed ${saved.toFixed(1)}% fewer words, all ${relevant.length} relevant lines kept`);
