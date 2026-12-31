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

export interface Results {
  tool: "skilllift";
  version: string;
  generatedAt: string;
  skill: { name: string; dir: string };
  repo: string;
  tasksDir: string;
  agent: string;
  runs: number;
  seed: number;
  tasks: { id: string }[];
  runsData: RunResult[];
  summary: Summary;
}
