# feat/bloodbrowser-gap-batch 对接合并文档

> 分支：`feat/bloodbrowser-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\.worktrees\bloodbrowser-gap-batch`
> 基线：`main` @ `63f47458c6476734c6105aa3216257786d8f696c`（2027-01-01 17:25:08 +0800，`docs(memory): record the feat/pstack-gap-batch merge in the ledgers`）= merge-base
> 分支提交：`a7a9443`（MCP 协议面）→ `ba31889`（CI 门禁 + 文档）→ `6376251`（台账 sync）→ `24371d3`（Critic MINOR：pages e2e 顺序规则）→ `90536d1`（台账再 sync）→ 本提交（对接合并文档）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `bd6ffa2`，父 `b7b63ee` + `198c5d2`）；verify 重跑 `b94ae4b`；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/bloodbrowser-gap-batch` 分支的交接 + 合并说明书。分支按 BloodBrowser 参考对标 Phase A 的结论（`BloodBrowser参考的结果计划指南.md`），落地用户 2027-01-01 拍板的三批：B-P1-1 `100x mcp` 协议面补齐（5 个只读工具的 MCP annotations + 协议版本 2025-11-25）、B-P1-2 Pages 部署前跑 `verify:e2e`、B-P2-1 标签构建先跑 `release-check`。

**照它做完（合并 + 复跑门禁）能得到什么：** MCP 客户端能从 `tools/list` 读到 readOnlyHint 等 4 个注解（可据此自动批准只读工具调用）、新版客户端握手到 2025-11-25；每次 Pages 部署在发布前被 40 项真浏览器检查拦截（坏站不部署）；打 tag 发布时 CHANGELOG 缺该版本的日期条目就构建失败（不再是人工清单里的一步）。对既有行为零破坏：MCP 信封与顺序语义不变、publish/npm 任务不动，新规则都有 `test/workflows.test.mjs` 的植入用例。

### 前后对比

| 维度 | 合并前（基线 63f4745） | 合并后（本分支） |
|---|---|---|
| `100x mcp` 的 `tools/list` | 每工具只有 name / description / inputSchema | 每工具多 `annotations`：`readOnlyHint: true`、`destructiveHint: false`、`idempotentHint: true`、`openWorldHint: false`（5 个工具共用常量，各拿一份拷贝） |
| `initialize` 协议版本 | 支持 2024-11-05 / 2025-03-26 / 2025-06-18；未知版本回 2025-06-18 | 加 **2025-11-25**；未知版本回 2025-11-25（对齐参考仓库 blood-browser `mcp_rpc.blood:114-127` 的 legacy 回显行为） |
| Pages 部署（`pages.yml` build job） | `npm ci` → `build` → `verify:static` → 上传部署 | `npm ci` → `build` → `verify:static` → **`npx playwright install --with-deps chromium`** → **`verify:e2e`（40 项）** → 上传部署；任一失败不部署 |
| 标签发布（`release.yml` build job） | 只校验 tag == package.json version | 再加 **`node scripts/release-check.mjs --tag "$GITHUB_REF_NAME"`**（仅 tag push）：CHANGELOG 要有 `## [<version>] - <日期>` 条目并保留 `## [Unreleased]` 段 |
| 定向测试（`mcp` + `workflows` + `release-check` 三文件） | 34 pass（14 / 15 / 5） | 35 pass：`test/workflows.test.mjs` 15 → 16（pages 两条规则 + release 一条规则 + 1 个新植入用例），mcp 14、release-check 5 不变 |
| verify 台账 | `release-pin` / `release-dispatch` / `mcp-envelope-per-call` 3 行在改后 stale | 3 行 `verify run` + `verify sync`；`verify status` exit 0，0 stale |
| 测试 / 校验 | 基线：定向 34 pass、validate ok、lint clean | 定向 35 pass、validate ok、validate --prose ok、lint clean、site build 49 页、verify-static ok、verify:e2e **40/40**、release-check v0.2.3 ok / v9.9.9 fail、全量 fast 套件见 §5 |

### 优点

- 三批都很小：+56/−11 行（11 文件，文档提交前），无依赖新增、无命令数变化（30 不变）、无技能数变化、无数据格式变化。
- MCP 两项的形态有出处：annotations 四字段名与参考仓库 `tools.blood:99-103` 一致；2025-11-25 的 initialize 回显/回退与参考仓库被官方 SDK（TS 1.32.3 / Python 2.4.1）实测过的行为一致。
- 把两个「已存在但靠人记」的门禁变成自动：站点 `verify:e2e`（原先只有 `site/package.json` 里的手动脚本）、`release-check`（原先只在发布清单手写一步）。
- `workflows.test.mjs` 把新规则钉死：去掉任一新步骤都会让对应测试变红（有植入用例反向证明）。
- 文档同步到位：`docs/contributing(.en).md` 发布步骤、`site/README.md` 部署段、`CHANGELOG.md` Unreleased 三条。

### 缺点

- **Actions 当前被 GitHub 禁用**：新 CI 步骤无法在 Actions 实跑，只有本地等价命令 + workflows.test 静态验证；恢复后需 dispatch 一次实测。
- Pages build job 时长增加（Chromium 下载 + 40 项 e2e，估计 +1–3 分钟；timeout 仍为 15 分钟，未在 Actions 实测）。
- `release-check` 给 tag 构建加了一个「意外失败点」——CHANGELOG 忘了把 `[Unreleased]` 改名成 `[<version>] - <日期>` 就会拒发；这正是它的目的，但发布人要多记一步（文档已写）。
- 2025-11-25 的完整规范变更未在本地逐条核对（按参考仓库实现与官方 SDK 测试结果对照）；2026-07-28 modern 协议（`server/discover`）不支持。
- B-P2-2（MCP 分发元数据 mcpName / server.json / registry）用户拍板暂缓，未做。

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**（收尾轮后）：分支工作完成，本地验收全绿（§5），停在合并门。Phase A 结论 = **零 P0**；本分支 = 用户拍板的 **B-P1-1 + B-P1-2 + B-P2-1**（B-P2-2 暂缓）。P0 为空 → 无「先 P0 再 P1/P2」排序问题，从这扇门到全部完成是一条直线：合并 → 复跑门禁 → 推送 → 清理 → 收尾记录。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C "C:/Users/<name>/Desktop/100x/.worktrees/bloodbrowser-gap-batch" diff 63f47458..HEAD --stat` | 12 files changed（含本文档） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | 先对当时 main 重跑 §7 的 `git merge-tree --write-tree --name-only feat/bloodbrowser-gap-batch main` → `git merge --no-ff feat/bloodbrowser-gap-batch` → 按 §7 解两个台账文件的冲突 | merge commit 生成 |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose`；`node --test test/mcp.test.mjs test/workflows.test.mjs test/release-check.test.mjs`；`npm run lint`；`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`；`node bin/100x.mjs verify status` | 全绿（见 §5 的命令表） |
| 5 | 推送 | 执行者（用户指令后） | `git push origin main` | push 成功（Actions 被禁 → gh-pages 按 known-issues 现状手工，见 §9） |
| 6 | 清理 | 执行者 | `git worktree remove "C:/Users/<name>/Desktop/100x/.worktrees/bloodbrowser-gap-batch"`；`git branch -d feat/bloodbrowser-gap-batch` | worktree / 分支移除 |
| 7 | 收尾记录 | 执行者 | 状态文件 `BloodBrowser参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | 记录更新 |
| 8 | **全部完成** | - | - | 步骤 4–7 完成；无未关闭 BLOCKER/MAJOR |

> **2027-01-02 执行**：步骤 1–7 全部完成——merge `bd6ffa2`、verify 重跑 `b94ae4b`、gh-pages `21b0121` 后 verify-online 59/59、worktree 与分支已清理。落点见 §6 合并记录。

规则：P0/P1 无项被跳过的问题（三批已全做）；任何批次不混入无关重构；未获批准的事不做（版本 bump、发版、部署、npm 上架）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（分支 worktree 在 `Desktop\100x\.worktrees\bloodbrowser-gap-batch`）
- 分支：`feat/bloodbrowser-gap-batch`
- 基线 / merge-base：`63f47458c6476734c6105aa3216257786d8f696c`（2027-01-01 17:25:08 +0800）
- 分支 commit（按顺序）：
  1. `a7a9443` `feat(mcp): read-only tool annotations and the 2025-11-25 protocol version`（`lib/mcp.mjs`、`test/mcp.test.mjs`）
  2. `ba31889` `ci: verify:e2e gates the Pages deploy; release-check gates tag builds`（`.github/workflows/pages.yml`、`.github/workflows/release.yml`、`test/workflows.test.mjs`、`docs/contributing.md`、`docs/contributing.en.md`、`site/README.md`、`CHANGELOG.md`）
  3. `6376251` `verify: sync release-pin, release-dispatch and mcp-envelope-per-call`（`verify/ledger.tsv`、`verify/history.tsv`）
  4. `24371d3` `test(workflows): pin the order of the pages e2e steps`（`test/workflows.test.mjs`，+13 行；Critic MINOR）
  5. `90536d1` `verify: resync release-pin and release-dispatch after the order-rule test edit`（`verify/ledger.tsv`、`verify/history.tsv`）
  6. 本提交 `docs(handoff): the merge document for feat/bloodbrowser-gap-batch`
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-02，merge commit `bd6ffa2`；见 §6 合并记录）

## 2. 背景与验收范围

- Phase A 结论（`BloodBrowser参考的结果计划指南.md`，680 行）：参考仓库 `context-dot-dev/blood-browser` @ `046770f5`（Blood 语言浏览器引擎，3108 文件 / 23 pkg 包）与 100x 几乎正交，**零 P0**；唯一实质重叠面是 `100x mcp`。差距候选 4 个：G1 工具 annotations（缺）、G2 协议版本（只到 2025-06-18）、G3 MCP 分发元数据（缺，条件式）、G4 SDK e2e（可选）；另有共享面两缺口：G7 站点 e2e 未进 CI、G5 release-check 未接 workflow。
- **用户拍板（2027-01-01，AskUserQuestion 三问三答的原文要点）**：
  1. 实施范围 = 「三批：P1×2 + P2-1（推荐）」→ 做 B-P1-1、B-P1-2、B-P2-1；B-P2-2 暂缓。
  2. e2e 挂载 = 「pages.yml build job 加一步」→ 不在 ci.yml 新加 job；在 Pages 部署前的 build job 里跑。
  3. 协议版本 = 「一起做（推荐）」→ annotations 与 2025-11-25 同一批。
- 批次边界（本分支只做这些）：
  - B-P1-1：`lib/mcp.mjs` 的 `toolList()` 加 4 个 annotations；`VERSIONS` 加 `2025-11-25`（未知版本回退跟随）；`test/mcp.test.mjs` 断言；`lib/commands/mcp.mjs` 不动。
  - B-P1-2：`.github/workflows/pages.yml` build job 在 `verify:static` 后加 `npx playwright install --with-deps chromium` + `npm run verify:e2e`；`test/workflows.test.mjs` 钉规则 + 植入用例；`site/README.md` 部署段同步。
  - B-P2-1：`.github/workflows/release.yml` build job 加 tag 限定的 `node scripts/release-check.mjs --tag "$GITHUB_REF_NAME"` 步骤；`test/workflows.test.mjs` 钉规则 + 植入用例；`docs/contributing(.en).md` 发布步骤同步；`CHANGELOG.md` 三条 Unreleased 条目；台账 3 行 run+sync。
  - 明确不做：B-P2-2（mcpName / server.json / links.json / mcp-registry.yml）；`ci.yml` 新 job；HTTP MCP / 限流 / secret；插件 `.mcp.json`；Windows 安装器；版本 bump；npm 上架。
- 验收标准清单：

| # | 标准 | 结果 |
|---|---|---|
| A1 | `tools/list` 每工具带 4 个 annotations（unit + 真进程 E2E 两处断言） | 通过（§5） |
| A2 | initialize 回显 2025-11-25；未知版本回 2025-11-25；老版本回显不变（2025-06-18 仍回 2025-06-18） | 通过 |
| A3 | `pages.yml` build job 含 `playwright install --with-deps chromium` 与 `npm run verify:e2e` 两步，且在 upload 之前 | 通过（workflows.test 规则 + 植入用例） |
| A4 | `release.yml` 的 tag 构建跑 `release-check --tag "$GITHUB_REF_NAME"`，非 tag 不跑 | 通过（规则 + 植入用例） |
| A5 | 本地 `verify:e2e` 40/40、`verify:static` ok、`release-check` v0.2.3 ok / 错 tag fail | 通过（§5） |
| A6 | `validate` / `validate --prose` / `lint` / 全量 fast 套件 / `verify status` 全绿 | 通过（§5） |
| A7 | 文档与行为一致（contributing 中英 / site README / CHANGELOG） | 通过 |
| A8 | 不碰其它会话改动；不 push、不合 main | 通过 |

---

## 3. 改动总览

- `git diff --shortstat 63f47458..HEAD`（本文档提交前，Critic 修复后）：**11 files changed, 73 insertions(+), 11 deletions(-)**。
- 按文件（`git diff --numstat`）：

| 文件 | +/− | 改了什么 |
|---|---|---|
| `.github/workflows/pages.yml` | +2/−0 | build job 在 `verify:static` 之后、`upload-pages-artifact` 之前加两步：`npx playwright install --with-deps chromium`、`npm run verify:e2e` |
| `.github/workflows/release.yml` | +3/−0 | build job 加步骤 `The CHANGELOG names the version being released`（`if: github.event_name == 'push' && github.ref_type == 'tag'`；`run: node scripts/release-check.mjs --tag "$GITHUB_REF_NAME"`），紧跟既有 tag-version 校验步骤 |
| `lib/mcp.mjs` | +12/−2 | `VERSIONS` 加 `'2025-11-25'`（含 2 行注释说明 modern 2026-07-28 不服务）；新增 `READ_ONLY` 常量（4 个 bool）；`toolList()` 每工具返回 `annotations: { ...READ_ONLY }` |
| `test/mcp.test.mjs` | +5/−1 | ① initialize 断言：2025-11-25 回显 2025-11-25；未知版本回退改断言 2025-11-25；② tools/list 循环断言 annotations 4 键；③ 真进程 E2E 断言 tools/list 带 readOnlyHint |
| `test/workflows.test.mjs` | +30/−0 | `problemsOf`：pages.yml 两条新规则（必须有 verify:e2e、必须先装 Chromium）+ 两条顺序断言（Chromium 安装必须在 verify:e2e 之前、verify:e2e 必须在 upload-pages-artifact 之前，Critic MINOR 补）；release.yml 一条新规则（tag 构建必须跑 release-check，pin 名称+if+run 三行）；新增 1 个植入用例测试（去步 / 换位共 5 个植物场景） |
| `docs/contributing.md` | +2/−2 | 发布步骤 1：加「把 `## [Unreleased]` 改名为 `## [<version>] - <日期>` 并在顶部补空 `[Unreleased]`」；步骤 4：加标签构建先跑 release-check 的说明 |
| `docs/contributing.en.md` | +2/−2 | 同上英文 |
| `site/README.md` | +1/−1 | 「部署」段：build job 加 `verify:static` + `verify:e2e`（先 `npx playwright install --with-deps chromium`；任一失败就不上传不部署） |
| `CHANGELOG.md` | +3/−0 | `### 变更` 顶部 3 条（MCP annotations+版本 / Pages 门禁 / release.yml release-check） |
| `verify/ledger.tsv` | +3/−3 | `release-pin`、`release-dispatch`、`mcp-envelope-per-call` 三行 `covers_hash` / `checked_at` / `ran_hash` 更新（run+sync 写入） |
| `verify/history.tsv` | +10/−0 | 5 行 `run` + 5 行 `sync`（首轮 3+3，Critic 修复后 2+2；带 note） |
| `分支对接合并/feat-bloodbrowser-gap-batch对接合并文档.md` | 新增 | 本文档 |

- 新增代码文件：无（`分支对接合并/` 的文档除外）；删除文件：无；依赖变化：无（`package.json` 未动）。

## 4. 行为变更面

- **`100x mcp`（用户可见）**：
  - `tools/list` 的每个工具对象从 `{name, description, inputSchema}` 变为再加 `annotations: {readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false}`。老客户端忽略未知字段；新客户端可按 `readOnlyHint` 自动批准只读调用。
  - `initialize`：请求 `protocolVersion: '2025-11-25'` 回显 `2025-11-25`；请求不在 `VERSIONS` 里的版本（如未来的 2026-07-28 走 initialize）回 `2025-11-25`（原来回 `2025-06-18`）；`2024-11-05` / `2025-03-26` / `2025-06-18` 的回显不变。
  - 信封、顺序、错误码、`--config`、`--project`、`--help` 文案：不变（`lib/commands/mcp.mjs` 未动）。
- **CI（`pages.yml`）**：push 到 main 的 Pages 部署，build job 现在必须过 `verify:e2e`（40 项：双语、3D 延迟、CTA/TOC、移动端导航+axe、全 42 路由 axe、深色）才能上传部署产物；失败则该次部署停在上传前。build job 权限不变（`contents: read`），deploy job 不变。
- **CI（`release.yml`）**：tag push 的发布构建在「tag == package.json version」之后多跑 `release-check`：`CHANGELOG.md` 必须含 `## [<version>] - <日期>` 条目且顶部保留 `## [Unreleased]`；`workflow_dispatch` 手工运行不跑此步（与既有 tag 校验同一 `if`）。
- **配置键 / 数据格式 / CLI 命令数（30）/ 技能数**：无变化。本分支基于 63f47458（13 技能）；main 上已由 security-audit 合并增至 14，本分支不动 skills/。
- **兼容性**：纯增；无迁移。
- **文档**：`docs/contributing(.en).md`、`site/README.md`、`CHANGELOG.md` 已同步（见 §3）。

---

## 5. 验收证据（实际运行过的命令与结果）

环境：Windows 10（Git Bash），Node v24.22.3，worktree `...\Desktop\100x\.worktrees\bloodbrowser-gap-batch`，2027-01-01 17:5x–18:4x +0800。`node_modules` 与 `site/node_modules` 为指向主工作区的 Junction（主工作区的 `site/node_modules` 曾被并发会话清空，已 `npm ci --ignore-scripts` 恢复——不属本分支改动）。

### 5.1 基线（改动前）

```text
$ node --test test/mcp.test.mjs test/workflows.test.mjs test/release-check.test.mjs
ℹ tests 34 / pass 34 / fail 0   (6.5 s)
$ node bin/100x.mjs validate
validate ok
$ npm run lint
eslint .（无输出，exit 0）
$ node bin/100x.mjs verify gaps
No changed code since main.
```

### 5.2 定向测试（改动后）

```text
$ node --test test/mcp.test.mjs test/workflows.test.mjs test/release-check.test.mjs
ℹ tests 35 / pass 35 / fail 0   (5.7 s)
  拆分：test/mcp.test.mjs 14 · test/workflows.test.mjs 16（15 → 16，+1 植入用例）· test/release-check.test.mjs 5
```

### 5.3 仓库门禁

```text
$ node bin/100x.mjs validate           → validate ok
$ node bin/100x.mjs validate --prose   → validate ok. prose lint ok
$ npm run lint                          → exit 0（无输出）
```

### 5.4 release-check 正反例（B-P2-1 的本地替代验证）

```text
$ node scripts/release-check.mjs --tag v0.2.3
release-check ok: 0.2.3 has a CHANGELOG entry and the tag is v0.2.3.   (exit 0)
$ node scripts/release-check.mjs --tag v9.9.9
release-check failed: the tag is v9.9.9 and package.json says 0.2.3. A release tag is v0.2.3.   (exit 1)
```

### 5.5 站点（B-P1-2 的本地等价验证；与 pages.yml build job 同一命令序列）

```text
$ cd site && npm run build        → sync-content 22 docs x 2 langs；49 page(s) built in 23.33s
$ node scripts/verify-static.mjs  → {"failures":[],"ok":true}
$ node scripts/verify-e2e.mjs     → {"total":40,"passed":40,"failed":[]}
$ git checkout -- evidence/screenshots   # e2e 重写 9 张截图，已还原，不提交
```

注：CI 上多一步 `npx playwright install --with-deps chromium`（本地复用已装 chromium-1255，未重跑该下载）。

### 5.6 verify 台账

```text
$ node bin/100x.mjs verify run release-pin            → pass, exit 0
$ node bin/100x.mjs verify run release-dispatch       → pass, exit 0
$ node bin/100x.mjs verify run mcp-envelope-per-call  → pass, exit 0
$ node bin/100x.mjs verify sync <3 ids> --note ...    → synced（写入 ledger.tsv 3 行 + history.tsv 6 行）
$ node bin/100x.mjs verify status                      → exit 0（0 stale）
$ node bin/100x.mjs verify gaps                        → covered lib/mcp.mjs by mcp-envelope-per-call
```

### 5.7 全量 fast 套件

```text
# 第一次（ba31889 树，Critic 修复前）
$ X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
ℹ tests 1187 / pass 1134 / fail 0 / cancelled 0 / skipped 53 / todo 0   (637 s, exit 0)

# 最终树（HEAD = 90536d1，含 Critic 的 pages 顺序规则）
$ X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
ℹ tests 1187 / pass 1134 / fail 0 / cancelled 0 / skipped 53 / todo 0   (658 s ≈ 11.0 min, exit 0)
```

注：两次都在分支基线 63f47458（13 技能、无 security-audit 合并）的 worktree 上跑；53 个 skip 是 fast 通道跳过的真实浏览器测试（`X100_FAST=1` 的正常口径）。合并进当前 main（已含 security-audit 合并，测试数更多）后按 §6 第 4 步在合并后的树上复跑。

### 5.8 未跑 / 未验证项

- **GitHub Actions 实跑**（仓库 Actions 被禁，known-issues 2026-12-29）：`pages.yml` 的新 e2e 步骤与 `release.yml` 的 release-check 步骤只经本地等价命令 + workflows.test 静态验证；恢复后建议 dispatch 一次 pages.yml 与 release.yml 实测。
- `actionlint` 本地未跑（需下载二进制）；workflow YAML 经 `test/workflows.test.mjs` 逐条规则（pin / permissions / 步骤存在性）+ 人工 diff 审阅。
- `npm run validate:spec` 未跑（skills-ref 外部工具；本分支不动 skills/）。
- Actions 上 Chromium 下载 + e2e 的耗时未实测（见 §10）。

### 5.9 独立审查（只读 Critic 子代理）

### 5.9 独立审查（只读 Critic 子代理）

只读 Critic 子代理（独立上下文，禁止改文件、禁止写命令、不跑 site 构建），审 `63f47458..24371d3` 的 diff + 本合并文档草稿，2027-01-01 18:4x 回报：

- **结论：APPROVE** — 无 BLOCKER / MAJOR。
- **MINOR（已修）**：`test/workflows.test.mjs` 的 pages 两条规则只查存在性，不钉顺序（verify:e2e 必须在 Chromium 安装之后、在 upload 之前）。→ 本轮修：`problemsOf` 加两条 `indexOf` 顺序断言 + 植入用例加两个换位场景（换位必须报 `pages.yml: verify:e2e runs before Chromium is installed` / `pages.yml: verify:e2e runs after the artifact upload`）；commit `24371d3`；`verify run` + `verify sync` 两行（`90536d1`）；定向 35 pass 复跑通过。
- **NOTE（不改，各有理由）**：
  - `lib/commands/mcp.mjs` usage 与 `docs/cli(.en).md:40` 未提 annotations / 协议版本——现状无错误陈述，CLI 命令表不承载协议握手细节；在批准范围外。
  - `test/mcp.test.mjs` 未断言 annotations 对象独立性——Critic 用 `node --input-type=module -e` 实测 5 个工具 annotations 互不为同一引用、改动隔离（`{ ...READ_ONLY }`）。
  - release 新规则对 `name → if → run` 三行精确匹配且匹配全文而非 job 块——与该文件既有规则风格一致（有意 pin），无实际风险。
- **Critic 自己跑过并核实**：定向 35 pass（14/16/5）；`validate` ok；`validate --prose` ok；`release-check --tag v0.2.3` ok / `v9.9.9` exit 1；`verify status` exit 0；`npm run lint` exit 0；numstat 11 files +56/−11（修复前）；`rg 2025-06-18` 无产品代码 / 文档写死旧回退值（只剩 `lib/mcp.mjs:15` VERSIONS 与 `test/mcp.test.mjs` 对已支持版本的回显断言）；`toolList()` 5 工具四字段值正确且对象独立；`checkRelease` 正反例；pages.yml 步骤顺序在 upload 前、`npx` 在 `working-directory: site` 下解析到 `site/package.json` 的 playwright 1.65.1、`upload-pages-artifact` 的 `path: site/dist` 正确；release.yml 新步骤 `workflow_dispatch` 时跳过、build job 权限未变；中英 contributing 同改、CHANGELOG 措辞与既有条目一致。
- **Critic 当时未验证（本轮已补）**：全量 fast 套件（§5.7）、site 构建 + e2e（§5.5）、Actions 实跑（被禁，见 §10）。

---

## 6. 合并步骤（等用户指令后由执行者操作；分支作者不自行合并）

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"

# 1. 确认主 checkout 状态（其它会话的未提交 / 未跟踪文件不参与合并）
git status --short

# 2. 重新预演冲突（main 可能又前进；18:41 复测 main d4ff32d8 下只冲突两个台账文件，见 §7）
git merge-tree --write-tree --name-only feat/bloodbrowser-gap-batch main

# 3. 合并（--no-ff 保留分支记录）
git merge --no-ff feat/bloodbrowser-gap-batch
#    → 若只冲突 verify/ledger.tsv 与 verify/history.tsv：按 §7 的两条指引解冲突
#    → git add verify/ledger.tsv verify/history.tsv && git commit（用 merge 默认消息）

# 4. 合并后复跑门禁（全部期望 exit 0）
node bin/100x.mjs validate
node bin/100x.mjs validate --prose
node --test test/mcp.test.mjs test/workflows.test.mjs test/release-check.test.mjs
npm run lint
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
node bin/100x.mjs verify status
# 可选：node scripts/release-check.mjs --tag v0.2.3

# 5. 推送（等用户指令；Actions 被禁 → 站点按 known-issues 现状走 gh-pages 手工）
git push origin main

# 6. 清理 worktree 与分支
git worktree remove "C:/Users/<name>/Desktop/100x/.worktrees/bloodbrowser-gap-batch"
git branch -d feat/bloodbrowser-gap-batch
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `b7b63ee`，比 §7 预演点 `d4ff32d8` 又前进多笔：brand/README 重写、compound-eval-isolation、startup-budget、pack-smoke、codex-security-gap-batch、hatchet-gap-batch、rules-sync）：`git merge-tree --write-tree --name-only feat/bloodbrowser-gap-batch main` → 5 个冲突文件（`CHANGELOG.md`、`docs/contributing.md`、`docs/contributing.en.md`、`verify/history.tsv`、`verify/ledger.tsv`），比 §7 的两台账预判多出三处文档冲突。
- 冲突解决：
  - `CHANGELOG.md`（`### 变更` 节，1 块）：main 1 行（CLI 启动懒加载）在前 + 分支 3 行（mcp annotations、Pages e2e 门禁、release-check）接后。
  - `docs/contributing.md` / `docs/contributing.en.md`（发布步骤 1–2，各 1 块）：步骤 1 取分支版（多出 CHANGELOG 改名 + 顶部补空 `## [Unreleased]` 句），步骤 2 取 main 版（多出 `node scripts/pack-smoke.mjs` 句）；步骤 4 的 release-check 句自动合入。
  - `verify/ledger.tsv`（2 块）：两块全取 main（120 行），分支改的 3 行（`release-pin`、`release-dispatch`、`mcp-envelope-per-call`）在合并树重跑后 sync。
  - `verify/history.tsv`（1 块）：按时间戳归并（main 182 行 + 分支 10 行 = 192 行，零同刻冲突，各侧内部顺序保持）。
- `git merge --no-ff feat/bloodbrowser-gap-batch` → merge commit **`bd6ffa2`**（父 `b7b63ee` + `198c5d2`；11 文件 +430/−8，含本文档）。
- verify 重跑（合并树 4 行 stale）：`mcp-envelope-per-call`、`mcp-install-merge`（`test/mcp.test.mjs`）与 `release-pin`、`release-dispatch`（`test/workflows.test.mjs` 对应 `--test-name-pattern`）全部 pass → 4 行 `verify sync` → commit **`b94ae4b`** → `verify status` exit 0（114 holds + 6 waived，0 stale）。
- 合并后门禁：`node --test test/mcp.test.mjs test/workflows.test.mjs test/release-check.test.mjs test/startup-modules.test.mjs` **46/46**；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`node scripts/build-claude-plugin.mjs --check` ok；site `npm run build` + `node scripts/verify-static.mjs` ok；全量 `npm run test:fast` **1275 tests / 1222 pass / 0 fail / 53 skipped**（153 s）。
- 守卫修正：首轮全量 2 fail 来自本文档 7 处真实用户目录被 `no-personal-paths` 抓到（连带 `test-select --run`）→ 7 处改为 `C:\Users\<name>` 占位；复跑 `test/no-personal-paths.test.mjs test/test-select.test.mjs` 16/16，全量复跑全绿。
- 推送：`git push origin main` → `b7b63ee..b94ae4b`。
- 站点：gh-pages `6c89c10`→**`21b0121`**；`verify-online` **59/59**。
- 清理：worktree `Desktop\100x\.worktrees\bloodbrowser-gap-batch`（junction 先拆）已删；分支 `feat/bloodbrowser-gap-batch` 已删（was `198c5d2`）。
- 未发版（main 仍 0.2.3；CHANGELOG 三条留在 `[Unreleased]`）。

---

## 7. 冲突预判（merge-tree 实测）

**预演时点**：2027-01-01 18:41 +0800 复测（18:1x 首测对 `d07ecbbd` 结果相同），`main` = `d4ff32d86b397e8ff315ed7c4ba98038e44f5198`（18:24，`docs(memory): record the feat/security-audit-mode merge in the ledgers`）。**main 再前进后必须重跑本预演并以它为准。**

```text
$ git merge-tree --write-tree --name-only feat/bloodbrowser-gap-batch main
d0baa9596c44f090f8006da57412ff102ff60e5a
verify/history.tsv
verify/ledger.tsv

Auto-merging docs/contributing.en.md
Auto-merging docs/contributing.md
Auto-merging verify/history.tsv
CONFLICT (content): Merge conflict in verify/history.tsv
Auto-merging verify/ledger.tsv
CONFLICT (content): Merge conflict in verify/ledger.tsv
```

- 冲突文件只有两个台账（双方都追加 / 改行）；`docs/contributing(.en).md`、`site/README.md`、`CHANGELOG.md`、`lib/mcp.mjs`、两个测试文件、两个 workflow 均自动合并成功。
  - 说明：main 对 `docs/contributing(.en).md` 的改动来自 security-audit 合并（validate:spec 行 13→14 skills 等），与本分支「发布版本」段的改动不在同一区域 → 自动合并。
- **逐文件整合指引**：
  - `verify/ledger.tsv`：main 侧改了 6 行（`brief-boundary`、`brief-forged-mark`、`brief-markers`、`finding-detail-own`、`msg-locale`、`triage-id-case`），本分支改了 3 行（`release-pin`、`release-dispatch`、`mcp-envelope-per-call`），两组 id 不重叠。**解冲突 = 保留 main 的 6 行 + 套用本分支的 3 行**（其余行一律用 main 版本）。
  - `verify/history.tsv`：append-only，**两边都保留**（main 的 12 行 + 本分支 6 行；按时间戳顺序追加）。
  - 解完冲突后 `node bin/100x.mjs verify status` 必须 exit 0（0 stale）。
- **在途 `feat/*` 分支预演**（同一时点两两 merge-tree，仅记录）：
  - `feat/bloodwright-engine`（5516b50）：无冲突。
  - `feat/codex-security-gap-batch`（55b40dd）：无冲突。
  - `feat/compound-eval-isolation`（b2328ff）：无冲突。
  - `feat/hatchet-gap-batch`（99b81ae）：无冲突。
  - `feat/rules-sync`（63f4745，与 base 同点）：无冲突。
  - `feat/security-audit-mode`（1835213）：有冲突（docs/design(.en).md、evals/agentic/README.md、lib/commands/index.mjs、test/agentic-benchmark.test.mjs）——该分支**已并入 main**（merge `317ad35`），该行预演被 main 取代，仅记录、无需处理。

---

## 8. 回滚

- **合并前**：主分支零影响；弃用分支即可（`git worktree remove "C:/Users/<name>/Desktop/100x/.worktrees/bloodbrowser-gap-batch"`；`git branch -D feat/bloodbrowser-gap-batch`）。
- **合并后整体回滚**：`git revert -m 1 <merge commit> && git push origin main`。
- **单批回滚**（合并后在 main 上反向拣选）：
  - 回滚 B-P1-1：`git revert a7a9443`，然后 `verify run mcp-envelope-per-call` + `verify sync ...` 让台账回绿。
  - 回滚 B-P1-2 + B-P2-1（同一提交）：`git revert ba31889`，然后 `verify run release-pin` / `release-dispatch` + sync。
  - 台账 sync 提交 `6376251` 若因上述 revert 失效：跑 `node bin/100x.mjs verify status` 按提示 re-run + sync。
- 回滚后复跑 §6 第 4 步门禁。

---

## 9. 上线注意

- **版本号：不 bump**（0.2.3 已发布；本分支不触发发布）。CHANGELOG 三条进 `[Unreleased]`，下次发版按新流程一起改名入 `## [<version>] - <日期>`（届时 release-check 会强制）。
- **站点**：合并 push 到 main 后 `pages.yml` 会重建并部署（现在**先过 verify:static + verify:e2e 才部署**，见 §4）。**Actions 仍被禁**时 push 不会建 run → 按 known-issues 现状走 gh-pages 手工流程（site/dist + .nojekyll 推 gh-pages 分支）；Actions 恢复后切回 workflow 部署并删 gh-pages。
- **npm**：未上架（本次实测 404），本分支不涉及发布；`NPM_PUBLISH` 变量未动。
- 不打 tag、不发布、不做版本 bump。

---

## 10. 已知限制

- **Actions 被禁**：新 CI 步骤（pages e2e、release release-check）未在 Actions 实跑，只有本地等价命令 + workflows.test 静态验证；恢复后建议 dispatch 实测。
- **CI 时长**：pages build job 多出 Chromium 下载（`--with-deps` 含 apt）与 40 项 e2e，估计 +1–3 分钟；`timeout-minutes: 15` 未调（本地 build 23 s + e2e 数十秒；Actions 上未实测）。
- **2025-11-25 规范细节**：未在本地逐条核对；按参考仓库 blood-browser 的实现（`mcp_rpc.blood:114-127`）与官方 SDK 实测结果（2025-11-25 仍走 initialize）对照。若规范在该流程有破坏性变更，回退 `VERSIONS` 一组行即可（单字符串）。
- **2026-07-28 modern 协议**（`server/discover`、per-request version）不支持；只走 modern 协议且不回退 initialize 的客户端不在本分支范围。
- **B-P2-2 未做**（用户拍板三批）：mcpName / server.json / links.json / mcp-registry.yml 暂缓；前置（npm 未上架、Actions 被禁、npx 拉起无 `--project` 的设计问题）记录在状态文件。
- `verify:e2e` 在 CI 会往 checkout 写 `evidence/screenshots/*.png`（与本地同）；CI 不提交它们、只上传 `site/dist`，无影响。
- Critic 发现（见 §5.9）：**APPROVE**，1 个 MINOR（pages e2e 步骤顺序未被规则钉住）已修并复验（`24371d3` + `90536d1`）；无未关闭 MAJOR。

---

## 附录：提交记录

| 提交 | 消息 | 规模 |
|---|---|---|
| `a7a9443` | feat(mcp): read-only tool annotations and the 2025-11-25 protocol version | 2 files, +17/−3 |
| `ba31889` | ci: verify:e2e gates the Pages deploy; release-check gates tag builds | 7 files, +30/−5 |
| `6376251` | verify: sync release-pin, release-dispatch and mcp-envelope-per-call | 2 files, +9/−3 |
| `24371d3` | test(workflows): pin the order of the pages e2e steps | 1 file, +13 |
| `90536d1` | verify: resync release-pin and release-dispatch after the order-rule test edit | 2 files, +6/−2 |
| 本提交 | docs(handoff): the merge document for feat/bloodbrowser-gap-batch | 1 file（新增） |


