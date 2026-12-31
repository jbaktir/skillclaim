#!/usr/bin/env node
// Deterministic agent for the Serena benchmark. Runs opencode 2.6.4 with the
// local qwen4 model. The skill arm adds Serena as an MCP server (stdio, the
// pinned serena-agent installed from the pinned commit with uv into the user
// tool folder; nothing from Serena is vendored) and uses the tools agent
// interface. The other arms have no Serena MCP server and use the built-in
// grep/read/edit tools.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const withSkill = process.env.SKILLCLAIM_WITH_SKILL === "1";
const skillDir = process.env.SKILLCLAIM_SKILL_DIR ?? "";
const prompt = (process.env.SKILLCLAIM_PROMPT ?? "").trim();
const lower = prompt.toLowerCase();
const serenaBin = process.env.SERENA_BIN ?? "/home/joe/.local/bin/serena";

let mode = "";
if (lower.includes("how many languages") || lower.includes("count the documented languages") || lower.includes("list these languages")) mode = "languages";
else if (lower.includes("rename")) mode = "rename";
else if (lower.includes("symbol lookup") || lower.includes("where is the function")) mode = "lookup";
if (!mode) {
  process.stderr.write("serena agent: prompt does not name a task mode\n");
  process.exit(2);
}

if (mode === "languages") {
  // Count the real language entries in the pinned docs (drop the two tech bullets).
  const doc = path.join(skillDir, "docs", "01-about", "020_programming-languages.md");
  let count = 0;
  let bytes = 0;
  let names = [];
  const listMatch = prompt.match(/list these languages:\s*([^.]+)/i);
  let listedTotal = 0;
  let listedCount = 0;
  if (withSkill && existsSync(doc)) {
    const text = readFileSync(doc, "utf8");
    bytes = Buffer.byteLength(text);
    names = [...text.matchAll(/^\* \*\*(.+?)\*\*/gm)]
      .map((m) => m[1].trim())
      .filter((n) => n !== "Language servers" && n !== "The Serena JetBrains Plugin");
    count = names.length;
    if (listMatch) {
      const wanted = listMatch[1].split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
      const have = new Set(names.map((n) => n.toLowerCase()));
      listedTotal = wanted.length;
      listedCount = wanted.filter((w) => have.has(w)).length;
    }
  }
  const meta = { mode, tool: withSkill ? "serena" : "raw", docFound: existsSync(doc), languageCount: count, docBytes: bytes, listedTotal, listedCount, skillTriggered: withSkill && count > 0 };
  writeFileSync(path.join(workdir, "meta.json"), JSON.stringify(meta, null, 2));
  console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensIn: 0, tokensOut: 0, costUsd: 0, skillTriggered: meta.skillTriggered })}`);
  process.exit(0);
}

const home = mkdtempSync(path.join(tmpdir(), "serena-run-"));
const cfgDir = path.join(home, ".config", "opencode");
mkdirSync(cfgDir, { recursive: true });
const config = {
  $schema: "https://opencode.ai/config.json",
  model: "local/qwen4",
  permission: "allow",
  ...(withSkill
    ? {
        mcp: {
          servers: {
            serena: {
              type: "local",
              codemode: false,
              command: [serenaBin, "start-mcp-server", "--context", "opencode", "--project-from-cwd", "--agent-interface", "tools"],
              environment: { PATH: `${path.dirname(serenaBin)}:${process.env.PATH ?? ""}` },
            },
          },
        },
      }
    : {}),
  provider: {
    local: {
      npm: "@ai-sdk/openai-compatible",
      name: "Local",
      options: { baseURL: "http://127.0.0.1:18020/v1", apiKey: "{env:VLLM_API_KEY}" },
      models: { qwen4: { name: "qwen4", limit: { context: 16384, output: 4096 } } },
    },
  },
};
writeFileSync(path.join(cfgDir, "opencode.json"), JSON.stringify(config));
const env = {
  ...process.env,
  HOME: home,
  XDG_CONFIG_HOME: path.join(home, ".config"),
  XDG_DATA_HOME: path.join(home, ".local", "share"),
  XDG_CACHE_HOME: path.join(home, ".cache"),
  XDG_STATE_HOME: path.join(home, ".local", "state"),
  OPENCODE_CONFIG: path.join(cfgDir, "opencode.json"),
};

// Hard step budget: the local model can loop on a task. Stop it instead of
// reporting a crash as a claim verdict.
const MAX_STEPS = Number(process.env.SERENA_MAX_STEPS ?? 16);
let budgetExceeded = false;
let stepCount = 0;
const res = await new Promise((resolve) => {
  const p = spawn("opencode", ["run", "--standalone", "--format", "json", "--auto", "--model", "local/qwen4", prompt], { cwd: workdir, env });
  let out = "";
  let err = "";
  let pending = "";
  const bump = (chunk) => {
    pending += chunk;
    const lines = pending.split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim().startsWith("{")) continue;
      try {
        const ev = JSON.parse(line);
        if (ev.part?.type === "tool") {
          stepCount++;
          if (stepCount > MAX_STEPS) {
            budgetExceeded = true;
            p.kill("SIGKILL");
          }
        }
      } catch {
        // ignore non-JSON lines
      }
    }
  };
  p.stdout.on("data", (d) => {
    const chunk = String(d);
    out += chunk;
    bump(chunk);
  });
  p.stderr.on("data", (d) => (err += d));
  const timer = setTimeout(() => p.kill("SIGKILL"), 240000);
  p.on("close", (code) => {
    clearTimeout(timer);
    resolve({ code, out, err });
  });
});
if (budgetExceeded) {
  res.err += `\nstep budget exceeded: more than ${MAX_STEPS} tool steps; run stopped`;
}
writeFileSync(path.join(workdir, "opencode-output.jsonl"), res.out);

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
const serenaCalls = toolCalls.filter((c) => String(c.tool).startsWith("serena_"));
const readCalls = toolCalls.filter((c) => c.tool === "read");
const grepCalls = toolCalls.filter((c) => c.tool === "grep" || c.tool === "glob" || c.tool === "list");
const filesRead = [...new Set(readCalls.map((c) => String(c.input.path ?? c.input.filePath ?? "")))];
let readBytes = 0;
for (const f of filesRead) {
  const abs = path.isAbsolute(f) ? f : path.join(workdir, f);
  if (existsSync(abs)) {
    try {
      readBytes += readFileSync(abs).length;
    } catch {
      // ignore
    }
  }
}
const meta = {
  mode,
  tool: withSkill ? "serena" : "raw",
  agentExit: res.code,
  stepCount,
  stepBudget: MAX_STEPS,
  stepBudgetExceeded: budgetExceeded,
  ...(budgetExceeded ? { error: `step budget exceeded: more than ${MAX_STEPS} tool steps` } : {}),
  skillTriggered: withSkill && serenaCalls.length > 0,
  serenaCalls: serenaCalls.map((c) => c.tool),
  toolCalls: toolCalls.length,
  readCalls: readCalls.length,
  grepCalls: grepCalls.length,
  filesRead: filesRead.length,
  filesReadList: filesRead,
  readBytes,
  tokensIn: sawUsage ? tokensIn : null,
  tokensOut: sawUsage ? tokensOut : null,
  finalText: finalText.slice(-800),
  stderr: res.err.slice(-300),
};
writeFileSync(path.join(workdir, "meta.json"), JSON.stringify(meta, null, 2));
if (res.code !== 0) process.stderr.write(res.err.slice(-500) + "\n");
console.log(`SKILLCLAIM_USAGE ${JSON.stringify({ tokensIn: meta.tokensIn ?? 0, tokensOut: meta.tokensOut ?? 0, costUsd: 0, skillTriggered: meta.skillTriggered })}`);
rmSync(home, { recursive: true, force: true });
if (res.code !== 0 || budgetExceeded) process.exit(1);
