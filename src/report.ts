import type { MetricStats, Results, RunResult, Summary } from "./types.js";

function pct(v: number): string {
  return `${(v * 100).toFixed(1)}%`;
}

function signedPct(v: number): string {
  const s = v > 0 ? "+" : "";
  return `${s}${(v * 100).toFixed(1)}%`;
}

function signedNum(v: number, digits = 1): string {
  const s = v > 0 ? "+" : "";
  return `${s}${v.toFixed(digits)}`;
}

function ms(v: number): string {
  if (v >= 1000) return `${(v / 1000).toFixed(2)} s`;
  return `${Math.round(v)} ms`;
}

function ciPct(ci: [number, number] | null): string {
  if (!ci) return "n/a";
  return `[${(ci[0] * 100).toFixed(1)}%, ${(ci[1] * 100).toFixed(1)}%]`;
}

function ciNum(ci: [number, number] | null, fmt: (v: number) => string): string {
  if (!ci) return "n/a";
  return `[${fmt(ci[0])}, ${fmt(ci[1])}]`;
}

function pad(text: string, width: number): string {
  return text.length >= width ? text : text + " ".repeat(width - text.length);
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : " ".repeat(width - text.length) + text;
}

function table(rows: string[][]): string {
  const widths: number[] = [];
  for (const row of rows) {
    row.forEach((cell, i) => {
      widths[i] = Math.max(widths[i] ?? 0, cell.length);
    });
  }
  const line = (row: string[]) => row.map((cell, i) => pad(cell, widths[i])).join("  ");
  const sep = widths.map((w) => "-".repeat(w)).join("  ");
  return [line(rows[0]), sep, ...rows.slice(1).map(line)].join("\n");
}

export function renderTerminal(results: Results): string {
  const s = results.summary;
  const hasPlacebo = s.placebo !== null && s.placebo !== undefined;
  const header = ["Task", "Pairs", "Pass none", ...(hasPlacebo ? ["Pass placebo"] : []), "Pass skill", "Skill vs none", ...(hasPlacebo ? ["Skill vs placebo"] : []), "95% CI"];
  const rows: string[][] = [header];
  for (const t of s.perTask) {
    rows.push([
      t.taskId,
      String(t.pairs),
      `${t.withoutPass}/${t.pairs}`,
      ...(hasPlacebo ? [`${t.placeboPass}/${t.placeboPairs}`] : []),
      `${t.withPass}/${t.pairs}`,
      signedPct(t.diff),
      ...(hasPlacebo ? [t.skillVsPlacebo ? signedPct(t.skillVsPlacebo.diff) : "n/a"] : []),
      ciPct(t.ci95),
    ]);
  }
  rows.push([
    "ALL",
    String(s.pairs),
    `${s.passes.withoutSkill}/${s.pairs}`,
    ...(hasPlacebo ? [`${s.placebo!.passes}/${s.placebo!.pairs}`] : []),
    `${s.passes.withSkill}/${s.pairs}`,
    signedPct(s.passRate.diff),
    ...(hasPlacebo ? [signedPct(s.placebo!.skillVsPlacebo.diff)] : []),
    ciPct(s.passRate.ci95),
  ]);

  const lines: string[] = [];
  lines.push(`skillclaim ${results.version} - skill: ${results.skill.name} - agent: ${results.agent} - ${results.runs} run(s)/arm - arms: ${results.environment?.arms?.join(", ") ?? "skill, none"} - seed ${results.seed}`);
  lines.push(`repo: ${results.repo}`);
  if (results.environment) {
    const e = results.environment;
    lines.push(`env: node ${e.node}, ${e.platform} ${e.arch}, model ${e.model ?? "n/a"}, skill sha256 ${e.skill.sha256.slice(0, 12)}${e.skill.sourceCommit ? `, commit ${e.skill.sourceCommit.slice(0, 12)}` : ""}`);
  }
  lines.push("");
  lines.push(table(rows));
  lines.push("");
  lines.push(`Pass rate: ${pct(s.passRate.withSkill)} with skill vs ${pct(s.passRate.withoutSkill)} without, diff ${signedPct(s.passRate.diff)} ${ciPct(s.passRate.ci95)}`);
  if (hasPlacebo) {
    const p = s.placebo!;
    lines.push(`Placebo: ${pct(p.passRate)} pass (${p.passes}/${p.pairs}) with a length-matched neutral skill folder; skill vs placebo diff ${signedPct(p.skillVsPlacebo.diff)} ${ciPct(p.skillVsPlacebo.ci95)}`);
  }
  lines.push(`Verdict: ${s.verdict} (${s.verdictNote})`);
  if (s.promptTokens) {
    lines.push(`Prompt tokens (cl100k instruction tokens per arm): skill ${s.promptTokens.skill}, placebo ${s.promptTokens.placebo}, none ${s.promptTokens.none}`);
  }
  lines.push("");

  const m = s.metrics;
  const metricLine = (label: string, stat: MetricStats | null, fmt: (v: number) => string) => {
    if (!stat) {
      lines.push(`${pad(label, 10)} n/a (agent did not report this)`);
      return;
    }
    lines.push(
      `${pad(label, 10)} with ${pad(fmt(stat.withMean), 10)} without ${pad(fmt(stat.withoutMean), 10)} diff ${pad(signedNum(stat.diff, label === "cost USD" ? 4 : 1), 10)} 95% CI ${ciNum(stat.ci95, (v) => (label === "cost USD" ? v.toFixed(4) : v.toFixed(1)))}`,
    );
  };
  metricLine("wall time", m.durationMs, ms);
  metricLine("tokens in", m.tokensIn, (v) => v.toFixed(0));
  metricLine("tokens out", m.tokensOut, (v) => v.toFixed(0));
  metricLine("cost USD", m.costUsd, (v) => v.toFixed(4));
  return lines.join("\n");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function metricRow(label: string, stat: MetricStats | null, fmt: (v: number) => string): string {
  if (!stat) {
    return `<tr><td>${escapeHtml(label)}</td><td colspan="4" class="muted">not reported by this agent</td></tr>`;
  }
  return `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(fmt(stat.withoutMean))}</td><td>${escapeHtml(fmt(stat.withMean))}</td><td>${escapeHtml(signedNum(stat.diff, label === "Cost (USD)" ? 4 : 1))}</td><td>${stat.ci95 ? `[${escapeHtml(fmt(stat.ci95[0]))}, ${escapeHtml(fmt(stat.ci95[1]))}]` : "n/a"}</td></tr>`;
}

function runRow(r: RunResult): string {
  const status = r.passed ? `<span class="pill pass">PASS</span>` : `<span class="pill fail">FAIL</span>`;
  const arm = r.arm === "skill" ? "skill" : r.arm === "placebo" ? "placebo" : "none";
  return `<tr><td>${escapeHtml(r.taskId)}</td><td>${r.run}</td><td>${arm}</td><td>${status}</td><td>${escapeHtml(ms(r.durationMs))}</td><td>${r.tokensIn === null ? "-" : r.tokensIn}</td><td>${r.tokensOut === null ? "-" : r.tokensOut}</td><td>${r.costUsd === null ? "-" : "$" + r.costUsd.toFixed(4)}</td><td class="err">${r.error ? escapeHtml(r.error) : ""}</td></tr>`;
}

export function renderHtml(results: Results): string {
  const s: Summary = results.summary;
  const diff = s.passRate.diff;
  const hasPlacebo = !!s.placebo;
  const maxRate = Math.max(s.passRate.withSkill, s.passRate.withoutSkill, s.placebo?.passRate ?? 0, 0.0001);
  const bar = (label: string, value: number) =>
    `<div class="bar-row"><span class="bar-label">${escapeHtml(label)}</span><div class="bar-track"><div class="bar-fill" style="width:${((value / maxRate) * 100).toFixed(1)}%"></div></div><span class="bar-value">${pct(value)}</span></div>`;

  const taskRows = s.perTask
    .map(
      (t) =>
        `<tr><td>${escapeHtml(t.taskId)}</td><td>${t.pairs}</td><td>${t.withoutPass}/${t.pairs}</td>${hasPlacebo ? `<td>${t.placeboPass}/${t.placeboPairs}</td>` : ""}<td>${t.withPass}/${t.pairs}</td><td class="${t.diff > 0 ? "good" : t.diff < 0 ? "bad" : ""}">${escapeHtml(signedPct(t.diff))}</td>${hasPlacebo ? `<td>${t.skillVsPlacebo ? escapeHtml(signedPct(t.skillVsPlacebo.diff)) : "n/a"}</td>` : ""}<td>${escapeHtml(ciPct(t.ci95))}</td></tr>`
    )
    .join("\n");

  const verdictClass = s.verdict === "helped" ? "good" : s.verdict === "hurt" ? "bad" : "neutral";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>skillclaim report - ${escapeHtml(results.skill.name)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 20px 64px; font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #17202a; background: #f4f6f8; }
  main { max-width: 980px; margin: 0 auto; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  h2 { font-size: 17px; margin: 32px 0 10px; }
  .sub { color: #5b6b7b; margin: 0 0 24px; word-break: break-word; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
  .card { background: #fff; border: 1px solid #dde3ea; border-radius: 10px; padding: 16px; }
  .card .k { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: #5b6b7b; }
  .card .v { font-size: 24px; font-weight: 650; margin-top: 4px; }
  .card .s { font-size: 13px; color: #5b6b7b; margin-top: 2px; }
  .panel { background: #fff; border: 1px solid #dde3ea; border-radius: 10px; padding: 16px; }
  .good { color: #16794a; }
  .bad { color: #b3261e; }
  .neutral { color: #5b6b7b; }
  .muted { color: #7b8a99; }
  .err { color: #b3261e; font-size: 12px; max-width: 280px; word-break: break-word; }
  .pill { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .pill.pass { background: #e3f4ea; color: #16794a; }
  .pill.fail { background: #fbe6e4; color: #b3261e; }
  .bar-row { display: grid; grid-template-columns: 90px 1fr 60px; align-items: center; gap: 10px; margin: 8px 0; }
  .bar-track { height: 14px; background: #eef2f6; border-radius: 7px; overflow: hidden; }
  .bar-fill { height: 100%; background: #3b6fd4; border-radius: 7px; }
  .bar-value { font-variant-numeric: tabular-nums; text-align: right; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #dde3ea; border-radius: 10px; overflow: hidden; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #eef2f6; font-variant-numeric: tabular-nums; }
  th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #5b6b7b; background: #f8fafc; }
  tr:last-child td { border-bottom: 0; }
  details { margin-top: 8px; }
  summary { cursor: pointer; color: #3b6fd4; }
  footer { margin-top: 36px; font-size: 12px; color: #7b8a99; }
  code { background: #eef2f6; padding: 1px 5px; border-radius: 4px; font-size: 13px; }
</style>
</head>
<body>
<main>
  <h1>skillclaim report</h1>
  <p class="sub">Skill <strong>${escapeHtml(results.skill.name)}</strong> &middot; agent <code>${escapeHtml(results.agent)}</code> &middot; ${results.runs} run(s) per arm per task &middot; seed ${results.seed} &middot; ${escapeHtml(results.generatedAt)}<br>repo <code>${escapeHtml(results.repo)}</code></p>

  <div class="cards">
    <div class="card"><div class="k">Verdict (pass rate)</div><div class="v ${verdictClass}">${escapeHtml(s.verdict)}</div><div class="s">${escapeHtml(s.verdictNote)}</div></div>
    <div class="card"><div class="k">Pass rate with skill</div><div class="v">${pct(s.passRate.withSkill)}</div><div class="s">${s.passes.withSkill} of ${s.pairs} paired runs</div></div>
    <div class="card"><div class="k">Pass rate without skill</div><div class="v">${pct(s.passRate.withoutSkill)}</div><div class="s">${s.passes.withoutSkill} of ${s.pairs} paired runs</div></div>
    <div class="card"><div class="k">Difference</div><div class="v ${diff > 0 ? "good" : diff < 0 ? "bad" : ""}">${escapeHtml(signedPct(diff))}</div><div class="s">95% CI ${escapeHtml(ciPct(s.passRate.ci95))}</div></div>
    ${hasPlacebo ? `<div class="card"><div class="k">Placebo pass rate</div><div class="v">${pct(s.placebo!.passRate)}</div><div class="s">${s.placebo!.passes} of ${s.placebo!.pairs} pairs with a length-matched neutral skill folder</div></div>
    <div class="card"><div class="k">Skill vs placebo</div><div class="v ${s.placebo!.skillVsPlacebo.diff > 0 ? "good" : s.placebo!.skillVsPlacebo.diff < 0 ? "bad" : ""}">${escapeHtml(signedPct(s.placebo!.skillVsPlacebo.diff))}</div><div class="s">95% CI ${escapeHtml(ciPct(s.placebo!.skillVsPlacebo.ci95))}</div></div>` : ""}
  </div>

  <h2>Pass rate</h2>
  <div class="panel">
    ${bar("without", s.passRate.withoutSkill)}
    ${hasPlacebo ? bar("placebo", s.placebo!.passRate) : ""}
    ${bar("with skill", s.passRate.withSkill)}
  </div>

  <h2>Per task</h2>
  <table>
    <thead><tr><th>Task</th><th>Pairs</th><th>Pass none</th>${hasPlacebo ? "<th>Pass placebo</th>" : ""}<th>Pass skill</th><th>Skill vs none</th>${hasPlacebo ? "<th>Skill vs placebo</th>" : ""}<th>95% CI (skill vs none)</th></tr></thead>
    <tbody>
${taskRows}
    </tbody>
  </table>

  <h2>Cost in time, tokens and money</h2>
  <table>
    <thead><tr><th>Metric (per run)</th><th>Without skill</th><th>With skill</th><th>Diff</th><th>95% CI (bootstrap)</th></tr></thead>
    <tbody>
${metricRow("Wall time (ms)", s.metrics.durationMs, ms)}
${metricRow("Tokens in", s.metrics.tokensIn, (v) => v.toFixed(0))}
${metricRow("Tokens out", s.metrics.tokensOut, (v) => v.toFixed(0))}
${metricRow("Cost (USD)", s.metrics.costUsd, (v) => v.toFixed(4))}
    </tbody>
  </table>

  <h2>What was measured</h2>
  <div class="panel">
    <p>Each task ran with the skill installed at <code>.claude/skills/${escapeHtml(results.skill.name)}/</code>, without a skill folder (none), ${hasPlacebo ? "and with a length-matched neutral instruction text and the same prompt (placebo), " : ""}in an order shuffled with seed ${results.seed}. Each run used a fresh copy of the repository and was scored by the task's own check command (exit code 0 = pass). No LLM judge was used. The placebo arm shows how much lift comes from task noise, prompt framing, instruction length and ordering alone.</p>
    <p class="muted">The 95% interval for the pass-rate difference is a paired bootstrap (2000 samples). Intervals for time, tokens and cost use the same paired bootstrap. Small sample sizes (few tasks or few runs) give wide intervals. A claim with fewer than 6 pairs, fewer than 3 tasks, or an interval that crosses zero is inconclusive, not supported. Treat the result as a signal, not proof.</p>
  </div>

  <h2>Environment</h2>
  <div class="panel">
    <p>Date <code>${escapeHtml(results.environment?.date ?? results.generatedAt)}</code> &middot; node <code>${escapeHtml(results.environment?.node ?? "n/a")}</code> &middot; ${escapeHtml(results.environment?.platform ?? "n/a")} ${escapeHtml(results.environment?.release ?? "")} ${escapeHtml(results.environment?.arch ?? "")} &middot; machine <code>${escapeHtml(results.environment?.machine ?? "n/a")}</code></p>
    <p>Agent <code>${escapeHtml(results.environment?.agent?.name ?? results.agent)}</code> (${escapeHtml(results.environment?.agent?.version ?? "n/a")}) &middot; model <code>${escapeHtml(results.environment?.model ?? "n/a")}</code> &middot; temperature ${results.environment?.temperature ?? "n/a"} &middot; seed ${results.seed} &middot; ${results.runs} run(s)/arm</p>
    <p>Skill <code>${escapeHtml(results.skill.name)}</code> &middot; SKILL.md sha256 <code>${escapeHtml(results.environment?.skill?.sha256 ?? "n/a")}</code>${results.environment?.skill?.sourceCommit ? ` &middot; source commit <code>${escapeHtml(results.environment.skill.sourceCommit)}</code>` : ""}${results.environment?.skill?.license ? ` &middot; license ${escapeHtml(results.environment.skill.license)}` : ""}</p>
  </div>

  <h2>All runs (${results.runsData.length})</h2>
  <details>
    <summary>Show run details</summary>
    <table>
      <thead><tr><th>Task</th><th>Run</th><th>Arm</th><th>Result</th><th>Time</th><th>Tok in</th><th>Tok out</th><th>Cost</th><th>Note</th></tr></thead>
      <tbody>
${results.runsData.map(runRow).join("\n")}
      </tbody>
    </table>
  </details>

  <footer>Generated locally by skillclaim ${escapeHtml(results.version)}. No telemetry. No network calls except the configured agent and model.</footer>
</main>
</body>
</html>
`;
}
