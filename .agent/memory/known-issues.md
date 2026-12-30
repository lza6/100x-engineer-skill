# known-issues.md — 已知问题、限制、待办

> 最近更新：2026-12-29。按影响排序；有处理结论的写结论。

## 环境性（非代码缺陷）

- `ci-green` 红：fork 仓库托管 macOS runner 容量不足，`test (macos-latest, 22/24)` 被取消 → `ci-green` 失败。`e9e103d` run 52262739265：ubuntu/windows/lint/skill-lint/coderabbit/scorecard 全 success，只有 macos 取消。（2026-12-29 Q3 已把 macOS 移出矩阵；Actions 被禁期间没有 run）
- `npm run test:fast` 默认并发在本机会 OOM → 用 `--test-concurrency=2`（`test_ledger.md` T-10）。

## 站点限制（v2.2 收尾时明确保留）

- Lighthouse LCP 负载时波动（0.76–3.3s，见过一次 perf 80）；INP 未单独测（用 TBT 代替）。
- 首屏 JS 137.4KB gz 超 120KB 预算（React DOM 121.7KB 所致）；`three` 已延后到 load+idle。
- 统计（Q6）：`PUBLIC_PLAUSIBLE_DOMAIN` 开关就绪，未启用（无 Plausible 账号）。
- Search Console 未提交（需域名验证）；repo homepage 已设。
- CSP 是 `<meta>`（Pages 不能设响应头），`script-src 'unsafe-inline'` 是 Astro 内联引导必需；`frame-ancestors` 在 `<meta>` 中不受支持（MDN）→ 点击劫持防护在 Pages 上无解（记录，不为此加脚手架）。
- 无 `astro check`；`BASE` 硬编码 7 处（P3）；axe 仅自动规则，无人工读屏走查。
- 404.html 原来不在 verify-static 的 routes 循环内；2026-12-28 的 P2-104 已把它并入 heading 跳级门禁（`headingJumps`，`site/scripts/verify-static.mjs`）。

## 并发会话遗留

- `site/scripts/verify-ui-deep.mjs`、`evidence/ui-deep-*.{json,md,png}`、`evidence/D-FIX.json` 已随 `68f20a1` 提交（2026-12-28 18:0x）；`evidence/D-FIX.json`、`evidence/ui-deep-review.{json,md}` 在库。
- `workflow_status.md` / `test_ledger.md` 为两会话共享；提交时只加自己的段落，不改对方内容。
- 并发会话的 `verify` 修复轮遗留限制：Windows 上 `runRow` 超时 `taskkill /T` 只覆盖 sh 的直接子进程（node 检查）；MSYS sh 的 `&` 子 shell 父链在 Windows 进程表里断掉，杀不净（已记 D-FIX.json / 指南 §0.6）。

## 待办（P3 / backlog）

- 第四轮（v0.2.2）已执行（2026-12-28 晚）：`verify/final-message.check.mjs` 升 engine 2（13 条 msg-* 行已 sync）、404 heading 门禁、ci macos PR 门禁（本地）、手写 red 71 → 20。剩 20 条手写 red：13 条 lifecycle（Windows 上 baseline 红 / 6 个 600 s 超时）、3 条 no-code（covers 只在 test/ 或 workflow 文件，要 `--edits`）、4 条 killed-0（printed-text-from-outside-has-no-line-break、trust-run-notes、msg-locale、deadline-is-a-time）。见 `evidence/P2-101.json`。（2026-12-29：20 条手写 red 已全部清零，见下方「发布后跟进」；本行为 12-28 状态）
- mutate 暴露的弱检查（survivor 多，本轮未修）：audit-evaluate 1/30、scorecard 2/30、audit-pass 3/30、msg-precondition 1/30 等。后续批次读 `verify/mutation/*.txt`。
- 研究方向 backlog 见 `optimization-log.md`（Agent 搜实践收菜轮）。
- `P3-002 bakeoff`（v0.3.0，需 Cursor SDK 机时，阻塞：`100x helper login` 未批准）。

## GitHub Actions 被禁（2026-12-29）

- lza6/100x-engineer-skill 的 Actions 被 GitHub 禁用：`gh workflow run` 返回 422 "Actions has been disabled for this repository"；push 不再创建 run（最后 run 是 4ba2f71，2026-12-28T17:21:22Z）。`repos/.../actions/permissions` 仍返回 enabled=true、工作流全部 active；PUT permissions / PUT workflow enable 均 204 后 dispatch 仍 422；同账号 CF-Bypass-Research 正常（账号级没禁）。需要仓库 owner 在 GitHub 设置里重新启用（Settings → Actions）。
- 后果：v0.2.2 release 由 WSL Ubuntu Node 22 构建、`gh release create` 手工发布，**无 attestation**；`d9b5fe8`、`4fb2351`、`56909f0` 的 push 没有 CI run（Q3 的矩阵改动只有 workflows.test 单测覆盖）。macOS 已从 CI 矩阵删掉（Q3 拍板）。

## 发布后跟进（2026-12-29 晚）

- 手写 red 清零：20 条手写 red 在 2026-12-29 全部换成工具生成（P2-101 换 7 条 + P2-1 换 13 条 lifecycle，WSL `verify mutate --replace-red --edits`，13/13 killed 1/1）；`verify/red` 110/110 工具生成；`verify status` exit 0，hand note 消失。
- mutation survivor（P2-2）：抽样 triage 最弱 15 个独立测量（23 行）→ 全部属性等价编辑，无检查缺口，未改检查；未 triage 的 84 个测量仍在。next：msg-state 的 work.minutes 固定 120（`lib/report.mjs` workText 90 边界未试）等，见 `evidence/P2-2-survivors.json`。
- v0.3.0 bakeoff：用户已批准但阻塞于 Cursor 登录（`100x helper models` → no valid login；`helper login` 需浏览器批准，20 分钟超时 cancelled）；需用户点浏览器批准或设 `CURSOR_API_KEY`。

## Pages 部署被切到 gh-pages 分支（2026-12-29 20:05，临时）

- Actions 被禁 → `pages.yml` 不能跑；为把 0.2.2 送上线，Pages 源临时改为分支：`build_type: legacy`、`source: gh-pages /`（`gh-pages` = main `49c0cdc` 的 `site/dist` + `.nojekyll`，commit `895e58faf041`）。live install 页已 0.2.2；verify-online 59/59；verify-ui-deep 149/149。
- **Actions 可用后必须切回**：`gh api -X PUT repos/lza6/100x-engineer-skill/pages --input - <<< '{"build_type":"workflow"}'`，再 dispatch `pages.yml`；`gh-pages` 分支可删（`git push origin :gh-pages`）。切回前 pages.yml 的 deploy job 会与 legacy 源冲突。
- 现状风险：Actions 仍禁时，push main 不会自动更新站点（gh-pages 不会自己更新）。

## 2026-12-31 · 去原作者化后状态

- **`npm run trust` 现为 FAIL**：`.github/skills-audit-policy.json` 的 source 与 `.github/scorecard-policy.json` 的 repo 已改指 `lza6/100x-engineer-skill`——skills.sh 还没有 lza6 的审计（扫的是旧 slug），audit-status 报 26 problems（unknown）；scorecard remote 读 lza6 的已发布结果但 CI-Tests -1（Actions 被禁）、SAST 0。恢复路径：Actions 恢复后重跑 scorecard workflow；有人用 `npx skills add lza6/100x-engineer-skill` 后 skills.sh 会收录 lza6（再重扫）。不要为了变绿把 policy 指回旧 slug。
- **Actions 仍被禁**（最后 run 2026-12-28T17:21Z）：CI 无法触发。gh-pages 仍是 legacy 部署（`build_type=legacy`，源 gh-pages 分支，2026-12-31 推到 `c6f68ca`）；Actions 可用后切回 workflow 并删 gh-pages（见上文 2026-12-29 记录的命令）。
- **LICENSE**：`LICENSE` 与 `plugins/100x/LICENSE` 仍是 `Copyright (c) 2026 Dead Internet Studios`（MIT 要求保留；decisions #24）。NOTICE.md（pstack MIT 文本）已随去品牌化删除——如需合规可在 LICENSE 追加 pstack 段。
- 其它有意保留：`test/fixtures/trust/scorecard-remote.json` 含旧 repo 数据（fixture）；`evidence/`、`reports/`、`docs/archive/`、`workflow_status.md`、`test_ledger.md` 的历史记录；`docs/contributing` 仍描述 audit-status 徽章写 badges 分支。

## 2026-12-31 第二轮

- v0.2.3 无 attestation（Actions 仍禁）；若日后 Actions 恢复：release.yml 会重打包并跑 release-pin，npm 版本/字节可能与本机 WSL 构建不同 → 守卫会安全失败，需以工作流产物重新钉 SHA。
- 并发会话清空过 node_modules（root 与 site）→ 已 npm ci 恢复；后续若再消失，重装即可。
- 事件（已修）：.agent/memory/change-index.md 曾因写入旧技能名被 unslop 命名守卫拦下（全量 fast 1 fail），改写措辞后通过。记忆文件里不要写那个 legacy 名字。
