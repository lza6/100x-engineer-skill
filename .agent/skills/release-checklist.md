# release-checklist.md — 发布检查清单

## 适用场景
- 发 npm 包版本（`release.yml`）或发站点版本（tag + GitHub Pages 自动部署）。
- push 到 `main` 之前和之后的最终验收。

## 前置读取
- `.agent/memory/verified-scope.md`、`known-issues.md`、`tested-scope.md`。
- `docs/contributing.md` 的 release 流程；`.github/workflows/release.yml`、`pages.yml`。

## 发布前
- [ ] `git status`：只包含本次要发的文件；并发会话的文件不带上（共享文件仅按约定）。
- [ ] 全量相关测试：`node bin/100x.mjs validate --prose`、`npx eslint .`、`node --test test/workflows.test.mjs`、`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`。
- [ ] 站点：`cd site && npm run build && node scripts/verify-static.mjs && node scripts/verify-e2e.mjs`（40/40）；有性能/布局大改时 `node scripts/lighthouse.mjs`。
- [ ] `npm audit --omit=dev --registry=https://registry.npmjs.org` = 0；lock 的 `resolved` 全是 registry.npmjs.org。
- [ ] 版本号/文档一致：README、`site/README.md`、计划书、`workflow_status.md`、`test_ledger.md`。
- [ ] 更新日志与版本一致：把 `CHANGELOG.md` 的 `## [Unreleased]` 改名为 `## [<version>] - <日期>` 并在顶部补一个新的空 `## [Unreleased]`，然后跑 `node scripts/release-check.mjs --tag v<version>`（exit 0 才算过）。
- [ ] 发布说明：按 `docs/release-notes-template.md` 写 `docs/releases/v<version>.md`（存在时 `release.yml` 用它作 Release 正文，缺省退回 `--generate-notes`）。
- [ ] 钉住的发布 URL 实测能下：`curl -fsSLO <install 页 URL>` 后 `sha256sum -c` 与页面一致；URL 的 host 是发这个 release 的 repo（fork 发版时别照抄上游 host，v0.2.2 曾因此 404）；`node --test test/install-pin.test.mjs` 9/9。
- [ ] 回滚方案写明（revert 哪个 sha）。

## 发布
- 站点：`git push origin main` → 等 pages workflow success（`gh run list --workflow pages`）→ `cd site && node scripts/verify-online.mjs`（59/59）。
- 站点（Actions 被 GitHub 禁用的替代，2026-12-29 用过）：`gh workflow run pages.yml` 422 → 把 `site/dist`（+ `.nojekyll`）推到 `gh-pages` 分支，`gh api -X PUT repos/<o>/<r>/pages` `{"build_type":"legacy","source":{"branch":"gh-pages","path":"/"}}`，`gh api -X POST .../pages/builds`，验证同上；Actions 恢复后切回 `PUT /pages {"build_type":"workflow"}` + dispatch pages.yml + 删 gh-pages。
- 包：按 `docs/contributing.md` 的 release 流程（打 tag → release.yml 构建 tgz → 校验和钉 `docs/install.md`）。
- tag / release 后记录到 `evidence/` 与 `workflow_status.md`。

## 发布后验证
- [ ] 线上 `verify-online` 59/59（或对应版本断言）。
- [ ] `gh run list`：pages / scorecard / audit-status success；`ci` 若只有 macos runner cancelled 属环境（记 known-issues）。
- [ ] 抽查 1–2 个关键页面（zh/en 首页 + 一个文档页）的 title/h1/canonical。

## 验收标准
- 上述每条都有实际输出；未执行的项标「未做」并写原因。

## 证据要求
- `evidence/V*-*.json`（commands_executed + raw_output_tail）、`verify-online.txt`、`gh run` 输出摘要。

## 回滚方式
- `git revert <sha>` → push → 等 pages → `verify-online` 复验；npm 包回滚 = 发新 patch 版本或 `npm deprecate`（不改旧版本）。

## 常见坑
- 禁 force push；不要 amend 已推送提交。
- macOS 已于 2026-12-29 移出 CI 矩阵（Q3）；fork 上 Actions 可能被 GitHub 禁用（`gh workflow run` 422 → push 不建 run）——先看 `gh run list` 最后一条的时间判断，再决定是否走上面的 gh-pages 替代。
- 站点 tag `site-v1.0.0` 不代表 npm 包版本；两者分开记。
