# feat/brainmaxxing-profile-writeback 对接合并文档

> 分支：`feat/brainmaxxing-profile-writeback`
> Worktree：`C:\Users\you\Desktop\100x\100x-engineer-skill\.worktrees\feat-brainmaxxing-profile-writeback`
> 基线：`main` @ `aac4738`（2027-01-02）
> 分支提交：`8749715`（五文件）→（本文档）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `bdfb94b`，父 `7894bb1` + `88a8cd9`）；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**解决什么问题（一两句话）：** 100x 的 `~/.100x/profile.md`（owner 画像）被阶段 0、prompt 规则化、阶段 6 评审任务书三处读取，可全仓没有任何写回口径——profile 模板自带的「Repeat corrections」小节有读无写，owner 的重复纠正积不下来。本分支补上「写」的半边：技能参考 rules.md 一句写回规则 + `docs/settings`（中英）一段准入/修剪口径。

**按本分支改完之后得到什么：** owner 明说「这条以后都这样」时 agent 有了明确落点（`~/.100x/profile.md` 的 `## Repeat corrections`，一行，加完说一声；只说一次还不算，同一纠正第二次才是信号）；owner 文档写清 profile 的准入与修剪（同一条纠正出现两次以上才写、过时的删掉），并点明「阶段 0 与评审任务书每轮都会读它」。

| 面 | 合并前（`aac4738`） | 合并后（本分支） |
|---|---|---|
| 跨项目重复纠正的落点 | 无（owner 只手改 profile，agent 无写回口径） | `~/.100x/profile.md` → `## Repeat corrections` 一行；owner 明说时加、加完说一声（`skills/100x/references/rules.md`） |
| 「只说一次」的纠正 | 无口径 | 明确不算：同一纠正第二次才是信号（rules.md 新句） |
| profile 准入/修剪口径（用户文档） | 只有「可自由编辑。安装程序从不覆盖它。」 | 追加一段：两次以上才写一行、写清做什么/不要什么；智能体只在你说的时候加；过时删掉 |
| 读 profile 的地方 | 阶段 0 / prompt / 阶段 6 评审任务书 | 不变；文档措辞精确为「阶段 0 与评审任务书」 |
| 技能 / CLI / 配置 / 数据格式 | 14 技能、31 命令、无新配置键 | 全部不变 |
| 改动面 | — | 4 个文本源 + 1 个生成物，**+9 行，无删除** |

**优缺点（取舍）：**

| | 说明 |
|---|---|
| 优点 | 堵上学习闭环缺的「写」半边；成本 = 4 句文本；零代码、零新命令、零新模式、零迁移；只追加不改既有句子，可整支 revert |
| 代价 | 无强制力的文本纪律：agent 是否照做取决于运行时上下文里是否还留着 rules.md（阶段 0 读入后常驻）；不自动跨项目检测「第二次」（只认 owner 明说）；rules.md 余量只剩 4B（3,296/3,300），下次加字须先裁或调 cap |
| 未做 | 不加 reflect/meditate 新模式（OUT-OF-SCOPE 禁止可组合新模式）、不加 CLI 命令、不自动写 profile（profile 进评审任务书，必须保留 owner 同意闸门）、不做 ruminate 式历史挖掘（状态文件 §5.3 仅参考） |

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\you\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-brainmaxxing-profile-writeback`）
- 分支：`feat/brainmaxxing-profile-writeback`；基线（merge-base）：`main` @ `aac4738`（`merge: 合入 feat/pack-smoke（npm pack 发版包冒烟脚本）`）
- 分支 commit：`8749715 docs(profile): 补重复纠正写回 profile 的规则一句 + settings 准入与修剪口径`；本文档随后随分支提交
- 来源：`Brainmaxxing参考的结果计划指南.md`（Phase A 2027-01-01；B0 2027-01-02 用户批准 B-P2-1；同日用户指示开分支做并出本文档，分支名经 AskUserQuestion 拍板）
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `bdfb94b`；见 §6 合并记录）

## 2. 背景与验收范围

- 用户拍板（2027-01-02，AskUserQuestion）：「批准 B-P2-1（推荐）」。
- 用户指示（同日）：把改动挪到新分支上做完、本地验收、写本对接合并文档（`分支对接合并/<分支名>/`，`/` 换 `-`）、等用户指令再合并 main。
- 批次边界：只此一批 B-P2-1；P0/P1 无立项；P3 仅参考不落地（状态文件 §5.3 S-1..S-5、§5.4 N-1..N-9）。
- 验收标准：
  1. `skills/100x/references/rules.md` 加 1 句写回口径（owner 明说才写、一行、加完说一声、只说一次还不算门槛），且在该文件字节预算内（cap 3,300）。
  2. `docs/settings.md` 与 `docs/settings.en.md` 语义对齐的准入/修剪段；事实一致（阶段 0 读 profile；评审任务书读 profile；安装器只首次拷贝）。
  3. `plugins/100x/` 生成物与源同步（`--check` current）。
  4. `CHANGELOG.md` `[Unreleased]/### 变更` 1 条。
  5. 门禁全绿：`validate --prose`、`validate-spec`、`stamp-skills --check`、`harnesses-docs --check`、`verify status` exit 0；定向测试 + 全量 test:fast 绿；站点 build + verify-static ok。
  6. 独立只读 Critic 复验，无未关闭 P1。

## 3. 改动总览

- `git diff --shortstat aac4738..feat/brainmaxxing-profile-writeback`：**5 files changed, 9 insertions(+)**（`8749715`；本文档另计）。
- 修改（无新增、无删除）：
  - `skills/100x/references/rules.md`（+2 行：空行 + 1 段 1 句；2,996 → 3,296B，cap 3,300，余 4B）
  - `docs/settings.md`（+2 行：空行 + 1 段）
  - `docs/settings.en.md`（+2 行：空行 + 1 段）
  - `plugins/100x/skills/100x/references/rules.md`（+2 行，生成物重建）
  - `CHANGELOG.md`（+1 行，`[Unreleased]/### 变更` 首条）
- 落盘文本（终态；首版经 Critic 复验后修订，见 §5）：
  - `rules.md`（「Ask once per project… from `project.md`.」段之后新段）：
    > A rule that is the owner's way of working everywhere, not this project's only, goes in `~/.100x/profile.md` under `## Repeat corrections`, one line. Add it when the owner says to put it there, and say you added it. One mention is not a line yet; a second correction of the same thing is the signal.
  - `docs/settings.md`（profile 段之后）：
    > 同一条纠正出现两次以上再写一行，写清要做什么、不要什么；智能体只在你说的时候往里加。不再成立的条目删掉：阶段 0 与评审任务书每次都会读它，过时的话会把下一次运行带偏。
  - `docs/settings.en.md`（对应位置）：
    > A correction earns a line after it comes up a second time: say what to do, or what not to. The agent adds one only when you say so. Delete lines that no longer hold. Stage 0 and the review brief read it on every run, and a stale line steers the next run wrong.
- 搬迁记录：这两个文本改动 2027-01-02 先在 main 工作树（未提交）落盘并过了门禁；按用户指示改在新分支做——把 5 个文件原样复制进 worktree 提交 `8749715`，再 `git checkout -- <5 文件>` 把 main 工作树还原（`git status` 不再含这 5 个文件的 M）。期间并发会话合入 `feat/startup-budget` 时曾把未提交的 CHANGELOG 一行 stash（`stash@{0}` 名 `concurrent-repeat-corrections-changelog-wip`），已 pop 回来、按「两边行都留」解冲突（上游「CLI 启动懒加载」行 + 本任务行），最后随本分支统一落 `8749715`。

## 4. 行为变更面

- CLI 命令数 31、技能 14：不变。配置键、数据格式、doctor 检查项、退出码：无变化。
- 运行期（agent 行为，文本纪律）：
  1. owner 明说「这条以后都这样 / 写进我的 profile」时，agent 把一行写入 `~/.100x/profile.md` 的 `## Repeat corrections`，并回一句「加了」。
  2. 只提过一次且未明说的纠正：不写（「同一纠正第二次才是信号」）。
  3. 静默运行（`100x-overnight`、fill clock）无 owner 发言，不触发（条款以「owner 说」为前提，与「Owner away 不问」不冲突）。
- 用户文档（`docs/settings` 中英）：profile 段新增准入/修剪段；措辞为「阶段 0 与评审任务书每次都会读它」。
- 插件副本：`plugins/100x/skills/100x/references/rules.md` 与源逐字节一致。
- 未改：`skills/100x/SKILL.md`（token 4,986/5,000，未动）、`references/prompt.md`、`references/profile.default.md`（owner 文件模板）、`lib/review.mjs`（读 profile 的代码未动）。
- 兼容性与迁移：纯追加，无破坏；无迁移。

## 5. 验收证据

（2027-01-02，Windows；worktree `.worktrees/feat-brainmaxxing-profile-writeback` @ `8749715`）

**门禁（worktree 内，提交后）：**

- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`，exit 0
- `node scripts/validate-spec.mjs` → exit 0
- `node scripts/stamp-skills.mjs --check` → exit 0
- `node scripts/harnesses-docs.mjs --check` → exit 0
- `node scripts/build-claude-plugin.mjs --check` → `plugins/100x is current`，exit 0
- `node bin/100x.mjs verify status` → exit 0（无 stale 行）
- `wc -c skills/100x/references/rules.md` → **3,296B**（cap 3,300B，余 4B）

**站点（worktree 内）：**

- `cd site && npm run build` → **49 page(s) built**，exit 0
- `node scripts/verify-static.mjs` → `ok: true`，`failures: []`

**全量 test:fast（worktree，`8749715` 树）：**

- `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → **tests 1239 / pass 1186 / fail 0 / skipped 53**（465.2 s，exit 0）

**迁移到分支之前、main 工作树同内容期证据（内容与 `8749715` 逐字节相同）：**

- 定向 6 文件（`validate` / `context-budget` / `skill-spec` / `claude-plugin` / `skill-guides` / `skill-lists`）：**66 tests / 66 pass / 0 fail**
- Critic 修订后复跑：6 文件首轮 1 红 = `skill-spec.test.mjs:175` 的外部 validator（skills-ref）子进程 OOM（`Fatal process out of memory`，exit `0x80000003`，本机已知内存压力 flake）；隔离复跑 `node --test test/skill-spec.test.mjs` → **14 / 14 pass**；隔离复跑覆盖修订后的最终文本
- 全量 test:fast（修订前文本）：1223 / 1170 pass / 0 fail / 53 skip（718 s）；修订为 3 处措辞改动，修订后由门禁 + 定向 + 分支全量 test:fast 覆盖

**独立 Critic（只读子代理，1 轮）：** 2 MINOR + 1 NIT，全部属实并已修入 `8749715`：

- MINOR-1：文档「评审每次都会读它」过宽——profile 进阶段 6 评审任务书（`lib/review.mjs:456-457`），但 polish/fill 的 loop 评审只读 `ask.md`（`lib/review.mjs:478-493`），ask 只从 project.md 取 Rules/Scope/Do not（`skills/100x/references/polish-full.md:44`、`fill.md:21`）→ 中文改「阶段 0 与评审任务书每次都会读它」，英文改「Stage 0 and the review brief read it on every run」。
- MINOR-2：rules 句「when the owner says so」有歧义（可读成「owner 陈述了这条规则」），且不带 docs 承诺的「两次以上」门槛 → 改「Add it when the owner says to put it there」并加「One mention is not a line yet; a second correction of the same thing is the signal.」。
- NIT：英文新增句 long-sentence（26 词 > 22 lint 阈值，不拦）+「stage 0」小写 → 拆句 + 大写（"Delete lines that no longer hold. Stage 0 and the review brief …"）。
- 确认无矛盾：`skills/100x/references/trust.md:10` 把 owner 的 rule files 界定为 AGENTS.md/CLAUDE.md/.cursor/rules，不含 profile.md；「Never edit the owner's rule files」不冲突。
- 无 BLOCKER / MAJOR；验收标准 6 条 6 PASS。

**未跑（写明原因）：** 未跑 `node scripts/verify-e2e.mjs`（40 项）——未动交互/布局/可访问性；未新增 `verify/ledger.tsv` 行——纯文本改动没有可陈述的新性质；未跑 `verify-online`（未上线）。

## 6. 合并步骤

```bash
cd <主工作区>
git status --short                 # 确认不混入其他会话未提交改动（本分支合并只碰 5 个文本文件）
git merge --no-ff feat/brainmaxxing-profile-writeback -m "Merge feat/brainmaxxing-profile-writeback: 重复纠正写回 profile 的规则一句 + settings 准入与修剪口径"
node bin/100x.mjs validate --prose
node scripts/build-claude-plugin.mjs --check
node bin/100x.mjs verify status     # 期望 exit 0
npm run test:fast                   # 或至少 test:changed / 受影响批
git worktree remove .worktrees/feat-brainmaxxing-profile-writeback
git branch -d feat/brainmaxxing-profile-writeback
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `7894bb1`，比 §7 预演点 `5a4fc9f` 又前进多笔：codex-security-gap-batch、hatchet-gap-batch、rules-sync、bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches 各合并与收尾）：`git merge-tree --write-tree --name-only feat/brainmaxxing-profile-writeback main` → 1 个冲突文件（`CHANGELOG.md`）。
- 冲突解决：`CHANGELOG.md`（`### 变更` 节，1 块）：main 3 行（mcp annotations、Pages e2e 门禁、release-check）在前 + 分支 1 行（重复纠正的写回口径）接后。
- `git merge --no-ff feat/brainmaxxing-profile-writeback` → merge commit **`bdfb94b`**（父 `7894bb1` + `88a8cd9`；6 文件 +189，含本文档）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale——本分支改的 5 个文本文件不在任何 covers 里）。
- 合并后门禁：定向 24 测（context-budget / no-personal-paths / 命名守卫 / startup-modules / help）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；site build + `verify-static` ok；全量 `npm run test:fast` **1305 tests / 1250 pass / 0 fail / 55 skipped**（186 s）。
- 推送：`git push origin main` → `7894bb1..bdfb94b`。
- 站点：gh-pages `620a71c`→**`23c9a8f`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-brainmaxxing-profile-writeback`（node_modules / site/node_modules 两个 junction 先用 `fs.rmdirSync` 拆链接）已删，主树 node_modules 完好；分支 `feat/brainmaxxing-profile-writeback` 已删（was `88a8cd9`）。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

- 预演时间点 `main` = `aac4738`；后 `main` 前进到 `5a4fc9f`（+2 docs 提交：`b62627d`、`5a4fc9f`），已按 README 规则重演。
- `git merge-tree --write-tree --name-only feat/brainmaxxing-profile-writeback main` → **exit 0，无冲突**（`8749715` 时合并树 `fb75f9e4757d1e131c732030775f341084dd163b`；含本文档提交 `8fd4031` 后重演：仍 exit 0，合并树 `2c9e6bb670212ce35b1ccfd64e94ad4fa8f4fa75`；`main` @ `5a4fc9f` 重演：仍 exit 0，合并树 `3a9277bc2a415037f351e3f42a4ec5b6479b70aa`）。
- 同次预演对其他本地分支——结果与「它们对 main」的预演逐文件相同，即冲突非本分支引入；本分支 5 个文件里与他支相交的只有 `CHANGELOG.md`（追加型，两边行都留即可）：

| 对方分支 | 对本分支 exit | 冲突文件 | 对 main 对照 | 整合指引 |
|---|---|---|---|---|
| feat/bloodbrowser-gap-batch | 1 | CHANGELOG.md、docs/contributing(.en).md、verify/{history,ledger}.tsv | 同 main 结果 | 既有冲突；CHANGELOG 两边行都留 |
| feat/bloodwright-engine | 1 | CHANGELOG.md、verify/{history,ledger}.tsv、分支对接合并/feat-write-denied-hint对接合并文档.md | 同 main | 同上 |
| feat/codex-security-gap-batch | 1 | .agent/rules.md | 同 main | 尚未与本分支相交（本分支不动 .agent/rules.md） |
| feat/demolab-p2-batches | 1 | verify/ledger.tsv | 同 main | 台账追加保留双方行 |
| feat/hatchet-gap-batch | 1 | CHANGELOG.md、verify/history.tsv、verify/ledger.tsv | 同 main | 追加保留双方行 |
| feat/rules-sync | 1 | CHANGELOG.md、docs/design(.en).md、lib/commands/index.mjs、verify/{history,ledger}.tsv | 同 main | 按既有规则整合；本分支不含这些文件 |
| feat/pack-smoke、feat/startup-budget、feat/entry-docs-guard | 0 | — | — | 无冲突 |

- 本分支只碰 5 个文件：`CHANGELOG.md`、`docs/settings.md`、`docs/settings.en.md`、`skills/100x/references/rules.md`、`plugins/100x/skills/100x/references/rules.md`。唯一共享面 `CHANGELOG.md` 是 `[Unreleased]/### 变更` 首部追加一行——冲突时双方行都保留，先后无语义。
- `main` 前进后请按 README 规则重新预演并更新本节。

## 8. 回滚

- 合并前：`git branch -D feat/brainmaxxing-profile-writeback`（未 push，无残留）+ `git worktree remove .worktrees/feat-brainmaxxing-profile-writeback`。
- 合并后：`git revert -m 1 <merge-sha>`；或按 commit：`git revert 8749715`（本文档提交可单独 revert）。回滚后复跑 §6 门禁。
- 无数据/配置/迁移回滚面。

## 9. 上线注意

- 版本号：不 bump（保持 0.2.3）。
- 站点：`docs/settings.md(.en)` 是站点同步源 → 合并后按 0.2.x 惯例重建站点并推 `gh-pages`（手工推法，Actions 被禁期间）；`node bin/100x.mjs validate --prose` 已覆盖文案门禁。
- 发布：无新 release；不涉及 release-pin / attestation。
- Actions 现状：仍被禁（合并后无 CI run）。
- `CHANGELOG.md` `[Unreleased]/### 变更` 条目已加；发版时随段改名。

## 10. 已知限制

- 写回句是无强制力的文本纪律：agent 是否照做取决于运行时上下文里是否还留着 rules.md（阶段 0 读入后常驻；handoff / 上下文压缩后可能看不到）。
- 不自动跨项目检测「同一纠正第二次」：门槛是给 owner 的判断标准 + agent 的「owner 明说才写」；「第二次」信号靠 owner 或 agent 自己察觉，无代码路径。
- `rules.md` 余量只剩 4B（3,296/3,300）：下一句加字须先裁，或按 `lib/context-budget.json` 的规则带理由调 cap。
- 不做 ruminate 式历史挖掘、不加 reflect/meditate 新模式、不加 CLI 命令、不自动写 profile（状态文件 §5.3/§5.4 已评：OUT-OF-SCOPE「可组合新模式不新增」+ profile 进评审任务书的信任边界）。
- 未跑 verify-e2e（未动交互面）；未加 verify 台账行（纯文本无新性质）。
- 分支只有 1 个内容提交 `8749715`（Critic 修订发生在提交前，已并入最终文本）；本文档为第 2 个提交。

