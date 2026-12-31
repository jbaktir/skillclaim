import type { AgentAdapter, AgentRequest, AgentResponse } from "../types.js";
import { runProcess } from "../util.js";

interface ClaudeJson {
  is_error?: boolean;
  result?: string;
  total_cost_usd?: number;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    cache_creation_input_tokens?: number;
    cache_read_input_tokens?: number;
  };
}

function parseClaudeJson(stdout: string): ClaudeJson | null {
  const text = stdout.trim();
  if (!text) return null;
  try {
    return JSON.parse(text) as ClaudeJson;
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1)) as ClaudeJson;
      } catch {
        return null;
      }
    }
    return null;
  }
}

/** Adapter for the Claude Code CLI in headless print mode. */
export function claudeAdapter(): AgentAdapter {
  return {
    name: "claude",
    version: "claude-cli -p --output-format json",
    model: null,
    async run(req: AgentRequest): Promise<AgentResponse> {
      const res = await runProcess(
        "claude",
        ["-p", "--output-format", "json", "--permission-mode", "acceptEdits"],
        {
          cwd: req.workdir,
          input: req.prompt,
          timeoutMs: req.timeoutMs,
        },
      );

      const parsed = parseClaudeJson(res.stdout);
      if (!parsed) {
        return {
          exitCode: res.code,
          timedOut: res.timedOut,
          tokensIn: null,
          tokensOut: null,
          costUsd: null,
          error: res.timedOut
            ? `agent timed out after ${req.timeoutMs} ms`
            : res.stderr.trim().slice(0, 2000) || "could not parse claude JSON output",
        };
      }

      const u = parsed.usage ?? {};
      const tokensIn =
        (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
      const tokensOut = u.output_tokens ?? 0;
      const isError = parsed.is_error === true;
      return {
        exitCode: isError ? 1 : (res.code ?? 0),
        timedOut: res.timedOut,
        tokensIn,
        tokensOut,
        costUsd: typeof parsed.total_cost_usd === "number" ? parsed.total_cost_usd : null,
        error: res.timedOut
          ? `agent timed out after ${req.timeoutMs} ms`
          : isError
            ? String(parsed.result ?? "claude reported an error").slice(0, 2000)
            : undefined,
      };
    },
  };
}
