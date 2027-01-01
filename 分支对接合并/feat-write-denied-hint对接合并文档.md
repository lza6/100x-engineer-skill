# feat/write-denied-hint 对接合并文档

> 分支：`feat/write-denied-hint`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-write-denied-hint`
> 基线：`main` @ `efed4e2`（`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`，2027-01-01）= merge-base = 分支创建时的 main HEAD
> 分支提交：见 §1 提交清单
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-01，merge commit `d18146e`）；origin/main 已推，worktree 与分支已清理；合并后追加的 Claude Code 沙箱适配 `b935e19` 见 §6 合并记录

---

## 0. 一两句话

**这份文档解决什么问题：** 100x 在"写不进去"（EACCES/EPERM/EROFS）时的报错只有一句通用话——「Work in a folder you can write to, or change who may write there.」——但对 100x 自己的全局目录（`~/.100x` 或 `X100_HOME`）这句话不成立（命令永远往那里写），在 Codex 沙箱里更是误导（沙箱只放行项目内的写入）。本分支让这条报错按原因分流：写 100x 自己的目录 → 指明 `X100_HOME` 逃生口；在智能体沙箱里（Codex 的 `CODEX_SANDBOX`，或 Claude Code 的 `CLAUDECODE` / `CLAUDE_CODE_SANDBOXED`——Claude Code 适配为合并后按用户要求追加 `b935e19`）→ 指明在自己的终端重跑一次；其余情况一字不动。设计取自参考仓库 `pbakaus/impeccable` 新落地的 "Blocked by Codex's sandbox"（检测宿主沙箱环境变量 → 只改文案不改契约 → 给一条能照做的修复）。

**照它做完（合并 + 复跑门禁）能得到什么：** 写 `~/.100x`（`100x finish` 的 run 记录、`100x install` 的 config.json / 锁）或在 Codex 沙箱里跑 `100x install`（写 `~/.agents/skills` 等 home 配置目录）被拒时，stderr 从一条照做无效的通用句变成一条能照着做的修复指令（设 `X100_HOME`，或在终端重跑）；对既有行为零改动——exit code、`--json` 输出、其他错误的文案全部不变，无新依赖。

### 前后对比

| 维度 | 合并前（main @ `efed4e2`） | 合并后（本分支） |
|---|---|---|
| 写 `~/.100x` 被拒（如 `100x finish` 记 `runs.jsonl`） | `100x: cannot write C:\Users\you\.100x\runs.jsonl. It is read-only for you. Work in a folder you can write to, or change who may write there.` | `100x: cannot write C:\Users\you\.100x\runs.jsonl. It is read-only for you. 100x keeps this folder for itself: set X100_HOME to a folder you can write to.`（若 `CODEX_SANDBOX` 置位再追加：` Codex runs commands in a sandbox; run this once in your own terminal.`） |
| Codex 沙箱里 `100x install` 写 `~/.agents/skills` 被拒（非 globalDir 路径） | `100x: cannot write C:\Users\you\.agents\skills. It is read-only for you. Work in a folder you can write to, or change who may write there.`（"换个目录"对安装器无意义） | `100x: cannot write C:\Users\you\.agents\skills. It is read-only for you. Codex runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again.` |
| `npx` 安装的 lock 失败（`package-copy.mjs:193` 包装行，自带 `--home` 出路） | `…could not start the install in …: cannot write … Work in a folder you can write to, or change who may write there. Nothing was changed. Name another folder with --home.` | 无沙箱：**与合并前逐字相同**（`{ wayOut: false }` 压掉 own 的 X100_HOME 提示，一路一出口）；`CODEX_SANDBOX` 置位：中间句换成沙箱归因（`Codex runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again.`），仍无 `writable`、无 `X100_HOME` |
| 其他目录被拒（无沙箱；例如项目内只读文件） | 通用句 | 通用句（**不变**） |
| `lib/errors.mjs` | 16 行，无 import | 41 行：`node:path` + `./paths.mjs`，`inOwnFolder` 判据 + `plainMessage` 三分支（含 `{ wayOut }` 选项）+ 空 `X100_HOME` 守卫 |
| `lib/package-copy.mjs` | `plainMessage(error)`（:193） | 同处改传 `{ wayOut: false }`（1 行） |
| `test/errors.test.mjs` | 4 例 | 12 例（+8：own 三码逃生口 / own+沙箱 / 沙箱+非 own 即 install 路径 / 其余不变 / 兄弟前缀不命中 / 空 X100_HOME / 无 path → here / wayOut:false 不叠加出路） |
| `CHANGELOG.md` | — | Unreleased·修复 一节 +1 条 |
| exit code / `--json` / 依赖 / CLI 命令数 / 技能文本 | — | **全部不变**（零依赖、零命令面变化） |

### 优点

- 报错从"换目录"变成"照做即修"：`X100_HOME` 是 100x 自己已有的逃生口（`lib/paths.mjs:28`，文档于 `docs/install.md:91`），此前只在 `lib/seal.mjs:27` 的签名密钥报错里出现过一次；现在全局目录写失败都会指向它（`set X100_HOME to a folder you can write to.`——与 seal 同一逃生口概念，但避开 `writable` 字样，守住既有测试 `test/install-npx.test.mjs:278` 的 'the way out is said once' 断言）。
- 沙箱归因只认一个环境信号 `CODEX_SANDBOX`（Codex 给沙箱内命令设的环境变量；参考仓库同款判定用 `CODEX_SANDBOX` + `CODEX_SANDBOX_NETWORK_DISABLED`）：是环境事实不是猜测。文案正好按「(own?, sandbox?)」四象限枚举，无模糊判断。
- 契约零变化：`plainMessage` 只用于人类可读 stderr（`bin/100x.mjs:6`）；exit code、`--json` 输出、machine-readable 面都不动。`package-copy.mjs` 里 `plainMessage(error).replace(...)` 的嵌套照旧成立（仍返回字符串、仍以句号收尾）；其中 `:193` 的 lockInstall 包装自带 `--home` 出路，改传 `{ wayOut: false }`——own 的 X100_HOME 提示被压掉（避免与 `--home` 打架），**沙箱归因句保留**（解释原因，不构成第二出路）；无沙箱时该行与合并前**逐字相同**。
- 覆盖两条真实触发路径，一个出口修两处：globalDir（`100x finish` → `lib/finish.mjs:394` → `lib/registry.mjs:9,18` 写 `~/.100x/runs.jsonl`；`100x install` 写 `~/.100x/config.json` 与 `install.lock`）与 install 写 home 配置目录（`lib/install.mjs` 的 ensureDir `mkdirSync`、`makeLink`/`writeLauncher`、`file()` 写 config.json）——都冒泡到 `bin/100x.mjs:6` 的同一出口（`lib/commands/install.mjs` 内层无 catch，已核实）。
- 测试确定性：新用例用 `withEnv` 显式设置/清除 `X100_HOME`/`CODEX_SANDBOX` 并在 finally 恢复；外层环境带 `CODEX_SANDBOX=1` 或 `X100_HOME=…` 时实测 12/12 仍过（见 §5）。
- 无循环依赖：`errors.mjs → paths.mjs` 单向（paths.mjs 只 import `node:fs/os/path/url`）。
- 既有断言面兼容：原第 7–13 行是 `assert.match` 前缀 + `doesNotMatch(code)`——三个分支都以 `cannot write … It is read-only for you.` 开头，原 4 例零改动全过。

### 缺点

- "Codex 沙箱会挡住 `~/.100x` 写入"这一触发场景是 **INFERENCE**（中高置信度）：用户拍板不做真实 Codex 实验；依据是 Codex `workspace-write` 沙箱语义（可写根 = 项目 + tmp）与参考仓库同款判定。文案改动本身无论如何都零回归，所以这项不确定性不影响合并。
- 只按 `CODEX_SANDBOX` 一个环境变量归因：其他 harness 的沙箱/只读环境不认识；它们会落回「own 目录 → X100_HOME 逃生口」（若写 globalDir）或原通用句（其他路径）。
- install 用**事件流**报告的 `blocked` 行（`lib/install.mjs` 的 `note('link','blocked',…)`）未改文案：它们本来就可操作（"a real folder in the way…" 等），且沙箱下 install 会先在 `ensureDir` 的 `mkdirSync` 抛错（走 `plainMessage`），走不到这些行（见 §10）。
- 未做真实 Codex 沙箱端到端验证（用户拍板；§10 列了最小实验命令备查）。
- Windows 路径比较做了大小写折叠（`process.platform === 'win32'`），POSIX 按原样大小写敏感；未做 realpath 归一（`error.path` 是代码构造时传的同一字符串，前缀比较不需要解符号链接）。

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**：分支工作全部完成（实现 + 测试 + CHANGELOG + 本文档 + 本地验收 + Critic），停在合并门。Phase A 复核结论 = P0/P1 无项，唯一批次 B-P2-3（P2）已在本分支实施。从这扇门到「全部完成」是一条直线：用户「合并」→ 合并预演 → merge → 复跑门禁 → 推送 → 清理 → 收尾记录。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 | 状态 |
|---|---|---|---|---|---|
| 1 | B0 拍板 | 用户 | 2027-01-01 消息 + AskUserQuestion 两问答复（不做实验；install 一并纳入） | 指令到达 | **DONE** |
| 2 | 开分支 + worktree | 执行者 | `git worktree add .worktrees/feat-write-denied-hint -b feat/write-denied-hint main`（基线 `efed4e2`） | worktree 就绪 | **DONE** |
| 3 | 改前基线 | 执行者 | worktree：`node --test test/errors.test.mjs`（4/4）、`node bin/100x.mjs validate`（ok） | 基线绿 | **DONE** |
| 4 | 实现 + 测试 + CHANGELOG | 执行者 | `lib/errors.mjs`（+`inOwnFolder` + 三分支 + `{ wayOut }` 选项）、`lib/package-copy.mjs:193`（`{ wayOut: false }`）、`test/errors.test.mjs`（+8 例）、`CHANGELOG.md`（Unreleased·修复 +1） | §3 的 diff | **DONE** |
| 5 | 定向验证 | 执行者 | `node --test test/errors.test.mjs` 12/12；`CODEX_SANDBOX=1` 与 `X100_HOME=…` 外层环境下仍 12/12；`validate` / `validate --prose` ok；eslint 改动文件 exit 0；`npm run test:fast` 见 §5（6 fail 纯环境，§10 有基线对照） | 见 §5 | **DONE** |
| 6 | 独立 Critic | 只读子代理 | Round 1 Request Changes（1 BLOCKER + 1 MAJOR + 2 MINOR）→ 修复 `c4adf00` → Round 2 Approve（新提 1 MINOR：`wayOut:false` 连沙箱句也压掉了）→ 修复 `58d5957` | 见 §5 Critic 行 | **DONE** |
| 7 | Critic 修复 | 执行者 | Round 1：CI 断言（去 `writable`）、一路一出口（`wayOut:false`）、空 `X100_HOME` 守卫、测试边界；Round 2：`wayOut:false` 只压 own 提示、沙箱句保留 | findings 全关 | **DONE**（无未关闭项） |
| 8 | 分支本地提交 | 执行者 | 分支上 4 个 commit：`33d7d13` + `c4adf00` + `58d5957` + 本文档 | §1 提交清单 | **DONE** |
| 9 | 等用户「合并」指令 | 用户 | 一句话 | 指令到达 | **DONE**（2027-01-01 用户明示「合并」） |
| 10 | 合并预演 + merge | 执行者（受指令） | `git merge-tree --write-tree --name-only feat/write-denied-hint main` → `git merge --no-ff feat/write-denied-hint` → 解冲突（§7 预期无）→ commit | merge commit 生成 | **DONE**（merge `d18146e`，预演树 `6bfcf0e3` exit 0 零冲突） |
| 11 | 合并后门禁 | 执行者 | `node bin/100x.mjs validate`；`validate --prose`；`npm run lint`；`node --test test/errors.test.mjs`；`npm run test:fast`；`node scripts/readme-message.mjs --check` | 全绿 | **DONE**（见 §6 合并记录） |
| 12 | 推送 | 执行者（受指令） | `git push origin main`；确认 gh-pages 状态（未动 `site/`，无需重建文档站） | push 成功 | **DONE** |
| 13 | 清理 | 执行者 | `git worktree remove .worktrees/feat-write-denied-hint`；`git branch -d feat/write-denied-hint` | worktree / 分支移除 | **DONE**（junction 先拆） |
| 14 | 收尾记录 | 执行者 | 状态文件 `设计品味参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | 状态文件更新 | **DONE** |
| 15 | **全部完成** | - | - | 步骤 10–14 完成；无未关闭 BLOCKER/MAJOR | **DONE** |

规则：P0/P1 无项 → 无跳过问题；批次不混无关重构；未获批准的事不做（版本 bump、发版）；若 main 在分支存续期间前进，合并前重跑 §7 的 merge-tree 预演并按实测结果处理；合并不由分支作者自行执行——等用户明确指令。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 同名副本 `.worktrees\feat-write-denied-hint`）
- 分支：`feat/write-denied-hint`（worktree `.worktrees/feat-write-denied-hint`，被 `.git/info/exclude` 忽略）
- 基线 / merge-base：`efed4e2`（= 分支创建时的 main HEAD，2027-01-01 15:13:25，`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`）
- 分支 commit：见下方「提交清单」
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-01，merge commit `d18146e`；origin/main 已推）

### 提交清单

| # | commit | 内容 |
|---|---|---|
| 1 | `33d7d13` | `fix(errors): name the way out of a denied write in 100x's own folder, and the Codex sandbox` —— 实现批：`lib/errors.mjs`、`test/errors.test.mjs`、`CHANGELOG.md`（3 files changed, 71 insertions(+), 1 deletion(-)） |
| 2 | `c4adf00` | `fix(errors): say the way out once per message, and an empty X100_HOME is nobody's folder` —— Critic Round 1 修复：own 文案去 `writable`、`{ wayOut }` 选项 + `package-copy.mjs:193` 传 `{ wayOut: false }`、空 `X100_HOME` 守卫、测试边界扩到 12 例（3 files changed, 47 insertions(+), 11 deletions(-)） |
| 3 | `58d5957` | `fix(errors): keep the sandbox line when the caller names another way out` —— Critic Round 2 修复：`wayOut:false` 只压 own/X100_HOME 提示，沙箱归因句保留（npx lockInstall 路径在沙箱下能说明原因）；同步测试（2 files changed, 12 insertions(+), 5 deletions(-)） |
| 4 | `139c1d4` | `docs(handoff): add the feat/write-denied-hint merge document` —— 本文档（235 行） |
| 5 | 本提交 | `docs(handoff): refresh the merge-tree preview against main d4d2a05` —— main 前移后的 §7 复演更新（README 要求 main 前进即重演） |

---

## 2. 背景与验收范围

- Phase A 复核（`设计品味参考的结果计划指南.md`，复核轮 2027-01-01）结论：参考仓库 `pbakaus/impeccable` 从 `98b3a9d` 到 `e614994` 的 20 个新提交里落地了 "Blocked by Codex's sandbox"（`crates/account/src/codex.rs` + launcher `codex_blocked()` + CLI-CONTRACT 节）；对照主项目，`lib/errors.mjs:13` 的通用句对 globalDir 写失败不成立（`lib/registry.mjs:9,18` + `lib/finish.mjs:394` 写 `~/.100x/runs.jsonl`）、不提 `X100_HOME`、不区分 Codex 沙箱 → 唯一差距，立 **B-P2-3**（P2，L1）。
- 用户拍板（2027-01-01）：
  1. AskUserQuestion「Codex 实验」→ **不做实验，按推断实施**（触发场景保持 INFERENCE 标注）；
  2. AskUserQuestion「install 路径」→ **一并纳入**（install/链接失败写 home 配置目录也走同一套提示）；
  3. 文字指令：开新分支 `feat/write-denied-hint` 实施 → 本地验收 → 在本目录写对接合并文档（越详细越好，含一两句话总结 / 优缺点 / 前后对比）→ 等用户指令再合并进 main。
- 批准范围（本分支全部改动）：
  1. `lib/errors.mjs`：`import path` + `import { globalDir } from './paths.mjs'`；`inOwnFolder(file)` 判据（Windows 大小写折叠、空 `X100_HOME` 守卫）；`plainMessage(error, { wayOut })` 的三分支 + own+sandbox 追加句（见 §4 全文案）。
  2. `lib/package-copy.mjs:193`：lockInstall 失败包装自带 `--home` 出路，改传 `plainMessage(error, { wayOut: false })`（1 行）。
  3. `test/errors.test.mjs`：`withEnv` 助手（设置/清除并在 finally 恢复）+ 8 个新用例（共 12 例）。
  4. `CHANGELOG.md`：Unreleased·修复 一节 +1 条。
  5. 本文档（随分支提交）。
- 不在范围内（明确不做）：真实 Codex 沙箱实验；install 事件流 `blocked` 行的文案；其他 harness 的沙箱归因；任何 exit code / `--json` / 数据格式变化；verify 台账行（纯文案、无 guard 语义变化，参照 feat/test-select 同例）。
- 验收标准 → 证据映射见 §5。

---

## 3. 改动总览

`git diff --shortstat efed4e2..58d5957`：**4 files changed, 116 insertions(+), 3 deletions(-)**（实现批 + 两轮 Critic 修复批）。

- `lib/errors.mjs`（+27/−2，16 → 41 行）：`import path` + `import { globalDir } from './paths.mjs'`；`inOwnFolder(file)` 判据（含空 `X100_HOME` 守卫）；`plainMessage(error, { wayOut = true } = {})` 的分支与文案。
- `lib/package-copy.mjs`（+1/−1）：`:193` 传 `{ wayOut: false }`。
- `test/errors.test.mjs`（+87，28 → 115 行）：`withEnv` 助手 + 8 个新用例（共 12 例）。
- `CHANGELOG.md`（+1）：Unreleased·修复 一节首条。
- 文档提交（本提交）：`分支对接合并/feat-write-denied-hint对接合并文档.md` 新增（其余为 0 行）。
- 无删除文件；无新增依赖；无生成物；无 lockfile / workflow 变化。

---

## 4. 行为变更面

**用户可见变化（仅 stderr 人类可读文案，全部在 `plainMessage` 的 EACCES/EPERM/EROFS 分支内）：**

1. 目标在 100x 自己的目录（`~/.100x` 或 `X100_HOME`）：
   `cannot write <path>. It is read-only for you. 100x keeps this folder for itself: set X100_HOME to a folder you can write to.`
   （`CODEX_SANDBOX` 置位时再追加：` Codex runs commands in a sandbox; run this once in your own terminal.`）
2. 目标不在 own 目录、`CODEX_SANDBOX` 置位（例如 install 写 `~/.agents/skills`、`~/.local/bin`）：
   `cannot write <path>. It is read-only for you. Codex runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again.`
3. 其余（不在 own 目录、无沙箱）：**一字不变**——`cannot write <path>. It is read-only for you. Work in a folder you can write to, or change who may write there.`

**例外与守卫**：①调用方给 `{ wayOut: false }` 时不加 own/X100_HOME 提示（`lib/package-copy.mjs:193` 的 lockInstall 包装自带 `--home`，无沙箱时该行与合并前逐字相同），**沙箱归因句仍保留**（`CODEX_SANDBOX` 置位时该行中间是沙箱句 + 包装层 `--home`）；②`X100_HOME=''`（shell 残留空串）不视为 own 目录（回退通用句/沙箱句）；③缺 `error.path` 时以 `here` 占位且不判 own。

**不变清单**：CLI 命令数（30）不变；技能文本（48 md）不动；无配置键；无数据格式；doctor 无变化；`verify/ledger.tsv` 不加行；`--json` 输出面不变；exit code 不变（仍 1）；无新依赖（只 import `node:path` + 仓库内 `./paths.mjs`，已核实无循环依赖）。

**调用点（`rg plainMessage`）**：`bin/100x.mjs:6`（stderr 出口，所有命令共用）、`lib/package-copy.mjs:86`（默认，copy 失败未给过出路 → 保留提示）、`lib/package-copy.mjs:193`（`{ wayOut: false }`，包装层自带 `--home` 出路 → 不叠加，行文案与合并前逐字相同）。两处 `.replace(/\.?$/, '.')` 嵌套照旧成立（返回值仍以句号收尾）。

**兼容性 / 迁移**：无迁移。既有断言面：`test/errors.test.mjs:7-13`（`assert.match` 前缀 + `doesNotMatch(code)`）三个分支都以同一前缀开头 → 原 4 例零改动全过；外层环境带 `CODEX_SANDBOX`/`X100_HOME` 时由 `withEnv` 用例自证确定性（§5）。

---

## 5. 验收证据

全部在 worktree `feat/write-denied-hint`（基线 `efed4e2`）实际运行，2027-01-01：

| 项 | 命令 | 结果 |
|---|---|---|
| 改前基线（测试） | `node --test test/errors.test.mjs` | 4 tests / 4 pass / 0 fail |
| 改前基线（门禁） | `node bin/100x.mjs validate` | `validate ok` |
| 改后定向（验收 1–4 + 修复后边界） | `node --test test/errors.test.mjs` | **12 tests / 12 pass / 0 fail**（原 4 + 新 8） |
| 外层 `CODEX_SANDBOX=1` 干扰 | `$env:CODEX_SANDBOX='1'; node --test test/errors.test.mjs` | 12/12 pass（确定性） |
| 外层 `X100_HOME` 干扰 | `$env:X100_HOME=<tmp>; node --test test/errors.test.mjs` | 12/12 pass（确定性） |
| CI 阻断断言模拟（只读 `node -e`，按 `package-copy.mjs:193` 拼整行，`error.path = ~/.100x/install.lock`，`plainMessage(err, { wayOut: false })`） | 无沙箱 | 整行与合并前逐字相同：`writable? false`（`test/install-npx.test.mjs:278` 的 `doesNotMatch /writable/` 满足）；单行正则 `/^100x: could not start the install in \S+\.100x: .* Nothing was changed\. Name another folder with --home\.$/` → `true` |
| 同上，`CODEX_SANDBOX=1` | 沙箱态 | 中间句为沙箱归因：`mentions Codex? true`、`mentions X100_HOME? false`、`writable? false` |
| 门禁 | `node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose` | `validate ok`；`validate ok. prose lint ok` |
| Lint | `node node_modules/eslint/bin/eslint.js lib/errors.mjs lib/package-copy.mjs test/errors.test.mjs` | exit 0 |
| 全量快车道 | `npm run test:fast`（最终 tip `58d5957`，等同机竞争测试退出后干净重跑） | **1177 tests / 1118 pass / 6 fail / 53 skip**——6 fail = 与首跑（1173/1114/6/53）完全相同的既有环境失败集合（`install.sh` ×2、`release-provenance`、`trust-scorecard`、`verify` ×2，见 §10）；较首跑多出的 4 个 pass = 测试 8 → 12 例。备注：中途有一次 71-fail 的跑被同机其他会话的并发 test 套件争抢污染（CLI 子进程输出为空/JSON 截断），隔离复跑 `test/config.test.mjs test/errors.test.mjs` 42/42 通过，等竞争进程退出后本行为干净结果 |
| 独立 Critic Round 1（只读子代理，`Explore`） | 审 `33d7d13` diff 六方面 | **Request Changes**：1 BLOCKER（`test/install-npx.test.mjs:278` 的 `doesNotMatch /writable/` 会在 ubuntu CI 变红；本机 Windows 该测试 skip 所以 test:fast 抓不到）+ 1 MAJOR（`package-copy.mjs:193` 包装层已给 `--home`，新句又叠加 2 条出路）+ 2 MINOR（`X100_HOME=''` 把 cwd 树误判 own；测试缺 EPERM / 无 path / 兄弟前缀边界）+ 3 NOTE（记录） |
| Critic 修复（Round 1） | commit `c4adf00` | 文案去 `writable`；`{ wayOut }` 选项 + `:193` 传 `{ wayOut: false }`（一路一出口）；`inOwnFolder` 空 `X100_HOME` 守卫；测试 8 → 12 例 |
| 独立 Critic Round 2（同一子代理复验） | 审 `c4adf00` | **Approve**：Round 1 四发现全关（附复验实测：CI 整行与基线文案相同、无第二出路、空 `X100_HOME` → 通用句、12/12 × 4 种 env 组合）；新提 1 MINOR（`wayOut:false` 把沙箱句也一并压掉 → lockInstall 路径在沙箱下也没有归因句，与「install 一并纳入」的方向不符）+ 1 NOTE（提示 worktree 有游离文件，已核实不存在） |
| Critic Round 2 修复 | commit `58d5957` | `wayOut:false` 只压 own/X100_HOME 提示；沙箱归因句保留（lockInstall 行在 `CODEX_SANDBOX` 置位时显示沙箱句 + 包装层 `--home`）；测试同步（12 例） |
| git | `git status --short`（worktree，提交后） | clean（分支 tip = 本提交） |

未跑的项与原因：真实 Codex 沙箱端到端（用户拍板不做实验，§10）；`npm test` 全量（`test:fast` 之外的真浏览器用例，本改动不涉浏览器面，未跑）。

---

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

用户明示「合并」后，由执行者（非分支作者自动）在主 checkout 执行（已执行，记录见本节末）：

1. 确认主 checkout 状态：`git -C <repo> status --short`（应只有既有 untracked 指南；无 `M`）；`git -C <repo> log -1 --oneline` 记下当时 main HEAD。
2. 预演：`git -C <repo> merge-tree --write-tree --name-only feat/write-denied-hint main`（结果与 §7 对照；若 main 已前移则重跑并按实测处理）。
3. 合并：`git -C <repo> merge --no-ff feat/write-denied-hint -m "Merge feat/write-denied-hint: name the way out of a denied write"`（若冲突：按 §7 指引解，`git add` 后 `git commit`）。
4. 合并后门禁（全部在 main checkout）：`node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose`；`npm run lint`；`node --test test/errors.test.mjs`；`npm run test:fast`（6 个既有环境 fail 与基线同，不算回归）；`node scripts/readme-message.mjs --check`。
5. 推送：`git push origin main`（受用户指令）；观察 gh-pages（未动 `site/`，无需重建）。
6. 清理：`git worktree remove .worktrees/feat-write-denied-hint`；`git branch -d feat/write-denied-hint`。
7. 收尾：状态文件 `设计品味参考的结果计划指南.md` 标「已合并」+ merge commit；ICM store。

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `d4ff32d` = origin/main 同点；比 §7 快照 `d4d2a05` 又前进 security-audit 合并两笔，冲突面不变）：`git merge-tree --write-tree --name-only feat/write-denied-hint d4ff32d` → 树 `6bfcf0e39d12`、**exit 0，零冲突**。
- `git merge --no-ff feat/write-denied-hint` → merge commit **`d18146e`**（父 `d4ff32d` + `d017cbe`；5 文件 +356/−3：`lib/errors.mjs`、`lib/package-copy.mjs`、`test/errors.test.mjs`、`CHANGELOG.md`、本文档）。
- **合并后用户追加要求：沙箱归因别只认 Codex，Claude Code CLI 同样适配** → `b935e19` `feat(errors): the denied-write hint names the Claude Code sandbox too`（3 文件 +44/−7）：`lib/errors.mjs` 新增 `sandboxHost()`——`CODEX_SANDBOX` → Codex；`CLAUDECODE` / `CLAUDE_CODE_SANDBOXED` → Claude Code；两者同置位时 Codex 优先（前者是「本命令在沙箱里跑」的显式标记，`CLAUDECODE=1` 只是 Claude Code Bash 子进程标记）。`test/errors.test.mjs` 12→15 例：`withEnv` 默认剥掉 `CLAUDECODE`/`CLAUDE_CODE_SANDBOXED`（在 Claude Code 会话里跑测试不串味），+3 例（own 路径 + CLAUDECODE 说 Claude Code 且无 X100_HOME/Codex；install 路径 + CLAUDECODE；`CLAUDE_CODE_SANDBOXED` 单独命中 + 双置位时 Codex 胜）；`CHANGELOG.md` 条目同步补 Claude Code 说法。依据：Claude Code 的 Bash 工具子进程带 `CLAUDECODE=1`（本会话 env 实测）；`CLAUDE_CODE_SANDBOXED` 是 Claude Code 的沙箱环境标志（其 trust gate 读取）；Claude Code 自带沙箱 spawn 时不向子进程导出额外沙箱标记，故以 `CLAUDECODE` 为实用触发。
- 合并后门禁：`validate` ok；`validate --prose` ok；`npx eslint .` exit 0；`node --test test/errors.test.mjs` **15/15**；`node scripts/readme-message.mjs --check` ok。全量 `npm run test:fast` 首轮 **1216 / 1161 pass / 2 fail / 53 skip**——两个 fail 同根因：本文档 §0 前后对比表的示例路径把占位用户名写成单个 `x`（`C:\Users\<x>\…`），不在 `test/no-personal-paths.test.mjs` 的占位符白名单（`example/me/user/you/…`）→ 命中 2 行；`test/test-select.test.mjs` 的 `--run` 用例是它的下游（子进程跑同文件拿 exit 1）。占位用户名 4 处改 `x`→`you`（`C:\Users\<x>\` → `C:\Users\you\`）后两文件 **16/16 pass** → 全量复跑 **1216 tests / 1163 pass / 0 fail / 53 skipped**（404.8 s，exit 0）。
- 台账 resync（合并后首跑 `verify status` 才暴露，分支验收没跑过它）：`lib/package-copy.mjs:193` 那一行改动让 13 行 install-lifecycle 台账 stale（`survives-wipe`、`no-cache-links`、`links-into-copy`、`copy-whole`、`clone-leaves-pkg`、`dry-run-writes-nothing`、`rerun-changes-nothing`、`uninstall-restores`、`ends-honestly`、`keeps-owners-files`、`writes-only-its-roots`、`failed-copy-leaves-old-install`、`uninstall-twice-changes-nothing`）。`verify/lifecycle.mjs` 是 POSIX 检查（脚本自述 "assumes macOS or Linux paths, no Windows"：Windows 上 `~/.local/bin/100x` 是 sh launcher 文本，`node <launcher>` 解析失败、`realpathSync` 也不落在 `pkg` 下，结构性 fail）→ 在 WSL（Ubuntu，node 22.23.2）跑满量搜索 **1884 步 78.4 s，0 失败**（1482 个 install 状态 / 108 次 doctor）→ 13 行逐个 `verify run`（holds，缓存命中 ~1 s）+ `verify sync --note` → `b29f93f` → `verify status` exit 0（111 holds + 5 waived，0 stale）。
- 推送：`git push origin main`（`d4ff32d` → `d18146e` → `b935e19` → `b29f93f` → 本文档标记提交 → 台账提交）。
- 站点：未动 `site/` 或被站点同步的 docs（改动仅 `lib/`、`test/`、`CHANGELOG.md`、`分支对接合并/`）→ gh-pages 不重建。
- 清理：worktree `.worktrees/feat-write-denied-hint` 已删（node_modules junction 先拆）；分支 `feat/write-denied-hint` 已删（was `d017cbe`）。
- 未发版（main 仍 0.2.3；CHANGELOG 条目留在 `[Unreleased]`）。

---

## 7. 冲突预判

实测（2027-01-01，分支 tip `139c1d4`）：

```
$ git merge-tree --write-tree --name-only feat/write-denied-hint main
ae67ae3d1752c71346c8d42675638798b38b90b7
（exit 0，无冲突文件名输出）
```

- 首次复演（分支 tip `58d5957`，main = `efed4e2`）→ tree `419d3e2e…`，无冲突；
- 文档提交后（tip `139c1d4`，main = `efed4e2`）→ tree `ae67ae3d…`，无冲突；
- main 被并发会话前移到 `d4d2a05`（merge feat/pstack-gap-batch）后复演 → **仍是 `ae67ae3d…`，无冲突**（两分支改动面不相交）。

**结论：无冲突**。本分支只改 4 个 main 未并行触碰的文件（`lib/errors.mjs`、`lib/package-copy.mjs`、`test/errors.test.mjs`、`CHANGELOG.md`，均为局部小改）+ 新增 `分支对接合并/` 下一个唯一命名的文档（本提交，纯新增，无冲突面）。唯一可能的撞点 = `CHANGELOG.md` 的 Unreleased·修复 一节（并发分支若也在那节加条目）：按附注 merge 常规——两条都保留、按时间/批次顺序排；上面的 merge-tree 预演显示当前 main 无此冲突。若合并时 main 已前进（并发会话持续在提交），**以合并当时重新执行的 merge-tree 输出为准**，本行只是 2027-01-01 的实测快照。

---

## 8. 回滚

- 合并前（放弃分支）：`git worktree remove --force .worktrees/feat-write-denied-hint && git branch -D feat/write-denied-hint`（无任何 main 侧影响）。
- 合并后（单 merge commit）：`git revert -m 1 <merge-sha> && git push origin main`。
- 或只回滚实现：`git revert 58d5957 c4adf00 33d7d13`（三个实现 commit 一并撤，保留本文档）。
- 分类：纯文案函数 + 测试 + CHANGELOG；无数据、无配置、无迁移，回滚零副作用。

---

## 9. 上线注意

- 版本号不 bump：非 release 批次（发版由维护者另行 `release-check`）。
- `site/` 未动 → 文档站无需重建；gh-pages 不受影响。
- 无新依赖、无 lockfile 变化、无 workflow 变化。
- 推送后跑一次 `node scripts/readme-message.mjs --check` 确认 README 未受影响（README 由 `readme.spec.json` 守卫，本次未改）。
- 提醒：本机 `npm run test:fast` 有 6 个既有环境失败（§10），合并后门禁的「绿」口径 = 1114+ pass、6 fail 与基线完全一致、无新增 fail。

---

## 10. 已知限制

1. **触发场景是 INFERENCE**：Codex `workspace-write` 沙箱挡住 `~/.100x` 写入这一路径，依据 = Codex 沙箱语义 + 参考仓库同款判定（`CODEX_SANDBOX` 下写 lock 被拒即 PermissionDenied）；用户拍板不做真实实验。最小实验命令（备查）：在装有 codex 的机器上 `codex exec --sandbox workspace-write "node bin/100x.mjs finish …"` 或在沙箱内跑任一写 `~/.100x` 的命令，观察是否落到新文案。
2. **只认 `CODEX_SANDBOX` 一个信号**：其他沙箱/只读环境不归因（写 globalDir 仍会得到 own 分支的 X100_HOME 逃生口句；写其他目录仍是原通用句）。
3. **install 事件流 `blocked` 行未改**：`lib/install.mjs` 的 `note('link','blocked',…)` 文案保持原样（它们本就说明原因与做法）；沙箱下 install 会先在 `ensureDir` 的 `mkdirSync` 抛错走 `plainMessage`，到不了这些行。
4. **`test:fast` 本机 6 个既有环境失败**（与本分支无关，干净基线上逐一复现）：`test/install-npx.test.mjs:133` 与 `test/install.test.mjs:341`（Windows 下 `scripts/install.sh` 调用 `dirname` 不在 PATH）；`test/release-provenance.test.mjs:15`（temp 目录 rmSync EPERM）；`test/trust-scorecard.test.mjs:118`（Windows `tar` 读 `\\.\tape0`）；`test/verify.test.mjs:216,294`（本机 git/系统环境差异）。合并后的「门禁绿」按与基线同集合判定。
5. **未加 verify 台账行**：纯报错文案，无 guard/状态语义变化（参照 feat/test-select 批次同样未加）。
6. **路径归一**：Windows 做大小写折叠；不做 realpath 归一（`error.path` 与 `globalDir()` 是同一构造链的字符串，前缀比较足够）。POSIX 按大小写敏感原样比较。
7. **`lib/seal.mjs:27` 的消息未统一**：它本就自带 X100_HOME 提示（含 `(${error.code})` 细节），保持原样，不在本批范围。
8. **POSIX-only 的 CI 守卫测试本机跑不到**：`test/install-npx.test.mjs:267`（'a home folder that cannot be written…'，含 `doesNotMatch /writable/` 的 'the way out is said once' 断言）在 Windows 被 `skip: NO_MODE_BITS` 跳过——Round 1 的 BLOCKER 正是它。本机以 ①消息拼装模拟（§5 的「CI 阻断断言模拟」行，`writable? false` + 原单行正则 true）②该测试断言代码逐行核对 代替实跑；**最终以合并后 ubuntu CI（Node 22/24）为准**。
9. **`CODEX_SANDBOX` 只要非空即视为置位**（`Boolean(process.env.CODEX_SANDBOX)`）：若 Codex 会把该变量设成 `"0"`/`"false"` 等假值字样，会被误判；按参考仓库同款判定（同样只查置位 + 非空）采用，未做真实 Codex 实测（同第 1 条 INFERENCE）。
10. **`{ wayOut: false }` 的语义**：仅 `lib/package-copy.mjs:193` 一处使用（自带 `--home`）。它只压掉 own-folder 的 X100_HOME 提示；`CODEX_SANDBOX` 置位时沙箱归因句仍会出现（该行 = 沙箱句 + `Nothing was changed. Name another folder with --home.`，两个动作都指向同一个可行修复），无沙箱时该行与合并前逐字相同——这是「一路一出口 + 沙箱说清原因」的取舍。

