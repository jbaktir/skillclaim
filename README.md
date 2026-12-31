# skillclaim

**Famous agent skills make big claims. skillclaim tests them in public, with repeatable tests you can run yourself.**

An agent skill README says "42.9% cheaper sessions" or "60–95% fewer tokens". `skillclaim` copies those claims word for word, pins the skill at a commit, runs a small test for each claim, and reports the verdict: **supported**, **not supported**, or **untestable here**. Every test is in this repo. Anyone can repeat it.

This repo is not a leaderboard and not an ad. When a claim does not hold, the result says so. When a claim needs a paid API or an agent that is not available, it says that too.

- No LLM judge. Each task passes or fails by a check command you can read.
- No telemetry. The only network calls go to the agent or model you configure.
- Third-party skills are fetched by pinned commit SHA and never vendored. Their licenses stay with them.

Read [docs/LIMITS.md](docs/LIMITS.md) before you trust a number.

## 60 second quickstart

You need Node 22 or newer. Python 3 is needed for the headroom helper scripts.

```bash
git clone https://github.com/jbaktir/skillclaim
cd skillclaim
npm install
npm run build
```

Run the deterministic demo on the fixture repo (no model, no network):

```bash
node dist/cli.js run fixtures/fixture-skill \
  --repo fixtures/fixture-repo \
  --tasks fixtures/fixture-tasks \
  --agent command \
  --agent-cmd "node $PWD/fixtures/fake-agent.mjs" \
  --runs 3 --seed 42 --out /tmp/skillclaim-demo
```

Run a published benchmark (fetches the skill at its pinned commit, runs the tasks, writes results):

```bash
node dist/cli.js benchmark headroom
node dist/cli.js verify results/headroom-command.json
```

Run it on your own skill and repo:

```bash
node dist/cli.js run ./skills/my-skill --tasks ./evals --agent openai --model qwen4 --runs 3
```

## Benchmarks and current verdicts

Pinned SHAs live in [`benchmarks/lock.json`](benchmarks/lock.json). The full human summary is in [`results/summary.md`](results/summary.md).

| Skill | Source (pinned commit) | License | Test run |
| --- | --- | --- | --- |
| caveman | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman/blob/95227c7c981aa64e97c2398cb3d704e2612fe4b7/README.md) @ `95227c7c981aa64e97c2398cb3d704e2612fe4b7` | Apache-2.0 | Attempted 2026-12-31, local model down (0 completed runs) |
| headroom | [roman-ryzenadvanced/headroom-skill](https://github.com/roman-ryzenadvanced/headroom-skill/blob/118466d7737ebc42806c331e44bd251b5222d59b/README.md) @ `118466d7737ebc42806c331e44bd251b5222d59b` | Apache-2.0 | Real run, deterministic local agent, 3 runs/arm, 4 tasks |
| superpowers | [obra/superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/README.md) @ `522986dabe61efd8bee711a6ffe30df679cf6195` | MIT | Not run: every claim needs a logged-in coding agent |

Each claim, its exact quote, and its test are in `benchmarks/<skill>/manifest.json`. Current verdicts:

| Claim | Skill | Verdict |
| --- | --- | --- |
| "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" | headroom | supported (78.6% fewer words on our 4 fixtures) |
| "Compress a 1000-row JSON tool result to ~50 most informative rows" | headroom | supported (200 rows to 13 rows, all error rows kept) |
| "Keep errors / stack traces / summary; drop passing tests" | headroom | **not supported** (traceback lines dropped, only the final error line kept) |
| "BM25-style relevance selection over grep/ripgrep output" | headroom | supported (all 8 relevant lines kept, 63% fewer words) |
| "AST-aware code compression (signatures kept, bodies cut)" | headroom | supported (9 of 9 signatures kept, bodies cut, 68% fewer words) |
| "Model output (verbosity L2) | baseline | −25–30%" | headroom | untestable here (needs a live model) |
| "Realistic savings on common agent workloads" (upstream numbers) | headroom | untestable here (upstream datasets not published with the skill) |
| "Caveman make your AI agent say less and read less. Code stay exact." | caveman | untestable now (local model endpoint down) |
| "Code, commands, paths, and error messages untouched, character for character" | caveman | untestable now (local model endpoint down) |
| "42.9% cheaper whole Claude Code sessions", "Read less: 42.9% cheaper sessions", "397 → 76 tokens for one test run", Adobe 1.4–2.4× | caveman | untestable here (paid API, proxy/CLI features, third-party paper) |
| "3% shorter than \"Answer concisely.\"" | caveman | untestable here (needs a third baseline arm) |
| automatic skill triggering, TDD enforcement, hours of autonomous work, telemetry scope | superpowers | untestable here (needs a logged-in tool-using coding agent) |

## What a benchmark folder holds

```
benchmarks/
  lock.json                 pinned repo, commit SHA and file hashes for each skill
  <skill>/
    manifest.json           source + pinned SHA + license + claims (quote, link, date read) + test spec + reproduce command
    tasks/<task>/           prompt.md, task.json, check.mjs (exit 0 = pass)
    fixtures/               task inputs (when the test needs them)
    agent.mjs               deterministic local agent (when the test needs no LLM)
    <skill>/                fixture repo used as the agent workspace
```

To add a skill:

1. Pin the commit in `benchmarks/lock.json` with SHA-256 hashes for every file you need.
2. Copy each concrete claim word for word into `benchmarks/<skill>/manifest.json` with a source link and the date you read it.
3. For each claim, write one test: metric, operator, expected value, tolerance, and the check script. If you cannot test it honestly with free local resources, set `"testable": false` and say why.
4. Run `node dist/cli.js benchmark <skill>`, then `node dist/cli.js verify results/<skill>-<agent>.json`, and commit the JSON and the `.md` summary.

## What a claim test looks like

```json
{
  "id": "headroom-fewer-tokens",
  "quote": "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible",
  "source": "https://github.com/roman-ryzenadvanced/headroom-skill/blob/118466d7.../README.md (header)",
  "dateRead": "2026-12-31",
  "testable": true,
  "test": {
    "metric": "tokensOutReductionPct",
    "op": ">=",
    "expected": 60,
    "tolerance": 0,
    "description": "Output words with the skill scripts must be at least 60% lower than the raw tool output across the 4 fixture tasks."
  }
}
```

Metrics: `passRateWith`, `passRateWithout`, `passRateDiff`, `tokensOutReductionPct`, `tokensInReductionPct`, `wallTimeReductionPct`, `costReductionPct`. A claim is `supported` when the measured value meets `expected` within `tolerance`, and `not_supported` when it does not. If the runs did not complete (model down, crash), the claim is `untestable`, not `not_supported`.

## Results files and `verify`

Each run writes `results/<skill>-<agent>.json` (raw runs plus summary plus claim verdicts) and `results/<skill>-<agent>.md` (human summary). Every results file has an `environment` block: date, skill SHA-256 and source commit, agent name and version, model id, temperature, seed, number of runs, Node version, platform, machine and CPU.

```bash
node dist/cli.js verify results/headroom-command.json
# OK: 24 raw runs, 12 pairs, verdict "helped", claims: ...
```

`verify` recomputes the summary and every claim verdict from the raw `runsData` and exits 1 on any mismatch. Edit one `passed` flag or one stored number and it fails.

## How the paired run works

1. **Isolation.** Every run gets a fresh copy of the repo (without `.git`, `node_modules` and the output folder). With the skill, the skill is installed at `.claude/skills/<name>/` and the prompt points to it. Without it, the copy has no skill.
2. **Pairing.** For each task and run index `1..N`, one with-skill run and one without-skill run run back to back. Pair order is shuffled with a seeded PRNG.
3. **Scoring.** After the agent exits, the task's check command runs in the workspace. Exit code 0 = pass. No LLM judge.
4. **Pass-rate lift.** The difference `p(with) - p(without)` with a 95% interval from Newcombe's paired hybrid score method (method 10).
5. **Cost.** Wall time, tokens and cost are compared pair by pair; the 95% interval is a paired bootstrap (2000 resamples, fixed seed).
6. **Environment.** Pinned model and agent versions, fixed seed, `temperature: 0` where the adapter controls it.

## Agents

| Adapter | What it runs | Notes |
| --- | --- | --- |
| `openai` | Any OpenAI-compatible `/chat/completions` endpoint | Default `--base-url http://127.0.0.1:18020/v1`. Single-turn, `temperature: 0`. Saves the reply to `agent-output.md`. No tool use. |
| `command` | Any shell command (`--agent-cmd`) | Placeholders `{prompt}`, `{prompt_file}`, `{workdir}`, `{skill_dir}`. Env: `SKILLCLAIM_PROMPT`, `SKILLCLAIM_PROMPT_FILE`, `SKILLCLAIM_WORKDIR`, `SKILLCLAIM_WITH_SKILL`, `SKILLCLAIM_SKILL_DIR`, `SKILLCLAIM_SKILL_NAME`. Print `SKILLCLAIM_USAGE {"tokensIn":..,"tokensOut":..,"costUsd":..}` for usage. |
| `claude` | `claude -p --output-format json --permission-mode acceptEdits` | Headless Claude Code. Reads `usage` and `total_cost_usd`. Needs a logged-in Claude Code. |

## Tests and gate

```bash
npm test              # unit tests: runner, pairing math, claims, verify, reports
bash scripts/gate.sh  # build + tests + fixture dry run + real headroom benchmark + verify
```

CI runs on push and pull_request for Node 22 and 24 with `contents: read` (`.github/workflows/ci.yml`).

## Still needed

See the end of [`results/summary.md`](results/summary.md). In short: bring the local model back up (the qwen4 container exits with CUDA out of memory on this box) to run the caveman claims, and add a tool-using agent adapter to run the superpowers claims.

## License

MIT. See `LICENSE`. Third-party skills keep their own licenses.
