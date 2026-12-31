export interface Task {
  id: string;
  dir: string;
  prompt: string;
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

export interface RunResult {
  taskId: string;
  run: number;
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

export interface TaskSummary extends PairStats {
  taskId: string;
  durationMs: MetricStats | null;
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

export type ClaimVerdict = "supported" | "not_supported" | "untestable";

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
  schema: 1;
  version: string;
  generatedAt: string;
  environment: Environment;
  skill: { name: string; dir: string };
  repo: string;
  tasksDir: string;
  agent: string;
  runs: number;
  seed: number;
  tasks: { id: string }[];
  runsData: RunResult[];
  summary: Summary;
  claim?: ClaimBlock;
}
