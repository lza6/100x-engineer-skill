# archive-manifest：计划文档归档（2026-12-28）

依据：主控代理终极提示词 §10（计划文档闭环审计与清理）；用户 2026-12-28 经 AskUserQuestion 拍板「归档并删除全部」。
归档范围外注：`docs/archive/plans/` 为历史快照目录，`100x validate --prose` 的 long-dash / placeholder 规则对它豁免（与 `docs/i18n/` 同）。

审计报告：`reports/plan-doc-audit-2026-12-28.md`

## 归档清单

| 原路径 | 归档路径 | 文档类型 | 任务总数 | 已闭环 | 已过时 | 不适用 | 用户决策/阻塞 | 是否可删除 |
|---|---|---|---|---|---|---|---|---|
| `计划书/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` | `docs/archive/plans/20261228/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` | 执行指南 + 阶段记录（v2.2，§11 到 §21） | 25（P1 到 P6 阶段 6 项 + 处刑审查 D-01…D-14 表 14 行 + 第 3 轮 5 行） | 25 | 0 | 0 | 4 项残留限制：Q6 统计未启用（无账号）、Search Console 未提交（需域名验证）、D-13 BASE 硬编码（P3 待办）、D-10 astro check（限制） | 是（用户已决定归档） |
| `计划书/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md` | `docs/archive/plans/20261228/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md` | 验收 / 收官报告（13 节） | 不适用（报告，无任务表） | - | - | - | 报告自述「部分闭环」3 项：统计、Search Console、ci-green（macOS runner 容量，环境） | 是（用户已决定归档） |
| `docs/计划书/下一步改进指南.md` | `docs/archive/plans/20261228/下一步改进指南.md` | 计划 / 改进指南（v0.2.1 台账/README 源批次，18 章） | 12（§9 原子任务表 P1-001a…P3-003） | 11 | 0 | 0 | 1：P3-002 bakeoff（阻塞：`100x helper login` 未批准 / 无 `CURSOR_API_KEY`，v0.3.0 可选） | 是（用户已决定归档） |
| `tasks/riper5_20261228_093730.md` | `docs/archive/plans/20261228/riper5_20261228_093730.md` | 任务记录（首轮仅文档交付的过程日志） | 不适用（过程记录） | - | - | - | - | 是（随批次归档） |
| `tasks/weekly.md` | `docs/archive/plans/20261228/weekly.md` | 周报（W52 过程日志） | 不适用（过程记录） | - | - | - | - | 是（随批次归档） |

补充：指南另有处刑审查 D-01…D-04（§0.6）与 Q1 到 Q4 决策，均已闭环/已执行（计入上表「已闭环」）；VIBE 指南 D-01…D-14 表含「额外 heading-order」一行，计入 14 行内。

## 校验

- 归档副本与原文件逐字节一致（`cmp` 全部通过）；sha256：
  - VIBE 执行指南 `26022b8e2a3185888c37dbefe0eba185ecb5386c3f9b2b2d2579c383bedf6b79`
  - VIBE 收官报告 `71cb7c20f0071dca73d66d298a366d3a4b7f35866bd94985e1c2756332465ca0`
  - 下一步改进指南 `f9877983a009597e2e51ff64842ee9c5cdcde88879b7fa9e7323c72e221e7952`
  - riper5 `81945506359294a6d26c5ed13518b332654d863c1c72f594438b509068a20753`
  - weekly `3101a4e75fac41be203c63c4ce4197df1f5754390024276607791835ac659d3e`

## 删除时间

2026-12-28（提交信息：`docs(plans): archive and remove closed plan documents`）。

## 引用约定

- 活引用（`project_specs.md`、`.agent/memory/change-index.md`、`.agent/skills/add-new-feature.md`、`workflow_status.md`、`reports/change-report-2026-12-28.html`）已改指本归档路径。
- 历史记录中的旧写法（如 `计划书 §18`、`evidence/*.json` 的 `files_changed`）保持原样，均指本归档中的 `VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md`。

## 回滚方式

- 从本目录把原文件复制回原路径（`cp docs/archive/plans/20261228/<名> 计划书/<名>` 等），或 `git revert <删除提交 sha>`。
