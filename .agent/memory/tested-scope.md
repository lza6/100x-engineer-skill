# tested-scope.md — 已测试范围与未测边界（避免重复劳动）

> 最近更新：2026-12-28 17:30。跑过且通过的不要重跑；改动触及相关路径才重跑。

## 已测（2026-12-28，v2.2）

| 范围 | 命令 | 结果 | 何时需重跑 |
|---|---|---|---|
| 站点构建 + 内容同步 | `cd site && npm run build` | 43 页 | 改 `site/` 或 `docs/*.md` |
| 静态断言 + heading 跳级 | `node scripts/verify-static.mjs` | ok（42/1970/0/0） | 同上 |
| E2E 40 项（含 axe 42 路由、移动端展开态） | `node scripts/verify-e2e.mjs` | 40/40 | 改组件/样式/交互/脚本 |
| 压测 | `node scripts/verify-load.mjs` | gate ok | 改页面资源体积/迁主机 |
| Lighthouse | `node scripts/lighthouse.mjs` | a11y 100 / SEO 100 / bp 100 / perf 90–100 | 大改页面/资源时重跑（v2.2 未重跑） |
| 线上 | `node scripts/verify-online.mjs` | 59/59 | 每次 push 部署后 |
| 依赖审计 | `npm audit --omit=dev --registry=https://registry.npmjs.org` | 0 | 改依赖/lock |
| readme 守卫 | `node --test test/readme-spec.test.mjs test/readme-links.test.mjs` + 5 个 `--check` | 10 pass / exit 0 | 改 README/spec |
| workflow 测试 | `node --test test/workflows.test.mjs` | 13/13 | 改 `.github/workflows/*` |
| prose 校验 | `node bin/100x.mjs validate --prose` | ok | 改文档字样 |
| 全量 fast | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 1276/1223 pass/0 fail/53 skip | 发版前 |

## 未测 / 只做静态确认

- 人工读屏（VoiceOver/NVDA）—— 未做。
- 真实用户路径（搜索进入、社交分享卡片预览）—— 未做。
- INP 实测 —— 未做（TBT 代替）。
- 真实移动设备 —— 只有 390×844 Playwright 模拟。
- `astro check` —— 未接。
- 大规模并发 / 持续压测 —— 只有 20 并发 × 5s 本地。
- 无数据库、无 API 服务端：SQL/迁移/事务/队列/缓存一致性类检查不适用。
