#!/usr/bin/env node
// Deterministic agent for the Graphify benchmark. No model is called.
// Modes (from the task prompt): build-twice, no-keys, edge-tags, recall.
// Needs the graphify CLI (pip install graphifyy==0.9.139); set GRAPHIFY_BIN
// or put `graphify` on PATH. The wheel is pinned to the commit's version.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const withSkill = process.env.SKILLCLAIM_WITH_SKILL === "1";
const prompt = (process.env.SKILLCLAIM_PROMPT ?? "").toLowerCase();
const bin = process.env.GRAPHIFY_BIN || "graphify";

function sh(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { cwd: opts.cwd ?? workdir, env: opts.env ?? process.env, encoding: "utf8", timeout: 120000, maxBuffer: 32 * 1024 * 1024 });
  return { out: (res.stdout ?? "") + (res.stderr ?? ""), code: res.status ?? 1 };
}

function build(dir, env) {
  const r = sh(bin, ["update", ".", "--no-cluster"], { cwd: dir, env });
  if (r.code !== 0) throw new Error("graphify update failed: " + r.out.slice(0, 500));
  const graphPath = path.join(dir, "graphify-out", "graph.json");
  if (!existsSync(graphPath)) throw new Error("graph.json missing after update");
  return readFileSync(graphPath, "utf8");
}

function parseGraph(text) {
  const g = JSON.parse(text);
  return { nodes: g.nodes ?? [], links: g.links ?? g.edges ?? [], inputTokens: g.input_tokens ?? 0, outputTokens: g.output_tokens ?? 0 };
}

function clean(dir) {
  rmSync(path.join(dir, "graphify-out"), { recursive: true, force: true });
  rmSync(path.join(dir, ".graphify"), { recursive: true, force: true });
}

const deps = [
  ["verify_token", path.join(workdir, "auth.py")],
  ["hash_password", path.join(workdir, "auth.py")],
  ["query_user", path.join(workdir, "db.py")],
  ["login", path.join(workdir, "auth.py")],
];
let meta;
let out = "raw grep baseline (no graphify)";

if (prompt.includes("build-twice")) {
  const first = withSkill ? build(workdir) : "";
  clean(workdir);
  const second = withSkill ? build(workdir) : "";
  const bytes = Buffer.byteLength(first, "utf8");
  meta = { tool: withSkill ? "graphify" : "raw", equal: withSkill && first.length > 0 && first === second, bytes, builds: withSkill ? 2 : 0 };
  out = first;
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: bytes, costUsd: 0 })}`);
} else if (prompt.includes("no-keys")) {
  const home = mkdtempSync(path.join(tmpdir(), "gf-home-"));
  const env = { PATH: path.dirname(bin === "graphify" ? "/usr/bin/x" : bin) + ":" + (process.env.PATH ?? ""), HOME: home, LANG: "C.UTF-8", PATH_KEEP: "" };
  delete env.PATH_KEEP;
  if (bin !== "graphify" && !env.PATH.includes(path.dirname(bin))) env.PATH = path.dirname(bin) + ":" + env.PATH;
  const hasKey = Object.keys(env).some((k) => /API_KEY|TOKEN|SECRET|CREDENTIAL/i.test(k));
  let graph = "";
  if (withSkill) graph = build(workdir, env);
  const g = graph ? parseGraph(graph) : { nodes: [], links: [], inputTokens: 0, outputTokens: 0 };
  meta = { tool: withSkill ? "graphify" : "raw", strippedEnv: true, hasKey, inputTokens: g.inputTokens, outputTokens: g.outputTokens, nodes: g.nodes.length, links: g.links.length };
  out = JSON.stringify(meta, null, 2);
  rmSync(home, { recursive: true, force: true });
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: withSkill ? g.nodes.length : 0, costUsd: 0 })}`);
} else if (prompt.includes("edge-tags")) {
  const graph = withSkill ? build(workdir) : "";
  const g = graph ? parseGraph(graph) : { nodes: [], links: [] };
  const tags = g.links.map((l) => String(l.confidence ?? l.tag ?? l.evidence ?? "").toUpperCase());
  const tagged = tags.filter((t) => t === "EXTRACTED" || t === "INFERRED").length;
  meta = { tool: withSkill ? "graphify" : "raw", totalEdges: g.links.length, taggedEdges: tagged, allTagged: g.links.length > 0 && tagged === g.links.length };
  out = JSON.stringify({ links: g.links.map((l) => ({ confidence: l.confidence ?? l.tag ?? null, relation: l.relation })) }, null, 2);
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: g.links.length, costUsd: 0 })}`);
} else if (prompt.includes("recall")) {
  const graph = withSkill ? build(workdir) : "";
  const per = [];
  for (const [token, expectedFile] of deps) {
    let graphHit = false;
    let grepHit = false;
    if (withSkill) {
      const q = sh(bin, ["query", `what calls or defines ${token}`, "--graph", path.join(workdir, "graphify-out", "graph.json")]);
      graphHit = q.out.includes(`src=${path.basename(expectedFile)}`) || q.out.includes(path.basename(expectedFile)) || q.out.includes(token);
    }
    const g = sh("grep", ["-rni", token, "--include=*.py", "."]);
    const first10 = g.out.split(/\r?\n/).slice(0, 10).join("\n");
    grepHit = first10.includes(path.basename(expectedFile));
    per.push({ token, expectedFile: path.basename(expectedFile), graphify: withSkill ? graphHit : false, grep: grepHit });
  }
  const rate = (k) => Math.round((per.filter((p) => p[k]).length / per.length) * 1000) / 10;
  meta = { tool: withSkill ? "graphify" : "raw", questions: per.length, graphifyRecallAt10: withSkill ? rate("graphify") : 0, grepRecallAt10: rate("grep"), per };
  out = JSON.stringify(per, null, 2);
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: withSkill ? Math.round((meta.graphifyRecallAt10 * 100) / 10) : 0, costUsd: 0 })}`);
} else {
  process.stderr.write("graphify agent: prompt does not name a mode\n");
  process.exit(2);
}

writeFileSync(path.join(workdir, "meta.json"), JSON.stringify(meta, null, 2));
writeFileSync(path.join(workdir, "out.txt"), out);
