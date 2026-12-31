import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AgentAdapter, AgentRequest, AgentResponse } from "../types.js";
import { runProcess } from "../util.js";

export interface OpencodeOptions {
  /** Model in provider/model form. With baseUrl, the provider is "local". */
  model: string;
  /** OpenAI-compatible base URL. When set, a "local" provider is added to the config. */
  baseUrl?: string;
  /** Env var that holds the API key for the endpoint (referenced by name in the config). */
  apiKeyEnv?: string;
  /** Path to an existing opencode config file to use instead of the generated one. */
  configPath?: string;
  /** Context and output limits for the local provider model. */
  contextLimit?: number;
  outputLimit?: number;
}

interface OpencodeEvent {
  type?: string;
  error?: { message?: string; type?: string };
  part?: {
    type?: string;
    text?: string;
    tool?: string;
    cost?: number;
    tokens?: {
      input?: number;
      output?: number;
      reasoning?: number;
      cache?: { read?: number; write?: number };
    };
    state?: { status?: string; input?: Record<string, unknown> };
  };
}

function opencodeVersion(): string {
  try {
    return execFileSync("opencode", ["--version"], { encoding: "utf8", timeout: 10000 }).trim();
  } catch {
    return "unknown";
  }
}

let cachedVersion: string | null = null;
function version(): string {
  if (cachedVersion === null) cachedVersion = opencodeVersion();
  return cachedVersion;
}

/**
 * Adapter for the OpenCode CLI in headless JSON mode (tool-using coding agent).
 * Runs `opencode run --format json --auto --model <model> <prompt>` in the
 * workspace copy and saves the raw event stream to opencode-output.jsonl.
 */
export function opencodeAdapter(opts: OpencodeOptions): AgentAdapter {
  const hasLocal = typeof opts.baseUrl === "string" && opts.baseUrl !== "";
  const modelId = hasLocal ? `local/${opts.model}` : opts.model;
  return {
    name: "opencode",
    get version() {
      return `opencode ${version()} (run --format json --auto)`;
    },
    model: modelId,
    temperature: null,
    async run(req: AgentRequest): Promise<AgentResponse> {
      let configDir: string | null = null;
      const env: NodeJS.ProcessEnv = { ...process.env };
      try {
        if (opts.configPath) {
          env.OPENCODE_CONFIG = opts.configPath;
        } else if (hasLocal) {
          configDir = await mkdtemp(path.join(tmpdir(), "skillclaim-opencode-"));
          const config = {
            $schema: "https://opencode.ai/config.json",
            model: modelId,
            permission: "allow",
            provider: {
              local: {
                npm: "@ai-sdk/openai-compatible",
                name: "Local OpenAI-compatible endpoint",
                options: {
                  baseURL: opts.baseUrl,
                  ...(opts.apiKeyEnv ? { apiKey: `{env:${opts.apiKeyEnv}}` } : {}),
                },
                models: {
                  [opts.model]: {
                    name: opts.model,
                    limit: { context: opts.contextLimit ?? 32768, output: opts.outputLimit ?? 4096 },
                  },
                },
              },
            },
          };
          // Isolated home: keep the operator's global skills (~/.claude/skills,
          // ~/.agents/skills, ~/.config/opencode/skills) and plugins out of the
          // run. Only skills installed in the workspace must be visible.
          const home = path.join(configDir, "home");
          const configPath = path.join(home, ".config", "opencode", "opencode.json");
          await mkdir(path.dirname(configPath), { recursive: true });
          await mkdir(path.join(home, ".local", "share"), { recursive: true });
          await mkdir(path.join(home, ".cache"), { recursive: true });
          await mkdir(path.join(home, ".local", "state"), { recursive: true });
          await writeFile(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
          env.HOME = home;
          env.XDG_CONFIG_HOME = path.join(home, ".config");
          env.XDG_DATA_HOME = path.join(home, ".local", "share");
          env.XDG_CACHE_HOME = path.join(home, ".cache");
          env.XDG_STATE_HOME = path.join(home, ".local", "state");
          env.OPENCODE_CONFIG = configPath;
        }

        const res = await runProcess(
          "opencode",
          // --standalone starts a private server for this run, so the generated
          // config and env are always used instead of a shared background server.
          ["run", "--standalone", "--format", "json", "--auto", "--model", modelId, req.prompt],
          { cwd: req.workdir, env, timeoutMs: req.timeoutMs },
        );

        const events: OpencodeEvent[] = [];
        for (const line of res.stdout.split(/\r?\n/)) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("{")) continue;
          try {
            events.push(JSON.parse(trimmed) as OpencodeEvent);
          } catch {
            // ignore non-JSON lines
          }
        }
        // Keep the raw event stream in the workspace for the task check.
        try {
          await writeFile(path.join(req.workdir, "opencode-output.jsonl"), res.stdout, "utf8");
        } catch {
          // workspace may already be gone
        }

        let tokensIn: number | null = null;
        let tokensOut: number | null = null;
        let costUsd: number | null = null;
        let sawUsage = false;
        let sawCost = false;
        const errors: string[] = [];
        let skillTriggered = false;
        const skillName = req.skillName;
        for (const ev of events) {
          if (ev.type === "error" && ev.error) {
            errors.push(ev.error.message ?? ev.error.type ?? "opencode error");
          }
          const part = ev.part;
          if (part?.type === "tool") {
            const input = JSON.stringify(part.state?.input ?? {});
            const tool = String(part.tool ?? "");
            if (
              (tool === "skill" && (input.includes(skillName) || input === "{}")) ||
              input.includes(`.claude/skills/${skillName}`) ||
              input.includes(`/skills/${skillName}/`)
            ) {
              skillTriggered = true;
            }
          }
          if (part?.tokens && typeof part.tokens === "object") {
            const t = part.tokens;
            const input = (t.input ?? 0) + (t.cache?.read ?? 0) + (t.cache?.write ?? 0);
            const output = (t.output ?? 0) + (t.reasoning ?? 0);
            tokensIn = (tokensIn ?? 0) + input;
            tokensOut = (tokensOut ?? 0) + output;
            sawUsage = true;
          }
          if (typeof part?.cost === "number") {
            costUsd = (costUsd ?? 0) + part.cost;
            sawCost = true;
          }
        }
        if (!sawCost) costUsd = 0;

        const timedOut = res.timedOut;
        let error: string | undefined;
        if (timedOut) error = `agent timed out after ${req.timeoutMs} ms`;
        else if (errors.length > 0) error = errors.join("; ").slice(0, 2000);
        else if (res.code !== 0) error = res.stderr.trim().slice(0, 2000) || `opencode exited with code ${res.code}`;

        return {
          exitCode: res.code,
          timedOut,
          tokensIn: sawUsage ? tokensIn : null,
          tokensOut: sawUsage ? tokensOut : null,
          costUsd: sawUsage || sawCost ? costUsd : null,
          skillTriggered,
          error,
        };
      } catch (err) {
        return {
          exitCode: null,
          timedOut: false,
          tokensIn: null,
          tokensOut: null,
          costUsd: null,
          error: err instanceof Error ? err.message : String(err),
        };
      } finally {
        if (configDir) await rm(configDir, { recursive: true, force: true });
      }
    },
  };
}
