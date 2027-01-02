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

## 第四轮（v0.2.2 证据强度与 CI 治理，2026-12-28 晚）

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| engine 2 检查 | `node verify/final-message.check.mjs` | 9223 states / 149780 transitions 全 pass；pinned:set opt-out | `evidence/P2-102.json` |
| 13 条 msg-* 行 | `node bin/100x.mjs verify run <id>` + `verify sync` ×13 | 13 pass + synced | 同上 |
| workflow 门禁 | `node --test test/workflows.test.mjs` | 14/14（+1 条 macos PR 门禁断言） | `evidence/P2-103.json` |
| 404 heading 门禁 | `cd site && npm run build && node scripts/verify-static.mjs` | 43 页 / 42 路由 / 1970 内链 / ok；负例 h1→h3 fail | `evidence/P2-104.json` |
| 手写 red 替换 | `verify mutate --all / 逐条 --replace-red` | 71 → 20（工具生成 91/111） | `evidence/P2-101.json` |
| 全量 fast | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 1279 tests / 1226 pass / 0 fail / 53 skip / 748 s | `evidence/P2-105.json` |
| lint / prose / 9 项只读 / verify status | `npx eslint .`；`validate --prose`；9 个 `--check`；`verify status` | 全 exit 0；110 holds + 4 waived；手写 note 20/110 | 同上 |
| CI push 27b6f04 | run 52331493734 | ubuntu 22/24、windows 22、lint、skill-lint、scorecard、coderabbit success；macos-latest 22 cancelled、24 success → ci-green failure（fork runner 容量） | `workflow_status.md` |

## v0.2.2 发布（2026-12-29）

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| CI 矩阵删 macOS（Q3） | `node --test test/workflows.test.mjs` | 14/14 | `d9b5fe8` |
| 全量 npm test（Q6） | `npm test` | 1279 / 1271 pass / 0 fail / 8 skip（395 s） | 本轮输出 |
| 站点 e2e（Q6） | `cd site && npm run build && node scripts/verify-static.mjs && node scripts/verify-e2e.mjs` | 43 页 / static ok / e2e 40/40 | 本轮输出 |
| 版本 0.2.2 | `npm run stamp`；`npm run plugin` | 14 skills / plugins/100x 15 | `4fb2351` |
| tgz + 校验和 | WSL Ubuntu Node 22.23.2 / npm 10.9.8：`git archive HEAD \| tar -x` → `npm pack --ignore-scripts` → sha256sum | `9403f542bbb7ee9e181c5c15bc33e48edb774b9b16a7a6145da7b9d77c198882` | `evidence/V19-release.json` |
| install 页 pin | `node --test test/install-pin.test.mjs` | 8/8 | `56909f0` |
| tag + release | `git tag v0.2.2` → `gh release create v0.2.2` → `gh release download` 对比 sha256 | assets tgz 690986 B + SHA256SUMS；sha 一致 | https://github.com/lza6/100x-engineer-skill/releases/tag/v0.2.2 |

## 发布后跟进（2026-12-29 晚）

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| P2-1 lifecycle 13 条 red | WSL：`node bin/100x.mjs verify mutate <id> --replace-red --edits <json>` ×13 | 13/13 killed 1 of 1；red 110/110 工具生成 | `evidence/P2-1-lifecycle.json` |
| verify status | `node bin/100x.mjs verify status` | exit 0；110 holds + 4 waived；无 hand note | 本轮输出 |
| mutation 汇总 | 读 `verify/mutation/*.txt` | 111 报告 / 99 独立测量 / killed 1446 of 3223（44.9%，按报告求和；独立测量 1434/2863 = 50.1%） | `evidence/P2-2-survivors.json` |
| P2-2 triage | 最弱 15 个独立测量（23 行）逐条读 survivor | 全部属性等价；无检查缺口；未改检查 | `evidence/P2-2-survivors.json` |

## 2026-12-31 · 去原作者化审计轮

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| README/spec 一致性 | `node --test test/readme-spec.test.mjs test/readme-top.test.mjs test/readme-links.test.mjs test/readme.test.mjs` | 21/21 | 本轮输出 |
| 受影响子集 | `node --test test/workflows.test.mjs test/claude-plugin.test.mjs test/install-pin.test.mjs test/readme-*.test.mjs test/trust-ci-scripts.test.mjs test/trust-audit-status.test.mjs test/package.test.mjs` | 83/83 | 本轮输出 |
| 站点静态 | site build + verify-static | ok | 见 tested-scope 2026-12-31 |
| 站点 E2E | verify-e2e | 40/40 | 同上 |
| 线上 | verify-online | 59/59（gh-pages c6f68ca） | 同上 |
| copy 渠道更新 | probe | 行为与 docs/install.md「更新包副本」一致 | 同上 |

## 2026-12-31 第二轮 · v0.2.3 发版

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| 发布包内容 | reviewer 解包比对（186e946..640285e） | 247 文件与 HEAD 逐字节同；package.json 0.2.3；无 NOTICE.md / docs/upstream.md | 审查输出 |
| release 资产 | gh release view + download + sha256sum | tgz 685631 B + SHA256SUMS；sha 567309bc… 一致 | 本轮输出 |
| 线上 | verify-online | 59/59；线上 install 页 0.2.3（新 sha 3 处） | 本轮输出 |
| reviewer | 只读子代理审 186e946..640285e | Approve（无 Critical/Required） | 审查输出 |

## 2027-01-03 · v0.2.4 发版

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| release 资产 | gh release view + download + sha256sum -c | tgz 635705 B + SHA256SUMS 96 B；asset digest sha256:81d53b28…；OK | 本轮输出 |
| 线上 | verify-online + 抓取线上 install 页 | 59/59；线上 install 页 0.2.4（新 sha 3 处） | 本轮输出 |
| verify status | `node bin/100x.mjs verify status` | exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
