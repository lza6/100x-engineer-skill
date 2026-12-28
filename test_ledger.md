# test_ledger.md — 测试台账（VIBE UI/UX 文档站任务）

| ID | 名称 | 类型 | 命令 | 结果 | 日期 | 证据 |
|---|---|---|---|---|---|---|
| T-01 | 内容同步 | 构建 | `cd site && npm run sync` | 19 篇文档 × 2 语言 → `src/content/docs`；`docs/img` → `public/img` | 2026-12-28 | 构建日志 |
| T-02 | 站点构建 | 构建 | `cd site && npm run build` | 43 page(s) built，`Complete!` | 2026-12-28 | `evidence/V4-site-build.json` |
| T-03 | 静态断言 | 集成 | `node site/scripts/verify-static.mjs` | 42 路由 / 43 html / 1248 内链 / 0 锚点缺失 / failures=[] / ok=true | 2026-12-28 | `evidence/verify-static.txt` |
| T-04 | Playwright E2E | E2E | `node site/scripts/verify-e2e.mjs` | 32/32 pass（axe 3 页全级别 0 违例、卡片 motion inline style 断言、reduced-motion 降级、移动端无溢出、深色） | 2026-12-28 | `evidence/verify-e2e.txt`、`evidence/screenshots/` |
| T-05 | 本地压测 | 压测 | `node site/scripts/verify-load.mjs` | 多次：3193 QPS / p95 11.31ms；2869 / 13.51；720 / 51.1（机器负载不同）；gate errors==0 && p95≤100ms，ok | 2026-12-28 | `evidence/verify-load.txt` |
| T-06 | 仓库校验 | 单元 | `node bin/100x.mjs validate` / `validate --prose` | validate ok / prose lint ok | 2026-12-28 | 命令输出 |
| T-07 | skill-lint | 静态 | `node scripts/skill-lint.mjs` | ok（6 rules） | 2026-12-28 | 命令输出 |
| T-08 | eslint | 静态 | `npx eslint .` | 0 错误（新增 site/scripts 用 browser globals、忽略 site/dist） | 2026-12-28 | 命令输出 |
| T-09 | workflows 测试 | 单元 | `node --test test/workflows.test.mjs` | 13/13 pass（新增 pages.yml 的 pin/permission 规则） | 2026-12-28 | 命令输出 |
| T-10 | 全量 fast 套件 | 单元 | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 1273 tests / 1220 pass / 0 fail / 53 skip / 1367s（首轮默认并发因机器内存不足 OOM，环境问题） | 2026-12-28 | `/tmp/test-fast2.log` |
| T-11 | CI | CI | push 后 GitHub Actions | pages/scorecard/audit-status/lint/skill-lint/4×test 过；scorecard 曾因 astro 5.18.2 漏洞判 0 → 升 astro 7.5.3 后待复跑 | 2026-12-28 | `evidence/V10-push.json` |
| T-12 | 线上验证 | E2E | `node site/scripts/verify-online.mjs` | 57/57 pass（含 built-with 截图 200） | 2026-12-28 | `evidence/verify-online.txt` |
| T-13 | 依赖审计 | 静态 | `npm audit --omit=dev --registry=https://registry.npmjs.org` | 初 9 vulnerabilities → astro 7.5.3 + overrides 后 **0 vulnerabilities** | 2026-12-28 | `evidence/npm-audit.txt` |
| T-14 | 独立审查 | 审查 | 只读子代理 ×2 轮 | 第 1 轮 Request Changes（7 项）→ 修 `9b556b2` → 第 2 轮 **Approve** | 2026-12-28 | 计划书 §18/§19 |

---

# test_ledger.md — v0.2.1 台账/README 源批次（另会话，2026-12-28）

| ID | 名称 | 类型 | 命令 | 结果 | 日期 | 证据 |
|---|---|---|---|---|---|---|
| L-01 | 快速测试 | 单元 | `npm run test:fast` | 1273 tests / 1220 pass / 0 fail / 53 skip / 346 s | 2026-12-28 | `evidence/P3-003.json` |
| L-02 | 全量测试（含浏览器） | E2E | `npm test` | 1273 / 1265 pass / 0 fail / 8 skip / 494 s | 2026-12-28 | `evidence/P3-003.json` |
| L-03 | 新增 readme-spec 守卫 | 静态 | `node --test test/readme-spec.test.mjs` | 3 pass | 2026-12-28 | `evidence/P2-003.json` |
| L-04 | 新增 verify sh 命令测试 | 单元 | `node --test test/verify.test.mjs` | 14 pass（含新增 1 条） | 2026-12-28 | `evidence/P1-001.json` |
| L-05 | watchdog gate 检查 | 模型检查 | `node verify/watchdog-gate.check.mjs gate` | 84 states / 10 allowed / 74 refused | 2026-12-28 | `evidence/P1-001.json` |
| L-06 | Lint | 静态 | `npm run lint` | exit 0 | 2026-12-28 | `evidence/P3-003.json` |
| L-07 | Prose 门禁 | 静态 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` | 2026-12-28 | `evidence/P3-003.json` |
| L-08 | 台账 | 证据链 | `node bin/100x.mjs verify status` | 110 holds + 4 waived，exit 0 | 2026-12-28 | `evidence/P1-001.json` |
| L-09 | 9 项只读校验 | 静态 | stamp / plugin / vendor / skill-lint / harnesses / message / badges / tidy / social 的 `--check` | 全 exit 0 | 2026-12-28 | `evidence/P3-003.json` |
| L-10 | 规范校验 | 规范 | `node scripts/validate-spec.mjs` | exit 0，14 skills valid | 2026-12-28 | `evidence/P3-003.json` |
| L-11 | README 图表 | 生成物 | `node scripts/readme-diagrams.mjs` + `git diff --exit-code docs/img/diagrams` | 无 diff | 2026-12-28 | `evidence/P3-003.json` |
| L-12 | 生命周期（WSL Linux） | 模型检查 | `node verify/lifecycle.mjs --property …` ×13 | 1884 步 104.9 s，全 green | 2026-12-28 | `evidence/P1-001.json` |

未覆盖：覆盖率（本仓无覆盖率仪表，null）；bakeoff（P3-002，未做，需要 Cursor SDK）。
