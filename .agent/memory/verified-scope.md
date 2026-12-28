# verified-scope.md — 已验证范围（有命令、有结果）

> 最近更新：2026-12-28 19:20（v2.2 / `e9e103d` 之后；加入 `68f20a1` D 修复轮与 `8b8d039` 归档轮）。未在此列的 = 未验证。

## 站点（site/，Astro 7.5.3，线上 https://lza6.github.io/100x-engineer-skill/）

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| 构建 | `cd site && npm run build` | 43 page(s) built | `evidence/V4-site-build.json` |
| 静态断言 | `node scripts/verify-static.mjs` | 42 路由 / 43 html / 1970 内链 / 0 锚点缺失 / 0 heading 跳级 / ok | `evidence/verify-static.txt` |
| E2E | `node scripts/verify-e2e.mjs` | **40/40**（42 路由 axe 含 wcag + best-practice + 移动端展开态 axe + three 延迟 + CTA/TOC + 移动端导航 + 深色/焦点/404） | `evidence/verify-e2e.txt`、`evidence/V7-verify-e2e.json` |
| Lighthouse | `node scripts/lighthouse.mjs` | 4 targets：a11y 100 / SEO 100 / bp 100 / perf 90–100 / LCP 0.76–1.33s / CLS 0 | `evidence/lighthouse.json`（v2.1 时点，之后未重跑） |
| 本地压测 | `node scripts/verify-load.mjs` | 20 并发×5s，errors 0，p95 11.31–51.1ms，gate ok | `evidence/verify-load.txt` |
| 线上 | `node scripts/verify-online.mjs` | **59/59**（8 页 × 7 断言 + robots/sitemap/og/图片/404/design 任务列表） | `evidence/verify-online.txt`、`V11-online.json` |
| 依赖审计 | `npm audit --omit=dev --registry=https://registry.npmjs.org` | 0 vulnerabilities；lock 399 条全 registry.npmjs.org | `evidence/npm-audit.txt` |

## 仓库门禁

| 项 | 结果 | 证据 |
|---|---|---|
| `node bin/100x.mjs validate --prose` | ok | 命令输出 |
| `node --test test/readme-spec.test.mjs test/readme-links.test.mjs` | 10 pass | 命令输出 |
| `node scripts/readme-message.mjs --check`（等 5 个 `--check`） | exit 0 | `evidence/V16-v21-closure.json` |
| `test/workflows.test.mjs` | 13/13 | 同上 |
| `npx eslint .`（含 verify-ui-deep.mjs） | 0 错误（68f20a1 后 2026-12-28 18:35 复核） | 命令输出 |
| 全量 fast 套件（D 修复后） | 1278 / 1225 pass / 0 fail / 53 skip（412 s） | `test_ledger.md` T-10 |
| 全量 `npm test`（D 修复后） | 1278 / 1270 pass / 0 fail / 8 skip（462 s） | `test_ledger.md` L-02 |
| `node bin/100x.mjs verify status` | exit 0，110 holds + 4 waived | `evidence/D-FIX.json` |
| `node --test test/verify.test.mjs` | 16 pass（超时杀树测试先红后绿） | `evidence/D-FIX.json` |
| `node --test test/readme-spec.test.mjs` | 6 pass（含顺序断言） | `evidence/D-FIX.json` |
| 线上 UI 深审 `site/scripts/verify-ui-deep.mjs`（e9e103d） | 7 页 149 个去重可见链接，0 失败（hash 21 / 站内 108 / 外链 5 去重，按页 20）；mobileNav 开合 ok | `evidence/ui-deep-review.{json,md}` |

## 部署 / 发布

- pages workflow：`e9e103d` success、`10a4a39` success、`51b8a5b` success；线上 59/59。
- tag `site-v1.0.0`（`51e6b388`）；release https://github.com/lza6/100x-engineer-skill/releases/tag/site-v1.0.0
- 第 3 轮修复后线上清零：judge-commands zh/en `h1,h2,3×7`、install `h1,2×6`（0 跳级）。
