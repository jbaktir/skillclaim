#!/usr/bin/env node
import { existsSync } from "node:fs";
import path from "node:path";
import { commandAdapter } from "./agents/command.js";
import { claudeAdapter } from "./agents/claude.js";
import { openaiAdapter } from "./agents/openai.js";
import { runSuite } from "./runner.js";
import type { AgentAdapter } from "./types.js";
import { VERSION } from "./version.js";

interface ParsedArgs {
  command: string;
  positional: string[];
  flags: Record<string, string | boolean>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const flags: Record<string, string | boolean> = {};
  const positional: string[] = [];
  let command = "";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq > 0) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("--")) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (!command) {
      command = arg;
    } else {
      positional.push(arg);
    }
  }
  return { command, positional, flags };
}

function str(flags: Record<string, string | boolean>, key: string): string | undefined {
  const v = flags[key];
  return typeof v === "string" ? v : undefined;
}

function num(flags: Record<string, string | boolean>, key: string, fallback: number): number {
  const raw = str(flags, key);
  if (raw === undefined) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`--${key} must be a number`);
  return n;
}

const USAGE = `skilllift ${VERSION} - measure the real lift of an agent skill

Usage:
  skilllift run <skillDir> --tasks <tasksDir> --agent <command|claude|openai> [options]

Required:
  <skillDir>              Directory with a SKILL.md
  --tasks <dir>           Directory of task folders (prompt.md + check.sh|check|task.json)
  --agent <name>          command | claude | openai

Options:
  --agent-cmd <cmd>       Shell command for the "command" adapter (placeholders: {prompt}, {prompt_file}, {workdir}, {skill_dir})
  --repo <dir>            Repository to test on (default: current directory)
  --runs <n>              Runs per task per arm (default: 1)
  --seed <n>              Seed for pair order and bootstrap (default: 42)
  --out <dir>             Output directory (default: ./skilllift-results)
  --timeout <ms>          Per-run agent timeout (default: 300000)
  --check-timeout <ms>    Per-run check timeout (default: 60000)
  --model <id>            Model id for the "openai" adapter
  --base-url <url>        OpenAI-compatible base URL (default: http://127.0.0.1:18020/v1)
  --api-key-env <VAR>     Env var that holds the model API key (default: none for local)
  --input-price <usd>     Price per 1M input tokens for cost estimate (openai adapter)
  --output-price <usd>    Price per 1M output tokens for cost estimate (openai adapter)
  --quiet                 Do not print the live run log or table
  -h, --help              Show this help
  -v, --version           Show the version

Example:
  skilllift run ./skills/my-skill --tasks ./evals --agent claude --runs 3
`;

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.flags.version || parsed.flags.v || parsed.command === "version") {
    console.log(VERSION);
    return;
  }
  if (parsed.flags.help || parsed.flags.h || !parsed.command || parsed.command === "help") {
    console.log(USAGE);
    return;
  }
  if (parsed.command !== "run") {
    throw new Error(`Unknown command "${parsed.command}". Use "skilllift run ...".`);
  }

  const skillDir = parsed.positional[0];
  if (!skillDir) throw new Error("Missing <skillDir>.");
  const tasksDir = str(parsed.flags, "tasks");
  if (!tasksDir) throw new Error("Missing --tasks <dir>.");
  const agentName = str(parsed.flags, "agent");
  if (!agentName) throw new Error("Missing --agent <command|claude|openai>.");

  const repoDir = path.resolve(str(parsed.flags, "repo") ?? process.cwd());
  if (!existsSync(repoDir)) throw new Error(`Repo directory not found: ${repoDir}`);

  let agent: AgentAdapter;
  if (agentName === "command") {
    const cmd = str(parsed.flags, "agent-cmd");
    if (!cmd) throw new Error('The "command" adapter needs --agent-cmd "<shell command>".');
    agent = commandAdapter(cmd);
  } else if (agentName === "claude") {
    agent = claudeAdapter();
  } else if (agentName === "openai") {
    const baseUrl = str(parsed.flags, "base-url") ?? "http://127.0.0.1:18020/v1";
    const model = str(parsed.flags, "model") ?? "local";
    const inPrice = str(parsed.flags, "input-price");
    const outPrice = str(parsed.flags, "output-price");
    agent = openaiAdapter({
      baseUrl,
      model,
      inputPricePerMillion: inPrice !== undefined ? Number(inPrice) : undefined,
      outputPricePerMillion: outPrice !== undefined ? Number(outPrice) : undefined,
      apiKeyEnv: str(parsed.flags, "api-key-env"),
    });
  } else {
    throw new Error(`Unknown agent "${agentName}". Use command, claude or openai.`);
  }

  await runSuite({
    skillDir,
    tasksDir,
    repoDir,
    agent,
    runs: num(parsed.flags, "runs", 1),
    seed: num(parsed.flags, "seed", 42),
    timeoutMs: num(parsed.flags, "timeout", 300000),
    checkTimeoutMs: num(parsed.flags, "check-timeout", 60000),
    outDir: path.resolve(str(parsed.flags, "out") ?? path.join(process.cwd(), "skilllift-results")),
    quiet: parsed.flags.quiet === true,
  });
}

main().catch((err) => {
  process.stderr.write(`skilllift: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
