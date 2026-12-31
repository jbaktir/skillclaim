# skilllift

**Prove whether an agent skill helps on your repo — with your own tasks, your own pass/fail checks, and the agent you already have installed.**

Skill directories collect millions of installs, but few people can show that a skill actually helps. `skilllift` runs each task with the skill and without it, paired, N times, then reports the pass-rate difference with a confidence interval, plus tokens, wall time and cost.

- Local-first. No extra API key. No telemetry.
- No LLM judge. A task passes or fails by a check command you write.
- One command, one JSON file, one self-contained HTML report.

v0.1 is intentionally small. Read [Honest limits](#honest-limits) before you trust a number.

## 60 second quickstart

You need Node 22 or newer.

```bash
cd skilllift
npm install
npm run build
npm link            # optional: puts `skilllift` on your PATH
```

Run the built-in demo on the fixture repo with a fake, deterministic agent (no model needed):

```bash
node dist/cli.js run fixtures/fixture-skill \
  --repo fixtures/fixture-repo \
  --tasks fixtures/fixture-tasks \
  --agent command \
  --agent-cmd "node $PWD/fixtures/fake-agent.mjs" \
  --runs 3 --seed 42 --out /tmp/skilllift-demo
```

Then run it on your own skill and repo:

```bash
skilllift run ./skills/my-skill --tasks ./evals --agent claude --runs 3
```

Outputs go to `./skilllift-results/results.json` and `./skilllift-results/report.html`.

### Tasks

A task is a folder in `--tasks`. It has a prompt and a check. Exit code 0 means pass; anything else means fail.

```
evals/
  task-01-add-function/
    prompt.md          # or prompt.txt
    check.sh           # or task.json with {"check": "..."}
```

`task.json` lets you use any command. `{taskDir}` and `{workdir}` are expanded:

```json
{ "check": "node {taskDir}/check.mjs" }
```

Each run gets a fresh copy of the repo in a temp folder. With the skill, the skill directory is copied to `.claude/skills/<name>/` in that copy, and the prompt tells the agent to read it. Without the skill, the copy has no skill.

### Agents

| Adapter  | What it runs | Notes |
| -------- | ------------ | ----- |
| `claude` | `claude -p --output-format json --permission-mode acceptEdits` | Headless Claude Code. Reads tokens and cost from its JSON output. |
| `command` | Any shell command (`--agent-cmd`) | Placeholders `{prompt}`, `{prompt_file}`, `{workdir}`, `{skill_dir}`. The prompt also arrives on stdin and in `SKILLLIFT_PROMPT`. Skill state is in `SKILLLIFT_WITH_SKILL=1|0`. Print `SKILLLIFT_USAGE {"tokensIn":..,"tokensOut":..,"costUsd":..}` on a line to report usage. |
| `openai` | Any OpenAI-compatible `/chat/completions` endpoint | Default `--base-url http://127.0.0.1:18020/v1`, `--model <id>`. Single-turn completion. The reply is saved to `agent-output.md`. Optional `--input-price` / `--output-price` per 1M tokens. |

The only network calls are to the agent or model you configure. Nothing is sent anywhere else.

## Real output example

This is the actual output of the fixture demo above (`--runs 3 --seed 42`). The agent is `fixtures/fake-agent.mjs`, a deterministic script that passes task 2 only when the skill is present. It does not use a model.

```
skilllift 0.1.0 - skill: fixture-skill - agent: command - 3 run(s)/arm - seed 42
repo: /home/joe/PROJECTS/skilllift/fixtures/fixture-repo

Task                   Pairs  Pass without  Pass with  Diff     95% CI
---------------------  -----  ------------  ---------  -------  ---------------
task-01-csv-escape     3      3/3           3/3        0.0%     [-56.1%, 56.1%]
task-02-average-empty  3      0/3           3/3        +100.0%  [20.6%, 100.0%]
ALL                    6      3/6           6/6        +50.0%   [0.0%, 81.2%]

Pass rate: 100.0% with skill vs 50.0% without, diff +50.0% [0.0%, 81.2%]
Verdict: helped (The 95% interval for the pass-rate difference is above zero.)

wall time  with 50 ms      without 44 ms      diff +6.3       95% CI [3.7, 7.8]
tokens in  with 320        without 130        diff +190.0     95% CI [190.0, 190.0]
tokens out with 140        without 70         diff +70.0      95% CI [70.0, 70.0]
cost USD   with 0.0021     without 0.0009     diff +0.0012    95% CI [0.0012, 0.0012]
```

`report.html` shows the same data with cards, bars, per-task rows and a run log. It has inline CSS only and no external requests.

## Methodology

1. **Isolation.** Every run gets a fresh copy of the repo (without `.git`, `node_modules` and the output folder). The skill is installed only in the with-skill copy.
2. **Pairing.** For each task and each run index `1..N`, the tool runs one with-skill run and one without-skill run, back to back. The order inside each pair is shuffled with a seeded PRNG. The same seed gives the same order.
3. **Scoring.** After the agent exits, the task's check command runs in the workspace. Pass means exit code 0, the agent did not time out, and the check did not time out.
4. **Pass-rate lift.** The report gives the paired difference `p(with) - p(without)` over all pairs. The 95% interval uses Newcombe's method 10, which accounts for the pairing and for the small sample sizes common in skill evals.
5. **Cost lift.** Wall time, tokens and cost are compared pair by pair. The report gives the mean difference and a paired bootstrap 95% interval (2000 resamples, fixed seed). A metric is shown only if the agent reported it for both runs in a pair.
6. **Verdict.** `helped` if the pass-rate interval is fully above 0, `hurt` if it is fully below 0, otherwise `no clear pass-rate difference`.

## Honest limits

- **Small samples.** Two tasks and three runs give 6 pairs and a wide interval. A result near zero is not proof that the skill does nothing; it can mean the test is too small.
- **The check is the ground truth.** If your check is weak or tests the wrong thing, the result is weak. No LLM judge is used in v0.1, by design.
- **One sample per pair.** Each pair is one with and one without run. Model nondeterminism is inside the interval, not averaged away beyond N runs.
- **Cost details depend on the adapter.** The `claude` adapter reads `usage` and `total_cost_usd` from Claude's JSON output (input tokens include cache tokens). The `command` adapter only reports cost/tokens if your command prints a `SKILLLIFT_USAGE` line. The `openai` adapter reports tokens from the API response and assumes cost 0 unless you give per-token prices.
- **The `openai` adapter has no tool use.** It sends one prompt and saves the text reply to `agent-output.md`. It cannot edit repo files, so file-editing tasks will usually fail with it. It is meant for Q&A or single-file tasks until v0.2 adds tool calls.
- **Skill install path.** The skill is copied to `.claude/skills/<name>/` and the prompt points the agent there. An agent that ignores that folder and the prompt will not see the skill.
- **Order within a pair is shuffled, not balanced.** With few runs the shuffle can put the with-skill run first more often than not for one seed. Use more runs for stability.
- **No statistical correction for multiple tasks.** The per-task intervals are per task; do not read the best task as a headline result without care.
- **One process at a time.** Runs are sequential so wall time is not distorted by contention. Total time is `tasks × runs × 2` agent calls.
- **Not tested against a real agent yet in this workspace.** Claude Code, Codex and Gemini were not logged in, and the local model endpoint was down. See the demo note in the release notes. The adapters are written from the CLIs' documented one-shot JSON modes.

## Tests and gate

```bash
npm test          # unit tests: task loading, runner, pairing math, reports
bash scripts/gate.sh  # build + tests + dry run on the fixture repo
```

The gate needs no model and no network. There is no GitHub Actions workflow.

## What v0.2 needs

- Tool use for the `openai` adapter (patch or file-edit loop) so local models can solve repo tasks.
- More agent adapters (Codex, Gemini, OpenCode, pi) and automatic install-path handling per agent.
- Repeated runs with per-task `n` and a power/sample-size hint in the report.
- An optional LLM rubric check alongside script checks, clearly separated from pass/fail.
- A real-agent benchmark suite in the repo so adapters stay tested against live CLIs.

## License

MIT. See `LICENSE`.
