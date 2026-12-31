# project_specs.md

> 任务追踪权威来源。最近更新：2026-12-31（去原作者化 + 「更新」文档；v0.2.3 发布；计划文档审计）。
> 详细依据见 `docs/archive/plans/20261228/下一步改进指南.md`（§0.5 执行结果）、`docs/archive/plans/20261230/下一步改进指南.md`（第四轮，v0.2.2 批次）与 `workflow_status.md`。

## 项目

- 名称：`100x-engineer-skill`（v0.2.3，MIT，Node ≥ 22）
- 仓库：本仓库 `100x-engineer-skill`（上游 `https://github.com/lza6/100x-engineer-skill`；本地检出目录以 `git rev-parse --show-toplevel` 为准）
- 基线：`main` = `origin/main` = `640285e`（2026-12-31，v0.2.3 pin 提交）；此前 v0.2.2 基线为 `49c0cdc`（2026-12-29）
- 数据库：无（`db_structure.md` 不适用）

## 当前目标

- v0.2.1 修补批次：**已完成**（台账清零 + README 源对齐 + 英文归档 + 静态守卫 + 收尾验证）。
- v0.2.2 证据强度与 CI 治理批次：**已完成并发布 v0.2.2**（2026-12-29；P2-101 到 P2-105 + 发布 P0-1 到 P0-5；见 `evidence/P2-*.json`、`evidence/V19-release.json`）。
- v0.3.0 证据批次：bakeoff + benchmark（未做，需 Cursor SDK 机时）。

## 任务清单

| ID | 优先级 | 目标 | 状态 | 依赖 | 验收 |
|---|---|---|---|---|---|
| P1-001a | P1 | `lib/report.mjs` + `verify/final-message.check.mjs` 相关 16 行台账转 holds | 完成 | - | ACC-001 |
| P1-001b | P1 | watchdog/review/trust/config/engine-drift/rounds/closing-line/decisions 相关行转 holds | 完成 | P1-001a | ACC-001 |
| P1-001c | P1 | 安装/生命周期链路 13 行转 holds | 完成 | P1-001b | ACC-001 |
| P1-001d | P1 | 其余 stale 行清零 | 完成 | P1-001c | ACC-001 |
| P1-001e | P1 | `verify retire readme-locales` | 完成 | P1-001d | ACC-002 |
| P1-002 | P1 | spec/claims/CONTRIBUTING 全量对齐中文 README（Q1） | 完成 | P1-001e | ACC-003/004/005 |
| P2-001 | P2 | 英文归档失效引用处理（Q2 持续同步） | 完成 | P1-002 | ACC-006 |
| P2-002 | P2 | 本机安装对齐检出（Q3） | 完成 | - | Doctor 27/27 ok |
| P2-003 | P2 | 新增 `test/readme-spec.test.mjs` 静态守卫 | 完成 | P1-002 | ACC-004 |
| P3-001 | P3 | 清理未跟踪 `graft/`（或加 .gitignore） | 完成（并发会话 .gitignore） | - | ACC-010 |
| P3-002 | P3 | bakeoff + README benchmark 节（v0.3.0） | 阻塞（Cursor SDK 登录未批准） | P3-001 | ACC-014 |
| P3-003 | P3 | 全量回归验收 | 完成 | 全部 | ACC-004..015（除 014） |
| WIN-FIX | P1 | Windows：`verify/mutate` 用 `shellInvocation`；watchdog check 用 `pathToFileURL` | 完成 | - | test/verify.test.mjs 16 pass |

## 执行结果（2026-12-28）

- `node bin/100x.mjs verify status` → **exit 0**，110 holds + 4 waived（88 stale 清零，1 行 retired）。
- 初版：`npm run test:fast` 1273 / 1220 pass / 0 fail / 53 skip；`npm test` 1273 / 1265 pass / 0 fail / 8 skip。D 修复后复跑：`test:fast` 1278 / 1225 pass / 0 fail / 53 skip；`npm test` 1278 / 1270 pass / 0 fail / 8 skip（462 s）。
- `npm run lint` exit 0；`validate --prose` ok；9 项只读校验 exit 0；`validate:spec` 14 skills valid；readme-diagrams 无 diff。

## 处刑审查修复（D-01..D-04）与 UI 深审（2026-12-28，commit 68f20a1）

| 项 | 状态 | 证据 |
|---|---|---|
| D-01 `msg-copies` 句子改正（README.md + docs/i18n/README.en.md + docs/pipeline.md），amend→run→sync | 完成 | `verify/ledger.tsv:18`；`evidence/D-FIX.json` |
| D-02 数字/状态对齐（1278/1270、1278/1225、readme-spec 6、verify 16；指南 20 处未完成标记清零） | 完成 | `evidence/D-FIX.json` |
| D-03 `readme-spec` 游标顺序断言 + 对调负例 | 完成 | `test/readme-spec.test.mjs` |
| D-04 `runRow` 超时杀整树（POSIX 进程组 / Windows taskkill /T /F）+ SIGINT 转发 + 2 s SIGKILL | 完成（Windows MSYS 子 shell 限制） | `evidence/D-FIX.json` |
| UI 深审：线上 e9e103d 7 页 149 个去重可见链接逐个点击 0 失败 + 读图 | 完成 | `evidence/ui-deep-review.{json,md}` |
| 独立复审 Round1 Request Changes → Round2 Approve | 完成 | `evidence/REVIEW.md` |
| P3-002 bakeoff | 阻塞 | Cursor SDK 登录未批准 |

## 现状约定

待执行 / 进行中 / 完成 / 阻塞 / 待确认。只有观察到验收证据才标「完成」。

## 最近一次事实基线（2026-12-28 执行后）

- 通过：全部（见上）。
- 阻塞：P3-002 bakeoff（Cursor SDK 登录未批准）；未做：tag/发行版；部署（不适用）。（2026-12-29：v0.2.2 已发，见下节）

## VIBE 文档站批次（2026-12-28，本会话）

> 详细依据：`docs/archive/plans/20261228/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md`（v2.2，§11–§21）、`docs/archive/plans/20261228/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md`、`.agent/memory/*`。

| 项 | 状态 | 证据 |
|---|---|---|
| 双语 Astro 文档站 `site/`（42 路由 + 404），线上 https://lza6.github.io/100x-engineer-skill/ | 完成 | `evidence/verify-online.txt` 59/59；`evidence/V4-site-build.json` |
| 四类验收：UI 截图 / 真实调用 / 真实 E2E / 独立复审 | 完成 | 计划书 §20/§21；`evidence/V17-round3.json` |
| 门禁：e2e 40/40、static 42 路由 / 1970 内链 / 0 heading 跳级、Lighthouse a11y/SEO 100、load gate ok、npm audit 0 | 完成 | `evidence/verify-*.txt`、`evidence/lighthouse.json`、`evidence/npm-audit.txt` |
| 独立审查：R1 Request Changes → R2 Approve → 处刑审查 D-01…D-14 → R3 Request Changes → 修 `e9e103d` → R3 复核 Approve | 完成 | 计划书 §18–§21 |
| tag `site-v1.0.0` + release；Pages workflow（main-only、action SHA 固定）；部署 `e9e103d` / `5f8b34f` success | 完成 | `evidence/V12-release.json`；`gh run list` |
| 收菜轮：`.agent/rules.md`、`.agent/skills/`×8、`.agent/memory/`×7、`reports/change-report-2026-12-28.html`、`evidence/V18-harvest.json` | 完成 | 本次提交 |
| 未做/限制 | 统计未启用（无账号）；Search Console 未提交；`ci-green` 红（macOS runner 容量，环境）；见 `.agent/memory/known-issues.md` |

## 下一轮改进计划（2026-12-28 第四轮规划，仅文档）

> 指南：`docs/archive/plans/20261230/下一步改进指南.md`（v0.2.2 证据强度与 CI 治理批次，19 章；2026-12-30 归档）。任务记录：`tasks/riper5_20261228_203811.md`；周报：`tasks/weekly.md`。基线 `4929e8d`。

| ID | 优先级 | 目标 | 状态 | 依赖 | 验收 |
|---|---|---|---|---|---|
| P2-101 | P2 | 71 条手写 red 换 `100x verify mutate <id> --replace-red` 工具生成 | 完成（71→20，带边界） | - | ACC-101 |
| P2-102 | P2 | `verify/final-message.check.mjs` 升 engine 2，重跑 13 条 `msg-*` 行 | 完成 | - | ACC-102 |
| P2-103 | P2 | CI：`macos-latest` 移出 PR 门禁（push-to-main 保留） | 完成（本地；CI 观察见 workflow_status） | - | ACC-103 |
| P2-104 | P2 | 404.html 并入 `verify-static` heading 跳级门禁 | 完成 | - | ACC-104 |
| P2-105 | P2 | 收尾全量回归 | 完成 | P2-101 到 P2-104 | ACC-105 到 ACC-108 |
| P3-101 | P3 | bakeoff + benchmark（v0.3.0） | 阻塞（无 CURSOR_API_KEY） | - | ACC-109 |
| P3-102 | P3 | 发版（v0.2.2 / v0.3.0） | 完成（v0.2.2 2026-12-29；v0.2.3 2026-12-31） | - | ACC-110 |
| P3-103 | P3 | 研究 backlog 9 条 | 未排期 | - | - |
| P3-104 | P3 | 站点遗留（BASE 硬编码 / astro check / JS 预算 / LCP / INP / 读屏 / 真机） | 未排期 | - | - |
| P3-105 | P3 | 账号类（Plausible / Search Console） | 待拍板 Q4 | - | - |
| P3-106 | P3 | 环境限制（test:fast 并发 / Windows kill / 无 sh 回退） | 记录 | - | - |

## v0.2.2 发布（2026-12-29）

> 记录见 `workflow_status.md`「v0.2.2 发布执行」段、`evidence/V19-release.json`。拍板：Q1 发 v0.2.2、Q3 删 macOS、Q5 删孤儿、Q6 补跑；Q2 发版后批、Q4 暂缓。

- 提交：`d9b5fe8`（删 macOS 矩阵 + 删孤儿 red）、`4fb2351`（版本 0.2.2 bump）、`56909f0`（pin install 页）；tag `v0.2.2`；release https://github.com/lza6/100x-engineer-skill/releases/tag/v0.2.2 （tgz + SHA256SUMS）。
- SHA-256：`9403f542bbb7ee9e181c5c15bc33e48edb774b9b16a7a6145da7b9d77c198882`（WSL Ubuntu Node 22.23.2 / npm 10.9.8 从 tag 树 `npm pack --ignore-scripts` 构建）。
- 验证：`npm test` 1279 / 1271 pass / 0 fail / 8 skip；site build 43 + static ok + e2e 40/40；verify status exit 0；validate --prose ok；eslint 0；install-pin 8/8；workflows 14/14。
- **阻塞**：GitHub Actions 对 lza6/100x-engineer-skill 被禁用（422 Actions has been disabled；push 不建 run；同账号其他仓库正常）→ v0.2.2 无 attestation；用户拍板绕过 Actions 手工发版。

拍板记录（2026-12-29）：Q1 发 v0.2.2、Q2 发版后批（已批准，阻塞 Cursor 登录）、Q3 删 macOS、Q4 账号类暂缓、Q5 删孤儿 `verify/red/readme-locales.txt`、Q6 补跑 npm test + site e2e（指南 §12.4）。

## v0.2.2 发布后跟进（2026-12-29 晚）

- P2-1：13 条 lifecycle 手写 red 全部换成 WSL 下 `verify mutate --replace-red --edits` 的工具生成 red（13/13 killed 1/1）；`verify/red` 110/110 工具生成；`verify status` exit 0，无 hand note。证据 `evidence/P2-1-lifecycle.json`。
- P2-2：mutation survivor 抽样 triage（最弱 15 个独立测量 / 23 行）→ 全部为属性等价的编辑，无检查缺口，未改检查。证据 `evidence/P2-2-survivors.json`。
- P3-101 bakeoff：仍阻塞于 Cursor 登录（需浏览器批准或 `CURSOR_API_KEY`）。

## v0.2.3 发布（2026-12-31）

> 记录见 `evidence/V21-release-0.2.3.json`、`workflow_status.md`「终极提示词轮」段、`reports/change-report-2026-12-31-release.html`、`reports/plan-doc-audit-2026-12-31.md`。

- 提交：`abf17ad`（去原作者化 + 更新文档，135 文件）、`658fcdb`（审查修复）、`186e946`（报告/记忆/证据）、`536556c`（0.2.2 → 0.2.3 bump，43 文件）、`640285e`（install 页 pin）。
- tag `v0.2.3` @ `640285e`；release https://github.com/lza6/100x-engineer-skill/releases/tag/v0.2.3 （tgz 685631 B + SHA256SUMS）。
- SHA-256：`567309bcb02166c62bab5b97bd7f0bfa9609b6a85ff14469e535b9638b90743c`（WSL Ubuntu Node 22.23.2 / npm 10.9.8，从 536556c 的 `git archive` 干净导出 `npm pack --ignore-scripts`；构建两次同 sha）。
- 无 attestation（Actions 被禁）；gh-pages `c6f68ca` → `c44ba4b`；verify-online 59/59；线上 install 页为 0.2.3 + 新 sha。
- 独立审查（只读子代理，审 `186e946..640285e`）→ Approve。
- 计划文档审计 `reports/plan-doc-audit-2026-12-31.md`：无文档可删（`tasks/*` 仍含未闭环 P3，保留）。
- 回归：全量 fast 首跑 1 fail（`.agent/memory/change-index.md` 写了 legacy 名字，被命名守卫拦下）→ 改写措辞 → 守卫 3/3 → 终态全量重跑通过（见 `.agent/memory/tested-scope.md`）。
