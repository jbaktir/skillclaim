/**
 * Optional fields of a manifest `run` block (benchmarks/<skill>/manifest.json).
 * Defaults live in one table: RUN_DEFAULTS. A bad optional value falls back to
 * the default and prints one warning, so a typo never stops a benchmark.
 */
export interface RunConfigInput {
  promptMode?: unknown;
  skillLayout?: unknown;
  placebo?: unknown;
  runs?: unknown;
  seed?: unknown;
  timeoutMs?: unknown;
  checkTimeoutMs?: unknown;
  contextLimit?: unknown;
  outputLimit?: unknown;
}

export interface RunConfig {
  promptMode: "mention" | "none";
  skillLayout: "single" | "skills-dir" | "none";
  placebo: boolean;
  runs: number;
  seed: number;
  timeoutMs: number;
  checkTimeoutMs: number;
  contextLimit: number;
  outputLimit: number;
}

export const RUN_DEFAULTS: RunConfig = {
  promptMode: "mention",
  skillLayout: "single",
  placebo: true,
  runs: 5,
  seed: 42,
  timeoutMs: 300000,
  checkTimeoutMs: 60000,
  contextLimit: 32768,
  outputLimit: 4096,
};

export type Warn = (message: string) => void;

function bad(key: string, raw: unknown, fallback: unknown, allowed: string, warn: Warn): void {
  warn(`warning: manifest run.${key} ${JSON.stringify(raw)} is not ${allowed}; using ${JSON.stringify(fallback)}.`);
}

export function normalizeRunConfig(input: RunConfigInput, warn: Warn = (m) => console.warn(m)): RunConfig {
  const out: RunConfig = { ...RUN_DEFAULTS };

  if (input.promptMode !== undefined) {
    if (input.promptMode === "mention" || input.promptMode === "none") out.promptMode = input.promptMode;
    else bad("promptMode", input.promptMode, RUN_DEFAULTS.promptMode, '"mention" or "none"', warn);
  }
  if (input.skillLayout !== undefined) {
    if (input.skillLayout === "single" || input.skillLayout === "skills-dir" || input.skillLayout === "none") out.skillLayout = input.skillLayout;
    else bad("skillLayout", input.skillLayout, RUN_DEFAULTS.skillLayout, '"single", "skills-dir" or "none"', warn);
  }
  if (input.placebo !== undefined) {
    if (typeof input.placebo === "boolean") out.placebo = input.placebo;
    else bad("placebo", input.placebo, RUN_DEFAULTS.placebo, "true or false", warn);
  }
  if (input.runs !== undefined) {
    if (typeof input.runs === "number" && Number.isInteger(input.runs) && input.runs >= 1) out.runs = input.runs;
    else bad("runs", input.runs, RUN_DEFAULTS.runs, "an integer >= 1", warn);
  }
  if (input.seed !== undefined) {
    if (typeof input.seed === "number" && Number.isFinite(input.seed)) out.seed = input.seed;
    else bad("seed", input.seed, RUN_DEFAULTS.seed, "a number", warn);
  }
  for (const key of ["timeoutMs", "checkTimeoutMs", "contextLimit", "outputLimit"] as const) {
    const raw = input[key];
    if (raw === undefined) continue;
    if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) out[key] = raw;
    else bad(key, raw, RUN_DEFAULTS[key], "a number > 0", warn);
  }
  return out;
}
