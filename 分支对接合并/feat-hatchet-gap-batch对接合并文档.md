# feat/hatchet-gap-batch 对接合并文档

> 分支：`feat/hatchet-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-hatchet-gap-batch`
> 基线：`main` @ `d4ff32d86b397e8ff315ed7c4ba98038e44f5198`（2027-01-01，`docs(memory): record the feat/security-audit-mode merge in the ledgers`）= merge-base
> 分支提交：`5959d80`（mcp install）→ `edc60d0`（site llms）→ `0dc5a0c`（mcp survivor 补测）→ `27bc2e6`（llms 入口测试）→ `a7445bc`（台账）→ `f7e0d5c`（Critic 修复）→ `5133eb9`（台账重跑 + red 重生成）→ `8b074ee`（本对接合并文档）→ 本提交（数字 pin）
> 撰写日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `6667a50`，父 `597e6c3` + `7b43550`；合并后补 `c16f082`）；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/hatchet-gap-batch` 分支的交接 + 合并说明书。分支把 Phase A（参考仓库 `hatchet-dev/hatchet` 对标 `100x-engineer-skill`）里被用户批准的两个 P2 候选项落地：`100x mcp install`——把 `100x mcp --config` 打印的同一个 MCP 服务器直接写进项目的 `.mcp.json`（Claude Code 项目级 MCP 配置）；以及文档站的机器可读副本——构建最后一步生成 `dist/llms.txt` 与逐页 `.md`（中英各 22 页）。

**照它做完（合并 + 复跑门禁）能得到什么：** 用 100x 的项目里，一条 `100x mcp install` 就把 100x 的五个只读 MCP 工具装进 Claude Code 项目配置（其他服务器与键原样保留、幂等、坏文件拒绝且一字节不动）；文档站每个页面多一份纯 Markdown 副本、站点根多一份 `llms.txt` 索引（8 个分组、44 条链接、带标题与描述），agent 与 LLM 可以直接读而不用抓 HTML。对既有行为零破坏：CLI 命令数 31 不变（`mcp` 命令多一个 `install` 形式）、技能文本未动、无新依赖。

### 前后对比

| 维度 | 合并前（main @ `d4ff32d`） | 合并后（本分支） |
|---|---|---|
| MCP 安装 | 只有 `100x mcp --config`：打印一段 mcpServers JSON，由用户自己粘贴进客户端配置 | 多 `100x mcp install [--project <dir>]`：直接写/合并项目 `.mcp.json`（Claude Code 项目级 MCP 配置）；保留其他 server 与顶层键；`100x` 条目就地更新；第二次运行不写文件 |
| 坏 `.mcp.json` 处理 | — | 非 JSON / 非对象 / `mcpServers` 非对象 → exit 1，按文件名报错并说下一步，文件一字节不动 |
| 文档站机器可读输出 | 无（只有 HTML） | `dist/llms.txt`（8 个分组、44 条链接）＋ `dist/docs/<slug>.md`、`dist/en/docs/<slug>.md` 共 44 页 |
| 站点构建 | `sync-content && astro build` | 末尾多一步 `generate-llms.mjs`（`npm run generate-llms` 也可单跑） |
| 测试 | 96 个 `*.test.mjs`（`mcp.test.mjs` 14 例） | 97 个（`mcp.test.mjs` 19 例 + 新增 `llms.test.mjs` 8 例） |
| verify 台账 | 116 行（111 holds + 5 waived） | 118 行（113 holds + 5 waived；+`mcp-install-merge` +`llms-covers-docs`；`mcp-envelope-per-call` resync） |
| CLI 命令数 / 技能 / 依赖 | 31 / 13 / 零依赖 | 不变（`mcp` 多一个 `install` 形式，未加新命令文件） |

### 优点

- 两个 Phase A 候选项一次闭环：`100x mcp install`（L2，写用户项目里的 `.mcp.json`）与 llms 输出（L1，纯增静态文件）；互相独立、各自可回滚。
- install 写得谨慎：读—并—写（`writeJson` 原子写），保留其他 server 与顶层键，幂等（对象 diff 相等就不写），坏文件按 `badJson` 惯例拒绝且不动文件；`--project` 同时决定文件位置与服务器回答的项目，二者不会错位。
- 生成器可测：`generate({ siteDir })` 从 `main()` 里抽出来，测试驱动真实入口读 manifest/package.json 并 spawn 直接运行；变异 119/121（98.3%）；mcp install 的变异 112/114（98.2%）。
- 台账自带：两条新 property row + 工具生成的 red 记录，`verify status` 0（本分支范围）。
- 不动技能文本：不触碰 `skills/100x/SKILL.md` 的 token 上限（main 刚因 security-audit 合并顶到 5040，已由 `5516b50` 修回）。

### 缺点

- **只支持 Claude Code 一家**（`.mcp.json`）：Hatchet 支持 claude-code / cursor / vscode / codex 四家；cursor / vscode / codex 未做（用户 2027-01-01 拍板只做 1 家最小实现）。VS Code 的 `.vscode/mcp.json` 形状不同（`servers` + `type:stdio`），将来做要单独适配。
- llms 产物只在 `npm run build` 之后存在于 `dist/`（gitignored），且没有改 `site/scripts/verify-static.mjs` 增加 llms 断言——改了就是又一个 `site/scripts/*.mjs` 要台账行；这部分由 `test/llms.test.mjs` 覆盖（7 例）。
- 变异 survivor 共 4 个（mcp 2 + llms 2），逐条解释见 §5.3，均为等价编辑或只在 pattern 外被全量 mcp 测试覆盖的编辑。
- `100x mcp install` 写进 `.mcp.json` 的 `command` 是本机 node 的绝对路径（与 `--config` 同一个 `mcpConfig()`），换机器要重跑一次 install——这是 `--config` 已有的性质，不是新问题。
- main 当前（`b935e19`）自身 `verify status` 为 exit 1（13 条 stale，来自 `feat/write-denied-hint` 合并后未 resync，见 §7.3）：与本分支无关，但合并后复跑门禁时要区分。

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**（2027-01-02）：**已合并并推送（全部完成）**——merge `6667a50`（父 `597e6c3` + `7b43550`；预演对 main `597e6c3` 冲突 3 处追加型已解）+ 补 `c16f082`（defs 的 mcp summary 同步）；以下 9 步全部 DONE（见 §6 合并记录）。Phase A 结论 = **无 P0/P1 项**；两个 P2 候选项获用户批准（AskUserQuestion，2027-01-01：「B+C 全做（推荐）」+「Claude Code（.mcp.json）（推荐）」）。**P0 为空集**，所以没有「先 P0 再 P1/P2」的排序问题。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C ".worktrees/feat-hatchet-gap-batch" diff d4ff32d..HEAD --stat` | 16 files / +1193 −9（§3 实测） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 | 执行者 | `git merge-tree --write-tree --name-only feat/hatchet-gap-batch main`（§7） | **实际 main `597e6c3`**：exit 1，树 `14130042`，3 处追加型冲突（CHANGELOG / ledger / history）已解（§6 合并记录） |
| 4 | merge | 执行者 | 主 checkout 切 main → `git merge --no-ff feat/hatchet-gap-batch` → commit | merge commit **`6667a50`**（+ 补 `c16f082` defs summary 同步） |
| 5 | 合并后门禁 | 执行者 | `node bin/100x.mjs validate --prose`；`node --test test/mcp.test.mjs test/llms.test.mjs`；`node scripts/build-claude-plugin.mjs --check`；`npm run lint`；`node bin/100x.mjs verify status`；`cd site && npm run build && node scripts/verify-static.mjs`；`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 全绿（verify status exit 0 = 113 holds + 6 waived；§7.3 的 13 条 stale 已在 `b29f93f` 由 write-denied-hint 轮 resync 解决，合并时已不在） |
| 6 | 推送（用户指令后） | 执行者 | `git push origin main` | push 成功（Actions 现状见 §9） |
| 7 | 清理 | 执行者 | `git worktree remove .worktrees/feat-hatchet-gap-batch`；`git branch -d feat/hatchet-gap-batch` | worktree / 分支移除 |
| 8 | 收尾记录 | 执行者 | 状态文件 `工作流引擎参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | 状态文件更新 |
| 9 | **全部完成** | - | - | 步骤 5–8 完成；无未关闭 BLOCKER / MAJOR |

规则：P0 / P1 无项 → 无跳过问题；任何批次不混入无关重构；未获批准的事不做（版本 bump、发版、部署）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理。

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree `…\.worktrees\feat-hatchet-gap-batch`）
- 分支：`feat/hatchet-gap-batch`
- 基线 / merge-base：`d4ff32d86b397e8ff315ed7c4ba98038e44f5198`（2027-01-01，`docs(memory): record the feat/security-audit-mode merge in the ledgers`）
- 分支 commit（8 个 + 数字 pin 提交，按顺序）：
  1. `5959d80` `feat(mcp): add 100x mcp install, writing the 100x server into the project .mcp.json`（5 files，+109 −6）
  2. `edc60d0` `feat(site): write llms.txt and per-page markdown for the docs site`（5 files，+183 −2）
  3. `0dc5a0c` `test(mcp): close the mcp install survivor edges the first mutation run showed`（1 file，+6 −1）
  4. `27bc2e6` `test(site): drive the llms generator through its site folder and spawn it directly`（2 files，+53 −7）
  5. `a7445bc` `docs(verify): add the mcp-install-merge and llms-covers-docs rows, resync the mcp row`（6 files，+399 −1）
  6. `f7e0d5c` `fix(mcp,site): close the Critic findings: mcpServers null refused, a folder .mcp.json named, the llms manifest guarded`（4 files，+48 −2）
  7. `5133eb9` `docs(verify): rerun the mcp and llms ledger rows after the Critic fixes and regenerate the red runs without a personal path`（6 files，+295 −217）
  8. `8b074ee` `docs: the merge document for feat/hatchet-gap-batch`（1 file，+327）
  9. `本提交` `docs(handoff): pin the branch totals and the final test run in the merge document`
- 撰写日期：2027-01-01
- 状态：**等待合并指令**
- 关联的状态文件（主项目根，未跟踪）：`工作流引擎参考的结果计划指南.md`（Phase A 结论与 B0 批准记录）

## 2. 背景与验收范围

- Phase A 结论（`工作流引擎参考的结果计划指南.md`）：参考仓库 `hatchet-dev/hatchet`（MIT，Go workflow orchestration monorepo，main @ `9cd8eeb`）对 100x **无 P0 / P1 项**；只有两个 P2 候选项与其「agent 面向」子目录有真实对应：
  - P2-1：docs 站 `llms.txt` + 逐页 `.md`（对照 `frontend/docs/scripts/generate-llms.ts`、`content/docs/agent-instructions/`）。
  - P2-2：`100x mcp` 增加配置写入（对照 `hatchet mcp install`，支持 claude-code / cursor / vscode / codex 四家）。
- 用户拍板（AskUserQuestion，2027-01-01）：**「B+C 全做（推荐）」** + **「Claude Code（.mcp.json）（推荐）」**——两项 P2 都做，P2-2 只做 Claude Code 一家的最小实现。
- 本分支批准范围（全部改动，就是下面这些）：
  1. `100x mcp install [--project <dir>]`：写/合并 `<project>/.mcp.json`（Claude Code 项目级配置），保留其他 server 与顶层键，幂等，坏文件拒绝且不动。
  2. `site/scripts/generate-llms.mjs`：`site/dist/llms.txt` + 逐页 `.md`；接入 `site/package.json` 的 `build` 链；`npm run generate-llms` 可单跑。
  3. 配套：测试（`test/mcp.test.mjs` +5 例（19 例）与补断言、`test/llms.test.mjs` 新文件 8 例）、docs（`docs/cli.md` / `docs/cli.en.md` / `site/README.md`）、`CHANGELOG.md` Unreleased 两条、verify 台账（2 新行 + 1 resync + red / mutation 记录）。
  4. 独立 Critic 轮（只读子代理，`Request Changes`）后的修复：`mcpServers: null` 改为拒绝、`.mcp.json` 是目录时单独报错、llms manifest 缺 label/title/description 时报错；red 用 TEMP 重定向重生成（不再带本机用户路径）。
- **不包含**（未做，也未批准）：cursor / vscode / codex 的 MCP 配置写入；`verify-static.mjs` 增加 llms 断言；`skills/` 文本改动（不碰 token 上限）；版本号 bump；发版；部署。

## 3. 改动总览

- 实测 `git diff --shortstat d4ff32d..HEAD` → **16 files changed, 1193 insertions(+), 9 deletions(-)**（不含本 pin 提交）
- 文件清单（`git diff --name-status d4ff32d..HEAD`）：

| 状态 | 文件 | 说明 |
|---|---|---|
| M | `CHANGELOG.md` | Unreleased 新增两条（mcp install、llms 输出） |
| M | `docs/cli.md` / `docs/cli.en.md` | `mcp` 行加 `mcp install` 一句 |
| M | `lib/commands/mcp.mjs` | 新增 `install` 形式 + `install()` 实现（+48 −6 → 实际见 §4） |
| M | `site/README.md` | 构建说明与结构表加 `generate-llms.mjs` |
| M | `site/package.json` | build 链末尾 + `generate-llms` 脚本 |
| A | `site/scripts/generate-llms.mjs` | 生成器（导出 `buildLlms` / `generate` / `renderIndex` / `pagePath`） |
| A | `test/llms.test.mjs` | 8 例（写出、索引链接、确定性、缺内容拒绝、manifest 缺字段拒绝、generate 入口、直接 spawn、build 接线） |
| M | `test/mcp.test.mjs` | +5 例 install 测试 + 补断言（含 Critic 轮的目录用例） |
| M | `verify/ledger.tsv` | +`mcp-install-merge` +`llms-covers-docs`；`mcp-envelope-per-call` resync |
| M | `verify/history.tsv` | 17 行追加（add / run / sync / mutate 记录） |
| A | `verify/red/mcp-install-merge.txt` | 工具生成的 red（首个被抓住的缺陷） |
| A | `verify/red/llms-covers-docs.txt` | 同上 |
| A | `verify/mutation/mcp-install-merge.txt` | 变异报告（112/114，98.2%） |
| A | `verify/mutation/llms-covers-docs.txt` | 变异报告（119/121，98.3%） |
| A | `分支对接合并/feat-hatchet-gap-batch对接合并文档.md` | 本对接合并文档 |

- 无删除的文件；无新依赖（`package.json` 根未动；`site/package.json` 只加脚本）；无配置键变更。

## 4. 行为变更面

### 4.1 CLI：`100x mcp install [--project <dir>]`

- 命令形态：`100x mcp` 之后第一个词是 `install` 即走安装路径；`--project <dir>` 可选（默认当前目录），**同时**决定 `.mcp.json` 写在哪和服务器回答哪个项目。
- `--help` / usage 新增两行：`100x mcp install [--project <dir>]` 与安装语义一句（英文，全库 usage 都是英文）。
- 行为表：

| 情形 | 结果 | 退出码 | 输出 |
|---|---|---|---|
| 项目里没有 `.mcp.json` | 写 `{"mcpServers":{"100x":{command,args}}}`（`mcpConfig()` 的输出，同一份 `--config` 打印的对象） | 0 | `wrote the 100x server into <file>` |
| `.mcp.json` 已有其他 server / 顶层键 | 原样保留，只加/更新 `mcpServers.100x` | 0 | `wrote the 100x server into <file>` |
| 再跑一次（内容相同） | 不写文件 | 0 | `the 100x server is already in <file>` |
| `.mcp.json` 不是合法 JSON | 不写；`badJson` 文案（`Invalid JSON in <file>. … Fix the typo, or move the file aside with mv … and run 100x mcp install again.`） | 1 | stderr |
| `.mcp.json` 是数组 / `null` / 标量 | 不写；`<file> holds <shape>, not a JSON object. Fix the file and run 100x mcp install again.` | 1 | stderr |
| `mcpServers` 不是对象（数组 / 字符串 / `null`） | 不写；`mcpServers in <file> is not a JSON object. …` | 1 | stderr |
| `.mcp.json` 是一个目录 | 不写；`<file> is a folder, not a file. Move it aside and run \`100x mcp install\` again.` | 1 | stderr |
| `--project` 不存在或不是目录 | 不写；`No folder at <dir>. …` | 1 | stderr |
| 解析 BOM | 读取时剥掉开头 `\uFEFF` 再 parse | — | — |
| `100x mcp` / `100x mcp --config` | **不变**（原有行为、输出、退出码） | — | — |

- 写文件用 `lib/write-json.mjs` 的 `writeJson`（临时文件 + rename，原子写），失败会删临时文件再抛出。
- 兼容性：无破坏性变更；老用户没装过 `install` 不受影响；`.mcp.json` 是 Claude Code 官方项目级 MCP 配置文件格式（`mcpServers` 顶层键）。

### 4.2 文档站：`llms.txt` + 逐页 `.md`

- `npm run build` = `node scripts/sync-content.mjs && astro build && node scripts/generate-llms.mjs`（多最后一步）。新增 `npm run generate-llms`。
- 产物（`site/dist/`，gitignored，不随仓库走）：
  - `dist/llms.txt`（实测 7087 字节）：`# 100x-engineer-skill` + `> package.json 的 description` + 8 个 `## <分组名>` 段（zh 4 段：入门/核心/参考/示例；en 4 段：Getting started/Core/Reference/Examples），每段下 `- [标题](https://lza6.github.io/100x-engineer-skill/<…>.md): 描述`，共 44 条链接 = 22 篇文档 × 2 语言。
  - `dist/docs/<slug>.md`（zh 22 页）与 `dist/en/docs/<slug>.md`（en 22 页）：`# <标题>` + 同步后内容集合的正文（去掉 frontmatter，链接已是站内路径）。
- 失败模式：某篇文档的同步内容缺失 → 抛 `missing synced content for <lang>/<slug>: <path>. Run node scripts/sync-content.mjs first`，**不写** `llms.txt`（不产出半截索引）。manifest 缺任一语言的分组 label，或某篇的 title / description → 抛 `manifest group <id> has no <lang> label` / `manifest <field> missing for <lang>/<slug>`，同样不写。
- 确定性：同一输入两次运行字节一致（有测试）。
- 站点 HTML 路由不变（48 路由 + 404 = 49 个 index/html，verify-static 实测量）；`.md` 与同名目录并存（`docs/cli.md` + `docs/cli/index.html`），verify-static 不受影响。

### 4.3 文档与台账

- `docs/cli.md` / `docs/cli.en.md` 的 `mcp` 行各加一句 `install` 语义；`site/README.md` 构建说明、内容一节、结构树三处加 `generate-llms.mjs`；`CHANGELOG.md` Unreleased 新增两条。
- `verify/ledger.tsv`：`mcp-envelope-per-call` resync（covers 的 `lib/commands/mcp.mjs` 变了）；新增 `mcp-install-merge`（postcondition，sampled，covers `lib/commands/mcp.mjs,test/mcp.test.mjs`，命令 `X100_FAST=1 node --test --test-name-pattern="mcp install" test/mcp.test.mjs`）与 `llms-covers-docs`（postcondition，sampled，covers `site/scripts/generate-llms.mjs`，命令 `X100_FAST=1 node --test test/llms.test.mjs`）。red 与 mutation 记录均为工具生成。
- 无数据格式、配置键、退出码表（`docs/cli.md` 退出码一节）的改动。

## 5. 验收证据（全部在分支 worktree 实跑，2027-01-01）

### 5.1 测试

| 命令 | 结果 |
|---|---|
| `node --test test/mcp.test.mjs test/llms.test.mjs` | **27 pass / 0 fail**（mcp 19 例 + llms 8 例，约 13.7 s） |
| `X100_FAST=1 node --test --test-name-pattern="mcp install" test/mcp.test.mjs`（`mcp-install-merge` 行的命令） | 5 pass |
| `node --test test/llms.test.mjs`（`llms-covers-docs` 行的命令为 `X100_FAST=1 node --test test/llms.test.mjs`） | 8 pass |
| `node --test test/no-personal-paths.test.mjs`（Critic BLOCKER-1 修复后） | 3 pass |
| 全量：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | **1218 tests / 1165 pass / 0 fail / 53 skipped**，exit 0（约 838 s；修复前的首跑是 1216 / 1161 / **2 fail**，两条均因 red 文件带用户路径，见 §5.3） |

### 5.2 工具与门禁

| 命令 | 结果 |
|---|---|
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（exit 0） |
| `npm run lint` | exit 0（`eslint .`） |
| `node scripts/build-claude-plugin.mjs --check` | `plugins/100x is current`（本分支未动技能，插件副本与 main 一致） |
| `cd site && npm run build` | `49 page(s) built`；`generate-llms: llms.txt + 44 markdown pages -> dist` |
| `node scripts/verify-static.mjs` | exit 0；`{"routes":48,"htmlFiles":49,"internalLinks":2590,"failures":0,"ok":true}` |
| `node bin/100x.mjs verify status` | exit 0（113 holds + 5 waived，0 stale；118 行） |
| `node bin/100x.mjs verify gaps` | exit 0；`covered lib/commands/mcp.mjs by mcp-envelope-per-call, mcp-install-merge`；`covered site/scripts/generate-llms.mjs by llms-covers-docs`；无本分支文件的 NO RULE |

### 5.3 台账与变异

- 新行 1 `mcp-install-merge`（postcondition, sampled；covers `lib/commands/mcp.mjs,test/mcp.test.mjs`）：`verify mutate` **112/114 捕获（98.2%）**。迭代：95/109（87.2%）→ 补 4 类断言（文件当目录、标量 JSON、字符串 `mcpServers`、`null` 文案）→ 106/109（97.2%）→ Critic 修复（`mcpServers: null` 拒绝、目录单独报错）后重跑 → **112/114**。剩 2 个 survivor：
  - `lib/commands/mcp.mjs:64 condition: values.config becomes true` —— 在 `--test-name-pattern="mcp install"` 的范围外；全量 `test/mcp.test.mjs` 的 stdio 端到端测试用 `mcp --project`（不带 `--config`）起服务，翻转会让它失败——即 `mcp-envelope-per-call` 行的命令能抓到。
  - `lib/commands/mcp.mjs:65 number: 2 becomes 3` —— 只改 `--config` 输出的空白缩进（`JSON.parse` 后对象不变）；没有测试断言原文格式，按空白等价编辑处理。
- 新行 2 `llms-covers-docs`（postcondition, sampled；covers `site/scripts/generate-llms.mjs`）：`verify mutate` **119/121 捕获（98.3%）**。迭代：23/75（30.7%）→ 抽 `generate({ siteDir })` + 直接 spawn 测试 → 79/81（97.5%）→ 补 `checkManifest` 的 typeof / 空串用例 → **119/121**。剩 2 个 survivor：
  - `site/scripts/generate-llms.mjs:91 operand: delete process.argv[1] &&`、`:91 number: 1 becomes 0` —— argv 守卫上的等价编辑（直接运行与 import 两种形态下判定结果相同；`===` 翻转、`&&`→`||` 等其余守卫编辑已被杀）。
- 老行 `mcp-envelope-per-call`：covers 里的 `lib/commands/mcp.mjs` 与 `test/mcp.test.mjs` 被本分支改了 → `verify run`（pass，19/19）→ `verify sync --note`（每次改这两个文件后都重跑 + sync，当前 `holds`）。
- red 文件由工具生成（`verify/red/mcp-install-merge.txt`、`verify/red/llms-covers-docs.txt`，头部 `# made by 100x verify mutate`），非手打。**red 的重新生成**：第一版 `mcp-install-merge` red 的 assertion `actual:` 里带出了本机用户目录的 JS 转义形式（`C:\\Users\\<name>\\...`），把 `test/no-personal-paths.test.mjs` 打红（Critic BLOCKER-1；全量 fast 的 2 个失败同根——另一条 `test-select --run` 选这个测试重跑）。改用 `TEMP=C:/100xtmp TMP=C:/100xtmp`（用户目录之外的临时目录）重跑 `verify mutate`，red 里的临时路径变为 `C:\\100xtmp\\...`；`grep -c Administrator verify/red/*.txt` = 0。`lib/verify.mjs` 的 redRun 归一化对转义双反斜杠路径不生效是仓库存量缺口（Critic 建议另开条目在 redRun 里脱敏），不属本分支范围。

### 5.4 合并演练（临时 worktree，2027-01-01，最终树重做）

- 位置：`C:\Users\<name>\AppData\Local\Temp\rehearse-hatchet-gap`（detached，main @ `b935e19`）；`git reset --hard main` 后 `git merge --no-ff feat/hatchet-gap-batch` → 干净合并，预演 merge commit `a7975ce`。
- 预演树上实跑：`node bin/100x.mjs validate --prose` → ok；`node --test test/mcp.test.mjs test/llms.test.mjs` → **27 pass**；`node scripts/build-claude-plugin.mjs --check` → current；`verify gaps` → 无本分支相关 NO RULE。
- 预演树 `verify status` 为 exit 1：**100 holds + 13 stale**；13 条 stale 全部来自 main 自己的 `feat/write-denied-hint` 合并（§7.3；main @ `b935e19` 同样 exit 1，不是本分支引入）；本分支三行（`mcp-envelope-per-call`、`mcp-install-merge`、`llms-covers-docs`）在预演树里是 `holds`。

### 5.5 独立 Critic 审查（只读 Explore 子代理，两轮）

- **第 1 轮**（审 `a7445bc` 树，结论 **Request Changes**）：
  - BLOCKER-1：`verify/red/mcp-install-merge.txt:76` 带本机用户路径 → `no-personal-paths` 红、全量 fast 2 失败。
  - MAJOR-1：`{"mcpServers": null}` 被 `data.mcpServers ?? {}` 静默接受并改写，与台账 property / CHANGELOG 的「非对象拒绝」相悖。
  - MINOR-1：`.mcp.json` 是目录时误报 Invalid JSON。MINOR-3：llms manifest 缺 label/title/description 会写 `undefined` 或裸 TypeError。MINOR-2：`mcp install --config` 透出 Node parseArgs 文案（与全库其它命令同一约定，接受）。NOTE：history 注记措辞、covers 未含依赖文件、首写会把既有 `.mcp.json` 重排为 2 空格缩进、`ORIGIN`/`BASE` 与 astro 配置重复、`generate()` 读 `../package.json`。
- **修复轮**：`f7e0d5c`（null 拒绝 / 目录报错 / checkManifest + 测试）、`5133eb9`（台账重跑 + red 用 TEMP 重定向重生成）。
- **第 2 轮复验**（审 `5133eb9` 树，结论 **Approve**）：实跑 `no-personal-paths` 3/3、`node --test test/mcp.test.mjs test/llms.test.mjs` 27/27、`validate --prose` ok、`verify status` exit 0（三行 holds）、eslint 0。BLOCKER-1、MAJOR-1、MINOR-1、MINOR-3、NOTE-1 关闭；NOTE-2/3/4/5 保留为笔记（不阻塞）；NOTE-6（直接调 `renderIndex` 不经过 `checkManifest`）与 NOTE-7（对接合并文档未提交——随后提交）为非阻塞观察。

### 5.6 未跑的项

- `npm run test:fast` 原样（默认并发）：known-issues 记本机默认并发会 OOM，全量用 `--test-concurrency=2` 跑（见 §5.1）。
- `node scripts/verify-e2e.mjs`（40 项 Playwright）：没有改交互 / 布局 / 可访问性（只多写了静态文件），`.agent/rules.md` §3.5 的站点最小验证是 build + verify-static，已跑；e2e 未跑。
- 真实 Claude Code 客户端未装（本机环境没有该客户端）：`.mcp.json` 形状按 Claude Code 的项目级 MCP 配置（`mcpServers` 顶层键），JSON 形状与合并行为有测试；真实客户端握手未测到（`--config` 同源逻辑此前由官方 `@modelcontextprotocol/sdk` 客户端测过，见 hexstrike 合并文档）。
- llms 文件的线上 URL（`https://lza6.github.io/100x-engineer-skill/docs/cli.md`）要等合并推送、站点重建后才可 200；合并前未验证。

## 6. 合并步骤（等用户指令后执行）

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git status --porcelain | grep -v '^??'          # 应为空：tracked 无未提交改动（未跟踪的 *参考的结果计划指南.md 不动）
git checkout main
git log --oneline -1                             # 记下当前 main HEAD（合并文档 §7 的预演对应 b935e19）
git merge-tree --write-tree --name-only feat/hatchet-gap-batch main   # 重跑预演：干净 → 单行树 id
git merge --no-ff feat/hatchet-gap-batch
# 合并后门禁（全部要 exit 0）
node bin/100x.mjs validate --prose
node --test test/mcp.test.mjs test/llms.test.mjs
node scripts/build-claude-plugin.mjs --check
npm run lint
node bin/100x.mjs verify status                  # 见 §7.3：main 自身的 13 条 stale 要先处理
cd site && npm run build && node scripts/verify-static.mjs
cd .. && X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
# 用户再指令「推送」后
git push origin main
# 清理
git worktree remove .worktrees/feat-hatchet-gap-batch
git branch -d feat/hatchet-gap-batch
```

- 合并不由分支作者在未获指令时做；上面的步骤在用户说「合并」后执行。
- 若 `git status` 显示并发会话的 tracked 改动，不要 checkout/merge 覆盖它——等它提交或改用临时 worktree 做 merge 再推。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `597e6c3`；比 §7.1 快照 `b935e19` 又前进 7 笔：write-denied-hint 合并、verify resync、品牌换标 + README 重写、compound-eval-isolation、startup-budget、pack-smoke、codex-security-gap-batch 合并与收尾）：`git merge-tree --write-tree --name-only feat/hatchet-gap-batch main` → 树 `14130042`、**exit 1：3 处追加型冲突**——`CHANGELOG.md`（两边 `[Unreleased] → 新增` 顶部追加）、`verify/ledger.tsv`（中段 main 侧各行的 checked_at/commit 被重跑更新过，分支改 `mcp-envelope-per-call` 的 covers 哈希并加 2 行）、`verify/history.tsv`（两边都追加——分支 28 行，10:39Z–12:14Z）。其余 13 个文件自动合并。
- 冲突解决：CHANGELOG = main 6 行在前 + 分支 2 行（`100x mcp install`、llms 副本）接后；ledger = 取 main 版块（保留其更新过的行），仅把 `mcp-envelope-per-call` 换成分支 resync 版（covers 哈希随 `lib/commands/mcp.mjs` + `test/mcp.test.mjs` 改动变），并追分支 2 个新行 `mcp-install-merge`、`llms-covers-docs`；history = main 128 行 + 分支 28 行按时间戳归并（156 行，两侧原有行序均为保序）。
- `git merge --no-ff feat/hatchet-gap-batch` → merge commit **`6667a50`**（父 `597e6c3` + `7b43550`；16 文件 +1196/−9）。
- 合并后补丁 **`c16f082`**（全量首跑抓到的真集成红）：`test/startup-modules.test.mjs` 的 defs↔模块一致性守卫报 `mcp` summary drift——分支把 `lib/commands/mcp.mjs` 的 summary 改成带 install 的文案，而 startup-budget 合入的 `lib/commands/defs.mjs:36` 还是旧文案 → 改 defs 第 36 行为新 summary（startup-modules + help + mcp 30/30）。
- 合并后门禁全绿：`test/mcp.test.mjs + test/llms.test.mjs` **27/27**；`validate` + `validate --prose` ok；`build-claude-plugin --check` current；`eslint . --ignore-pattern '.worktrees/**'` exit 0（`npm run lint` 的 2 个错仍只来自别会话 worktree 临时文件）；`verify status` exit 0（**113 holds + 6 waived，0 stale**——ledger 解冲突后的 covers 哈希与合并树一致）；`site` build 49 页 + `generate-llms: llms.txt + 44 markdown pages` + `verify-static` ok（48 路由 / 49 html / 2639 内链 / 0 锚点缺失）；全量 `npm run test:fast` **1252 tests / 1199 pass / 0 fail / 53 skipped**（251.0 s，exit 0；首跑 1 fail = 上面的 defs drift，修后重跑全绿）。
- 推送：`git push origin main`（`597e6c3` → `6667a50` → `c16f082` → 本文档标记提交 → 台账提交）。
- 站点：gh-pages 重建 `f7a5ead` → `d03de97` → `verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-hatchet-gap-batch`（junction 先拆）已删；分支 `feat/hatchet-gap-batch` 已删（was `7b43550`）。
- 未发版（main 仍 0.2.3；CHANGELOG 条目留在 `[Unreleased]`）。

## 7. 冲突预判（merge-tree 实测）

### 7.1 当前预演（2027-01-01，main @ `b935e199efb92e6befc7d76580c83dbc4458139b`）

```
$ git merge-tree --write-tree --name-only feat/hatchet-gap-batch main
04ab6f880a5fdec26ac2a8b8ce2759a5e3b17f6a
```

单行树 id、无冲突文件名列表 → **干净合并**。merge-base = `d4ff32d`。（修复轮 `f7e0d5c`+`5133eb9` 之后重测的结果；修复前同命令的树是 `600c12c`。）

### 7.2 main 在基线之后改了什么（为什么还是干净）

`git diff d4ff32d..main --stat`（实测）：

| 文件 | 变化 | 与本分支的关系 |
|---|---|---|
| `CHANGELOG.md` | ±1 行（`### 修复` 里的 denied-write 条目） | 本分支改的是 `### 新增` 顶部两条；不同区块，merge-tree 判无冲突 |
| `lib/errors.mjs` | +35 行（denied-write 提示） | 本分支只 import `badJson`/`CliError`，没改这个文件 |
| `lib/package-copy.mjs` | ±1 | 未触碰 |
| `test/errors.test.mjs` | +115 | 未触碰 |
| `分支对接合并/feat-write-denied-hint对接合并文档.md` | 新增 | 各自新增不同文件 |

### 7.3 main 现状的 13 条 stale（不是本分支引入，合并后要处理）

`main @ b935e19` 上 `node bin/100x.mjs verify status` 当前是 **exit 1**：13 条 stale，全部覆盖 `bin/100x.mjs` 与 `lib/package-copy.mjs`（`feat/write-denied-hint` 合并改了 `lib/package-copy.mjs` 后未 resync）：

`survives-wipe, no-cache-links, links-into-copy, copy-whole, clone-leaves-pkg, dry-run-writes-nothing, rerun-changes-nothing, uninstall-restores, ends-honestly, keeps-owners-files, writes-only-its-roots, failed-copy-leaves-old-install, uninstall-twice-changes-nothing`

- 预演合并树里同样是这 13 条（无新增 stale、无新增 broken）；本分支三行 holds。
- 合并后若对方会话还没 resync：由合并者按 `verify status` 的提示对每条 `100x verify run <id>` 然后 `100x verify sync <id> --note "…"`（或等 write-denied-hint 会话自己 resync，像 security-audit 那一轮 d07ecbb 那样）。
- 不要为了让 status 变绿去改本分支的台账行——13 条与本分支无关。

### 7.4 main 前进后的重跑义务

`main` 每前进一次（并发会话很多），合并前必须重跑 §7.1 的 `merge-tree` 命令：有冲突按输出逐文件整合（两边行都留），无冲突直接合并。合并不由分支作者自作主张。

## 8. 回滚

- **合并前**：`git branch -D feat/hatchet-gap-batch`；`git worktree remove .worktrees/feat-hatchet-gap-batch`。主分支零影响。
- **合并后**：`git revert -m 1 <merge-sha>`（一次撤掉 7 个 commit）；或按 commit 逐个：
  - `5133eb9`（台账重跑）→ `f7e0d5c`（Critic 修复）→ `a7445bc`（台账）→ `27bc2e6` → `0dc5a0c` → `edc60d0` → `5959d80`
  - 只退 llms：`git revert edc60d0 27bc2e6` + 台账里 `llms-covers-docs` 行（`100x verify retire llms-covers-docs --why "…"` 或 revert `a7445bc`）。
  - 只退 mcp install：`git revert 5959d80 0dc5a0c` + `mcp-envelope-per-call` 重新 run/sync + `mcp-install-merge` 行 retire。
- **行为层的回滚点**：
  - `100x mcp install` 写进用户项目的 `.mcp.json`：删掉该文件里的 `mcpServers.100x` 条目（文件本来就是用户项目自己的）；函数无全局状态。
  - 站点：`dist/` 是构建产物（gitignored），删 `dist/llms.txt` 与 `dist/**/docs/*.md` 无副作用，重建会再生成。
- 无数据库、无迁移、无配置键。

## 9. 上线注意

- **版本号不 bump**：`package.json` 仍是 0.2.3；`CHANGELOG.md` 的 Unreleased 两条在下次发版时改名进版本段并跑 `node scripts/release-check.mjs --tag v<版本>`。
- **文档站要重建**才看得到 llms 产物：`cd site && npm run build` 后 `dist/llms.txt` 与 `.md` 随站点文件一起上线；Pages 部署路径按现状（known-issues 2026-12-29 起：Actions 被禁期间是 gh-pages 分支 legacy 部署；若已恢复 workflow，push 后自动）。
- **npm 发布**：无需（本次没有发布面变化）。
- **技能 / 插件**：未动 `skills/`，`plugins/100x/` 无需重建。
- **无需数据迁移**，无需环境变量，无新依赖。
- 合并后 `verify status` 的 13 条 stale 按 §7.3 处理，别误记到本分支头上。

## 10. 已知限制

- **仅 Claude Code**：`100x mcp install` 只写 `.mcp.json`（Claude Code 项目级配置）。cursor（`.cursor/mcp.json`）、vscode（`.vscode/mcp.json`，形状不同：`servers` + `type:stdio`）、codex（`~/.codex/config.toml`）未实现（用户拍板 1 家最小实现）。
- **`.mcp.json` 的 `command` 是本机 node 绝对路径**（`process.execPath` + 仓库 `bin/100x.mjs`），与 `--config` 完全同源；换机器 / 换 node 路径要重跑 install。
- **llms 只在构建后存在**（`site/dist`，gitignored）；没有给 `verify-static.mjs` 加 llms 断言（避免给 `site/scripts/*.mjs` 再加一条台账义务），改由 `test/llms.test.mjs` 7 例覆盖（含「build 脚本接线」一条）。
- **4 个变异 survivor**（mcp 2 + llms 2）已逐条解释为等价编辑或在 pattern 范围外（§5.3）；未处理。
- 台账 covers 的范围是刻意的：`mcp-install-merge` 只 cover `lib/commands/mcp.mjs,test/mcp.test.mjs`（不含 `lib/mcp.mjs` 与 `lib/write-json.mjs`，否则变异会把无关的 server 代码算进这一行）；`llms-covers-docs` 只 cover `site/scripts/generate-llms.mjs`（不含 `site/package.json` 的 build 链断言）。依赖文件的漂移由测试 / CI 兜底，不触发这两行 stale（Critic NOTE-2）。
- `100x mcp install` 首次写入会把既有 `.mcp.json` 的空白格式归一为 2 空格缩进、去 BOM（键、值与顺序保留）——docs 的「原样保留」指键值不指字节格式（Critic NOTE-3）。
- `generate-llms.mjs` 的 `ORIGIN`/`BASE` 与 `site/astro.config.mjs` 的 `site`/`base` 各写一份（当前一致）；`generate()` 读 `site/../package.json`（仓库根包的 name/description）（Critic NOTE-4/5）。
- **e2e 40 项、真实 Claude Code 客户端、线上 URL 验证**未跑（§5.6）。
- **main 的 13 条 stale**（§7.3）不是本分支的问题，但会挡住合并后的 `verify status` 全绿，需要对方会话或合并者 resync。
- 生成器假设 `site/` 的上一级是仓库根（读 `../package.json`），与 `sync-content.mjs` 现有布局假设一致；移动站点目录需一并改。

---

## 附录：提交记录与相关文件

- 状态文件（主项目根，未跟踪）：`工作流引擎参考的结果计划指南.md`
- 分支新增/修改（15 个文件）：见 §3 表。
- 关键文件：
  - `lib/commands/mcp.mjs`（`install` 形式 + `install()`）
  - `site/scripts/generate-llms.mjs`（`buildLlms` / `generate` / `renderIndex` / `pagePath`）
  - `test/mcp.test.mjs`（+5 例，共 19 例）、`test/llms.test.mjs`（8 例）
  - `verify/ledger.tsv`（`mcp-install-merge`、`llms-covers-docs`、`mcp-envelope-per-call`）
  - `docs/cli.md`、`docs/cli.en.md`、`site/README.md`、`CHANGELOG.md`
- 预演 worktree（可删）：`C:\Users\<name>\AppData\Local\Temp\rehearse-hatchet-gap`

