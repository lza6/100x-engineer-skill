# feat/instructor-gap-batch 对接合并文档

> 分支：`feat/instructor-gap-batch` · 状态：**已合并**（2027-01-01，merge commit `df57daf`）；origin/main 已推，worktree 与分支已清理 · 撰写：2027-01-01 (+0800)
> 主项目：`100x-engineer-skill` v0.2.3 · 分支基点（merge-base）= main @ `a4dd67b`（`docs(memory): note the troubleshooting description fix in the round-5 audit history`）
> 依据：`结构化输出参考的结果计划指南.md`（Phase A 对标 `567-labs/instructor` 的结论 + Phase B 记录）

## 0. 三十秒看懂：这份文档解决什么问题、合并后得到什么效果

| 项 | 内容 |
|---|---|
| 一句话问题 | Phase A 对标后剩下的两个可解问题：**一改内容文件也要跑全量测试**（91 个测试文件、约 7–15 分钟），与**评审 findings 里的引文（「Quote the ask line」）没人能机械核对**（抄错、编造只能靠人读） |
| 一句话效果 | 合并后：`npm run test:changed` 按改动选测试（改 skills/docs 等只跑点名它的 24–32 个测试文件；改核心区仍全量）；`100x triage` 对「在 project.md / brief / 受跟踪文件里都找不到的引文」打一行 `warn`（不挡流程、不改 exit code） |
| 改动规模 | 11 文件（+826/−9）：新 3（2 个代码文件 + 本合并文档）+ 改 8；无新依赖；CLI 仍 29 命令；不动 ci.yml；verify 台账 5 行两轮 run+sync |
| 风险等级 | R1 = L1（纯新增 + 文档）；R2 = L2（动 `lib/review.mjs` 评审链路；只加警告、只在有 `Quote:` 行时出现） |
| 回滚 | `git revert <merge-sha>` 或合并前直接删分支（§8） |

### 0.1 前后对比（合并前 → 合并后）

| 场景 | 现在（main @ `a4dd67b`） | 合并后（本分支） |
|---|---|---|
| 改 `skills/100x/SKILL.md` 后想跑测试 | `npm run test:fast` → 91 个测试文件 / 1137 条测试全跑（本机实测基线 1123 条 892 s，见 §5） | `npm run test:changed` → 32 个测试文件（点名 `skills` 的测试 + 3 个全仓扫描测试） |
| 改 `docs/verification.md` | 全量 | 24 个测试文件 |
| 改 `lib/review.mjs` / `bin/*` / `scripts/*` / `package.json` | 全量 | **仍是全量**（核心区；测试通过 spawn 调 CLI 而不是 import，细粒度选择不 sound，见 §10 L1） |
| 改一个没有测试点名的文件（如 `CHANGELOG.md`） | 全量 | 只跑 3 个读 `git ls-files` 的全仓扫描测试（`fuzz-targets`、`no-personal-paths` 等） |
| 评审 findings 写了 `Quote: <某句任务书原句>`（抄错/编造） | 无人核对 | `100x triage` 输出多一行 `warn  F1 quotes "..." which is not in project.md, the brief or a tracked file. Copy a quote exactly, or leave the Quote line out.`（exit code 不变） |
| findings 没有 `Quote:` 行（旧格式，或评审者没写） | — | 一切照旧——`Quote:` 是可选的；无 Quote 行的 findings 输出与之前逐字节相同 |
| findings 的 `Quote:` 抄自 `project.md`、`brief.md`、`CONTRIBUTING.md`、代码段（受跟踪文件） | — | 命中，无警告；引文被 `"..."`/“...”/反引号包裹或在整句里也按 span 识别 |

### 0.2 优点 / 缺点

| 优点 | 缺点 |
|---|---|
| `test:changed` 零依赖、纯 Node 标准库、输出确定（排序去重）、规则可解释（core→全量；test 文件→自身；test 其它→全量；内容→点名；无点名→扫描型） | 核心区（`lib/`、`bin/`、`dsh/`、`scripts/`、根配置）改动仍全量——这是**保守**选择不是缺陷：测试里 `cli()` 是 spawn 不是 import，静态依赖图选不准 |
| 选不准时偏安全方向：未知路径→只跑 3 个全仓扫描测试；核心区→全量；空改动→不跑 | 内容文件的「点名」是文本匹配（路径或目录名），会**多选**（可接受）；语义层面的耦合（改一个常量的含义）不在点名范围——由 3 个全仓扫描测试与 CI 的全量 `test:fast` 兜底 |
| Quote 校验是**警告制**（用户拍板）：不改 exit code、不挡流程、旧 findings 不受影响；语料 = project.md + brief + 受跟踪文本（排除 `.100x/`，防止引文在 findings.md 里「找到自己」） | 只是提示，无强制力（用户拍板选此强度）；引文短于 12 字符不查（太短说明不了什么） |
| 台账 5 行按规 `verify run` + `verify sync`（每条有 note）；`verify status` exit 0（109 holds + 4 waived，0 stale） | 未接 CI（用户拍板；且 fork 的 Actions 被禁用，接入了也暂时验证不了——见 §9/§10） |
| 不改 ci.yml、不动依赖、不动 29 命令、不动 config 键、不动 skills | — |

## 1. 元信息

| 项 | 值 |
|---|---|
| 仓库 / 工作树 | `C:\Users\<name>\Desktop\100x\.worktrees\instructor-gap-batch`（worktree 在仓库外；主工作树 `Desktop\100x\100x-engineer-skill` 未动源码） |
| 分支 | `feat/instructor-gap-batch`（从 main @ `a4dd67b` 切出） |
| merge-base（分支基点） | `a4dd67b21ea6edcd098e700a3f6d23cb3fabe087`（= 分支创建时的 main HEAD） |
| 分支 commit（旧 → 新） | 见 §1.1（本文件与代码随分支提交） |
| 改动规模 | 11 文件 +826/−9（含本合并文档 335 行）；`git diff --shortstat` 实测见 §3.1 |
| 本分支覆盖的批次 | B-P3-1（R1 受改测试选择）+ B-P3-2（R2 引文校验）+ B-P3-3（验收/文档），依据 `结构化输出参考的结果计划指南.md` |
| 是否变更版本号 | 否（未 bump；`CHANGELOG.md` 的 `## [Unreleased]` 加了 2 条，发布时按既有流程改名） |
| 是否 push / 合并 | 已合并（2027-01-01，merge commit `df57daf`）、已推 origin/main；worktree 与分支已清理（§6 合并记录） |
| 基线实测（改动前，clean detached worktree @ a4dd67b） | 1123 tests / 1070 pass / 0 fail / 53 skip / 892 s / EXIT=0 |

### 1.1 分支 commit 列表

| # | commit | 内容 |
|---|---|---|
| c1 | `4374dd2` | `feat(test-select): npm run test:changed runs only the tests a change can move` —— R1：`scripts/test-select.mjs`、`test/test-select.test.mjs`、`package.json`（含 Critic 修复后的终态内容） |
| c2 | `f500f39` | `feat(review): parse a Quote line and warn when the quote is not in the project` —— R2：`lib/review.mjs`、`test/review.test.mjs`、`verify/ledger.tsv`、`verify/history.tsv`（两轮 run+sync） |
| c3 | `442685a` | `docs: contributing test:changed line, changelog and the merge document for feat/instructor-gap-batch` —— `docs/contributing.md`、`docs/contributing.en.md`、`CHANGELOG.md`、本文件 |
| c4 | `ec9c346` | `docs(handoff): record the merge-tree preflight and Critic review in the merge document` —— 本文件 §5.5 / §7 回填 |
| c5 | `803f7b9` | `docs(handoff): align the merge document with the measured numbers` —— 11 文件 +826/−9 等实测数字对齐 |
| c6 | `3fd2250` | `docs(handoff): re-run the merge preflight after main merged context-budget-gate (only CHANGELOG.md conflicts)` —— main 前进到 `f8549f3` 后 §7 重跑回填 |
| c7 | 本文件的 docs commit（仅补 §1.1 表） | 见 `git log` |

（合并前以 `git log --oneline main..feat/instructor-gap-batch` 为准；c3–c7 只动文档与 CHANGELOG，不动代码与台账。代码终态 = c1+c2。）

## 2. 背景与验收范围

### 2.1 用户拍板（2026-12-31 深夜 / 2027-01-01 凌晨，AskUserQuestion 四问）

| 问题 | 用户答复 |
|---|---|
| 新分支做哪些改动？ | **R1 + R2（推荐项）**——受改测试选择 + 引文子串校验；R3（累计 token 预算）无宿主跳过 |
| R1 是否接入 ci.yml？ | **不接 CI（推荐项）**——只做本地脚本 + 测试 + 文档（`npm run test:changed` 入口） |
| R2 强度？ | **警告制 + Quote 字段（推荐项）**——findings 格式加可选 `Quote:` 行；triage 找不到引文时打 warn，不改 exit code |
| 分支名？ | **`feat/instructor-gap-batch`（推荐项）** |

用户原话要点（同轮）：开新分支做，各会话工作我们的部分，稍后用户下指令再合并到主分支并上线；对接文档放 `分支对接合并/<分支名>对接合并文档.md`，越详细越好、可以批量写入；文档要说清「解决什么问题、按文档改完得到什么效果、优缺点、前后对比」；需要拍板的问题先用工具问、给选项和优缺点。

### 2.2 批次边界（做什么 / 不做什么）

**做**：
- R1：`scripts/test-select.mjs`（新）、`test/test-select.test.mjs`（新，13 条测试）、`package.json` 加 `"test:changed": "node scripts/test-select.mjs --run"`、`docs/contributing.md` + `docs/contributing.en.md` 验证仓库节、`CHANGELOG.md` Unreleased 两条。
- R2：`lib/review.mjs`（`DETAIL_LINE` 加 `Quote`；`FORMAT` 模板加 `Quote:` 行；`quoteSource`/`quoteMissing`；`checkTriage` 警告；`git` import）、`test/review.test.mjs` +5 条测试。
- 台账：`verify/ledger.tsv` + `verify/history.tsv` —— covers 含 `lib/review.mjs` 的 5 行按规 `verify run` + `verify sync`（`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`）。

**不做**（明确边界）：
- 不改 `.github/workflows/ci.yml`（用户拍板不接 CI）；不动 `test/workflows.test.mjs`。
- 不动其他 11 份 `*参考的结果计划指南.md`；不改 `结构化输出参考的结果计划指南.md` 之外的计划文件（状态文件在主工作树 untracked 更新，不进本分支）。
- 不做 R3（token 预算——100x 无自有 LLM 调用运行时）。
- 不引入依赖；不 bump 版本；不 push。

### 2.3 验收标准与结论

| # | 验收标准 | 结论 | 证据 |
|---|---|---|---|
| AC1 | R1：core 路径（`lib/`、`bin/`、`dsh/`、`scripts/`、`package.json`、`package-lock.json`、`eslint.config.mjs`）→ 选中全部测试 | 通过 | §5.1（`--paths lib/verify.mjs --json` → all:true, 91/91） |
| AC2 | `test/*.test.mjs` → 自身 + 扫描型测试；`test/` 其它（helpers/fixtures/fuzz）→ 全量 | 通过 | §5.1 + `test/test-select.test.mjs` |
| AC3 | 内容路径（skills/docs）→ 点名它的测试 + 扫描型；无点名路径 → 只选扫描型；空改动 → 不选 | 通过 | §5.1（skills→32、docs→24、未知→3） |
| AC4 | `--from <ref>`/`--paths`/`--list`/`--run`/`--json` 可用；`--list` 只打印文件；`--run` 用 node --test + X100_FAST=1 | 通过 | §5.1；`test/test-select.test.mjs` |
| AC5 | R2：`parseFindings` 解析 `Quote:`（含值在下一行），与 Where/Evidence 同机制；不影响既有解析（fuzz 约束不抛错、id/severity/title 合法） | 通过 | §5.2（fuzz 约束仍过 + review.test 终态 38/38） |
| AC6 | `checkTriage` 引文找不到 → warnings 一条；errors 与 exit code 不变；无 Quote 行输出不变 | 通过 | §5.2（新增测试见 6–8 条；含 CLI 级 exit 0） |
| AC7 | 引文匹配容错：外层引号/整句包裹（`"..."`、“...”、`` `...` `` 的 span ≥8 字符）、空白归一；语料排除 `.100x/`；非 git 沙箱回退 project.md + brief | 通过 | §5.2 |
| AC8 | 全量 `test:fast` 0 fail（含基线对比） | 通过 | §5.3（1137 tests / 1084 pass / 0 fail / 53 skip，EXIT=0） |
| AC9 | `eslint` 变更文件 0 错；`node bin/100x.mjs validate --prose` ok；`node scripts/skill-lint.mjs` ok | 通过 | §5.4 |
| AC10 | `verify status` exit 0、0 stale；5 行 run+sync 有记录 | 通过 | §5.5 |
| AC11 | 独立 Critic 审查（只读子代理）无未关闭 BLOCKER/MAJOR | 通过 | §5.6 |
| AC12 | 对接合并文档（本文件）+ 状态文件更新 + `merge-tree` 冲突预演（对 main 与在途分支） | 通过 | §6/§7 |

## 3. 改动总览

### 3.1 数字

**11 files changed, 826 insertions(+), 9 deletions(-)**（`git diff --shortstat a4dd67b..feat/instructor-gap-batch` 实测；含本合并文档 335 行——不含文档则 10 文件、+491/−9）。

### 3.2 新增文件（2 个代码文件，另有本合并文档）

| 文件 | 作用 | 规模 |
|---|---|---|
| `scripts/test-select.mjs` | R1 选择器：导出 `allTests`、`repoWide`、`names`、`selectTests`、`changedPaths`；CLI `--from <ref>` / `--paths` / `--list` / `--run` / `--json` / `--help`；`ROOT` 取脚本上一级 | 188 行 |
| `test/test-select.test.mjs` | R1 的 13 条测试：候选全集、扫描型动态识别、core→全量、test 其它→全量、test 文件→自身+扫描型、内容点名、未知路径→只扫描型、`names()` 目录形式、确定性/空改动、CLI `--list`/`--json`、`changedPaths`（临时 git 仓库：分支提交+工作树+untracked）、`--from` 坏 ref → exit 2、未知选项 → usage + exit 2、`--run`（X100_FAST + 退出码传播；剥 NODE_TEST_CONTEXT） | 134 行 |

### 3.3 修改文件（8）

| 文件 | 改了什么 | 为什么 |
|---|---|---|
| `package.json` | `scripts` 加一行 `"test:changed": "node scripts/test-select.mjs --run"` | 本地入口：`npm run test:changed`（可直接 `-- --from main`） |
| `lib/review.mjs` | ① `DETAIL_LINE` 加 `Quote`（finding 解析多一个 `quote` 字段，与 Where/Evidence 同机制，支持值在下一行）；② `FORMAT` 模板加 `Quote:` 行 + 一句说明（可选、会被检查）；③ `quoteSource(root)`：project.md + brief.md + `git ls-files` 的受跟踪文本文件（`QUOTE_TEXT` 后缀表；**排除 `.100x/`**；非 git 时只有前两者）；④ `quoteMissing(quote, source)`：整句或 `"..."`/“...”/`` `...` `` span（≥8 字符）任一命中语料即过，否则返回一行文本；行 <12 字符不查；⑤ `checkTriage` 在既有检查后对 `rows.filter(r => r.quote)` 推 `warnings`；⑥ import `git` from `./git.mjs` | R2：把 instructor `CitationMixin` 的「引文必须是源文本子串」思想落成**警告制**检查 |
| `test/review.test.mjs` | import `checkTriage` + `execFileSync`；+5 条测试：Quote 解析（含换行）、project.md 命中无警告、引号/整句包裹的 span 容错、伪造引文只 warn 不 fail、git checkout 下受跟踪文件引文命中而伪造仍 warn | R2 的测试 |
| `docs/contributing.md` | 「验证仓库」代码块加 `npm run test:changed` 一行 + 一段说明（core 全量 / 内容点名 / 无点名只扫描型；提交前仍以 test:fast 为准） | 行为变了文档同步改（仓库规矩） |
| `docs/contributing.en.md` | 同上的英文版 | 双语文档对 |
| `CHANGELOG.md` | `## [Unreleased]` 的「新增」加 2 条（test:changed；Quote 行 + triage warn） | Keep a Changelog 惯例 |
| `verify/ledger.tsv` | 5 行（`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`）`covers_hash`/`checked_at`/`commit` 更新为改动后 | 它们 covers 含 `lib/review.mjs`，改了就必须 run+sync |
| `verify/history.tsv` | +10 行（5 × `run` + 5 × `sync`，含 note） | 只追加台账 |

### 3.4 未改动（明确列出，便于合并复核）

`.github/**`（含 ci.yml、workflows.test.mjs）、`skills/**`、`plugins/**`、`site/**`、`dsh/**`、`bin/**`、`lib/` 其余 70+ 文件、`scripts/` 其余脚本、其他指南。

## 4. 行为变更面

| 面 | 变化 | 兼容性与迁移 |
|---|---|---|
| CLI 命令数 | **29 不变** | 无 |
| npm scripts | **+1**：`test:changed` | 纯新增；旧脚本不变 |
| `100x brief` 文本 | Findings format 模板多一行 `Quote: the ask line (Spec) or the rule or hunk (Standards) ...`，并多一句「The Quote line is optional and is checked: ...」 | 纯追加；旧 brief.md 仍可读；评审者不写 Quote 也完全合法 |
| findings 解析 | `parseFindings` 多解析一个 `quote` 字段（Where/Evidence 同级） | 旧的 findings 无 Quote → 字段 undefined → 后续逻辑全部跳过；fuzz 约束不破 |
| `100x triage` 输出 | 仅当 findings 有 `Quote:` 行且引文查无此文时，多一行 `warn  ...`（warnings 数组 +1） | **exit code 不变**（warnings 不参与成败）；errors 逻辑未动；`--json` 输出结构不变（warnings 字段本已存在） |
| `100x finish` | 无直接变化（它内部调用 checkTriage，warnings 随之带出但不影响判定） | 无 |
| 配置键 | 无新增/修改 | 无 |
| 数据格式 | `verify/ledger.tsv` 5 行 hash 更新、`history.tsv` 只追加 | 按台账规程；`verify status` exit 0 |
| 文档 | contributing 双语 + CHANGELOG 两条 | 文档站不需要重建（docs/*.md 改动不触发 site 重建——需要时合并后按 §9） |
| 技能 | 无变化（13 个 skills/*/SKILL.md 未动） | `validate --prose` 已过 |

## 5. 验收证据（全部实跑，worktree 内）

### 5.0 全量与定向一览

| 项 | 命令（cwd = 分支 worktree） | 结果 |
|---|---|---|
| 干净基线（detached worktree @ `a4dd67b`） | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | **1123 tests / 1070 pass / 0 fail / 53 skip / EXIT=0**（duration 892 s；日志 `%TEMP%/baseline-instructor-gap-run.txt`） |
| 变更后 #1（终态前，暴露了 1 个缺陷） | 同上 | 1137 tests / 1083 pass / **1 fail** / 53 skip / EXIT=1 —— 失败 = unslop 命名守卫（读 `git ls-files` 的那个守卫测试）：根因是 `test/test-select.test.mjs` 里写了守卫测试的完整文件名**字面量**，被守卫正则命中；**修复**：断言改指 `test/fuzz-targets.test.mjs`（本解析文档里同字面量也改为「unslop 命名守卫」）；**证明全量套件能抓到本分支的字面量失误**（这条守卫的职责） |
| 修后定向 | `node --test` 两个文件（unslop 命名守卫测试 + `test/test-select.test.mjs`） | **12 tests / 12 pass / 0 fail** |
| 变更后 #2（unslop 修复后、Critic 修复前） | 全量 fast 同上 | **1137 tests / 1084 pass / 0 fail / 53 skip / EXIT=0**（duration 874 s；日志 `%TEMP%/after-instructor-gap-run2.txt`） |
| 变更后 #3（终态：Critic 修复后的分支代码） | 全量 fast 同上 | **1144 tests / 1091 pass / 0 fail / 53 skip / EXIT=0**（duration 913 s；日志 `%TEMP%/after-instructor-gap-run3.txt`） |
| R1 定向（终态） | `node --test test/test-select.test.mjs` | **13 tests / 13 pass / 0 fail**（Critic 后补了 `--from` 坏 ref、未知选项、`changedPaths`、`--run` 4 条） |
| R2 定向（终态） | `node --test test/review.test.mjs` | **38 tests / 38 pass / 0 fail**（含新增 8 条；~39 s） |
| eslint（4 个改动 JS 文件） | `npx eslint lib/review.mjs scripts/test-select.mjs test/test-select.test.mjs test/review.test.mjs` | exit 0 |
| validate --prose | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| skill-lint | `node scripts/skill-lint.mjs` | `ok. 6 rules, skills and plugins\100x\skills.` |
| verify status | `node bin/100x.mjs verify status` | exit 0；109 holds + 4 waived；**0 stale**（改动后、sync 前为 5 stale） |

### 5.1 选择器实测（`node scripts/test-select.mjs --paths <p> --json`）

| 输入路径 | 选中测试数 | all | 说明 |
|---|---|---|---|
| `lib/verify.mjs`（core） | 91 / 91 | true | 规则：`lib/` → 全量 |
| `skills/100x/SKILL.md` | 32 | false | 点名 `skills` 的测试 + 3 个全仓扫描测试 |
| `docs/verification.md` | 24 | false | 点名 `docs` 的测试 + 扫描测试 |
| 一个没有测试点名的路径（测试里运行时拼出，避免自命中） | 3 | false | 只跑 3 个读 `git ls-files` 的全仓扫描测试（`fuzz-targets`、`no-personal-paths`、unslop 命名守卫） |
| `test/review.test.mjs`（测试文件） | 自身 + 3 扫描 | false | 规则：`test/*.test.mjs` → 自身 |
| `test/helpers.mjs` / `test/fixtures/clean.html` / `test/fuzz/*.js` | 91 / 91 | true | 规则：test/ 下非测试文件 → 全量 |
| `--from main`（当时 9 个改动路径：docs×2、lib/review.mjs、package.json、scripts/test-select.mjs、test×2、verify×2） | 91 / 91 | true | `--from` 走 `git diff --name-only --no-renames main...HEAD` + `git diff HEAD` + untracked |
| 空改动 | 0 | false | `selected: []`，`--run` 打印 nothing changed 并 exit 0 |

### 5.2 R2 的新增 8 条测试（`test/review.test.mjs` 尾部）

1. `a Quote line parses from a finding like Where and Evidence` —— 单行 Quote + 值在下一行的 Quote（多行机制与 Where/Evidence 相同）。
2. `a quote copied from project.md is found and draws no warning` —— 引用 `PROJECT_MD` 的「Make a thing that glows.」→ `warnings == []`。
3. `a quote wrapped in quotation marks and set inside a sentence is found by its span` —— `the brief says "Make a thing that glows." and nothing else` → 按 span 命中。
4. `a quote that is nowhere in the project is called out as not copied, without failing the triage` —— 伪造引文 → `errors == []`、`warnings == [1 条]`，形状 `F1 quotes "..." which is not in project.md, the brief or a tracked file. ...`。
5. `in a git checkout a quote from a tracked file is a quote, and one from nowhere still draws the warning` —— sandbox `git init` + 提交 `RULES.md` **与 `.100x`**（findings.md 进 git 后仍要 warn，钉住 `.100x/` 排除）；引 `RULES.md` 的句子命中（受跟踪语料），伪造句仍 warn。
6. `a quote that only the brief holds is a quote` —— 只在 brief.md 里的句子 → `warnings == []`（brief 语料）。
7. `triage prints the quote warning and still exits 0` —— CLI 级：伪造引文 → stdout 有 `warn  F1 quotes ...`、`triage complete`、**exit 0**。
8. `a quote too short to mean anything is let through; a long one must be in the source` —— `quoteMissing` 阈值（<12 字符不查）与 span 命中。

### 5.3 台账（`verify run` + `verify sync`，5 行）

改动 `lib/review.mjs` 后，`verify status` 报 5 行 stale（covers 含 `lib/review.mjs`）：`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`。
逐行 `node bin/100x.mjs verify run <id>`（全 `pass ... exit 0`）→ `verify sync <id> --note "<读了什么>"` → `verify status` **exit 0，0 stale**（109 holds + 4 waived = 113 行）。
**两轮**：Critic 修复又改了 `lib/review.mjs`（惰性 quoteSource + earlierRounds 注释）→ 5 行再次 stale → 再 run+sync 一遍。`verify/history.tsv` 共 +20 行（2 轮 × 5 run + 5 sync，带 note），`verify/ledger.tsv` 5 行 hash/时间更新。**未跳步**：没直接 `sync` 不 `run`、没删行、没 waive。

### 5.4 其它门（未跑也写明）

- 未跑 `npm test`（含浏览器/Playwright）；未跑 `site` 的 build/e2e/static（未动 `site/` 与 `docs/` 站内容输入？——动了 `docs/contributing*.md`，属于站点内容源；合并后如要刷站点按 §9 的 site 流程）；未跑 `validate:spec`（未动 skills/）；未跑 `readme-diagrams`/`stamp`/`plugin`/`vendor` `--check`（这些生成物均未触碰）。
- `eslint .` 全仓未跑（只跑 4 个改动 JS 文件；其余文件未动）。`node --test test/workflows.test.mjs` 在两次全量里通过（未改 ci.yml）。

### 5.5 独立 Critic 审查

- 审查者：独立只读子代理（Explore：Read/Grep/Bash），不改代码；输入 = 批准范围 + 验收标准 + 工作树 diff，不喂实现理由。
- 结论：**Request Changes**（1 MAJOR + 5 MINOR + 4 NOTE）。
- 已修复（全部在本分支内闭合）：
  - **MAJOR** `--from` 坏 ref / git 失败被静默吞成「无改动、exit 0」→ `gitLines` 改返回 `{ lines }` / `{ error }`；`changedPaths` 对解析不了的 ref、读不了的目录 `throw`；CLI 把 git 原文打到 stderr 并 **exit 2**；补测试（坏 ref → exit 2 + stdout 空；未知选项 → usage + exit 2；`changedPaths` 在临时 git 仓库实测「分支提交 + 工作树 + untracked」三分支）。
  - **MINOR** `quoteSource` 无条件执行（每次 `status`/`finish` 全仓读 ~7MB / ~320ms）→ 改为仅当 `rows.filter(r => r.quote)` 非空时才读；无 Quote 的 findings 零额外 I/O。
  - **MINOR** `parseArgs` 未知选项原始栈回溯 + exit 1 → `try/catch` → usage 到 stderr + exit 2。
  - **MINOR** 测试缺口 → 补：`.100x/` 排除（git 用例 `git add RULES.md .100x`，去掉排除该用例即失败）、brief 语料、短引文阈值、triage 警告但 exit 0（CLI 级）、`--from`/`--run`/`changedPaths`（test-select 9→13 条；review 35→38 条）。
  - **MINOR** docs 的「全量触发条件」清单与实现不一致 → contributing 双语 + CHANGELOG 同步为完整清单（含 `package-lock.json`、`eslint.config.mjs`、`test/` 非测试文件、仓库外路径、`--from` 用法）。
  - **NOTE** `Quote` 不渲染进 `earlierRounds`（下一轮 brief）→ 经查是有意的（brief 是引文语料，渲染进去会自命中）→ 在 `earlierRounds` 留注释说明。
  - **NOTE** 计数漂移（新测试文件自点名 → skills 31→32、docs 23→24）→ 文档已改实测值。
  - **NOTE** `QUOTE_TEXT` 白名单窄（~103 个无扩展名受跟踪文件不在语料，如 CODEOWNERS/Dockerfile）→ 沿用 `no-personal-paths` 的先例不改，记入 §10。
  - **NOTE** 「扫描型」= 读 `git ls-files` 的测试（不含 isolation-law 等只读 `test/` 的测试）→ 与批准定义一致，§10 说明。
- 复验：终态全量见 §5.0 #3；定向 test-select 13/13、review 38/38；eslint / validate --prose / verify status 全过。**无未关闭 BLOCKER/MAJOR。**

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

```bash
# 0) 在主工作树确认状态（只读）
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git status --short        # 期望：只有 untracked 的 *参考的结果计划指南.md（含 12 份他任务指南 + 本任务 结构化输出参考的结果计划指南.md）；tracked 干净
git log -1 --oneline      # 记下当时 main HEAD（预期仍为 a4dd67b 或其后)
git worktree list         # 应见 instructor-gap-batch / baseline-instructor-gap / 其他在途 worktree

# 1) 冲突预演（只读）：用当时 main 重跑
git merge-tree --write-tree --name-only feat/instructor-gap-batch main
#    期望：第一行是一个 tree OID（= 干净，无冲突行）；与 §7 的实测一致。
#    若 main 已前进：第一行仍是 tree 但可能有冲突行 → 按 §7 逐文件整合（§7 给了每处应合并成什么）。

# 2) 合并（--no-ff 保留分支历史；在 main 上）
git merge --no-ff feat/instructor-gap-batch -m "merge: feat/instructor-gap-batch (npm run test:changed + triage Quote warning)"
#    干净时生成一个 merge commit；无冲突。

# 3) 核对合并结果
git log -1 --format='%H %P %s'                        # 两个父：main 旧 HEAD + 分支 HEAD
git diff --stat HEAD^1 HEAD | tail -3                 # 11 文件 +826/−9（含本文档）
node bin/100x.mjs verify status; echo "verify=$?"     # 期望 exit 0，0 stale

# 4) 合并后复跑门禁（主工作树；本地，不依赖 Actions）
X100_FAST=1 node --test --test-concurrency=2 test/test-select.test.mjs test/review.test.mjs
node bin/100x.mjs validate --prose
npm run lint                    # 需 node_modules（本机已有）
node scripts/skill-lint.mjs
# 可选全量（~15 min）：X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs

# 5) 清理（可选，等确认合并已提交后）
git worktree remove "../.worktrees/instructor-gap-batch"
git worktree remove "../.worktrees/baseline-instructor-gap"
git branch -d feat/instructor-gap-batch    # -d 拒绝就说明没合干净，别 -D
```

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `cfdb8f2`，`origin/main` 同点）：`git merge-tree --write-tree --name-only feat/instructor-gap-batch main` → 树 `11ee7955691cbcba42d31169a5328e4f119bf1e6`、exit 1，冲突面与 §7.1 一致（仅 `CHANGELOG.md`；main 比 §7 实测时点前进的 `fa80e22`/`cfdb8f2` 只动 context-budget-gate 的对接文档，不碰本分支的文件；`docs/contributing(.en).md`、`package.json` 仍自动合并）。
- `git merge --no-ff feat/instructor-gap-batch` → merge commit **`df57daf`**（父：`cfdb8f2` + `b0d2a0e`；11 文件 +826/−9）。
- 冲突解决（按 §7.1 两全）：`CHANGELOG.md` 保留 main 的 6 条在前，本分支 2 条（`npm run test:changed`、`Quote:` 行）接在 `### 新增` 末尾，一个连续列表；无冲突标记残留。
- 合并后门禁全绿：`test/test-select.test.mjs` + `test/review.test.mjs` **51/51**（13+38）；`npm run test:fast` **1154 tests / 1101 pass / 0 fail / 53 skipped**（= 上次合并后 1133 + 本分支 21）；`npm run lint` exit 0；`validate --prose` ok；`skill-lint` ok（6 rules）；`readme-message --check` exit 0；`harnesses-docs --check` ok；`evals --selftest` ok。
- 台账 resync（不是本分支造成）：合并后 `verify status` 见 1 行 stale `release-dispatch`（nanomuse 波 `d9546e9` 改了 `.github/workflows/release.yml`：tag 发布正文支持 `docs/releases/<tag>.md`；dispatch 只报 checksum 的路径未变）→ `verify run release-dispatch` pass → `verify sync release-dispatch --note "…"` → `verify status` **exit 0（0 stale）**。账本改动单独提交 `03da7d2`。
- 清理：worktree `Desktop/100x/.worktrees/instructor-gap-batch` 已删（`node_modules` junction 先拆，main 的 `node_modules` 未受影响）；分支 `feat/instructor-gap-batch` 已删（`git branch -d`，was `b0d2a0e`）。
- 推送：`git push origin main`（`cfdb8f2` → 含 merge `df57daf`、resync `03da7d2`、本文档标记提交）。
- 站点：gh-pages 手动重建 → **`c212a9f`**（`site: rebuild for the feat/instructor-gap-batch merge (main 8d8299f)`，6 文件 +8/−4：contributing 两页的 `test:changed` 行、两首页 `test files` 93→94、构建计时噪声）；推送后 `node scripts/verify-online.mjs` → **59/59 通过**。

- 本分支**未 push**（远端无此分支名；`git ls-remote` 可验）；合并是本地的，push 由用户按既有流程决定（§9）。
- 合并后如要归档：把本文件顶部状态改为「已合并（merge commit `<sha>`）」+ `audit-history.md` 记一节（按既有合并收尾惯例）。

## 7. 冲突预判（`git merge-tree --write-tree --name-only` 实测）

实测时点：2027-01-01（+0800，分支 c5 `803f7b9` 之后）。对端 main HEAD = **`f8549f3`**（`Merge feat/context-budget-gate: context budget gate, dead-reference cleanup, first repeated benchmark`）。最初对 main=`5e4d5c8` 实测（树 `d4232ee1…`、仅 CHANGELOG.md 冲突）；`feat/context-budget-gate` 合入后 main 前进到 `f8549f3`，**复跑后冲突面不变**（树 OID 变为 `97c80654…`，仍只有 CHANGELOG.md 一处）：

### 7.1 对 main（f8549f3）：1 个冲突文件 —— `CHANGELOG.md`

```
$ git merge-tree --write-tree --name-only feat/instructor-gap-batch main
97c8065454626f7cc293856718bb9f7a3ee13e70
CHANGELOG.md

Auto-merging CHANGELOG.md
CONFLICT (content): Merge conflict in CHANGELOG.md
Auto-merging docs/contributing.en.md
Auto-merging docs/contributing.md
Auto-merging package.json
（exit 1）
```

- 自动合并干净（无需手改）：`docs/contributing.md`、`docs/contributing.en.md`、`package.json` —— main 侧加的是「用智能体改这个仓库」新节、context budget 一句与 devDependencies（cordis/dsh-skill rc）；本分支改的是「验证仓库」区块与 `scripts` 表，区块不相邻（`git merge-file` 三方仿真同样 rc=0）。
- **唯一冲突 `CHANGELOG.md`**：两边都在 `## [Unreleased]` → `### 新增` 列表末尾追加。
  - main 侧（5e4d5c8/f8549f3）追加 6 条：`test/lib-mentions.test.mjs`、contributing「用智能体改这个仓库」、OUT-OF-SCOPE 翻译否决、release notes、vendor/README、dsh-cordis 测试（f8549f3 对 CHANGELOG 无新增改动——context-budget 批未改 CHANGELOG）。
  - 本分支追加 2 条：`npm run test:changed` 一条、「评审 findings 新增可选的 `Quote:` 行」一条。
  - **解法（两全，1 分钟）**：保留 main 的 6 条在前，把本分支 2 条接在它们后面（`### 新增` 保持一个连续列表）。合并后该列表最后两行 = 本分支这两条：
    - `npm run test:changed`（`scripts/test-select.mjs`）：按改动文件选测试。……`--from <ref>` 另算自 ref 以来的分支提交；ref 解析不了时 exit 2。
    - 评审 findings 新增可选的 `Quote:` 行：……
    原文用 `git show feat/instructor-gap-batch:CHANGELOG.md`（搜 `test:changed` / `Quote:` 两行）逐字取，别手打。
- 若 main 又前进：按 §6 第 1 步重跑 `merge-tree`；若冲突面变化，判法同一——「同区追加 → 两边都留」。

### 7.2 对 `feat/context-budget-gate`（已在本预演前合入 main，`f8549f3`）

- 本分支起草时它还在途（`3c6b122`）；当时对它做的分支间预演：`git merge-tree --write-tree --name-only feat/instructor-gap-batch feat/context-budget-gate` → 树 `f2a454f5cc8384bfc59e12bc0c4feaa8fe4d8f2b`、**exit 0 无冲突**（两边都动 `docs/contributing(.en).md` 但区块不同；它未改 CHANGELOG）。
- 现在它已合入 main（`f8549f3`）→ 其影响已经完全反映在 7.1 对 main 的实测里（contributing 自动合、无新增冲突）。

### 7.3 其它在途分支

- `feat/graphify-gap-batch`、`feat/nanomuse-audit`、`feat/context-budget-gate` 均已合入 main 并删分支（main = `f8549f3` 就是这三批的合并结果）→ 它们的变化已包含在 7.1 对 main 的实测里。
- 本分支是当时唯一还开着的 `feat/*` worktree 分支（`feat/instructor-gap-batch`）。

## 8. 回滚

- **合并前**：`git branch -D feat/instructor-gap-batch` + `git worktree remove ../.worktrees/instructor-gap-batch`（+ `git worktree remove ../.worktrees/baseline-instructor-gap`）。零残留。
- **合并后**：`git revert -m 1 <merge-sha>`（`-m 1` 保留 main 侧；revert 会把 10 个文件全部回到合并前，包括台账两行与 CHANGELOG 两条）。
- **单文件回退**（只想撤 R2 或 R1）：`git checkout <merge-sha>^1 -- lib/review.mjs test/review.test.mjs verify/ledger.tsv verify/history.tsv`（R2）/ `-- scripts/test-select.mjs test/test-select.test.mjs package.json docs/contributing.md docs/contributing.en.md CHANGELOG.md`（R1），再 `git commit`。删除 `scripts/test-select.mjs` 后 `package.json` 的 `test:changed` 记得一并回退（否则 npm run test:changed 会找不到脚本）。
- 单次回滚成本：3 个 commit（见 §1.1），无数据迁移、无持久化状态 → 回滚安全。

## 9. 上线注意

- **版本号**：未 bump（package.json 仍 0.2.3）。CHANGELOG 只在 `## [Unreleased]` 加了 2 条；发下一版时按既有流程把它改名为 `## [<版本>] - <日期>` 并跑 `node scripts/release-check.mjs --tag v<版本>`。
- **Actions**：fork 的 GitHub Actions 处于禁用状态（memoir `github-actions-disabled-fork`：push 不建 run；`gh workflow run` 422），**push 不会自动跑 CI、也不会自动部署 Pages**。合并后本地复跑（§6 第 4 步）就是门禁；恢复 Actions 由 owner 在 Settings 操作。
- **站点**：动了 `docs/contributing.md` / `docs/contributing.en.md`（站点内容源之一）。若要让线上站点同步：按既有流程重建 `site/`（`cd site && npm run build && node scripts/verify-static.mjs`）并 push（gh-pages 流程见 `.agent/skills/git-branch-consolidation.md` 步骤 6）。本分支没有动 `site/` 构建物。
- **npm 包**：本分支没改 `files` 白名单（`scripts/install.sh` 仍在，`scripts/test-select.mjs` 不进 npm 包——`files` 只列了 `scripts/install.sh`；这是正确的：选择器是仓库开发工具，不是发布物）。若要 `scripts/test-select.mjs` 进 npm 包需另议（不需要）。
- **README/文档站计数**：无数字变化（命令 29、技能 13、路由数未动）。
- **其它会话**：合并时主工作树有 11 份他任务指南 untracked + 本任务 1 份 untracked；它们不在本分支里，合并不会带入也不会被覆盖（tracked 面互不重叠）。

## 10. 已知限制

1. **R1 的取舍**：`lib/`、`bin/`、`dsh/`、`scripts/`、`package.json`、`package-lock.json`、`eslint.config.mjs` 的改动 → 永远全量。原因是测试通过 spawn 调 CLI（`cli()` 起 `bin/100x.mjs`）而不是 import lib 模块，静态依赖图不可靠；这是保守而非缺陷。要更细的分级需先建「测试→它实际调用的命令/模块」图（未做）。
2. **点名匹配是文本匹配**：命中「路径字面量」或「它所在的目录名（`docs/`、`docs` 等 4 种引号形态）」；语义层耦合（改常量含义）不在内。空点名的路径只跑 3 个全仓扫描测试；**兜底是全量 `test:fast`（提交前）与 CI（恢复后）**。
3. **Quote 校验是警告制**（用户拍板）：不改 exit code；短于 12 个字符的引文不查；语料只读 `QUOTE_TEXT` 后缀表内的受跟踪文本（md/mjs/js/json/yml/tsv/ts/html/css/svg/xml/log 等）——二进制与无扩展名文件不读；非 git 目录只有 project.md + brief 两个语料。
4. **Quote 语料排除 `.100x/`**：否则 findings.md 里的引文会在自己身上「找到」。若将来 .100x 进 git，依然被排除。
5. **CI 未接入**：用户拍板；且 Actions 在 fork 禁用期间接入了也无法在线验证。恢复 Actions 后，把 `node scripts/test-select.mjs --from <base> --list` 接进 PR 是自然下一步（不在本分支）。
6. **`verify/ledger.tsv` 的 `commit` 列**：sync 时 HEAD 为 `a4dd67b`（分支 commit 之前），这是台账语义（记录运行时刻的 HEAD）；合并后可按既有惯例重新 run+sync 或保持（`verify status` 只按 covers_hash 判 stale，本分支实测 exit 0）。
7. **全量耗时**受机器负载影响：基线 892 s、变更后两轮见 §5.0；本机同时有其他会话与基线跑动，数字偏慢于 2026-12-28 台账的 412 s。
8. **未跑**：`npm test`（浏览器）、site 构建/e2e、`validate:spec`、全仓 `eslint .`——原因见 §5.4（对应文件未动）。
9. **未启用的评估**：未做 evaluator（本分支规模小、证据已列全）；Critic 结论见 §5.5。

## 11. 后续建议（不在本分支范围）

- Actions 恢复后：把 `test:changed` 接进 `ci.yml` 的 PR 路径（`--from ${{ github.event.pull_request.base.sha }}`），main push 仍全量。
- 若未来 100x 有了自有 LLM 调用运行时，回看 `结构化输出参考的结果计划指南.md` §5 的 R3（token 预算）与 instructor 的 retry/reask 设计。
- 若 findings 走向结构化（字段化），Quote 校验可升级为错误制并把「task ask 原句」纳入必填（当前警告制是用户拍板的最优折中）。

