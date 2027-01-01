# P2A probe — 一次真实的 100x 臂 run 留下了什么

2027-01-01，为定 `x100` 字段的口径，用 `--keep` 跑了 1 次真实 100x 臂（`coupon-fix`，1 次重复），事后检查保留的工作区。

## 命令

```bash
AGENTIC_PREFIX=/100x AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none" \
  node evals/agentic/run.mjs --runner claude --arm 100x --tasks coupon-fix --repeat 1 --keep --timeout 900 --out <tmp>/agentic-keep-probe-100x.json
```

## 输出摘要

```text
pass coupon-fix [100x] 186.7s, +1 src lines
kept <TEMP>/agentic-coupon-fix-R8fvuZ
wrote <tmp>/agentic-keep-probe-100x.json
  coupon-fix: 1 run(s), pass 100%, median src lines 1
```

runner 摘要：`model=claude-opus-5, costUsd=0.7673298, turns=6, durationMs=180322`。

## 工作区观察（kept 目录）

- 顶层条目：`.git/`、`.gitignore`、`.ignore`、`BRIEF.md`、`graft/`、`src/`。
- **没有 `.100x/` 目录**；`src/cart.mjs` 相对 seed 改了 1 行（hidden check 通过）。
- `git log` 只有 seed 提交（agent 没有 commit）；`~/.100x` 下没有任何 2027-01-01 12:00 之后的新文件（也没有把产物写到全局目录）。

## 结论

带 `/100x` 前缀的这次真实 run 通过了隐藏检查，但**从头到尾没有建过 `.100x/`**——没跑 `100x init`，也没有 `100x finish`。`x100` 字段对这次 run 的读数就是 `none`。

这证明「带技能前缀的臂」与「技能流程被执行」可以被完全脱钩；字段的 README 措辞因此限定为**产物存在性**，不叫 adherence。
