import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { AgentAdapter, AgentRequest, AgentResponse } from "../types.js";
import { runProcess, shellQuote } from "../util.js";

/**
 * Generic adapter: run any CLI that takes a prompt as a shell command.
 * Placeholders: {prompt}, {prompt_file}, {workdir}, {skill_dir}.
 * The prompt is also passed on stdin and in SKILLLIFT_PROMPT.
 * A command may print a line `SKILLLIFT_USAGE {"tokensIn":..,"tokensOut":..,"costUsd":..}`.
 */
export function commandAdapter(command: string): AgentAdapter {
  return {
    name: "command",
    async run(req: AgentRequest): Promise<AgentResponse> {
      const promptFile = path.join(req.workdir, ".skilllift-prompt.md");
      await writeFile(promptFile, req.prompt, "utf8");
      const expanded = command
        .replaceAll("{prompt_file}", shellQuote(promptFile))
        .replaceAll("{prompt}", shellQuote(req.prompt))
        .replaceAll("{workdir}", shellQuote(req.workdir))
        .replaceAll("{skill_dir}", shellQuote(req.skillDir));

      const env: NodeJS.ProcessEnv = {
        ...process.env,
        SKILLLIFT_PROMPT: req.prompt,
        SKILLLIFT_PROMPT_FILE: promptFile,
        SKILLLIFT_WORKDIR: req.workdir,
        SKILLLIFT_SKILL_DIR: req.skillDir,
        SKILLLIFT_SKILL_NAME: req.skillName,
        SKILLLIFT_WITH_SKILL: req.withSkill ? "1" : "0",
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
      for (const line of res.stdout.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("SKILLLIFT_USAGE ")) continue;
        try {
          const usage = JSON.parse(trimmed.slice("SKILLLIFT_USAGE ".length)) as {
            tokensIn?: number;
            tokensOut?: number;
            costUsd?: number;
          };
          if (typeof usage.tokensIn === "number") tokensIn = usage.tokensIn;
          if (typeof usage.tokensOut === "number") tokensOut = usage.tokensOut;
          if (typeof usage.costUsd === "number") costUsd = usage.costUsd;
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
        error: res.timedOut
          ? `agent timed out after ${req.timeoutMs} ms`
          : res.code !== 0
            ? res.stderr.trim().slice(0, 2000) || `agent exited with code ${res.code}`
            : undefined,
      };
    },
  };
}
