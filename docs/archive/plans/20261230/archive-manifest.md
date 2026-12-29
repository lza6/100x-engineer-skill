# archive-manifest：计划文档归档（2026-12-30）

依据：主控代理终极提示词 §10（计划文档闭环审计与清理）；用户 2026-12-30 经 AskUserQuestion 拍板「归档 + 删除」。
前置审计：`reports/plan-doc-audit-2026-12-29.md`（2026-12-29：指南仍含未闭环 P3 项，按规则未删；本 manifest 记录 2026-12-30 的用户决策）。
归档范围外注：`docs/archive/plans/` 为历史快照目录，`100x validate --prose` 的 long-dash / placeholder 规则对它豁免（与 `docs/i18n/` 同）。

## 归档清单

| 原路径 | 归档路径 | 文档类型 | 任务总数 | 已闭环 | 已过时 | 不适用 | 未闭环 / 阻塞 / 待用户 | 是否可删除 |
|---|---|---|---|---|---|---|---|---|
| `docs/计划书/下一步改进指南.md` | `docs/archive/plans/20261230/下一步改进指南.md` | 计划 / 改进指南（v0.2.2 批次 + 发布后跟进，19 章） | 11（§9 原子任务表 P2-101..P2-105 + P3-101..P3-106） | 6（P2-101..P2-105、P3-102 发版） | 0 | 1（P3-106 环境记录） | 4（P3-101 bakeoff 阻塞；P3-103 backlog 未排期；P3-104 站点遗留 未排期；P3-105 账号类 待用户 Q4） | 是（用户 2026-12-30 拍板归档删除） |

补充：§16 验收表 ACC-101..ACC-108 已通过；ACC-109 阻塞、ACC-110 部分（attestation 缺）；处刑 D-01..D-07 已闭环（D-02 部分：live 0.2.2 已、CI/attestation 阻塞）；Q1..Q6 已决。
未闭环 4 项的权威追踪仍在 `project_specs.md:89-94`（任务追踪权威来源），不随本归档消失。

## 删除清单

| 文档路径 | 任务总数 | 已闭环 | 已过时 | 不适用 | 用户决策 | 归档路径 | 是否可删除 |
|---|---|---|---|---|---|---|---|
| `docs/计划书/下一步改进指南.md` | 11 | 6 | 0 | 1 | 4（未闭环/阻塞/待用户） | `docs/archive/plans/20261230/下一步改进指南.md` | 是（用户 2026-12-30 拍板） |

## 校验

- `cmp docs/计划书/下一步改进指南.md docs/archive/plans/20261230/下一步改进指南.md` → 一致（逐字节）。
- sha256：`16aeec4036bec26dcec5bb255048659b6f2bbdeb4b47f4cdbdecd69cafab8aeb`（归档副本）。

## 删除时间

2026-12-30（同一提交：`docs(plans): archive and remove the v0.2.2 guide after the user's decision`）。

## 引用约定

- 活引用改指本归档路径：`project_specs.md`（两处）。
- 历史记录中的旧写法（`workflow_status.md` 历次段、`tasks/`、`evidence/*.json`、`reports/change-report-*.html`）保持原样，指本归档中的 `下一步改进指南.md`。

## 回滚方式

- 从本目录把原文件复制回原路径：`cp docs/archive/plans/20261230/下一步改进指南.md docs/计划书/下一步改进指南.md`，或 `git revert <删除提交 sha>`。
