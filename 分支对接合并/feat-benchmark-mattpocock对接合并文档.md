# feat/benchmark-mattpocock 对接合并文档

> 参考对标任务（参考仓库 `mattpocock/skills` @ `558baad`）的 Phase B 交付。分支内已本地验收并提交，**未 push、未合并**，等用户指令再并入 main。
> 文档写于 2026-12-31 02:00 (+0800)。数字以当时的 worktree 实测为准。

## 1. 元信息

| 项 | 值 |
|---|---|
| 分支 | `feat/benchmark-mattpocock` |
| 基线 | 分支起点 `main` @ `da77a36`；合并预演时 main 已推进到 `abf17ad`（并发会话的 rebrand 提交） |
| 提交清单 | `48281b8` → `7f57574` → `17f6745` → `936a7a8` → `48e62e0` → `fa4be8d` → 本文件所在提交（`git log da77a36..feat/benchmark-mattpocock`） |
| worktree | `C:\Users\<name>\Desktop\100x\.worktrees\benchmark-mattpocock`（`Desktop/100x/.worktrees/` 下，与既有 `feat/*` 先例一致） |
| 状态 | 已合并（2026-12-31：merge commit `b136ffb` → main；3 处冲突：ledger 取 main、history 时间序 union、README 取 main；bakeoff 的两个 agents/openai.yaml 随 main 的删除一并删掉） |
| 批准记录（2026-12-30/31 AskUserQuestion 四问） | ① 实施范围 =「全部 + P2-3 实验」；② P1-1 落点 =「references + brief 模板（会碰 lib + 测试）」；③ CHANGELOG =「中文为主，v0.2.2 起」；④ 分支 =「独立 worktree」 |
| 上游指南 | `Agent技能-20261230参考的结果计划指南.md`（Phase A，同目录根） |

## 2. 背景与验收

Phase A 从 `mattpocock/skills`（39 个 SKILL.md 的技能库）选出可迁移项（M1–M7 / S1–S8），用户批准后进入 Phase B。批次与验收：

| 批次 | 做了什么 | 验收标准 | 状态 |
|---|---|---|---|
| B-P1-1 评审两轴 + 诊断回路 | `lib/review.mjs` 的 brief 生成器加 `## Two axes, reported apart`（Spec / Standards 两轴，含 Fowler 12 气味基线、仓库书面规则压过基线、工具已管的跳过、两轴不互排）；`skills/100x/references/fix.md` 加回路四判据 + 测试三假红 + 无 seam 是发现 | brief 里出现两轴段且排在 rubric 之前；新用例覆盖；`validate --prose` 过 | 完成 |
| B-P1-2 CHANGELOG | 根目录新增 `CHANGELOG.md`（`## [Unreleased]` + `## [0.2.2] - 2026-12-29`，与主工作树里并发会话同格式文件对齐）；`CONTRIBUTING.md` 一句；`release-checklist` 一行（与并发会话同文） | 与 `scripts/release-check.mjs` 的格式约束相符（`[Unreleased]` 存在、0.2.2 有日期条目） | 完成 |
| B-P2-1 写作参考 | 新增 `skills/100x/references/writing.md`（六做法：上下文指针 / 两份负载 / 信息层级 / 引导词 / 正面陈述 / 修剪）；`skills/100x/SKILL.md` 的 Where things are 点名它 | reference-depth 规则过；prose lint 过；100x 正文 ≤ 5000 token | 完成 |
| B-P2-2 治理小件 | 新增根 `OUT-OF-SCOPE.md`（5 条已否决 + 1 条待议，均带依据）；`docs/verification`、`docs/using` 的 zh/en 各加「常见问题」「怎么知道它生效了」两节；14 个技能各加 `agents/openai.yaml`（display_name / short_description） | validate / prose / skill-lint / plugin --check 过 | 完成 |
| B-P2-3 实验 | GLOSSARY/ADR 最小实验，在 `%TEMP%\glossary-adr-experiment-20261231\`（不入库） | 有实测数据与结论 | 完成，结论见 §10 |

## 3. 改动总览

净 diff（`git diff --stat da77a36..17f6745`）：**44 文件，+303 / −5**（不含本目录的两个新文件）。

| 提交 | 批次 | 规模 | 文件 |
|---|---|---|---|
| `48281b8` feat(review) | B-P1-1 + P2-1 | 8 文件 +86 / −3 | `lib/review.mjs`（+12/−1：`AXES` 常量 + `lines.push(AXES, …)` 一处）；`test/review.test.mjs`（+15：新用例）；`skills/100x/references/fix.md`（+2 行：回路四判据段）；`skills/100x/SKILL.md`（1 行改：加 `references/writing.md`、删 3 个括注）；`skills/100x/references/writing.md`（新，27 行）；`plugins/100x/skills/100x/{SKILL.md,references/fix.md,references/writing.md}`（生成副本） |
| `7f57574` docs | B-P1-2 + P2-2 | 36 文件 +202 / −3 | `CHANGELOG.md`（新）、`OUT-OF-SCOPE.md`（新）、`CONTRIBUTING.md`（2 句）、`.agent/skills/release-checklist.md`（1 行）、`docs/{using,using.en,verification,verification.en}.md`（各 +2 节）、`skills/*/agents/openai.yaml` ×14（新，各 3 行）、`plugins/100x/skills/*/agents/openai.yaml` ×14（生成副本） |
| `17f6745` docs | 对齐 | 3 文件 +28 / −12 | `CHANGELOG.md` 重排成 `[Unreleased]`/`[0.2.2]` 格式并并入主工作树那边的既有条目；`release-checklist` 行换成与并发会话逐字同文；`CONTRIBUTING` 措辞改 `[Unreleased]` |
| `fa4be8d` verify | 台账 sync | 2 文件 | `verify/ledger.tsv`（5 行 review.mjs 覆盖行的哈希）、`verify/history.tsv`（5 行 sync 记录）—— 改 `lib/review.mjs` 后 5 条 stale → run 全 pass → sync |
| （本文档提交） | 文档 | 2 文件 | `分支对接合并/README.md`（与主工作树同文 + 本分支一行）、本文件 |

## 4. 行为变更面

- **评审 brief（生成器）**：`buildBrief()` 在 `## What to judge…` rubric 之前插入 `## Two axes, reported apart`。全部走 brief 的评审（`100x brief` / stage 6 轮 / solo 自评的 brief）都会带上；loop judge 的 `loopTask`（另一条代码路径）未改。每轮 brief 变长约 9 行。
- **修复参考**：`skills/100x/references/fix.md` 第 3 步多一段（`Before you go on, the try must pass four checks…`）。只有 fix 路径的 agent 会读到。
- **新参考**：`100x ref writing` 可打印；`100x ref` 列表多一行（`writing  Rules for text an agent reads…`）。`skills/100x/SKILL.md` 的 "Where things are" 行把 writing.md 列入，同时删了 `plans.md` / `looks.md` / `decisions.md` 三个括注（为守住 5000-token 正文上限，4999 → 4997）。
- **根文档**：`CHANGELOG.md`、`OUT-OF-SCOPE.md` 为新文件；`CONTRIBUTING.md` 两处各加一句（否决台账入口、CHANGELOG 规则）；`.agent/skills/release-checklist.md` 加一行（文案与并发会话在主工作树的改动逐字相同）。
- **文档站内容源**：`docs/verification(.en).md` 与 `docs/using(.en).md` 各 +2 个 `##` 节（常见问题 / 怎么知道它生效了）。无新文件、无新链接，所以 `site/scripts/sync-content.mjs` 的 GROUPS 守卫不受影响；下次 site build 自动同步。
- **技能目录**：14 × `agents/openai.yaml`（Codex 等 harness 的技能选择器读 display_name / short_description；Claude Code 与其他 harness 忽略它，无行为影响）。
- **不变**：CLI 命令/旗标、配置键、版本号（0.2.2）、技能数量（14 个模式）、`disable-model-invocation` 仍被 validate 拒绝。

## 5. 验收证据（全部实跑，2026-12-31 00:20–02:05 +0800）

环境：Windows 10，Node v24.22.3（仓库要求 ≥22）；worktree 以 junction 链主工作树 `node_modules`（只给 eslint 用，不进库、不提交）。

基线（分支起点 `da77a36`，改动前）：
- `node bin/100x.mjs validate` → `validate ok`（exit 0）
- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`（exit 0）
- `node scripts/skill-lint.mjs` → `ok. 6 rules, skills and plugins\100x\skills.`
- `node scripts/stamp-skills.mjs --check` → `every skill already carries the stamp`（exit 0）
- `node scripts/build-claude-plugin.mjs --check` → `plugins/100x is current`（exit 0）
- 全量 test:fast 基线：后台跑 15 分钟被超时杀，**当时 622 pass / 0 fail**（当时全量 1279 个测试、并发会话把机器压满；记录值见 `project_specs.md` 1279/1271/8skip）

改动后（`17f6745` 树）：
- `node bin/100x.mjs validate` → `validate ok`（exit 0）。**发生过一次失败并已修**：加 writing.md 提及后 `spec-body-tokens 5024 > 5000` → 删 3 个括注 → 4997 tokens → 通过。
- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`（exit 0）
- `node scripts/skill-lint.mjs` → `ok. 6 rules, skills and plugins\100x\skills.`
- `node scripts/stamp-skills.mjs --check` → `every skill already carries the stamp`
- `node scripts/build-claude-plugin.mjs` → `plugins/100x: wrote 17, removed 0`；再 `--check` → `plugins/100x is current`
- `npm run lint`（`eslint .`）→ exit 0
- 定向测试：`X100_FAST=1 node --test --test-concurrency=2 test/validate.test.mjs test/trust.test.mjs test/claude-plugin.test.mjs test/review.test.mjs test/no-unslop-*.test.mjs`（最后一个为禁旧名静态测试）→ **tests 85 / pass 85 / fail 0**，37.9 s。其中 `test/review.test.mjs` 单跑 30/30 pass，新用例 `the brief judges along two axes and keeps a written repo rule above a smell call` 通过。
- 全量 test:fast：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → **tests 1281 / pass 1228 / fail 0 / skipped 53 / cancelled 0**，1362 s（22.7 分钟），exit 0；日志 `%TEMP%\testfast-branch-full.log`。
- `node bin/100x.mjs verify status`：改 `lib/review.mjs` 后有 **5 条 stale**（`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`，都覆盖 review.mjs）→ 逐条 `verify run` 全部 `pass`（exit 0）→ `verify sync <id> --note "…"` 推进哈希 → `verify status` 回 **exit 0（110 holds + 4 waived）**。台账变更已提交（`fa4be8d`：`verify/ledger.tsv`、`verify/history.tsv`）。
- 合并树复验（sync 之后重做演练）：合并树上 `verify status` **exit 1，109 holds + 1 stale = `skill-frontmatter-keys-own`**。该 stale 在 `main@abf17ad` 单检出上**本来就存在**（`abf17ad` 改了 `test/skill-spec.test.mjs`，没 sync 这一行；在 abf17ad 单独检出的 worktree 里跑同命令同样 exit 1），与本分支无关；合并后由合并人或 abf17ad 的主人按 `verify run skill-frontmatter-keys-own` → `verify sync … --note` 处理。
- 合并预演（只读）：`git merge-tree --write-tree --name-only main feat/benchmark-mattpocock`（main=`abf17ad`）→ exit 0、无冲突文件，合并树 `3f5ad52`。对 `feat/karpathy-benchmark`（`1f316ff`）、`feat/remove-cursor-module`（`e13f102`）同命令同样 exit 0。
- **合并树真演练**：`git commit-tree 3f5ad52 -p main` 得临时 commit `35480d4`，挂 detached worktree 后在合并后的树上跑：`validate` ok、`validate --prose` ok、`build-claude-plugin --check` current、`stamp-skills --check` ok、`skill-lint` ok（全部 exit 0）。演练 worktree 已 `git worktree remove --force` 移除，未留痕迹。

## 6. 合并步骤（等用户指令后，在 main 工作树执行）

```bash
cd C:\Users\<name>\Desktop\100x\100x-engineer-skill
git status                                   # 先看主工作树；并发会话未提交的改动不要顺手带上
git log --oneline -1 main                    # 记下当刻 main（本文件写的预演基点是 abf17ad）
git merge-tree --write-tree --name-only main feat/benchmark-mattpocock   # 合前重跑预演：只打印 tree OID=干净
git merge --no-ff feat/benchmark-mattpocock
# 若报未跟踪文件/冲突，先按 §7 处理，再继续 merge

# 合并后复验（全部应 exit 0）
node bin/100x.mjs validate --prose
node scripts/build-claude-plugin.mjs --check
node scripts/stamp-skills.mjs --check
node scripts/skill-lint.mjs
npx eslint .
node --test test/review.test.mjs test/validate.test.mjs test/trust.test.mjs
node scripts/release-check.mjs               # 若并发会话的 release-check 脚本已在 main，应打印 release-check ok: 0.2.2 ...
grep -c '^## \[Unreleased\]' CHANGELOG.md   # ≥1；且存在 '## [0.2.2] - 2026-12-29'
node bin/100x.mjs verify status              # 预期 exit 1 且只剩 1 条 stale：skill-frontmatter-keys-own（main@abf17ad 继承，见 §5）；本分支的 5 条 review.mjs 行在合并树上是 holds
git status                                   # 无冲突标记（UU/AA）
```

## 7. 冲突预判

### 7.1 已做的预演（2026-12-31 01:40–01:55 +0800）

| 对象 | 结果 |
|---|---|
| `main` @ `abf17ad` | `git merge-tree --write-tree --name-only main feat/benchmark-mattpocock` → exit 0，无冲突文件；合并树 `3f5ad52`；在 detached worktree 的合并树上 validate / prose / plugin --check / stamp --check / skill-lint 全 exit 0（演练后已移除） |
| `feat/karpathy-benchmark` @ `1f316ff` | 同命令 exit 0，无冲突 |
| `feat/remove-cursor-module` @ `e13f102` | 同命令 exit 0，无冲突 |

**main 是移动目标**：预演之后它还会被其它会话推进（当时 worktree 列表有 8 个在途：karpathy-benchmark、remove-cursor-module、qmd-benchmark、gbrain-doc-contracts、agentic-benchmark、ecc-audit、skill-writing-guide，加上本分支）。合并前以现场 `git merge-tree` 为准重跑；若出现新冲突，先看冲突文件是否落在下表已列的路径上。

### 7.2 主工作树里「未提交」的并发改动（merge-tree 看不见，但会挡路）

合并预演时主工作树 `git status` 里有：`.agent/skills/release-checklist.md`、`CONTRIBUTING.md`、`CONTRIBUTING.en.md`、`docs/contributing(.en).md`、`docs/install(.en).md`（已修改）；未跟踪 `CHANGELOG.md`、`scripts/release-check.mjs`、`test/release-check.test.mjs`、`分支对接合并/`（README + karpathy 文档）。与本分支 44 个文件的重叠与解决法：

| 路径 | 对方状态 | 撞法 | 解决法 |
|---|---|---|---|
| `CHANGELOG.md` | 未跟踪新文件，格式与内容同源（`## [Unreleased]` + `## [0.2.2] - 2026-12-29`） | ① 未跟踪挡路：`git merge` 报 "untracked working tree files would be overwritten"；② 若对方先提交进 main，则是 add/add 冲突 | 本分支的 CHANGELOG = **对方文件全文 + 本分支 `### 新增` 六条**（逐字对齐，见 §3 `17f6745`）。未跟踪挡路时：`diff <(git show feat/benchmark-mattpocock:CHANGELOG.md) CHANGELOG.md` 确认对方没新增别的条目后，`rm CHANGELOG.md && git checkout feat/benchmark-mattpocock -- CHANGELOG.md` 再 `git merge`。add/add 冲突时：把本分支 `### 新增` 六条插进 main 版 `## [Unreleased]` 的 `### 变更` 之前（若 main 版既有的 `### 变更/### 修复` 已变，以 main 版为准，只搬六条）。之后 `node scripts/release-check.mjs` 复验 |
| `.agent/skills/release-checklist.md` | 已改：新增 `- [ ] 更新日志与版本一致：… node scripts/release-check.mjs --tag v<version> …` 一行 | 本分支 `17f6745` 加了**逐字相同**的同一行（在「版本号/文档一致」行之后） | 三方合并视同相同改动；若仍报冲突，保留一份该行即可 |
| `CONTRIBUTING.md` | 已改 1 行（第 69 行：`plugins/100x/` 一行删 `NOTICE.md` 字样） | 不同行：对方第 69 行；本分支第 21 行（加 OUT-OF-SCOPE 链接）、第 49 行（加 CHANGELOG 一句） | 自动合并；两边的句子都留 |
| `CONTRIBUTING.en.md`、`docs/contributing*`、`docs/install*` | 对方改，本分支未碰 | 无 | 直接取对方 |
| `分支对接合并/README.md` | 未跟踪新目录（README 只列了 `feat/karpathy-benchmark` 一行） | 未跟踪挡路（同 `CHANGELOG.md` 情形①）；若对方先提交进 main 则是 add/add | 本分支 README = 对方 README 全文 + 表格追加 `feat/benchmark-mattpocock` 一行。解决后表格应有两行（karpathy + 本分支）；本文件（`feat-benchmark-mattpocock对接合并文档.md`）是新文件名，不冲突 |
| `skills/*`、`plugins/*`、`docs/*`（其余） | main@abf17ad 的 rebrand 已提交 | merge-tree 已验：自动合并 | — |

### 7.3 其它在途分支一旦先合入 main 的潜在撞点（非本分支能替其解决，仅提示）

- `skill-writing-guide` worktree（未提交）：新增 `docs/cookbook(.en).md`、`docs/glossary(.en).md`、改 `site/scripts/sync-content.mjs`（GROUPS 必加条目）与 `.agent/rules.md`。与本分支无同名文件；但合并后跑 `node site/scripts/sync-content.mjs` 的守卫以现场为准。
- `qmd-benchmark` worktree：`CHANGELOG.md`、`scripts/release-check.mjs`、`test/release-check.test.mjs`、`release-checklist` —— 与 §7.2 前两行同一批文件（大概率就是同一份内容的另一副本）。
- `agentic-benchmark`：`evals/agentic/`、`scripts/shortcut-debt.mjs`、`docs/readme/benchmark*`、`.github/workflows/ci.yml` —— 与本分支不重叠。
- `ecc-audit`：`verify/red|mutation/*`、`project_specs.md`、`tasks/*`、`CHANGELOG.md` —— 与 `CHANGELOG.md` 重叠（合并时以 main 上的最新版为准并入）；另它动的 `verify/history.tsv` 与本分支 `fa4be8d` 的 5 行追加**可能同文件冲突**（append 类冲突，取并集即可；若冲突，按 §7.4 复验 `verify status`）。
- `remove-cursor-module`（已提交 `e13f102`，改 README/SECURITY/docs/cli…）：merge-tree 已验干净。

### 7.4 合并后必做

```bash
node scripts/build-claude-plugin.mjs --check   # 若红：node scripts/build-claude-plugin.mjs 再提交（只应改本分支 17 个文件）
node scripts/stamp-skills.mjs --check
```

## 8. 回滚

- **合并前**（分支从未进 main、未 push）：`git worktree remove --force C:\Users\<name>\Desktop\100x\.worktrees\benchmark-mattpocock` 然后 `git branch -D feat/benchmark-mattpocock`。主工作树零影响。
- **合并后**：`git revert -m 1 <merge-sha>`；或按提交逐个撤：`git revert 17f6745 7f57574 48281b8`（逆序撤更顺）。
- **只撤部分**：三块互相独立：① 评审两轴 = `lib/review.mjs` + `test/review.test.mjs` 的 hunk；② 技能文本 = `skills/100x/{SKILL.md,references/fix.md,references/writing.md}` + `plugins/` 副本；③ 文档/元数据 = CHANGELOG/OUT-OF-SCOPE/docs 四页/`agents/openai.yaml`×28。撤 ② 或 ③ 后要按 §7.4 复验 plugin/stamp。
- CHANGELOG 冲突后再回滚：只删本分支写进 `### 新增` 的六条即可，不动其它条目。

## 9. 上线注意

- **版本号不变**（0.2.2）：不需要 bump、不需要打 tag、不做 release。
- **站点**：docs 4 个文件有内容变更，下次 site build（`site/scripts/sync-content.mjs` 自动从 `docs/*.md` 同步）会带上；本次没有新增 docs 文件，所以 GROUPS 守卫不受影响。Actions 被禁用期间部署走 `release-checklist` 记的 gh-pages 替代流程。
- **release-check**：若 `scripts/release-check.mjs` 已在 main，合并后 `node scripts/release-check.mjs` 应 exit 0（`[Unreleased]` 在，`[0.2.2] - 2026-12-29` 在）。发下一版时按 CHANGELOG 头部：`[Unreleased]` 改名 `[<版本>] - <日期>`，顶部补新空 `[Unreleased]`。
- **CHANGELOG 发版动作**：本分支写的 `### 新增` 六条属于下一版；v0.3.0 若有，随版本一起改标题。
- 不涉及：数据库、部署、外部服务、付费调用。

## 10. 已知限制

- **全量 test:fast 已跑完（本机很慢，22.7 分钟）**：tests 1281 / pass 1228 / fail 0 / skipped 53（exit 0）——与记录口径（1278/1225/53）的差来自本分支 +1 个新用例与基线自身状态，未深究。曾中途被 15 分钟超时杀过一次（当时 622 pass / 0 fail），之后以 1 小时超时重跑完成。另外单跑了 `verify status`（见下条）、禁旧名静态测试（3/3 pass，对接文档落盘后复核）。
- **`main@abf17ad` 继承的 1 条 verify stale**（`skill-frontmatter-keys-own`）：不属于本分支——在 abf17ad 单检出上也同样 exit 1；合并树因此是 109 holds + 1 stale + 4 waived。合并后由合并人 `verify run skill-frontmatter-keys-own` → `verify sync … --note …`，或留给 abf17ad 的原提交人。
- **`skills/100x/SKILL.md` 正文在限边上**：为了加 `references/writing.md` 这条提及，删了 3 个括注（`(plan setups)`、`(the named looks)`、`(what a log row holds)`）；改完 4997 tokens（限 5000）。以后再加任何字都要先腾位置——这条约束写进了 `validate` 的 `spec-body-tokens`。
- **两轴评审的收益未做 A/B 实测**：验证只到「brief 文本包含两轴且被测试固定」。把同一 diff 用旧/新 brief 各评一次比较 finding 数，是 Phase A Red Team 记的最小证伪实验，本次没做。
- **`references/writing.md` 是英文**：与该目录其余参考一致；未做中文版。
- **P2-3 实验（不入库）**：`%TEMP%\glossary-adr-experiment-20261231\` 里按参考的 `domain-modeling` 规则写了 `GLOSSARY.md`（6 术语，25 行）+ `docs/adr/0001`（21 行）+ `sim.mjs`（29 行）实测并串行：`note.txt` = `{"concurrent":50,"checkThenWrite":{"doubleBookings":12,"accepted":13},"uniqueConstraint":{"doubleBookings":0,"accepted":1,"rejected":49}}`。结论：**不产品化**。GLOSSARY/ADR 的增量价值在「跨多次会话/多人维护同一仓库」；单次 100x 运行已有 `words.md`（说给人听）/`voice.md`/`.100x/decisions.tsv`（决策日志）覆盖。`OUT-OF-SCOPE.md` 留了「尚未决定，不算否决」一句给它。
- **未跑 site build / verify-static / Lighthouse**：worktree 没装 `site/node_modules`；docs 改动只加 `##` 节（与现有同级）与纯文本，无新链接、无新路由，跳级门禁与链接门禁的风险为零，但未实测。
- **未在真实 harness 里跑过一轮 brief**：验证方式是断言与文本检查，不是启动一个真 judge。
- **并发环境的快照性**：main 已从 `da77a36` 走到 `abf17ad`，本文件所有预演数字都标注了当时的 main；合并前必须重跑 §6 的 merge-tree 一行。

---

## 附：批准与来源

- 用户 2026-12-30/31 拍板（AskUserQuestion 四问）：实施范围「全部 + P2-3 实验」；P1-1 落点「references + brief 模板」；CHANGELOG「中文为主，v0.2.2 起」；分支方式「独立 worktree」。
- 用户同轮指示：在独立 worktree 开新分支完成并本地验收；`分支对接合并/` 目录落本对接合并文档；合并等用户指令。
- Phase A 指南：`Agent技能-20261230参考的结果计划指南.md`。
- 参考仓库：`https://github.com/mattpocock/skills` @ `558baad`；克隆在 `%TEMP%\ref-repo-audit-mattpocock-skills-20261230`（未删）。
- P2-3 实验目录：`%TEMP%\glossary-adr-experiment-20261231\`（未入库）。

## 收尾补记

## 收尾补记（2026-12-31 03:20 +0800）

- 全量 `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → tests 1281 / pass 1228 / fail 0 / skipped 53 / cancelled 0 / duration 1362 s / exit 0。日志：`%TEMP%\testfast-branch-full.log`。
- `verify` 闭环：改 `lib/review.mjs` 造成 5 条 stale → 逐条 `verify run` pass → `verify sync <id> --note` → `verify status` exit 0（110 holds + 4 waived）。提交 `fa4be8d`。**注意**：`main@abf17ad` 自身有 1 条继承的 stale（`skill-frontmatter-keys-own`，因 abf17ad 改了 `test/skill-spec.test.mjs` 未 sync），合并树上表现为 109 holds + 1 stale + 4 waived（exit 1）——与本分支无关，处理法见 §5/§9。
- sync 后重做合并树演练：`validate --prose` ok、`build-claude-plugin --check` current；`verify status` 的 1 stale 即上面那条继承项。
- 禁旧名静态测试在对接文档落盘后单跑 → 3/3 pass（文档里的文件引用已改写成 `test/no-unslop-*.test.mjs`，未含禁用名）。
- 临时演练 worktree 均已移除（`_merge-drill-mattpocock`、`_main-check`），`git worktree list` 只剩既有 9 个（含本分支）。

