# Changelog

All notable changes to skillclaim are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Two more benchmarks with pinned SHAs, 3 arms, JSON + Markdown + HTML results and verify:
  - `dcp` (Tarquinen/opencode-dynamic-context-pruning, AGPL-3.0, not vendored): opencode 2.6.4 + local qwen4 through a logging proxy; deduplication, 4-turn error-input purge, placeholders and stored-session diff.
  - `serena` (oraios/serena, GPL-3.0 app / MIT SolidLSP, not vendored): MCP in opencode; symbol lookup, cross-file rename, token/files comparison with grep/edit, documented language count.
- Trigger rate per skill run (`skillTriggered`), recorded prompt leak check (`leakTerms`, `summary.promptLeak`) and `summary.triggers`; old results have no trigger data (unknown).
- Pre-registration: manifest SHA-256 stored in new results; verify fails when the manifest changes after the run.
- `docs/CLAIMS.md` public claim ledger generated from results files by `scripts/claims-ledger.mjs`, checked by a test and the gate.
- Three tool/plugin benchmarks with the same 3 arms (skill, placebo, none), pinned SHAs in `benchmarks/lock.json`, JSON + Markdown + HTML results and verify support:
  - `rtk` (rtk-ai/rtk, Apache-2.0 `rtk-oss` v1.4.0 downloaded and SHA-256 checked, not vendored): 6 raw vs rtk command tasks plus max-cut, latency and an opencode plugin prompt-token task.
  - `graphify` (Graphify-Labs/graphify, graphifyy 0.9.139): byte-identical rebuild, no-key build with 0 LLM tokens, edge tags, small-fixture recall vs grep.
  - `ponytail` (DietrichGebert/ponytail): opencode + local qwen4 on a test-with-mutation task and a planted-bug review task.
- `skillLayout: "none"` for tool benchmarks that install no skill folder.
- Placebo arm in every run: an empty skill folder with the same prompt and tasks. Claim tests compare skill with placebo.
- Fifth headroom task (`05-context-window`) and 5 tasks × 5 runs per arm for tighter intervals.
- `opencode` agent adapter with isolated `HOME` and event stream capture; two superpowers tasks.
- Real caveman results on a text-only local qwen4 server, and `scripts/run-caveman-when-gpu-free.sh`.
- Pricing and local-run table in `README.md` and `results/summary.md` with measured cost, time and tokens.
- `CHANGELOG.md`, a short `AGENTS.md`, and manifest defaults table in `README.md`.
- `src/config.ts` with defaults for optional manifest `run` fields; a bad value warns once and falls back.

### Changed

- Results schema 2: every run records its arm (`skill`, `placebo`, `none`); failed agent calls are `untestable`, not `not_supported`.
- `scripts/gate.sh` is the one gate and CI calls it directly.
- README opens with the name, one bold sentence and one copy-paste command.

### Fixed

- Per-task table in HTML reports and markdown repeated the skill-vs-placebo interval and mislabelled the last column.
- `verify` and `report` handle the three arms and placebo summary.
