# 计划文档闭环审计（2027-01-02）

> 依据：主控代理终极提示词 §10（计划文档闭环审计与清理）；SOP `.agent/skills/plan-doc-audit.md`。
> 前序：`reports/plan-doc-audit-2026-12-28.md`（归档 5 份）、`2026-12-29` + 12-30 用户拍板（归档 `docs/计划书/下一步改进指南.md`）、`2026-12-31`（无文档可删）、`2027-01-01`（归档 + 删除本会话两份已闭环指南：设计品味、结构化输出）。

## 1. 扫描范围与方法

- 已跟踪 md：`git -c core.quotepath=false ls-files '*.md'`，排除 `docs/archive/`、`docs/i18n/`、`site/`、`vendor/`、`plugins/`、`graft/` → **233** 个。
- 文件名命中「计划 / 指南 / 清单 / 待办 / 路线 / 改进 / 优化 / 下一步 / 验收 / weekly / riper」的已跟踪文档：
  - `tasks/riper5_20261228_203811.md`、`tasks/weekly.md`（§2.1）
  - 根目录 3 份 tracked 指南：`Agent工具链参考的结果计划指南.md`、`Compound参考的结果计划指南.md`、`Noodle参考的结果计划指南.md`（§2.2）
  - 长期台账 `workflow_status.md` / `test_ledger.md` / `policy.md` / `project_specs.md` 与 `.agent/memory/*`、`.agent/skills/*` → 保留例外（任务追踪权威来源 / 记忆 / SOP）
  - `docs/plans-and-setup(.en).md`、`skills/100x/references/plans.md` → 产品文档（plans = 套餐），不适用
- 根目录 `*参考的结果计划指南.md`：**47 份** = 3 tracked + 44 untracked（§2.2 / §2.3）。
- 已归档：`docs/archive/plans/{20261228,20261230,20270101}/` 抽查在位、无改动；`docs/计划书/` 不存在（已删）。
- 本日 17 波合并（见 `reports/change-report-2027-01-02-closeout.html`）新增的已跟踪文档全部是对接合并文档 / 台账 / 变更报告——**无新增计划类文档**。

## 2. 任务台账与判定

### 2.1 `tasks/*.md`（保留）

与 12-31 同一台账：P3-101（阻塞：无 CURSOR_API_KEY）、P3-103（研究 backlog 未排期）、P3-104（站点遗留未排期）、P3-105（账号类，待用户 Q4 决定）、ACC-110（release attestation 部分，Actions 被禁）→ 仍含未闭环项，按 §10.4「没有未闭环残留」不满足，保留。

### 2.2 根目录 3 份 tracked 指南（保留）

| 文档 | 终态 | 判定 |
|---|---|---|
| `Noodle参考的结果计划指南.md` | 已合并闭环（merge `58a89bc`，2027-01-02） | 外会话产物（其分支由合并执行者合入并留痕）；按 12-31 定界由属主会话处置 → 保留 |
| `Compound参考的结果计划指南.md` | 已合并并推送（merge `75d4390`，2027-01-02） | 外会话产物 → 保留 |
| `Agent工具链参考的结果计划指南.md` | 2026-12-31 起停在「等用户合并指令」（分支 B-P1-1/B-P1-2 已 DONE） | 仍含未闭环（合并未发生）+ 外会话产物 → 保留 |

### 2.3 根目录 44 份 untracked 指南（保留）

外会话产物（12-31 审计定界：**不读不改不删**）；本日合并的收尾只把已并分支的状态标「已合并」（属合并留痕，非本审计动作）。

注：`设计品味参考的结果计划指南.md`（复核轮版，534 行，mtime 01-01 19:26）是 01-01 归档删除后重新出现的另一会话状态文件；其 Next Gate 仍写「等用户合并指令」而对应分支 `feat/write-denied-hint` 已并入 main（`d18146e`）——状态文本过时，按定界不改，仅记录。

### 2.4 已归档抽查（不动）

- `docs/archive/plans/20261228/`：5 份 + `archive-manifest.md`，在位无改动。
- `docs/archive/plans/20261230/`：`下一步改进指南.md` + manifest，在位无改动。
- `docs/archive/plans/20270101/`：2 份指南 + manifest，在位无改动。

## 3. 引用修复

无删除，无引用修改。

## 4. 验证（本轮实跑）

- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- 守卫测试（no-personal-paths + 命名守卫）→ **6/6 pass**。
- `node bin/100x.mjs verify status` → **exit 0**（115 holds + 6 waived，0 stale）。
- `npm run test:changed` → 见下方「验证记录」段（本报告与审计记忆新增后选中的测试集合）。

## 5. 清理结论

**本轮 0 归档、0 删除**：无文档同时满足 §10.4 的删除条件（全部任务 ∈ {已闭环, 已过时, 不适用} 且无未闭环残留、非外会话产物）。

| 文档 | 任务 | 判定 | 理由 |
|---|---|---|---|
| `tasks/riper5_20261228_203811.md` | 见 12-31 台账 | 保留 | P3-101/103/104/105、ACC-110 未闭环 |
| `tasks/weekly.md` | 同上 | 保留 | 同上 |
| `Noodle参考的结果计划指南.md` | 已全部 DONE（merge `58a89bc`） | 保留 | 外会话产物（12-31 定界） |
| `Compound参考的结果计划指南.md` | 已全部 DONE（merge `75d4390`） | 保留 | 外会话产物 |
| `Agent工具链参考的结果计划指南.md` | 部分 | 保留 | 等合并不在闭环内 + 外会话 |
| 其余 44 份 untracked 指南 | — | 保留 | 外会话产物，不读不改不删 |

后续满足删除的前置条件同 12-29 报告：`tasks/*` 的 P3-101 完成或关门、P3-103/104 排期或关门、P3-105 用户决定、ACC-110 attestation 补上或明确不做；外会话指南在属主会话关闭或用户明示后按 §10.4 处理。

## 6. 回滚

本轮仅新增本报告 + `.agent/memory/audit-history.md` 一节；`git revert <commit>` 或删除本文件即可。

---

*验证记录（2027-01-02 实跑）：`npm run test:changed` → 46 tests / 46 pass / 0 fail（3.3 s）；validate --prose ok；守卫 6/6；verify status exit 0。提交见 git log（docs(plans): 2027-01-02 plan-document audit…）。*
