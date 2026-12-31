#!/usr/bin/env node
// Deterministic agent for the RTK benchmark. No LLM for the command tasks:
// it runs fixed dev commands raw and through the pinned RTK binary, and records
// bytes, lines and wall time. The opencode task runs opencode 2.6.4 with the
// RTK opencode plugin (skill arm) or without it (placebo/none) and sums prompt
// and output tokens from the event stream.
//
// The RTK binary is NOT vendored. This script downloads the Apache-2.0
// rtk-oss binary at pinned release v1.4.0 into .skillclaim-cache/rtk-bin and
// checks its SHA-256. The BUSL rtk-proxy binary is never downloaded.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const withSkill = process.env.SKILLCLAIM_WITH_SKILL === "1";
const skillDir = process.env.SKILLCLAIM_SKILL_DIR ?? "";
const prompt = (process.env.SKILLCLAIM_PROMPT ?? "").toLowerCase();
const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");

const RTK_VERSION = "1.4.0";
const RTK_URL = `https://github.com/rtk-ai/rtk/releases/download/v${RTK_VERSION}/rtk-oss-x86_64-unknown-linux-musl.tar.gz`;
const RTK_TAR_SHA = "73a40ba6c7a1c4d2dc92f59976dfb043203e52d714d20efc906297a254a7a838";
const RTK_BIN_SHA = "faf20ef02acf73d62a9201936423a556f02ca4735277d87bea4523dcbc76daf2";

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

let rtkPath = process.env.RTK_BIN ?? "";
if (!rtkPath || !existsSync(rtkPath)) {
  const dir = path.join(repoRoot, ".skillclaim-cache", "rtk-bin", RTK_VERSION);
  rtkPath = path.join(dir, "rtk");
  if (!existsSync(rtkPath)) {
    mkdirSync(dir, { recursive: true });
    const tar = path.join(dir, "rtk.tar.gz");
    const dl = spawnSync("curl", ["-fsSL", RTK_URL, "-o", tar], { encoding: "utf8", timeout: 120000 });
    if (dl.status !== 0) throw new Error("rtk download failed: " + dl.stderr);
    if (sha256(tar) !== RTK_TAR_SHA) throw new Error("rtk tarball sha256 mismatch");
    const ex = spawnSync("tar", ["-xzf", tar, "-C", dir], { encoding: "utf8", timeout: 60000 });
    if (ex.status !== 0) throw new Error("rtk extract failed: " + ex.stderr);
    chmodSync(rtkPath, 0o755);
    if (sha256(rtkPath) !== RTK_BIN_SHA) throw new Error("rtk binary sha256 mismatch");
  }
}

function run(cmd, args, opts = {}) {
  const started = process.hrtime.bigint();
  const res = spawnSync(cmd, args, {
    cwd: workdir,
    env: { ...process.env, NO_COLOR: "1", ...(opts.env ?? {}) },
    encoding: "utf8",
    timeout: opts.timeout ?? 60000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  return { stdout: res.stdout ?? "", stderr: res.stderr ?? "", code: res.status ?? 1, ms };
}

const stats = (text) => ({
  bytes: Buffer.byteLength(text, "utf8"),
  lines: text.split(/\r?\n/).filter((l) => l.trim() !== "").length,
});

// Make a deterministic small git repo with changes, history and tests.
function setupRepo() {
  if (!existsSync(path.join(workdir, ".git"))) {
    const env = { GIT_AUTHOR_DATE: "2026-01-01T00:00:00Z", GIT_COMMITTER_DATE: "2026-01-01T00:00:00Z" };
    run("git", ["init", "-q"]);
    run("git", ["config", "user.email", "bench@example.invalid"]);
    run("git", ["config", "user.name", "bench"]);
    run("git", ["add", "package.json", "src", "tests"]);
    run("git", ["commit", "-qm", "Add cart module and tests"], { env });
    writeFileSync(path.join(workdir, "src", "extra.js"), "export const TAX = 0.2;\n");
    run("git", ["add", "src/extra.js"]);
    run("git", ["commit", "-qm", "Add TAX constant"], { env });
    writeFileSync(
      path.join(workdir, "src", "cart.js"),
      readFileSync(path.join(workdir, "src", "cart.js"), "utf8") + "\nexport function discount(total, pct) {\n  return total * (1 - pct / 100);\n}\n",
    );
    run("git", ["add", "src/cart.js"]);
    run("git", ["commit", "-qm", "Add discount helper"], { env });
    writeFileSync(path.join(workdir, "src", "cart.js"), readFileSync(path.join(workdir, "src", "cart.js"), "utf8").replace("return total * (1 - pct / 100);", "return total - total * pct / 100;"));
    writeFileSync(path.join(workdir, "src", "notes.txt"), "TODO: add free shipping threshold\n");
  }
}

const COMMANDS = {
  "git-status": { raw: ["git", ["status"]], rtk: ["git", ["status"]] },
  "git-diff": { raw: ["git", ["diff"]], rtk: ["git", ["diff"]] },
  "git-log": { raw: ["git", ["log", "--stat"]], rtk: ["git", ["log"]] },
  "npm-test": { raw: ["npm", ["test"]], rtk: ["test", ["npm", "test"]] },
  "ls-r": { raw: ["ls", ["-R"]], rtk: ["ls", ["-R"]] },
  "long-log": { raw: ["cat", ["long.log"]], rtk: ["log", ["long.log"]] },
};

function measureCommand(id) {
  const c = COMMANDS[id];
  setupRepo();
  const raw = run(c.raw[0], c.raw[1]);
  const rtk = run(rtkPath, c.rtk);
  const rOut = raw.stdout + raw.stderr;
  const tOut = rtk.stdout + rtk.stderr;
  const rb = stats(rOut);
  const tb = stats(tOut);
  const cutPct = rb.bytes > 0 ? Math.round((1 - tb.bytes / rb.bytes) * 10000) / 100 : 0;
  return {
    id,
    tool: withSkill ? "rtk" : "raw",
    bytes: withSkill ? tb.bytes : rb.bytes,
    lines: withSkill ? tb.lines : rb.lines,
    rawBytes: rb.bytes,
    rawLines: rb.lines,
    cutPct: withSkill ? cutPct : 0,
    ms: withSkill ? Math.round(rtk.ms * 100) / 100 : Math.round(raw.ms * 100) / 100,
    rawMs: Math.round(raw.ms * 100) / 100,
    output: withSkill ? tOut : rOut,
    rtkExit: rtk.code,
  };
}

const ALIASES = [
  ["git-status", "git status"],
  ["git-diff", "git diff"],
  ["git-log", "git log"],
  ["npm-test", "npm test"],
  ["ls-r", "ls -r"],
  ["long-log", "cat long.log"],
];
const id = prompt.includes("max-cut") || prompt.includes("opencode") || prompt.includes("latency")
  ? undefined
  : (ALIASES.find(([k, text]) => prompt.includes(k) || prompt.includes(text)) ?? [undefined])[0];

if (prompt.includes("max-cut")) {
  const rows = Object.keys(COMMANDS).map(measureCommand);
  const maxCut = Math.max(...rows.map((r) => r.cutPct));
  writeFileSync(path.join(workdir, "meta.json"), JSON.stringify({ tool: withSkill ? "rtk" : "raw", cuts: rows.map((r) => ({ id: r.id, cutPct: r.cutPct })), maxCut }, null, 2));
  writeFileSync(path.join(workdir, "out.txt"), JSON.stringify(rows, null, 2));
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: withSkill ? maxCut : 0, costUsd: 0 })}`);
} else if (prompt.includes("latency")) {
  setupRepo();
  const home = mkdtempSync(path.join(tmpdir(), "rtk-home-"));
  // One shell loop: the loop overhead is paid once, each command pays only its own process start.
  const latencyCmd = prompt.includes("log long.log")
    ? { label: "log long.log", raw: "cat long.log", rtk: "rtk log long.log" }
    : prompt.includes("git log")
      ? { label: "git log", raw: "git log --stat", rtk: "rtk git log" }
      : { label: "git status", raw: "git status", rtk: "rtk git status" };
  const loop = withSkill ? `for i in $(seq 1 10); do ${latencyCmd.rtk} >/dev/null; done` : `for i in $(seq 1 10); do ${latencyCmd.raw} >/dev/null; done`;
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: path.join(home, ".config"), PATH: `${path.dirname(rtkPath)}:${process.env.PATH ?? ""}` };
  const warm = run("bash", ["-c", loop], { env });
  if (warm.code !== 0) throw new Error("latency loop failed: " + warm.stderr.slice(0, 200));
  const total = run("bash", ["-c", loop], { env });
  rmSync(home, { recursive: true, force: true });
  const avgMs = Math.round((total.ms / 10) * 100) / 100;
  writeFileSync(path.join(workdir, "meta.json"), JSON.stringify({ tool: withSkill ? "rtk" : "raw", command: latencyCmd.label, avgMs, runs: 10, configPresent: false }, null, 2));
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: Math.round(avgMs), costUsd: 0 })}`);
} else if (prompt.includes("opencode")) {
  const home = mkdtempSync(path.join(tmpdir(), "rtk-oc-"));
  const cfgDir = path.join(home, ".config", "opencode");
  mkdirSync(path.join(cfgDir, "plugins"), { recursive: true });
  mkdirSync(path.join(home, ".local", "share"), { recursive: true });
  mkdirSync(path.join(home, ".cache"), { recursive: true });
  const apiKey = process.env.VLLM_API_KEY ?? "";
  writeFileSync(
    path.join(cfgDir, "opencode.json"),
    JSON.stringify({
      $schema: "https://opencode.ai/config.json",
      model: "local/qwen4",
      permission: "allow",
      provider: {
        local: {
          npm: "@ai-sdk/openai-compatible",
          name: "Local",
          options: { baseURL: "http://127.0.0.1:18020/v1", apiKey: "{env:VLLM_API_KEY}" },
          models: { qwen4: { name: "qwen4", limit: { context: 16384, output: 4096 } } },
        },
      },
    }),
  );
  const env = {
    ...process.env,
    HOME: home,
    XDG_CONFIG_HOME: path.join(home, ".config"),
    XDG_DATA_HOME: path.join(home, ".local", "share"),
    XDG_CACHE_HOME: path.join(home, ".cache"),
    OPENCODE_CONFIG: path.join(cfgDir, "opencode.json"),
    VLLM_API_KEY: apiKey,
  };
  if (withSkill) {
    const pluginSrc = path.join(skillDir, "hooks", "opencode", "rtk.ts");
    if (existsSync(pluginSrc)) copyFileSync(pluginSrc, path.join(cfgDir, "plugins", "rtk.ts"));
    env.PATH = `${path.dirname(rtkPath)}:${process.env.PATH ?? ""}`;
    env.RTK_BIN = rtkPath;
  }
  const res = spawnSync("opencode", ["run", "--standalone", "--format", "json", "--auto", "--model", "local/qwen4", "Create hello.txt containing the word hello, then list the files."], {
    cwd: workdir,
    env,
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 32 * 1024 * 1024,
  });
  writeFileSync(path.join(workdir, "opencode-output.jsonl"), res.stdout ?? "");
  let tokensIn = 0;
  let tokensOut = 0;
  let steps = 0;
  for (const line of (res.stdout ?? "").split(/\r?\n/)) {
    if (!line.trim().startsWith("{")) continue;
    try {
      const ev = JSON.parse(line);
      const t = ev.part?.tokens;
      if (t) {
        tokensIn += (t.input ?? 0) + (t.cache?.read ?? 0) + (t.cache?.write ?? 0);
        tokensOut += (t.output ?? 0) + (t.reasoning ?? 0);
        steps++;
      }
    } catch {
      // ignore
    }
  }
  writeFileSync(path.join(workdir, "meta.json"), JSON.stringify({ tool: withSkill ? "rtk" : "raw", steps, tokensIn, tokensOut, exitCode: res.status, plugin: withSkill }, null, 2));
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensIn, tokensOut, costUsd: 0 })}`);
  rmSync(home, { recursive: true, force: true });
} else if (id) {
  const m = measureCommand(id);
  writeFileSync(path.join(workdir, "out.txt"), m.output);
  delete m.output;
  writeFileSync(path.join(workdir, "meta.json"), JSON.stringify(m, null, 2));
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensOut: m.bytes, costUsd: 0 })}`);
} else {
  process.stderr.write("rtk agent: prompt does not name a command\n");
  process.exit(2);
}
