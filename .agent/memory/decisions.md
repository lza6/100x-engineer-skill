# decisions.md — 关键决策与理由（ADR 摘要）

> 最近更新：2026-12-29。

| # | 决策 | 理由 | 备选/代价 |
|---|---|---|---|
| 1 | 站点：Astro 7.5.3 + React 岛（motion、three），不用整站 SPA | Q2 已确认；内容站零 JS 基线 + 局部交互；SEO 静态输出 | 首屏 JS 137.4KB 超 120KB 预算（React DOM） |
| 2 | 部署 GitHub Pages 子路径 `base=/100x-engineer-skill`，`pages.yml` workflow 构建 | Q5 已确认；零服务端；免费 | 不能设响应头 → CSP 用 `<meta>` + `unsafe-inline` |
| 3 | 内容唯一真源 `docs/*.md`(+`.en.md`)，`sync-content.mjs` 构建期改写 | 避免手工双维护；校验 GROUPS 防漏页 | sync 规则改动要重扫全部产物（见 §21 事故） |
| 4 | frontmatter 用 `docSlug` 不用 `slug` | Astro glob loader 把 `slug` 当 entry id，zh/en 同 slug 撞 id 丢 19 页 | — |
| 5 | GFM 任务列表改写为 `☑/☐` | 无 label checkbox 触发 axe `label` 违例 | 不能用 `<input>` 的源码语义 |
| 6 | 「无 `##` 才上提标题」按整篇（去代码块）判定 | 按代码块分段判定会把 `### cursor…pi` 误上提为 `##`（已上线事故） | 加 `verify-static` heading 跳级门禁兜底 |
| 7 | 3D：hero 在 `load`+`requestIdleCallback` 后加载；`innerWidth <= 820` 不建；同时最多 1 个活动场景 | 首屏不做 752KB 下载；移动端不建 WebGL；与 CSS `max-width:820px` 对齐 | Lighthouse LCP 负载时仍会波动 |
| 8 | a11y 门禁：axe 全 42 路由（wcag2a/2aa/21a/21aa）+ `emulateMedia reducedMotion`；移动端 details 展开后再跑一次；heading-order 用静态跳级门禁补 | axe WCAG 标签不含 best-practice；动画中途量对比度会 flake | 无人工读屏 |
| 9 | playwright 固定 `1.65.1`（devDep，本地优先，`~/.100x` 兜底） | 1.66.x 需 chromium-1260（未装）；精确版本与 chromium-1255 匹配 | 升级需同步 `npx playwright install` |
| 10 | 依赖安全：升 astro 7.5.3 + `@astrojs/react` 7.1.11 + overrides `css-what@8.1.0`/`domutils@4.1.2`；lock 用 npmjs 重装 | scorecard Vulnerabilities floor=10（13 OSV） | 破坏性升级：需全量复验（已做） |
| 11 | 独立审查：只读子代理，最多 3 轮，未关闭 P1 不得判过；处刑审查单列 | 用户要求；抓出 2 个真实缺陷类（axe 抽样、heading 分段回归） | — |
| 12 | 统计（Q6）只留 `PUBLIC_PLAUSIBLE_DOMAIN` 开关，不启用 | 无 Plausible 账号；默认 0 第三方脚本 | 需账号后接 |
| 13 | 并发会话共树：不提交对方文件；`workflow_status.md`/`test_ledger.md` 可携带对方已写段落 | 两会话同时改 README/verify；用户要求互不覆盖 | 对方未提交文件可能引用未跟踪证据 |
| 14 | 收菜轮新增 `.agent/`、`reports/change-report-*.html`、`evidence/V18-harvest.json` | 主控提示词阶段 6–7 要求；`package.json files` 白名单不会把 `.agent/` 打进 npm 包 | — |
| 15 | 计划文档：5 份（VIBE 指南/收官报告/下一步改进指南/tasks 日志）归档到 `docs/archive/plans/20261228/` 并删除原位 | 用户 2026-12-28 AskUserQuestion 拍板「归档并删除全部」；§10.4 要求含需用户决策项的文档先经用户决定归档；活引用改 archive 路径，历史证据不改 | 回滚：从 archive 复制回或 git revert |
| 16 | 第四轮规划（2026-12-28，仅文档）：新建 `docs/计划书/下一步改进指南.md`、`tasks/riper5_20261228_203811.md`、`tasks/weekly.md`，回写 `project_specs.md` | 用户 2026-12-28 再次投喂《主控代理提示词 v2.0》；按 §5.1 默认路径新建；上一轮归档的 `docs/archive/plans/20261228/` 保持不动 | 若要并入归档：移入 `docs/archive/plans/<日期>/` 并写 manifest |
| 17 | 2026-12-29 拍板：Q1 发 v0.2.2；Q3 从 CI 矩阵彻底删 macOS；Q5 删孤儿 red；Q6 补跑 npm test + site e2e；Q2 发版后再批；Q4 暂缓 | 用户 AskUserQuestion | Q3 代价：丢 macOS 覆盖换 ci-green 可绿 |
| 18 | 2026-12-29 Actions 被 GitHub 禁用 → 按用户拍板绕过手工发版：WSL Ubuntu Node 22 `npm pack` + `gh release create v0.2.2`（tgz + SHA256SUMS，无 attestation） | dispatch 422「Actions has been disabled for this repository」；用户 AskUserQuestion 选「绕过 Actions 手工发版」 | Actions 恢复后可补 attestation 的 patch 版本 |
| 19 | 2026-12-29 晚 P2-1：13 条 lifecycle 手写 red 用 `verify mutate <id> --replace-red --edits <json>`（WSL）复刻原手写缺陷，13/13 killed 1/1；自动采样对 lifecycle 行无效（2 个采样编辑 0 抓到） | 用户拍板「P2-1 + P2-2 都做」；lifecycle 检查假设 macOS/Linux 路径（lifecycle.mjs:60），Windows 不可跑 | WSL 曾 MCE kernel panic 3 次（硬件），本轮 13 次运行未再发生 |
| 20 | 2026-12-29 晚 P2-2：mutation survivor 只做抽样 triage（最弱 15 个独立测量 / 23 行），结论全部为属性等价编辑，无检查缺口，不改检查 | 111 报告 / 99 独立测量 / 1446 of 3223（44.9%）；低分来自单编辑采样落在属性不涉及的代码 | 未 triage 的 84 个测量留待后续；msg-state 的 work.minutes 固定 120（未试值）记为 next |
| 21 | 2026-12-29 晚：install 页 release host 一律写发布该 release 的 repo（lza6），并加 install-pin host 断言；Actions 被禁时用 gh-pages legacy 分支部署（可逆：PUT build_type=workflow + dispatch pages.yml + 删 gh-pages） | D-01 404；Actions dispatch 422 | gh-pages 是临时快照，Actions 恢复后切回 |
| 22 | 2026-12-29 晚：D-03 复审由只读 reviewer 两轮完成（R1 Request Changes → 457f0e1 → R2 Approve） | 审查门禁「Approve 才能 Done」 | — |
| 23 | 2026-12-30：用户经 AskUserQuestion 拍板 `docs/计划书/下一步改进指南.md`「归档 + 删除」→ 归档到 `docs/archive/plans/20261230/`（manifest + sha256），删除原文件；未闭环 P3 由 project_specs 继续追踪 | 用户拍板；指南 11 项中 6 闭环、1 不适用、4 未闭环（已在 project_specs 有权威行） | 回滚：从 archive 拷回或 git revert |

| 24 | 去原作者化口径：LICENSE 原样保留（MIT 必须）；NOTICE.md、docs/upstream、author.md、checks.md、100x upstream 命令、studio 徽章/横幅/赞助商全部删；徽章 → 3 枚本地 SVG；封面 credit「MIT 开源 · 给编程智能体」 | 用户 2026-12-30：「MIT 协议，已迭代成自己的，原作者信息不要有」 | pstack 的 MIT 文本随 NOTICE 删除（合规权衡记 known-issues） |
| 25 | 更新文档：4 渠道矩阵（clone / pinned / skills.sh / copy）+ 中英可粘贴 prompt；README 不放 curl、npm install -g、releases/download（install-pin 断言），下载/校验指向 install.md#安装固定版本的发布包 | 用户要求「更新命令 + 给 AI 的提示词，详细点」 | 与 install-pin 守卫一致 |
| 26 | 更新包副本流程：必须用新发布包里的 100x 跑 install --copy（`"$(npm prefix -g)/bin/100x" install --copy` / PowerShell `& "$(npm prefix -g)\100x.cmd" install --copy`），doctor 用副本自己的命令 | reviewer Critical 1 + 沙箱实测：旧副本 --copy 静默 unchanged；全局 install → Not finished.；全局 doctor 全 fail | 文档已写清坑 |
| 27 | 去品牌化的连带选择：skills-audit-policy source→lza6、scorecard-policy repo→lza6（trust 因此 FAIL，属诚实状态）；sponsors-status 删除；upstream 命令删除；judge-commands 的 upstream 列表项删除 | reviewer Required 2 + 一致性 | 记 known-issues 恢复路径 |
| 28 | 2026-12-31 再次推 gh-pages（9ed0193 → c6f68ca）更新线上站；verify-online 59/59 | 线上站仍是旧文档（Actions 禁 → 只能手工推） | Actions 恢复后切回 workflow 并删 gh-pages |

| 29 | 2026-12-31 发 v0.2.3 而非 0.3.0：0.3.0 按计划留给 bakeoff（阻塞）；0.2.3 = 文档去原作者化 + 更新文档 + 去 upstream 命令 | 语义化 + 项目路线 | 0.3.0 仍待 bakeoff |
| 30 | 发版拆两个 commit（bump → WSL build → pin），tag 打在 pin 提交 640285e | 沿用 v0.2.2 流程；release-pin 守卫 | — |
| 31 | 计划文档审计：tasks/*（riper5、weekly）仍含未闭环 P3 → 保留不删；无归档动作 | §10.4 规则 | 待 P3 清零再删 |
| 32 | Actions 被禁下人工发版；attestation 缺；gh-pages 手工重建 c44ba4b | 同 v0.2.2 处置 | Actions 恢复后切回 workflow |

| 33 | 六分支收拢顺序 agentic → mattpocock → qmd → karpathy → gbrain → ecc；ledger 冲突取 main、history 时间序 union、CHANGELOG 以 Keep a Changelog 为底并合、main 已删的 bakeoff 不回魂 | 6 份对接文档的先后约定 + 逐分支 merge-tree 预演 | 语义漂移按当前 CLI 现状改（0d23e0e），不回退 main 的删除 |
| 34 | CHANGELOG 合并后补 `## [0.2.3] - 2026-12-31` 段：0.2.3 已发但 CHANGELOG 引入晚，release-check 要求 package.json 版本有日期条目；[Unreleased] 只留 0.2.3 之后的变更（含 remove-cursor-module、skill-writing-guide、本轮六分支） | `scripts/release-check.mjs` 检查 `## [<version>] - <date>` | 下次发版把 [Unreleased] 改名并补新空段 |
| 35 | verify 台账 stale 一律走工具链修（`verify run` → `verify sync --note`），不手改 hash；本轮 11 条 stale 里 5 条是 remove-cursor-module 轮遗留（上一轮 `verify status \| tail` 吞了退出码误报 exit 0） | `lib/verify.mjs rowState` 的 stale 判定 + 实测 | 以后 verify status 重定向到文件取真实退出码 |
