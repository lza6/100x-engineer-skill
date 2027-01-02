# feat/cloudy-gap-batch 对接合并文档

> 分支：`feat/cloudy-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-cloudy-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
> 基线：`main` @ `38cbb31`（`docs(memory): 远端已合并分支清理（15 条）+ 分支审计记录`）= 分支创建时的 main HEAD；main 随后前进 1 笔 `dc4d03d`（`chore(release): 0.2.4 版本号、技能戳与插件副本`，47 文件 +65/−63），已在 `158f08b` 并入分支——merge-base 现为 `dc4d03d`
> 分支提交：`6892477`（fix(docs)：mention 守卫扩十个前缀 + 删 design 的悬挂指针）→ `7d86b33`（fix(test)：Critic 第 1 轮三条 MINOR）→ `158f08b`（merge：并入 main@`dc4d03d` 0.2.4 发版）→ `c62aa26`（fix(changelog)：并入后把条目挪回 `[Unreleased]`）→ `docs` 提交（本对接合并文档）
> 写入日期：2027-01-02（2027-01-03 并入 0.2.4 后复演更新）
> 状态：**已合并**（2027-01-03，merge commit `72dd1ba`，父 `59d006a` + `abe2a33`）；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/cloudy-gap-batch` 分支（`skydoves/Cloudy` 对标 Phase A 产出的唯一 P2 微批 B-P2-1）的交接与合并说明书。分支做两件事：删掉 `docs/design.md:29` 与 `docs/design.en.md:29` 指向从未存在的 `docs/decisions.tsv` 的悬挂指针（保留历史注脚句），并把 `test/lib-mentions.test.mjs` 的文档路径提及守卫从只认 `lib/*.mjs` 扩到十个仓库前缀（含 `./` 与 `../` 写法）+ `skills/**/*.md` 与根文档扫描面。

**照它做完（合并 + 复跑门禁）能得到什么：** ① 文档站 reference/design 页（中英）不再给读者一个不存在的路径；② 此后任何读者面页面点名的仓库文件被改名/删除而正文漏改时，`npm test` / `test:fast` 会红并点名 `页: 路径`——此前只有 `lib/*.mjs` 一种提及被守，`docs/`、`scripts/`、`verify/` 等前缀的漂移全部静默（实测 95 页 319 处提及里，正的悬挂活了 14 个月无人发现）。

### 前后对比

| 维度 | 合并前（main @ `38cbb31`） | 合并后（本分支） |
|---|---|---|
| `docs/design.md:29` / `design.en.md:29` | 指向 `docs/decisions.tsv`，该文件自 v0.1.0（`3d27481`，2026-11-24）从未被 git 跟踪（全仓查无、`git log --all` 空）；悬挂在文档站 reference/design 页（`site/scripts/sync-content.mjs:20`）对读者可见 | 删掉「见 `docs/decisions.tsv`」/「See …」指针，保留「首次构建只有一个技能并读取触发词…」的历史注脚句 |
| 路径提及守卫（`test/lib-mentions.test.mjs`） | MENTION = `lib/[a-z0-9-]+\.mjs` 一个前缀；扫描面 = README、OUT-OF-SCOPE、docs/i18n/README.en.md、`docs/*.md` | MENTION = 10 前缀（docs、scripts、verify、skills、test、plugins、vendor、dsh、bin、lib）× 15 种扩展名，含 `./`（仓库根）与 `../`（按页目录）相对写法；扫描面加 `skills/**/*.md`、`CONTRIBUTING.md`、`AGENTS.md`、`CONTEXT.md`（95 页 319 处提及）；5 个例示/相对路径进 `NOT_REPO_PATHS` |
| 同类 rename 漂移 | `docs/`、`scripts/`、`verify/`、`skills/` 等路径在读者面文档里改名漏改：静默 | 测试红：断言 `deepEqual` 直接给出 `页: 路径` 列表（修前实测恰好列出 2 行真悬挂） |
| 测试 | `test/lib-mentions.test.mjs` 36 行 / 2 用例 | 86 行 / 4 用例（扫描面全钉、负例含 `./`/`../` 形态、allowlist 与 `../` 正例不报） |
| 产品代码 / CLI / 技能 / 配置 / 依赖 | — | 不变：零产品改动、零新依赖、无命令/旗标/环境变量/配置键变化 |
| 测试文件数 / 用例 | 110 个 `test/*.test.mjs` | 110 个（不增文件）；该文件用例 2 → 4；全量 test:fast 用例 1350 |

### 优点

- 修的是**真错**而不是风格：`docs/decisions.tsv` 从未存在（`git log -S` 只出引入它的 `3d27481 100x 0.1.0`；`git ls-tree 3d27481 docs/` 无 decision 文件）。
- 守卫复用了既有形态（`test/lib-mentions.test.mjs` 的「页面点名 → 文件必须在」），不新造机制、不引依赖、不碰产品面；与 `readme-links`、`cli-docs-claims`、COUNTS 同族。
- 覆盖的是一个**可命名、可统计的类别**（读者面 md 里的仓库路径提及）：扫描 95 页 294 处，除已修 2 处悬挂外全部解析成功，例示类只剩 5 个 distinct 路径需要 allowlist（每项附理由）。
- 失败可诊断：`assert.deepEqual(missing(entries), [])` 的 diff 直接列 `docs/design.en.md: docs/decisions.tsv` 这种 `页: 路径` 行。
- 扫描面与真值解析同源：路径按仓库根解析（与 `existsSync(path.join(ROOT, mention))` 一致），不需要维护第二份目录表。
- 已被实测：修前恰红 2 行（不多不少）、修后 4/4 绿、全量 test:fast 1350/1295/0、validate + prose ok、site build + verify-static ok。

### 缺点

- `NOT_REPO_PATHS` 是 5 项 allowlist（`verify/check.mjs`、`verify/mutation/_all.txt`、`docs/releases/vX.Y.Z.md`、`scripts/verify-static.mjs`、`scripts/double-tap.mjs`）：每项是「页面上写这个路径没错、但它不是仓库根文件」的合法情形。allowlist 要是长过 6 项，说明该守卫对 docs 前缀面不适配，应回落到「只修文档」形态（报告 §6.4 已写下这条退出条件）。
- 扫描面**不含** `docs/examples/*.md`、`docs/skills/`（生成物）、`docs/i18n/`（只有 README.en.md 在面内）、`docs/archive/` 与 `docs/plans/`（历史快照按仓库约定不扫）——这些地方的点名仍无守卫。
- 正则只认 15 种扩展名与 10 个前缀；新前缀（如未来的 `packages/`）或新扩展名（如 `.toml`）需要改一行正则。
- 两条 mention 是**按另一 cwd 相对**的（`AGENTS.md:31` 的 `cd site && … node scripts/verify-static.mjs`；`solo.md` 示例里的 `node scripts/double-tap.mjs`），本测试按仓库根解析不了它们——因此进 allowlist，也因此 `site/scripts/verify-static.mjs` 改名时测试不会替 `AGENTS.md` 抓红（它对 AGENTS.md 只保「不更坏」，不保「跟得上」）。
- allowlist 命中后是**静默跳过**：若哪天 `verify/check.mjs` 真的出现在仓库里又被删，测试不管（当前它不是仓库文件）。
- 测试名从 "every lib path …" 改成了 "every repo path …"；全仓无其它文件引用旧测试名（已 grep 核实）。

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**：分支工作全部完成（`6892477` + `7d86b33` + `158f08b` 并入 main@`dc4d03d` + `c62aa26` + 本对接文档提交），本地验收全绿（§5：修前恰红 2 行 → 修后 4/4；validate + prose ok；test-select 31 测 318 pass；全量 test:fast 三次实测均 **1350 tests / 1295 pass / 0 fail / 55 skip，EXIT 0**；eslint 0；site build + verify-static ok；Critic **Approve**，3 MINOR 由 `7d86b33` 关闭）。Phase A（`Cloudy参考的结果计划指南.md`）结论 = 零 P0/P1，只有这 1 个 P2 微批。**P0 为空，没有「先 P0 再 P1/P2」的排序问题**——从这道门到「全部完成」是一条直线：用户「合并」→ merge → 复跑门禁 → 推送（按指令）→ 清理 → 收尾记录。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C <主仓> diff dc4d03d..feat/cloudy-gap-batch --stat`（merge-base = `dc4d03d`；直接 `main..` 会把 main 后来多出的文件显示成反向差分） | 5 files（含本对接文档），§3 实测 |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/cloudy-gap-batch main`（实测见 §7）→ `git merge --no-ff feat/cloudy-gap-batch` | merge commit；无冲突或有解的 CHANGELOG 冲突（§7） |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate --prose`；`node --test test/lib-mentions.test.mjs test/readme-links.test.mjs test/skill-lists.test.mjs`；`npm run test:fast`；`npx eslint . --ignore-pattern '.worktrees/**'` | 门禁数字与 §5 一致（test:fast 1350/1295/0 或 main 前进后的等价数） |
| 5 | （按用户指令）推送 | 执行者 | `git push origin main` | push 成功 |
| 6 | 清理 | 执行者 | 先拆两个 Junction（`node_modules`、`site\node_modules`）→ `git worktree remove .worktrees/feat-cloudy-gap-batch` → `git branch -d feat/cloudy-gap-batch` | worktree / 分支已删，主工作区无损 |
| 7 | 收尾记录 | 执行者 | 状态文件 `Cloudy参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | DONE |
| 8 | **全部完成** | - | - | 步骤 3–7 完成；无未关闭 BLOCKER/MAJOR |

规则：未获批准的事不做（版本 bump、发版）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理（潜在交叉面 = `CHANGELOG.md` 与 `docs/design*.md`，整合指引见 §7）。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-cloudy-gap-batch` 副本；根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
- 基线 / merge-base：`38cbb31`（分支创建时 main HEAD）；main 随后前进 1 笔 `dc4d03d`（`chore(release): 0.2.4 版本号、技能戳与插件副本`，47 文件 +65/−63）→ 已在 `158f08b` 并入分支，merge-base 现为 `dc4d03d`
- 参考对标：`skydoves/Cloudy` @ `a783046`（Apache-2.0；Phase A 状态文件 `Cloudy参考的结果计划指南.md`，666 行；仅参考设计，零代码/文本复用）
- 批次：B-P2-1（唯一）——Phase A 的 S×4 仅参考设计（eval draft 臂、codex runner、coderabbit path_instructions、信任切分）、N×8 不建议迁移
- 关联提交：`6892477`（fix(docs)）、`7d86b33`（fix(test)，Critic 轮）、`158f08b`（merge main@`dc4d03d`）、`c62aa26`（fix(changelog)）+ 本对接文档提交

## 2. 背景与验收范围

Phase A（2027-01-02，`Cloudy参考的结果计划指南.md`）结论：零 P0/P1；1 个 P2 微批 B-P2-1；唯一 DIRECT 缺口 = `docs/design.md:29` 与 `docs/design.en.md:29` 的括号注脚写着「见 `docs/decisions.tsv`」，该文件自 v0.1.0（`3d27481`，2026-11-24）从未被 git 跟踪（`git log --all -- docs/decisions.tsv` 空；`git ls-tree 3d27481 docs/` 无 decision 文件），design 页是文档站 reference 组的公开页（`site/scripts/sync-content.mjs:20`）；现有守卫 `test/lib-mentions.test.mjs:11` 的 MENTION 只匹配 `lib/<name>.mjs`，所以该悬挂不被任何检查覆盖（`validate ok`、lib-mentions 2/2 pass 均漏过）。参考依据：Cloudy 的同族守卫（skills-check 的 `signature` 块对库源码、DslReferenceTest 从源码生成参考块、version.mjs 从 buildSrc 读版本）都是「文本里的名字 ↔ 仓库里的真值」。

用户 2027-01-02 拍板（AskUserQuestion 四项回复原文要点）：
1. **方案 b** = 修 2 行文档 + 扩提及守卫（不是只修文档）；
2. 守卫扩到**全量 10 前缀**：docs、scripts、verify、skills、test、plugins、vendor、dsh、bin、lib；
3. 分支名 `feat/cloudy-gap-batch`；
4. 悬挂句修法 = **删指针、保留注脚句**（不删整句、不改指 `.agent/memory/decisions.md`）。

用户同轮指示（要点）：其他会话还有任务、共享工作树的前提下**开新分支**实施；完成后在 `分支对接合并/` 下写 `<分支名>对接合并文档.md`（越详细越好、可分批写）；等用户指令再合并进主分支；本地验收做完；文档要有「一两句话 + 优缺点 + 前后对比 + 清晰的下一步怎么做与从 P0 到全部完成」；报告（状态文件）的 §10 也要补齐清晰。

验收清单：

| # | 验收 | 状态 |
|---|---|---|
| A1 | 扩后的 `node --test test/lib-mentions.test.mjs` 在修文档前恰红 2 行（design.md / design.en.md 各一条），修后全绿 | 完成（修前 tests 4 / pass 3 / fail 1，actual 恰为 2 行；修后 4/4，§5） |
| A2 | `docs/design.md:29`、`docs/design.en.md:29` 删指针保留注脚句（各 1 行） | 完成 |
| A3 | 守卫扩到 10 前缀 + 扫描面 `skills/**/*.md` + `CONTRIBUTING.md`/`AGENTS.md`/`CONTEXT.md`；5 项 allowlist 各带理由 | 完成（§3、§4） |
| A4 | `validate` 与 `validate --prose` ok；eslint 0；site build + verify-static ok | 完成（§5） |
| A5 | 定向回归：`test-select --run`（31 个被选中测试）0 fail | 完成（318 tests / 313 pass / 0 fail / 5 skip，EXIT 0） |
| A6 | 全量 `npm run test:fast` exit 0 | 完成（1350 / 1295 / 0 fail / 55 skip，236 s） |
| A7 | 独立 Critic（只读子代理）审 diff | **Approve**：0 BLOCKER/MAJOR，3 MINOR 已由 `7d86b33` 关闭，NOTE 处置见文末 Critic 记录 |
| A8 | 改动只限测试 + 2 行文档 + CHANGELOG 一条 + 本对接文档；无产品/CLI/依赖改动 | 遵守（`git diff --shortstat dc4d03d..HEAD` = 4 files +70/−16 + 本对接文档，§3） |
| A9 | 不 push、不合 main、不碰其他会话未提交改动；merge-tree 预演实测 | 遵守（提交只在分支 worktree；§7） |

## 3. 改动总览

`git diff --shortstat dc4d03d..HEAD`（对 main 的净改动，不含本对接文档）：**4 files changed, 70 insertions(+), 16 deletions(-)**（首提交 `6892477` 时 4 files +47/−12；Critic 轮 `7d86b33` 再 +27/−11；并入 0.2.4 后 `c62aa26` 把 CHANGELOG 条目从 `[0.2.4]` 挪回 `[Unreleased]` +3/−1）；含本对接文档的净改动见 §11 复现速查。

| 文件 | 类别 | 说明 |
|---|---|---|
| `test/lib-mentions.test.mjs` | 改（36 → 86 行） | MENTION 正则扩到 10 前缀 × 15 扩展名，含 `./`（仓库根）与 `../`（按页目录）相对写法；新增 `NOT_REPO_PATHS` 5 项 allowlist；`pages()` 扩扫描面（根文档 6 个 + `docs/*.md` 37 个 + `skills/**/*.md` 52 个 = 95 页）；`markdownFiles()` 递归 skills；测试 2 → 4 条（正例、扫描面全钉、3 组负例含 `./`/`../` 形态、allowlist 与 `../` 正例） |
| `docs/design.md` | 改（1 行） | 第 29 行括号注脚删「见 `docs/decisions.tsv`」，保留「（首次构建只有一个技能并读取触发词，一份提到状态页面的任务书可能启动错误的模式。）」 |
| `docs/design.en.md` | 改（1 行） | 第 29 行同句英文版删「See `docs/decisions.tsv`.」 |
| `CHANGELOG.md` | 改（+1，并入 0.2.4 后挪回 `[Unreleased]` 的 `### 修复` 小节） | 条目写清 MENTION 扩前缀（含 `./`/`../`）、扫描面、5 项 allowlist、删悬挂指针（`7d86b33` 调措辞） |
| `分支对接合并/feat-cloudy-gap-batch对接合并文档.md` | 新 | 本文件（随分支提交） |

分支提交顺序：`6892477`（fix(docs)，4 文件 +47/−12）→ `7d86b33`（fix(test)，Critic 轮，2 文件 +27/−11）→ `158f08b`（merge main@`dc4d03d`，47 文件来自 main）→ `c62aa26`（fix(changelog)，+3/−1）→ `docs` 提交（本文件）。

### 3.1 关键实现点（审阅用）

- **MENTION**：`/(?<![\w./-])(?:\.\.?\/)*(?:docs|scripts|verify|skills|test|plugins|vendor|dsh|bin|lib)\/[A-Za-z0-9_./-]+\.(?:mjs|md|json|sh|tsv|txt|js|yml|yaml|astro|css|html)/g`。负向 lookbehind 防止把更长路径的子串当提及（`xlib/…`、URL 里的 `/docs/…` 不命中）；`(?:\.\.?\/)*` 收 `./` 与 `../` 写法（Critic 第 1 轮补，`7d86b33`）；扫描原文（不要求反引号）——保持旧测试「裸文本也查」的强度。
- **路径解析**：普通提及与 `./` 前缀按**仓库根**解析（剥掉 `./` 后 join ROOT——README 的 `./scripts/install.sh` 15 处属这种）；`../` 前缀按**页目录**解析（`path.resolve(ROOT, path.dirname(page), mention)`——如 docs/using.md 的 `../skills/100x/references/product.md`、docs/i18n/README.en.md 的 `../../skills/…` 10 处）。
- **NOT_REPO_PATHS（5 项，逐项理由写进测试注释）**：
  - `verify/check.mjs` —— docs/verification.md:72 明说「把示例的副本放进项目作为 `verify/check.mjs`」，是读者自己项目里的文件名（skills/100x/references/properties.md:39 同）；
  - `verify/mutation/_all.txt` —— `100x verify mutate --all` 生成的报告（docs/verification.md:135）；
  - `docs/releases/vX.Y.Z.md` —— docs/release-notes-template.md 的占位写法；
  - `scripts/verify-static.mjs` —— AGENTS.md:31 是 `cd site && npm run build && node scripts/verify-static.mjs`，路径相对 `site/`（真实文件 `site/scripts/verify-static.mjs`）；
  - `scripts/double-tap.mjs` —— skills/100x/references/solo.md:86,90 示例步骤里用户项目自己的脚本名。
- **pages()**：`README.md`、`OUT-OF-SCOPE.md`、`CONTRIBUTING.md`、`AGENTS.md`、`CONTEXT.md`、`docs/i18n/README.en.md`（存在才收）+ `docs/*.md`（37）+ `skills/**/*.md`（52）。CHANGELOG 与 `docs/archive`、`docs/plans` 等历史面按旧注释约定不扫（未改）。
- **missing()**：allowlist 命中直接 `continue`（比对剥掉 `./` 后的名字）；否则按上一条解析规则 `existsSync` 判在盘，缺了报 `${page}: ${mention}`。测试断言 `assert.deepEqual(missing(entries), [])`——失败时 diff 列出全部 `页: 路径`。
- **测试**（4 条）：① every repo path named in the reader-facing pages exists（正例 95 页全绿）；② the scan covers every root page, docs/design.md and every skill page（钉全部 6 个根页 + design + `skills/**` 逐页 deepEqual，防扫描面被 `existsSync` 过滤或改名悄悄缩小；Critic 第 1 轮加强）；③ a mention of a file that is not there is reported（`lib/not-a-file.mjs`、`docs/gone.md`、`./docs/gone.md` 与 `../skills/100x/gone.md`（按 docs/x.md 页解析）三组负例）；④ the example and other-directory paths are not reported（allowlist 不报 + `../skills/100x/SKILL.md` 与 `./docs/cli.md` 正例不报）。

## 4. 行为变更面

- **CLI**：不变（命令、旗标、环境变量、默认值、退出码均无变化）。
- **技能**：不改（skills/**/*.md 零改动）。
- **文档**：`docs/design.md` / `docs/design.en.md` 各删半句（`见 docs/decisions.tsv` / `See docs/decisions.tsv.`）——是文档站 reference/design 页的源文件（`site/scripts/sync-content.mjs:20` 的 `reference` 组含 `design`），合并推送后站点重建时该页会少这半句；`CHANGELOG.md` `[Unreleased] ### 修复` 多一条。
- **测试**：`test/lib-mentions.test.mjs` 2 用例 → 4 用例；`npm test` / `test:fast` 用 `test/*.test.mjs` 通配自动收进（不增文件，110 个测试文件不变）；`npm run test:changed` 改 docs/design*.md 时该测试已在选中集内（`node scripts/test-select.mjs` 实测 31 of 110 选中，含本测试）。
- **配置/依赖**：无新配置键；零新增依赖。
- **兼容性/迁移**：无。改动只可能让「正文点名不存在的仓库路径」的页面红——这是它该抓的。

## 5. 验收证据（全部实跑，worktree 内除非另注）

| 项 | 命令 | 结果 |
|---|---|---|
| 修前红（恰当 2 行） | `node --test test/lib-mentions.test.mjs`（只改了测试、文档未修时） | **tests 4 / pass 3 / fail 1**；AssertionError actual 恰为 `['docs/design.en.md: docs/decisions.tsv', 'docs/design.md: docs/decisions.tsv']`、expected `[]`，exit 1 |
| 修后绿 | `node --test test/lib-mentions.test.mjs` | **tests 4 / pass 4 / fail 0** |
| 校验 | `node bin/100x.mjs validate` | `validate ok`，exit 0 |
| 文案 lint | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`，exit 0 |
| 链接邻域 | `node --test test/readme-links.test.mjs` | 4 tests / 4 pass / 0 fail |
| 定向回归（test-select） | `node scripts/test-select.mjs --run`（31 of 110，含 skill-lists、readme-spec、validate、no-personal-paths、harness-adaptation 等）；Critic 轮后与并入 0.2.4 后各再跑 `--from main --run` 一次 | **tests 318 / pass 313 / fail 0 / cancelled 0 / skipped 5 / duration 68123 ms；EXIT 0**（三次同数） |
| 全量 test:fast（run 1，`6892477` @ 38cbb31） | `npm run test:fast` | tests 1350 / pass 1295 / fail 0 / cancelled 0 / skipped 55 / todo 0 / duration 236298 ms（≈3.9 分钟）；EXIT 0 |
| 全量 test:fast（run 2，`7d86b33` Critic 轮后） | `npm run test:fast` | tests 1350 / pass 1295 / fail 0 / skipped 55 / duration 224073 ms；EXIT 0 |
| 全量 test:fast（run 3，`158f08b` 并入 0.2.4 + `c62aa26` 后，终态） | `npm run test:fast` | tests 1350 / pass 1295 / fail 0 / skipped 55 / duration 199357 ms（≈3.3 分钟）；EXIT 0 |
| Critic 修复轮后复跑 | `node --test test/lib-mentions.test.mjs`；`npx eslint test/lib-mentions.test.mjs`；`npx eslint . --ignore-pattern '.worktrees/**'` | 4/4 pass；eslint 0；全仓 eslint 0（`7d86b33` 后） |
| eslint | `npx eslint test/lib-mentions.test.mjs`；`npx eslint . --ignore-pattern '.worktrees/**'` | 均 exit 0（无输出） |
| 站点构建（docs/design 是站点源） | `cd site && npm run build && node scripts/verify-static.mjs`（worktree 用 Junction 链主仓 `site/node_modules`） | 49 page(s) built；`generate-llms: llms.txt + 44 markdown pages`；verify-static：`internalLinks 2639 / anchorMisses 0 / failures [] / ok true`，exit 0 |
| 扫描面实测（宽匹配，未计 allowlist） | 修前对 main 工作树的 node 全量扫（同 pages 定义）；修后用 `./`/`../` 版正则复扫 | **修前 95 页 / 296 处提及 / 19 次缺失（10 个 distinct 页→路径对）**= 2 个真悬挂对（`docs/decisions.tsv`）+ 8 个例示/占位/相对路径对（5 个 distinct 路径，即 allowlist）。修后（删 2 处 + allowlist + Critic 轮补 `./`/`../`）：95 页 / **319 处提及**（294 + `./scripts/install.sh` 15 处 + `../skills/…` 等 10 处）/ **0 缺失** |
| 独立 Critic | 只读子代理（Explore，39 次工具调用）审 `git diff 38cbb31..6892477` + 逐项核 allowlist + 复跑测试；未改任何文件 | **Verdict: Approve**；0 BLOCKER/MAJOR，3 MINOR + 5 NOTE（3 MINOR 已由 `7d86b33` 关闭；见文末 Critic 记录） |
| merge-tree 预演 | `git merge-tree --write-tree --name-only feat/cloudy-gap-batch main` 三次：`6892477`×main`38cbb31` → 树 `aa84c2b5…`；`7d86b33`×main`dc4d03d` → 树 `643de251…`；并入 main 后（`c62aa26`×main`dc4d03d`）见 §7 | 三次均 **exit 0，无冲突文件** |
| 0.2.4 并入 | `git merge main -m 'merge: 并入 main@dc4d03d（0.2.4 发版：版本号、技能戳与插件副本）'` → `158f08b`；随后 `c62aa26` 把 CHANGELOG 条目从 `[0.2.4]` 挪回 `[Unreleased]` | 干净合并（47 文件来自 main）；语义修正见 §7 |
| commit message | `git log -1 --format=%B \| node scripts/commit-lint.mjs --stdin` | exit 0 |
| 台账 | `grep -c lib-mentions verify/ledger.tsv verify/history.tsv` | 各 0 → 无 verify 行覆盖本测试，**无 stale 面** |

未跑：`npm test` 全量（含浏览器/站点 E2E 类，快车道 1350 用例已覆盖非浏览器面）；`npm run trust`（audit-status 环境态已知 FAIL，与本批无关）；`verify-e2e`/`lighthouse`（未改 site/ 源码，只改了站点同步源的一句文案）。

## 6. 合并步骤

1. 确认 main 当前 HEAD（撰写时为 `b1658a5`，`chore(release): 钉住 0.2.4 安装页`；分支已并入 0.2.4 首个发版提交 `dc4d03d`——merge-base = `dc4d03d`）；若又前进，重跑 §7 的 merge-tree 预演并按结果处理（潜在交叉面 = `CHANGELOG.md` 的 `[Unreleased]` 与 `docs/design*.md`）。
2. `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/cloudy-gap-batch`
3. 按 §7 当前实测为无冲突（merge-tree exit 0）→ 直接产生 merge commit；若有冲突按 §7 逐文件指引解（CHANGELOG 以 main 为底把本分支那一行插到 `[Unreleased]` 的 `### 修复` 顶部）。
4. 合并后复跑门禁（全部 exit 0）：`node bin/100x.mjs validate --prose`；`node --test test/lib-mentions.test.mjs test/readme-links.test.mjs test/skill-lists.test.mjs`；`npm run test:fast`（期望 1350/1295/0/55 或 main 前进后的等价数）；`npx eslint . --ignore-pattern '.worktrees/**'`。
5. （按用户指令）`git push origin main`。
6. 台账收尾：按仓库惯例在 main 侧补一笔 `docs:` 提交（`workflow_status.md` / `.agent/memory/` 记「feat/cloudy-gap-batch 合并进台账」，与既往各批同形——Critic NOTE 5 的提醒项）。
7. 更新状态文件 `Cloudy参考的结果计划指南.md`：批次表 B-P2-1 → DONE（附 branch@commit）、标「已合并」+ merge commit；ICM 沉淀。
8. 清理：先拆两个 Junction（PowerShell `Remove-Item <worktree>\node_modules`、`Remove-Item <worktree>\site\node_modules` 只删链接），再 `git worktree remove .worktrees/feat-cloudy-gap-batch`；`git branch -d feat/cloudy-gap-batch`。
9. 站点：`docs/design*.md` 是站点同步源（`sync-content.mjs`）→ push 后 `pages.yml` 会重建 gh-pages（若 Actions 仍被禁则等恢复后自动重建，或本地 `cd site && npm run build` 出 dist 预览）；其余站点文件未动。

**合并记录（2027-01-03 执行）**：

- 预演复跑（main @ `59d006a`，与 §7「当前状态」一致）：`git merge-tree --write-tree --name-only feat/cloudy-gap-batch main` → **exit 0，零冲突**（树 `947a1ce3f444a84550b5cf83f24bedc4d6230c2a`）。
- `git merge --no-ff feat/cloudy-gap-batch` → merge commit **`72dd1ba`**（父 `59d006a` + `abe2a33`；5 文件 +347/−16，含本文档）；合并后核对 CHANGELOG 条目在 `[Unreleased]` 的 `### 修复` 下，未进 `[0.2.4]`。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）；`grep -c lib-mentions verify/*.tsv` = 0。
- 合并后门禁：定向 9 测（lib-mentions 4 + readme-links 4 + skill-lists 1）9/9；`validate` + `validate --prose` ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok（49 pages / 48 routes / 2639 links）；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（222.9 s）。
- 推送：`git push origin main`。
- 站点：gh-pages `dc6eb8b`→**`6d6e83c`**（8 文件：design 中英 md+html、4 个 index）；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-cloudy-gap-batch`（两个 Junction 先拆，主树 node_modules 完好）已删；分支 `feat/cloudy-gap-batch` 已删（was `abe2a33`）。
- 未发版（CHANGELOG 条目在 `[Unreleased]`）。

## 7. 冲突预判

**当前状态**：分支已在 `158f08b` 并入 main@`dc4d03d`（0.2.4 发版），merge-base = `dc4d03d`。main 其后继续前进：`b1658a5`（钉住 0.2.4 安装页）→ `59d006a`（v0.2.4 发布记录，6 文件 +92，全为 docs/evidence/memory）。`git merge-tree --write-tree --name-only feat/cloudy-gap-batch main` 实测（2027-01-03）：`c62aa26` × main@`b1658a5` → 树 `006c52b3b5a47f38186ff8295b0a71351062ee13`；`40697df` × main@`b1658a5` → 树 `428da6c647e27e7048988d332c8ac7525b021761`；`417d335` × main@`59d006a` → 树 `7e66314eea2f02ca6e026ae3f05d1cb06223cd69`——**均 exit 0，无冲突文件**（main 的新提交只碰 docs/evidence/memory/workflow_status，与本分支文件不相交；合并前 main 若再前进，重跑本条为准；本段的更新提交只改本文件两行）。

历史预演记录（时间序）：
- 分支 `6892477` × main `38cbb31`（2027-01-02）：树 `aa84c2b575646f26428bceff1499d75c179feec4`，exit 0，无冲突（分支直接建在 main HEAD 上）。
- 分支 `7d86b33` × main `dc4d03d`（main 前进了 0.2.4 发版，2027-01-03）：树 `643de2511c7fde40e296dcc397a7ddcd882a78f2`，exit 0，无冲突 → 随即 `git merge main`（merge commit `158f08b`，47 文件来自 main）。
- 分支 `c62aa26` × main `b1658a5`（main 又前进 1 笔「钉住 0.2.4 安装页」）：树 `006c52b3b5a47f38186ff8295b0a71351062ee13`，exit 0，无冲突。
- 分支 `417d335` × main `59d006a`（main 再前进 1 笔「v0.2.4 发布记录」）：树 `7e66314eea2f02ca6e026ae3f05d1cb06223cd69`，exit 0，无冲突（即上面「当前状态」）。
- **并入后的语义修正（`c62aa26`）**：0.2.4 发版把原 `[Unreleased]` 整节改名 `[0.2.4] - 2027-01-03` 并在顶部补了空 `## [Unreleased]`；本分支的 CHANGELOG 条目在文本合并里落进了 `[0.2.4]` 的 `### 修复` 头部——已挪到 `## [Unreleased]` 新建的 `### 修复` 小节下（+3/−1）。这是唯一需要人眼看的合并语义点，已处理完毕；合并者仍需在 merge 后扫一眼 CHANGELOG 条目是否仍在 `[Unreleased]`。

- 本对接文档的提交只新增 `分支对接合并/feat-cloudy-gap-batch对接合并文档.md`，不改变冲突结论。
- 若 main 在合并前又前进：重跑 `git merge-tree --write-tree --name-only feat/cloudy-gap-batch main` 并以结果为准。潜在交叉面：
  - `CHANGELOG.md`：`[Unreleased] → ### 修复` 顶部（本分支那一行）。若冲突：以 main 版为底，把「文档里的仓库路径提及守卫扩到十个仓库前缀与技能/根文档页：…」整行原样插到 `[Unreleased]` 的 `### 修复` 列表顶部，其余行不动。
  - `docs/design.md` / `docs/design.en.md` 第 29 行：若别的分支改同一行（该句是技能列表句，`test/skill-lists.test.mjs` 钉着它必须含全部模式名）→ 冲突时以 main 为底重放本分支的「删指针」编辑（把 `。见 \`docs/decisions.tsv\`。）` 收成 `。）`，英文同理）。
  - `test/lib-mentions.test.mjs`：若 main 上有分支改了这个文件，冲突时按「保留两边的扫描面，取并集」整合。

## 8. 回滚

- 合并前：拆两个 Junction → `git worktree remove .worktrees/feat-cloudy-gap-batch` → `git branch -D feat/cloudy-gap-batch`；主工作区零改动。
- 合并后：`git revert -m 1 <merge-sha>`。单提交回滚点：`6892477`（测试 + 2 行文档 + CHANGELOG）、本对接文档提交——各自可 revert。
- 运行时零状态（无数据库、无部署、无配置文件）。

## 9. 上线注意

- **版本**：无 bump、无发版；CHANGELOG 条目留在 `[Unreleased]`。
- **用户可见**：文档站 reference/design 页（中英）少半句悬挂指针；其余无（无 CLI/技能行为变化）。
- **站点**：`docs/design.md` / `docs/design.en.md` 是站点同步源（`sync-content.mjs` 的 `reference` 组含 `design`）→ push main 后 `pages.yml` 重建 gh-pages（Actions 被禁期间不重建，恢复后自动）。本地已验证 `npm run build` + `verify-static` 通过（§5）。
- **Actions 被禁**（known-issues）：本批不新增/修改 workflow；`test/lib-mentions.test.mjs` 属 `npm test` / `test:fast` 集合，CI 恢复后自然执行。
- **台账**：本批不新增/修改 `verify/ledger.tsv` 行（`grep lib-mentions verify/*.tsv` = 0 → 无 stale 面）。
- **其它会话的未提交改动**：未触碰（分支改动全在 worktree 的 5 个文件里）。

## 10. 已知限制

- **allowlist 5 项**（`verify/check.mjs`、`verify/mutation/_all.txt`、`docs/releases/vX.Y.Z.md`、`scripts/verify-static.mjs`、`scripts/double-tap.mjs`）：合法非根路径，命中后不判存在性；`verify/check.mjs` 若哪天真成为仓库文件又被删，本测试不管。allowlist 长过 6 项应回落「只修文档」形态（状态文件 §6.4 已写）。
- **扫描面不含**（`7d86b33` 后在测试注释里写全）：`docs/examples/*.md`（示例工程内路径）、`docs/skills/` 与 `docs/readme/`（生成物/工作文件）、`docs/i18n/`（README.en.md 之外）、`docs/archive/`、`docs/plans/`、`docs/releases/`（模板外）、`CHANGELOG.md`、`plugins/100x/skills/**`（`skills/**` 的镜像副本）、根工作页（`project_specs.md`、`test_ledger.md`、`workflow_status.md` 等）与 `分支对接合并/`。这些位置确有现存放任路径（如 docs/examples 的 `test/cart.test.mjs`、docs/plans 的 `plugins/codex-security/…`、plugins 镜像的 `test/must-not-break/money.test.mjs`）——将来扩面要先处理它们。
- **正则字符面**：10 前缀 × 15 扩展名白名单；新前缀/新扩展名需改一行正则。`.md` 路径后带 `#锚点` 时锚点被忽略（只判文件存在）。`./`（仓库根）与 `../`（页目录）写法已支持（`7d86b33`）；外部 URL 里的路径与绝对路径不匹配（lookbehind/前缀挡住）。
- **按另一 cwd 相对的路径**：`AGENTS.md:31` 的 `scripts/verify-static.mjs`（`cd site` 后）与 `solo.md` 的 `scripts/double-tap.mjs`（示例项目）进 allowlist——`site/scripts/verify-static.mjs` 改名时本测试不会替 `AGENTS.md` 抓红。
- **裸文本匹配**：MENTION 不要求反引号，因此正文裸写的路径也会被扫（与旧测试强度一致）；代价是若将来某页面在普通叙述里写出「像仓库路径的字符串」会红一次，需在 NOT_REPO_PATHS 加一项并写理由。
- **测试改名**：'every lib path …' → 'every repo path …'；全仓无它处引用旧名（grep 过 `lib-mentions|every lib path|a mention of a file`）。
- **test:fast 的 skipped 55** 与 313/318 的 5 skip 是既有平台条件跳过，非本批引入。
- **Critic**：只读子代理单轮（见文末），其 NOTE 处置情况一并记录在那里。

## 11. 复现命令速查（审计用）

全在 worktree 执行（`C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-cloudy-gap-batch`）：

```bash
# 1) 本批测试（4 pass）
node --test test/lib-mentions.test.mjs

# 2) 邻域
node --test test/readme-links.test.mjs                    # 4 pass
node scripts/test-select.mjs --run                        # 31 选中：318 tests / 313 pass / 0 fail / 5 skip
node scripts/test-select.mjs --from main --run            # 同 31 个（Critic 轮后 / 并入 0.2.4 后复跑）：318 / 313 / 0 / 5

# 3) 校验 / lint
node bin/100x.mjs validate                                # validate ok
node bin/100x.mjs validate --prose                        # validate ok. prose lint ok
npx eslint test/lib-mentions.test.mjs                     # exit 0

# 4) 站点（docs/design 是站点源；worktree 需先给 site/node_modules 建 Junction）
cd site && npm run build && node scripts/verify-static.mjs   # 49 pages；ok true；exit 0

# 5) 全量快车道（~3.5 分钟）
npm run test:fast
# 终态实测（run1/2/3 三次同数）：tests 1350 / pass 1295 / fail 0 / skipped 55 / EXIT 0

# 6) 净改动（对并入后的 main@dc4d03d）
git diff --shortstat dc4d03d..HEAD                        # 4 files changed, 70 insertions(+), 16 deletions(-)（不含本对接文档）
```

修前红复现（在已修好的树上先把两句注脚还原，跑完立刻还原回来——`git status --short` 应回到空）：

```bash
git checkout 38cbb31 -- docs/design.md docs/design.en.md && node --test test/lib-mentions.test.mjs; git checkout HEAD -- docs/design.md docs/design.en.md
# 期望：tests 4 / pass 3 / fail 1，actual 恰为
#   ['docs/design.en.md: docs/decisions.tsv', 'docs/design.md: docs/decisions.tsv']
```

合并预演在主仓执行：

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git merge-tree --write-tree --name-only feat/cloudy-gap-batch main
# 期望：只有一行 tree OID、exit 0、无冲突文件（当前实测见 §7）
```

---

## Critic 记录

- **独立 Critic**（只读子代理 Explore，39 次工具调用，未改任何文件；审 `git diff 38cbb31..6892477` + 逐项核 allowlist + 复跑测试）：**Verdict: Approve**。0 BLOCKER / 0 MAJOR；3 MINOR + 5 NOTE，处置如下：
  1. [MINOR] `test/lib-mentions.test.mjs:10` — lookbehind `(?<![\w./-])` 让 `./scripts/install.sh`（README 等 15 处）与 `../skills/…`（10 处）的提及完全不进守卫（目标现在都存在，不是现存红；改名时守卫仍绿）→ **已关**（`7d86b33`：MENTION 加 `(?:\.\.?\/)*`，`./` 按仓库根、`../` 按页目录解析；实测 319 处提及 0 缺失；`./`/`../` 负例与正例断言进测试 3/4）。
  2. [MINOR] `test/lib-mentions.test.mjs:8-9` — 注释只写 CHANGELOG/docs/archive 不扫，实际未扫面还有 docs/examples、docs/plans、docs/skills、docs/readme、docs/releases、docs/i18n（README.en.md 外）、plugins/100x/skills 镜像、根工作页 → **已关**（`7d86b33` 注释列全并写理由；§10 同步）。
  3. [MINOR] `test/lib-mentions.test.mjs:58-61` — 扫描面测试只钉 3 页，且 `pages()` 的 `filter(fs.existsSync)` 会静默丢弃被改名/删除的根页 → **已关**（`7d86b33`：改钉全部 6 个根页 + docs/design.md，且 `skills/**` 与 `skillPages()` deepEqual）。
  4. [NOTE] CHANGELOG 措辞「全仓」略夸大 → **已关**（`7d86b33` 改为「十个仓库前缀与技能/根文档页」并补 `./` `../` 说明；并入 0.2.4 后条目挪回 `[Unreleased]`，`c62aa26`）。
  5. [NOTE] `docs/decisions.tsv` 从未存在复核为真（`git log --all`、`git ls-files`、`git ls-tree -r 3d27481` 全空；design 页确在站点 reference 组）→ 无需动作。
  6. [NOTE] 按 AGENTS.md:31 应跑 `cd site && npm run build && node scripts/verify-static.mjs` → Critic 返回前已补跑并记入 §5（49 pages、ok true）。
  7. [NOTE] 台账留痕（workflow_status.md / test_ledger.md / evidence）本分支未做，与上一批惯例一致（合并后由 main 侧 `docs:` 提交补）→ §6 第 6 步提醒。
  8. [NOTE] 测试质量正面结论：4 条测试各有可证伪断言；allowlist 5 项都被主测试「用着」（写错任一项主测试即红），不是死条目。
- Critic 额外核实通过：修前状态只读复现（`git show 38cbb31:docs/design.md` 第 29 行 + node 复跑新 MENTION 恰得 2 条）；allowlist 5 项逐个确认根下不存在且各有一处真实出现点（docs/verification.md:72,135、docs/release-notes-template.md:3、AGENTS.md:31、solo.md:86,90、properties.md:39）；全仓 362 个 md 复扫（未扫面列出现存示例路径）；外部 URL/图片不误报；旧测试名无引用；commit-lint、validate --prose、skill-lists、no-personal-paths、claude-plugin、skill-guides 全绿。
- 合并后 Critic-修复轮的全部复验：`7d86b33` 之后 lib-mentions 4/4、eslint 0、test-select `--from main` 318/313/0/5、test:fast run 2/3 1350/1295/0/55 全绿（§5）。

