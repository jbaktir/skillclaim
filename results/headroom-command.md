# skillclaim result: headroom (command)

Source: https://github.com/roman-ryzenadvanced/headroom-skill @ `118466d7737ebc42806c331e44bd251b5222d59b` (Apache-2.0)

## Environment

- Date: 2026-12-31T22:29:07.080Z
- Skill: headroom, SKILL.md sha256 `b202b09e29056967a04a3cd74bfd05218dcb867d84c8bd5db8946eb51b2cfdbc`, commit `118466d7737ebc42806c331e44bd251b5222d59b`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/headroom/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 15 task(s), 75 pairs
- Reproduce: `node dist/cli.js benchmark headroom`
- Prompt tokens (cl100k instruction tokens per arm): skill 1894, placebo 1895, none 0
- Prompt leak check: 0/15 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `3c1de0aeffda12e211b4a39a8354f9b9a77f081c31b2ae7ec00be4412eb64a0b` (benchmarks/headroom/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-log-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 02-search-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 03-json-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 04-code-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 05-context-window | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 06-log-compress-node | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 07-log-compress-build | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 08-search-compress-orders | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 09-search-compress-cache | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 10-json-compress-products | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 11-json-compress-orders | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 12-code-compress-go | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 13-code-compress-rust | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 14-context-window-support | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 15-context-window-debug | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| ALL | 75 | 0/75 | 0/75 | 75/75 | +100.0% | +100.0% | [100.0%, 100.0%] |

Placebo control: a length-matched neutral instruction text (same instruction word count, no skill content or scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/75); skill vs placebo diff +100.0% [100.0%, 100.0%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 79 | 178 | +99 |
| Tokens in | 0 | 0 | 0 |
| Tokens out | 1768 | 320 | -1448 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-log-compress | 1 | none | fail | 88 | 0 | 1096 | 0.0000 |
| 01-log-compress | 1 | skill | pass | 124 | 0 | 615 | 0.0000 |
| 01-log-compress | 1 | placebo | fail | 64 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | skill | pass | 202 | 0 | 615 | 0.0000 |
| 01-log-compress | 2 | placebo | fail | 80 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | none | fail | 86 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | none | fail | 81 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | placebo | fail | 55 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | skill | pass | 216 | 0 | 615 | 0.0000 |
| 01-log-compress | 4 | none | fail | 77 | 0 | 1096 | 0.0000 |
| 01-log-compress | 4 | placebo | fail | 83 | 0 | 1096 | 0.0000 |
| 01-log-compress | 4 | skill | pass | 210 | 0 | 615 | 0.0000 |
| 01-log-compress | 5 | placebo | fail | 72 | 0 | 1096 | 0.0000 |
| 01-log-compress | 5 | skill | pass | 197 | 0 | 615 | 0.0000 |
| 01-log-compress | 5 | none | fail | 71 | 0 | 1096 | 0.0000 |
| 02-search-compress | 1 | none | fail | 70 | 0 | 844 | 0.0000 |
| 02-search-compress | 1 | placebo | fail | 95 | 0 | 844 | 0.0000 |
| 02-search-compress | 1 | skill | pass | 126 | 0 | 310 | 0.0000 |
| 02-search-compress | 2 | placebo | fail | 62 | 0 | 844 | 0.0000 |
| 02-search-compress | 2 | skill | pass | 118 | 0 | 310 | 0.0000 |
| 02-search-compress | 2 | none | fail | 48 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | none | fail | 77 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | placebo | fail | 71 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | skill | pass | 194 | 0 | 310 | 0.0000 |
| 02-search-compress | 4 | skill | pass | 173 | 0 | 310 | 0.0000 |
| 02-search-compress | 4 | placebo | fail | 74 | 0 | 844 | 0.0000 |
| 02-search-compress | 4 | none | fail | 83 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | placebo | fail | 78 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | none | fail | 74 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | skill | pass | 148 | 0 | 310 | 0.0000 |
| 03-json-compress | 1 | placebo | fail | 62 | 0 | 4010 | 0.0000 |
| 03-json-compress | 1 | skill | pass | 276 | 0 | 270 | 0.0000 |
| 03-json-compress | 1 | none | fail | 80 | 0 | 4010 | 0.0000 |
| 03-json-compress | 2 | none | fail | 84 | 0 | 4010 | 0.0000 |
| 03-json-compress | 2 | skill | pass | 213 | 0 | 270 | 0.0000 |
| 03-json-compress | 2 | placebo | fail | 87 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | placebo | fail | 82 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | none | fail | 99 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | skill | pass | 228 | 0 | 270 | 0.0000 |
| 03-json-compress | 4 | none | fail | 88 | 0 | 4010 | 0.0000 |
| 03-json-compress | 4 | placebo | fail | 89 | 0 | 4010 | 0.0000 |
| 03-json-compress | 4 | skill | pass | 208 | 0 | 270 | 0.0000 |
| 03-json-compress | 5 | none | fail | 80 | 0 | 4010 | 0.0000 |
| 03-json-compress | 5 | skill | pass | 210 | 0 | 270 | 0.0000 |
| 03-json-compress | 5 | placebo | fail | 83 | 0 | 4010 | 0.0000 |
| 04-code-compress | 1 | none | fail | 80 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | placebo | fail | 70 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | skill | pass | 106 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | skill | pass | 196 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | none | fail | 90 | 0 | 736 | 0.0000 |
| 04-code-compress | 2 | placebo | fail | 88 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | placebo | fail | 86 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | none | fail | 76 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | skill | pass | 165 | 0 | 236 | 0.0000 |
| 04-code-compress | 4 | placebo | fail | 79 | 0 | 736 | 0.0000 |
| 04-code-compress | 4 | none | fail | 71 | 0 | 736 | 0.0000 |
| 04-code-compress | 4 | skill | pass | 197 | 0 | 236 | 0.0000 |
| 04-code-compress | 5 | skill | pass | 223 | 0 | 236 | 0.0000 |
| 04-code-compress | 5 | none | fail | 81 | 0 | 736 | 0.0000 |
| 04-code-compress | 5 | placebo | fail | 82 | 0 | 736 | 0.0000 |
| 05-context-window | 1 | none | fail | 92 | 0 | 4902 | 0.0000 |
| 05-context-window | 1 | placebo | fail | 66 | 0 | 4902 | 0.0000 |
| 05-context-window | 1 | skill | pass | 204 | 0 | 356 | 0.0000 |
| 05-context-window | 2 | placebo | fail | 49 | 0 | 4902 | 0.0000 |
| 05-context-window | 2 | none | fail | 45 | 0 | 4902 | 0.0000 |
| 05-context-window | 2 | skill | pass | 108 | 0 | 356 | 0.0000 |
| 05-context-window | 3 | skill | pass | 201 | 0 | 356 | 0.0000 |
| 05-context-window | 3 | placebo | fail | 85 | 0 | 4902 | 0.0000 |
| 05-context-window | 3 | none | fail | 82 | 0 | 4902 | 0.0000 |
| 05-context-window | 4 | none | fail | 134 | 0 | 4902 | 0.0000 |
| 05-context-window | 4 | skill | pass | 161 | 0 | 356 | 0.0000 |
| 05-context-window | 4 | placebo | fail | 44 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | placebo | fail | 80 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | none | fail | 73 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | skill | pass | 157 | 0 | 356 | 0.0000 |
| 06-log-compress-node | 1 | none | fail | 79 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 1 | placebo | fail | 60 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 1 | skill | pass | 198 | 0 | 57 | 0.0000 |
| 06-log-compress-node | 2 | skill | pass | 190 | 0 | 57 | 0.0000 |
| 06-log-compress-node | 2 | placebo | fail | 84 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 2 | none | fail | 74 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 3 | placebo | fail | 80 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 3 | skill | pass | 184 | 0 | 57 | 0.0000 |
| 06-log-compress-node | 3 | none | fail | 59 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 4 | placebo | fail | 88 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 4 | skill | pass | 195 | 0 | 57 | 0.0000 |
| 06-log-compress-node | 4 | none | fail | 60 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 5 | placebo | fail | 86 | 0 | 401 | 0.0000 |
| 06-log-compress-node | 5 | skill | pass | 184 | 0 | 57 | 0.0000 |
| 06-log-compress-node | 5 | none | fail | 57 | 0 | 401 | 0.0000 |
| 07-log-compress-build | 1 | placebo | fail | 78 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 1 | none | fail | 79 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 1 | skill | pass | 185 | 0 | 62 | 0.0000 |
| 07-log-compress-build | 2 | none | fail | 77 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 2 | skill | pass | 161 | 0 | 62 | 0.0000 |
| 07-log-compress-build | 2 | placebo | fail | 84 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 3 | skill | pass | 199 | 0 | 62 | 0.0000 |
| 07-log-compress-build | 3 | none | fail | 86 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 3 | placebo | fail | 84 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 4 | none | fail | 70 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 4 | placebo | fail | 79 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 4 | skill | pass | 190 | 0 | 62 | 0.0000 |
| 07-log-compress-build | 5 | placebo | fail | 81 | 0 | 255 | 0.0000 |
| 07-log-compress-build | 5 | skill | pass | 194 | 0 | 62 | 0.0000 |
| 07-log-compress-build | 5 | none | fail | 83 | 0 | 255 | 0.0000 |
| 08-search-compress-orders | 1 | placebo | fail | 65 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 1 | skill | pass | 178 | 0 | 441 | 0.0000 |
| 08-search-compress-orders | 1 | none | fail | 72 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 2 | skill | pass | 183 | 0 | 441 | 0.0000 |
| 08-search-compress-orders | 2 | none | fail | 82 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 2 | placebo | fail | 93 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 3 | none | fail | 85 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 3 | placebo | fail | 86 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 3 | skill | pass | 180 | 0 | 441 | 0.0000 |
| 08-search-compress-orders | 4 | skill | pass | 193 | 0 | 441 | 0.0000 |
| 08-search-compress-orders | 4 | none | fail | 79 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 4 | placebo | fail | 84 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 5 | skill | pass | 177 | 0 | 441 | 0.0000 |
| 08-search-compress-orders | 5 | none | fail | 63 | 0 | 1103 | 0.0000 |
| 08-search-compress-orders | 5 | placebo | fail | 85 | 0 | 1103 | 0.0000 |
| 09-search-compress-cache | 1 | skill | pass | 203 | 0 | 454 | 0.0000 |
| 09-search-compress-cache | 1 | none | fail | 96 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 1 | placebo | fail | 72 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 2 | none | fail | 75 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 2 | placebo | fail | 52 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 2 | skill | pass | 146 | 0 | 454 | 0.0000 |
| 09-search-compress-cache | 3 | placebo | fail | 94 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 3 | none | fail | 88 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 3 | skill | pass | 155 | 0 | 454 | 0.0000 |
| 09-search-compress-cache | 4 | skill | pass | 144 | 0 | 454 | 0.0000 |
| 09-search-compress-cache | 4 | placebo | fail | 75 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 4 | none | fail | 58 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 5 | skill | pass | 137 | 0 | 454 | 0.0000 |
| 09-search-compress-cache | 5 | placebo | fail | 90 | 0 | 1116 | 0.0000 |
| 09-search-compress-cache | 5 | none | fail | 84 | 0 | 1116 | 0.0000 |
| 10-json-compress-products | 1 | skill | pass | 188 | 0 | 272 | 0.0000 |
| 10-json-compress-products | 1 | none | fail | 95 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 1 | placebo | fail | 67 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 2 | placebo | fail | 97 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 2 | none | fail | 87 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 2 | skill | pass | 213 | 0 | 272 | 0.0000 |
| 10-json-compress-products | 3 | placebo | fail | 47 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 3 | skill | pass | 137 | 0 | 272 | 0.0000 |
| 10-json-compress-products | 3 | none | fail | 86 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 4 | skill | pass | 135 | 0 | 272 | 0.0000 |
| 10-json-compress-products | 4 | placebo | fail | 73 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 4 | none | fail | 70 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 5 | placebo | fail | 62 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 5 | none | fail | 62 | 0 | 4322 | 0.0000 |
| 10-json-compress-products | 5 | skill | pass | 133 | 0 | 272 | 0.0000 |
| 11-json-compress-orders | 1 | placebo | fail | 64 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 1 | skill | pass | 218 | 0 | 236 | 0.0000 |
| 11-json-compress-orders | 1 | none | fail | 88 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 2 | placebo | fail | 88 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 2 | skill | pass | 209 | 0 | 236 | 0.0000 |
| 11-json-compress-orders | 2 | none | fail | 82 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 3 | skill | pass | 171 | 0 | 236 | 0.0000 |
| 11-json-compress-orders | 3 | placebo | fail | 64 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 3 | none | fail | 95 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 4 | placebo | fail | 53 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 4 | none | fail | 86 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 4 | skill | pass | 191 | 0 | 236 | 0.0000 |
| 11-json-compress-orders | 5 | none | fail | 87 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 5 | placebo | fail | 75 | 0 | 4322 | 0.0000 |
| 11-json-compress-orders | 5 | skill | pass | 215 | 0 | 236 | 0.0000 |
| 12-code-compress-go | 1 | none | fail | 84 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 1 | skill | pass | 111 | 0 | 127 | 0.0000 |
| 12-code-compress-go | 1 | placebo | fail | 86 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 2 | skill | pass | 196 | 0 | 127 | 0.0000 |
| 12-code-compress-go | 2 | none | fail | 88 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 2 | placebo | fail | 52 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 3 | none | fail | 50 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 3 | placebo | fail | 54 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 3 | skill | pass | 190 | 0 | 127 | 0.0000 |
| 12-code-compress-go | 4 | none | fail | 59 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 4 | skill | pass | 210 | 0 | 127 | 0.0000 |
| 12-code-compress-go | 4 | placebo | fail | 66 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 5 | placebo | fail | 86 | 0 | 303 | 0.0000 |
| 12-code-compress-go | 5 | skill | pass | 170 | 0 | 127 | 0.0000 |
| 12-code-compress-go | 5 | none | fail | 73 | 0 | 303 | 0.0000 |
| 13-code-compress-rust | 1 | none | fail | 79 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 1 | placebo | fail | 83 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 1 | skill | pass | 198 | 0 | 170 | 0.0000 |
| 13-code-compress-rust | 2 | skill | pass | 181 | 0 | 170 | 0.0000 |
| 13-code-compress-rust | 2 | none | fail | 90 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 2 | placebo | fail | 74 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 3 | placebo | fail | 64 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 3 | skill | pass | 182 | 0 | 170 | 0.0000 |
| 13-code-compress-rust | 3 | none | fail | 55 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 4 | none | fail | 88 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 4 | skill | pass | 123 | 0 | 170 | 0.0000 |
| 13-code-compress-rust | 4 | placebo | fail | 81 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 5 | placebo | fail | 78 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 5 | none | fail | 47 | 0 | 461 | 0.0000 |
| 13-code-compress-rust | 5 | skill | pass | 183 | 0 | 170 | 0.0000 |
| 14-context-window-support | 1 | skill | pass | 118 | 0 | 593 | 0.0000 |
| 14-context-window-support | 1 | placebo | fail | 78 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 1 | none | fail | 113 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 2 | placebo | fail | 82 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 2 | none | fail | 116 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 2 | skill | pass | 123 | 0 | 593 | 0.0000 |
| 14-context-window-support | 3 | none | fail | 84 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 3 | skill | pass | 168 | 0 | 593 | 0.0000 |
| 14-context-window-support | 3 | placebo | fail | 85 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 4 | none | fail | 87 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 4 | placebo | fail | 104 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 4 | skill | pass | 210 | 0 | 593 | 0.0000 |
| 14-context-window-support | 5 | skill | pass | 139 | 0 | 593 | 0.0000 |
| 14-context-window-support | 5 | none | fail | 78 | 0 | 1322 | 0.0000 |
| 14-context-window-support | 5 | placebo | fail | 65 | 0 | 1322 | 0.0000 |
| 15-context-window-debug | 1 | placebo | fail | 64 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 1 | none | fail | 52 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 1 | skill | pass | 200 | 0 | 594 | 0.0000 |
| 15-context-window-debug | 2 | none | fail | 79 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 2 | skill | pass | 186 | 0 | 594 | 0.0000 |
| 15-context-window-debug | 2 | placebo | fail | 81 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 3 | none | fail | 83 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 3 | skill | pass | 112 | 0 | 594 | 0.0000 |
| 15-context-window-debug | 3 | placebo | fail | 91 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 4 | skill | pass | 205 | 0 | 594 | 0.0000 |
| 15-context-window-debug | 4 | none | fail | 83 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 4 | placebo | fail | 82 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 5 | none | fail | 85 | 0 | 1323 | 0.0000 |
| 15-context-window-debug | 5 | skill | pass | 166 | 0 | 594 | 0.0000 |
| 15-context-window-debug | 5 | placebo | fail | 91 | 0 | 1323 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| headroom-fewer-tokens | supported | 81.92 | >= 60 (tol 0) | n=75 | "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" |
| headroom-json-rows | supported | 1 | >= 1 (tol 0) | n=15 | "Compress a 1000-row JSON tool result to ~50 most informative rows" |
| headroom-log-errors | supported | 1 | >= 1 (tol 0) | n=15 | "Keep errors / stack traces / summary; drop passing tests" |
| headroom-search-bm25 | supported | 1 | >= 1 (tol 0) | n=15 | "BM25-style relevance selection over grep/ripgrep output" |
| headroom-code-signatures | supported | 1 | >= 1 (tol 0) | n=15 | "AST-aware code compression (signatures kept, bodies cut)" |
| headroom-context-window | supported | 1 | >= 1 (tol 0) | n=15 | "Drop oldest tool outputs first, keep system + recent turns" |
| headroom-verbosity-output | untestable | - | untestable here | n=- | "Model output (verbosity L2) \| baseline \| −25–30% \| ~28%" |
| headroom-upstream-ratios | untestable | - | untestable here | n=- | "Realistic savings on common agent workloads (numbers from the upstream Headroom benchmarks; the portable skill" |

- **headroom-verbosity-output** (untestable): Untestable here in this benchmark: it needs a live LLM answering the same prompts with and without the verbosity prompt, and the headroom benchmark uses a deterministic command agent that does not call a model. No paid API is used.
- **headroom-upstream-ratios** (untestable): Untestable here as stated: the upstream workload datasets (100-result code search, SRE incident log, GitHub issue triage JSON) are not shipped with this skill or with skillclaim, so the exact before/after numbers cannot be reproduced. The headroom-fewer-tokens test measures the same promise on our own synthetic fixtures instead.

## Verify

```bash
node dist/cli.js verify results/headroom-command.json
```
