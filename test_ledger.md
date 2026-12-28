# test_ledger.md — 测试台账（VIBE UI/UX 文档站任务）

| ID | 名称 | 类型 | 命令 | 结果 | 日期 | 证据 |
|---|---|---|---|---|---|---|
| T-01 | 内容同步 | 构建 | `cd site && npm run sync` | 19 篇文档 × 2 语言 → `src/content/docs`；`docs/img` → `public/img` | 2026-12-28 | 构建日志 |
| T-02 | 站点构建 | 构建 | `cd site && npm run build` | 43 page(s) built，`Complete!` | 2026-12-28 | `evidence/V4-site-build.json` |
| T-03 | 静态断言 | 集成 | `node site/scripts/verify-static.mjs` | 42 路由 / 43 html / 1236 内链 / 0 锚点缺失 / failures=[] / ok=true | 2026-12-28 | `evidence/verify-static.txt` |
| T-04 | Playwright E2E | E2E | `node site/scripts/verify-e2e.mjs` | 32/32 pass（含 axe 3 页无 serious/critical、reduced-motion 降级、移动端无溢出、深色） | 2026-12-28 | `evidence/verify-e2e.txt`、`evidence/screenshots/` |
| T-05 | 本地压测 | 压测 | `node site/scripts/verify-load.mjs` | 20 并发 × 5s：15969 请求，0 错误，3193 QPS，p50 5.48ms，p95 11.31ms，p99 14.81ms | 2026-12-28 | `evidence/verify-load.txt` |
| T-06 | 仓库校验 | 单元 | `node bin/100x.mjs validate` / `validate --prose` | validate ok / prose lint ok | 2026-12-28 | 命令输出 |
| T-07 | skill-lint | 静态 | `node scripts/skill-lint.mjs` | ok（6 rules） | 2026-12-28 | 命令输出 |
| T-08 | eslint | 静态 | `npx eslint .` | 0 错误（新增 site/scripts 用 browser globals、忽略 site/dist） | 2026-12-28 | 命令输出 |
| T-09 | workflows 测试 | 单元 | `node --test test/workflows.test.mjs` | 13/13 pass（新增 pages.yml 的 pin/permission 规则） | 2026-12-28 | 命令输出 |
| T-10 | 全量 fast 套件 | 单元 | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 进行中（首轮默认并发因机器内存不足 OOM，环境问题） | 2026-12-28 | `/tmp/test-fast2.log` |
| T-11 | CI | CI | push 后 GitHub Actions | 待 | 2026-12-28 | `evidence/V10-push.json` |
| T-12 | 线上验证 | E2E | 线上 URL 抓取 | 待 | 2026-12-28 | `evidence/V11-online.json` |
