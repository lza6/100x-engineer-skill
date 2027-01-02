# change-index.md — 文件 / 模块变更索引（VIBE 文档站批次）

> 最近更新：2026-12-28。commit 序：`3dd5b63`（站）→ `41131bc` → `9b556b2` → `caceb1f` → `76340f3` → `2009bb8` → `51b8a5b` → `10a4a39` → `e9e103d` → `5f8b34f` → 收菜轮提交。

## site/（新建）

| 路径 | 职责 |
|---|---|
| `site/astro.config.mjs` | site/base、i18n、sitemap（zh-CN/en）、shiki 主题 |
| `site/scripts/sync-content.mjs` | docs → content collection；链接/图片改写；任务列表→☑/☐；heading 规范化；stats；GROUPS 守卫 |
| `site/scripts/verify-static.mjs` | 42 路由断言、canonical/hreflang/OG/JSON-LD、链接+锚点、heading 跳级门禁 |
| `site/scripts/verify-e2e.mjs` | Playwright 40 项：双语、3D 延迟、CTA/TOC、移动端 details、axe 42 路由 + 移动端展开态、截图 11 张 |
| `site/scripts/verify-online.mjs` | 线上 59 项 |
| `site/scripts/verify-load.mjs` | 本地压测 20 并发×5s，p95≤100ms 门禁 |
| `site/scripts/lighthouse.mjs` / `playwright.mjs` | Lighthouse 4 targets；playwright 加载 helper（本地优先 + ~/.100x 兜底） |
| `site/scripts/verify-ui-deep.mjs` | 线上 UI 深审（`68f20a1` 提交）：7 页 149 个去重可见链接逐一点击 + mobile details 开合 |
| `site/src/layouts/BaseLayout.astro` | canonical/hreflang/OG/JSON-LD/CSP meta/ClientRouter/统计开关 |
| `site/src/components/Home.astro`, `FeatureCards.tsx`, `Scene3D.tsx`, `DocPage.astro`, `DocsSidebar.astro`, `DocsIndex.astro`, `Header.astro`, `Footer.astro` | 首页/动效/3D/文档页/侧栏/索引/头尾 |
| `site/src/pages/**`, `site/src/lib/{site,manifest}.ts`, `site/src/styles/global.css` | 路由、manifest 类型、样式 tokens |
| `site/package.json`, `site/package-lock.json`, `site/README.md` | 依赖（astro 7.5.3、playwright 1.65.1 等）、lock 全 npmjs、站点说明 |

## 仓库级

| 路径 | 变更 |
|---|---|
| `.github/workflows/pages.yml` | 新增：SHA 固定 action、最小权限、main-only、concurrency pages、上传前 `verify:static` |
| `test/workflows.test.mjs` | 登记 pages.yml 的触发/权限/守卫断言 |
| `README.md` + `docs/readme/readme.spec.json` | 「## 文档」加在线站点行（spec 与 README 同步） |
| `docs/i18n/README.en.md` | `## Docs` 补英文在线站点行（`e9e103d`） |
| `eslint.config.mjs` | ignores 加 site/dist、site/.astro；browser globals（verify-e2e、verify-ui-deep、PerformanceObserver、location） |
| `tsconfig.json` | 删除（空转） |
| `docs/archive/plans/20261228/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` | v2.2，§11–§21（2026-12-28 归档，原 `计划书/`） |
| `docs/archive/plans/20261228/VIBE_UIUX_docs_site_验收与收官报告_v1.0_2026-12-28.md` | 13 节收官报告（2026-12-28 归档） |
| `docs/archive/plans/20261228/下一步改进指南.md` 等 3 份 | 计划文档归档 + `archive-manifest.md`（v0.2.1 批次） |
| `workflow_status.md` / `test_ledger.md` | VIBE 任务台账（含并发会话续写段落） |
| `evidence/V4…V17-*.json`、`evidence/verify-*.txt`、`evidence/lighthouse.json`、`evidence/npm-audit.txt`、`evidence/screenshots/` | 证据 |
| `.agent/**`、`reports/change-report-2026-12-28.html`、`evidence/V18-harvest.json` | 收菜轮（阶段 6–7）新增 |

## 第四轮规划文档（2026-12-28，仅文档）

| 路径 | 职责 |
|---|---|
| `docs/计划书/下一步改进指南.md` | 第四轮改进指南（v0.2.2 批次，19 章）：事实基线、P2-101 到 P2-104 任务、ACC-101 到 ACC-110 |
| `tasks/riper5_20261228_203811.md` | 第四轮 RIPER-5 任务记录 |
| `tasks/weekly.md` | 周报（W52 第四轮） |
| `project_specs.md` | 追加「下一轮改进计划（2026-12-28 第四轮规划，仅文档）」段 |
| `.agent/memory/{decisions,change-index,known-issues}.md` | 本轮记录 |

## 发布后跟进（2026-12-29 晚，P2-1 / P2-2）

| 路径 | 职责 |
|---|---|
| `verify/red/*.txt`（13 条 lifecycle） | 手写 → 工具生成（`# made by 100x verify mutate` 头，digest；13/13 killed 1/1）；`verify/red` 110/110 工具生成 |
| `verify/mutation/*.txt`（13 份新报告 + 其余更新） | 13 条 lifecycle 的 `--edits` 变异报告（各 1/1） |
| `verify/history.tsv` | +14 行 mutate 记录 |
| `evidence/P2-1-lifecycle.json` | P2-1 证据：13 行表（red header、score、edit find/replace/why）、环境、after 计数 |
| `evidence/P2-2-survivors.json` | P2-2 证据：汇总计数、最弱 15 个独立测量（23 行）逐条 disposition |
| `docs/计划书/下一步改进指南.md` | 追加 §0.7 发布后跟进 |
| `workflow_status.md` | 追加「v0.2.2 发布后跟进」段 |
| `project_specs.md`、`tasks/weekly.md` | 追加发布后跟进记录 |

## 2026-12-29 晚 · 处刑审查修复（终局）

| 路径 | 职责 |
|---|---|
| `docs/install.md`、`docs/install.en.md` | release host → lza6；attestation 句（0.2.2 也是手工构建） |
| `test/install-pin.test.mjs` | `RELEASE_REPO` + URL/--repo/--signer-workflow 断言（9 测试） |
| `evidence/V20-postrelease.json`、`evidence/REVIEW-postrelease.md`、`evidence/ui-deep-review.*` | 验证、复审、线上深审记录 |
| `reports/change-report-2026-12-29.html` | 本轮变更报告 + 测验（8 题） |
| `.agent/skills/release-checklist.md` | install URL 实测、gh-pages 替代、macOS 矩阵已删 |
| `workflow_status.md` | 「处刑审查修复」「D-02 替代部署记录」「终局审计与收口」段 |

## 2026-12-30 · 指南归档

| 路径 | 职责 |
|---|---|
| `docs/archive/plans/20261230/下一步改进指南.md` + `archive-manifest.md` | v0.2.2 指南归档（用户拍板，原 `docs/计划书/下一步改进指南.md` 已删） |

## 2026-12-31 · 去原作者化与更新文档（abf17ad + 658fcdb）

- 文档：README.md / docs/i18n/README.en.md / docs/readme/readme.spec.json（徽章 3 本地 SVG、credit、更新节、去赞助/致谢）；docs/install(.en).md（## 更新/Updating，4 渠道命令 + AI prompt + 更新包副本细节 + ZIP 说明 + 14 skills）；docs/{design,cli,dsh,using,verification,contributing,judge-commands}(.en).md；CONTRIBUTING、SECURITY、CODE_OF_CONDUCT、ACCESSIBILITY(.en).md；skills/*/SKILL.md frontmatter author/repo → lza6；test/standalone/prove-it/SKILL.md；plugins/100x/README(.en).md。
- 删除：NOTICE(.en).md、docs/upstream(.en).md、docs/readme/{author,checks}(.en).md、lib/commands/upstream.mjs、lib/upstream.json、test/upstream.test.mjs、scripts/trust-badges.mjs(+test)、scripts/readme-banners.*(+i18n)、docs/img/banners/、docs/img/badges/trendshift.webp、test/sponsors.test.mjs、scripts/sponsors-status.mjs(+test)。
- 代码/配置：lib/commands/index.mjs（去 upstream）、lib/validate-prose.mjs PROSE_TARGETS、lib/claude-plugin.mjs（去 NOTICE、AUTHOR_NAME=lza6）、scripts/audit-status.mjs / publish-badges.mjs（注释）、.github/workflows/audit-status.yml（去 sponsors 两步/条件）、.github/{CODEOWNERS,ISSUE_TEMPLATE/*,scorecard-policy.json,skills-audit-policy.json}、package.json/plugin.json/6 隐藏 manifest、eslint.config.mjs、scripts/social-card.mjs、site/scripts/sync-content.mjs、site/scripts/verify-e2e.mjs（DOC_COUNT 动态）、site/scripts/verify-online.mjs（40/80）。
- 资产：8 个封面 SVG credit、docs/img/brand/social-preview.png 重绘、evidence/screenshots 8 张 e2e 刷新。
- 测试：readme-top / readme-spec / skill-spec / install-npx / package / apps / security-doc / install-pin / trust-ci-scripts / claude-plugin / social-card，以及命名守卫测试（禁止出现该 legacy 名字的那个）。
- 报告/记忆：reports/change-report-2026-12-31.html、evidence/rebrand-audit-2026-12-31.json、.agent/memory/*。

## 2026-12-31 第二轮 · v0.2.3 发版

- 536556c：0.2.2→0.2.3 bump（package.json / package-lock / 7 manifest / docs/img/badges/release.svg / README+en badge / docs/install(.en) 版本与 URL / 14 skills stamp / plugins 重建）
- 640285e：docs/install(.en) SHA-256 三处替换（567309bc…）
- tag v0.2.3；gh-pages c6f68ca→c44ba4b；reports/plan-doc-audit-2026-12-31.md；reports/change-report-2026-12-31-release.html；evidence/V21-release-0.2.3.json；.agent/memory/*

## 2027-01-03 · v0.2.4 发版

- dc4d03d：0.2.3→0.2.4 bump（package.json / package-lock / 9 manifest / docs/img/badges/release.svg / README+en badge / docs/install(.en) 版本与 URL / CHANGELOG `[0.2.4] - 2027-01-03` + 新 `[Unreleased]` / 15 skills stamp / plugins 重建）
- b1658a5：docs/install(.en) SHA-256 三处替换（81d53b28…）+ docs/releases/v0.2.4.md
- tag v0.2.4；gh-pages d3efcca→dc6eb8b；evidence/V24-release-0.2.4.json；.agent/memory/*
