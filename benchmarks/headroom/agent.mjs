#!/usr/bin/env node
// Deterministic local "agent" for the headroom benchmark. It does not call a
// model. Without the skill it copies the tool output into out.txt. With the
// skill it runs the skill's own helper script for that content type.
//
// Tokens are measured as whitespace-split words, a neutral proxy that does not
// use the skill's own chars/4 estimator.
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, "fixtures");
const prompt = process.env.SKILLCLAIM_PROMPT ?? "";
const withSkill = process.env.SKILLCLAIM_WITH_SKILL === "1";
const skillDir = process.env.SKILLCLAIM_SKILL_DIR ?? "";
const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();

function words(text) {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

const tasks = [
  { id: "log", match: /pytest\.log/, fixture: "pytest.log", script: ["scripts/log_compressor.py", "pytest.log"] },
  { id: "search", match: /grep\.out/, fixture: "grep.out", script: ["scripts/search_compressor.py", "grep.out", "--query", "auth token refresh"] },
  { id: "json", match: /results\.json/, fixture: "results.json", script: ["scripts/smart_crusher.py", "results.json", "--query", "user signup error"] },
  { id: "code", match: /module\.py/, fixture: "module.py", script: ["scripts/code_compressor.py", "module.py", "--max-body-lines", "3"] },
  { id: "context", match: /transcript\.jsonl/, fixture: "transcript.jsonl", script: ["scripts/context_manager.py", "transcript.jsonl", "--max-tokens", "1200", "--keep-last-turns", "5"] },
  { id: "node-test", match: /node-test\.log/, fixture: "node-test.log", script: ["scripts/log_compressor.py", "node-test.log"] },
  { id: "build", match: /build\.log/, fixture: "build.log", script: ["scripts/log_compressor.py", "build.log"] },
  { id: "grep-orders", match: /grep-orders\.out/, fixture: "grep-orders.out", script: ["scripts/search_compressor.py", "grep-orders.out", "--query", "order refund failed"] },
  { id: "grep-cache", match: /grep-cache\.out/, fixture: "grep-cache.out", script: ["scripts/search_compressor.py", "grep-cache.out", "--query", "cache eviction TTL"] },
  { id: "products", match: /products\.json/, fixture: "products.json", script: ["scripts/smart_crusher.py", "products.json", "--query", "product stock error"] },
  { id: "orders", match: /orders\.json/, fixture: "orders.json", script: ["scripts/smart_crusher.py", "orders.json", "--query", "order payment error"] },
  { id: "go", match: /handler\.go/, fixture: "handler.go", script: ["scripts/code_compressor.py", "handler.go", "--language", "go", "--max-body-lines", "3"] },
  { id: "rust", match: /pricing\.rs/, fixture: "pricing.rs", script: ["scripts/code_compressor.py", "pricing.rs", "--language", "rust", "--max-body-lines", "3"] },
  { id: "support", match: /transcript-support\.jsonl/, fixture: "transcript-support.jsonl", script: ["scripts/context_manager.py", "transcript-support.jsonl", "--max-tokens", "1200", "--keep-last-turns", "5"] },
  { id: "debug", match: /transcript-debug\.jsonl/, fixture: "transcript-debug.jsonl", script: ["scripts/context_manager.py", "transcript-debug.jsonl", "--max-tokens", "1200", "--keep-last-turns", "5"] },
];

const task = tasks.find((t) => t.match.test(prompt));
if (!task) {
  process.stderr.write("headroom agent: could not tell which fixture the prompt asks for\n");
  process.exit(2);
}

const fixturePath = path.join(fixtures, task.fixture);
const baseline = readFileSync(fixturePath, "utf8");
let compressed = baseline;

if (withSkill) {
  const script = path.join(skillDir, task.script[0]);
  const args = [script, ...task.script.slice(1).map((a) => (a.endsWith(task.fixture) ? fixturePath : a))];
  compressed = execFileSync("python3", args, {
    cwd: workdir,
    encoding: "utf8",
    timeout: 30000,
    maxBuffer: 32 * 1024 * 1024,
  });
}

writeFileSync(path.join(workdir, "out.txt"), compressed, "utf8");
// The helper scripts keep originals in .headroom-cache; leave the workspace clean.
rmSync(path.join(workdir, ".headroom-cache"), { recursive: true, force: true });

const usage = { tokensIn: 0, tokensOut: words(compressed), costUsd: 0, baselineWords: withSkill ? words(baseline) : words(compressed) };
console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensIn: usage.tokensIn, tokensOut: usage.tokensOut, costUsd: usage.costUsd })}`);
