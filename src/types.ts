export interface Task {
  id: string;
  dir: string;
  /** Per-task repo copy (task.json "repo"), or undefined to use the benchmark repo. */
  repoDir?: string;
  prompt: string;
  /** Answer terms that must not appear in the prompt (leak check). */
  leakTerms?: string[];
  /** Shell command to run inside the workspace copy. Exit 0 = pass. */
  check: string;
}

export interface AgentRequest {
  prompt: string;
  workdir: string;
  withSkill: boolean;
  skillDir: string;
  skillName: string;
  timeoutMs: number;
}

export interface AgentResponse {
  exitCode: number | null;
  timedOut: boolean;
  tokensIn: number | null;
  tokensOut: number | null;
  costUsd: number | null;
  error?: string;
  /** Did the agent load the skill (or turn on the tool)? null = not known. */
  skillTriggered?: boolean | null;
  /** Did the tool/plugin load (for tool benchmarks where trigger means load)? null = not known. */
  loaded?: boolean | null;
}

export interface AgentAdapter {
  name: string;
  /** Version or description of the agent/endpoint, recorded in results. */
  version: string;
  /** Model id, or null if the agent does not report one. */
  model: string | null;
  /** Sampling temperature used by the adapter, or null if not controlled. */
  temperature?: number | null;
  run(req: AgentRequest): Promise<AgentResponse>;
}

export type Arm = "skill" | "placebo" | "none";

export interface RunResult {
  taskId: string;
  run: number;
  /** Which arm this run belongs to. */
  arm: Arm;
  /** True only for the skill arm. */
  withSkill: boolean;
  order: number;
  passed: boolean;
  checkExitCode: number | null;
  agentExitCode: number | null;
  timedOut: boolean;
  durationMs: number;
  tokensIn: number | null;
  tokensOut: number | null;
  costUsd: number | null;
  error?: string;
  /** Did the agent actually load the skill in this run? null = unknown. */
  skillTriggered?: boolean | null;
  /** Did the tool/plugin load in this run? Used for DCP, where trigger only means loaded. */
  loaded?: boolean | null;
  /** Token count (cl100k) of the instruction text installed for this run's arm. */
  promptTokens?: number;
  /** Both skill and placebo instruction token counts recorded on every edition 2 run. */
  promptTokensByArm?: { skill: number; placebo: number; none: number };
}

export interface TriggerSummary {
  skillRuns: number;
  triggered: number;
  notTriggered: number;
  unknown: number;
  rate: number | null;
}

export interface LoadSummary {
  skillRuns: number;
  loaded: number;
  notLoaded: number;
  unknown: number;
  rate: number | null;
}

export interface PromptLeakSummary {
  tasks: number;
  checked: number;
  clean: boolean;
  leakedTasks: string[];
}

export interface PromptLeakCheck {
  terms: number;
  leaked: string[];
  clean: boolean;
}

export interface PairStats {
  pairs: number;
  withPass: number;
  withoutPass: number;
  passRateWith: number;
  passRateWithout: number;
  diff: number;
  ci95: [number, number] | null;
}

export interface MetricStats {
  pairs: number;
  withMean: number;
  withoutMean: number;
  diff: number;
  ci95: [number, number] | null;
}

export interface DiffStats {
  pairs: number;
  aPass: number;
  bPass: number;
  passRateA: number;
  passRateB: number;
  diff: number;
  ci95: [number, number] | null;
}

export interface TaskSummary extends PairStats {
  taskId: string;
  durationMs: MetricStats | null;
  /** Passes in the placebo arm (0 if the run had no placebo arm). */
  placeboPairs: number;
  placeboPass: number;
  passRatePlacebo: number;
  skillVsPlacebo: DiffStats | null;
}

export interface PlaceboSummary {
  pairs: number;
  passes: number;
  passRate: number;
  /** Skill arm compared with the placebo arm (empty skill folder, same prompt). */
  skillVsPlacebo: DiffStats;
  metrics: {
    durationMs: MetricStats | null;
    tokensIn: MetricStats | null;
    tokensOut: MetricStats | null;
    costUsd: MetricStats | null;
  };
}

export interface Summary {
  pairs: number;
  passes: { withSkill: number; withoutSkill: number };
  passRate: { withSkill: number; withoutSkill: number; diff: number; ci95: [number, number] | null };
  metrics: {
    durationMs: MetricStats | null;
    tokensIn: MetricStats | null;
    tokensOut: MetricStats | null;
    costUsd: MetricStats | null;
  };
  /** Placebo control: an empty skill folder run through the same harness and tasks. */
  placebo: PlaceboSummary | null;
  /** Trigger rate over the skill arm (new runs; null when no run reported it). */
  triggers?: TriggerSummary | null;
  /** Load rate over the skill arm for tool benchmarks (DCP: plugin loaded, not a skill trigger). */
  loads?: LoadSummary | null;
  /** Word count of the installed instruction text per arm (length-matched placebo check). */
  promptTokens?: { skill: number; placebo: number; none: number } | null;
  /** Prompt leak check over the task prompts (new runs; null when not recorded). */
  promptLeak?: PromptLeakSummary | null;
  perTask: TaskSummary[];
  verdict: "helped" | "hurt" | "no clear pass-rate difference";
  verdictNote: string;
}

export interface Environment {
  /** ISO date and time the runs were made. */
  date: string;
  node: string;
  platform: string;
  release: string;
  arch: string;
  machine: string;
  cpuModel: string;
  agent: { name: string; version: string };
  model: string | null;
  temperature: number | null;
  seed: number;
  runs: number;
  /** Arms run for every task and run index. */
  arms: Arm[];
  /** "mention": the prompt names the skill. "none": the prompt never mentions a skill. */
  promptMode?: "mention" | "none";
  /** "single": one skill folder. "skills-dir": every folder under skills/ is installed. */
  skillLayout?: "single" | "skills-dir" | "none";
  skill: {
    name: string;
    /** SHA-256 of the skill's SKILL.md. */
    sha256: string;
    /** Source repo URL for a third-party skill, if known. */
    sourceRepo: string | null;
    /** Pinned source commit for a third-party skill, if known. */
    sourceCommit: string | null;
    license: string | null;
  };
}

export type ClaimMetric =
  | "passRateWith"
  | "passRateWithout"
  | "passRateDiff"
  | "tokensOutReductionPct"
  | "tokensInReductionPct"
  | "wallTimeReductionPct"
  | "costReductionPct";

export interface ClaimTest {
  /** What is measured. Reduction metrics are positive when the with-skill arm is lower. */
  metric: ClaimMetric;
  op: ">=" | "<=" | ">" | "<";
  /** Value the claim says should be met (for example 60 for "60% fewer tokens"). */
  expected: number;
  /** Allowed slack below/above the expected value. */
  tolerance: number;
  /** Restrict pass-rate metrics to these task ids. */
  tasks?: string[];
  /** If set, the claim only counts as supported when the with-skill pass rate is at least this. */
  minPassRateWith?: number;
  /** One-line description of the test. */
  description: string;
  /** Which arm the skill is compared with. Default: placebo when the run has one, else the no-skill baseline. */
  baseline?: "placebo" | "none";
}

export interface ClaimDef {
  id: string;
  /** Exact words from the skill's README or docs. */
  quote: string;
  /** Where the quote comes from. */
  source: string;
  /** Date the claim was read (ISO date). */
  dateRead: string;
  testable: boolean;
  /** Why the claim cannot be tested here (required when testable is false). */
  reason?: string;
  /** What a test would need (for untestable claims). */
  proposedTest?: string;
  test?: ClaimTest;
}

export type ClaimVerdict = "supported" | "not_supported" | "untestable" | "inconclusive";

export interface ClaimResult {
  id: string;
  quote: string;
  source: string;
  dateRead: string;
  verdict: ClaimVerdict;
  metric?: ClaimMetric;
  op?: string;
  expected?: number;
  tolerance?: number;
  observed?: number | null;
  minPassRateWith?: number;
  observedPassRateWith?: number | null;
  pairs?: number;
  /** Number of distinct tasks in the claim scope (new rules). */
  tasks?: number;
  /** Bootstrap 95% interval on the pass-rate difference (or metric reduction) for the claim scope. */
  ci95?: [number, number] | null;
  reason?: string;
}

export interface ClaimBlock {
  skill: string;
  sourceCommit: string | null;
  claims: ClaimDef[];
  verdicts: ClaimResult[];
}

export interface Results {
  tool: "skillclaim";
  schema: 2;
  /** 2 = edition 2 rules: length-matched placebo, bootstrap interval, inconclusive when weak. Old files lack it. */
  edition?: 2;
  version: string;
  generatedAt: string;
  environment: Environment;
  skill: { name: string; dir: string };
  repo: string;
  tasksDir: string;
  agent: string;
  runs: number;
  seed: number;
  tasks: { id: string; promptSha256?: string; promptLeak?: PromptLeakCheck }[];
  runsData: RunResult[];
  summary: Summary;
  claim?: ClaimBlock;
  /** Pre-registration: hash of the manifest before the run (new runs only). */
  preregistration?: { manifestSha256: string; manifestPath: string; hashedAt: string };
}
