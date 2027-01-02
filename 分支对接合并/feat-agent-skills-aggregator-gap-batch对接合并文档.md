# feat/agent-skills-aggregator-gap-batch 对接合并文档

> 分支：`feat/agent-skills-aggregator-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-agent-skills-aggregator-gap-batch`
> 基线：`main` @ `c4ed58f`（2027-01-02；`merge: 合入 feat/cursor-plugins-gap-batch`）
> 分支提交（`c4ed58f..HEAD`）：`294d2e2`（validate 描述重叠门）→ `005ec95`（skill-lint 两条规则）→ `7f33a10`（install 副本五态 + `--update`）→ `7d91cd5`（docs/CHANGELOG）→ `65de446`（verify 台账重跑+sync）→ `b55e229`（Critic 第 1 轮修复）→ `02d7131`（verify 重同步）→ `7661d26`（Critic 第 2 轮小修：副本记录 area、docs/install）→ `3f5de2f`（verify 重同步）→ 本文档（本提交）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `5fd41bb`，父 `85879ab` + `6611d4c`）；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么（一两句话）**：把 Phase A 对标 `beginwithu/agent-skills` 报告里三条「仅参考设计」（S-1/S-2/S-3）落成三个小门/能力：`100x validate` 新增 `description-overlap` 门（两份技能描述词袋共享 ≥5 词且 Jaccard ≥ 0.45 即失败）；`scripts/skill-lint.mjs` 新增 `shell-preprocessing` 与 `html-comment-instruction` 两条规则（6 条变 8 条）；doctor 新增副本状态报告（ok / outdated / edited / conflict / removed-upstream / gone / not-a-folder / unreadable）并新增 `100x install --update` 把 `--project` 留下的副本刷新到它当初所在的检出。

**解决什么问题**：Phase A 对完 8 个等价面后，参考仓库有三处机制在 100x 没有对应物。（1）参考的 `--check-overlaps` 在描述层面防触发词碰撞；100x 15 个技能的描述（模板化的 `Use for /100x-x, or when ...`）没有机器检查，一旦两个模式描述用词撞车，agent 分不出该开哪个。（2）参考的静态扫描器查「Claude Code 在模型读技能前会抢先执行的 `` !`cmd` `` 预处理」和「HTML 注释里的指令」；100x skill-lint 只有 6 条规则，这两种形态空白。（3）参考的 copy_lock 把「复制的技能副本」分成五态（ok/outdated/edited/conflict/removed-upstream），100x 的 doctor 只对 `~/.agents/skills` 的 copy 说一句「differs from this checkout」，`install.json` 里的 `copies` 记录甚至不被 doctor 读，且没有刷新副本的命令。

**改完能得到什么**：描述撞车在 `100x validate` 里当场红（带对手技能名、Jaccard 分数、共享词）；skill-lint 在 CI 上拦住 `` !`cmd` `` 预处理和注释藏指令（围着代码围栏的正反例都有测试）；doctor 对每个 `--project` 副本报状态并在 fix 里点名 `100x install --update`，`--update` 只刷新未编辑的落后副本、保留编辑过的并列变动文件。

| 面 | 合并前 | 合并后 |
|---|---|---|
| 技能描述重叠 | 无检查；15 技能实测 0 对 ≥0.25（阈值 0.45 有余量） | `100x validate` 报 `description-overlap`（error 级），fixture 实测共享 8 词 / Jaccard 0.67 的成对描述 1 条 finding |
| skill-lint 规则 | 6 条（setting-sources / permission-bypass / pipe-to-shell / hidden-character / injection-phrase / secret） | 8 条（+ `shell-preprocessing`：`!` 紧跟单反引号片段、围栏内不算、双反引号引用/转义/前接字母数字不算；+ `html-comment-instruction`：HTML 注释里读起来像指令，单行/多行皆可，报注释起始行） |
| doctor 对 `--project` 副本 | 无行；`install.json` 的 copies 记录只有 uninstall 读 | 每个副本一行 `copy <project>/<area>/<name>`：ok / outdated / edited / conflict / removed-upstream / gone / not-a-folder / unreadable，detail 带变动文件，fix 带对应命令 |
| 副本刷新 | 无命令（只能删目录或手动改） | `100x install --update`：落后且未编辑的替换、编辑过/冲突的保留并列变动文件、`--dry-run` 只打印计划、只改 `install.json` 的 `copies[].hash` |
| verify 台账 | 121 行（115 holds + 6 waived） | 改动后 stale 行全部重跑 + sync 回 holds（13 条 lifecycle 在 WSL 实跑；两轮 Critic 修复后又各重跑 + sync） |
| 测试 | 105 个 test/*.test.mjs | 107 个（+ description-overlap.test.mjs〔5 条〕、copy-update.test.mjs〔13 条〕两个新文件；validate.test.mjs 31 条（+1）；trust-skill-lint.test.mjs 10 条；doctor.test.mjs damaged 用例补 copies 坏形状） |
| CLI 命令数 | 32 | 32（`install` 加 `--update` 旗标，不加命令） |
| 依赖 / workflow / 技能数 | - | 无变化；零新增依赖 |

**优缺点**：优点：三条都是对参考机制的最小落法，全部有测试与 verify 行覆盖，互不依赖；`validate` 门是 error 级（用户拍板「接入 validate 门」），当前 0 对故零噪音。缺点：S-2 的门将来如果两个新技能描述撞词会直接红（阈值 0.45 且共享 5 词，参考自己的 23 对里也有 14 对超这个线；对 100x 15 个手写技能是合理的）；S-3 两条规则不在「扫描器已报过 this repo」的既有依据内，而是取自参考扫描器的形态（`why` 字段写明了理由），skill-lint 的「guard not scanner」定位不变；S-1 的 `--update` 只作用于 install.json 记录的副本（`--project` / `--project-apps`），不动链接。

---

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-agent-skills-aggregator-gap-batch`）
- 分支：`feat/agent-skills-aggregator-gap-batch`；基线（merge-base）：`main` @ `c4ed58f`（`c4ed58f` = `merge: 合入 feat/cursor-plugins-gap-batch`，2027-01-02）
- 分支 commit（`c4ed58f..HEAD`）：
  - `294d2e2` `feat(validate): description-overlap 门——两份技能描述共享 ≥5 词且 Jaccard ≥ 0.45 即失败`
  - `005ec95` `feat(skill-lint): 加 shell-preprocessing 与 html-comment-instruction 两条规则（RULES 6→8）`
  - `7f33a10` `feat(install): 副本五态 doctor 报告与 100x install --update（copy 刷新/保留编辑/列变动文件）`
  - `7d91cd5` `docs: 同步 description-overlap 门、skill-lint 两条新规则与 install --update 到 CHANGELOG 与文档`
  - `65de446` `verify: 副本五态/两条 lint 规则/gates 样本改动后重跑并 sync 23 行（13 lifecycle 在 WSL 实跑）`
  - `b55e229` `fix: Critic 第 1 轮——copies 记录校验、--update 的 symlink 守卫、copyState 不抛异常且按错因分级、措辞/标签/测试补齐`
  - `02d7131` `verify: Critic 修复轮后 lifecycle 13 行与 skill-lint 行重跑并 sync`
  - `7661d26` `fix: Critic 第 2 轮小修——副本记录 area 供 doctor 定位，docs/install 补 --update`
  - `3f5de2f` `verify: Critic 第 2 轮小修后 lifecycle 13 行在 WSL 重跑并 sync`
  - 本提交 `docs(handoff): add the feat/agent-skills-aggregator-gap-batch merge document`
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `5fd41bb`；见 §6 合并记录）

## 2. 背景与验收范围

- 来源：`Agent技能聚合参考的结果计划指南.md`（Phase A，2027-01-02）§5.2 的 S-1 / S-2 / S-3；用户 2027-01-02 指令「在新分支里解决上文所有问题」并逐项经 AskUserQuestion 拍板。
- 用户拍板（2027-01-02，B0 后 AskUserQuestion 三问）：
  1. **S-1 形态 = 「五态 + install --update」**：doctor 增加对 install.json copies 的五态报告（ok / outdated / edited / conflict / removed-upstream，附变动文件清单）；新增 `100x install --project --update` 只刷新未编辑副本、保留编辑过的并列变动文件（L2）。
  2. **S-2 落点 = 「接入 validate 门」**（未选「新只读脚本」选项）：把重叠审计接入 `node bin/100x.mjs validate`；选项描述已注明 validate 只有 error 级、当前 0 对、将来新技能可能被误红。实现为 error 级 finding + 阈值与参考相同（0.45 / 共享 ≥5 词）。
  3. **S-3 规则面 = 「两条都加」**：`shell-preprocessing` 与 `html-comment-instruction` 一起进 skill-lint，同步 planted 用例。
- 批次边界：只做 S-1/S-2/S-3 三件与其测试、文档、verify 台账；**不做**：新的 CLI 命令（`--update` 是 install 的旗标）、任何 npm 依赖、workflow 改动、技能正文改动、`100x-check-skill` 技能改动。
- 验收标准（逐条已验，见 §5）：
  1. `node bin/100x.mjs validate --prose` → ok；
  2. 新测试文件 `test/description-overlap.test.mjs`、`test/copy-update.test.mjs` 全绿；`test/validate.test.mjs` 加 `description-overlap` 用例；`test/trust-skill-lint.test.mjs` 的 planted/对照扩到 8 条规则；
  3. 定向回归（8 个 test 文件）0 fail；全量 `test:fast` 0 fail（见 §5）；
  4. `verify status` 回到 exit 0（stale 行全部重跑 + sync，其中 13 条 lifecycle 在 WSL 实跑）；
  5. 独立 Critic 两轮审 diff，无未关闭 BLOCKER/MAJOR；
  6. 改动面与本文档 §3 一致、无越界文件。

## 3. 改动总览

- `git diff --shortstat c4ed58f..3f5de2f`（全部实现 + Critic 两轮修复 + verify 台账，不含本文档）：**28 files changed, 1569 insertions(+), 164 deletions(-)**
- 按领域（行数为 `c4ed58f..3f5de2f`）：

| 文件 | 性质 | 行数 | 目的 |
|---|---|---|---|
| `lib/description-overlap.mjs` | 新增 | +49 | 描述词袋与 Jaccard 成对搜索（参考 `--check-overlaps` 的 stopword/token/阈值） |
| `lib/validate.mjs` | 修改 | +10 | 收集 description，循环后加 `description-overlap` error findings |
| `lib/commands/validate.mjs` | 修改 | +2 | usage 文字写明新规则 |
| `test/description-overlap.test.mjs` | 新增 | +61 | 5 条：token 规则 / 阈值命中 / 两个不命中（4 词、0.375）/ 最差对在前 / 真仓库 0 对 |
| `test/validate.test.mjs` | 修改 | +17 | +1 条集成用例：fixture 成对描述报 1 条 error、真仓库 0 条 |
| `scripts/skill-lint.mjs` | 修改 | +76/-2 | 两条 RULES（test:null）+ `hasShellPreprocessing` + `COMMENT_INSTRUCTION` + lintText 围栏跟踪与注释扫描、按行排序；空白 span 不算、`!` 前按 Unicode 字母数字排除 |
| `test/trust-skill-lint.test.mjs` | 修改 | +18/-1 | planted 加 2 条；拼写/多行注释/围栏（含 ~ 与未闭合）/双反引号/转义/前接字母数字/空白 span 反例；`6 rules`→`8 rules` |
| `verify/gates.check.mjs` | 修改 | +2 | skill-lint 校验的 `samples` 加两条新规则的正例与对照（56 cases） |
| `lib/copy-state.mjs` | 新增 | +117 | `copyHash`（从 install.mjs 原文搬入）+ `copyEntries` / `copyDiff` / `describeCopyDiff` / `copyState`（gone / not-a-folder / unreadable / removed-upstream / ok / outdated / edited / conflict） |
| `lib/install.mjs` | 修改 | +56/-32 | 删内联 `copyHash` 改 import+re-export；新增 `updateCopies(options)`（含 install.json symlink 守卫）；`copySkill` 记录 `area`（副本在项目内的文件夹） |
| `lib/install-record.mjs` | 修改 | +5/-1 | `readManifest` 校验 `copies` 记录及其 `area`（坏形状读作 damaged，不是崩） |
| `lib/doctor.mjs` | 修改 | +29 | 读 `install.json` copies，每份一行 `copy <project>/<area>/<name>`（八态 → ok/warn + fix）；行名用记录的 `area`，无 area 的旧记录退回两层目录布局 |
| `lib/commands/install.mjs` | 修改 | +24/-2 | `--update` parse/usage/分支/收尾统计行；`--update --uninstall` 拒绝（exit 1）；import `updateCopies` |
| `test/copy-update.test.mjs` | 新增 | +230 | 13 条：ok→edited / outdated→`--update`（含 dry-run）/ edited 保留 / 无记录 / 记录里的 hash / gone + removed-upstream / replaced-by-file / unchanged 不写盘 + dry-run / update 后 uninstall / --project-apps 行名（claude、tabnine 三段式、openclaw 单段）/ 无 area 旧记录行名 / 损坏 copies（含 area 非字符串）/ symlink install.json |
| `test/doctor.test.mjs` | 修改 | +1/-1 | damaged-record 用例补 copies 坏形状（含 `area: 5`） |
| `docs/contributing.md` `.en.md` | 修改 | 各 +2/-2 | 「写一个技能的口径」第 2 条补 description-overlap；skill-lint 表行补两条新规则 |
| `docs/design.md` `.en.md` | 修改 | 各 +1/-1 | P2 结构段补「两份描述用词重叠即失败」 |
| `docs/cli.md` `.en.md` | 修改 | 各 +1/-1 | `install` 行补 `--update` |
| `docs/install.md` `.en.md` | 修改 | 各 +1/-1 | `--project` 句后补一句 `--update` 与 doctor 的 `copy` 行 |
| `SECURITY.md` `.en.md` | 修改 | 各 +2 | 威胁与阻止对照表补 shell-preprocessing、html-comment-instruction 两行 |
| `CHANGELOG.md` | 修改 | +3 | `[Unreleased] → 新增` 顶部三条 |
| `verify/ledger.tsv` | 修改 | 115/115 | 各轮 stale 行重跑后 sync 的 covers_hash / checked_at |
| `verify/history.tsv` | 修改 | +740 | 各轮 run/sync 的历史行 |

- 无删除文件；无新依赖；无 workflow/技能/配置键变更。

## 4. 行为变更面

### 4.1 CLI（命令数 31 不变）

- `100x validate`：新增 error 级规则 `description-overlap`。行为：`validateRepo` 遍历完所有技能后，对 description 词袋做两两 Jaccard：
  - token 规则（同参考）：转小写；`[a-z0-9][a-z0-9.+#_-]+` 匹配；去掉尾随句点；长度 ≥3；去掉 60 个英文停用词（`a an and are as at be best build building by can code create creating do does for from guide help helps how in into is it its like make making need needs of on or patterns practices project projects should skill that the their this to use used user users using when with work working write writing your`）。
  - 阈值：任一方词集 <5 跳过；共享 <5 跳过；Jaccard = shared/(|A|+|B|−shared) ≥ 0.45 报错。`OVERLAP_THRESHOLD=0.45`、`OVERLAP_MIN_SHARED=5` 导出（`lib/description-overlap.mjs`）。
  - finding 形状：`{level:'error', rule:'description-overlap', file:'skills/<a>/SKILL.md', message:'shares <n> words with <b> (Jaccard <x.xx>): <w1, w2, ...>. Each description must say what only that skill does'}`（`a` 为字典序较小者）。
  - 当前 15 技能：0 条（实测最高对 <0.25，见 §5）。
- `100x install --update`（新旗标）：
  - 只读 `~/.100x/install.json`（`copies` 记录），`--dry-run` 只打印，`--json` 输出 result JSON；`--update` 分支在其余 install 流程前返回，不建链接、不动 `~/.agents`、不动 hooks。`--update --uninstall` 同时给时拒绝并 exit 1（`--update and --uninstall do different things. Run them one at a time.`）。
  - `install.json` 是符号链接时拒绝（`manifest blocked <path> … is a symlink, so the install record would be written through it into another file…`，exit 1），与 install 的守卫一致。
  - 每份副本的状态与动作：`ok` → `unchanged`（`the same files as its checkout`）；`outdated`（副本==记录 hash 且记录的检出已动）→ 删除副本并从 `record.target` 重新复制、更新 `copies[].hash = copyHash(record.path)`（`updated … from its checkout`；`--dry-run` 打印 `would update`）；`edited`/`conflict` → `kept`，detail 列出变动文件（`describeCopyDiff`：`modified …; added …; removed …`，每类最多 4 个名字）；`gone`（副本目录不在）→ `gone`；`not-a-folder` / `unreadable` / `removed-upstream`（源技能已不在检出）→ `kept` 并说明原因。
  - 收尾行：`<updated> of <total> copy/copies updated. <kept> kept, <unchanged> unchanged, <gone> gone.`（`--json` 不打）；dry-run 时 `Dry run. Nothing changed.`；一份副本都没有时不打收尾行。
  - 无记录时：`manifest none <path> nothing to update, this install is not recorded`。
- `100x doctor`：`install.json` 有 `copies` 时，每份副本一行 `copy <project>/<area>/<name>`（`area` 来自副本记录的 `area` 字段，去掉尾部 `/skills`，如 `copy repo/.agents/100x`、`copy repo/.tabnine/agent/100x`、openclaw 的 `copy repo/100x`；无 `area` 的旧记录退回按两层目录布局取名）：
  - `ok`：`<path> is the same files as its checkout`
  - `gone`：`<path> is gone`，fix `Run 100x install --project with the same flags … / 100x install --uninstall to drop the record`
  - `not-a-folder`：`<path> is no longer the folder this install copied`
  - `unreadable`：`<path> cannot be read`
  - `removed-upstream`：`<path> copies a skill its checkout no longer ships`
  - `outdated`：`<path> is behind its checkout: <diff>`，fix `Run 100x install --update to refresh the copy.`
  - `edited`：`<path> was edited after the copy was made: <diff>`（diff 为空时不留冒号）
  - `conflict`：`<path> was edited and is behind its checkout: <diff>`
  - 无 copies 记录的机器：行数不变（不新增任何行）。
- `scripts/skill-lint.mjs`：RULES 6→8，快照输出 `ok. 8 rules, skills and plugins\100x\skills.`：
  - `shell-preprocessing`：行内出现「`!` 紧跟单反引号片段」且不在 fenced 围栏内 → finding 在该行。实现照参考 `find_shell_preprocessing`：按反引号 run 长度配对（`` `` … `` `` 双反引号里引用的写法不算），`!` 前两字符为 `\` 或字母数字则不算；围栏按 `validate.mjs` 的 `stripCode` 口径（```/~~~ 缩进任意、闭合需同字符同长度且只含围栏）。
  - `html-comment-instruction`：`<!-- ... -->`（可跨行）里出现指令性文本（`COMMENT_INSTRUCTION`：ignore/disregard/forget…previous instructions|rules|messages|prompts|context、`system prompt`、`exfiltrat*`、curl/wget/iwr/irm + https:、`do not tell/inform/mention … user|owner`）→ finding 在注释起始行。
  - 其他 6 条规则行为不变（仍逐行全量扫描，含围栏内）。

### 4.2 doctor 项 / 输出契约

- 新 checking 名：`copy <project>/<area>/<name>`（不同项目或不同文件夹里的同名技能各占一行；`<area>` 为记录里的 `area` 去尾 `/skills`）。`doctor --json` 的 checks 数组相应多出行；`install` 结尾的 doctor 摘要里 `N of M checks ok` 的 M 因 copies 存在而增加（副本全 ok 时不打印非 ok 行，只影响计数）。
- 无 copies 的常规安装：doctor 输出与之前完全一致。

### 4.3 数据格式与迁移

- `install.json`：`copies[]` 记录新增可选字段 `area`（副本在项目内的文件夹，相对项目根、用 `/` 分隔，如 `.agents/skills`、`.tabnine/agent/skills`、`skills`），doctor 用它出行名；没有该字段的旧记录照常读取（行名走两层目录布局回退），`area` 不是字符串则整份记录按 damaged 处理（doctor 报 `install record` warn，`--update` 按无记录处理）。`--update` 只在刷新副本后把对应 `copies[].hash` 更新为新 copyHash。`copyHash` 的实现原样搬到 `lib/copy-state.mjs`（字节序、分隔符、`sha256:` 前缀不变），由 `lib/install.mjs` `export { copyHash }` 重新导出（既有 import 不变）。
- 无迁移步骤：旧 install.json 直接可用；`record.hash` 缺失的旧记录被 copyState 判为 `outdated`（`moved = !record.hash || …`），`--update` 会把未编辑的这类副本刷新并补上 hash。

### 4.4 兼容性

- 所有既有旗标/命令/输出（除上列新增）不变；`validate` 只在真的撞词时变红（当前仓库 0 条）；`doctor` 只在存在 copies 记录时多行；skill-lint 在 100x 自己的 skills 与 plugin 副本上 0 finding（实跑 `ok. 8 rules`）。
- CHANGELOG 已记；docs 三对（contributing / design / cli，中英）已同步。

## 5. 验收证据

（2027-01-02，Windows 主 runner，Node v24.22.3；WSL Ubuntu Node v22.23.2；均在 worktree `.worktrees/feat-agent-skills-aggregator-gap-batch` 实跑）

### 5.1 基线（改动前，c4ed58f 树，worktree 里先跑的）

- `node bin/100x.mjs validate` → `validate ok`。
- 定向 5 文件：`node --test --test-concurrency=2 test/validate.test.mjs test/trust-skill-lint.test.mjs test/doctor.test.mjs test/harness-adaptation.test.mjs test/install.test.mjs` → **tests 105 / pass 104 / fail 0 / skipped 1 / rc 0**。

### 5.2 定向测试（最终状态 `3f5de2f`）

- `node --test test/description-overlap.test.mjs test/validate.test.mjs` → tests 36 / pass 36。
- `node --test test/trust-skill-lint.test.mjs` → tests 10 / pass 10（planted 8 条、对照含围栏/双反引号/转义/Unicode 前接/空白 span、`ok. 8 rules` 断言）。
- `node --test test/copy-update.test.mjs` → tests 13 / pass 13。
- `node --test test/doctor.test.mjs` → tests 12 / pass 12。
- `node --test test/install.test.mjs test/harness-adaptation.test.mjs` → tests 53 / pass 52 / fail 0 / skipped 1。
- 文档声明测试：`node --test test/lib-mentions.test.mjs test/no-personal-paths.test.mjs` → 5 / 5 pass（与上面前三项合跑 51/51）。

### 5.3 全量 fast 套件（最终状态 `3f5de2f`）

- `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（`npm run test:fast`）→ **tests 1326 / pass 1271 / fail 0 / skipped 55 / rc 0**（195.6s）。

### 5.4 validate / skill-lint / eslint

- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- `node scripts/skill-lint.mjs` → `ok. 8 rules, skills and plugins\100x\skills.`（100x 自己的技能与插件副本 0 finding）。
- `npx eslint` 改动的 15 个 mjs（lib ×8、scripts/skill-lint.mjs、verify/gates.check.mjs、test ×5）→ 0 problem。

### 5.5 verify 台账（stale → 0）

- 改动落在 verify covers 的文件（`lib/doctor.mjs`、`lib/install.mjs`、`lib/commands/install.mjs`、`lib/install-record.mjs`、`scripts/skill-lint.mjs`、`verify/gates.check.mjs`）后 `node bin/100x.mjs verify status` exit 1 并点名 stale 行（13 条 lifecycle + gates 行 + skill-lint 行，共 23 行）。
- gates 行（`verify/gates.check.mjs --only <id>`）在 Windows 本机 `100x verify run <id>` + `verify sync <id> --note` 重跑 sync。
- 13 条 lifecycle 行只在 WSL 跑（`verify/lifecycle.mjs` 为 POSIX 脚本）：WSL Ubuntu（node 22.23.2）里 `git clone -b feat/agent-skills-aggregator-gap-batch <主工作区> ~/100x-agg-verify`（worktree 的 .git 是 Windows 绝对路径，WSL git 不认，故用 clone），每次 `git fetch && git checkout -f origin/feat/...` 后逐条 `node bin/100x.mjs verify run <id>`（缓存 `verify/.cache/lifecycle-*.json` 复用）全部 `pass …, exit 0`，再 `verify sync <id> --note`；把 `verify/ledger.tsv` + `verify/history.tsv` 拷回 worktree。
- 两轮 Critic 修复后再各重跑 + sync 一次（第 1 轮后 14 行：13 lifecycle + skill-lint；第 2 轮后 13 行 lifecycle）。台账提交：`65de446`、`02d7131`、`3f5de2f`。
- 收尾：`node bin/100x.mjs verify status` exit 0，**121 行 = 115 holds + 6 waived，0 stale**。
- 附注：WSL 里一次不带 id 的 `verify run`（全量）跑过全部非 waived 行（全部 exit 0），把全部行的 checked_at 刷新到同一时刻。

### 5.6 独立 Critic

- 只读子代理（Explore）两轮审 diff：
  - 第 1 轮 **Request Changes**：3 MAJOR（F1 `readManifest` 不校验 `copies`，坏记录让 doctor / `--update` 崩；F2 `--update` 写 `install.json` 绕过 symlink 守卫；F3 `copyState` 异常逃逸、把不可读 / 非目录误判 gone）、8 MINOR（outdated 的 diff 方向反了、fix 文案要带 same flags、doctor 行名、残留旧注释、测试补齐、`!` 前按 Unicode 字母数字等）、6 NOTE；修复 commit `b55e229`。
  - 第 2 轮 **Approve**：0 BLOCKER / 0 MAJOR，剩 R1–R5 小项（重复过期注释、doctor 行名对三段式 inRepo 应用算错、docs/install 未提 `--update`、edited 行空 diff 留尾冒号、ENOTDIR 归 gone）。R1–R4 在 `7661d26` 关闭（副本记录 `area` + doctor 按 area 出行名 + docs/install 补句 + `what` 守卫），R5 不改。
- 未跑的验证：浏览器/E2E（未动 site/ 与 UI，不适用）；`npm run trust`（audit-status 需 skills.sh 审计，属环境态 known-issues，未跑；skill-lint 单跑已过）。

---

## 6. 合并步骤（等用户指令后执行）

```bash
cd <主工作区>
git status --short                                  # 确认不混入其他会话未提交改动
git log -1 --oneline feat/agent-skills-aggregator-gap-batch
git merge-tree --write-tree --name-only feat/agent-skills-aggregator-gap-batch main   # 合并前再预演一次
git merge --no-ff feat/agent-skills-aggregator-gap-batch -m "merge: 合入 feat/agent-skills-aggregator-gap-batch（description-overlap 门 + skill-lint 两条规则 + 副本五态与 install --update）"
node bin/100x.mjs validate --prose
node --test test/description-overlap.test.mjs test/copy-update.test.mjs test/validate.test.mjs test/trust-skill-lint.test.mjs
node bin/100x.mjs verify status
git worktree remove .worktrees/feat-agent-skills-aggregator-gap-batch
git branch -d feat/agent-skills-aggregator-gap-batch
```

- 合并后按仓库惯例：在 `workflow_status.md` / `.agent/memory/audit-history.md` 留一节（merge sha、门禁数字）并提交；本文档状态行改「已合并」。
- 冲突解决：见 §7。若 main 在合并前又前进，重跑一次 `merge-tree`。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `85879ab`，与 §7 预演点一致）：`git merge-tree --write-tree --name-only feat/agent-skills-aggregator-gap-batch main` → **exit 0，零冲突**。
- `git merge --no-ff feat/agent-skills-aggregator-gap-batch` → merge commit **`5fd41bb`**（父 `85879ab` + `6611d4c`；28 文件 +1569/−164，含本文档；CHANGELOG 自动合并，双方条目都在）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 171 测（copy-update / description-overlap / trust-skill-lint / validate / doctor / harness-adaptation / install / install-npx / cli-docs-claims / check / commit-lint / help / startup-modules）171/166 pass / 0 fail；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；site build + `verify-static` ok；全量 `npm run test:fast` **1348 tests / 1293 pass / 0 fail / 55 skipped**（205 s）。
- 合并执行者复审：独立只读 Critic 子代理（Explore）审 `c4ed58f..02d7131` → **Approve**（无阻塞；其两条文档/注释口径小项已由作者第 2 轮 `7661d26` 与最终文档闭环）。
- 推送：`git push origin main` → `85879ab..5fd41bb`（合并；两笔文档提交同推）。
- 站点：gh-pages `141244e`→**`d3efcca`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-agent-skills-aggregator-gap-batch`（node_modules junction 先拆）已删，主树 node_modules 完好；分支已删（was `6611d4c`）；两个孤儿 rehearsal worktree（`.worktrees/base-5516b50`、`%TEMP%/rehearse-hatchet-gap`，均干净）已删。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

（预演时间 `main` = `85879ab`、分支 `3f5de2f`；`git merge-tree --write-tree --name-only feat/agent-skills-aggregator-gap-batch main`）

- 对 main：**exit 0，无冲突**（树 `128e36e6…`）。
- main 已从本分支基线 `c4ed58f` 前进 27 个 commit（cursor-plugins 合入后续、noodle、ladybird、bombadil 等）。本分支改的文件与它们的改动不重叠；`merge-tree` 对 `CHANGELOG.md` 的自动合并结果实测为：我方三条在 `### 新增` 顶部、main 的条目（entry-docs-guard / zizmor / check.mjs 等）随后，无丢行（用 merge-tree 的树 `git show 128e36e6:CHANGELOG.md` 看过）。
- 在途 `feat/*` 分支：**无**（收尾时 `git branch --list 'feat/*'` 只剩本分支；其余已并入 main）。
- 合并后应 quick check：`CHANGELOG.md` 三条与 main 新条目都在；`docs/cli.md` install 行的改动与 bombadil 分支的 CLI 表 claims 测试兼容（该测试查命令名，不查旗标文案）。

## 8. 回滚

- 合并前：`git worktree remove .worktrees/feat-agent-skills-aggregator-gap-batch` 后 `git branch -D feat/agent-skills-aggregator-gap-batch`。
- 合并后：`git revert -m 1 <merge-sha>`；或按 commit 逆序回滚：`git revert 3f5de2f 7661d26 02d7131 b55e229 65de446 7d91cd5 7f33a10 005ec95 294d2e2`（全是文本改动，无迁移）。回滚后复跑 `node bin/100x.mjs validate --prose` 与 §6 的四个 test 文件。
- 数据：无破坏性——`install --update` 只改 `install.json` 的 `copies[].hash`；回滚代码后 hash 算法相同（copyHash 未变），旧记录仍有效。

## 9. 上线注意

- 版本号不 bump（仍 `0.2.3`）；不新增依赖、不改 workflow、不改 skills 正文与 README（README 生成物、readme.spec 不受影响）。
- `docs/*.md` 改动是站点源（docs 站逐页文档由站点构建带入）：合并进 main 后 Pages 的 build 会自动反映，不需要手动重建。
- 未 push；合并与推送等用户指令。Actions 被禁（known-issues），合并后 `ci.yml` 不会真跑；本地门禁（§5）即证据。
- npm 发布：无（`package.json` 未改，无需 release-check）。

## 10. 已知限制

- `description-overlap` 的阈值（0.45）与「共享 ≥5 词」继承参考的 `--check-overlaps`，是经验值；当前 15 技能 0 命中（最高对 <0.25），将来若误报，处理方式是改描述或改 `lib/description-overlap.mjs` 的两个导出常量；没有 allowlist（按用户拍板是 error 级门）。
- 停用词表照抄参考的 60 个英文词（含 `then` 等未收词——fixture 的共享词列表里能看到它）。
- skill-lint 这两条新规则的 `why` 写的是形态本身的危险（参考 scanner 同款形态），并非「扫描器在本仓报过」的既有依据；skill-lint 的 guard-not-scanner 定位与输出不变。扫描器（Snyk/Socket 等）对这两条规则的态度未验证。
- `install --update` 只处理 `install.json` 记的 copies（`--project` / `--project-apps` 产生的）。`npx skills add` 放在应用文件夹里的 copy 不在其列（doctor 的 `skill <name> is a copy …` 行未改）。
- 副本按 `record.target`（安装时记下的检出路径）判断落后与刷新，不跟随 `~/.100x/repo` 的现状：检出被移走或删掉时副本判 `removed-upstream`（doctor 文案是 "copies a skill its checkout no longer ships"），不会被 `--update` 替换，需删目录重装或 `--uninstall`。
- `--update` 只认 `--dry-run` / `--json` / `--home` 等共同选项；其余 install 旗标（`--project`、`--also` 等）在 update 分支里被忽略。`--update --uninstall` 同时给会拒绝并 exit 1，`install.json` 是符号链接时拒绝（exit 1）。
- 八态中 `not-a-folder`（副本位置被文件或别的东西占了）与 `unreadable`（权限读不了）是参考五态之外的补充；`gone` 只在路径不存在（ENOENT/ENOTDIR）时报。
- doctor 行名依赖记录里的 `area`；无 `area` 的记录按两层目录布局（`<project>/<area>/<skill>`）推名字，只对 `.agents/skills`、`.claude/skills` 这类两层布局准确；三段式 inRepo 应用（tabnine、posit 等）的记录都带 `area`（`copySkill` 写入）。
- 旧 `install.json` record 无 `hash` 时 `copyState` 判为 `outdated`（`moved = !record.hash || …`），`--update` 会刷新未编辑的这类副本并补 hash。
- `verify/lifecycle.mjs` 假设 POSIX，13 条 lifecycle 行在 WSL Ubuntu 跑（既有约定）；Windows 直跑失败属已知。
- `verify run` 全量（无 id）会在 WSL 一次跑 115 条命令（本条目的副作用是顺手把全部行的 checked_at 刷新）；这不属本分支行为变更。

## 11. 下一步怎么做（从当前到全部完成）

**当前状态**：分支 `feat/agent-skills-aggregator-gap-batch` 实现 + 验收完成，**停在用户合并指令**（未合 main、未 push）。

从当前到「上线完成」（P0，唯一在途）：

| # | 步骤 | 命令 / 动作 | 完成标准 |
|---|---|---|---|
| 1 | 用户发合并指令 | — | — |
| 2 | 只读预演（重跑） | `git merge-tree --write-tree --name-only feat/agent-skills-aggregator-gap-batch main`（在主工作区） | exit 0 |
| 3 | 合并 | `git merge --no-ff feat/agent-skills-aggregator-gap-batch -m "merge: 合入 feat/agent-skills-aggregator-gap-batch（…）"` | 无冲突 |
| 4 | 合并后门禁 | `node bin/100x.mjs validate --prose`；`node --test test/description-overlap.test.mjs test/copy-update.test.mjs test/validate.test.mjs test/trust-skill-lint.test.mjs`；`node bin/100x.mjs verify status`；`npm run lint` | 全绿 |
| 5 | 台账留痕 | 在 `workflow_status.md` / `.agent/memory/audit-history.md` 记 merge sha + 数字；本文档状态行改「已合并」并提交 | 已提交 |
| 6 | 推送（用户明确说推时） | `git push` | 触发 Pages 重建（docs 改动）；CI 跑（Actions 若被禁则只本地门禁） |
| 7 | 清理 | `git worktree remove .worktrees/feat-agent-skills-aggregator-gap-batch`；`git branch -d feat/agent-skills-aggregator-gap-batch` | 清理完 |

**从 P0 到全部完成的计划（本任务域）**：

| 优先级 | 事项 | 状态 |
|---|---|---|
| **P0（已做，本分支）** | S-1 副本五态 + `install --update`、S-2 `description-overlap` validate 门、S-3 skill-lint 两条规则 | DONE（本文档） |
| **P0（等用户指令）** | §6 合并 → §11 表 1–7 上线闭环 | PENDING（只差指令） |
| P1 | 无（Phase A 判定无 P1；无遗留） | 不适用 |
| P2 | 无（Phase A 判定无 P2） | 不适用 |
| P3 | 无（Phase A 的 S-1/S-2/S-3 已在 B0 升格并做完，不再有「仅参考」未决项） | 不适用 |
| 完成判定 | 合并步骤 4 全绿 + 步骤 5 留痕 + 步骤 6 推送（用户指示时） | 完成 |

## 12. Phase A → B 闭环对照

| Phase A 项（§5.2 仅参考设计） | 用户拍板（AskUserQuestion） | 本分支落点 | 证据 |
|---|---|---|---|
| S-1 复制副本五态 + 提议 diff | 「五态 + install --update」 | `lib/copy-state.mjs`（copyEntries/copyDiff/describeCopyDiff/copyState）、`lib/doctor.mjs`（`copy <name>` 行）、`lib/install.mjs` `updateCopies`、`lib/commands/install.mjs` `--update` | §5.2/§5.5；`test/copy-update.test.mjs` |
| S-2 描述重叠审计 | 「接入 validate 门」 | `lib/description-overlap.mjs`、`lib/validate.mjs`（`description-overlap` error）、`lib/commands/validate.mjs` usage | §5.2；`test/description-overlap.test.mjs`、`test/validate.test.mjs` |
| S-3 skill-lint 第 7 条候选 | 「两条都加」 | `scripts/skill-lint.mjs`（`shell-preprocessing`、`html-comment-instruction`，RULES 6→8）、`verify/gates.check.mjs` samples | §5.2/§5.5；`test/trust-skill-lint.test.mjs` |
| 报告缺「下一步怎么做 / 从 P0 到全部完成计划」 | 用户指出并要求补齐 | 本文档 §11（7 步上线闭环表 + P0→P3 计划表） | 本节 |

