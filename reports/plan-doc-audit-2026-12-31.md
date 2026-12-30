# 计划文档闭环审计（2026-12-31）

> 依据：主控代理终极提示词 §10（计划文档闭环审计与清理）。
> 前两轮：`reports/plan-doc-audit-2026-12-28.md`（归档 5 份到 `docs/archive/plans/20261228/`）、`reports/plan-doc-audit-2026-12-29.md` + 2026-12-30 用户拍板归档删除 `docs/计划书/下一步改进指南.md`（`docs/archive/plans/20261230/`）。

## 1. 扫描范围与方法

- `git ls-files -- '*.md'`，排除 `docs/archive/`、`docs/i18n/`、`site/`、`vendor/`、`plugins/`、`graft/` → **135** 个已跟踪 md。
- 文件名命中「计划 / 指南 / 清单 / 待办 / 路线 / 改进 / 优化 / 下一步 / 验收 / weekly / riper」的已跟踪文档：

| 文档 | 类型 | 处置 |
|---|---|---|
| `tasks/riper5_20261228_203811.md`（104 行） | 任务记录（第四轮规划的过程日志） | 保留（§2） |
| `tasks/weekly.md`（32 行） | 周报（过程日志，记到 2026-12-29 晚） | 保留（§2） |
| `docs/archive/plans/20261228/{riper5_20261228_093730,weekly}.md` 等 5 份 + manifest | 已归档历史 | 抽查（§3），不动 |
| `reports/plan-doc-audit-2026-12-{28,29}.md` | 审计报告（非计划） | 不清理 |
| `docs/plans-and-setup(.en).md`、`skills/100x/references/plans.md` | 产品文档（plans = 套餐） | 不适用 |
| `docs/archive/plans/20261230/{下一步改进指南,archive-manifest}.md` | 已归档历史（2026-12-30 用户拍板） | 抽查（§3），不动 |
| `workflow_status.md`、`test_ledger.md`、`policy.md`、`project_specs.md` | 长期台账（任务追踪权威来源） | 保留例外 |
| `.agent/memory/*.md`、`.agent/skills/*.md` | 记忆 / SOP | 保留例外 |

- 未跟踪（不属仓库已跟踪文档，外会话产物，**本轮不读不改不删**）：根目录 7 个 `*参考的结果计划指南.md`、`分支对接合并/`。
- 内容级命中（`rg -l '未闭环|待办|TODO'` 等）无新增计划类文档。

## 2. 任务台账（第四轮 / v0.2.2 批次，源自已归档指南与 project_specs.md）

| 任务 | 类型 | 判定（2026-12-31 复核） | 证据 |
|---|---|---|---|
| P2-101 手写 red → 工具生成 | 验证 | ✅ 已闭环 | red 110/110 工具生成；`verify status` exit 0（12-29 复核） |
| P2-102 engine 2（13 条 msg-*） | 验证 | ✅ 已闭环 | `evidence/P2-102.json` |
| P2-103 CI macOS 门禁 | CI | ✅ 已闭环 | `d9b5fe8`；`test/workflows.test.mjs` 通过 |
| P2-104 404 heading 门禁 | 站点门禁 | ✅ 已闭环 | `evidence/P2-104.json` |
| P2-105 收尾回归 | 回归 | ✅ 已闭环 | `evidence/P2-105.json`、`V20-postrelease.json` |
| 处刑审查 D-01…D-07 | 修复 | ✅ 已闭环（D-02 部分：attestation 仍缺） | `evidence/V20-postrelease.json` |
| Q1…Q6 决策 | 决策 | ✅ 已决策（2026-12-29） | 指南 §0.6 |
| P3-101 bakeoff | P3 | ❌ 未闭环（阻塞：Cursor 登录） | `project_specs.md` |
| P3-102 发版 | P3 | ✅ 已闭环（v0.2.2 已发；2026-12-31 追加 v0.2.3） | `evidence/V19-release.json`、`evidence/V21-release-0.2.3.json` |
| P3-103 研究 backlog | P3 | ❌ 未闭环（未排期） | `optimization-log.md` |
| P3-104 站点遗留 | P3 | ❌ 未闭环（未排期） | `known-issues.md` |
| P3-105 账号类（Plausible / Search Console） | P3 | ⏸ 需用户决策（Q4 暂缓） | 指南 §12.4 |
| P3-106 环境限制 | P3 | ⚪ 不适用（环境记录） | 指南 §4 |
| ACC-109（bakeoff） | 验收 | ❌ 阻塞 | 同上 |
| ACC-110（release 含 attestation） | 验收 | ⚠ 部分：v0.2.2 / v0.2.3 已发，attestation 缺（Actions 被禁） | `V19`、`V21` |

**判定**：`tasks/riper5_20261228_203811.md` 与 `tasks/weekly.md` 仍含未闭环项（P3-101 阻塞、P3-103 / P3-104 未排期、P3-105 待用户、ACC-109 / ACC-110 部分）→ 按 §10.4「没有未闭环残留」才可归档删除 → **不可删除，保留**。未闭环 4 项仍由 `project_specs.md` 追踪。

## 3. 已归档抽查（不动）

- `docs/archive/plans/20261228/`：5 份 + `archive-manifest.md`，无改动。
- `docs/archive/plans/20261230/下一步改进指南.md` + `archive-manifest.md`：文件在位（sha256 `16aeec40…`），无改动；`docs/计划书/` 仍不存在（已删）。

## 4. 本轮新增文档（不计入清理）

- `reports/change-report-2026-12-31.html`（上轮）、本轮 `reports/plan-doc-audit-2026-12-31.md`、`reports/change-report-2026-12-31-release.html`：报告类，不清理。
- 2026-12-31 v0.2.3 发版不产生新的计划文档；`project_specs.md` 的「下一轮改进计划」表已补 v0.2.3 记录（§见该文件）。

## 5. 清理结论

- **本轮无计划文档可归档或删除**（唯一在册候选 `tasks/*` 仍有未闭环项）；未做归档 / 删除动作。
- 后续满足删除的前置条件同 12-29 报告：P3-101 完成或明确关门；P3-103 / P3-104 排期做完或关门；P3-105 用户决定（Q4）；ACC-110 的 attestation 补上或明确不做。届时按 12-28 流程：归档到 `docs/archive/plans/YYYYMMDD/` + manifest → 确认 → 删除。

## 6. 回滚

- 本轮只有新增一份 md 报告（本文件）；`git revert <本轮提交>` 或删除本文件即可。
