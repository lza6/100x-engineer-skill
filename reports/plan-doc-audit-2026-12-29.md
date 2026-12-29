# 计划文档闭环审计（2026-12-29）

> 依据：主控代理终极提示词 §10（计划文档闭环审计与清理）。
> 上轮审计：`reports/plan-doc-audit-2026-12-28.md`（已归档 5 份到 `docs/archive/plans/20261228/`）。

## 1. 扫描范围与方法

- `rg --files --glob '*.md'` 共 **127** 个（排除 `node_modules/`、`site/`、`vendor/`、`plugins/`、`graft/`）。
- 文件名 / 路径命中「计划 / 指南 / 清单 / 待办 / 路线 / 改进 / 优化 / 下一步 / 验收」的文档：

| 文档 | 类型 | 处置 |
|---|---|---|
| `docs/计划书/下一步改进指南.md`（697 行） | 计划 / 改进指南（v0.2.2 批次 + 发布后跟进） | **逐任务审计（§2）** |
| `tasks/riper5_20261228_203811.md`（104 行） | 任务记录（过程日志） | 抽查（§3） |
| `tasks/weekly.md`（32 行） | 周报（过程日志） | 抽查（§3） |
| `reports/plan-doc-audit-2026-12-28.md` | 上一轮审计报告 | 不清理（报告） |
| `docs/archive/plans/20261228/*`（5 份 + manifest） | 已归档历史 | 抽查（§4），不动 |
| `docs/plans-and-setup.md` / `.en.md`、`skills/100x/references/plans.md` | 产品文档（"plans" = 套餐） | **不适用**（上轮已判） |
| `docs/evals/PROTOCOL.md`、`docs/contributing.md` 等 | 规范 / 协议 | 不是计划文档 |
| `workflow_status.md`、`test_ledger.md`、`policy.md` | 长期台账 | 保留例外 |
| `.agent/memory/*.md`、`.agent/skills/*.md` | 记忆 / SOP | 保留例外 |

## 2. `docs/计划书/下一步改进指南.md` 任务台账

| 任务 | 类型 | 判定 | 证据 |
|---|---|---|---|
| P2-101 手写 red → 工具生成 | 验证 | ✅ 已闭环 | `evidence/P2-101.json`、`P2-1-lifecycle.json`；red 110/110 工具生成；`verify status` exit 0 |
| P2-102 engine 2（13 条 msg-*） | 验证 | ✅ 已闭环 | `evidence/P2-102.json` |
| P2-103 CI macOS 门禁 | CI | ✅ 已闭环（Q3 改为从矩阵删 macOS） | `d9b5fe8`；`test/workflows.test.mjs` 14/14 |
| P2-104 404 heading 门禁 | 站点门禁 | ✅ 已闭环 | `evidence/P2-104.json` |
| P2-105 收尾回归 | 回归 | ✅ 已闭环 | `evidence/P2-105.json`、`V20-postrelease.json` |
| 处刑审查 D-01…D-07 | 修复 | ✅ 已闭环（D-02 部分：live 0.2.2 已，CI/attestation 阻塞） | `evidence/V20-postrelease.json`、`REVIEW-postrelease.md` |
| Q1…Q6 决策 | 决策 | ✅ 已决策（2026-12-29） | 指南 §0.6、§0.3 |
| P3-101 bakeoff | P3 | ❌ **未闭环（阻塞：Cursor 登录）** | 指南 §0.7 |
| P3-102 发版 | P3 | ✅ 已闭环（v0.2.2） | 指南 §0.6、`evidence/V19-release.json` |
| P3-103 研究 backlog | P3 | ❌ **未闭环（未排期）** | `.agent/memory/optimization-log.md`（3 轮表） |
| P3-104 站点遗留 | P3 | ❌ **未闭环（未排期）** | `.agent/memory/known-issues.md` |
| P3-105 账号类（Plausible / Search Console） | P3 | ⏸ **需用户决策（Q4 暂缓）** | 指南 §12.4 |
| P3-106 环境限制 | P3 | ⚪ 不适用（环境记录，已记 §4） | 指南 §4 |
| ACC-101…ACC-108 | 验收 | ✅ 通过 | 指南 §0.5–§0.8 |
| ACC-109（bakeoff） | 验收 | ❌ 阻塞 | 同上 |
| ACC-110（release 含 attestation） | 验收 | ⚠ 部分：v0.2.2 已发，attestation 缺（Actions 被禁） | `evidence/V19-release.json` |

**判定**：文档仍含未闭环（P3-101 阻塞、P3-103 / P3-104 未排期、P3-105 待用户、ACC-109 / ACC-110 部分）。按 §10.4「文档内所有任务已标记已闭环 / 已过时 / 不适用，没有未闭环残留」→ **不可归档删除，保留**。

## 3. 过程日志

- `tasks/riper5_20261228_203811.md`：同批次任务记录；§6「未解决 / 待确认」Q1–Q5 已决策，bakeoff 未做 → 随指南同批未闭环，**保留**。
- `tasks/weekly.md`：周报，记录到 2026-12-29 晚 → **保留**。

## 4. 已归档抽查（不动）

`docs/archive/plans/20261228/`：5 份 + `archive-manifest.md`（12-28 归档，逐字节 cmp、sha256）仍在原位，无改动。

## 5. 本轮订正（文档与实现一致）

- 指南 §0.4 时间线：阶段 3 / 阶段 5 仍写 `[待执行]` → 改为 `[已完成]`（引 §0.5、§0.8）；阶段 4 更新为「bakeoff 阻塞、发版已完成、backlog 未排期」。
- 指南 §0.5 下「未做（超出本轮范围）…」→ 订正为「当时未做…（2026-12-29 更新：P3-102 已发 v0.2.2；P3-101 阻塞；P3-103 到 P3-106 未排期）」。

## 6. 清理结论

- **本轮无文档可删除**（没有「全部闭环」的计划文档）；未做归档 / 删除动作。
- 后续满足删除的前置条件：P3-101 有 Cursor 登录并跑完 bakeoff（ACC-109 过）；P3-103 / P3-104 排期做完或明确关门；P3-105 用户决定（Q4）；ACC-110 的 attestation 补上或明确不做。届时按 12-28 的流程：复制到 `docs/archive/plans/<日期>/` + `archive-manifest.md` + 删除清单。

## 7. 回滚

- 本轮只有 md 增改（本报告 + 指南两处订正）；`git revert <本轮 commit>` 即回滚。

## 8. 后记（2026-12-30）：用户拍板归档 + 删除

- 用户 2026-12-30 经 AskUserQuestion 拍板「归档 + 删除」（未闭环的 4 条 P3 继续由 `project_specs.md:89-94` 追踪）。
- 执行：`docs/计划书/下一步改进指南.md` → `docs/archive/plans/20261230/下一步改进指南.md`（`cmp` 一致；sha256 `16aeec40…`）+ `docs/archive/plans/20261230/archive-manifest.md` + 删除原文件（`docs/计划书/` 目录随之移除）。
- 活引用改指归档路径：`project_specs.md` 两处。历史记录（`workflow_status.md` 历次段、`tasks/`、`evidence/*.json`）保持原样。
- 回滚：`cp docs/archive/plans/20261230/下一步改进指南.md docs/计划书/下一步改进指南.md` 或 `git revert <删除提交>`。
