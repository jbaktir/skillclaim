import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AgentAdapter, AgentRequest, AgentResponse } from "../types.js";

export interface OpenAIOptions {
  baseUrl: string;
  model: string;
  inputPricePerMillion?: number;
  outputPricePerMillion?: number;
  apiKeyEnv?: string;
}

interface ChatCompletion {
  choices?: { message?: { content?: string } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

/**
 * Adapter for any OpenAI-compatible chat completions endpoint (for example a
 * local vLLM or Ollama server). Single-turn text completion: the reply is
 * saved to agent-output.md in the workspace. No tool use in v0.1.
 */
export function openaiAdapter(opts: OpenAIOptions): AgentAdapter {
  return {
    name: "openai",
    version: "openai-compat/1 (single-turn, temperature 0)",
    model: opts.model,
    temperature: 0,
    async run(req: AgentRequest): Promise<AgentResponse> {
      let skillText = "";
      if (req.withSkill) {
        try {
          skillText = await readFile(path.join(req.skillDir, "SKILL.md"), "utf8");
        } catch {
          skillText = "";
        }
      }
      const system =
        "You are a coding agent working in a repository. Reply with code or file changes only.";
      const user = req.withSkill && skillText
        ? `Follow this skill:\n\n${skillText.trim()}\n\nTask:\n${req.prompt}`
        : req.prompt;

      const apiKey = opts.apiKeyEnv ? process.env[opts.apiKeyEnv] : undefined;
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (apiKey) headers.authorization = `Bearer ${apiKey}`;

      const url = `${opts.baseUrl.replace(/\/+$/, "")}/chat/completions`;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: opts.model,
            temperature: 0,
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
          }),
          signal: AbortSignal.timeout(req.timeoutMs),
        });
        const text = await res.text();
        if (!res.ok) {
          return {
            exitCode: 1,
            timedOut: false,
            tokensIn: null,
            tokensOut: null,
            costUsd: null,
            error: `model endpoint returned ${res.status}: ${text.slice(0, 500)}`,
          };
        }
        const data = JSON.parse(text) as ChatCompletion;
        const reply = data.choices?.[0]?.message?.content ?? "";
        await writeFile(path.join(req.workdir, "agent-output.md"), reply, "utf8");
        const tokensIn = typeof data.usage?.prompt_tokens === "number" ? data.usage.prompt_tokens : null;
        const tokensOut =
          typeof data.usage?.completion_tokens === "number" ? data.usage.completion_tokens : null;
        let costUsd: number | null = 0;
        if (opts.inputPricePerMillion !== undefined && opts.outputPricePerMillion !== undefined) {
          costUsd =
            ((tokensIn ?? 0) * opts.inputPricePerMillion + (tokensOut ?? 0) * opts.outputPricePerMillion) /
            1_000_000;
        }
        return { exitCode: 0, timedOut: false, tokensIn, tokensOut, costUsd };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const timedOut = err instanceof Error && (err.name === "TimeoutError" || /timeout/i.test(message));
        return {
          exitCode: null,
          timedOut,
          tokensIn: null,
          tokensOut: null,
          costUsd: null,
          error: timedOut ? `model call timed out after ${req.timeoutMs} ms` : message.slice(0, 2000),
        };
      }
    },
  };
}
