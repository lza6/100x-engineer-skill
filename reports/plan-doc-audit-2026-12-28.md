# 计划文档闭环审计与清理（2026-12-28）

> 依据：主控代理终极提示词 §10。用户 2026-12-28 经 AskUserQuestion 拍板「归档并删除全部」。
> 归档清单与回滚：`docs/archive/plans/20261228/archive-manifest.md`。

## 1. 扫描范围与排除

- 范围：仓库内全部 `*.md`（排除 `node_modules/`、`site/node_modules/`、`site/dist/`、`vendor/`、`graft/`、`.git/`）。
- 命中计划/指南/清单类 5 份（见 §2）；另抽查台账/规则/产品文档，确认为「保留例外」。

| 文档 | 归类 | 处置 |
|---|---|---|
| `docs/计划书/下一步改进指南.md` | 计划 / 改进指南（v0.2.1 批次） | 归档 + 删除 |
| `计划书/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` | 执行指南 + 阶段记录（VIBE 文档站） | 归档 + 删除 |
| `计划书/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md` | 验收 / 收官报告 | 归档 + 删除 |
| `tasks/riper5_20261228_093730.md` | 任务记录（过程日志） | 归档 + 删除 |
| `tasks/weekly.md` | 周报（过程日志） | 归档 + 删除 |
| `project_specs.md` / `workflow_status.md` / `test_ledger.md` / `policy.md` | 长期台账 / 规则 | 保留例外（长期维护） |
| `.agent/rules.md`、`.agent/skills/*.md`、`.agent/memory/*.md` | SOP / 记忆 | 保留例外（SOP） |
| `docs/plans-and-setup.md`（+`.en`） | 100x 产品文档（「plans」指套餐） | 不适用（非计划文档） |
| `skills/100x/references/plans.md` | 100x 技能参考 | 不适用（非计划文档） |
| `reports/change-report-2026-12-28.html` | HTML 变更报告 | 不适用（报告，保留） |

## 2. 任务台账（逐文档）

### 2.1 `docs/计划书/下一步改进指南.md` — 12 项（§9 原子任务表）

| 任务ID | 目标 | 状态 | 证据（文档内/跨文件） |
|---|---|---|---|
| P1-001a | `lib/report.mjs` / `verify/final-message.check.mjs` 相关 16 行转 holds | 已闭环 | §0.5：`verify status` exit 0，110 holds + 4 waived |
| P1-001b | watchdog/review/trust/config 等行转 holds | 已闭环 | 同上 |
| P1-001c | 安装/生命周期链路 13 行转 holds | 已闭环 | 同上（WSL Ubuntu Node 22 跑 13 行） |
| P1-001d | 其余 stale 行清零 | 已闭环 | 同上 |
| P1-001e | `verify retire readme-locales` | 已闭环 | §0.5；`verify status` exit 0 |
| P1-002 | README 源全量对齐中文 README（spec/claims/CONTRIBUTING） | 已闭环 | §0.5：29 块中译；`readme-spec` 6 pass |
| P2-001 | 英文归档失效引用清理 | 已闭环 | §0.5 |
| P2-002 | 本机安装对齐检出（Q3） | 已闭环 | §0.5：`install.sh --force --also claude`，Doctor ok |
| P2-003 | 新增 `test/readme-spec.test.mjs` 守卫 | 已闭环 | §0.5：6 项通过（含顺序断言） |
| P3-001 | 清未跟踪 `graft/`（.gitignore） | 已闭环 | §0.5：确认 |
| P3-002 | v0.3.0 证据面 bakeoff + benchmark | **阻塞 / 需用户决策** | §0.6：`@cursor/sdk` 已装；`100x helper login` 未批准（无 `CURSOR_API_KEY`） |
| P3-003 | 全量回归验收（§16 ACC） | 已闭环 | §0.5：`test:fast` 1278/1225 pass；`npm test` 1278/1270 pass；lint exit 0 等 |

另：处刑审查 D-01…D-04（§0.6）4 项均通过（`evidence/D-FIX.json`）；Q1–Q4 决策均已拍板并执行（§0.3）。抽检复跑：`node bin/100x.mjs verify status` → exit 0（2026-12-28）。
汇总：**已闭环 11 / 阻塞-需用户决策 1（P3-002）/ 未闭环 0 / 伪闭环 0**。

### 2.2 `计划书/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` — 25 项

| 块 | 项数 | 状态 | 证据 |
|---|---|---|---|
| P1–P6 阶段（I/A、视觉、动效、实现、QA、上线） | 6 | 已闭环 | §11–§17、`evidence/V4–V12` |
| 独立审查 R1 修复（7 项） | 7 | 已闭环 | §18、`evidence/V8-review.json` |
| 处刑审查 D-01…D-14（§20 表 14 行，含额外 heading-order） | 14 | 已闭环 | §20、`evidence/V16-v21-closure.json` |
| 第 3 轮复审 1×P2 + 4×P3（§21 表 5 行） | 5 | 已闭环 | §21、`evidence/V17-round3.json`；复核 Approve |
| 收菜轮（`.agent/`、HTML 报告、研究 backlog） | — | 已闭环 | `evidence/V18-harvest.json` |

残余（需用户决策 / 外部条件，非任务未做）：
- Q6 统计未启用（无 Plausible 账号，开关 `PUBLIC_PLAUSIBLE_DOMAIN` 已留）；
- Search Console 未提交（需域名验证）；
- D-13 `BASE` 硬编码 7 处（P3 待办，未改）；
- D-10 无 `astro check`（限制记录）。
汇总：**已闭环 25 / 残余 4 项限制-需用户决策 / 未闭环 0 / 伪闭环 0**。

### 2.3 `计划书/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md` — 报告（无任务表）

- 13 节收官报告；§13 结论：已真实闭环（站点 42 路由上线、四类验收、三轮独立审查、部署/发布、tag/release）；「部分闭环」3 项：统计（无账号）、Search Console（未提交）、`ci-green`（macOS runner 容量，环境）。
- 类型 = 验收报告，不是待办清单；随批归档。

### 2.4 `tasks/riper5_20261228_093730.md`、`tasks/weekly.md`

- 前者是首轮「仅文档交付」任务的过程记录，后者是 W52 周报；不是任务清单，不适用闭环判定；随批归档。

## 3. 闭环判定与用户决策

- 三份计划文档均无「未闭环 / 部分闭环（可修复）/ 伪闭环」任务；残留项均为「需用户决策 / 阻塞（缺凭据、缺账号、缺域名验证）」或 P3 待办。
- 按 §10.4：含「需用户决策」的文档，**用户已决定归档**才可删。
- 2026-12-28 用户经 AskUserQuestion 选择：**「归档并删除全部 (Recommended)」**。

## 4. 归档

- 目录：`docs/archive/plans/20261228/`（5 份原文件 + `archive-manifest.md`）。
- 校验：`cmp` 5/5 逐字节一致；sha256 记在 `archive-manifest.md`。

## 5. 删除清单

| 文档路径 | 任务总数 | 已闭环 | 已过时 | 不适用 | 用户决策 | 归档路径 | 是否可删除 |
|---|---|---|---|---|---|---|---|
| `计划书/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` | 25 | 25 | 0 | 0 | 4 项限制（统计账号/Search Console/BASE/astro check） | `docs/archive/plans/20261228/…` | 是 |
| `计划书/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md` | 报告 | — | — | — | 部分闭环 3 项 | `docs/archive/plans/20261228/…` | 是 |
| `docs/计划书/下一步改进指南.md` | 12 | 11 | 0 | 0 | 1（P3-002 bakeoff） | `docs/archive/plans/20261228/…` | 是 |
| `tasks/riper5_20261228_093730.md` | 日志 | — | — | — | — | `docs/archive/plans/20261228/…` | 是 |
| `tasks/weekly.md` | 日志 | — | — | — | — | `docs/archive/plans/20261228/…` | 是 |

结果：5/5 已归档并删除原文件；空目录 `计划书/`、`tasks/`、`docs/计划书/` 一并移除。

## 6. 引用更新

- 活引用改指 archive：`project_specs.md`（2 处）、`.agent/memory/change-index.md`（2→3 行）、`.agent/skills/add-new-feature.md`、`.agent/skills/project-audit-sop.md`、`.agent/skills/plan-doc-audit.md`、`workflow_status.md`（1 处路径）、`reports/change-report-2026-12-28.html`（页脚）。
- 历史记录不改：`evidence/*.json` 的 `files_changed`、`evidence/D-FIX.json`、`workflow_status.md` 里的「计划书 §xx」写法（语义指向 archive 版，已在 manifest 注明）。
- prose 门禁：归档的 VIBE 两份文档原文含 em dash（原在 `计划书/` 不在 `docs/`，从未过 prose lint）；归档后进 `docs/` 会触发 `validate --prose` 的 long-dash 71 条并使 `test/validate.test.mjs` 的「validate --prose passes the real repository」失败。按 `docs/i18n/` 的先例，`lib/validate.mjs` 把 `docs/archive/` 从 long-dash / placeholder 规则豁免（历史快照不改原文，保 `cmp` 一致与 sha256）。复跑：`node bin/100x.mjs validate --prose` → ok；`node --test test/validate.test.mjs` → 29/29。

## 7. 回滚

- 从 `docs/archive/plans/20261228/` 复制回原路径；或 `git revert <删除提交 sha>`。
