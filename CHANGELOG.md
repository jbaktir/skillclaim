# Changelog

All notable changes to skillclaim are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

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
