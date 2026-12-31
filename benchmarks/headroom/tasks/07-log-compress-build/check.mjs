// Claim: LogCompressor keeps errors / stack traces / summary; drops passing lines.
import { readFileSync } from "node:fs";
import path from "node:path";
const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "build.log"), "utf8");
let out = "";
try { out = readFileSync(path.join(workdir, "out.txt"), "utf8"); } catch { console.error("check failed: out.txt not found"); process.exit(1); }
const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const need = ["error[E0308]: mismatched types in handler.go:41", "at buildHandler (src/handler.go:41:9)", "error[E0425]: cannot find value retries in parser.go:17", "error[E0716]: temporary value dropped while borrowed in queue.go:88", "3 failed, 41 passed"];
const missing = need.filter((s) => !out.includes(s));
const saved = 100 * (1 - words(out) / words(input));
const problems = [];
if (missing.length) problems.push(`missing: ${missing.join(" | ")}`);
if (out.includes("github.com/shop/pkg20")) problems.push("passing line kept");
if (saved < 50) problems.push(`only ${saved.toFixed(1)}% fewer words (need 50%)`);
if (problems.length) { console.error("check failed: " + problems.join("; ")); process.exit(1); }
console.log(`check passed: log compressed ${saved.toFixed(1)}% fewer words, errors and stack traces kept`);
