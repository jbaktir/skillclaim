#!/usr/bin/env node
// Shared check for the RTK benchmark. Modes:
//   cmd <minCutPct>   rtk arm ran, cut at least minCutPct, output non-empty
//   max               at least one command cut >= 90% and all 6 were measured
//   latency           rtk runs with an empty HOME and average <= 25 ms
//   opencode          opencode produced at least one step with tokens
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const mode = process.argv[2] ?? "cmd";
const minCut = Number(process.argv[3] ?? 20);
const expectedCommand = process.argv.slice(3).join(" ");
const metaPath = path.join(workdir, "meta.json");
const fail = (msg) => {
  console.error("check failed: " + msg);
  process.exit(1);
};
if (!existsSync(metaPath)) fail("meta.json not found");
const m = JSON.parse(readFileSync(metaPath, "utf8"));

if (mode === "cmd") {
  if (m.tool !== "rtk") fail("command ran without rtk");
  if (!existsSync(path.join(workdir, "out.txt")) || readFileSync(path.join(workdir, "out.txt"), "utf8").trim() === "") fail("empty output");
  if (typeof m.cutPct !== "number" || m.cutPct < minCut) fail(`cut ${m.cutPct}% is below ${minCut}%`);
  console.log(`ok: ${m.id} cut ${m.cutPct}% (${m.rawBytes} -> ${m.bytes} bytes)`);
} else if (mode === "max") {
  if (m.tool !== "rtk") fail("max-cut ran without rtk");
  if (!Array.isArray(m.cuts) || m.cuts.length !== 6) fail("expected 6 measured commands");
  if (m.maxCut < 90) fail(`best cut ${m.maxCut}% is below 90%`);
  console.log("ok: max cut " + m.maxCut + "%");
} else if (mode === "latency") {
  if (m.tool !== "rtk") fail("latency ran without rtk");
  if (expectedCommand && m.command !== expectedCommand) fail(`expected command ${expectedCommand}, got ${m.command}`);
  if (m.avgMs > 25) fail(`average ${m.avgMs} ms is over 25 ms`);
  console.log(`ok: ${m.command} average ${m.avgMs} ms`);
} else if (mode === "opencode") {
  const transcript = path.join(workdir, "opencode-output.jsonl");
  if (!existsSync(transcript)) fail("opencode-output.jsonl not found");
  if (!m.steps || m.steps < 1) fail("no opencode step with token usage");
  console.log(`ok: opencode steps=${m.steps} tokensIn=${m.tokensIn} tokensOut=${m.tokensOut}`);
} else {
  fail("unknown mode " + mode);
}
