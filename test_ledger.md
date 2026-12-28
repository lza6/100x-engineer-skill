# test_ledger.md — 测试台账（VIBE UI/UX 文档站任务）

| ID | 名称 | 类型 | 命令 | 结果 | 日期 | 证据 |
|---|---|---|---|---|---|---|
| T-01 | 内容同步 | 构建 | `cd site && npm run sync` | 19 篇文档 × 2 语言 → `src/content/docs`；`docs/img` → `public/img` | 2026-12-28 | 构建日志 |
| T-02 | 站点构建 | 构建 | `cd site && npm run build` | 43 page(s) built，`Complete!` | 2026-12-28 | `evidence/V4-site-build.json` |
| T-03 | 静态断言 | 集成 | `node site/scripts/verify-static.mjs` | 42 路由 / 43 html / 1970 内链 / 0 锚点缺失 / heading 跳级 0 / failures=[] / ok=true | 2026-12-28 | `evidence/verify-static.txt` |
| T-04 | Playwright E2E | E2E | `node site/scripts/verify-e2e.mjs` | 40/40 pass（全 42 路由 axe 0 违例、移动端展开态 axe 0 违例、three 延迟加载断言、CTA/TOC 点击、移动端 details 导航 + 无 3D canvas、reduced-motion、深色） | 2026-12-28 | `evidence/verify-e2e.txt`、`evidence/screenshots/` |
| T-05 | 本地压测 | 压测 | `node site/scripts/verify-load.mjs` | 多次：3193 QPS / p95 11.31ms；2869 / 13.51；720 / 51.1（机器负载不同）；gate errors==0 && p95≤100ms，ok | 2026-12-28 | `evidence/verify-load.txt` |
| T-06 | 仓库校验 | 单元 | `node bin/100x.mjs validate` / `validate --prose` | validate ok / prose lint ok | 2026-12-28 | 命令输出 |
| T-07 | skill-lint | 静态 | `node scripts/skill-lint.mjs` | ok（6 rules） | 2026-12-28 | 命令输出 |
| T-08 | eslint | 静态 | `npx eslint .` | 0 错误（新增 site/scripts 用 browser globals、忽略 site/dist） | 2026-12-28 | 命令输出 |
| T-09 | workflows 测试 | 单元 | `node --test test/workflows.test.mjs` | 13/13 pass（新增 pages.yml 的 pin/permission 规则） | 2026-12-28 | 命令输出 |
| T-10 | 全量 fast 套件 | 单元 | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 1278 tests / 1225 pass / 0 fail / 53 skip / 412 s（首轮默认并发因机器内存不足 OOM，改 `--test-concurrency=2`；D 修复后复跑） | 2026-12-28 | `evidence/P3-003.json` |
| T-11 | CI | CI | push 后 GitHub Actions | pages/scorecard/audit-status/lint/skill-lint/4×test 过；scorecard 曾因 astro 5.18.2 漏洞判 0 → 升 astro 7.5.3 后 76340f3 scorecard success（macos runner 容量为 fork 环境问题） | 2026-12-28 | `evidence/V10-push.json` |
| T-12 | 线上验证 | E2E | `node site/scripts/verify-online.mjs` | 57/57 → v2.1 后 59/59（+design 页面无 `<input>` ×2） | 2026-12-28 | `evidence/verify-online.txt` |
| T-13 | 依赖审计 | 静态 | `npm audit --omit=dev --registry=https://registry.npmjs.org` | 初 9 vulnerabilities → astro 7.5.3 + overrides 后 **0 vulnerabilities**；lock 399 条 resolved 全 registry.npmjs.org | 2026-12-28 | `evidence/npm-audit.txt` |
| T-14 | 独立审查 | 审查 | 只读子代理 ×3 轮 + 处刑审查 | 第 1 轮 Request Changes（7 项）→ 修 `9b556b2` → 第 2 轮 **Approve** → 处刑审查「⚠️ 修了再上」D-01…D-14 → v2.1 修 `51b8a5b` → 第 3 轮 Request Changes（P2 normalizeHeadingLevels 回归）→ 修 `e9e103d` → 复核 **Approve** | 2026-12-28 | 计划书 §18/§19/§20/§21 |
| T-15 | Lighthouse | 性能/无障碍 | `node site/scripts/lighthouse.mjs` | 4 targets：a11y 100 / SEO 100 / best-practices 100 / perf 90–100 / LCP 0.76–1.33s / CLS 0 / TBT 0–202ms | 2026-12-28 | `evidence/lighthouse.json` |
| T-16 | 全路由 axe | 无障碍 | verify-e2e 内置（42 路由 × wcag2a/2aa/21a/21aa + 移动端展开态） | 42/42 0 违例（修复 design 页 14×2 无 label 复选框后）；移动端 details 展开态 0 违例 | 2026-12-28 | `evidence/verify-e2e.txt` |
| T-17 | README 站链接 | 静态 | `node --test test/readme-spec.test.mjs` + 5 个 `--check` + `validate --prose` | 全 exit 0（spec 与 README 同步加「在线站点」行；`docs/i18n/README.en.md` 补英文行，readme-spec + readme-links 10/10） | 2026-12-28 | 命令输出 |
| T-18 | 第 3 轮复审修复 | 集成 | build + verify-static + verify-e2e + verify-online | 修 `e9e103d`：judge-commands zh/en 标题恢复（dist 43 页 0 跳级）、线上 judge-commands `h1,h2,3×7` / install `h1,2×6`、e2e 40/40、online 59/59、eslint 0 err、复核 Approve | 2026-12-28 | `evidence/V17-round3.json` |

---

# test_ledger.md — v0.2.1 台账/README 源批次（另会话，2026-12-28）

| ID | 名称 | 类型 | 命令 | 结果 | 日期 | 证据 |
|---|---|---|---|---|---|---|
| L-01 | 快速测试 | 单元 | `npm run test:fast` | 1278 tests / 1225 pass / 0 fail / 53 skip / 412 s | 2026-12-28 | `evidence/P3-003.json` |
| L-02 | 全量测试（含浏览器） | E2E | `npm test` | 1278 / 1270 pass / 0 fail / 8 skip / 462 s | 2026-12-28 | `evidence/P3-003.json` |
| L-03 | 新增 readme-spec 守卫 | 静态 | `node --test test/readme-spec.test.mjs` | 6 pass（含 D-03 顺序断言） | 2026-12-28 | `evidence/P2-003.json` |
| L-04 | 新增 verify sh 命令测试 | 单元 | `node --test test/verify.test.mjs` | 16 pass（含新增 3 条：sh 写行、shellEnv、超时杀整树） | 2026-12-28 | `evidence/P1-001.json` |
| L-05 | watchdog gate 检查 | 模型检查 | `node verify/watchdog-gate.check.mjs gate` | 84 states / 10 allowed / 74 refused | 2026-12-28 | `evidence/P1-001.json` |
| L-06 | Lint | 静态 | `npm run lint` | exit 0 | 2026-12-28 | `evidence/P3-003.json` |
| L-07 | Prose 门禁 | 静态 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` | 2026-12-28 | `evidence/P3-003.json` |
| L-08 | 台账 | 证据链 | `node bin/100x.mjs verify status` | 110 holds + 4 waived，exit 0 | 2026-12-28 | `evidence/P1-001.json` |
| L-09 | 9 项只读校验 | 静态 | stamp / plugin / vendor / skill-lint / harnesses / message / badges / tidy / social 的 `--check` | 全 exit 0 | 2026-12-28 | `evidence/P3-003.json` |
| L-10 | 规范校验 | 规范 | `node scripts/validate-spec.mjs` | exit 0，14 skills valid | 2026-12-28 | `evidence/P3-003.json` |
| L-11 | README 图表 | 生成物 | `node scripts/readme-diagrams.mjs` + `git diff --exit-code docs/img/diagrams` | 无 diff | 2026-12-28 | `evidence/P3-003.json` |
| L-12 | 生命周期（WSL Linux） | 模型检查 | `node verify/lifecycle.mjs --property …` ×13 | 1884 步 104.9 s，全 green | 2026-12-28 | `evidence/P1-001.json` |

未覆盖：覆盖率（本仓无覆盖率仪表，null）；bakeoff（P3-002，未做，需要 Cursor SDK）。

---

# test_ledger.md — 第四轮执行（v0.2.2 证据强度与 CI 治理，2026-12-28）

| ID | 名称 | 类型 | 命令 | 结果 | 日期 | 证据 |
|---|---|---|---|---|---|---|
| R-01 | engine 2 升级（P2-102） | 模型检查 | `node verify/final-message.check.mjs` | 9223 states / 149780 transitions，全 pass；pinned:set opt-out | 2026-12-28 | `evidence/P2-102.json` |
| R-02 | 13 条 msg-* 行重跑 + sync | 台账 | `node bin/100x.mjs verify run <id>` + `verify sync` ×13 | 13 pass + synced | 2026-12-28 | 同上 |
| R-03 | workflow 门禁（P2-103） | 单测 | `node --test test/workflows.test.mjs` | 14/14（+1 新断言：macos PR 门禁） | 2026-12-28 | `evidence/P2-103.json` |
| R-04 | 404 heading 门禁（P2-104） | 静态 | `cd site && npm run build && node scripts/verify-static.mjs` | 43 页 / 42 路由 / 1970 内链 / ok；负例 h1→h3 fail | 2026-12-28 | `evidence/P2-104.json` |
| R-05 | 手写 red 替换（P2-101） | 台账 | `verify mutate --all --replace-red --max 30 --jobs 2` 加 18 条逐条 | 手写 71 → 20；工具生成 91/111 | 2026-12-28 | `evidence/P2-101.json` |
| R-06 | 全量 fast | 单测 | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 1279 tests / 1226 pass / 0 fail / 53 skip / 748 s | 2026-12-28 | `evidence/P2-105.json` |
| R-07 | lint 与 prose | 静态 | `npx eslint .`；`node bin/100x.mjs validate --prose` | 0 错误 / ok | 2026-12-28 | 同上 |
| R-08 | 9 项只读校验 | 静态 | stamp / plugin / vendor / skill-lint / harnesses / message / badges / tidy / social 各 `--check` | 9/9 exit 0 | 2026-12-28 | 同上 |
| R-09 | 台账门禁 | 台账 | `node bin/100x.mjs verify status` | exit 0；110 holds + 4 waived；手写 note 20/110 | 2026-12-28 | 同上 |
