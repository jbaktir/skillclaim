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
