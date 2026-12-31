#!/usr/bin/env node
// Shared check for the Graphify benchmark. Modes:
//   deterministic  two builds are byte-identical and non-empty
//   no-keys        built with an empty environment, zero LLM tokens recorded
//   edge-tags      every graph edge has an EXTRACTED or INFERRED tag
//   recall         graphify local query recall@10 >= grep baseline on our fixture
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const mode = process.argv[2] ?? "";
const metaPath = path.join(workdir, "meta.json");
const fail = (msg) => {
  console.error("check failed: " + msg);
  process.exit(1);
};
if (!existsSync(metaPath)) fail("meta.json not found");
const m = JSON.parse(readFileSync(metaPath, "utf8"));

if (mode === "deterministic") {
  if (m.tool !== "graphify") fail("no graphify build");
  if (!m.equal || m.bytes <= 0) fail("two builds are not byte-identical");
  console.log(`ok: two builds equal, ${m.bytes} bytes`);
} else if (mode === "no-keys") {
  if (m.tool !== "graphify") fail("no graphify build");
  if (m.hasKey) fail("an API key was present in the environment");
  if (m.inputTokens !== 0 || m.outputTokens !== 0) fail("graph reports LLM tokens used");
  if (m.nodes <= 0) fail("empty graph");
  console.log(`ok: built with no keys, ${m.nodes} nodes, ${m.inputTokens + m.outputTokens} LLM tokens`);
} else if (mode === "edge-tags") {
  if (m.tool !== "graphify") fail("no graphify build");
  if (!m.allTagged || m.totalEdges <= 0) fail(`tagged ${m.taggedEdges}/${m.totalEdges} edges`);
  console.log(`ok: ${m.taggedEdges}/${m.totalEdges} edges tagged`);
} else if (mode === "recall") {
  if (m.tool !== "graphify") fail("no graphify query");
  if (m.graphifyRecallAt10 < m.grepRecallAt10) fail(`graphify ${m.graphifyRecallAt10}% < grep ${m.grepRecallAt10}%`);
  if (m.graphifyRecallAt10 <= 0) fail("graphify found nothing");
  console.log(`ok: graphify recall@10 ${m.graphifyRecallAt10}% vs grep ${m.grepRecallAt10}% on ${m.questions} questions`);
} else {
  fail("unknown mode " + mode);
}
