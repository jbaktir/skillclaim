#!/usr/bin/env node
// Deterministic agent for the DCP benchmark. Runs opencode 2.6.4 with local
// qwen4 through a small logging proxy, so the exact request sent to the model
// can be checked. The skill arm installs the pinned OpenCode plugin
// @tarquinen/opencode-dcp@3.2.2 (same code as the pinned commit). No repo
// files are vendored. The package is installed by opencode at run time.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const withSkill = process.env.SKILLCLAIM_WITH_SKILL === "1";
const prompt = (process.env.SKILLCLAIM_PROMPT ?? "").trim();
const lower = prompt.toLowerCase();
const DCP_VERSION = "3.2.2";
const UPSTREAM = "http://127.0.0.1:18020";

const sha = (text) => createHash("sha256").update(text).digest("hex");

let mode = "";
if (lower.includes("missing-file.txt")) mode = "purge";
else if (lower.includes("read src/config.js again")) mode = lower.includes("stored session") ? "history" : "dedup";
if (!mode) {
  process.stderr.write("dcp agent: prompt does not name a task mode\n");
  process.exit(2);
}

const requests = [];
const server = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    if (req.url.includes("chat/completions")) {
      try {
        requests.push(JSON.parse(body.toString("utf8")));
      } catch {
        // ignore
      }
    }
    const up = http.request(
      { host: "127.0.0.1", port: 18020, path: req.url, method: req.method, headers: { ...req.headers, host: "127.0.0.1:18020" } },
      (ur) => {
        res.writeHead(ur.statusCode ?? 502, ur.headers);
        ur.pipe(res);
      },
    );
    up.on("error", (e) => {
      res.writeHead(502);
      res.end(String(e));
    });
    up.end(body);
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const home = mkdtempSync(path.join(tmpdir(), "dcp-run-"));
const cfgDir = path.join(home, ".config", "opencode");
mkdirSync(cfgDir, { recursive: true });
const config = {
  $schema: "https://opencode.ai/config.json",
  model: "local/qwen4",
  permission: "allow",
  ...(withSkill ? { plugin: [`@tarquinen/opencode-dcp@${DCP_VERSION}`] } : {}),
  provider: {
    local: {
      npm: "@ai-sdk/openai-compatible",
      name: "Local",
      options: { baseURL: `http://127.0.0.1:${port}/v1`, apiKey: "{env:VLLM_API_KEY}" },
      models: { qwen4: { name: "qwen4", limit: { context: 16384, output: 4096 } } },
    },
  },
};
writeFileSync(path.join(cfgDir, "opencode.json"), JSON.stringify(config));
if (withSkill) {
  writeFileSync(path.join(cfgDir, "dcp.jsonc"), JSON.stringify({ enabled: true, autoUpdate: false, debug: true, pruneNotification: "off" }, null, 2));
}
const env = {
  ...process.env,
  HOME: home,
  XDG_CONFIG_HOME: path.join(home, ".config"),
  XDG_DATA_HOME: path.join(home, ".local", "share"),
  XDG_CACHE_HOME: path.join(home, ".cache"),
  XDG_STATE_HOME: path.join(home, ".local", "state"),
  OPENCODE_CONFIG: path.join(cfgDir, "opencode.json"),
};

const res = await new Promise((resolve) => {
  const p = spawn("opencode", ["run", "--standalone", "--format", "json", "--auto", "--model", "local/qwen4", prompt], { cwd: workdir, env });
  let out = "";
  let err = "";
  p.stdout.on("data", (d) => (out += d));
  p.stderr.on("data", (d) => (err += d));
  const timer = setTimeout(() => p.kill("SIGKILL"), 240000);
  p.on("close", (code) => {
    clearTimeout(timer);
    resolve({ code, out, err });
  });
});
server.close();
writeFileSync(path.join(workdir, "opencode-output.jsonl"), res.out);

// Parse opencode events: token totals, tool calls and final text.
let tokensIn = 0;
let tokensOut = 0;
let sawUsage = false;
const toolCalls = [];
let finalText = "";
for (const line of res.out.split(/\r?\n/)) {
  if (!line.trim().startsWith("{")) continue;
  try {
    const ev = JSON.parse(line);
    const part = ev.part;
    if (part?.tokens) {
      sawUsage = true;
      tokensIn += (part.tokens.input ?? 0) + (part.tokens.cache?.read ?? 0) + (part.tokens.cache?.write ?? 0);
      tokensOut += (part.tokens.output ?? 0) + (part.tokens.reasoning ?? 0);
    }
    if (part?.type === "tool") toolCalls.push({ tool: part.tool, input: part.state?.input ?? {}, status: part.state?.status });
    if (part?.type === "text" && typeof part.text === "string") finalText += part.text + "\n";
  } catch {
    // ignore
  }
}
let opencodeLog = "";
const logPath = path.join(home, ".local", "share", "opencode", "log", "opencode.log");
if (existsSync(logPath)) opencodeLog = readFileSync(logPath, "utf8");
const pluginLoaded = withSkill && opencodeLog.includes("opencode-dcp");
const last = requests.at(-1) ?? { messages: [] };
const lastText = JSON.stringify(last);
const placeholderRe = /\[Output removed to save context[^\]]*\]|\[input removed due to failed tool call\]/g;

// Duplicate read calls (same tool and same arguments).
const readSigs = toolCalls.filter((c) => c.tool === "read").map((c) => JSON.stringify(c.input));
const uniqueReads = new Set(readSigs).size;
const duplicateReadCalls = readSigs.length - uniqueReads;

// Copies of the config file body in the last request (two reads -> two copies).
const configCopies = (lastText.match(/export const PORT = 4567/g) ?? []).length;
const requestPlaceholders = (lastText.match(placeholderRe) ?? []).length;

// Purge errors: the failed call's input is replaced, the error message stays.
let errorInputRemoved = false;
let errorMessagePreserved = false;
let errorInputPresent = false;
for (const m of last.messages ?? []) {
  if (m.role === "assistant" && Array.isArray(m.tool_calls)) {
    for (const c of m.tool_calls) {
      const args = String(c.function?.arguments ?? "");
      if (args.includes("missing-file.txt")) errorInputPresent = true;
      if (args.includes("[input removed due to failed tool call]")) errorInputRemoved = true;
    }
  }
  if (m.role === "tool") {
    const c = String(m.content ?? "");
    if (c.includes("File not found") || (c.includes('"error"') && c.includes("missing"))) errorMessagePreserved = true;
  }
}
if (errorInputRemoved && errorInputPresent) errorInputRemoved = false;

// Stored session history from opencode's SQLite database.
let sessionText = "";
const dbPath = path.join(home, ".local", "share", "opencode", "opencode.db");
if (existsSync(dbPath)) {
  const py = spawn("python3", [
    "-c",
    `import sqlite3,sys,json\nc=sqlite3.connect(sys.argv[1])\nout=[]\nfor t in ("session_part","session_message"):\n    try:\n        for (d,) in c.execute(f"select data from {t}"):\n            out.append(str(d))\n    except Exception as e:\n        out.append(str(e))\nprint("\\n".join(out))`,
    dbPath,
  ]);
  let so = "";
  py.stdout.on("data", (d) => (so += d));
  await new Promise((r) => py.on("close", r));
  sessionText = so;
}
const sessionHasOriginals = sessionText.includes("export const PORT = 4567") || sessionText.includes("4567");
const sessionPlaceholders = (sessionText.match(placeholderRe) ?? []).length;
const sessionHasMissingInput = sessionText.includes("missing-file.txt");

const meta = {
  mode,
  tool: withSkill ? "dcp" : "raw",
  plugin: withSkill,
  pluginLoaded,
  skillTriggered: withSkill && pluginLoaded,
  agentExit: res.code,
  requests: requests.length,
  steps: toolCalls.length,
  duplicateReadCalls,
  uniqueReads,
  configCopies,
  requestPlaceholders,
  errorInputPresent,
  errorInputRemoved,
  errorMessagePreserved,
  sessionHasOriginals,
  sessionPlaceholders,
  sessionHasMissingInput,
  sessionTextSha256: sha(sessionText),
  lastRequestSha256: sha(lastText),
  tokensIn: sawUsage ? tokensIn : null,
  tokensOut: sawUsage ? tokensOut : null,
  finalText: finalText.slice(0, 400),
  stderr: res.err.slice(-300),
};
writeFileSync(path.join(workdir, "meta.json"), JSON.stringify(meta, null, 2));
writeFileSync(path.join(workdir, "requests.json"), JSON.stringify(requests, null, 2));
if (res.code !== 0) process.stderr.write(res.err.slice(-500) + "\n");
console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensIn: meta.tokensIn ?? 0, tokensOut: meta.tokensOut ?? 0, costUsd: 0, skillTriggered: meta.skillTriggered })}`);
rmSync(home, { recursive: true, force: true });
if (res.code !== 0) process.exit(1);
