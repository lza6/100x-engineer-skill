# feat/ladybird-gap-batch 对接合并文档

> 分支：`feat/ladybird-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-ladybird-gap-batch`
> 基线：`main` @ `aac4738`（2027-01-02）
> 分支提交（`aac4738..HEAD`）：`7d17cad`（feat: commit-lint）→ `8540de8`（feat: check + 文档对齐）→ `f279feb`（本文档）→ `83504b5`（Critic 修复）→ `7794d87`（文档回填）→（最终统计补记 commit）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `9ab055c`，父 `795f30b` + `8e2fd31`；合并后修复 `daffdba`；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么：** 给仓库补上两个本地门禁脚本并接进文档。`scripts/commit-lint.mjs` 按本仓提交规范检查 commit message，拷成 commit-msg 钩子即随每次提交运行；`scripts/check.mjs`（`npm run check`）把 CI 的 test、lint、skill-lint 三个作业的 9 个步骤在本地按同一顺序跑一遍，一步一行。同时修正 CONTRIBUTING 中英里过时的 CI 矩阵描述，让 PR 模板与 docs/contributing 指向新命令。

**解决什么问题：**

1. 提交规范（`AGENTS.md` / `.agent/rules.md` §4.4：中文主题 + 英文类型前缀）只有文字、零自动检查——提交写错了没有任何信号。commit-lint 在 `git commit` 时点拦下，点名规则并给出期望格式。
2. CI test 作业 7 个步骤 + lint + skill-lint 没有本地单一入口：`npm run trust` 只聚合 3 项 trust 检查；CONTRIBUTING「在你开 pull request 之前」只列 3 条命令；`evals --selftest`、`vendor-companions --check`、`stamp-skills --check`、`readme-diagrams` 等步骤没有文档命令指向。Actions 被禁（2026-12-29 起）期间，本地是唯一门。check 一条命令复现 CI 三个本地作业。
3. `CONTRIBUTING.md:49`（及 EN 镜像）写「CI 在 Ubuntu 和 macOS 上…」——macOS 已于 2026-12-29 移出矩阵，实际是 ubuntu-latest（Node 22、24）+ windows-latest（Node 22）。

**前后对比：**

| 面 | 合并前 | 合并后 |
|---|---|---|
| 提交信息检查 | 只有文字规范（`AGENTS.md` / `.agent/rules.md` §4.4），零自动闸 | `node scripts/commit-lint.mjs <消息文件>` 或 `--stdin`；拷成 commit-msg 钩子（`git rev-parse --git-path hooks/commit-msg`，worktree 也有效）即随提交运行（`--no-verify` 可跳）；`npm run commit-lint` |
| 提交规则集 | 无机器表 | 类型白名单 `feat/fix/docs/refactor/test/chore/perf/ci/merge/verify` + 可选 scope（小写字母、数字、减号、逗号）；标题不以 `.` 或 `。` 结尾；有正文空行分隔；`Merge …`/`Revert "…"`/`fixup!`/`squash!`/`amend!` 豁免；注释行与剪刀线忽略；不判语言 |
| CI 门禁本地入口 | 散装 npm scripts；`npm run trust` 仅 3 项 trust 检查 | `npm run check`：9 步 = ci.yml test(7 步) + lint + skill-lint；`--only <步>` 单跑并打印全部输出；一步一行摘要（test-fast 汇总 tests/pass/fail/skipped）；失败给末行原因；exit 0/1/3 |
| 步骤表漂移防护 | 无 | `test/check.test.mjs` 把步骤表与 ci.yml 的 `run:` 行双向对账：CI 加门而脚本没跟上（或反之）测试红 |
| CONTRIBUTING CI 描述 | 「Ubuntu 和 macOS 上用 Node 22 和 24…Ubuntu 上用 Node 22 运行 linter」（过时） | 「Ubuntu（Node 22 和 24）和 Windows（Node 22）…Ubuntu（Node 22）上运行 linter」；中英同步 |
| PR 评审前清单 | `npm test` + `npm run lint` 和 `validate --prose` | `npm test` + `npm run check`（CI 的本地镜像：快速测试、验证器、linter、skill-lint 与 `--check` 脚本） |
| docs/contributing 交 PR 前一句 | 3 条命令 | 指向 `npm run check`（中英同步） |
| CLI 命令数 / 技能数 / 依赖 / workflow | 31 命令 / 14 技能 / 0 运行时依赖 / ci.yml 未动 | 全部不变 |

**优缺点：**
- 优点：两批都是纯本地、零依赖、可逆（两个 feat commit 互相独立可分别 revert）；覆盖面直接来自「ci.yml 步骤表 vs 文档清单」的实测差集；check 的步骤表有测试对账，不会悄悄漂移；commit-lint 的规则集在规则写入点 `01c9aed` 之后的 22 条真实提交上 0 误报，并容忍仓库既有形态（`fix(verify,docs):`、`merge: 合入 …`、`docs(handoff): …`）。
- 缺点 / 取舍：commit-lint 不判中文（语言检测不可靠；英文描述仍能过，规则靠类型前缀兜底）；本地钩子可被 `--no-verify` 绕过（它是提醒不是墙，设计如此）；Actions 被禁，PR 侧的提交检查没有接（恢复后可条件式补一条，且须用 `pull_request` 而非 `pull_request_target`，`test/workflows.test.mjs:149` 有先例）；`npm run check` 全量含 test:fast（12–24 分钟量级），日常仍用 `test:fast` 或 `--only`；scope 白名单/字符集按当前历史冻结，新类型要同时改 `scripts/commit-lint.mjs` 的 `TYPES` 与 `test/commit-lint.test.mjs`（CONTRIBUTING 已写明）。

## 0.5 从 P0 到全部完成的完整计划（2027-01-02 更新）

| # | 步骤 | 状态 | 内容 / 命令 | 完成标志 |
|---|---|---|---|---|
| 1 | Phase A 分析 | DONE | `Ladybird参考的结果计划指南.md`（九部分 + 附录；零 P0/P1；P2×2 候选 + S×5 + N×12） | 状态文件落盘 |
| 2 | B0 审批 | DONE | 用户 AskUserQuestion 拍板：**两批都批** + 提交规则**默认口径**（不判语言，只判结构；`Merge ` 豁免） | 答复已记入状态文件 Task Contract |
| 3 | 开分支 | DONE | `git worktree add .worktrees/feat-ladybird-gap-batch -b feat/ladybird-gap-batch aac4738`；worktree `node_modules` Junction 链主工作区 | `git worktree list` |
| 4 | B-P2-1 实施 | DONE | `scripts/commit-lint.mjs` + `test/commit-lint.test.mjs` + `package.json` 的 `commit-lint` + CONTRIBUTING 中英「提交信息」节 + CHANGELOG；commit `7d17cad`（6 文件 +212） | 定向测试 8/8 绿 |
| 5 | B-P2-2 实施 | DONE | `scripts/check.mjs` + `test/check.test.mjs` + `package.json` 的 `check` + CONTRIBUTING/docs/PR 模板中英对齐（含 `CONTRIBUTING.md:49` 漂移修正）+ CHANGELOG；commit `8540de8`（10 文件 +243 −12） | 定向测试 8/8 绿 |
| 5b | 独立 Critic + 修复 | DONE | 只读子代理 1 轮：**Approve**（0 BLOCKER/MAJOR，6 MINOR + 8 NOTE）→ 修 6 MINOR（test-fast 失败兜底 / 对账测试读 `- name:` 形态 / lint 缺 node_modules 提示 / 钩子安装行 worktree 兼容 / CHANGELOG 数字 46→44 与措辞 / 空白行误报）+ 2 NOTE（git diff 非 1 报错、`--help` 严格单参数）；commit `83504b5`（7 文件 +88 −33）；修后复验通过 | 定向 19 测绿 + 全量复跑 |
| 6 | 本地验收 | DONE | 定向 19 测、`validate --prose`、eslint、check `--only` 9 步逐个真跑、全量 fast（修前 + 修后两轮）、`verify status`、历史零误报实验、钩子端到端、独立 Critic（见 §5） | 命令输出（§5） |
| 7 | 对接合并文档 | DONE | 本文档（`分支对接合并/feat-ladybird-gap-batch对接合并文档.md`） | 本文档随分支提交 |
| 8 | **用户指令合并** | DONE | 已执行（2027-01-02）：对 main `795f30b` 预演 1 冲突（CHANGELOG `### 新增` 双方行都留）→ merge `9ab055c` → 合并后修复 `daffdba`（check 步骤表补两条 eval selftest）→ 门禁全绿 → push `795f30b..daffdba` | merge `9ab055c` + fix `daffdba` + push |
| 9 | 合并后收尾 | DONE | 状态文件已标；workflow_status / audit-history 各一节；ICM 已存；worktree 与分支已删；gh-pages `141244e` verify-online 59/59 | 记录更新 |
| 10 | 上线注意 | - | **不 bump 版本、不打 tag**；docs/contributing(.en).md 属站点源 → 已重建站点并推 gh-pages `141244e`（verify-online 59/59）；Actions 仍被禁，本次无 workflow 改动；npm 未上架不涉及 | - |

若只想要一部分：两个 commit 互相独立（`7d17cad` 只碰 commit-lint 相关 6 文件；`8540de8` 碰 check + 文档 10 文件，其中 CONTRIBUTING/CHANGELOG/package.json 与上一个 commit 相邻但不重叠行），可分别 revert；本文档 commit 也独立。

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-ladybird-gap-batch`）
- 分支：`feat/ladybird-gap-batch`；基线（merge-base）：`main` @ `aac4738`（2027-01-02，`merge: 合入 feat/pack-smoke（npm pack 发版包冒烟脚本）`）
- 分支 commit：`7d17cad feat: 提交信息本地检查脚本 commit-lint 与 CONTRIBUTING 提交规范`；`8540de8 feat: 本地门禁一条命令 npm run check 与 CI 描述修正`；`f279feb docs: feat/ladybird-gap-batch 对接合并文档`；`83504b5 fix: 按 Critic 六条 MINOR 修 check 与 commit-lint 的边界`；`7794d87 docs: 对接合并文档回填 Critic 修复与复验证据`；最终统计补记 commit 随分支提交
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `9ab055c` + fix `daffdba`；见 §6 合并记录）
- 来源（Phase A 状态文件）：`Ladybird参考的结果计划指南.md` §5.1（B-P2-1、B-P2-2）与 §6.3 端到端计划；参考仓库 `LadybirdBrowser/ladybird` @ `e8606f2b`（`Meta/lint-commit.sh`、`lint-commits.yml`、`Meta/lint-ci.sh` 的设计，零代码复制）

## 2. 背景与验收范围

- 用户拍板（2027-01-02，B0 AskUserQuestion）：「两批都批（推荐）」+ 提交规则口径「默认口径（推荐）」（只判结构：类型前缀白名单 + 可选 scope、冒号后非空、标题不以句号结尾、有正文须空行分隔；不判中文；`Merge ` 开头自动消息豁免）。
- 批次边界：只做 B-P2-1（提交信息机器校验）与 B-P2-2（本地门禁单入口 + 文档对齐）。**不做**：任何 workflow 改动、任何 lib/ 改动、新增依赖、版本 bump、站点改动；不碰其他会话的未提交改动。
- 验收标准：
  1. `scripts/commit-lint.mjs` 存在并可用：`<file>` / `--stdin` / `--help`，exit 0/1/3；规则符合默认口径；拷成 commit-msg 钩子后真能拦坏提交、放好提交（端到端实测：普通 clone 与 worktree 双验）。
  2. `test/commit-lint.test.mjs`：每条规则至少一红一绿，CLI 用法错覆盖。
  3. 历史实验：规则写入点 `01c9aed` 之后的真实提交 0 误报；最近 300 条给出对照统计。
  4. `scripts/check.mjs` 存在并可用：`npm run check` 全量、`--only <步>` 单跑、失败给原因、exit 0/1/3；步骤表与 ci.yml 的 test / lint / skill-lint 三个作业 `run:` 行逐条一致。
  5. `test/check.test.mjs`：步骤表对账（CI 加门 → 测试红）+ 假 spawn 覆盖 pass/fail/could-not-start/git-diff 脏 分支 + CLI `--only validate` 真跑。
  6. 文档对齐：CONTRIBUTING 中英、docs/contributing 中英、PR 模板中英、CHANGELOG；`CONTRIBUTING.md:49` CI 矩阵句与 ci.yml 一致；docs/contributing 是 prose-lint 目标，`validate --prose` 必须过。
  7. 门禁：定向测试全绿、`validate --prose` 绿、eslint 绿、`verify status` exit 0（无 stale 行）、全量 fast 不回归；独立 Critic 无未关闭的 BLOCKER/MAJOR。

## 3. 改动总览

- `git diff --shortstat aac4738..HEAD`（HEAD=`7794d87`，5 个 commit；最终统计补记 commit 略增本文档）：**13 files changed, 759 insertions(+), 12 deletions(-)**（2 feat + 本文档 2 次 + Critic 修复 1 次）。
- commit 1 `7d17cad`（6 文件 +212）：新增 `scripts/commit-lint.mjs`（88 行）、`test/commit-lint.test.mjs`（88 行）；修改 `package.json`（+`commit-lint` script）、`CONTRIBUTING.md` / `CONTRIBUTING.en.md`（各 +18：新「提交信息」节）、`CHANGELOG.md`（+1 条）。
- commit 2 `8540de8`（10 文件 +243 −12）：新增 `scripts/check.mjs`、`test/check.test.mjs`；修改 `package.json`（+`check` script）、`CONTRIBUTING.md` / `CONTRIBUTING.en.md`（pre-PR 块改 `npm run check` + CI 矩阵句修正，各 9 行变）、`docs/contributing.md` / `docs/contributing.en.md`（:24 各 1 行）、`.github/pull_request_template.md` / `.en.md`（各 1 行）、`CHANGELOG.md`（+1 条）。
- commit 3 `f279feb`（本文档，1 文件 +243）：`分支对接合并/feat-ladybird-gap-batch对接合并文档.md`。
- commit 4 `83504b5`（Critic 修复，7 文件 +88 −33）：`scripts/check.mjs`（终 124 行）、`scripts/commit-lint.mjs`（终 88 行）、`test/check.test.mjs`（终 156 行）、`test/commit-lint.test.mjs`（终 88 行）、`CONTRIBUTING(.en).md`、`CHANGELOG.md`；逐条内容见 §5 Critic 段。
- commit 5 `7794d87`（本文档修订，1 文件 +30 −24）：§3/§4/§5/§10/附录按 Critic 修复轮更新（19 测、修后全量、Critic 两轮、新钩子命令、解析范围）。
- 按领域：新增 5 个文件（2 脚本 + 2 测试 + 1 对接文档）；文档 7 文件（CONTRIBUTING ×2、docs/contributing ×2、PR 模板 ×2、CHANGELOG）；配置 1 文件（package.json 加 2 个 npm script）。无删除文件；无 lib/、bin/、workflow、skills/、site/ 改动。

## 4. 行为变更面

- **新脚本（维护者工具）`node scripts/commit-lint.mjs`**：`<file>` 读消息文件（commit-msg 钩子收到的路径）或 `--stdin`；`--help` 或 `-h`（须为唯一参数，多参数按用法错 exit 3）打印用法；exit 0 通过 / 1 违规（每条问题一行 stderr，前缀 `commit-lint:`）/ 3 用法错或读不到文件。文件只用 node: 内置模块（零相对 import，拷到钩子路径即可用——`git rev-parse --git-path hooks/commit-msg` 在普通 clone 与 worktree 里都有效，端到端实测见 §5）。规则：① 主题须 `<type>: <subject>` 或 `<type>(<scope>): <subject>`，`type` ∈ `feat/fix/docs/refactor/test/chore/perf/ci/merge/verify`，scope 为 `[a-z0-9,-]+`（逗号覆盖历史 `fix(verify,docs)`）；② 未知类型单独点名并列出全部类型；③ 标题不以 `.` 或 `。` 结尾；④ 有第二行时第二行必须为空（仅空白的行也算空行；正文空行分隔）；⑤ `Merge …`、`Revert "…"`、`fixup! `、`squash! `、`amend! ` 豁免全部规则；⑥ 注释行（`#` 开头）跳过，剪刀线 `# ---- >8 ----` 之后截断（git 行为）；⑦ CRLF 归一为 LF，首尾空行裁剪；⑧ 空消息报 `the message is empty`；⑨ 不判语言（中文/英文描述都过）。
- **新脚本（维护者工具）`node scripts/check.mjs` / `npm run check`**：无参 = 按 ci.yml 顺序跑 9 步（`test-fast` → `eval-selftest` → `validate` → `vendor-companions` → `stamp-skills` → `claude-plugin` → `readme-diagrams` → `lint` → `skill-lint`），打印 headline（`PASS: 9 of 9 gates passed.` / `FAIL: N of 9 gates failed.`）+ 每步一行 `- <name> [pass|fail] <摘要>`（test-fast 摘要 = `N tests, N pass, N fail, N skipped`，其余 = 输出最后一行，空输出 `exit 0`；列宽沿用 trust 的 rowOf/shorten）；`--only <步>` 只跑一步并打印完整输出；失败行 = stderr 最后一行（无则 stdout 最后一行，无则 `exit <status>`）；spawn 起不来 = `could not start: …`；`readme-diagrams` 步在脚本成功后追加 `git diff --exit-code -- docs/img/diagrams`：status 1（有改动）报 `docs/img/diagrams changed: …`，其它非 0（如 128 非 git 仓库）报 `git diff failed: …`；exit 0 全过 / 1 有失败 / 3 用法错。`lint` 步直接跑 `node_modules/eslint/bin/eslint.js .`（等同 `npm run lint` 的 `eslint .`）；文件不存在时该步不 spawn，直接以 `could not start: eslint is not installed: run npm install first` 失败。test-fast 失败但没打印计数（崩溃在汇总行之前）时回退到 stderr/stdout 最后一行（不会再显示 `exit 0`）。
- **新 npm scripts**：`commit-lint`（`node scripts/commit-lint.mjs`）、`check`（`node scripts/check.mjs`）。
- **文档**：CONTRIBUTING（中英）新增「提交信息」节（类型表、scope 规则、句号/空行规则、豁免、`--no-verify` 可跳、`cp scripts/commit-lint.mjs "$(git rev-parse --git-path hooks/commit-msg)" && chmod +x "$(git rev-parse --git-path hooks/commit-msg)"` 安装一行、`--stdin`）；「在你开 pull request 之前」块改为 `npm test` + `npm run check` 并解释本地镜像；CI 矩阵句由「Ubuntu 和 macOS 上用 Node 22 和 24…Ubuntu 上用 Node 22 运行 linter」改为「Ubuntu（Node 22 和 24）和 Windows（Node 22）…Ubuntu（Node 22）上运行 linter」（EN 同改）；docs/contributing（中英）:24 改指 `npm run check`；PR 模板（中英）第二条勾选从 `npm run lint` + `validate --prose` 换成 `npm run check`（保留 `npm test` 勾选）。
- **兼容性与迁移**：无破坏性变更。CLI 命令数 31 不变、技能数不变（分支基线 14；合并时 main 已有 15 = 新增 100x-check-skill，与本分支无关）、配置键不变、输出文案不变、数据格式不变。已装的本地钩子（若有人自行装过）不受影响；未装钩子的人完全无感。`npm test` 全量会多跑 16 个新测试（2 个新文件）。

## 5. 验收证据

（2027-01-02，Windows 10，Node v24.22.3，worktree `.worktrees/feat-ladybird-gap-batch`；全部为实际运行输出摘要；修后树 HEAD = `83504b5`）

**定向测试（修后树，19 测）**
- `node --test test/commit-lint.test.mjs` → **8 tests / 8 pass / 0 fail**：8 类型 × 有/无 scope 全过 + `fix(verify,docs):` 复合 scope 过；`Merge branch/pull request`、`Revert "…"`、`fixup!/squash!/amend!` 豁免；无前缀/全角冒号/未知类型（点名并列出 10 类型）/大写类型/坏 scope/空 subject 分别被点名；句号 `.`/`。` 两例；正文无空行；空白第二行算空行（`'docs: x\n \nbody'` 过）；注释行与剪刀线（`# ---- >8 ----` 之后截断）；空消息与仅注释；CRLF 与 LF 等价；CLI（文件通过/文件失败 exit 1 前缀 `commit-lint:`/`--stdin` 通过/`--stdin` 失败/`--help` exit 0/`--help junk` exit 3/无参 exit 3/未知 flag exit 3/缺文件 exit 3 `cannot read`）。
- `node --test test/check.test.mjs` → **11 tests / 11 pass / 0 fail**：步骤表 9 步与 ci.yml test/lint/skill-lint 三个作业的 `run:` 行按签名双向 `deepEqual`（映射 `npm run test:fast`→`scripts/test-fast.mjs`、`npm run lint`→`node_modules/eslint/bin/eslint.js .`、`node X && git diff --exit-code D`→X+diff=D；跳过 `git config`/`npm ci` setup 行）；解析器读 `- name:` + 下一行 `run:` 形态（synthetic yaml）、多行 `run: |` 大声失败（`multi-line run step`）；summarize（tap counts / test-fast 空输出 `null` / 末行 / 空输出 `exit 0`）；假 spawn 全过 headline `PASS: 9 of 9 gates passed.`；validate 失败取 stderr 末行 + `FAIL: 1 of 9`；test-fast 失败按 counts（不取 duration 行），无计数崩溃回退末行（`node: bad option`）；spawn error → `could not start: spawnSync ENOENT`；git diff 脏（status 1）→ `docs/img/diagrams changed: …` 且 full 含文件名；git diff status 128 → `git diff failed: fatal: not a git repository`；空 cwd 缺 eslint → `could not start: eslint is not installed: run npm install first` 且 spawn 未被调用；CLI `--help` 0 / `--nope` 3 / `--only` 缺参 3 / `--only nope` 3 / `--only validate` 真跑 exit 0 且输出含 `validate ok. prose lint ok`。
- 两文件合跑：**19 tests / 19 pass**（`node --test test/commit-lint.test.mjs test/check.test.mjs`）。

**历史零误报实验（批准前约定的最小实验）**
- 规则写入点 `01c9aed`（`docs: 提交信息改用中文（写入规则与贡献指南）`）之后到分支文档提交的全部提交：**25 条 / 违规 0**（`git log 01c9aed..HEAD --format='%h%x00%B%x01'` 逐条过 `lintMessage`；含本分支 `7d17cad`/`8540de8`/`f279feb`，且每条 `git log -1 --format=%B | node scripts/commit-lint.mjs --stdin` 实测通过）。
- 最近 300 条对照（`git log -300 aac4738`）：**300 条 / 命中 44**——全部在规则写入之前（无前缀 `Pin 0.2.3 …`、旧类型 `site:`/`readme:`/`finish:` 等旧风格），证明规则不是空转；全历史 666 条 / 命中 284（同为旧风格）。scope 逗号规则由首轮实验发现（历史有 `fix(verify,docs):`）后放宽（46→44 即此两例）。
- 钩子端到端（安装命令按 CONTRIBUTING 原样）：普通临时仓库 `cp … "$(git rev-parse --git-path hooks/commit-msg)" && chmod +x …` → `git commit -m "更新 README"` 被拦（stderr 首行 `commit-lint: the subject must be …; got "更新 README"`，**commit 退出码 1**、无 commit 产生）；`git commit -m "docs: 添加说明"` 成功。**worktree 场景**（`.git` 是文件）：同一命令安装成功，坏提交 rc=1 / 好提交 rc=0 实跑通过。首轮实测暴露 `cp` 后相对 import（`./plain.mjs`）找不到 → 已内联 `--help` 判断、去掉唯一相对 import（只剩 `node:fs/path/url` 三个内置 import）。

**门禁**
- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- `node scripts/check.mjs --only lint`（= `npm run lint` 同款 eslint .）→ pass（exit 0）。
- `check --only` 其余步骤逐个真跑：`validate`（validate ok. prose lint ok）、`readme-diagrams`（drew the diagrams in docs\img\diagrams + `git diff --exit-code docs/img/diagrams` 空）、`skill-lint`（ok. 6 rules）、`eval-selftest`（selftest ok）、`vendor-companions`（ok unslop-text 0.1.0 at 9755684）、`stamp-skills`（every skill already carries the stamp）、`claude-plugin`（plugins/100x is current）→ 全部 `PASS: 1 of 1 gates passed.`。
- `node bin/100x.mjs verify status` → **exit 0**（117 行 holds/waived，0 stale；本分支没改 verify 台账）。
- 全量 fast（`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`，worktree HEAD `8540de8` 树）→ **tests 1255 / pass 1202 / fail 0 / cancelled 0 / skipped 53 / duration 534.1 s，exit 0**；其中 `✔ the step list mirrors the gates the test, lint and skill-lint jobs of ci.yml run`、`✔ every type passes with or without a scope…` 等 16 个新用例在内。

**独立 Critic（只读子代理；第 1 轮审 `aac4738..8540de8`，第 2 轮聚焦复验 `83504b5`）**
- 第 1 轮：**Approve**，0 BLOCKER / 0 MAJOR / 6 MINOR / 8 NOTE。它自己跑：16/16 定向测试、`--only validate/lint/skill-lint`、eslint、历史实验（24 条 0 误报；近 300 条命中全在规则写入前）。
- 6 条 MINOR 全部修于 `83504b5`：① test-fast 失败无 stdout 时不再显示 `exit 0`（`summarize` 无计数返回 null，失败回退 stderr/stdout 末行）；② 对账测试兼读 `- name:` + `run:` 形态、多行 `run: |` 大声失败；③ 缺 node_modules 的 lint 步报 `eslint is not installed: run npm install first`（不 spawn）；④ 钩子安装行改 `git rev-parse --git-path`（普通 clone 与 worktree 双实测）；⑤ CHANGELOG 46→44、措辞「零相对 import」；⑥ 空白第二行按空行处理。另顺修 2 条 NOTE：git diff 状态非 0/1 报 `git diff failed: …`；`--help` 要求恰一个参数。
- 第 2 轮（聚焦复验 `83504b5`）：**六条逐条 FIXED，最终 Approve**（0 BLOCKER/MAJOR）。它自己跑：19/19 测试、`validate --prose`、`--only validate`、eslint 改动文件、`01c9aed..HEAD` 26 条 0 误报、`aac4738` 近 300 条复算=44 与 CHANGELOG 一致；其附注：CHANGELOG 的「至文档提交 25 条」是历史口径（HEAD 已 26），表述可接受非错误。

**未跑/不跑的**：Linux/macOS 实跑（本机仅 Windows；CI 若恢复会自动覆盖 Ubuntu 22/24 + Windows 22）；`npm run check` 不带参数的整轮全跑（其 9 步已分别以 `--only` 真跑 + 全量 fast 覆盖，整轮再跑一遍只是串起来，届时由合并后门禁复验或 CI 覆盖）；真实 PR 上的 commit-lint（无 PR 流、Actions 被禁）。

## 6. 合并步骤

```bash
cd <主工作区>
git status --short                 # 确认不混入其他会话未提交改动（历史上常有并发会话的未提交文件，避开）
git log --oneline -1 main          # 记下当时 main HEAD（本分支预演时 main = bfd0891）
git merge-tree --write-tree --name-only feat/ladybird-gap-batch main   # 复演；exit 0 且第一行是 tree oid = 无冲突可直合
git merge --no-ff feat/ladybird-gap-batch -m "merge: 合入 feat/ladybird-gap-batch（提交信息本地检查 + npm run check 本地门禁 + CI 描述修正）"
node --test test/commit-lint.test.mjs test/check.test.mjs
node bin/100x.mjs validate --prose
node scripts/check.mjs --only lint
node bin/100x.mjs verify status
# 可选（合并后一次全量；本机约 12–24 分钟）：
# X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
git push origin main
git worktree remove .worktrees/feat-ladybird-gap-batch; git branch -d feat/ladybird-gap-batch
```

**合并记录（合并时执行者补记）**：merge commit `______`（父 `______` + `______`）；合并后门禁实测 `______`；push `origin/main` `______` → `______`；worktree/分支清理 `______`。若合并时 main 已前进：重跑 `git merge-tree` 并按 §7 的「main 前进后」流程更新本节与 §7。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `795f30b`，比 §7 预演点 `bfd0891` / `6b6789a` 又前进多笔：rules-sync、bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches、brainmaxxing-profile-writeback、entry-docs-guard、release-cache-zizmor、cursor-plugins-gap-batch 各合并与收尾）：`git merge-tree --write-tree --name-only feat/ladybird-gap-batch main` → 1 个冲突文件（`CHANGELOG.md`）。
- 冲突解决：`CHANGELOG.md`（`### 新增` 节，1 块）：main 2 行（入口文档守卫、zizmor job）在前 + 分支 2 行（check.mjs、commit-lint.mjs）接后。
- `git merge --no-ff feat/ladybird-gap-batch` → merge commit **`9ab055c`**（父 `795f30b` + `8e2fd31`；13 文件 +761/−12，含本文档）。
- 合并后修复 **`daffdba`**：`test/check.test.mjs` 的步骤对账抓到 `scripts/check.mjs` 的 STEPS 镜像少了 main 新增的两条 eval selftest（`evals/routing`、`evals/check-skill`——分支 base 之后别的合并加进 ci.yml test 作业）→ STEPS 在 eval-selftest 之后按 ci.yml 顺序补 `routing-eval` / `check-skill-eval`，`--help` 名单断言同步为 11 步；两条 selftest 本机 `selftest ok`；定向 19/19。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 19 测（commit-lint + check）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；site build + `verify-static` ok；全量 `npm run test:fast` **1326 tests / 1271 pass / 0 fail / 55 skipped**（150 s）。
- 推送：`git push origin main` → `795f30b..daffdba`（合并 + 修复；两笔文档提交同推）。
- 站点：docs/contributing(.en).md 属站点源 → gh-pages `aa631dc`→**`141244e`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-ladybird-gap-batch`（node_modules junction 先拆）已删，主树 node_modules 完好；分支 `feat/ladybird-gap-batch` 已删（was `8e2fd31`）。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

- 预演时间点：2027-01-02，`main` = **`bfd0891`**（`verify: 合并后 resync msg-locale 行…`；相对本分支基线 `aac4738` 已前进 20 个 commit，含 `feat/codex-security-gap-batch` 合入——新增 `100x-check-skill` 技能，技能数 14→15）。
- `git merge-tree --write-tree --name-only feat/ladybird-gap-batch main` → **exit 0，无冲突**（tree `8f82a637e18b0fbb267e959ef352af443829ab45`）。**直接合并即可**。
- 复演（同日稍晚，main 前进到 **`6b6789a`**，合入 `feat/hatchet-gap-batch`（100x mcp install + llms.txt））：`git merge-tree --write-tree --name-only feat/ladybird-gap-batch main` → **exit 0，无冲突**（tree `ae649d1602c4971dc84dd768c7a1a25f9643f126`）。合并时按 §6 再演一次。
- 同次预演对其他本地在途分支（口径：`git merge-tree --write-tree --name-only feat/ladybird-gap-batch <对方>`；双方都是本分支基线 aac4738 之后的分叉）：

| 对方分支 | exit | 冲突文件（实测） | 整合指引 |
|---|---|---|---|
| feat/bloodbrowser-gap-batch | 1 | `CHANGELOG.md`、`docs/contributing.en.md`、`docs/contributing.md`、`verify/history.tsv`、`verify/ledger.tsv` | CHANGELOG：双方 `[Unreleased] → 新增` 顶部条目都保留（先放哪边都行，按先合入者在前）；docs/contributing(.en).md：本分支只改 :24 一行（交 PR 前清单），对方改的是同文件其他段落，若同一 hunk 冲突则两边句都保留（`npm run check` 句 + 对方的句）；台账两文件是追加型：双方行都保留、history 按 checked_at 顺序 append。 |
| feat/bloodwright-engine | 1 | `CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv`、`分支对接合并/feat-write-denied-hint对接合并文档.md` | CHANGELOG 双方条目保留；台账追加；对接文档冲突与本分支无关（两分支都在改那份历史文档）：取对方版本或两边句子都保留。 |
| feat/demolab-p2-batches | 1 | `verify/ledger.tsv` | 台账追加行都保留。 |
| feat/entry-docs-guard | 1 | `CHANGELOG.md` | 双方条目保留。 |
| feat/hatchet-gap-batch | 1 | `CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv` | 同 bloodbrowser 行。 |
| feat/release-cache-zizmor | 1 | `CHANGELOG.md` | 双方条目保留。 |
| feat/rules-sync | 1 | `CHANGELOG.md`、`docs/design.en.md`、`docs/design.md`、`lib/commands/index.mjs`、`verify/history.tsv`、`verify/ledger.tsv` | CHANGELOG/台账同前；`docs/design(.en).md` 与 `lib/commands/index.mjs` 是 rules-sync 与中间 main 的既有分歧（该分支自身与 main 的合并问题，**非本分支改动引入**；本分支对这三个文件零改动）——先让 rules-sync 解决它和 main 的冲突或先合它，再合本分支；若在本分支合并时撞上，取主线/对方版本即可。 |
| feat/brainmaxxing-profile-writeback | 0 | — | 无冲突。 |
| feat/noodle-skill-trigger-eval | 0 | — | 无冲突。 |

- 通用指引：本分支改过的「共享追加型文件」只有 `CHANGELOG.md`（[Unreleased]→新增 顶部 2 条）、`CONTRIBUTING(.en).md`、`docs/contributing(.en).md`、`package.json`（scripts 加 2 键）、PR 模板 ×2、`verify/ledger.tsv`/`verify/history.tsv`（本分支**没有**改台账——实测 `git diff --stat aac4738..8540de8` 不含 verify/，上表台账冲突来自对方分支与中间 main 的分歧，不是本分支引入）。**合并后必跑**：`node bin/100x.mjs verify status`（若有台账行 stale：`100x verify run <id>` + `100x verify sync <id> --note "…"`）。
- main 前进后：重跑 `git merge-tree --write-tree --name-only feat/ladybird-gap-batch main`；若出现冲突，按上表同文件类型的整合指引处理并在本节记录新预演时间点的 main HEAD 与 tree。

## 8. 回滚

- 合并前：`git branch -D feat/ladybird-gap-batch`（worktree 先 `git worktree remove .worktrees/feat-ladybird-gap-batch`）。
- 合并后整体：`git revert -m 1 <merge-sha>`。
- 按 commit（两个 feat 互相独立，可单手 revert）：`git revert 8540de8`（B-P2-2：check + 文档对齐）与/或 `git revert 7d17cad`（B-P2-1：commit-lint）；文档 commit 单独 `git revert <doc-sha>`。
- 回滚后复跑 §6 的门禁四条（commit-lint/check 测试、validate --prose、lint、verify status）。注意：revert 后 `npm run check` 不再存在；有人若已把 `scripts/commit-lint.mjs` 拷成 `.git/hooks/commit-msg`，需自行删除该钩子文件

## 9. 上线注意

- **不 bump 版本、不打 tag**（package.json 保持 0.2.3；main 未到发版点）。
- 站点未动（site/、README 均未改）→ gh-pages 不重建。
- Actions 仍被禁（`known-issues.md` 2026-12-29 在案）：本次零 workflow 改动、零 CI 依赖；push main 不触发任何 run，符合现状。
- 发布面：`scripts/` 不在 npm 包 `files` 白名单（只有 `scripts/install.sh`），发布包内容不变；发版流程无新增步骤。
- 使用面变化：CONTRIBUTING 里的 `npm run check` 需要 `node_modules`（lint 步）；无 node_modules 的克隆可用 `node scripts/check.mjs --only <步>` 跑其余 8 步。commit-lint 钩子是可选的本地安装，未安装者无感。
- 等用户的合并指令再执行 §6；不要提前 push、不要把分支合到 main。

## 10. 已知限制

- **不判中文**：默认口径明确不判语言（中文检测不可靠）；英文描述的合规提交仍会通过，规则靠类型前缀兜底。
- **本地钩子可绕过**：`--no-verify` 跳过 commit-msg；没装钩子的克隆没有提交时检查。PR 侧提交检查未接（Actions 被禁；恢复后若要接须用 `pull_request` 而非 `pull_request_target`，`test/workflows.test.mjs:149` 有先例，且要自写 job + 补 workflows.test 规则）。
- **规则集冻结**：类型白名单与 scope 字符集按当前历史冻结（含 `merge`/`verify`、scope 可含逗号）；新类型/新形态要同时改 `scripts/commit-lint.mjs` 的 `TYPES` 与 `test/commit-lint.test.mjs`（CONTRIBUTING 已写明）。
- **`Merge …` 豁免**：`git merge` 的英文自动消息（`Merge branch …`、`Merge feat/x: …`）一律不检查——历史里合并提交就是这种形态（规则写入前的 11 条 `Merge …` 是历史遗留，合并合入主线的 merge commit 由合并者写 `merge: 合入 …`）。
- **`npm run check` 全量较慢**：含 test:fast（本机 12–24 分钟量级）；Windows 本机默认并发会 OOM（known-issues 在案），全量请用 `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` 或 `--only <步>`；check.mjs 调的仍是 CI 同款 `scripts/test-fast.mjs`（未加并发参数，与 CI 完全一致）。
- **lint 步依赖 node_modules**：没有时该步 fail（`could not start: eslint is not installed: run npm install first`，不 spawn），其余步骤不受影响。
- **步骤表解析范围**：对账测试读两种单行形态（`- run: <cmd>` 与 `- name:` + 下一行 `run: <cmd>`）；ci.yml 的 test/lint/skill-lint 三个作业若引入多行 `run: |`/`>` 门，断言会红（`multi-line run step`）并点名该 job，需要把解析扩展一下。
- **未在 Linux/macOS 实跑**：本机是 Windows + Git Bash；全量 fast 与各步都在 Windows 上跑过（§5）。CI（若恢复）会在 Ubuntu 22/24 与 Windows 22 上复验；新测试只用 node: 内置模块，跨平台。
- **`--only validate` 在测试里真跑**：`test/check.test.mjs` 最后一个用例 spawn 一次真 CLI（~3 s），全量套件时间略增。
- 合并预演对 main 无冲突的结论只对 `bfd0891` 成立；main 每前进一次，按 §7 末条重演。

---

## 附录 A：commit-lint 规则表（`scripts/commit-lint.mjs`）

| # | 规则 | 通过例 | 失败例（报错首行关键词） | 测试用例 |
|---|---|---|---|---|
| 1 | 主题形如 `<type>: <subject>` 或 `<type>(<scope>): <subject>` | `feat: 新增提交信息校验`；`fix(cli): 修退出码` | `更新 README`（`the subject must be "<type>: <subject>" or "<type>(<scope>): <subject>"`）；`docs：更新`（全角冒号）；`fix:`（空 subject）；`fix(Cli): x`（大写 scope）；`docs(): x`（空 scope） | `every type passes…` / `a subject without a type…` |
| 2 | type ∈ `feat, fix, docs, refactor, test, chore, perf, ci, merge, verify` | 10 类型逐一 | `update: 更新 README`（`"update" is not a type; the types are feat, fix, docs, refactor, test, chore, perf, ci, merge, verify`） | 同上 |
| 3 | scope 字符集 `[a-z0-9,-]+` | `fix(verify,docs): 复合 scope 用逗号`；`docs(handoff): …` | 含大写/空/其他字符 → 落入规则 1 的格式报错 | `every type passes…` |
| 4 | 标题不以 `.` 或 `。` 结尾 | `docs: 更新 README 的说明` | `docs: 更新 README.`；`docs: 更新 README。`（`the subject ends with a period; drop it`） | `a subject that ends with a period or 。 fails` |
| 5 | 有正文时第二行必须为空行 | `docs: x\n\n正文第一行\n第二行` | `docs: x\n正文直接跟上`（`line 2 must be empty: one blank line separates the subject from the body`） | `a body must be separated…` |
| 6 | git 自动消息豁免：`Merge `、`Revert "`、`fixup! `、`squash! `、`amend! ` | `Merge branch 'main' into feat/x`；`Revert "docs: …"`；`fixup! docs: x` | （豁免=不检查） | `merge, revert and autosquash messages are exempt…` |
| 7 | 注释行（`#`）跳过；剪刀线 `# ---- >8 ----` 之后截断；CRLF→LF；首尾空行裁剪 | 带 git 注释的消息；`--verbose` 带 diff 的消息；CRLF 消息 | 仅注释/空 → `the message is empty` | `comment lines and everything after the scissors line are ignored…` / `CRLF line endings pass…` |
| 8 | 不判语言（中文/英文描述都过） | `feat(scope-1): the subject in English` | —（不是规则） | `every type passes…` |

CLI：`<file>`（= git commit-msg 钩子参数）/ `--stdin` / `--help`（`-h` 任意位置）；exit 0 / 1（每条问题 `commit-lint: …` 一行 stderr）/ 3（用法错、未知 flag、缺文件 `cannot read …`）。文件零相对 import（`node:` 内置除外），`cp` 可独立充当钩子。

## 附录 B：`npm run check` 步骤 ↔ `.github/workflows/ci.yml` 对照表

| # | step | ci.yml job | ci.yml `run:` 原行 | 本地等价命令 |
|---|---|---|---|---|
| 1 | `test-fast` | test | `npm run test:fast` | `node scripts/test-fast.mjs`（X100_FAST=1 node --test test/*.test.mjs） |
| 2 | `eval-selftest` | test | `node evals/agentic/run.mjs --selftest` | 同 |
| 3 | `validate` | test | `node bin/100x.mjs validate --prose` | 同 |
| 4 | `vendor-companions` | test | `node scripts/vendor-companions.mjs --check` | 同 |
| 5 | `stamp-skills` | test | `node scripts/stamp-skills.mjs --check` | 同 |
| 6 | `claude-plugin` | test | `node scripts/build-claude-plugin.mjs --check` | 同 |
| 7 | `readme-diagrams` | test | `node scripts/readme-diagrams.mjs && git diff --exit-code docs/img/diagrams` | 同（脚本 + `git diff --exit-code -- docs/img/diagrams`） |
| 8 | `lint` | lint | `npm run lint`（= `eslint .`） | `node node_modules/eslint/bin/eslint.js .` |
| 9 | `skill-lint` | skill-lint | `node scripts/skill-lint.mjs` | 同 |
| — | （不在 check 里）`git config --global core.autocrlf false`、`npm ci --ignore-scripts` | test / lint | setup 行，非门禁 | — |
| — | （不在 check 里）`actionlint`、`scorecard`、`coderabbit`、`ci-green` | 各自 job | 下载工具 / 仅 GitHub 上存在 | — |

`test/check.test.mjs` 的第一条用例把上表第 1–9 行的签名与 `STEPS` 双向 `deepEqual`：ci.yml 改了任一行而 `scripts/check.mjs` 没跟上（或反之）→ 用例红并打印差异。summarize 规则：`test-fast` 从 `ℹ tests/pass/fail/skipped N` 汇总成 `N tests, N pass, N fail, N skipped`；其余步骤取 stdout 最后一个非空行（空输出 `exit 0`）；失败取 stderr 最后一个非空行（无则 stdout 末行，无则 `exit N`）。

## 附录 C：复现命令速查

```bash
# 在 worktree（或合并后的主工作区）根目录
node --test test/commit-lint.test.mjs test/check.test.mjs     # 16 测
node scripts/commit-lint.mjs --stdin <<< "docs: 试一条"        # 单测一条消息（0）
node scripts/commit-lint.mjs --help
node scripts/check.mjs --help
node scripts/check.mjs --only validate                         # 单步，全输出
node scripts/check.mjs --only lint
node bin/100x.mjs validate --prose
node bin/100x.mjs verify status
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs  # 全量 fast（本机 ~9–24 分钟）
# 历史零误报复跑（规则写入点之后应为 0）：
git log 01c9aed..HEAD --format='%h%x00%B%x01' | node --input-type=module -e "
import fs from 'node:fs'; import { lintMessage } from './scripts/commit-lint.mjs';
const recs = fs.readFileSync(0,'utf8').split('\x01').map(s=>s.replace(/^\n/,'')).filter(s=>s.trim());
let bad=0; for (const r of recs){ const i=r.indexOf('\x00'); if(lintMessage(r.slice(i+1)).length) bad++; }
console.log('since-rule total:', recs.length, 'bad:', bad);"
# 装钩子（可选，本地一次；普通 clone 与 worktree 都有效）：
cp scripts/commit-lint.mjs "$(git rev-parse --git-path hooks/commit-msg)" && chmod +x "$(git rev-parse --git-path hooks/commit-msg)"
```
