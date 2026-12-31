#!/usr/bin/env node
// Deterministic fake agent for skillclaim tests and demos.
// It does not call any model. It writes code based on the task prompt and on
// SKILLCLAIM_WITH_SKILL, then prints a SKILLCLAIM_USAGE line.
import { mkdirSync, writeFileSync } from "node:fs";

const prompt = process.env.SKILLCLAIM_PROMPT ?? "";
const withSkill = process.env.SKILLCLAIM_WITH_SKILL === "1";
const mode = process.env.FAKE_AGENT_MODE ?? "default"; // default | hurt | none

const csvGood = `export function csvEscape(value) {
  const text = String(value);
  if (!/[",\\n]/.test(text)) return text;
  return '"' + text.replaceAll('"', '""') + '"';
}
`;

const csvBad = `export function csvEscape(value) {
  return String(value);
}
`;

const statsGood = `export function sum(numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}

export function average(numbers) {
  if (numbers.length === 0) return 0;
  return sum(numbers) / numbers.length;
}
`;

const statsBad = `export function sum(numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}

export function average(numbers) {
  return sum(numbers) / numbers.length;
}
`;

function passes(task) {
  if (mode === "none") return true;
  if (mode === "hurt") {
    if (task === "csv") return !withSkill;
    return true;
  }
  // default: the skill helps on the average task only
  if (task === "csv") return true;
  return withSkill;
}

const isCsv = /csvEscape/.test(prompt);
const isAverage = /average\s*\(/.test(prompt) || /src\/stats\.js/.test(prompt);
if (!isCsv && !isAverage) {
  process.stderr.write("fake-agent: unknown task prompt\n");
  process.exit(2);
}

const task = isCsv ? "csv" : "stats";
const ok = passes(task);
mkdirSync("src", { recursive: true });
if (task === "csv") {
  writeFileSync("src/csv.js", ok ? csvGood : csvBad);
} else {
  writeFileSync("src/stats.js", ok ? statsGood : statsBad);
}

await new Promise((resolve) => setTimeout(resolve, withSkill ? 18 : 12));

const usage = withSkill
  ? { tokensIn: 320, tokensOut: 140, costUsd: 0.0021 }
  : { tokensIn: 130, tokensOut: 70, costUsd: 0.0009 };
console.log(`SKILLCLAIM_USAGE ${JSON.stringify(usage)}`);
