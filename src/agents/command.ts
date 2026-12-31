import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { AgentAdapter, AgentRequest, AgentResponse } from "../types.js";
import { runProcess, shellQuote } from "../util.js";

/**
 * Generic adapter: run any CLI that takes a prompt as a shell command.
 * Placeholders: {prompt}, {prompt_file}, {workdir}, {skill_dir}.
 * The prompt is also passed on stdin and in SKILLCLAIM_PROMPT.
 * A command may print a line `SKILLCLAIM_USAGE {"tokensIn":..,"tokensOut":..,"costUsd":..}`.
 */
export function commandAdapter(command: string): AgentAdapter {
  return {
    name: "command",
    version: "command: " + command,
    model: null,
    async run(req: AgentRequest): Promise<AgentResponse> {
      const promptFile = path.join(req.workdir, ".skillclaim-prompt.md");
      await writeFile(promptFile, req.prompt, "utf8");
      const expanded = command
        .replaceAll("{prompt_file}", shellQuote(promptFile))
        .replaceAll("{prompt}", shellQuote(req.prompt))
        .replaceAll("{workdir}", shellQuote(req.workdir))
        .replaceAll("{skill_dir}", shellQuote(req.skillDir));

      const env: NodeJS.ProcessEnv = {
        ...process.env,
        SKILLCLAIM_PROMPT: req.prompt,
        SKILLCLAIM_PROMPT_FILE: promptFile,
        SKILLCLAIM_WORKDIR: req.workdir,
        SKILLCLAIM_SKILL_DIR: req.skillDir,
        SKILLCLAIM_SKILL_NAME: req.skillName,
        SKILLCLAIM_WITH_SKILL: req.withSkill ? "1" : "0",
      };

      const res = await runProcess(expanded, [], {
        cwd: req.workdir,
        env,
        input: req.prompt,
        timeoutMs: req.timeoutMs,
        shell: true,
      });

      let tokensIn: number | null = null;
      let tokensOut: number | null = null;
      let costUsd: number | null = null;
      let skillTriggered: boolean | null = null;
      let loaded: boolean | null = null;
      for (const line of res.stdout.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("SKILLCLAIM_USAGE ")) continue;
        try {
          const usage = JSON.parse(trimmed.slice("SKILLCLAIM_USAGE ".length)) as {
            tokensIn?: number;
            tokensOut?: number;
            costUsd?: number;
            skillTriggered?: boolean;
            loaded?: boolean;
          };
          if (typeof usage.tokensIn === "number") tokensIn = usage.tokensIn;
          if (typeof usage.tokensOut === "number") tokensOut = usage.tokensOut;
          if (typeof usage.costUsd === "number") costUsd = usage.costUsd;
          if (typeof usage.skillTriggered === "boolean") skillTriggered = usage.skillTriggered;
          if (typeof usage.loaded === "boolean") loaded = usage.loaded;
        } catch {
          // ignore a malformed usage line
        }
      }

      return {
        exitCode: res.code,
        timedOut: res.timedOut,
        tokensIn,
        tokensOut,
        costUsd,
        skillTriggered,
        ...(loaded !== null ? { loaded } : {}),
        error: res.timedOut
          ? `agent timed out after ${req.timeoutMs} ms`
          : res.code !== 0
            ? res.stderr.trim().slice(0, 2000) || `agent exited with code ${res.code}`
            : undefined,
      };
    },
  };
}
