# 周报

## 2026-12-28 周（W52）

### 第一轮（上午）：v0.2.1 台账 / README 源批次（已归档）

见 `docs/archive/plans/20261228/weekly.md`。

### 第四轮（晚间）：主控代理提示词 v2.0 再次投喂，第四轮规划（仅文档）

- **基线**：`4929e8d`（= `origin/main`，工作树干净）。只读复核全绿：`validate --prose`、9 项只读校验、`eslint`、readme 守卫 10 pass、`verify status` exit 0（110 holds + 4 waived）。
- **新发现（verify status 两条 note）**：
  1. 71/110 条 holds 的 red 是手写（111 件 red = 40 工具生成 + 71 手写 + 1 孤儿 `readme-locales.txt`）；`100x verify mutate <id> --replace-red` 可换工具生成。
  2. `verify/final-message.check.mjs` 仍是 engine 1（13 条 `msg-*` 行）；engine 2 在 `skills/100x/assets/property-checker.mjs`。
- **P2**：P2-101 手写 red 换工具生成、P2-102 engine 2、P2-103 CI macos 移出 PR 门禁、P2-104 404 heading 门禁、P2-105 收尾回归。
- **P3**：bakeoff 阻塞（无 CURSOR_API_KEY）、发版待拍板、研究 backlog 9 条、站点遗留、账号类、环境限制。
- **交付**：`docs/计划书/下一步改进指南.md`（19 章）、`tasks/riper5_20261228_203811.md`、`tasks/weekly.md`、`project_specs.md`、`.agent/memory/*`；仅文档，未改代码。
- **下一步**：执行模式 → 指南 §8.3 从 P2-101 开始。

### 第五轮（2026-12-29）：v0.2.2 发布

- 拍板：Q1 发 v0.2.2；Q3 从 CI 矩阵彻底删 macOS；Q5 删孤儿 red；Q6 补跑 npm test + site e2e；Q2 bakeoff 发版后再批；Q4 账号类暂缓。
- 执行：`d9b5fe8` 删 macOS 矩阵 + 删 `verify/red/readme-locales.txt`；`npm test` 1279/1271/0/8（395 s）+ e2e 40/40；`4fb2351` 版本 0.2.2 bump（43 文件）；WSL Ubuntu Node 22 构建 tgz（SHA-256 9403f542…）；`56909f0` pin install 页；tag `v0.2.2` + `gh release create`（tgz + SHA256SUMS）。
- 阻塞：GitHub Actions 对 lza6/100x-engineer-skill 被 GitHub 禁用（dispatch 422；push 不建 run）；用户拍板绕过 Actions 手工发版 → 无 attestation。
- 证据：`evidence/V19-release.json`；`workflow_status.md`「v0.2.2 发布执行」段。

### 第五轮续（2026-12-29 晚）：发布后跟进 P2-1 / P2-2

- 拍板：P2-1 + P2-2 都做；现在批准 → 跑 v0.3.0 bakeoff（凭据未就绪，阻塞）。
- P2-1：13 条 lifecycle 手写 red → WSL `verify mutate <id> --replace-red --edits <json>`（按原手写 red 复刻缺陷），13/13 killed 1/1；red 110/110 工具生成；`verify status` exit 0，hand note 消失。证据 `evidence/P2-1-lifecycle.json`。
- P2-2：mutation survivor 抽样 triage（最弱 15 个独立测量 / 23 行）：全部属性等价，无检查缺口，未改检查。证据 `evidence/P2-2-survivors.json`。
- 阻塞：v0.3.0 bakeoff 需 Cursor 登录（`100x helper login` 需浏览器批准，或 `CURSOR_API_KEY`）。
