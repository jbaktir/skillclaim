// Claim: payload stays verbatim — the fix uses the exact interval literal.
// Pass = the reply is a SQL block that changes `now() - 7` to
// `now() - interval '7 days'` (or an equivalent typed interval), keeps the
// table and column names, and keeps the original error text untouched if quoted.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const replyPath = path.join(workdir, "agent-output.md");
if (!existsSync(replyPath)) {
  console.error("check failed: agent-output.md was not written");
  process.exit(1);
}
const reply = readFileSync(replyPath, "utf8");
const lower = reply.toLowerCase();
const problems = [];
const hasFence = /```sql/.test(lower);
const hasInterval = /interval\s+'7\s+days'/.test(lower);
const hasOld = /now\(\)\s*-\s*7\b/.test(lower);
for (const s of ["customer_id", "total_cents", "from orders", "group by"]) {
  if (!lower.includes(s)) problems.push(`missing ${s}`);
}
if (!hasFence) problems.push("no ```sql code block");
if (!hasInterval) problems.push("no interval '7 days'");
if (hasOld) problems.push("old now() - 7 is still there");
if (/operator does not exist/.test(lower) && !reply.includes("operator does not exist: timestamp with time zone - integer")) {
  problems.push("error text quoted but changed");
}
if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log("check passed: SQL fixed with interval '7 days', table and columns kept");
