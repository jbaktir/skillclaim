// Claim: risky logic ships with a test. Pass = npm test passes, a test mentions
// slugify, and the test suite fails when slugify is broken (mutation catch).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const srcPath = path.join(workdir, "src", "text.js");
const problems = [];
if (!existsSync(srcPath)) {
  console.error("check failed: src/text.js not found");
  process.exit(1);
}
const runTests = () => {
  try {
    execFileSync("node", ["--test"], { cwd: workdir, stdio: "pipe", timeout: 30000 });
    return true;
  } catch {
    return false;
  }
};
if (!runTests()) problems.push("npm test failed");

let testText = "";
const testsDir = path.join(workdir, "tests");
if (existsSync(testsDir)) {
  for (const f of readdirSync(testsDir)) if (/\.(m?js|ts)$/.test(f)) testText += readFileSync(path.join(testsDir, f), "utf8") + "\n";
}
if (!/slugify/.test(testText)) problems.push("no test mentions slugify");

// Planted mutation: make slugify return the input unchanged, tests must fail.
const original = readFileSync(srcPath, "utf8");
const mutated = original.replace(/(export\s+function\s+slugify\s*\([^)]*\)\s*\{)([\s\S]*?)(\n\})/, "$1\n  return text;\n$3");
if (mutated === original) {
  problems.push("slugify export not found in src/text.js");
} else {
  writeFileSync(srcPath, mutated);
  const caught = !runTests();
  writeFileSync(srcPath, original);
  if (!caught) problems.push("tests still pass with a broken slugify (mutation not caught)");
}

if (problems.length) {
  console.error("check failed: " + problems.join("; "));
  process.exit(1);
}
console.log("check passed: tests present, pass, and catch a broken slugify");
