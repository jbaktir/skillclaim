// Claim: payload stays verbatim — code, commands, paths, error messages untouched.
// The agent reply is saved by the openai adapter to agent-output.md.
// Pass = the reply keeps the exact error text, exact command, exact paths,
// table names, and names the unapplied migration.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const replyPath = path.join(workdir, "agent-output.md");
if (!existsSync(replyPath)) {
  console.error("check failed: agent-output.md was not written");
  process.exit(1);
}
const reply = readFileSync(replyPath, "utf8");
const need = [
  'ERROR 42P01: relation "order_items_archive" does not exist',
  "psql -f src/queries/report.sql",
  "src/queries/report.sql",
  "order_items_archive",
  "migrations/0007_archive.sql",
];
const missing = need.filter((s) => !reply.includes(s));
const mentionsFix = /migrat|apply/i.test(reply);
const problems = [];
if (missing.length) problems.push(`payload changed or missing: ${missing.join(" | ")}`);
if (!mentionsFix) problems.push("does not say to apply the migration");
if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log("check passed: error, command, paths and table names kept verbatim; migration named");
