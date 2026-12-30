# 变更记录

本文件记录 `100x-engineer-skill` 每次发布的主要变化。版本号遵循语义化版本；每次发布的发布说明见 [Releases](https://github.com/lza6/100x-engineer-skill/releases)。更早的 0.1.x 只有 git 历史与 tag。

## 未发布（Unreleased）

### 本轮（ecc-audit 分支）

- 文档与台账里残留的本机用户路径改为占位表述：`project_specs.md`、`tasks/riper5_20261228_203811.md`、`docs/archive/plans/20261228/` 两篇。
- `verify/red/msg-copies.txt` 与 `verify/red/svg-window-edge.txt` 由 `100x verify mutate <id> --replace-red --edits` 重新生成，失败跑里的临时路径不再含本机用户名。
- 新增 `test/no-personal-paths.test.mjs`：受跟踪文本里出现 `C:\Users\<name>`、`C:/Users/<name>` 或 `/Users/<name>` 形式的真实用户目录时报红；`you`、`me`、`owner` 等占位名放行。
- 新增本文件 `CHANGELOG.md`。

### v0.2.2 发布之后

- 验证：另 7 条手写失败证据（3 条 no-code、4 条 killed-0）与 13 条 lifecycle 失败证据换成工具生成，`verify/red` 110/110 由工具生成；mutation survivor 做最弱 15 项抽样 triage（P2-1、P2-2）。
- 修复：install 页钉住的下载地址改回发布仓库（`lza6/100x-engineer-skill`），并加 `RELEASE_REPO` 断言；订正证据计数与陈旧说明。
- 站点：GitHub Actions 被禁用期间，经 `gh-pages` 分支（legacy build）把 0.2.2 站点送上线。
- 文档：发布后复审 Round 2 Approve；计划文档闭环审计；归档并删除 v0.2.2 改进指南。

## 0.2.2 — 2026-12-29

自 0.2.0 以来：

- 文档与展示面：README 与文档全面汉化；新增 Astro 双语文档站（42 路由，tag `site-v1.0.0`）：https://lza6.github.io/100x-engineer-skill/
- 验证台账：51 条手写失败证据换成 `100x verify mutate --replace-red` 生成（手写 71 → 20）；`verify/final-message.check.mjs` 升 engine 2；404 页并入 heading 跳级门禁。
- CLI：新增 DeepSeek Harness（dsh）插件打包；`finish` 增加 must-not-break 阶段门。
- CI：`test` 矩阵移除 macOS（ubuntu 22/24 + windows 22）。
- 发布：发布包由 tag 干净导出在 WSL Ubuntu + Node 22 下 `npm pack --ignore-scripts` 构建；GitHub Actions 对该仓库已被 GitHub 禁用，故本次 release 无 attestation；SHA-256 与 `docs/install.md` 的 pin 一致（`9403f542bbb7ee9e181c5c15bc33e48edb774b9b16a7a6145da7b9d77c198882`）。

## 0.2.0 — 2026-12-23

- Lean 运行默认；修复与功能带可粘贴回执（proof / receipt）。
- 新增 `100x-cook` 模式：一句话到成品。
- README 改版；安装页钉 0.2.0。
