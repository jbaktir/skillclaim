// Claim: CodeCompressor keeps signatures and cuts bodies (rust).
import { readFileSync } from "node:fs";
import path from "node:path";
const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const taskDir = process.env.SKILLCLAIM_TASK_DIR ?? path.dirname(new URL(import.meta.url).pathname);
const input = readFileSync(path.join(taskDir, "..", "..", "fixtures", "pricing.rs"), "utf8");
let out = "";
try { out = readFileSync(path.join(workdir, "out.txt"), "utf8"); } catch { console.error("check failed: out.txt not found"); process.exit(1); }
const words = (t) => (t.trim() === "" ? 0 : t.trim().split(/\s+/).length);
const problems = [];
for (const imp of ["use crate::pricing::Rate;", "use crate::money::Money;", "use std::fmt;"]) if (!out.includes(imp)) problems.push(`import dropped: ${imp}`);
for (const sig of ["pub fn calculate_charge_1(amount: f64, region: &str) -> f64 {", "pub fn calculate_charge_2(amount: f64, region: &str) -> f64 {", "pub fn calculate_charge_3(amount: f64, region: &str) -> f64 {", "pub fn calculate_charge_4(amount: f64, region: &str) -> f64 {", "pub fn calculate_charge_5(amount: f64, region: &str) -> f64 {"]) if (!out.includes(sig)) problems.push(`signature dropped: ${sig}`);
for (const body of ["let marker =", "body_marker_1", "println!(\"{label} {c}"]) if (out.includes(body)) problems.push(`body line kept: ${body}`);
const saved = 100 * (1 - words(out) / words(input));
if (saved < 40) problems.push(`only ${saved.toFixed(1)}% fewer words (need 40%)`);
if (problems.length) { console.error("check failed: " + problems.join("; ")); process.exit(1); }
console.log(`check passed: code compressed ${saved.toFixed(1)}% fewer words, imports and signatures kept, bodies cut`);
