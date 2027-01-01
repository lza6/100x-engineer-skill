# archive-manifest：计划文档归档（2027-01-01）

依据：主控代理终极提示词 §10（计划文档闭环审计与清理）+ §2.1.12 预授权（删除已全部闭环的计划文档须先归档、生成 manifest、列删除清单、留证据）。
前置审计：`reports/plan-doc-audit-2027-01-01.md`（2027-01-01：两份指南全部任务闭环，具备删除条件）。
归档范围外注：`docs/archive/plans/` 为历史快照目录，`100x validate --prose` 对它豁免（与 `docs/i18n/` 同）；本目录两份副本里的本机用户名已按 `no-personal-paths` 守卫换成 `<name>` 占位（原件 3+2 处）。

## 归档清单

| 原路径 | 归档路径 | 文档类型 | 任务总数 | 已闭环 | 已过时 | 不适用 | 未闭环 / 阻塞 / 待用户 | 是否可删除 |
|---|---|---|---|---|---|---|---|---|
| 根目录 `设计品味参考的结果计划指南.md`（untracked） | `docs/archive/plans/20270101/设计品味参考的结果计划指南.md` | 对标审计报告 + Phase B 状态（impeccable 对标，550 行） | 14（Task Graph：A0–A8、B0、B-P1-1、B-P2-1、B-P2-2、Critic、合并） | 14 | 0 | 0 | 0 | 是（全部闭环；merge `f8549f3`，gh-pages `89e72e7`） |
| 根目录 `结构化输出参考的结果计划指南.md`（untracked） | `docs/archive/plans/20270101/结构化输出参考的结果计划指南.md` | 对标审计报告 + Phase B 状态（instructor 对标，552 行） | B0、B-P3-1、B-P3-2、B-P3-3、合并、全部完成判定（另 5 处 SKIPPED = P0/P1/P2 无立项、R3 无宿主跳过等） | 全部 DONE | 0 | 5 跳过 | 0 | 是（全部闭环；merge `df57daf`，gh-pages `c212a9f`） |

闭环证据：两份对接文档 `分支对接合并/feat-context-budget-gate对接合并文档.md` / `feat-instructor-gap-batch对接合并文档.md` §6 合并记录；`evidence/V23-merge-closeout.json`；`audit-history.md` 2027-01-01 两节。

## 删除清单

| 文档路径 | 任务总数 | 已闭环 | 已过时 | 不适用 | 用户决策 | 归档路径 | 是否可删除 |
|---|---|---|---|---|---|---|---|
| 根目录 `设计品味参考的结果计划指南.md` | 14 | 14 | 0 | 0 | 0 | `docs/archive/plans/20270101/设计品味参考的结果计划指南.md` | 是（§10.4：全部任务 ∈ {已闭环}，用户已预授权归档删除） |
| 根目录 `结构化输出参考的结果计划指南.md` | 见上 | 全部 | 0 | 5 跳过 | 0 | `docs/archive/plans/20270101/结构化输出参考的结果计划指南.md` | 是（同上） |

## 校验

- 把原件里的本机用户名（`C:\Users\<真实用户名>\…` 形，设计品味 3 处 / 结构化输出 2 处）替换成 `<name>` 后与归档副本 diff → 完全一致（差异仅 scrub）；两个归档副本里该用户名 0 命中（manifest 自身也不回写原名）。
- sha256（归档副本，含 scrub）：设计品味 `5429920e88dde64ca3c6a526590fa35b48f2a7fb09cd1ff0d057b49e55186096`（550 行）；结构化输出 `4f2a08ef261f10c513288382af38b0b52d848d8ddfac990b8a3475ec987095b3`（552 行）。
- 根目录原件在归档副本校验一致后删除（untracked 文件，删除不进 git diff）。

## 删除时间

2027-01-01（与归档副本同一提交：`docs(plans): archive and remove the two closed 2027-01-01 guides`）。
