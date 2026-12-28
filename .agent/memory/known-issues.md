# known-issues.md — 已知问题、限制、待办

> 最近更新：2026-12-28。按影响排序；有处理结论的写结论。

## 环境性（非代码缺陷）

- `ci-green` 红：fork 仓库托管 macOS runner 容量不足，`test (macos-latest, 22/24)` 被取消 → `ci-green` 失败。`e9e103d` run 52262739265：ubuntu/windows/lint/skill-lint/coderabbit/scorecard 全 success，只有 macos 取消。
- `npm run test:fast` 默认并发在本机会 OOM → 用 `--test-concurrency=2`（`test_ledger.md` T-10）。

## 站点限制（v2.2 收尾时明确保留）

- Lighthouse LCP 负载时波动（0.76–3.3s，见过一次 perf 80）；INP 未单独测（用 TBT 代替）。
- 首屏 JS 137.4KB gz 超 120KB 预算（React DOM 121.7KB 所致）；`three` 已延后到 load+idle。
- 统计（Q6）：`PUBLIC_PLAUSIBLE_DOMAIN` 开关就绪，未启用（无 Plausible 账号）。
- Search Console 未提交（需域名验证）；repo homepage 已设。
- CSP 是 `<meta>`（Pages 不能设响应头），`script-src 'unsafe-inline'` 是 Astro 内联引导必需；`frame-ancestors` 在 `<meta>` 中不受支持（MDN）→ 点击劫持防护在 Pages 上无解（记录，不为此加脚手架）。
- 无 `astro check`；`BASE` 硬编码 7 处（P3）；axe 仅自动规则，无人工读屏走查。
- 404.html 不在 verify-static 的 routes 循环内（heading 门禁不扫它）。

## 并发会话遗留

- `site/scripts/verify-ui-deep.mjs`、`evidence/ui-deep-*.{json,md,png}`、`evidence/D-FIX.json` 等属并发会话，2026-12-28 17:30 仍未提交；`eslint.config.mjs` 已把 verify-ui-deep 列入 browser globals，等其提交。
- `workflow_status.md` / `test_ledger.md` 为两会话共享；提交时只加自己的段落，不改对方内容。

## 待办（P3 / backlog）

- 研究方向 backlog 见 `optimization-log.md`（Agent 搜实践收菜轮）。
- `P3-002 bakeoff`（v0.3.0，需 Cursor SDK 机时，阻塞）。
