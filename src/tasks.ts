import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { Task } from "./types.js";

export function loadTasks(tasksDir: string): Task[] {
  const abs = path.resolve(tasksDir);
  if (!existsSync(abs)) throw new Error(`Tasks directory not found: ${abs}`);
  const entries = readdirSync(abs)
    .filter((name) => !name.startsWith(".") && !name.startsWith("_"))
    .filter((name) => statSync(path.join(abs, name)).isDirectory())
    .sort();

  const tasks: Task[] = [];
  for (const name of entries) {
    const dir = path.join(abs, name);
    const promptFile = ["prompt.md", "prompt.txt"].map((f) => path.join(dir, f)).find((f) => existsSync(f));
    if (!promptFile) throw new Error(`Task "${name}" has no prompt.md or prompt.txt`);
    const prompt = readFileSync(promptFile, "utf8").trim();
    if (!prompt) throw new Error(`Task "${name}" has an empty prompt`);

    let check: string | null = null;
    let leakTerms: string[] = [];
    let repoDir: string | undefined;
    const metaFile = path.join(dir, "task.json");
    if (existsSync(metaFile)) {
      const meta = JSON.parse(readFileSync(metaFile, "utf8")) as { check?: string; leakTerms?: unknown; repo?: unknown };
      if (typeof meta.check === "string" && meta.check.trim()) check = meta.check.trim();
      if (Array.isArray(meta.leakTerms) && meta.leakTerms.every((x) => typeof x === "string")) leakTerms = meta.leakTerms as string[];
      if (typeof meta.repo === "string" && meta.repo.trim()) repoDir = path.resolve(dir, meta.repo.trim());
    }
    if (!check) {
      if (existsSync(path.join(dir, "check.sh"))) check = "sh {taskDir}/check.sh";
      else if (existsSync(path.join(dir, "check"))) check = "sh {taskDir}/check";
    }
    if (!check) throw new Error(`Task "${name}" has no check (use task.json, check.sh or check)`);

    tasks.push({ id: name, dir, ...(repoDir ? { repoDir } : {}), prompt, check, ...(leakTerms.length ? { leakTerms } : {}) });
  }
  if (tasks.length === 0) throw new Error(`No tasks found in ${abs}`);
  return tasks;
}

export function expandCheck(check: string, taskDir: string, workdir: string): string {
  return check.replaceAll("{taskDir}", taskDir).replaceAll("{workdir}", workdir);
}
