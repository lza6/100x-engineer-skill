# feat/graphify-gap-batch 对接合并文档

> 分支：`feat/graphify-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\.worktrees\graphify-gap-batch`
> 基线：`main` @ `a4dd67b21ea6edcd098e700a3f6d23cb3fabe087`（2026-12-31，`docs(memory): note the troubleshooting description fix in the round-5 audit history`）
> 分支提交（main..HEAD）：`ca60c3f` → `e89127f` → `0b24b61` → `fb199cf` →（本文档提交）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-01，merge commit `fb2a6e2`；未 push）

---

## 0. 一页速览（这份文档解决什么 → 改完得到什么）

**这份文档解决什么问题：** 它是 `feat/graphify-gap-batch` 分支的「交接 + 合并」说明书——这个分支把 Graphify 对标 Phase A 拍板的两处 L1 小加固和两条文档记录做完了：PR 模板多 1 条自检 checkbox、新增一个「文档里点名的 `lib/*.mjs` 必须存在」的测试、把「多语言 README 翻译目录」写进已否决清单、给 CONTRIBUTING 补「用智能体改这个仓库」口径。改了什么、为什么、怎么验的、怎么合回 `main`、出问题怎么回滚，全在这里；照它做，这批改动就能干净并入主分支。

**照它改完能得到什么：** 贡献者填 PR 时会被提醒跑 `verify run` + `verify sync --note`、以及生成物对应的 `--check`；`lib/` 改名漏改文档会在测试里红；翻译体系的取舍有了书面结论；「用智能体改这个仓库」的规矩（先读规则、不手改生成物、先证明旧失败、跑完检查）有据可依。CLI、技能、运行时行为零变化（`lib/`、`skills/`、`bin/` 一行未动）。

### 优点

- 只动文档面 + 1 个新测试：7 个文件 +62 行（另有本文档）；回滚就是 revert 或删文件。
- 每条说法都有仓库内出处：`scripts/stamp-skills.mjs` 没有 `--check`（技能戳由 `100x validate` 检查，`lib/validate.mjs:78`）、`100x verify sync` 必填 `--note`（`lib/commands/verify.mjs:19`）、`README.md` 由 `readme.spec.json` 守卫而英文归档手工同步（`CONTRIBUTING.md:89,100`）——Critic 第一轮正是靠这些抓出了初稿的三处口径错，均已修。
- 新测试自带负例；扫描范围明确排除 `CHANGELOG.md` 与 `docs/archive/`（历史名字有意保留）。
- 独立 Critic 两轮：Request Changes（1 MAJOR + 2 MINOR 文案口径）→ 修复 → **Approve**。
- 每个提交对应一个批次，可单独 revert。

### 缺点

- 收益是「守卫 + 口径」，用户侧零变化；PR 模板 checkbox 靠自觉（单维护者仓库外部 PR 稀少，实际收益有限）。
- 新测试只守「路径存在」，不守引用语义；扫描页面是显式清单（README.md、OUT-OF-SCOPE.md、docs/\*.md、docs/i18n/README.en.md），将来新增的读者面文档要记得加入。
- 翻译体系只是「否决记录」——真要加语言，需要带维护方案重开。

### 前后对比

| 维度 | 之前（main @ a4dd67b） | 之后（本分支） |
|---|---|---|
| PR 模板（中英） | 5 条 checkbox；未提 verify 台账和生成物 | +1 条：verify 覆盖的代码/测试改动跑 `100x verify run <id>` + `verify sync <id> --note "..."`；生成物（`plugins/100x`、`docs/harnesses.md`）改动时对应的 `--check` 通过 |
| docs 里的 `lib/*.mjs` 引用 | 13 处，无人守；`lib/` 改名漏改文档不报错 | `test/lib-mentions.test.mjs` 扫描并断言存在；缺文件即红；带 1 条负例；测试 +2 条断言 |
| 多语言 README 翻译 | 只在对话里被否决，仓库无记录 | `OUT-OF-SCOPE.md` 新增「多语言 README 翻译目录（docs/translations 式）」：不做 + 理由 + 重开条件 |
| 用智能体改仓库 | CONTRIBUTING 未提 | `docs/contributing`（中英）新增「用智能体改这个仓库 / Changing this repo with an agent」5 条 |
| CHANGELOG | `[Unreleased]` 无本批条目 | 新增 3 条、变更 1 条（与既有条目同风格） |
| CLI / 技能 / 运行时 | — | **完全不变**（`lib/`、`skills/`、`bin/` 零改动；无配置键、无命令变化） |

---

## 1. 元信息

| 项 | 值 |
|---|---|
| 仓库 | `100x-engineer-skill` |
| 分支 | `feat/graphify-gap-batch` |
| Worktree | `C:\Users\<name>\Desktop\100x\.worktrees\graphify-gap-batch` |
| 基线（merge-base） | `main` @ `a4dd67b21ea6edcd098e700a3f6d23cb3fabe087`（2026-12-31） |
| 分支提交（main..HEAD） | `ca60c3f` → `e89127f` → `0b24b61` → `fb199cf` →（本文档提交） |
| 撰写日期 | 2027-01-01 |
| 状态 | **已合并**（2027-01-01，merge commit `fb2a6e2`；未 push） |
| 拍板 | 用户 2027-01-01（AskUserQuestion 两问）：范围 =「微批 + 顺手落 P3 文档项」；分支名 = `feat/graphify-gap-batch` |

## 2. 背景与验收

**背景**：Phase A 对标（参考仓库 `Graphify-Labs/graphify` v8 @ `ceb04c79`）的结论是「无 P0/P1，剩 2 个 L1 微批 + P3 记录」。Phase A 状态文件为 `Graphify参考的结果计划指南.md`（在 main 工作树，未跟踪，不入分支）。用户 2027-01-01 拍板：在本分支实施「微批 + P3 文档项」，完成后写本文档，等用户指令再合并。

**批次边界（本分支做的）**：

- `B-P2-1a`：两个 PR 模板各 +1 条 checkbox —— 提交 `ca60c3f`。
- `B-P2-1b`：新增 `test/lib-mentions.test.mjs`（含负例）—— 提交 `e89127f`。
- `P3-1`：`OUT-OF-SCOPE.md` 新增「多语言 README 翻译目录（docs/translations 式）」—— 提交 `0b24b61`。
- `P3-2`：`docs/contributing.md` / `.en.md` 新增「用智能体改这个仓库 / Changing this repo with an agent」—— 提交 `0b24b61`。
- 附：`CHANGELOG.md` `[Unreleased]` 补本批条目（仓库惯例：前几轮文档批均在此记账）—— 提交 `fb199cf`。

**明确不做**：hooks（无落点）、skillgen 模式（前提不成立）、社区自动化（等 Actions 恢复）、翻译实施（已否决）、商业分层等记录项——均只留在 Phase A 状态文件里，不进分支。

**验收标准（全部满足才算完成）**：

1. 两个 PR 模板各**恰** +1 条 checkbox，措辞与仓库真实机制一致。
2. 新测试扫描读者面页面（README.md、OUT-OF-SCOPE.md、docs/\*.md、docs/i18n/README.en.md）中的 `lib/*.mjs` 引用，缺文件即失败；**有负例**。
3. OUT-OF-SCOPE 条目的机制描述与仓库事实一致（Critic 抓出的初稿口径错已改）。
4. CONTRIBUTING 中英节一一对应，命令/机制与仓库真实一致。
5. 门禁：`node --test test/lib-mentions.test.mjs` 2/2；`node bin/100x.mjs validate --prose` ok；`npm run lint` 0；site build + verify-static ok；fast 全量 0 fail；`verify status` exit 0。
6. 独立 Critic 结论 Approve。

## 3. 改动总览

`git diff --shortstat main..HEAD`（不含本文档）：**7 files changed, 62 insertions(+)**。

| 批次 | 文件 | 类型 | 变化 |
|---|---|---|---|
| B-P2-1a | `.github/pull_request_template.md` | 改 | 「在请求评审之前」+1 条 checkbox（+1） |
| B-P2-1a | `.github/pull_request_template.en.md` | 改 | 英文对应 +1 条（+1） |
| B-P2-1b | `test/lib-mentions.test.mjs` | 新 | 36 行：扫描 4 类读者面页面中的 `lib/<name>.mjs` 引用，缺文件即红；1 条负例 |
| P3-1 | `OUT-OF-SCOPE.md` | 改 | 新增「多语言 README 翻译目录（docs/translations 式）」（+4） |
| P3-2 | `docs/contributing.md` | 改 | 新增「用智能体改这个仓库」5 条（+8） |
| P3-2 | `docs/contributing.en.md` | 改 | 英文对应「Changing this repo with an agent」（+8） |
| 附 | `CHANGELOG.md` | 改 | `[Unreleased]`：新增 3 条 + 变更 1 条（+4） |
| 文档 | `分支对接合并/feat-graphify-gap-batch对接合并文档.md` | 新 | 本文档 |

提交与批次的对应：`ca60c3f`（B-P2-1a）→ `e89127f`（B-P2-1b）→ `0b24b61`（P3-1 + P3-2）→ `fb199cf`（CHANGELOG）→（本文档提交）。

### 3.1 新测试做了什么（B-P2-1b）

- 扫描清单：`README.md`、`OUT-OF-SCOPE.md`、`docs/i18n/README.en.md`、`docs/*.md`（顶层）。**不含** `CHANGELOG.md` 与 `docs/archive/`——历史名字（如已删的 `lib/cursor-sdk.mjs`）有意保留。
- 正则 `(?<![\w./-])lib\/[a-z0-9-]+\.mjs`：排除 `site/lib/x.mjs` 这类相对路径前缀误报；现存 13 处引用全部命中（3 个目标：`lib/validate.mjs`、`lib/claude-plugin.mjs`、`lib/apps.mjs`，均存在）。
- 负例：`missing([{ page: 'x.md', text: 'see `lib/not-a-file.mjs`' }])` 必须报出 `x.md: lib/not-a-file.mjs`。

### 3.2 PR 模板新增的那一条（B-P2-1a）

中文：

> - [ ] 改到 verify 覆盖的代码或测试时，已跑 `100x verify run <id>` 和 `100x verify sync <id> --note "..."`；改到生成物（`plugins/100x`、`docs/harnesses.md`）时，对应的 `--check` 通过

英文对应同一行（`--note "..."`、`plugins/100x`、`docs/harnesses.md`、`--check`）。技能戳（SKILL.md 的 license/compatibility/metadata）不在这条 `--check` 里——它的检查是上一行的 `100x validate`（`lib/validate.mjs:78`），Critic 第一轮指出后已改。

### 3.3 两条 P3 文档项写了什么

- `OUT-OF-SCOPE.md` 新增一节「多语言 README 翻译目录（docs/translations 式）」：不做；`README.md` 由 `docs/readme/readme.spec.json` 守卫逐块对齐，英文归档 `docs/i18n/README.en.md` 按 `CONTRIBUTING.md` 的「翻译 README」手工同步；每加一种语言就多一份要跟着改的翻译；带上能长期跟上原文的维护方案再重开。
- `docs/contributing.md`（中英各一节，5 条）：① 开工前先读 `AGENTS.md`、`.agent/rules.md`、`.agent/memory/`；② 生成物不手改（`npm run stamp` / `npm run plugin` / `npm run harnesses` / `sync-content.mjs` 构建期生成），改源再重跑；③ 修 bug 先证明旧失败（verify 台账的 red 或先红的回归测试）；④ 交 PR 前跑完 `test:fast`、`lint`、`validate --prose` 并照模板填、如实说明智能体参与了哪些部分；⑤ 一个 PR 只做一件事。

## 4. 行为变更面

- **CLI / 技能 / 运行时：零变化**。`lib/`、`skills/`、`bin/`、`dsh/` 未改；命令数与旗标不变；无配置键、无数据格式变化、无迁移。
- **贡献者可见**：PR 模板多 1 条 checkbox；`docs/contributing`（站点 reference 页同步呈现）多一节；`OUT-OF-SCOPE.md` 多一节；`CHANGELOG.md` `[Unreleased]` 多 4 条；测试套件多 1 个文件（+2 条断言：正例 + 负例）。
- **站点**：`docs/contributing(.en).md` 是站点内容源（`site/scripts/sync-content.mjs` 的 reference 组）→ 合并后任何一次站点构建都会带出新一节（本分支构建：48 routes / 49 html / 2590 内链 / 0 失败）。
- **兼容性**：无破坏性；无迁移；不改 `verify/ledger.tsv`（无被 covers 文件改动 → `verify status` 仍 exit 0）。

## 5. 验收证据（全部实跑，2027-01-01 00:45–01:20 +0800；命令在 worktree 内）

**基线（改动前，worktree @ a4dd67b）**：`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`（exit 0）；`npm run lint` → exit 0；`test/*.test.mjs` 90 个文件。

| 检查 | 命令 | 结果 |
|---|---|---|
| 新测试 | `node --test test/lib-mentions.test.mjs` | tests 2 / pass 2 / fail 0（正例 + 负例） |
| 结构+文案 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`，exit 0 |
| Lint | `npm run lint` | `eslint .`，exit 0，0 输出 |
| 站点构建 | `cd site && npm run build` | 49 page(s) built |
| 静态门 | `node scripts/verify-static.mjs` | `routes 48 / htmlFiles 49 / internalLinks 2590 / anchorMissCount 0 / failures [] / ok true` |
| 全量 fast | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | tests 1125 / pass 1072 / fail 0 / skipped 53 / 840 s / exit 0 |
| 台账 | `node bin/100x.mjs verify status` | exit 0 |
| CHANGELOG 相关 | `node --test test/release-check.test.mjs` | 5 / 5 pass（补 CHANGELOG 后复跑） |

**独立 Critic（只读子代理，2027-01-01）**：

- Round 1 → **Request Changes**：1 MAJOR（OUT-OF-SCOPE 初稿误称 `readme.spec.json` 同时守卫 README 与英文归档两份）+ 2 MINOR（PR 模板把「技能戳」绑到不存在的 `stamp-skills --check`；`verify sync` 漏了必填 `--note`）。
- 修复：`OUT-OF-SCOPE.md` 按 `CONTRIBUTING.md:89,100` 改；PR 模板去掉技能戳、补 `--note "..."`（落进 `ca60c3f` / `e89127f` / `0b24b61` 的最终内容）。
- Round 2 → **Approve**（复跑 `test/lib-mentions.test.mjs`、`validate --prose`、`npm run lint` 均 exit 0）。

**未跑（及原因）**：`npm test` 全量（含浏览器 E2E 测试——未动浏览器/交互路径）；`verify-e2e`（未动布局/交互/可访问性）；`verify-online`（未部署）。全量 fast 在 Critic 措辞修复**之前**跑过（0 fail）；修复只改 2 个模板与 `OUT-OF-SCOPE.md` 的文本，修后已重跑定向（新测试、release-check、validate、lint）全绿。

## 6. 合并步骤（2027-01-01 已在主工作树执行）

```bash
cd C:/Users/<name>/Desktop/100x/100x-engineer-skill

# 0) 看主工作树：并发会话的未提交文件（多份 *参考的结果计划指南.md 等）不要动
git status --short

# 1) 预演（只读）：main 可能已前进，重跑冲突预演确认仍干净
git merge-tree --write-tree --name-only feat/graphify-gap-batch main

# 2) 合并（建议 --no-ff 保留分支历史；基线 a4dd67b，main 若前进则生成 merge commit，否则 fast-forward）
git merge --no-ff feat/graphify-gap-batch

# 3) 合并后复验（在 main 工作树）
node --test test/lib-mentions.test.mjs
node bin/100x.mjs validate --prose
npm run lint
cd site && npm run build && node scripts/verify-static.mjs && cd ..
node bin/100x.mjs verify status
git log --oneline -8

# 4) 确认无意外改动
git status --short
```

预期：`git merge` 自动合并、无冲突（§7 预演只有 tree OID 一行）。合并后 `main` 的 HEAD 前进 5 个提交（4 个批次提交 + 本文档提交）或对应 merge commit。

**合并记录（2027-01-01 执行）**：

- 预演复跑：`git merge-tree --write-tree main feat/graphify-gap-batch` → 单 OID `e58f4e97…`，exit 0，无冲突（main 未前进，仍 @ `a4dd67b`）。
- `git merge --no-ff feat/graphify-gap-batch` → merge commit **`fb2a6e2`**（ort 策略，8 文件 +280，无冲突）。
- main 上复验 5 条全绿：`node --test test/lib-mentions.test.mjs` 2/2 pass；`node bin/100x.mjs validate --prose` ok；`npm run lint` exit 0；`cd site && npm run build && node scripts/verify-static.mjs` → routes 48 / html 49 / 内链 2590 / 0 失败 / ok；`node bin/100x.mjs verify status` exit 0。
- 清理：worktree `Desktop/100x/.worktrees/graphify-gap-batch` 已删（`node_modules` junction 先 `rmdir` 拆除，main 的 `node_modules` 未受影响）；分支 `feat/graphify-gap-batch` 已删（`git branch -d`，was `fc8e7e4`）。
- 未 push：`origin/main` 仍 @ `a4dd67b`；`gh-pages` 未推。push 由用户决定。

## 7. 冲突预判（`git merge-tree --write-tree --name-only` 实测）

**快照 ①（2027-01-01 01:2x，分支 tip = `fb199cf`，main @ `a4dd67b21ea6edcd098e700a3f6d23cb3fabe087`）**：

```
$ git merge-tree --write-tree --name-only feat/graphify-gap-batch main
e76586d1ae2aefe07eb52744eefc4d799b463482     ← 只有 tree OID 一行 = 无冲突
$ echo $?
0
```

- 结论：**与 main 无冲突**。本文档提交只新增本文件（`分支对接合并/` 下独立路径），不产生冲突面；合并前按 §6 第 1 步重跑预演确认即可。
- `docs/contributing(.en).md` 与 `CHANGELOG.md` 是热点文件：若 main 前进到别的会话改了这两处，重跑预演看是否出现冲突行。
- 在途分支（预演时点）：`feat/context-budget-gate` @ `a5b97dd`（2 个提交：`ac3b2e1` context budget gate、`a5b97dd` evals doc）也改 `docs/contributing(.en).md`（各 ±1 行，不同区域）——`git merge-tree feat/graphify-gap-batch feat/context-budget-gate` 实测单 OID（`9f6b3724c09542d1485b151e3e24857931e107eb`，exit 0，无冲突）；它另改 `lib/validate.mjs`、`lib/commands/validate.mjs`、`evals/agentic/`、`test/context-budget.test.mjs`，与本分支无文件交集。`feat/nanomuse-audit` @ `a4dd67b`：暂无提交。
- 若 main 前进后在 `CHANGELOG.md` 的 `[Unreleased]` 一节出现冲突：两边都只是条目追加——把本分支 4 条并进对方的对应小节（新增 3 条、变更 1 条），不删对方条目。

## 8. 回滚

- **合入前**（现状）：main 零影响。弃分支：`git branch -D feat/graphify-gap-batch`；删 worktree：`git worktree remove ../.worktrees/graphify-gap-batch`（或删目录后 `git worktree prune`）。
- **合入后整批**：`git revert -m 1 <merge commit>`；或逐提交：`git revert <doc commit> fb199cf 0b24b61 e89127f ca60c3f`。
- **单批回滚**：B-P2-1a → `git revert ca60c3f`（或删那 1 行）；B-P2-1b → `git revert e89127f`（删测试文件）；P3 文档项 → `git revert 0b24b61`；CHANGELOG → `git revert fb199cf`。

## 9. 上线注意

- **版本号不 bump**：仍是 `0.2.3`；无 release、无 tag、无 npm 发布动作；`CHANGELOG.md` 的 4 条留在 `[Unreleased]`，随下一次发版进版本条目。
- **站点**：`docs/contributing(.en).md` 变了 → 站点 reference 页有新一节（构建数据：48 routes / 49 html / 2590 内链 / 0 失败）。Actions 在 `lza6` 仓库仍被禁（`known-issues.md`）→ 线上 `gh-pages` 是手工快照；本次未推 `gh-pages`，下次手工推或 Actions 恢复后自动带出。
- **依赖 / lock**：无变化（`package.json`、`package-lock.json`、`site/package-lock.json` 未动）。
- **主工作树环境记录**：本会话在 main 工作树跑过 `npm ci`（此前 `node_modules` 为空；装回 77 个 dev 依赖包，供 eslint 经 junction 在 worktree 使用）——`node_modules` 已 gitignore，不随分支，不影响提交。
- **推送**：**未 push**。合并后是否 push 由用户决定（含是否更新 `gh-pages`）。

## 10. 已知限制

- 全量 fast 套件（1125 tests / 0 fail）跑在 Critic 措辞修复与 CHANGELOG 追加之前；这两处只改文本（2 个模板、`OUT-OF-SCOPE.md`、`CHANGELOG.md`），修后已重跑受影响定向（新测试 2/2、release-check 5/5、validate --prose、lint）全绿，未再跑第二遍全量 fast。
- 未跑 `npm test`（含浏览器 E2E 测试）与 `site/scripts/verify-e2e.mjs`：本分支未动交互/布局/浏览器路径。
- 新测试只守「读者面页面里点名的 `lib/*.mjs` 路径存在」，不守引用语义；扫描面是显式清单（README.md、OUT-OF-SCOPE.md、docs/\*.md、docs/i18n/README.en.md），将来新增的读者面文档不在守卫内；`CHANGELOG.md` 与 `docs/archive/` 按设计不扫。
- PR 模板 checkbox 依赖贡献者自觉；单维护者仓库外部 PR 稀少，预期收益有限（Phase A Red Team 已注明）。
- 「多语言 README 翻译目录」是**否决记录**，不是功能；重开需带能长期跟上原文的维护方案。
- 生成本文档时 main 在 `a4dd67b`；若 main 之后前进，合并前按 §6 第 1 步重跑预演。

## 附：B0 拍板要点（用户 2027-01-01，AskUserQuestion 两问）

- 范围选「**微批 + 顺手落 P3 文档项**」（候选里还有「只做 2 个微批」与「只做 B-P2-1b」）。
- 分支名选「**feat/graphify-gap-batch**」（候选里还有 feat/graphify-followups、feat/graphify-phase-b）。
- 用户另要求：报告补「清晰的下一步怎么做 + 从 P0 到全部完成的完整计划」（已在 Phase A 状态文件 `Graphify参考的结果计划指南.md` 中补写）；本分支做完并验收后写本文档，等用户指令再合并。
