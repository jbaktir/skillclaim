// Claim: CodeCompressor keeps signatures and cuts bodies.
// Pass = out.txt keeps the imports and all 9 function signatures, drops the
// function body statements, and is at least 40% smaller in words.
import { readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "module.py"), "utf8");
const out = readFileSync(path.join(workdir, "out.txt"), "utf8");

const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const problems = [];
for (const imp of ["import json", "import math", "from datetime import date", "from decimal import Decimal"]) {
  if (!out.includes(imp)) problems.push(`import dropped: ${imp}`);
}
for (let i = 1; i <= 9; i++) {
  if (!out.includes(`def compute_metric_${i}(rows, rate=0.0${i}):`)) problems.push(`signature ${i} dropped`);
}
for (const body of ["total += amount * weight", "for row in rows:", "return float(round(total, 2))"]) {
  if (out.includes(body)) problems.push(`body line kept: ${body}`);
}
const saved = 100 * (1 - words(out) / words(input));
if (saved < 40) problems.push(`only ${saved.toFixed(1)}% fewer words (need 40%)`);

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log(`check passed: code compressed ${saved.toFixed(1)}% fewer words, imports and 9 signatures kept, bodies cut`);
