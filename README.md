# skillclaim

**Famous agent skills make big claims. skillclaim tests them against a placebo and a no-skill arm, and says when a claim is not supported.**

```bash
git clone https://github.com/jbaktir/skillclaim && cd skillclaim
npm install && npm run build
npm run gate
```

`npm run gate` builds, runs the unit tests, runs the example on the checked-in fixture, and verifies the published results. You need Node 22 or newer and Python 3.

An agent skill README says "42.9% cheaper sessions" or "60–95% fewer tokens". `skillclaim` copies those claims word for word, pins the skill at a commit, runs a small test for each claim, and reports the verdict: **supported**, **not supported**, or **untestable here**. Every test is in this repo. Anyone can repeat it. Null results stay in.

This repo is not a leaderboard and not an ad. When a claim does not hold, the result says so. When a claim needs a paid API or an agent that is not available, it says that too.

- No LLM judge. Each task passes or fails by a check command you can read.
- No telemetry. The only network calls go to the agent or model you configure.
- Third-party skills are fetched by pinned commit SHA and never vendored. Their licenses stay with them.
- Every run has a placebo arm: an empty skill folder with no instructions and no scripts, same harness, tasks and prompt. Claim tests compare the skill with the placebo; the plain lift compares the skill with no skill.

Read [docs/LIMITS.md](docs/LIMITS.md) before you trust a number.

## Quickstart

Run the example on the checked-in fixture (no model, no network). This is the example the gate runs:

```bash
node dist/cli.js run fixtures/fixture-skill \
  --repo fixtures/fixture-repo \
  --tasks fixtures/fixture-tasks \
  --agent command \
  --agent-cmd "node $PWD/fixtures/fake-agent.mjs" \
  --runs 2 --seed 42 --out skillclaim-demo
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
| caveman | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman/blob/95227c7c981aa64e97c2398cb3d704e2612fe4b7/README.md) @ `95227c7c981aa64e97c2398cb3d704e2612fe4b7` | Apache-2.0 | Real run, local qwen4 (text-only), 2 tasks × 1 run/arm, seed 42 |
| headroom | [roman-ryzenadvanced/headroom-skill](https://github.com/roman-ryzenadvanced/headroom-skill/blob/118466d7737ebc42806c331e44bd251b5222d59b/README.md) @ `118466d7737ebc42806c331e44bd251b5222d59b` | Apache-2.0 | Real run, deterministic local agent, 5 tasks × 5 runs/arm, seed 42 |
| superpowers | [obra/superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/README.md) @ `522986dabe61efd8bee711a6ffe30df679cf6195` | MIT | Real run, opencode + local qwen4 (text-only), 2 tasks × 1 run/arm, seed 42 |
| rtk | [rtk-ai/rtk](https://github.com/rtk-ai/rtk/blob/33b7d8bbf049665a2092c3b2817087635f9ebe6f/README.md) @ `33b7d8bbf049665a2092c3b2817087635f9ebe6f` | Apache-2.0 + BUSL-1.1 (uses only the Apache-2.0 rtk-oss binary; BUSL binary never downloaded or vendored) | Real run, rtk-oss v1.4.0 binary (downloaded, not vendored) + opencode plugin, 9 tasks × 1 run/arm, seed 42 |
| graphify | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify/blob/ceb04c798b4043608bfa890b1eb2483cd0abc16f/README.md) @ `ceb04c798b4043608bfa890b1eb2483cd0abc16f` | Apache-2.0 | Real run, graphifyy 0.9.139 CLI, no model, 4 tasks × 1 run/arm, seed 42 |
| dcp | [Tarquinen/opencode-dynamic-context-pruning](https://github.com/Tarquinen/opencode-dynamic-context-pruning/blob/4ceee97d8ad7dc1b776f13128a9e9a5fdd8d0d0a/README.md) @ `4ceee97d8ad7dc1b776f13128a9e9a5fdd8d0d0a` | AGPL-3.0-or-later (not vendored; installed from npm at run time) | Real run, opencode 2.6.4 + local qwen4 through a logging proxy, 3 tasks × 1 run/arm, seed 42 |
| serena | [oraios/serena](https://github.com/oraios/serena/blob/8fbaa08f2eb668316f7e9261fb595fe8f255561e/README.md) @ `8fbaa08f2eb668316f7e9261fb595fe8f255561e` | GPL-3.0-or-later app / MIT SolidLSP (not vendored; installed with uv at the pinned commit) | Real run, opencode 2.6.4 + Serena MCP (language-server mode) + local qwen4, 3 tasks × 1 run/arm, seed 42 |
| ponytail | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/README.md) @ `c01848810e995f356b91dfcf5d1d24fa8c5dda67` | MIT | Real run, opencode + local qwen4 (text-only), 2 tasks × 1 run/arm, seed 42 |

Placebo pass rates (empty skill folder): headroom 0/25, caveman 1/2, superpowers 0/2, rtk 1/9 (the raw command passes the opencode task), graphify 0/4, ponytail 2/2, dcp 1/3, serena 0/3.

Trigger rate (new runs only): dcp 3/3 skill runs loaded the plugin (100%); serena 3/3 skill runs called a Serena tool (100%). The six results files from before 2026-12-31 have no trigger data: their trigger rate is unknown, not zero. New runs also record a prompt leak check (`summary.promptLeak`): both new runs checked all 3 task prompts against answer terms and found 0 leaks. The full claim table is in `docs/CLAIMS.md`, generated from the results files. Skill vs placebo pass-rate lift: headroom +80.0% [56.7%, 91.1%], caveman 0.0%, superpowers +50.0% [−27.3%, 90.5%].

Each claim, its exact quote, and its test are in `benchmarks/<skill>/manifest.json`. Current verdicts:

| Claim | Skill | Verdict |
| --- | --- | --- |
| "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" | headroom | supported (84.6% fewer words on our 5 fixtures; skill 20/25 vs placebo 0/25) |
| "Compress a 1000-row JSON tool result to ~50 most informative rows" | headroom | supported (5/5 vs placebo 0/5) |
| "Keep errors / stack traces / summary; drop passing tests" | headroom | **not supported** (traceback lines dropped, only the final error line kept; 0/5 vs 0/5) |
| "BM25-style relevance selection over grep/ripgrep output" | headroom | supported (5/5 vs placebo 0/5) |
| "AST-aware code compression (signatures kept, bodies cut)" | headroom | supported (5/5 vs placebo 0/5) |
| Context-window manager: keeps system and latest turn, drops old tool output | headroom | supported (5/5 vs placebo 0/5) |
| "Model output (verbosity L2) — baseline −25–30%" | headroom | untestable here (needs a live model; the headroom benchmark uses a deterministic agent) |
| "Realistic savings on common agent workloads" (upstream numbers) | headroom | untestable here (upstream datasets not published with the skill) |
| "Caveman make your AI agent say less and read less. Code stay exact." | caveman | **not supported** as tested (59.2% fewer output tokens, but the with-skill fact check passed 1/2; skill 1/2 vs placebo 1/2) |
| "Code, commands, paths, and error messages untouched, character for character" | caveman | **not supported** as tested (1/2 vs placebo 1/2; the exact error text changed in task 01) |
| "3% shorter than \"Answer concisely.\"" | caveman | untestable here (needs a third baseline arm) |
| "42.9% cheaper whole Claude Code sessions", "Read less: 42.9% cheaper sessions", "397 → 76 tokens for one test run", Adobe 1.4–2.4× | caveman | untestable here (paid API, proxy/CLI features, third-party paper) |
| "The skills trigger automatically, you don't need to do anything special." | superpowers | **not supported** as tested (0/1 with skill, 0/1 placebo; opencode did not load a skill without being told) |
| "The agent checks for relevant skills before any task." | superpowers | **not supported** as tested (0/1 with skill, 0/1 placebo; no skill load before the first edit) |
| "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit." | superpowers | supported (1/1 with skill vs 0/1 placebo and 0/1 none; test file edited before src) |
| Hours of autonomous work, telemetry scope | superpowers | untestable here (needs long sessions, subagents, or a live network capture of the visual companion) |
| "up to 90% less command output" | rtk | supported as tested (best of our 6 commands cut 96.6%: long log 7,036 -> 241 bytes) |
| "Test runs, diffs, logs and builds are compressed before your agent reads them." | rtk | **not supported** as tested (npm test cut 90.7%, git log 79.0%, but git diff cut only 3.0%) |
| "every filter has to cut at least 20% to ship" | rtk | **not supported** as tested (2 of 6 commands under 20%: git diff 3.0%, ls -R 0.0%) |
| "100+ commands, under 25 ms per command, no config" | rtk | **not supported** as tested (average 25.25 ms over 10 runs with empty HOME; command count not counted) |
| "The hook rewrites shell commands." (opencode plugin prompt tokens) | rtk | supported as tested (1 run: 19,508 prompt tokens with plugin vs 19,832 without, 1.6% less) |
| RTK token/cost accounting and proxy paths; the honest note that output cut is not cost cut | rtk | untestable here (paid Claude Code/API sessions and BUSL rtk-proxy; the note is a caveat) |
| "deterministic, no LLM, nothing leaves your machine" + "LLM credits 0" | graphify | supported (two builds byte-identical; built with no API keys, 0 LLM tokens) |
| "Every edge is explained. Each connection is tagged EXTRACTED or INFERRED" | graphify | supported (all edges tagged on our fixture) |
| "query instead of grepping" | graphify | supported on our small fixture (4/4 answers found, same as grep) |
| "recall@10 0.497", "82.0% vs 70.8% for grep" | graphify | untestable here (LOCOMO dataset not redistributed; ERPNext 1M-LOC run and Kimi K2.6 judge not reproducible) |
| New logic leaves a test; planted-bug review recall ("100% of planted problems found, no skill 87%") | ponytail | **not supported** as a skill lift (all 3 arms passed both checks: test caught the mutated slugify and review named the planted discount bug) |
| "-53% code, -45% tokens, -26% cost, 98% of risky logic tested vs 68%" | ponytail | untestable here (Opus 5.5 / Claude Code, 39 tasks x 5 runs, paid API; our 2-task local numbers are in results/summary.md) |
| "Identifies repeated tool calls (same tool, same arguments) and keeps only the most recent output." | dcp | **not supported** on opencode 2.6.4 (last request still had 2+ copies in all arms; plugin loads but does not prune) |
| "DCP replaces pruned content with placeholders before sending requests to your LLM." | dcp | **not supported** on opencode 2.6.4 (0 placeholders in every captured request) |
| "Prunes inputs from errored tool calls after a configurable number of turns. Error messages are preserved" | dcp | **not supported** on opencode 2.6.4 (failed call input stayed in every request; error message present) |
| "Your session history is never modified" | dcp | supported (stored session in opencode.db kept the originals, 0 placeholders; trivial while nothing is pruned) |
| "Automatically reduces token usage in OpenCode by managing conversation context." | dcp | untestable here (compression needs 50k/100k token thresholds; local model context is 16k) |
| "operating at the symbol level"; Serena symbol lookup | serena | supported (Serena lookup tool used, found src/cart.py line 1; grep arms found it too but without the tool) |
| "rename \| yes (only symbols)" | serena | **not supported** in the stored run (skill rename run exited 1 after 137 s; an earlier manual run renamed calc_tax -> compute_tax in src/cart.py + src/api.py and pytest passed in 61 s) |
| "much more token-efficient than typical alternatives" | serena | **not supported** as measured (skill used 354k prompt tokens vs 131k for the grep/edit arm over tasks 01-02, -169%) |
| "support for over 40 programming languages" | serena | supported (69 entries counted in the pinned language list; weak count only) |
| JetBrains debugging, move, inline, propagate deletions | serena | untestable here (JetBrains backend only; paid plugin; benchmark uses LSP mode) |

### Pricing and local runs

All three runs cost $0: local tools and a local model with no price set. Minutes are one whole `benchmark` command with a warm skill cache and the model server already running. The first skill fetch and the model server start were not measured separately.

| Skill | Runs on your own machine | Needs a paid API | Cost of one benchmark run | Tokens or characters used | What the test cannot do without paying | Run it locally |
| --- | --- | --- | --- | --- | --- | --- |
| headroom | Yes. Node 22+, python3, GitHub access on the first run | No | $0; 0.2 min (12 s) | 57,940 words without skill vs 8,935 with skill over 75 runs (2,318 vs 357 per run); 0 model tokens | Nothing in this run needs a paid API; the verbosity claim needs a live model (not run here); upstream ratios need unpublished datasets | `node dist/cli.js benchmark headroom` |
| caveman | Yes. Node 22+, Docker, local qwen4 container (text-only, 16k context) on 127.0.0.1:18020, `VLLM_API_KEY` | No for the two voice claims; the other 5 claims name paid Claude Code / Sonnet API runs | $0 (local model); 0.1 min (7 s) | 2,762 prompt + 327 output tokens with skill vs 250 + 840 without, over 6 runs | Session cost needs the paid Anthropic API and Claude Code; Blocks and trim-2 need the caveman CLI and proxy | `bash scripts/run-caveman-when-gpu-free.sh` |
| superpowers | Yes. Node 22+, `opencode` 2.6.4, local qwen4 container, `VLLM_API_KEY` | No ($0 with the local model); long autonomous sessions and telemetry capture would need a logged-in agent | $0; 1.4 min (82 s) | 164,652 prompt + 3,305 output tokens with skill vs 98,399 + 1,447 without, over 6 runs | Hours of autonomous work need a paid/logged-in agent with subagents; telemetry scope needs a live network capture | `VLLM_API_KEY=<key> node dist/cli.js benchmark superpowers` |
| rtk | Yes. Node 22+, GitHub to download rtk-oss v1.4.0 (SHA-256 checked, not vendored); opencode + local qwen4 only for the prompt-token task | No (uses the Apache-2.0 rtk-oss binary; no BUSL binary, no paid API) | $0; 0.5 min (30.3 s of runs, measured) | Command tasks: 9,378 raw bytes vs 1,240 rtk bytes over 6 commands; opencode prompt tokens 19,508 with plugin vs 19,832 without | Token/cost accounting (rtk gain, cc-economics), pipelines and rtk-proxy need paid Claude Code/API sessions and the BUSL daemon | `node dist/cli.js benchmark rtk` |
| graphify | Yes. Node 22+, python3 + `pip install graphifyy==0.9.139`; no model or key | No | $0; 0.1 min (4.5 s of runs, measured) | Graph build 7,270 bytes over 4 tasks; 0 model tokens; recall 4/4 vs grep 4/4 on our fixture | Published LOCOMO/ERPNext benchmarks need datasets not in the repo and a paid Kimi K2.6 judge | `node dist/cli.js benchmark graphify` |
| ponytail | Yes. Node 22+, opencode 2.6.4, local qwen4 container, `VLLM_API_KEY` | No ($0 local model); published Opus numbers would need paid Claude Code | $0; 1.3 min (76.9 s of runs, measured) | 62,209 prompt + 2,430 output tokens with skill vs 62,247 + 1,924 placebo, over 6 runs | The exact published -53%/-45%/-26%/98% numbers need Opus 5.5, Claude Code and 39 tasks x 5 runs on a paid API | `VLLM_API_KEY=<key> node dist/cli.js benchmark ponytail` |
| dcp | Yes. Node 22+, opencode 2.6.4, local qwen4 container, `VLLM_API_KEY`; network to npm for the pinned `@tarquinen/opencode-dcp@3.2.2` package | No ($0 local model) | $0; 2.4 min (143.9 s of runs, measured) | Skill arm 116,409 prompt + 1,724 output tokens vs none 52,468 + 493 and placebo 87,164 + 1,508 | Compress tool and long-session token savings need 50k-100k token contexts; paid only if another model is used | `VLLM_API_KEY=<key> node dist/cli.js benchmark dcp` |
| serena | Yes. Node 22+, uv, `serena-agent` from the pinned commit (GPL, installed with `uv tool install`, not vendored), opencode 2.6.4, local qwen4, `VLLM_API_KEY`; needs python3 + pytest | No ($0 local model) | $0; 4.9 min (292.0 s of runs, measured) | Skill arm 354,128 prompt + 8,446 output tokens vs none 131,462 + 3,705 and placebo 150,323 + 4,313 | JetBrains backend features need the paid JetBrains plugin and IDE | `VLLM_API_KEY=<key> node dist/cli.js benchmark serena` |

## Cost and requirements

This benchmark is free to run. You need Node 22 or newer, and Python 3 for the headroom helper scripts. The caveman and superpowers runs also need Docker with the local qwen4 model container, or any OpenAI-compatible endpoint. superpowers also needs the `opencode` binary. The full CI gate (`bash scripts/gate.sh`) needs only Node and Python 3, plus GitHub access on a cold cache.

No paid API is needed for any run shown in this repo. Paid paths are optional and marked: the paid caveman claims (Claude Code sessions, Blocks, trim-2), the verbosity claim, and the superpowers autonomy and telemetry claims stay untestable without paying or without a logged-in agent. Every place a claim needs one says so in its manifest and in the tables above.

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

## How to add a skill

The runnable example is checked in: `fixtures/fixture-skill` (a `SKILL.md`), `fixtures/fixture-tasks` (two tasks with `prompt.md`, `task.json` and `check.mjs`) and `fixtures/fixture-repo`. The Quickstart command runs it, the gate runs it, and `test/fixtures.test.ts` runs it. Copy those files as your starting point.

For a published benchmark:

1. Copy a benchmark folder (for example `benchmarks/headroom`) to `benchmarks/<skill>` and edit `manifest.json`.
2. Pin the commit in `benchmarks/lock.json` with SHA-256 hashes for every file you need.
3. Quote each concrete claim word for word in `manifest.json`, with a source link and the date you read it.
4. Write one test per claim: metric, operator, expected value, tolerance, and the check script. If you cannot test it honestly with free local resources, set `"testable": false` and say why.
5. Run `node dist/cli.js benchmark <skill>`, then `node dist/cli.js verify results/<skill>-<agent>.json`, and commit the JSON and the `.md` summary.

### Manifest defaults

`benchmarks/<skill>/manifest.json` is the only config file. The optional fields of its `run` block have these defaults. A bad optional value uses the default and prints one warning.

| Field | Default | Allowed values |
| --- | --- | --- |
| `promptMode` | `"mention"` | `"mention"` (with-skill prompt names the skill) or `"none"` |
| `skillLayout` | `"single"` | `"single"` (one `SKILL.md`), `"skills-dir"` (every folder under `skills/`) or `"none"` (tool benchmark, no skill folder; hash covers `README.md`) |
| `placebo` | `true` | `true` (run the empty-folder arm) or `false` |
| `runs` | `1` | integer >= 1 |
| `seed` | `42` | number |
| `timeoutMs` | `300000` | number > 0 |
| `checkTimeoutMs` | `60000` | number > 0 |
| `contextLimit` | `32768` | number > 0 (opencode local model context) |
| `outputLimit` | `4096` | number > 0 (opencode local model output) |

Required fields: `agent`, `tasks`, `repo`. `VLLM_API_KEY` (or the env var named in `apiKeyEnv`) is an optional environment variable for a local endpoint; without it the local endpoint is called without a key.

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
    "description": "Output words with the skill scripts must be at least 60% lower than raw tool output across the 5 fixture tasks."
  }
}
```

Metrics: `passRateWith`, `passRateWithout`, `passRateDiff`, `tokensOutReductionPct`, `tokensInReductionPct`, `wallTimeReductionPct`, `costReductionPct`. Pass-rate and reduction metrics compare the skill arm with the placebo arm when the run has one (set `"baseline": "none"` in the test to use the no-skill arm). A claim is `supported` when the measured value meets `expected` within `tolerance`, and `not_supported` when it does not. If the runs did not complete (model down, crash), the claim is `untestable`, not `not_supported`.

## Results files and `verify`

Each run writes `results/<skill>-<agent>.json` (raw runs plus summary plus claim verdicts) and `results/<skill>-<agent>.md` (human summary). Every results file has an `environment` block: date, skill SHA-256 and source commit, agent name and version, model id, temperature, arms, seed, number of runs, Node version, platform, machine and CPU.

```bash
node dist/cli.js verify results/headroom-command.json
# OK: 75 raw runs, 25 pairs, verdict "helped", placebo pass 0/25, ...
```

`verify` recomputes the summary, the placebo numbers and every claim verdict from the raw `runsData` and exits 1 on any mismatch. The three HTML reports in `results/` were checked in a browser (Chrome headless screenshots on 2026-12-31). Edit one `passed` flag or one stored number and it fails.

## How the paired run works

1. **Isolation.** Every run gets a fresh copy of the repo (without `.git`, `node_modules` and the output folder). Arms: **skill** installs the skill at `.claude/skills/<name>/`; **placebo** creates an empty folder with the same name and no instructions or scripts; **none** has no skill folder. The prompt is the same for the skill and placebo arms.
2. **Pairing.** For each task and run index `1..N`, one run per arm runs back to back. Arm order is shuffled with a seeded PRNG.
3. **Scoring.** After the agent exits, the task's check command runs in the workspace. Exit code 0 = pass. No LLM judge.
4. **Pass-rate lift.** The difference `p(skill) - p(placebo)` (and `p(skill) - p(none)`) with a 95% interval from Newcombe's paired hybrid score method (method 10).
5. **Cost.** Wall time, tokens and cost are compared pair by pair; the 95% interval is a paired bootstrap (2000 resamples, fixed seed).
6. **Environment.** Pinned model and agent versions, fixed seed, `temperature: 0` where the adapter controls it.

## Agents

| Adapter | What it runs | Notes |
| --- | --- | --- |
| `openai` | Any OpenAI-compatible `/chat/completions` endpoint | Default `--base-url http://127.0.0.1:18020/v1`. Single-turn, `temperature: 0`. Saves the reply to `agent-output.md`. No tool use. |
| `command` | Any shell command (`--agent-cmd`) | Example adapter: `fixtures/fake-agent.mjs`, run by the Quickstart command, the gate and `test/fixtures.test.ts`. Placeholders `{prompt}`, `{prompt_file}`, `{workdir}`, `{skill_dir}`. Env: `SKILLCLAIM_PROMPT`, `SKILLCLAIM_PROMPT_FILE`, `SKILLCLAIM_WORKDIR`, `SKILLCLAIM_WITH_SKILL`, `SKILLCLAIM_SKILL_DIR`, `SKILLCLAIM_SKILL_NAME`. Print `SKILLCLAIM_USAGE {"tokensIn":..,"tokensOut":..,"costUsd":..}` for usage. |
| `claude` | `claude -p --output-format json --permission-mode acceptEdits` | Headless Claude Code. Reads `usage` and `total_cost_usd`. Needs a logged-in Claude Code. |
| `opencode` | `opencode run --standalone --format json --auto --model <model> <prompt>` | Tool-using coding agent. With `--base-url`, writes an isolated OpenAI-compatible config; `HOME` is isolated so only workspace skills are visible. Saves `opencode-output.jsonl`; reads tokens and cost from it. |

## Tests and gate

`npm run gate` (same as `bash scripts/gate.sh`) is the one gate. It builds, runs the unit tests, runs the README fixture example, runs the headroom benchmark and verifies the committed results. CI calls the same script on push and pull_request for Node 22 and 24 (`.github/workflows/ci.yml`).

```bash
npm test        # unit tests: runner, pairing math, stats, config defaults, verify, reports, fixtures
npm run gate    # the one gate
```

## Still needed

See the end of [`results/summary.md`](results/summary.md). In short: run more tasks and runs for tighter intervals, test the paid/proxy-only caveman claims on a machine that has those tools, and add more skills.

## License

MIT. See `LICENSE`. Third-party skills keep their own licenses.
