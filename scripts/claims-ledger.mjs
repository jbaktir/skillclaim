#!/usr/bin/env node
// Build docs/CLAIMS.md from the results/*.json files. One row per claim:
// skill, quoted claim, link, date read, verdict, n, measured value and reason.
// Usage: node scripts/claims-ledger.mjs [--out <file>] [--check]
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outFile = outIdx >= 0 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : path.join(root, "docs", "CLAIMS.md");
const resultsFile = path.join(root, "RESULTS.md");
const checkOnly = args.includes("--check");
const resultsDir = path.join(root, "results");

function esc(s) {
  return String(s ?? "").replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}
function linkOf(source) {
  const m = String(source ?? "").match(/https?:\/\/\S+/);
  if (!m) return esc(source);
  const url = m[0].replace(/[),.;]+$/, "");
  return `[source](${url})`;
}
function measuredOf(v) {
  if (v.observed === null || v.observed === undefined) return "-";
  if (v.metric === "passRateDiff") return `${(v.observed * 100).toFixed(1)}% (${v.op} ${v.expected}, observed ${v.observed})`;
  const reductionMetrics = ["tokensInReductionPct", "tokensOutReductionPct", "wallTimeReductionPct", "costReductionPct"];
  if (reductionMetrics.includes(v.metric)) return `${v.observed}% (${v.op} ${v.expected})`;
  return `${v.observed} (${v.op} ${v.expected})`;
}
function ciOf(v) {
  if (!v.ci95) return "-";
  const isFraction = v.metric === "passRateWith" || v.metric === "passRateWithout" || v.metric === "passRateDiff";
  const f = (x) => (isFraction ? `${(x * 100).toFixed(1)}%` : `${x}%`);
  return `[${f(v.ci95[0])}, ${f(v.ci95[1])}]`;
}

const rows = [];
const files = readdirSync(resultsDir).filter((f) => f.endsWith(".json")).sort();
for (const f of files) {
  let r;
  try {
    r = JSON.parse(readFileSync(path.join(resultsDir, f), "utf8"));
  } catch {
    continue;
  }
  if (!r.claim || !Array.isArray(r.claim.verdicts)) continue;
  for (const v of r.claim.verdicts) {
    const def = (r.claim.claims ?? []).find((c) => c.id === v.id);
    let taskCount = v.tasks;
    if (taskCount === undefined || taskCount === null) {
      if (def?.testable === false) taskCount = "-";
      else if (Array.isArray(def?.test?.tasks)) taskCount = def.test.tasks.length;
      else if (Array.isArray(r.tasks)) taskCount = r.tasks.length;
      else taskCount = "-";
    }
    rows.push({
      file: f,
      skill: r.skill?.name ?? r.claim.skill ?? f,
      quote: v.quote,
      source: v.source,
      dateRead: v.dateRead,
      verdict: v.verdict,
      n: v.pairs ?? r.summary?.pairs ?? "",
      tasks: taskCount,
      measured: measuredOf(v),
      ci: ciOf(v),
      reason: v.reason ?? "",
    });
  }
}

const lines = [];
lines.push("# Claim ledger");
lines.push("");
lines.push("Generated from `results/*.json` by `node scripts/claims-ledger.mjs`. Do not edit by hand.");
lines.push("One row per claim: skill, the quoted claim, a link to where it was read, the date read, the verdict from the stored results, the number of pairs (n), the number of independent tasks the claim is judged on (tasks), the bootstrap 95% interval on the pass-rate difference (where recorded), the measured value and the reason when the claim is untestable, inconclusive or not supported.");
lines.push("");
lines.push(`Claims: ${rows.length} across ${new Set(rows.map((r) => r.file)).size} results files.`);
lines.push("");
lines.push("| Skill | Claim | Link | Date read | Verdict | n | tasks | 95% CI | Measured value | Reason |");
lines.push("| --- | --- | --- | --- | --- | ---: | ---: | --- | --- | --- |");
for (const r of rows) {
  lines.push(`| ${esc(r.skill)} | "${esc(r.quote)}" | ${linkOf(r.source)} | ${esc(r.dateRead)} | ${esc(r.verdict)} | ${esc(r.n)} | ${esc(r.tasks)} | ${esc(r.ci)} | ${esc(r.measured)} | ${esc(r.reason) || "-"} |`);
}
lines.push("");
const text = lines.join("\n");

const resultLines = [];
resultLines.push("# Results");
resultLines.push("");
resultLines.push("Generated from `results/*.json` by `node scripts/claims-ledger.mjs`. Do not edit by hand.");
resultLines.push("One row per claim with verdict basis at a glance: n = pairs, tasks = independent tasks, 95% CI = bootstrap interval on the pass-rate difference (where recorded).");
resultLines.push("");
resultLines.push(`Claims: ${rows.length} across ${new Set(rows.map((r) => r.file)).size} results files.`);
resultLines.push("");
resultLines.push("| Skill | Claim | Verdict | n | tasks | 95% CI | Measured value | Reason |");
resultLines.push("| --- | --- | --- | ---: | ---: | --- | --- | --- |");
for (const r of rows) {
  resultLines.push(`| ${esc(r.skill)} | "${esc(r.quote)}" | ${esc(r.verdict)} | ${esc(r.n)} | ${esc(r.tasks)} | ${esc(r.ci)} | ${esc(r.measured)} | ${esc(r.reason) || "-"} |`);
}
resultLines.push("");
const resultsText = resultLines.join("\n");

if (checkOnly) {
  const current = existsSync(outFile) ? readFileSync(outFile, "utf8") : "";
  const currentResults = existsSync(resultsFile) ? readFileSync(resultsFile, "utf8") : "";
  if (current !== text || currentResults !== resultsText) {
    process.stderr.write(`CLAIMS ledger or RESULTS.md is out of date: run node scripts/claims-ledger.mjs\n`);
    process.exit(1);
  }
  console.log(`CLAIMS ledger ok: ${rows.length} claims`);
} else {
  writeFileSync(outFile, text, "utf8");
  writeFileSync(resultsFile, resultsText, "utf8");
  console.log(`Wrote ${outFile}: ${rows.length} claims`);
}
