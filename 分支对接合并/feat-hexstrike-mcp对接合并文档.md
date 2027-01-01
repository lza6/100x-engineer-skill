# feat/hexstrike-mcp 对接合并文档

> 分支：`feat/hexstrike-mcp`
> Worktree：`C:\Users\<name>\Desktop\100x\.worktrees\hexstrike-mcp`
> 基线：`main` @ `b98ec31222340326d753a93af348bbb88497017d`（2026-12-31，`docs(handoff): record the gh-pages rebuild in the feat/instructor-gap-batch merge document`）= merge-base
> 分支提交：`d82f291`（实现）→ `7c42e58`（Critic 修复轮 + 台账 + 对接文档）→ `d1aba46` → `11b6507`（对接文档数字/预演行）→ `09f3a65`（survivor 补测 + 官方 SDK e2e 证据 + red 重生成）→ 本提交（对接文档重写：前后对比、§0.5 完整计划、收尾轮）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-01，merge commit `f61f82a`）；origin/main 已推，gh-pages `f363c58`，worktree 与分支已清理

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/hexstrike-mcp` 分支的交接 + 合并说明书。分支新增 `100x mcp` 命令：一个零依赖的 stdio MCP 服务器，把 100x 的五个只读答案（status、doctor、validate、verify_status、verify_gaps）交给任何 MCP 客户端；每个工具调用在项目目录里跑对应的 `100x` 命令并返回统一信封。设计融合自参考仓库 `Didixbtt/hexstrike-ai` 的 MCP 双层桥（stdio 薄壳 → 后端）、一致信封与能力自检；丢弃了它的 HTTP 端口、无认证 0.0.0.0、缓存与 151 工具的工具面。

**照它做完（合并 + 复跑门禁）能得到什么：** 任何 MCP 客户端（Claude Desktop 等）第一次有了 100x 入口——五个只读工具加 `--config` 粘贴即用配置；`100x` 与 `100x-cook` 技能各多一条 MCP 注记，装了 MCP 工具的应用里工具与同名命令等价、`/100x-cook` 的运行自动复用；对既有行为零改动（CLI 29→30、技能各 +1 行、无新依赖、无端口）。

### 前后对比

| 维度 | 合并前（main @ `3263b19`） | 合并后（本分支） |
|---|---|---|
| MCP 客户端入口 | 无；100x 只能经 SKILL.md + `100x` CLI 使用 | `100x mcp`：stdio MCP 服务器，5 个只读工具 + `--config` |
| 技能对 MCP 的认知 | 无注记 | `100x`（Always 节）与 `100x-cook`（step 2）各一条：工具与同名命令等价、缺了就用命令 |
| CLI 命令数 | 29 | 30（`mcp`，Setup and health 组） |
| 依赖 / 端口 / 缓存 | 无依赖、无端口、无缓存 | 不变：零依赖、不监听端口、不缓存（每次现跑命令） |
| verify 台账 | 113 行 | +1 行 `mcp-envelope-per-call` +1 行 waiver `waived-lib-commands-index-mjs`（合并时以 main 当前数为准） |
| 测试 | 94 个 `*.test.mjs` | +`test/mcp.test.mjs` 14 例（含真进程 E2E；另有官方 MCP SDK 客户端实测证据 `evidence/mcp-sdk-e2e.{json,txt}`） |
| 文档 / 产物 | — | `docs/cli(.en).md` 命令表、`docs/design(.en).md` 命令串、`CHANGELOG.md` Unreleased、`plugins/100x/` 重建 |

### 优点

- 零依赖、零端口、零缓存：手写 JSON-RPC 2.0（newline-delimited）约 150 行，不引任何包；不监听端口，stdio 进程由 MCP 客户端拉起；每次调用现跑命令，没有陈旧答案。
- 与 CLI 单一事实源：每个工具就是 `[命令, --json]` 一行（`lib/mcp.mjs` 的 `TOOLS` 表），答案就是命令本来的输出包一层信封（`{ok, exitCode, result|output, stderr}`）；命令改了工具自动跟着改，不会漂移。
- 小工具面：5 个只读工具（参考仓库 151 个工具撞过 MCP 客户端的工具上限，commit 55b9191）。
- 失败语义清晰：检查不通过（exit 1 带内容）是正常答案 `ok:false`，不设 `isError`；只有命令起不来或超时才是 `isError:true`。
- 真 E2E：`test/mcp.test.mjs` 用 `spawnSync` 驱动真进程——`100x init` 出来的沙箱项目、真握手、真 tools/call；另有官方 `@modelcontextprotocol/sdk@1.32.3` 客户端（临时目录安装，不进仓库依赖）真实连接成功。

### 缺点

- 工具面只读：不能通过 MCP 跑 `100x finish`、`100x proof` 等写操作（有意为之：MCP 客户端里的模型不了解 100x 的运行纪律，先只给读）。
- 未在 Claude Desktop 桌面端实测（环境没有该客户端）；用官方 MCP SDK 客户端（1.32.3）替代验证握手、listTools 与 callTool。
- `validate` 工具校验的是 100x 安装仓库自身（`REPO_ROOT`），不是 --project 指向的项目；这是 `100x validate` 命令本来的语义，工具如实转达。

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**（2027-01-01 收尾轮后）：分支工作全部完成，本地验收全绿（§5），停在合并门。Phase A 结论 = **无 P0/P1/P2 批次**（hexstrike-ai 无可迁移差距）；本分支 = **B-P3-1**（P3→实施：用户拍板「完整实现」MCP 方向）。**P0 为空，所以没有「先 P0 再 P1/P2」的排序问题**——从这扇门到「全部完成」是一条直线：合并 → 复跑门禁 → 推送 → 清理 → 收尾记录。 **2027-01-01 用户明示「合并」→ 本计划已全部执行完毕（merge `f61f82a`，记录见 §6）。**

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C "C:/Users/<name>/Desktop/100x/.worktrees/hexstrike-mcp" diff b98ec31..HEAD --stat` | 20 files / +837 行（§3 实测） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/hexstrike-mcp main`（当前 main `8f80c35` 起会列出 `CHANGELOG.md` → 按 §7 整合：两条条目都保留）→ `git merge --no-ff feat/hexstrike-mcp` → 解冲突 → commit | merge commit 生成 |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose`；`node --test test/mcp.test.mjs test/help.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs test/no-personal-paths.test.mjs`；`npm run lint`；`npm run test:fast`（或 `npm test` 全量）；`node bin/100x.mjs verify status` | 全绿；见 §6 第 4 步完整命令 |
| 5 | 推送 | 执行者（用户指令后） | `git push origin main` | push 成功（Actions 被禁 → gh-pages 按现状手工，见 §9） |
| 6 | 清理 | 执行者 | `git worktree remove ../.worktrees/hexstrike-mcp`；`git branch -d feat/hexstrike-mcp` | worktree / 分支移除 |
| 7 | 收尾记录 | 执行者 | 状态文件 `HexStrike参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | 状态文件更新 |
| 8 | **全部完成** | - | - | 步骤 4–7 完成；无未关闭 BLOCKER/MAJOR |

规则：P0/P1/P2 无项 → 无跳过问题；任何批次不混入无关重构；未获批准的事不做（版本 bump、发版、部署）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 同名副本）
- 分支：`feat/hexstrike-mcp`（worktree `Desktop/100x/.worktrees/hexstrike-mcp`）
- 基线 / merge-base：`b98ec31`（= 分支创建时的 main HEAD）
- 分支 commit：`d82f291 feat(mcp): add 100x mcp, a stdio MCP server for the read-only 100x answers` → `7c42e58 fix(mcp): close the Critic findings; add the ledger row and the merge document` → `d1aba46 docs: fix the merge document stats and commit list` → `11b6507 docs: refresh the merge-tree preview line in the merge document` → `09f3a65 test(mcp): close the survivor edges and add the official SDK client e2e evidence` → 本提交（docs: rewrite the merge document summary and add the full plan）
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-01，merge commit `f61f82a`；origin/main 已推）

## 2. 背景与验收范围

- Phase A 结论（`HexStrike参考的结果计划指南.md`）：hexstrike-ai 对 100x 无 P0/P1/P2 批次；唯一遗留是 MCP 扩展方向（记为 P3-A 只读调研）。用户被问「下一步怎么走」时改判：**完整实现它**——把 MCP 方向做实、与 hexstrike 的设计「撮合、看差异、融合清楚」、并让 `/100x-cook` 能自动应用复用、真实 E2E 测试。
- 批准范围（本分支全部改动）：
  1. 新命令 `100x mcp [--project <dir>] [--config]`（`lib/commands/mcp.mjs` + `lib/mcp.mjs`）。
  2. 五工具只读面：`status` / `doctor` / `validate` / `verify_status` / `verify_gaps`，各对应一条真实 `100x` 命令。
  3. `--config` 打印 paste-ready `mcpServers` 块。
  4. 技能注记：`skills/100x/SKILL.md`（Always 一节）+ `skills/100x-cook/SKILL.md`（step 2 子项）；`plugins/100x/` 由 `scripts/build-claude-plugin.mjs` 重建。
  5. 文档：`docs/cli.md`、`docs/cli.en.md` 命令表各加一行；`docs/design.md`、`docs/design.en.md` 的命令串加 `mcp`；`CHANGELOG.md` Unreleased 新增一条。
  6. 测试：`test/mcp.test.mjs`（9 例，含真进程 E2E）。
- 验收标准：见 `HexStrike参考的结果计划指南.md` 的 Validation Matrix 与本文 §5。

## 3. 改动总览

`git diff --shortstat b98ec31..d82f291`：**13 files changed, 348 insertions(+), 4 deletions(-)**（实现提交）
Critic 修复轮 + 台账 + 对接文档（`7c42e58`）：**8 files changed, 373 insertions(+), 9 deletions(-)**（含 `verify/red/mcp-envelope-per-call.txt` 与 `verify/mutation/mcp-envelope-per-call.txt` 两个台账产物）。
收尾轮（`09f3a65` + 本提交，2027-01-01 第二轮）：`09f3a65` = **7 files changed, 179 insertions(+), 104 deletions(-)**（14 例测试、SDK e2e 证据 2 文件、台账 4 文件）；本提交 = 对接文档重写（前后对比 + §0.5 完整计划 + 收尾轮记录）。分支合计 `b98ec31..4fb9554` 实测：**20 files changed, 837 insertions(+), 4 deletions(-)**（其后仅本文档的数字微调提交）。

| 类别 | 文件 | 变化 |
|---|---|---|
| 新命令 | `lib/mcp.mjs`（新，~170 行） | JSON-RPC 核心、TOOLS 表、信封、spawn CLI、`serveMcp`、`mcpConfig` |
| 新命令 | `lib/commands/mcp.mjs`（新，~30 行） | 命令定义（usage、`--project`/`--config`） |
| 命令注册 | `lib/commands/index.mjs` | import + `commands` 末尾 + `helpGroups` 的 Setup and health 组 +1 |
| 测试 | `test/mcp.test.mjs`（新） | 9 例：协议 5 例 + 真进程 E2E + `--config` 闭环 + 不存在的目录/help + 文档断言 |
| 技能 | `skills/100x/SKILL.md`、`skills/100x-cook/SKILL.md` | 各 +1 行（- **MCP.** 注记 / step 2 子项）；cap 未动（余量：100x/SKILL.md 22400 现 20294+≈240B；100x-cook 6600 现 5912+≈150B） |
| 生成物 | `plugins/100x/skills/100x/SKILL.md`、`.../100x-cook/SKILL.md` | `node scripts/build-claude-plugin.mjs` 重建（wrote 2, removed 0） |
| 文档 | `docs/cli.md`、`docs/cli.en.md` | 命令表 +1 行（`mcp`） |
| 文档 | `docs/design.md`、`docs/design.en.md` | 命令串 +`|mcp`（validate 的 command-list 规则守卫 zh 版） |
| 日志 | `CHANGELOG.md` | `## [Unreleased]` → `### 新增` 第 1 条（`100x mcp`） |
| 台账 | `verify/ledger.tsv`、`verify/history.tsv` | 新增 `mcp-envelope-per-call`（invariant, sampled）+ `waived-lib-commands-index-mjs` waiver |
| 台账产物 | `verify/red/mcp-envelope-per-call.txt`、`verify/mutation/mcp-envelope-per-call.txt`（新） | red 由 `verify mutate --replace-red` 生成；mutation 报告 19/24（79.2%） |

无依赖新增（package.json / package-lock.json 未动）；无删除文件。

## 4. 行为变更面

- CLI 命令数：29 → **30**（`100x help` 的 Setup and health 组末尾多一行 `mcp`）。
- 新命令行为：
  - `100x mcp [--project <dir>]`：stdio JSON-RPC 2.0 服务器。`initialize`（协议版本回显受支持的 3 个之一：2024-11-05 / 2025-03-26 / 2025-06-18，否则回 2025-06-18；capabilities.tools；serverInfo 100x + package.json 版本）、`ping`、`tools/list`（5 个）、`tools/call`；通知不回；未知方法 -32601、未知工具 -32602、坏 JSON 行 -32700（id null）。
  - 每个工具调用的信封：`{ok: exitCode===0, exitCode, result?（JSON 命令的解析结果）, output?（文本命令原文）, stderr?}`；spawn 失败/120s 超时 → `isError:true` + `{ok:false,error}`。
  - `--config`：打印 `{"mcpServers":{"100x":{"command":<process.execPath>,"args":[<bin/100x.mjs>,"mcp","--project",<dir>]}}}` 后退出。
  - 不存在的 `--project` 目录：`CliError`「No folder at …」，exit 1。
- 技能文本：`100x` 的 Always 列表新增一条 **MCP.** 注记；`100x-cook` step 2 新增一条子项。语义都是「应用暴露了 100x MCP 工具时，工具与同名命令等价、互为可替；工具缺了就用命令」。字节 cap 与 uses 上限未动（compute 后的余量见 §5）。
- 兼容性：纯新增；无既有输出、配置文件、数据格式变化；无迁移。

## 5. 验收证据（实际运行过的命令与结果）

在 worktree 根（`Desktop/100x/.worktrees/hexstrike-mcp`）执行：

| 命令 | 结果 |
|---|---|
| `node --test test/mcp.test.mjs` | **14 tests / 14 pass / 0 fail**（含 E2E：init 沙箱 → 真 `100x mcp` 进程 → initialize/notifications/tools/list/tools/call status/verify_status/validate/doctor → 坏行 -32700 → ping → string id；另有无效请求 -32600、spawn 失败 isError、输出流报错后继续应答、无运行目录 stderr 信封 等断言） |
| `node --test test/help.test.mjs test/validate.test.mjs` | 34 tests / 34 pass（helpGroups 全覆盖、命令列表规则、validate 真实仓库全绿） |
| `npm run test:changed` | 选出的受影响集全跑；唯一失败 `test/claude-plugin.test.mjs`（plugins/100x 落后于 skills 源）→ 跑 `node scripts/build-claude-plugin.mjs`（wrote 2）→ `node --test test/claude-plugin.test.mjs` **13/13 pass** |
| `npx eslint lib/mcp.mjs lib/commands/mcp.mjs lib/commands/index.mjs test/mcp.test.mjs` | exit 0 |
| `node bin/100x.mjs validate` | `validate ok` |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `100x verify add/run/sync/waive`（台账） | 新行 `mcp-envelope-per-call`（invariant, sampled, holds；red 由 `verify mutate --replace-red` 工具生成）＋ waiver `waived-lib-commands-index-mjs`；`verify status` exit 0、`verify gaps` exit 0 |
| `X100_FAST=1 100x verify mutate mcp-envelope-per-call --max 24 --replace-red` | seed 1：15/24 → survivor triage 后 19/24；**seed 2（最终）：22/24（91.7%）**，剩余 2 survivor 为等价边（`windowsHide` 外观、`null` 消息守卫，见 §10）；red 为 seed 2 工具生成（digest 自洽、无本机路径） |
| 手工冒烟（真机，非测试） | `100x mcp --config` 输出已核对；`doctor` 工具经 MCP 调用 0.77s 返回 27 项检查 JSON；`100x help` / `help mcp` 输出已核对 |

字节预算余量（`lib/context-budget.json`，未改 cap）：

| use | 现字节 | max | 余量 |
|---|---|---|---|
| fix | 27357 → +≈240 | 30100 | ≈2500 |
| cook | 60399 → +≈390 | 66500 | ≈5700 |
| grind | 76679 → +≈240 | 84400 | ≈7400 |

### Critic 审查（独立只读子代理，审 `d82f291`，2027-01-01）

- **Verdict：Approve**（无 BLOCKER / MAJOR；4 MINOR + 5 NOTE，逐条验收项 1–7 均通过）。Critic 实录：`validate`/`validate --prose` ok、`node --test` 相关 61/61、eslint exit 0、`build-claude-plugin --check` current、`validate-spec` 14 skills valid、`verify status` exit 0、沙盒真实 MCP 进程探测（五工具、string id、EPIPE 后继续写、`--project <file>`、未知 flag）。
- 修复轮（本分支第二个提交，全部关闭）：
  - MINOR-1 子进程输出 Buffer 逐块 toString 会腰斩跨块多字节字符 → `child.stdout.setEncoding('utf8')` / `child.stderr.setEncoding('utf8')`。
  - MINOR-2 `--project` 只查存在性 → 加 `fs.statSync(project).isDirectory()`；测试补「文件当项目被拒」。
  - MINOR-3 断言缺口 → 新增「each tool runs the command it names, and two calls are two runs」（TOOLS 五条命令映射 + 不缓存计数）、E2E 补 string id、doctor 调用、`content[0].type === 'text'`、serverInfo.version 与 package.json 精确相等（后两项来自 survivor triage）。
  - MINOR-4 verify 台账 → 新增台账行 `mcp-envelope-per-call`（red 工具生成、mutate 报告入库）＋ `waived-lib-commands-index-mjs` waiver。
  - NOTE-1 测试名与断言不符 → 改名「the mcp command is listed in the CLI docs and the changelog」；NOTE-3 共享 INPUT_SCHEMA 对象 → 改为每次新建。
  - 未改（记录）：NOTE-2 E2E 环境继承未过滤 judge 变量（当前五命令不读这些变量）；NOTE-4 非对象/数组消息静默不回复（MCP 客户端不发 batch）；NOTE-5 `--config` 绝对路径失效面（设计取舍，见 §10）。
- 残余：survivor 5 项（`child.on('error')`/`output.on('error')` 事件名、非法消息守卫）无自动化断言，属低可达边（见 §10）。

### 收尾轮（2027-01-01，用户要求「解决上文所有问题」）

- **官方 MCP SDK 真客户端实测**：临时目录安装 `@modelcontextprotocol/sdk@1.32.3`（不是仓库依赖），`StdioClientTransport` 真连 `100x mcp --project <沙箱>`：官方 initialize 握手通过，`listTools` 返回 5 个工具，`callTool` 的 status（ok:true，stage "0 Open"）/ verify_status（ok:false，空台账）/ doctor（21 项检查）/ validate（0 findings）全部按信封返回 → `evidence/mcp-sdk-e2e.json` + `evidence/mcp-sdk-e2e.txt`。
- **survivor 补测**（10 → 14 例）：无效请求（有 id → -32600；无 id 的通知 → 不应答）、spawn 失败（ENOENT）→ isError、`serveMcp` 输出流报错后继续应答（注入 PassThrough）；seed-2 triage 再补「无运行目录里的 status → 信封 stderr」。至此 Critic 列出的 EPIPE / 非法消息 / spawn 失败三条 survivor 均已有断言，剩余 2 个 survivor 判为等价边。
- **台账重刷**：`verify run` + `verify sync`；`--seed 2 --max 24` mutate **22/24（91.7%）**，red 用 seed 2 重新生成（tool 生成、digest 自洽）。旧 red 的失败输出里带本机临时目录绝对路径，被 `test/no-personal-paths.test.mjs` 抓到 → 换 seed 重生成；同时把对接文档里 5 处真实用户路径改成 `C:\Users\<name>` 占位（§1、§6 等）。
- **`npm test` 全量**：首次全量暴露出上述 no-personal-paths 1 失败（管道曾把退出码盖掉，已改直写文件捕获）；修复后复跑结果见下方「全量复跑」。
- **`npm run trust`**：FAIL（1 of 3：skill-lint **pass** 6 rules 含 `plugins\100x\skills`；audit-status **fail** 24 problems，首条为 Gen Agent Trust Hub unknown —— skills.sh 尚未收录 lza6 slug，`.agent/memory/known-issues.md`「去原作者化后状态」记录的环境态，与 main 相同；scorecard skipped 未安装）。与本分支改动无关。

### 全量复跑（收尾轮最终树）

- `npm test`（全量，含浏览器项）：**1168 tests / 1158 pass / 0 fail / 10 skipped**（duration ≈498 s，EXIT=0；首次全量的 1 失败 = no-personal-paths，已修复，见上）
- `node bin/100x.mjs validate --prose`：`validate ok. prose lint ok`
- `node bin/100x.mjs verify status`：exit 0（`mcp-envelope-per-call` holds + waiver）

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

```bash
# 1. 确认主 checkout 状态（其他会话的未提交改动与未跟踪 *参考的结果计划指南.md 不参与合并）
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" status --short
# 2. 重新预演冲突（main 可能又前进）
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge-tree --write-tree --name-only feat/hexstrike-mcp main
# 期望：exit 0。列出文件名 → 按 §7 的逐文件指引处理（当前 main 8f80c35 下会列出 CHANGELOG.md：两条新增条目都保留）。
# 3. 合并（--no-ff 保留分支记录）
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/hexstrike-mcp
# 4. 合并后复跑门禁（全部期望 exit 0）
node bin/100x.mjs validate && node bin/100x.mjs validate --prose
node --test test/mcp.test.mjs test/help.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs
npm run lint
npm run test:fast   # 或在 worktree 口径：X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
# 5. 推送（等用户指令；本分支未动 site/）
git push origin main
```

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `8f80c35`，`origin/main` 同点）：`git merge-tree --write-tree --name-only feat/hexstrike-mcp main` → 树 `c7872b2b7b24649a3f739903e616bd1122f440a2`、exit 1，唯一冲突 `CHANGELOG.md`（与 §7 预判一致）。
- 冲突解决（按 §7 指引两全）：`### 新增` 顶部依次为 main 的 `evals/agentic` 行 → 本分支 `100x mcp` 行 → 既有 `评审 brief 增加两条轴…` 起；无冲突标记残留。
- `git merge --no-ff feat/hexstrike-mcp` → merge commit **`f61f82a`**（父 `8f80c35` + `365ee98`；20 文件 +838/−4）。
- 合并后门禁全绿：`validate` ok；`validate --prose` ok；`node --test test/mcp.test.mjs test/help.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs test/no-personal-paths.test.mjs` **64/64**；`npm run lint` exit 0；`npm run test:fast` **1169 tests / 1116 pass / 0 fail / 53 skipped**（234.2 s，exit 0）；`verify status` exit 0（110 holds + 5 waived，0 stale）。
- 站点：本分支改了 `docs/cli(.en).md` → site build 49 页 + verify-static ok → gh-pages **`f363c58`**（`c212a9f` → `f363c58`；docs/cli 中英页、首页 commands 29→30 / test files 94→95、render-time）→ `verify-online` **59/59**。
- 清理：worktree `Desktop/100x/.worktrees/hexstrike-mcp` 已删（`node_modules` junction 先拆）；分支 `feat/hexstrike-mcp` 已删（`git branch -d`，was `365ee98`）。
- 推送：`git push origin main`（`8f80c35` → 含 merge `f61f82a`、本文档标记提交）；未发版（0.2.3）。

## 7. 冲突预判（merge-tree 实测，2027-01-01 收尾轮末次复测）

- main 前进记录：`b98ec31`（分支基线）→ `3263b19`（+7 提交；该时点 merge-tree 干净）→ **`8f80c35`**（`docs(memory): record the feat/eval-artifact-metrics merge in the ledgers`；`feat/eval-artifact-metrics` 并入 main 之后）。
- 对当前 main（`8f80c35`）：`git merge-tree --write-tree --name-only feat/hexstrike-mcp main` → **CONFLICT（content）`CHANGELOG.md`**（唯一冲突文件；首行 tree OID `e2f66530…`）。
  - 冲突原因：两边都把新条目插在 `## [Unreleased]` → `### 新增` 的顶部。main 侧新条目 = `- \`evals/agentic\` 记录 \`x100\` 产物字段：…`；本分支条目 = `- 新增 \`100x mcp\`：…`。
  - 整合指引（保留两条）：`### 新增` 之后依次放 main 的 `evals/agentic` 行 → 本分支的 `100x mcp` 行 → 既有 `评审 brief 增加两条轴…` 及其后的行。其它文件无冲突。
- 对在途分支（当时实测，供参考）：`feat/pstack-gap-batch`（`b98ec31`）干净、`feat/security-audit-mode`（`5da3a4a`）干净；`feat/eval-artifact-metrics` 已并入 main（它的 CHANGELOG 冲突即转入 main@`8f80c35` 这一处）。
- 其余分支（若有新增）合并前重跑一次 §6 第 2 步为准。

## 8. 回滚

- 未合并：弃分支即可（`git worktree remove ../.worktrees/hexstrike-mcp && git branch -D feat/hexstrike-mcp`）。
- 已合并：`git revert -m 1 <merge commit>` 再 push。
- 单提交：`git revert d82f291`（文档提交单独 revert 亦可）。

## 9. 上线注意

- **版本号**：不 bump（纯新增命令 + 文档；`package.json`/技能 stamp 未动）。发版时随下一版本走。
- **CHANGELOG**：已在 `## [Unreleased]` `### 新增` 加条目（与 `feat/eval-artifact-metrics` 在 CHANGELOG 顶部可能冲突，见 §7）。
- **文档站**：`docs/cli(.en).md` 有改动；`site/` 未动。push 后若有 Pages 重建，`sync-content` 会把新文档页内容带上去；本分支未跑 site build（docs 改动不影响构建输入校验）。
- **plugins/100x**：已随 skills 重建入库（`test/claude-plugin.test.mjs` 守护）。
- **Actions 被禁**：不能指望 CI；合并后本地复跑 §6 第 4 步。
- **推送**：等用户明确指令；分支作者不自行 push。

## 10. 已知限制

- **Claude Desktop 桌面端未实测**：环境没有该客户端。已用官方 `@modelcontextprotocol/sdk@1.32.3` 客户端（临时目录安装，非仓库依赖）真连验证握手、listTools、callTool 四工具（`evidence/mcp-sdk-e2e.*`）；桌面端若还有额外要求，可能需要小修。
- **只读工具面**：不提供写操作（finish/proof/verify add 等）；有意。
- **工具无参数**：五个工具都不收参数（inputSchema `additionalProperties:false`）；`verify gaps --base <ref>` 等选项透不过来。
- **validate 工具的语义**：校验的是 100x 安装仓库（`REPO_ROOT`），不是 `--project` 项目；与命令语义一致，不是缺陷但可能与使用者的直觉不同。
- **超时固定 120s**：`doctor --deep` 之类的慢调用不在工具面里；`validate --prose` 未暴露（工具调 `validate --json`，不带 --prose）。
- **`npm test` 全量**：已在收尾轮跑过（结果见 §5「全量复跑」）；`npm run trust` 为 FAIL 1/3，原因是 skills.sh 未收录 lza6 的环境态（与 main 相同，与本分支无关）。
- **verify 台账**：已补 `mcp-envelope-per-call`（covers `lib/mcp.mjs,lib/commands/mcp.mjs,test/mcp.test.mjs`，`X100_FAST=1 node --test test/mcp.test.mjs`，red 为 seed 2 工具生成）与 `waived-lib-commands-index-mjs`（纯注册行，waiver 理由在行内）。mutate `--max 24 --seed 2` 采样 22/24（91.7%），剩余 2 survivor：`lib/mcp.mjs:83 windowsHide: true`（纯 Windows 窗口外观，不可由测试观察）与 `lib/mcp.mjs:105` 首个 `||`→`&&`（只在 `null` 消息这种不合规输入下行为不同；合规客户端不发）。均判为等价边；
- **`--config` 绝对路径**：`command` 是 `process.execPath`、`args[0]` 是 bin 绝对路径（不依赖 PATH 上的 node）。移动仓库、换 node 版本或清 npx 缓存后要重新生成配置；
- **MCP 工具环境继承**：`100x mcp` 的子进程继承服务器自身环境（含 X100_* 变量）；当前五个命令不读 judge 类变量，无实际影响（Critic NOTE-2）。

---

## 附录：提交记录

```
（本提交）docs: update the conflict preview after main merged the eval-artifact-metrics branch
f788d8b docs: pin the branch totals in the merge document
4fb9554 docs(handoff): rewrite the merge document summary and add the full plan
09f3a65 test(mcp): close the survivor edges and add the official SDK client e2e evidence
11b6507 docs: refresh the merge-tree preview line in the merge document
d1aba46 docs: fix the merge document stats and commit list
7c42e58 fix(mcp): close the Critic findings; add the ledger row and the merge document
d82f291 feat(mcp): add 100x mcp, a stdio MCP server for the read-only 100x answers
```
