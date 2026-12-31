#!/usr/bin/env node
// Checks for the Serena benchmark. Modes:
//   lookup    Serena symbol lookup tool was used and the answer names src/cart.py and line 1
//   rename    Serena rename tool was used; tests pass; calc_tax is gone and compute_tax is used in both files
//   languages the pinned docs list at least 40 languages
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const mode = process.argv[2] ?? "";
const metaPath = path.join(workdir, "meta.json");
if (!existsSync(metaPath)) {
  console.error("check failed: meta.json not found");
  process.exit(1);
}
const m = JSON.parse(readFileSync(metaPath, "utf8"));
const fail = (msg) => {
  console.error("check failed: " + msg);
  process.exit(1);
};

if (mode === "lookup") {
  if (m.agentExit !== 0) fail("opencode did not exit 0");
  if (!Array.isArray(m.serenaCalls) || !m.serenaCalls.some((t) => /find_symbol|repl/.test(t))) fail("Serena symbol lookup tool was not used");
  const text = String(m.finalText ?? "").toLowerCase();
  if (!text.includes("cart.py")) fail("answer does not name src/cart.py");
  if (!/line\s*(\**1\**|0)\b/.test(text) && !/\b1\b/.test(text)) fail("answer does not give line 1");
  console.log(`ok: Serena used (${m.serenaCalls.join(",")}), files read ${m.filesRead}, read bytes ${m.readBytes}`);
} else if (mode === "rename") {
  if (m.agentExit !== 0) fail("opencode did not exit 0");
  if (!Array.isArray(m.serenaCalls) || !m.serenaCalls.some((t) => /rename|repl/.test(t))) fail("Serena rename tool was not used");
  let testOk = false;
  try {
    execFileSync("python3", ["-m", "pytest", "-q"], { cwd: workdir, stdio: "pipe", timeout: 60000 });
    testOk = true;
  } catch {
    testOk = false;
  }
  if (!testOk) fail("pytest failed after rename");
  const files = [];
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      if (f === "__pycache__" || f === ".pytest_cache" || f === ".git") continue;
      const p = path.join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".py")) files.push(p);
    }
  };
  walk(workdir);
  const all = files.map((f) => ({ f, text: readFileSync(f, "utf8") }));
  if (all.some((x) => /calc_tax\b/.test(x.text))) fail("old name calc_tax still present");
  const cart = all.find((x) => x.f.endsWith(path.join("src", "cart.py")))?.text ?? "";
  const api = all.find((x) => x.f.endsWith(path.join("src", "api.py")))?.text ?? "";
  if (!/def compute_tax\b/.test(cart)) fail("compute_tax not defined in src/cart.py");
  if (!/compute_tax\b/.test(api)) fail("src/api.py does not use compute_tax");
  console.log(`ok: renamed, pytest passes, files read ${m.filesRead}, read bytes ${m.readBytes}`);
} else if (mode === "languages") {
  if (m.tool !== "serena" || m.languageCount < 40) fail(`documented language count ${m.languageCount} is below 40 (docFound=${m.docFound})`);
  console.log(`ok: ${m.languageCount} documented languages in ${m.docBytes} bytes`);
} else {
  fail("unknown mode " + mode);
}
