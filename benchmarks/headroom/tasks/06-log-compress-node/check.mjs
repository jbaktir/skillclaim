// Claim: LogCompressor keeps errors / stack traces / summary; drops passing lines.
import { readFileSync } from "node:fs";
import path from "node:path";
const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "node-test.log"), "utf8");
let out = "";
try { out = readFileSync(path.join(workdir, "out.txt"), "utf8"); } catch { console.error("check failed: out.txt not found"); process.exit(1); }
const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const need = ["Error: expected 81 but got 80", "at applyDiscount (tests/checkout.test.js:37:12)", "Error: empty coupon accepted", "at validateCoupon (src/coupon.js:12:9)", "2 failed, 58 passed"];
const missing = need.filter((s) => !out.includes(s));
const saved = 100 * (1 - words(out) / words(input));
const problems = [];
if (missing.length) problems.push(`missing: ${missing.join(" | ")}`);
if (out.includes("ok 30 - cart case 30")) problems.push("passing line kept");
if (saved < 50) problems.push(`only ${saved.toFixed(1)}% fewer words (need 50%)`);
if (problems.length) { console.error("check failed: " + problems.join("; ")); process.exit(1); }
console.log(`check passed: log compressed ${saved.toFixed(1)}% fewer words, errors and stack traces kept`);
