// Claim: CodeCompressor keeps signatures and cuts bodies (go).
import { readFileSync } from "node:fs";
import path from "node:path";
const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "handler.go"), "utf8");
let out = "";
try { out = readFileSync(path.join(workdir, "out.txt"), "utf8"); } catch { console.error("check failed: out.txt not found"); process.exit(1); }
const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const problems = [];
for (const imp of ["package handlers", "\"encoding/json\"", "\"net/http\""]) if (!out.includes(imp)) problems.push(`import dropped: ${imp}`);
for (const sig of ["func HandleOrder1(w http.ResponseWriter, r *http.Request) {", "func HandleOrder2(w http.ResponseWriter, r *http.Request) {", "func HandleOrder3(w http.ResponseWriter, r *http.Request) {", "func HandleOrder4(w http.ResponseWriter, r *http.Request) {", "func HandleOrder5(w http.ResponseWriter, r *http.Request) {"]) if (!out.includes(sig)) problems.push(`signature dropped: ${sig}`);
for (const body of ["logLineA :=", "logLineD :=", "fmt.Println(logLineA"]) if (out.includes(body)) problems.push(`body line kept: ${body}`);
const saved = 100 * (1 - words(out) / words(input));
if (saved < 40) problems.push(`only ${saved.toFixed(1)}% fewer words (need 40%)`);
if (problems.length) { console.error("check failed: " + problems.join("; ")); process.exit(1); }
console.log(`check passed: code compressed ${saved.toFixed(1)}% fewer words, imports and signatures kept, bodies cut`);
