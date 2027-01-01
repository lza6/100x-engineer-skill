# add-new-api.md — 新增可调用入口（CLI 命令 / 导出 API / 站点路由）

## 适用场景
- 给 `100x` CLI 加新命令（`lib/commands/*.mjs`，由 `bin/100x.mjs` 路由）。
- 给 `lib/` 加新导出函数供脚本/测试调用。
- 给 `site/` 加新页面路由（如 `/docs/` 或新语言页）。

## 前置读取
- `.agent/memory/verified-scope.md`、`tested-scope.md`、`decisions.md`。
- 同类的既有实现：`lib/commands/` 里相近命令、`site/src/pages/**`、`site/scripts/sync-content.mjs` 的 GROUPS/ALL_SLUGS。
- `docs/cli.md`（命令文档）、`test/workflows.test.mjs`（如动到 workflow）。

## 步骤
1. 读现有同级实现，抄它的结构与错误处理（不要新造模式）。
2. 定契约：命令名/参数/退出码/输出格式，或路由 path/标题/描述/frontmatter。
3. 实现：CLI 命令写在 `lib/commands/<name>.mjs`（name/summary/usage/run），并在 `lib/commands/defs.mjs` 的命令表加一行（name、一行 summary、loader）——`100x help` 与 `--version` 只读这张表，`lib/commands/index.mjs` 是给 validate 与测试的静态全集；漏登记或 summary 不一致会被 `test/startup-modules.test.mjs` 拦下。site 路由要进 `GROUPS` 白名单，否则 sync 会 throw。
4. 测试：`test/*.test.mjs` 加用例（先红后绿）；site 侧由 `verify-static` / `verify-e2e` 的断言覆盖。
5. 文档：`docs/cli.md` / `site/README.md` 同步；改 README 时同步 `docs/readme/readme.spec.json`。
6. 验证：`node bin/100x.mjs validate --prose`、`npx eslint .`、`npm run test:fast`（或最小相关 `node --test test/<x>.test.mjs`）；site 侧 `cd site && npm run build && node scripts/verify-static.mjs`。
7. 证据与台账：写 `evidence/` JSON + `workflow_status.md` / `test_ledger.md` 行。

## 验收标准
- 新入口有 ≥1 条自动化断言覆盖（正常 + 至少 1 个错误路径）。
- 既有测试不回归；`validate --prose`、eslint 0 错。
- 文档与真实行为一致（示例命令能跑通）。

## 证据要求
- 命令输出（exit code + 摘要）；`evidence/*.json`；改动文件清单。

## 回滚方式
- `git revert <sha>` 后 push（禁 force push）；若已发版则按 `incident-rollback.md`。

## 常见坑
- Astro glob loader 把 frontmatter `slug` 当 entry id（zh/en 撞 id 丢页）→ 一律用 `docSlug`。
- `docs/*.md` 不在 GROUPS 会 throw（有意为之，别绕过，去登记）。
- 新 `site/scripts/*.mjs` 若用浏览器全局（location、PerformanceObserver 等）要在 `eslint.config.mjs` 的 browser globals 里加。
- `package.json` 的 `files` 白名单决定 npm 包内容；新顶层目录默认不会被打进包。
