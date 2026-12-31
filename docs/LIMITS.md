# Limits

skillclaim reports what a small public test can show. Read these limits before
you trust a verdict.

## What the verdicts mean

- **supported**: the measured value met the claim's own number on this test, within the stated tolerance.
- **not supported**: the measured value missed the claim's own number on this test. The claim may still hold on other inputs.
- **untestable**: the claim could not be tested here. This covers: needs a paid API, needs a logged-in coding agent, needs a third-arm baseline, needs datasets that are not published, or the run did not complete (model down, crash). It is not a negative verdict.

## Test limits

- **Small samples.** headroom runs 5 runs per arm on 5 tasks. caveman and superpowers run 1 run per arm on 2 tasks; their 95% intervals are wide. A small run is a signal, not proof.
- **Placebo arm.** Every run has a placebo arm: an empty skill folder with no instructions and no scripts, run through the same harness, tasks and prompt as the skill arm. Claim tests compare the skill with the placebo; the plain lift compares the skill with no skill. The placebo catches ordering and prompt effects, not every possible confound.
- **Synthetic fixtures.** The headroom benchmark uses our own fixtures: a 120-line grep output, a 200-row JSON array, an 80-test pytest log, a 9-function Python file and a 61-message transcript. They are not the upstream Headroom benchmark workloads, and the README's own numbers come from those upstream workloads.
- **Words, not model tokens.** The headroom test counts whitespace-split words as a neutral proxy for tokens. It does not use the skill's own chars/4 estimator. Word counts and model tokens differ.
- **Helper scripts, not model behavior.** The headroom agent is a fixed local script. It runs the skill's helper scripts when the skill is present. It does not test whether a model decides to use the skill, or how well the skill rules work in a real conversation.
- **No LLM judge.** Every pass/fail comes from a deterministic check script. Weak checks give weak results.
- **One test per claim.** A claim is tested one way. A different fixture could give a different result. The verdict applies to the test as written.
- **The pinned commit matters.** Skills change. A verdict is tied to the pinned commit SHA in `benchmarks/lock.json` and to the skill's SHA-256 in the results file. Re-read the README before repeating an old run on a new commit.

## What each skill's tests do not prove

- **headroom**: the tests run the skill's helper scripts through a fixed local agent on five synthetic fixtures. They do not prove that a model will choose the skill, that its rules work in a real conversation, or the upstream ratios. The log test fails on purpose: the compressor drops `AssertionError` and traceback lines.
- **caveman**: two text tasks, one run per arm, one local model. The tests do not prove the voice score on other models, on code edits, or for any proxy/CLI feature (Blocks, trim-2, session cost). Task 01 failed in all three arms, so the pass-rate lift is 0.
- **superpowers**: two tasks, one run per arm, opencode 2.6.4 with one local model and a 16k context. The tests do not prove plugin hooks, subagent use, long autonomous sessions, commits, telemetry behaviour, or what another agent (Claude Code, Codex) does with the plugin. One supported TDD result from one run is a signal, not proof.

## Environment limits

- **The local model runs text-only with a 16k context.** On this box the full qwen4 server (vision tower, 32k context, 0.92 GPU budget) did not fit next to the other GPU users. The server used for the caveman and superpowers runs has the vision tower off (`VISION=0`) and a 16k context. This does not change the two text caveman tasks. A long superpowers skill cannot load more than the context allows.
- **No paid agent CLI is logged in.** `claude`, `codex` and `gemini` are installed but not authenticated. Superpowers claims that need plugin hooks, subagents, multi-hour sessions or a logged-in agent stay untestable here.
- **The openai adapter is single-turn with no tool use.** It cannot edit repo files or run commands. It fits Q&A and single-file tasks. File-editing claims need a tool-using agent such as `opencode`.
- **The opencode adapter isolates HOME.** Global skills and plugins from the operator's home folder are hidden, so only skills installed in the workspace are visible. It runs one session per task on a local model. A claim that depends on plugin hooks or on another agent's behaviour may give a different answer.
- **A failed agent run is untestable, not a negative verdict.** If every with-skill run fails at the agent level (model down, crash, timeout), the claim is reported as untestable.
- **Temperature 0 is not determinism.** The openai adapter sends `temperature: 0`, but a model can still answer differently across runs, and some servers ignore the value. The environment block records what was sent.
- **Cost for the local model is 0.** Local endpoint runs record cost 0 unless per-token prices are given.

## Scope limits

- **The whole product, not the skill alone.** Caveman's headline numbers cover the caveman CLI, proxy, Blocks and trim-2. Those are not part of the `/caveman` skill, so claims about them are marked untestable here even though they are measurable elsewhere.
- **Third-party research is not re-run.** Some claims cite papers or other labs (Adobe Research, JetBrains, Elastic). skillclaim does not re-run those; it marks them untestable here and lists what a test would need.
- **No network calls except the agent or model.** The fetch of a pinned skill tarball from GitHub codeload happens once per commit during `benchmark`, and is cached in `.skillclaim-cache/`. It checks SHA-256 hashes before use. The `run` command makes no network calls of its own.
- **Not published to npm.** Run it from a checkout with `node dist/cli.js`.

## Tool and plugin skills (rtk, graphify, ponytail)

- **RTK is a tool benchmark, not a skill-text benchmark.** Its "skill" arm is the presence of the rtk binary (and the opencode plugin on one task); there is no SKILL.md to install, so `skillLayout` is `none` and the hash covers the README. The binary is downloaded at benchmark time and SHA-256 checked; only the Apache-2.0 `rtk-oss` release is used. The BUSL `rtk` and `rtk-proxy` binaries are never downloaded or vendored.
- **RTK latency includes process startup.** The 25 ms claim is checked as the mean of 10 warm `rtk git status` runs inside one shell loop with an empty HOME (25.25 ms measured on this box). It does not test all 100+ commands, and the token/cost accounting and proxy paths need paid sessions.
- **Graphify is tested on the free local code path only.** A small Python fixture checks determinism, zero LLM tokens with no keys set, edge tags and local query recall. Docs, PDFs, images and video need a model by design, and the published LOCOMO/ERPNext benchmarks are not reproducible from the repo (datasets not redistributed, paid judge). Installing `graphifyy==0.9.139` needs PyPI; the wheel is not vendored.
- **Ponytail's published numbers are out of reach here.** They come from Opus 5.5 in Claude Code over 39 tasks × 5 runs. This benchmark reports 2 tasks × 1 run on opencode + local qwen4; all three arms passed both checks (no skill lift). Lines of code added are not recorded in the JSON.

## Trigger rate, prompt leak check, pre-registration and ledger (added 2026-12-31)

- **Trigger rate is new.** New runs record `skillTriggered` per run and `summary.triggers` (skill runs, triggered, not triggered, unknown, rate). For opencode runs it is true when a tool part loads or reads `.claude/skills/<skill>/` (or the skill tool). For command-agent tool benchmarks it comes from the benchmark's own `SKILLCLAIM_USAGE` line. **The six results files created before this change (headroom, caveman, superpowers, rtk, graphify, ponytail) have no trigger data; their trigger rate is unknown, not zero.** Older files are left untouched.
- **Prompt leak check is a keyword scan.** Each new task lists `leakTerms` (answer terms that must not appear in the prompt). New runs store the prompt SHA-256, the terms checked, any leaked terms and `summary.promptLeak`. It is recorded with the results but not judged by `verify` against the prompt text, because the prompt itself is not stored. Old results have no prompt-leak check.
- **Pre-registration applies to new runs only.** A new benchmark run hashes `benchmarks/<name>/manifest.json` before running and stores the SHA-256, path and time in `preregistration`. `verify` recomputes the hash and fails when the manifest changed since the run. Old results have no hash and are not checked. The hash covers the manifest, not the task prompts, checks, repo fixture or agent scripts.
- **The claim ledger is generated.** `docs/CLAIMS.md` comes from `results/*.json` by `scripts/claims-ledger.mjs`; a test and the gate fail if the file differs from a fresh generation. Old changed results or hand edits are not allowed.

## Dynamic Context Pruning (dcp) and Serena

- **DCP on opencode 2.6.4 did not prune anything.** The pinned commit `4ceee97` (v3.2.2) has the upstream V2 `ctx.agent.get` bug (open PR #709). The plugin loads in the opencode log, but deduplication, error-input purge and placeholders do not appear in any request captured through the logging proxy, so those three claims are reported as not supported on this version. The stored session is unchanged (supported), which is trivial when nothing is pruned. The AGPL-3.0 package is not vendored; opencode installs it from npm into a temporary isolated HOME per run. Compression and token savings need long sessions (default 50k/100k token thresholds), which the 16k local model cannot reach, so that claim is untestable.
- **Serena runs in language-server mode only.** The GPL-3.0-or-later app is installed with uv at the pinned commit; no files are vendored. The benchmark uses SERENA_BIN or `/home/joe/.local/bin/serena`, the `opencode` context and the tools agent interface. JetBrains backend features (move, inline, propagate deletions, interactive debugging) stay untestable. Token totals include Serena's MCP tool definitions added to every prompt, so they measure total API prompt tokens, not edit size; files read and read bytes are recorded separately in `meta.json` (not in the results JSON). The 40+ languages check only counts bullets in the pinned docs list; it does not run a language server for each language. Run times on the local model are long (about 1-2 minutes per Serena task).
