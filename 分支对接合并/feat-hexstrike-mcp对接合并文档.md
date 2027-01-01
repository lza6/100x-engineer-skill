# feat/hexstrike-mcp 对接合并文档

> 分支：`feat/hexstrike-mcp`
> Worktree：`C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\.worktrees\hexstrike-mcp`
> 基线：`main` @ `b98ec31222340326d753a93af348bbb88497017d`（2026-12-31，`docs(handoff): record the gh-pages rebuild in the feat/instructor-gap-batch merge document`）= merge-base
> 分支提交：`d82f291`（实现）→ `7c42e58`（Critic 修复轮 + 台账 + 本文档）→（数字订正提交）
> 写入日期：2027-01-01
> 状态：**等待合并指令**（分支完成，未 push、未合并）

---

## 0. 一两句话

**这份文档解决什么问题：** 它是 `feat/hexstrike-mcp` 分支的交接 + 合并说明书。分支新增 `100x mcp` 命令：一个零依赖的 stdio MCP 服务器，把 100x 的五个只读答案（status、doctor、validate、verify_status、verify_gaps）交给任何 MCP 客户端；每个工具调用在项目目录里跑对应的 `100x` 命令并返回统一信封。设计融合自参考仓库 `Didixbtt/hexstrike-ai` 的 MCP 双层桥（stdio 薄壳 → 后端）、一致信封与能力自检；丢弃了它的 HTTP 端口、无认证 0.0.0.0、缓存与 151 工具的工具面。

**照它改完能得到什么：** ①MCP-only 客户端（Claude Desktop 等）第一次有了 100x 入口；②`100x` 与 `100x-cook` 技能各加一条 MCP 注记，装了 MCP 工具的应用里两者等价，`/100x-cook` 的运行自动受益；③`100x mcp --config` 一键打印可直接粘贴的客户端配置；④对既有行为零改动（纯新增命令 + 文档行）。

### 优点

- 零依赖、零端口、零缓存：手写 JSON-RPC 2.0（newline-delimited）约 150 行，不引任何包；不监听端口，stdio 进程由 MCP 客户端拉起；每次调用现跑命令，没有陈旧答案。
- 与 CLI 单一事实源：每个工具就是 `[命令, --json]` 一行（`lib/mcp.mjs` 的 `TOOLS` 表），答案就是命令本来的输出包一层信封（`{ok, exitCode, result|output, stderr}`）；命令改了工具自动跟着改，不会漂移。
- 小工具面：5 个只读工具（参考仓库 151 个工具撞过 MCP 客户端的工具上限，commit 55b9191）。
- 失败语义清晰：检查不通过（exit 1 带内容）是正常答案 `ok:false`，不设 `isError`；只有命令起不来或超时才是 `isError:true`。
- 真 E2E：`test/mcp.test.mjs` 用 `spawnSync` 驱动真进程——`100x init` 出来的沙箱项目、真握手、真 tools/call。

### 缺点

- 工具面只读：不能通过 MCP 跑 `100x finish`、`100x proof` 等写操作（有意为之：MCP 客户端里的模型不了解 100x 的运行纪律，先只给读）。
- stdio MCP 只在自造的 JSON-RPC 客户端（测试里的 spawnSync）里验证过，未在真实 Claude Desktop 里实测（环境没有该客户端）。
- `validate` 工具校验的是 100x 安装仓库自身（`REPO_ROOT`），不是 --project 指向的项目；这是 `100x validate` 命令本来的语义，工具如实转达。

---

## 1. 元信息

- 仓库：`C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\100x-engineer-skill`（worktree 同名副本）
- 分支：`feat/hexstrike-mcp`（worktree `Desktop/100x/.worktrees/hexstrike-mcp`）
- 基线 / merge-base：`b98ec31`（= 分支创建时的 main HEAD）
- 分支 commit：`d82f291 feat(mcp): add 100x mcp, a stdio MCP server for the read-only 100x answers` → `7c42e58 fix(mcp): close the Critic findings; add the ledger row and the merge document` →（数字订正提交）
- 撰写日期：2027-01-01
- 状态：等待合并指令；未 push、未合并 main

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
Critic 修复轮 + 台账 + 对接文档（`7c42e58`）：**8 files changed, 373 insertions(+), 9 deletions(-)**（含 `verify/red/mcp-envelope-per-call.txt` 与 `verify/mutation/mcp-envelope-per-call.txt` 两个台账产物）；分支合计 `b98ec31..HEAD`：**18 files changed, 712 insertions(+), 4 deletions(-)**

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
| `node --test test/mcp.test.mjs` | **10 tests / 10 pass / 0 fail**（含 E2E：init 沙箱 → 真 `100x mcp` 进程 → initialize/notifications/tools/list/tools/call status/verify_status/validate/doctor → 坏行 -32700 → ping → string id） |
| `node --test test/help.test.mjs test/validate.test.mjs` | 34 tests / 34 pass（helpGroups 全覆盖、命令列表规则、validate 真实仓库全绿） |
| `npm run test:changed` | 选出的受影响集全跑；唯一失败 `test/claude-plugin.test.mjs`（plugins/100x 落后于 skills 源）→ 跑 `node scripts/build-claude-plugin.mjs`（wrote 2）→ `node --test test/claude-plugin.test.mjs` **13/13 pass** |
| `npx eslint lib/mcp.mjs lib/commands/mcp.mjs lib/commands/index.mjs test/mcp.test.mjs` | exit 0 |
| `node bin/100x.mjs validate` | `validate ok` |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `100x verify add/run/sync/waive`（台账） | 新行 `mcp-envelope-per-call`（invariant, sampled, holds；red 由 `verify mutate --replace-red` 工具生成）＋ waiver `waived-lib-commands-index-mjs`；`verify status` exit 0、`verify gaps` exit 0 |
| `X100_FAST=1 100x verify mutate mcp-envelope-per-call --max 24` | 首轮 15/24（62.5%）→ survivor triage 补断言后 **19/24（79.2%）**；剩余 5 survivor 为 spawn 'error' 事件名与 EPIPE 事件名等不可达/无断言边（见 §10） |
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

## 6. 合并步骤（等用户指令后由执行者照做）

```bash
# 1. 确认主 checkout 状态（其他会话的未提交改动与未跟踪 *参考的结果计划指南.md 不参与合并）
git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/100x-engineer-skill" status --short
# 2. 重新预演冲突（main 可能又前进）
git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/100x-engineer-skill" merge-tree --write-tree --name-only feat/hexstrike-mcp main
# 期望：exit 0，首行是 tree OID，其后没有任何文件名。若列出文件 → 按 §7 指引处理。
# 3. 合并（--no-ff 保留分支记录）
git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/100x-engineer-skill" merge --no-ff feat/hexstrike-mcp
# 4. 合并后复跑门禁（全部期望 exit 0）
node bin/100x.mjs validate && node bin/100x.mjs validate --prose
node --test test/mcp.test.mjs test/help.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs
npm run lint
npm run test:fast   # 或在 worktree 口径：X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
# 5. 推送（等用户指令；本分支未动 site/）
git push origin main
```

## 7. 冲突预判（merge-tree 实测，2027-01-01）

- 对当前 main（`3263b19`，`docs(handoff): record the R2 approve in the closeout ledgers`）：
  `git merge-tree --write-tree --name-only feat/hexstrike-mcp main` → exit 0，**无冲突文件名**（干净可合并）。tree OID：`d1aba46` 时点 `7cd0cdd93ffc66edd91a72e065aaae947dc92ca2`（`d82f291` 时点为 `7467efee967ad96abe25fec686b0f065636ac77c`）。
- 对在途分支（同一命令，各自实测）：
  - `feat/eval-artifact-metrics`（`05ad27d`）：**CONFLICT（content）`CHANGELOG.md`** —— 两边都在 `## [Unreleased]` → `### 新增` 顶部加条目。整合指引：保留两条，按各自语义排序即可（本分支条目以 `- 新增 \`100x mcp\`…` 开头）。
  - `feat/pstack-gap-batch`（`b98ec31`）：exit 0，干净（首行 `8a6db998`）。
  - `feat/security-audit-mode`（`5da3a4a`）：exit 0，干净（首行 `4ed25390`）。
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

- **真实 MCP 客户端未实测**：没有 Claude Desktop / 其他 MCP 客户端环境；协议按 MCP 规范（stdio、newline-delimited JSON-RPC、initialize/tools）手写并用自造客户端（spawnSync）验证。若真实客户端有额外要求（如更多通知、初始化顺序差异），可能需要小修。
- **只读工具面**：不提供写操作（finish/proof/verify add 等）；有意。
- **工具无参数**：五个工具都不收参数（inputSchema `additionalProperties:false`）；`verify gaps --base <ref>` 等选项透不过来。
- **validate 工具的语义**：校验的是 100x 安装仓库（`REPO_ROOT`），不是 `--project` 项目；与命令语义一致，不是缺陷但可能与使用者的直觉不同。
- **超时固定 120s**：`doctor --deep` 之类的慢调用不在工具面里；`validate --prose` 未暴露（工具调 `validate --json`，不带 --prose）。
- **npm test 全套未跑**（含 53 个浏览器项）：本分支未动浏览器/站点代码；收尾只跑了受影响集 + 定向 + validate/lint。合并后按 §6 第 4 步复跑 fast 全量。
- **verify 台账**：已补 `mcp-envelope-per-call`（covers `lib/mcp.mjs,lib/commands/mcp.mjs,test/mcp.test.mjs`，`X100_FAST=1 node --test test/mcp.test.mjs`，red 工具生成）与 `waived-lib-commands-index-mjs`（纯注册行，waiver 理由在行内）。mutate `--max 24` 采样 19/24（79.2%），剩余 5 survivor：`child.on('error')` 与 `output.on('error')` 的事件名（spawn 失败/EPIPE 在测试里不触发；Critic 手工验证过 EPIPE 行为）、非法消息守卫（`typeof message === 'object'`，只有不合规客户端会走到）。均为低可达边，无断言；
- **`--config` 绝对路径**：`command` 是 `process.execPath`、`args[0]` 是 bin 绝对路径（不依赖 PATH 上的 node）。移动仓库、换 node 版本或清 npx 缓存后要重新生成配置；
- **MCP 工具环境继承**：`100x mcp` 的子进程继承服务器自身环境（含 X100_* 变量）；当前五个命令不读 judge 类变量，无实际影响（Critic NOTE-2）。

---

## 附录：提交记录

```
d1aba46 docs: fix the merge document stats and commit list
（本提交）docs: refresh the merge-tree preview line in the merge document
7c42e58 fix(mcp): close the Critic findings; add the ledger row and the merge document
d82f291 feat(mcp): add 100x mcp, a stdio MCP server for the read-only 100x answers
```
