# verification-matrix.md — 验证矩阵与验收标准

## 适用场景
- 任何改动收尾、发版前、被审查打回后的复验。
- 需要回答「真的能用吗」而不是「看起来写完了」。

## 前置读取
- `.agent/memory/tested-scope.md`（已测过且未受影响的不要重跑）。
- `workflow_status.md` 的验收标准表；`evidence/` 最新一份。
- 本文件下方矩阵。

## 验证矩阵（100x-engineer-skill）

| # | 层 | 命令 | 通过线 | 何时跑 |
|---|---|---|---|---|
| 1 | 构建 | `cd site && npm run build` | 43 页，Complete | 改 site/ 或 docs/*.md |
| 2 | 静态自身 | `node scripts/verify-static.mjs` | 42 路由 / 1970 内链 / 0 锚点缺失 / 0 heading 跳级 / ok | 同上 |
| 3 | E2E | `node scripts/verify-e2e.mjs` | 40/40（含 axe 42 路由 + 移动端展开态 axe + three 延迟 + CTA/TOC + 深色/焦点） | 改组件/样式/交互 |
| 4 | 线上 | `node scripts/verify-online.mjs` | 59/59 | 每次部署后 |
| 5 | 压测 | `node scripts/verify-load.mjs` | errors 0 且 p95 ≤ 100ms（20 并发×5s） | 改资源/主机 |
| 6 | Lighthouse | `node scripts/lighthouse.mjs` | a11y ≥95 且 SEO ≥95（实测 100/100） | 大改页面/资源 |
| 7 | 依赖 | `npm audit --omit=dev --registry=https://registry.npmjs.org` | 0 vulnerabilities | 改依赖 |
| 8 | 仓库门禁 | `validate` / `validate --prose` / `skill-lint` / `eslint .` | 全 exit 0 | 任意提交 |
| 9 | 单元/集成 | `node --test test/<related>.test.mjs`；全量 `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 0 fail | 改 lib/test |
| 10 | workflow 规则 | `node --test test/workflows.test.mjs` | 13/13 | 改 .github/workflows |
| 11 | readme 守卫 | `node --test test/readme-spec.test.mjs test/readme-links.test.mjs` + 5 个 `scripts/readme-*.mjs --check` | 全 pass/exit 0 | 改 README/spec |
| 12 | 线上 CI | `gh run list` | pages/scorecard/audit-status success；ubuntu/windows/lint/skill-lint 绿（macos cancelled 为环境） | 每次 push |

## 验收标准
- 与实际改动相关的层必须**实际跑**并有输出；不相关层在报告里标「未跑」+ 原因。
- 修复类改动：断言必须先红后绿（或已有断言覆盖）。
- 外部受限项（无账号的统计、Search Console、macOS runner）写明「做到哪一步 / 缺什么 / 如何降级」。

## 证据要求
- 每行给「命令 + 退出码 + 输出摘要」；JSON 落 `evidence/`，原始输出落 `evidence/verify-*.txt`。

## 回滚方式
- 见 `incident-rollback.md`。

## 常见坑
- 只说「看起来对」不算证据；截图要看（被 padding 简写坑过）。
- `p95` 门禁要看 exit code（曾被批「打印了但没进门禁」）。
- 本机忙时压测数字会掉（720 QPS/51ms），记录条件别删。
