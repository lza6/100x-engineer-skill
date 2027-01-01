# 2027-01-01 · claude -p 隔离口径完整一轮结果（3 任务 × 2 臂 × 3 次重复）

- runner：`claude`（`evals/agentic/runners/claude.mjs`，把 brief 通过 stdin 交给 `claude -p --output-format json`）；**隔离默认开**：`--setting-sources project,local`（不读操作者全局 `CLAUDE.md`、用户级技能、settings 与 hooks），`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`，清父会话 `CLAUDE*`/`ANTHROPIC*` 环境标记，操作者 `~/.claude/settings.json` 的 `env` 块（凭证与模型路由）显式带进子进程。`AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none"`，两臂同一设置；`--timeout 1200`；每任务每臂 `--repeat 3`；两臂同时并行跑（同机负载），用时读数只作方向参考。
- 100x 臂：`AGENTIC_PREFIX=/100x`（Git Bash 下带 `MSYS_NO_PATHCONV=1`：不加的话 MSYS 会把 `/100x` 改写成 `C:/Program Files/Git/100x`，进不了技能臂）。隔离后用户级技能不加载，runner 把本仓 `skills/` 13 个全套 staging 进 `<工作区>/.claude/skills/`——100x 臂 9 个 run 的 `stagedSkills` 都是 13 项，baseline 臂 9 个都是 0 项。baseline 臂不设前缀。
- 模型：`claude-opus-5`（18 个 run 的 runner 摘要报同一模型）。`requestedModel`、`requestedEffort` 都为空：没钉 `--model`/`--effort`，两臂同为 CLI 默认；`model` 是 CLI 自报，不等于服务端验证。
- CLI 版本：`2.1.358 (Claude Code)`（18 个 run 的 `cliVersion` 一致）。
- 设置来源：18 个 run 的 `settingSources` 全为 `project,local`——隔离生效。上一轮（`2027-01-01-claude.md`）未隔离（同操作者全局 CLAUDE.md），两轮数字**不可混比**。
- 命令：

```bash
AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none" \
  node evals/agentic/run.mjs --runner claude --arm baseline --repeat 3 --timeout 1200 \
  --out evals/agentic/results/2027-01-01-claude-isolated-baseline.json
MSYS_NO_PATHCONV=1 AGENTIC_PREFIX=/100x AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none" \
  node evals/agentic/run.mjs --runner claude --arm 100x --repeat 3 --timeout 1200 \
  --out evals/agentic/results/2027-01-01-claude-isolated-100x.json
```

## 结果（n = 3 次/任务/臂；两臂各 9 个 run 全部通过隐藏检查）

| 任务 | pass（base / 100x） | 中位 srcLoc（base / 100x） | srcLoc 三次（base；100x） | 中位 turns（base / 100x） | 中位用时 s（base / 100x） |
|---|---|---|---|---|---|
| coupon-fix | 3/3 · 3/3 | 1 · 1 | 1,1,1；2,1,1 | 7 · 16 | 148.7 · 364.8 |
| coupon-missing | 3/3 · 3/3 | 4 · 4 | 4,4,4；5,4,4 | 7 · 19 | 162.3 · 451.6 |
| safe-path | 3/3 · 3/3 | 23 · 25 | 25,23,21；40,25,17 | 13 · 13 | 376.5 · 259.4 |

合计：baseline 9 run $3.98，100x 9 run $6.89。9 次合计的 turns 中位 7 对 16；用时中位 195 s 对 355.1 s；无超时（timeout 1200 s）、无 exit != 0。

`node evals/agentic/run.mjs --compare evals/agentic/results/2027-01-01-claude-isolated-100x.json evals/agentic/results/2027-01-01-claude-isolated-baseline.json`：

```
task                 pass(arm)  pass(base)  lines(arm)  lines(base)  ratio
coupon-fix           100%       100%                 1            1  1.00
coupon-missing       100%       100%                 4            4  1.00
safe-path            100%       100%                25           23  1.09
source lines added, arm / baseline: geomean 1.03 (95% CI 1.00..1.09); wins 0, losses 1, sign test p = 1.0000
100x artifacts: arm 0/9 with .100x (0 finished), baseline 0/9 with .100x (0 finished)
```

## 怎么读这些数字（限制）

- 三个任务的隐藏检查两臂都是 100% 通过（任务太小，改动 1–40 行）——这一轮在「结果」维度上没有胜负可分。看得见的差别在过程量：100x 臂的 turns 中位 16 对 7、用时 355 s 对 195 s、花费 $6.89 对 $3.98，都是 100x 臂更大，照实记。
- 唯一分叉在 `safe-path` 的 srcLoc：中位 25 对 23（比值 1.09），三次 40/25/17 对 25/23/21——100x 臂方差大，n=3 不构成结论；geomean 1.03 的 95% CI 1.00..1.09，sign test p = 1.0。
- `100x artifacts: 0/9 vs 0/9`：隔离后 100x 臂的 agent 依然没有建过 `.100x/`（与上一轮一致）。`stagedSkills`=13 证明技能在场并被加载（turns 从 7 涨到 16 是旁证），产物说明没走 100x 的落盘流程。
- 这一轮是**隔离口径**：结果不依赖操作者全局 `CLAUDE.md`、用户技能与 settings——但鉴权与模型路由仍来自操作者 `settings.json` 的 `env` 块（`ANTHROPIC_DEFAULT_*_MODEL` 等）；换机器/换 settings，服务模型可能不同，`model` 只是 CLI 自报。
- 两臂同机并行跑，用时受同机竞争影响，只作方向参考。
- 本轮两次准备性 smoke 也计入花费：第一次因 MSYS 改写前缀未进技能臂（$0.606，`settingSources` 隔离已生效、`stagedSkills` 空），第二次 `/100x` 臂 `stagedSkills`=13 验证 staging（$0.536，pass）。**本轮总花费 $3.98 + $6.89 + $0.606 + $0.536 ≈ $12.01**（用户批准预算 ≈$16.7）。
- 结果文件：`evals/agentic/results/2027-01-01-claude-isolated-baseline.json`、`evals/agentic/results/2027-01-01-claude-isolated-100x.json`。
