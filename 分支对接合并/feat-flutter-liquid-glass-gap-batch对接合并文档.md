# feat/flutter-liquid-glass-gap-batch 对接合并文档

> 分支：`feat/flutter-liquid-glass-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-flutter-liquid-glass-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
> 基线：`main` @ `59d006a`（分支创建时的 main HEAD）；main 随后前进到 `94ae79c`（并发会话合入 glisse/LiquidGlassUI/ElectronLiquidGlass 等），merge-tree 预演对 `94ae79c` 仍唯一冲突 `CHANGELOG.md`（§7 有三次复演记录）
> 分支提交：`3edc4a8`（feat(ci)：PR 标题门——pr-title job + ci-green 第 8 项 + 测试/文档/CHANGELOG/台账）→ `2488412`（fix(ci)：Critic 发现——dependabot prefix 改 chore、守卫钉 exit 0、edited 不触发 run 的文档修正）→ `ad79b0d`（fix(test)：守卫顺序断言，Critic 残差 NOTE）→ 本提交（docs：本对接文档）
> 写入日期：2027-01-03
> 状态：**已合并**（2027-01-03，merge commit `dbdd283`，父 `ffb031b` + `7eeb77d`）；origin/main 已推，gh-pages 已重建，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/flutter-liquid-glass-gap-batch` 分支（`whynotmake-it/flutter_liquid_glass` 对标 Phase A 的唯一 P2 批次 B-P2-1）的交接与合并说明书。分支只做一件事：给 100x 的 CI 加一道 **PR 标题门**——`ci.yml` 新增 `pr-title` job 并接入 `ci-green`（第 8 项），在 pull request 上把 `github.event.pull_request.title` 喂给既有的 `scripts/commit-lint.mjs --stdin`（与提交信息同一套规则）；配套 PR 模板/CONTRIBUTING/docs/contributing（中英）与 CHANGELOG 同步。

**照它做完（合并 + 复跑门禁）能得到什么：** 外部 PR 随手写的标题（如 `Update README`）在合并前被机器挡下——squash 合并后 PR 标题就是 main 上的提交主题，而本地 commit-msg 钩子看不到在网页上写的标题；此前这条缝没有任何守卫，全靠贡献者自觉装钩子。参考仓库 `whynotmake-it/flutter_liquid_glass` 的 `semantic_pull_request` job（main.yaml:17-19）+ PR 模板 checklist 第一条就是这个形态。

### 前后对比

| 维度 | 合并前（main @ `99811bd`） | 合并后（本分支） |
|---|---|---|
| PR 标题检查 | 无。`scripts/commit-lint.mjs` 只挂本地 commit-msg 钩子（不装就绕过）；`grep -rn 'pull_request.title\|conventional'` workflows/test/scripts 0 命中 | `ci.yml` `pr-title` job（在 skill-lint 之后，约 :92-110）：`PR_TITLE: ${{ github.event.pull_request.title }}` 经 env 传入，`printf '%s\n' "$PR_TITLE" \| node scripts/commit-lint.mjs --stdin`；不合规红、合规绿 |
| `ci-green` | 等 7 项：test / lint / skill-lint / actionlint / zizmor / scorecard / coderabbit | 等 **8 项**（needs 数组 + `--expect` 串 + `test/trust-ci-scripts.test.mjs` 名单三处同步加 `pr-title`） |
| push main 行为 | - | 无标题可读：job 自己 `echo` 说明并 `exit 0`（**不 skipped**——分支保护把 skipped 计为通过，skipped = 假绿；ci-green 头注同款纪律），无 job 级 `if:` |
| 规则成文 | CONTRIBUTING 只有提交信息规范；PR 模板 checklist 无标题项 | PR 模板（中英）checklist 第一行加「我的 PR 标题遵循提交信息规范」；CONTRIBUTING（中英）「提交信息」节各加一句 PR 标题同规；`docs/contributing`（中英）检查表加 `pr-title` 行（证明/不证明）、「七项」→「八项」两处、复跑说明加 `pr-title` 条（含 edited 不触发新 run 的说明） |
| dependabot 兼容 | 根 npm 升级 PR 的 prefix 是 `lint`（不在 `TYPES`） | `.github/dependabot.yml` 根 npm prefix 改 `chore`；`test/workflows.test.mjs` 新增断言：四个 prefix 必须都在 `TYPES` 内（否则新门每周把 eslint 升级 PR 判红） |
| 防回归 | 无 | `test/workflows.test.mjs`：pr-title 三条规则（读 title / 跑 commit-lint --stdin / 守卫序列 echo+exit 0+fi）+ 顺序断言（exit 0 在 lint 之前）+ 无 job 级 if 断言 + 新测试 + planted 4 用例；`test/trust-ci-scripts.test.mjs` 名单 2 处 |
| 产品代码 / CLI / 技能 / 配置键 | — | 不变：零产品改动、零新依赖、无命令/旗标/环境变量/配置键变化 |

### 优点

- main 提交主题一致性从「靠自觉」变成「靠机器」：PR 标题在合并前被同一套 commit-lint 规则检查。
- 规则单源：直接复用 `scripts/commit-lint.mjs`（TYPES 10 项 + scope + 无句号 + 空行 + Merge/Revert/fixup 豁免），不造第二份名单。
- 与既有七门同构：`ci-green` 是分支保护唯一必需检查，自动覆盖新 job（needs/--expect 由 `test/workflows.test.mjs` 的动态断言钉死——漏一处即红）。
- 注入面干净：`${{ github.event.pull_request.title }}` 只进 step `env:`，run 里 `printf '%s\n' "$PR_TITLE"` 引号包裹，标题含 `$`、引号、`$(...)` 不注入（Critic N1 实测；格式串固定 `'%s\n'`）。
- 修掉一个会立刻反噬的连带缺陷：dependabot 根 npm prefix `lint` 不在 TYPES（Critic F1），已改 `chore` 并用测试钉住「prefix ∈ TYPES」。
- 改动全为 CI 配置 + 测试 + 文档（L1），单 commit 可 revert。

### 缺点

- 外部贡献者多一道格式门槛（PR 模板 checklist 有提示，误伤面小）。
- **已知限制**：`edited` 不在 `pull_request.types` 里——改 PR 标题本身不触发新 run，GitHub Re-run 重放旧事件载荷；要推一个 commit（synchronize）或 close+reopen（reopened）才重新检查标题。不加 `edited` 是有意的：那会让每次改标题都重跑整个 ci 矩阵（8 个 job）。（docs/contributing 中英已写明恢复路径。）
- Actions 被禁期间 job 无法真跑：落地证据 = 静态断言 + 本机实跑（commit-lint 正反例 + 模拟 run 块三场景）；真实 GitHub run 的第一次红/绿要等 Actions 恢复后在首个外部 PR 上确认（记 known-issues）。
- 空标题/`#` 开头标题会报 `the message is empty`（红，fail-closed 不静默通过）；`fixup!` 前缀标题命中 EXEMPT 能过——与 commit 同规则的微小口子，可接受（Critic N2）。
- `pr-title` 与 CodeRabbit 对 draft 的处置不一致（CodeRabbit 跳 draft，pr-title 从 opened 就检）——不是错，行为已记录（Critic N2）。

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**：分支工作全部完成（feat + Critic 修复 + NOTE 修复 + 本对接文档），本地验收全绿（§5）。Phase A 结论 = 零 P0/P1，只有这 1 个 P2 微批；**P0 为空，没有「先 P0 再 P1/P2」的排序问题**——从这道门到「全部完成」是一条直线：用户「合并」→ merge → 复跑门禁 → 清理 → 收尾记录。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git diff 59d006a..feat/flutter-liquid-glass-gap-batch --stat` | 13 files +89/−15（§3 实测） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/flutter-liquid-glass-gap-batch main`（实测见 §7）→ `git merge --no-ff feat/flutter-liquid-glass-gap-batch` → 解 CHANGELOG 冲突（§7 指引）→ commit | merge commit 落地 |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate --prose`；`X100_FAST=1 node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs test/commit-lint.test.mjs`；`node bin/100x.mjs verify status`；`npm run test:fast`；`npx eslint .` | 全绿（预期同 §5 数字） |
| 5 | （按用户指令）推送 | 执行者 | `git push origin main` | push 成功 |
| 6 | 清理 | 执行者 | 先拆两个 Junction（`node_modules`、`site\node_modules`）→ `git worktree remove .worktrees/feat-flutter-liquid-glass-gap-batch` → `git branch -d feat/flutter-liquid-glass-gap-batch` | DONE |
| 7 | 收尾记录 | 执行者 | 状态文件 `FlutterLiquidGlass参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | DONE |
| 8 | **全部完成** | - | - | 步骤 3–7 完成；无未关闭 BLOCKER/MAJOR |

规则：P0 无项 → 无跳过问题；未获批准的事不做（版本 bump、发版）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理（唯一交叉面 = `CHANGELOG.md` 的 `[Unreleased]` 段，整合指引见 §7）。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-flutter-liquid-glass-gap-batch` 副本；根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
- 基线 / merge-base：`59d006a`（分支创建时 main HEAD `docs(audit): v0.2.4 发布记录`）；main 随后前进（`71b780f`、`99811bd` 等，均为并发会话的合并台账/收尾文档，不触本分支文件域）
- 参考对标：`whynotmake-it/flutter_liquid_glass` main @ `9292da98`（Phase A 状态文件 `FlutterLiquidGlass参考的结果计划指南.md`；Apache-2.0，仅参考设计——取其 `semantic_pull_request` job 形态，零代码复用，不引 `very_good_workflows@v1`（不钉 SHA 会踩本仓 `test/workflows.test.mjs:67` 的 PINNED 断言））
- 批次：B-P2-1（唯一）——Phase A 的 S×4 仅参考设计、N×15 不建议迁移
- 关联提交：`3edc4a8`、`2488412`、`ad79b0d`、本提交

## 2. 背景与验收范围

**用户拍板原文要点**（2027-01-03，AskUserQuestion）：B-P2-1 接入形态选「**ci.yml 加 job 进 ci-green**」（推荐项）——和现有 7 项门同一形态，分支保护唯一必需检查自动覆盖它，不新增 workflow 文件（`workflows.test.mjs` 的 `files()` 固定数组不动）；接受连带改动面（ci-green 的 needs/--expect、两个测试文件的硬编码、docs/contributing 中英「七项→八项」）与「Actions 被禁期间只能静态断言 + 本机实跑」的限制。用户另要求：在独立分支做完、本地验收、出本对接合并文档、等「合并」指令。

**为什么做**（Phase A §4.1 第 8 面）：参考仓库 `main.yaml:17-19` 有 `semantic_pull_request` job（PR 标题 conventional commits 门）+ PR 模板 checklist 第一条配套；100x 的 `scripts/commit-lint.mjs` 在 main（2027-01-02 Ladybird 批）但只挂本地 commit-msg 钩子——贡献者不装钩子就绕过，web PR 标题完全不过钩：`grep -rn 'pull_request.title\|conventional' .github/workflows/ test/ scripts/` 0 命中。squash/merge 时 PR 标题会成为 main 的 commit 主题。

**验收标准（六条，全覆盖于 §5 证据）**：
1. `ci.yml` 新 job `pr-title` 读 `github.event.pull_request.title`（经 env `PR_TITLE`）、跑 `node scripts/commit-lint.mjs --stdin`；
2. 非 pull_request 事件（push main）时 job 自己 print 原因并 `exit 0`，不 skipped（无 job 级 `if:`），且守卫（echo + exit 0）在 lint **之前**；
3. `ci-green` 的 `needs` 数组与 `--expect` 串纳入 `pr-title`（`test/workflows.test.mjs` 动态断言 + `test/trust-ci-scripts.test.mjs:54-55` 硬编码名单同步）；
4. 文档同步：CONTRIBUTING（中英）提交信息节 + PR 模板（中英）checklist + `docs/contributing`（中英）检查表行 / 七项→八项 / 复跑说明 + CHANGELOG [Unreleased]；全仓无残留「七项/seven」CI 计数（`docs/contributing:16` 的「七个主流程」是 context-budget 另一个七，正确未动）；
5. 测试：`test/workflows.test.mjs` 三条规则 + 顺序断言 + 无 job 级 if 断言 + 新测试 + planted 用例；`dependabot` 测试新增「四个 prefix ∈ TYPES」断言（Critic F1 的连带修正：根 npm prefix `lint`→`chore`）；
6. verify 台账 release-pin / release-dispatch（covers 含 `test/workflows.test.mjs`）run + sync 后 `verify status` exit 0。

**批次边界**：只做 PR 标题门。不碰 `scripts/commit-lint.mjs` 的规则本体（不把 `lint` 加进 TYPES——那会扩大全部 commit 的规则面；改 dependabot prefix 是最小面）。不动 release.yml / scorecard / fuzz / audit-status 等其它 workflow。不加 `edited` 到 `pull_request.types`（代价 = 每次改标题重跑整个矩阵）。

## 3. 改动总览

`git diff 59d006a..ad79b0d --shortstat` → **13 files changed, 89 insertions(+), 15 deletions(-)**（不含本对接文档的 commit）：

| 文件 | 增/删 | 改了什么 |
|---|---|---|
| `.github/workflows/ci.yml` | +25/−2 | 新 `pr-title` job（skill-lint 之后）：checkout pin `@3d3c42e`/setup-node pin `@8fccf15`（沿用既有 40-hex 钉子）→ run 块：`if [ "$EVENT_NAME" != "pull_request" ]; then echo "not a pull request; there is no title to check"; exit 0; fi` + `printf '%s\n' "$PR_TITLE" \| node scripts/commit-lint.mjs --stdin`；env `EVENT_NAME: ${{ github.event_name }}` / `PR_TITLE: ${{ github.event.pull_request.title }}`；注释写明为什么不能 skipped。`ci-green` needs 与 `--expect` 各加 `pr-title`（排序为 test,lint,skill-lint,pr-title,actionlint,zizmor,scorecard,coderabbit） |
| `test/workflows.test.mjs` | +24/−2 | ① `problemsOf('ci.yml')` 新增 pr-title 规则块（4 条）：`PR_TITLE: ${{ github.event.pull_request.title }}` 存在、`node scripts/commit-lint.mjs --stdin` 存在、守卫跨行序列 `if [ "$EVENT_NAME" != "pull_request" ]; then\n echo …\n exit 0\n fi`（含 `EVENT_NAME: ${{ github.event_name }}`）、`indexOf('exit 0') < indexOf('commit-lint.mjs')`（守卫在 lint 之前）；② 新 test `the pr-title job lints the pull request title with commit-lint, and a push to main ends green instead of a skip`（正向 + 4 个 planted：删 PR_TITLE env → 红、把 commit-lint 换 true → 红、换 `if false` → 红、删 `exit 0` 行 → 红 + 无 job 级 `if:` 断言）；③ planted ci-green 字面量两处按 8-job 名单更新（:341-342 → 现 :347-348）；④ `import { TYPES } from '../scripts/commit-lint.mjs'`，dependabot 测试加断言：四个 `prefix: "…"` 逐个 ∈ TYPES |
| `test/trust-ci-scripts.test.mjs` | +2/−2 | `ci-green waits for exactly the jobs that ci.yml has` 的 `jobs.sort()` 数组加 `pr-title`；`--expect` 拼串数组按 ci.yml 字面顺序加 `pr-title` |
| `.github/dependabot.yml` | +2/−1 | 根 npm 的 `commit-message.prefix` `"lint"`→`"chore"`（+ 两行注释说明：lint 不是 commit-lint 类型，pr-title 门会每周判红该 PR） |
| `.github/pull_request_template.md` / `.en.md` | +1/+1 | checklist 第一行加「我的 PR 标题遵循提交信息规范（英文类型前缀 + 一句话主题，见 CONTRIBUTING.md「提交信息」）：合并后它就是 main 上的提交主题」（en 镜像） |
| `CONTRIBUTING.md` / `.en.md` | +2/+2 | 「提交信息」节各加一句：PR 标题按同一套规则检查——CI 的 `pr-title` 作业对标题跑 `commit-lint --stdin`；squash 后标题就是 main 的提交主题，钩子看不到网页上写的标题 |
| `docs/contributing.md` / `.en.md` | +5/−3 各 | ① `ci-green` 等待列表加 `pr-title`（8 项）；② 检查表加 `pr-title` 行（证明/不证明）；③「七项」→「八项」×2（fuzz 段与 ci-green 段）；④「当某个检查变红时」列表加 `pr-title` 条：本地复跑命令 + 「改标题不触发新 run（edited 不在 types 里），重跑复用旧载荷，推 commit 或 reopen 才重新检查」 |
| `CHANGELOG.md` | +5 | `[Unreleased]` 下 `### 新增` 两条：pr-title job 条目（含 dependabot/edited 沿革）+ dependabot prefix 条目 |
| `verify/ledger.tsv` / `verify/history.tsv` | +2/−2 / +8 | release-pin 与 release-dispatch 两行 covers 含 `test/workflows.test.mjs` → 3 轮 `verify run` + `verify sync --note`（feat 后、Critic fix 后、NOTE fix 后各一轮）后的新 covers hash 与 history 记录 |

没有删除文件；没有新增源码文件（无新 scripts/lib——`pr-title` 的 bash 逻辑内联在 workflow 里，`commit-lint.mjs --stdin` 直接复用）；没有新增依赖。

## 4. 行为变更面

- **CI（唯一用户可见变化）**：pull request 上多一个 `pr-title` job（ubuntu-latest，timeout 5，contents:read，无 write 权限——`test/workflows.test.mjs` 的 write-access holders 断言不受影响）。
  - PR 标题合规（`<type>: <主题>`，type ∈ feat/fix/docs/refactor/test/chore/perf/ci/merge/verify，可带小写 scope，不以句号结尾）→ 绿；
  - 不合规 → 红，输出 `commit-lint: the subject must be "<type>: <subject>" … got "<标题>"`（commit-lint 原文案）；
  - `Merge …` / `Revert "…"` / `fixup!` 等前缀 → 豁免通过（commit-lint EXEMPT 原样）；
  - push 到 main → job 跑但先走守卫：打印 `not a pull request; there is no title to check` 并 exit 0；
  - `ci-green` 的 needs 变 8 项——任何一项非 success 即红（含 pr-title）。
- **dependabot**：根 npm（eslint）升级 PR 的标题/首行 commit 前缀从 `lint:` 变 `chore:`（`.github/dependabot.yml`）。已有历史 commit 不受影响（`f7310c6 lint: bump eslint …` 留在历史里；commit-lint 不追既往）。
- **文档**：CONTRIBUTING / docs/contributing / PR 模板 中英同步（见 §3）；`docs/contributing` 的 CI 检查从 7 项改述为 8 项。
- **CLI / 技能 / 配置键 / 命令面 / 数据格式 / 技能戳**：**零变化**（无新命令、无新旗标、无新环境变量、无新配置键；`package.json` / `skills/` / `lib/` / `plugins/` 均未动；无 `--check` 生成物受影响）。
- **兼容性**：不需要迁移。唯一行为收紧 = 未来不合规的 PR 标题会在 CI 红一次（这是本批的目的；贡献者可改标题后推 commit / reopen 重触发，或本地 `printf '%s\n' "<标题>" | node scripts/commit-lint.mjs --stdin` 预检）。

## 5. 验收证据（全部实跑）

| 验证 | 命令 | 结果 |
|---|---|---|
| 定向三套件（含新增 pr-title 测试） | `X100_FAST=1 node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs test/commit-lint.test.mjs` | **36 tests / 36 pass / 0 fail**（基线 35 + 新 1）；feat 后、Critic fix 后、NOTE fix 后各跑一次，均 36/36 |
| ci.yml 步骤对账 | `X100_FAST=1 node --test test/check.test.mjs` | 11 pass（新 job 的 run 行不进 check.mjs 的三作业对账，无影响） |
| 其余引用 ci.yml 的邻域 | `X100_FAST=1 node --test test/trust-local.test.mjs test/trust-coderabbit.test.mjs test/agentic-benchmark.test.mjs` | 40 pass |
| eslint | `npx eslint test/workflows.test.mjs test/trust-ci-scripts.test.mjs`（另 Critic 给 `npx eslint . --ignore-pattern '.worktrees/**'` → exit 0） | 0 错误 |
| validate | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（曾抓出 docs/contributing 两处 long-dash「——」，已改句号；重跑 ok） |
| verify 台账 | `node bin/100x.mjs verify run release-pin` + `verify run release-dispatch` + `verify sync … --note` ×3 轮（feat、Critic fix、NOTE fix）→ `node bin/100x.mjs verify status` | exit 0（当时无 stale 行） |
| commit-lint 正反实跑（模拟 job 的 stdin 管道） | `printf '%s\n' "<标题>" \| node scripts/commit-lint.mjs --stdin` | 合规 4 例 exit 0：`fix: 修 PR 标题门` / `docs(memory): 补台账` / `feat(cli): add title gate` / `Revert "feat: x"`；违规 3 例 exit 1 带因：`Update README`（no type）、`fix: 中文主题。`（ends with a period）、`Feature: x`（no type）；空输入 exit 1 |
| workflow run 块三场景模拟 | `EVENT_NAME=push PR_TITLE="" bash -c '<run 块原文>'` → 打印 `not a pull request; there is no title to check`、exit 0；`EVENT_NAME=pull_request PR_TITLE="fix: 修 PR 标题门"` → exit 0；`PR_TITLE="Update README"` → exit 1 + commit-lint 报错行 | 全部符合预期 |
| 全量 fast（feat 树 `3edc4a8`） | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | **1349 tests / 1294 pass / 0 fail / 55 skipped，EXIT 0**，657.9 s（首跑 600 s 时限被砍，重跑 1 h 时限完成） |
| 全量 fast（fix 树 `2488412`/`ad79b0d`） | 同上（后台，1 h 时限） | **1349 tests / 1294 pass / 0 fail / 55 skipped，EXIT 0**，535.1 s（与 feat 树同数——0 回归） |
| Critic 独立审查（只读子代理） | 轮 1（commit 3edc4a8）→ Request Changes：1 MAJOR（F1 dependabot `lint:` prefix 不在 TYPES，新门会每周判红根 npm 升级 PR）+ 2 MINOR（F2 复跑说明踩 edited 缺口；F3 守卫 exit 0 未钉）+ 6 NOTE（注入面干净、空/`#` 标题 fail-closed、draft 无豁免等）→ 修复 `2488412` → 轮 2 **Approve**（F1/F2/F3 全 FIXED；残差 NOTE：顺序未钉 → `ad79b0d` 一行断言关闭，正反验证：当前 false（不报）/ 守卫挪到 lint 后 true（报红）） | **Approve** |
| 植入验证（Critic 与主控各做一遍，内存 replace 只读） | 删 dependabot 断言里的 `chore` 回 `lint` → 断言红；删 `exit 0` 行 → pr-title 规则红；`if false` / 删 `EVENT_NAME` env / 删 PR_TITLE env → 各对应规则红；守卫挪到 lint 后 → 顺序规则红 | 全部按预期 |

未跑 / 被阻塞：**真实 GitHub Actions run**（Actions 被禁；job 的第一次真跑要等恢复后首个 PR，见 §10）；`npm test` 全量（含 browser 测试，需要 Playwright 的机器——收尾用 `npm run test:fast` 口径，与 CI 一致）。

## 6. 合并步骤

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git rev-parse --short main                              # 应以实际为准；§7 预演时点 = 99811bd
git status --short | grep -v '^??' | head               # 确认主区无未提交源码改动
git merge-tree --write-tree --name-only feat/flutter-liquid-glass-gap-batch main   # 重演 §7：预期唯一 CHANGELOG.md 冲突
git merge --no-ff feat/flutter-liquid-glass-gap-batch
# 解 CHANGELOG.md 冲突：以 main 为底，把分支 [Unreleased] 的 ### 新增 两条插到 main 的 ### 变更 之前（§7 指引）
git add CHANGELOG.md && git commit                     # merge commit（消息形如 "merge: 合入 feat/flutter-liquid-glass-gap-batch（PR 标题门）"）
node bin/100x.mjs validate --prose                     # 期望 ok
X100_FAST=1 node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs test/commit-lint.test.mjs   # 期望 36/36
node bin/100x.mjs verify status                        # 期望 exit 0（合并未改 covers 文件内容）
npm run test:fast                                      # 期望 ~1349/1294/0/55（并发低于默认以免 OOM）
npx eslint .                                           # 期望 0
# （按用户指令）git push origin main
```

清理（合并 + push 之后）：先拆 worktree 的两个 Junction（`node_modules`、`site\node_modules`）→ `git worktree remove .worktrees/feat-flutter-liquid-glass-gap-batch` → `git branch -d feat/flutter-liquid-glass-gap-batch`。

**合并记录（2027-01-03 执行）**：

- 预演复跑（main @ `ffb031b`，较 §7 的 `94ae79c` 又前进 1 笔——glisse 合并台账）：`git merge-tree --write-tree --name-only feat/flutter-liquid-glass-gap-batch main` → **exit 1，唯一冲突 `CHANGELOG.md`**（与 §7 预判一致）。
- 冲突解决：`git merge --no-ff feat/flutter-liquid-glass-gap-batch` → 以 main 为底，按 §7 指引把分支两条 bullet（`ci.yml` pr-title job、dependabot prefix `chore`）追加到 main 已有 `### 新增` 节尾（`skills/*/agents/openai.yaml` 那条之后、`### 变更` 之前）→ merge commit **`dbdd283`**（父 `ffb031b` + `7eeb77d`；14 文件 +342/−15，含本文档）；`[Unreleased]` 节序 新增（3 条）→ 变更 → 修复。
- 守卫修正：本文档 4 处真实用户目录 → `C:\Users\<name>` / `C:/Users/<name>/` 占位（`no-personal-paths` 9/9 通过）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：`validate` + `validate --prose` ok；定向 36 测（workflows / trust-ci-scripts / commit-lint）36/36；eslint（--ignore-pattern `.worktrees/**`）0；守卫 9/9；test:fast **1352 / 1297 pass / 0 fail / 55 skip**（184.5 s）。
- 推送：`git push origin main`（合并 + 台账两笔）。
- 站点：`docs/contributing(.en).md` 属站点源 → gh-pages `6d6e83c`→`<new>`；`verify-online` 59/59。
- 清理：worktree `.worktrees/feat-flutter-liquid-glass-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 66/234 完好）；分支已删（was `7eeb77d`）。
- 未发版（CHANGELOG 条目在 `[Unreleased]`）。

## 7. 冲突预判（merge-tree 实测）

**复演记录（main 每前进一次重跑一次 merge-tree）**：
- main @ `71b780f` → 唯一冲突 CHANGELOG.md（树 `f0673bf4…`）
- main @ `99811bd` → 唯一冲突 CHANGELOG.md（树 `27098817…`）
- main @ `94ae79c`（`merge: 合入 feat/glisse-gap-batch（补齐 agents/openai.yaml 到 15/15 + 覆盖率守卫）`，**末次预演时点**）→ 唯一冲突 CHANGELOG.md（树 `086d21f1…`）

```text
$ git merge-tree --write-tree --name-only feat/flutter-liquid-glass-gap-batch main   # main @ 94ae79c
086d21f1ec11dbc39c221ced07407d946ed2966b
CHANGELOG.md
CONFLICT (content): Merge conflict in CHANGELOG.md
exit=1
```

**唯一冲突文件 = `CHANGELOG.md`**（追加型冲突，两边都在 `## [Unreleased]` 下加条目）：
- main 侧 `[Unreleased]` 现有三节：`### 新增`（1 条：glisse-gap-batch 的 `skills/*/agents/openai.yaml` 补齐 15/15）、`### 变更`（optimization-log 第 7 轮）、`### 修复`（lib-mentions 守卫扩前缀）；
- 分支侧 `[Unreleased]` 只有 `### 新增` 两条（pr-title job + dependabot prefix）。

**整合指引（以 main 为底、重放分支）**：取 main 的 `CHANGELOG.md`，把分支 `### 新增` 的两条 bullet **追加到 main 已有的 `### 新增` 节尾部**（`skills/*/agents/openai.yaml` 那条之后、`### 变更` 之前）——main 现在已有 `### 新增` 节，不要再开第二个。结果形如：

```markdown
### 新增

- `skills/*/agents/openai.yaml` 补齐 15/15：…（main 原文）
- `ci.yml` 新增 `pr-title` job 并接入 `ci-green`（第 8 项）：…（分支原文）
- `.github/dependabot.yml` 根 npm 的 `commit-message.prefix` 由 `lint` 改为 `chore`：…（分支原文）
```

（若合并时 main 的 `### 新增` 又有新条目，同样追加到节尾，行序无约定。）

其余 12 文件与 main 无交叉（各自文件域：ci.yml/dependabot/PR 模板/CONTRIBUTING/docs/contributing/两个测试文件/verify 台账——main 侧 59d006a 之后没有改过这些文件；merge-tree 也证无冲突）。`verify/ledger.tsv` 与 `verify/history.tsv` 在 main 上可能有并发追加行——merge-tree 显示无冲突（不是追加到同一行）。**若 main 在预演后继续前进：合并前重跑上述 merge-tree，若新增冲突文件按同名处理（预期仍只在 CHANGELOG）。**

## 8. 回滚

- 合并前：`git branch -D feat/flutter-liquid-glass-gap-batch` + `git worktree remove …`（无任何共享状态改动）。
- 合并后：`git revert -m 1 <merge commit>`（单 merge 回滚）或删除分支名再走 merge 的可逆路径；分支本身三个 commit 独立可 revert（`ad79b0d` → `2488412` → `3edc4a8` 顺序回滚）。verify 台账的 2 行 hash 随文件 revert 一并回滚（revert 会恢复旧 hash；若中途再被别的批次 sync，则重跑 `verify run/sync`）。
- 无数据迁移、无不可逆操作。

## 9. 上线注意

- **版本号**：不 bump（0.2.4 已发；本批只入 CHANGELOG [Unreleased]，等下次发版顺带带上）。
- **文档站**：`docs/contributing{,.en}.md` 变了，`site/` 构建时 `sync-content` 会带上；合并后如需线上同步，按常规 gh-pages / pages.yml 流程（不属本分支范围）。
- **Actions 现状**：被禁（known-issues）。合入后 `ci.yml` 的新 job 不会立即有 run；**恢复后首个 pull request 验证 pr-title 红/绿各一次**，并记 `.agent/memory/known-issues.md`。
- **发布/推送**：已合并并推送（2027-01-03，merge `dbdd283`）。发布仍需显式批准（本分支不碰 release.yml 与版本）。
- **dependabot**：下一个根 npm PR 的标题/commit 前缀为 `chore:`（此前历史 `lint:` 仍合规地留在旧历史——commit-lint 不追既往）。

## 10. 已知限制

- **edited 不触发新 run**：`pull_request.types` 无 `edited`，改 PR 标题不会自动重检；GitHub Re-run 重放旧事件载荷（UNVERIFIED——本环境无法真网观测，但为 GitHub 既有行为）；恢复路径 = 推 commit（synchronize）/ reopen / draft↔ready。docs/contributing 中英已写。若将来想自动重检要加 `edited`，代价 = 每次改标题重跑整个 8-job 矩阵（判断：不做）。
- **Actions 被禁**：job 的真跑证据为零；一切验证为静态断言 + 本地模拟（§5）。恢复后需补一次实网确认。
- **dependabot PR 标题**（F1，已修）：四个 prefix 现在都在 TYPES 内并有测试钉住；但 GitHub 端 dependabot 的实际标题生成格式（`chore: Bump eslint from x to y`）未实网观测（UNVERIFIED——基于 `.github/dependabot.yml` prefix 语义与历史 commit `f7310c6 lint: bump eslint …` 的推断链）。
- **`fixup!`/`squash!`/`amend!` 前缀的 PR 标题也会豁免通过**——沿用 commit-lint EXEMPT 的固有口子，与 commit 同规则，可接受。
- **draft PR 从 opened 起就检查**（与 CodeRabbit 跳 draft 的取向不同，不是缺陷）。
- **`pr-title` 的 bash 逻辑内联在 workflow**（不引新脚本）：少了单独的 node 单测，由 workflows.test.mjs 的正则 + planted 钉住；改 workflow 时若重构 run 块，测试会红提示同步（预期耦合）。
- **Critic 残差 NOTE**：顺序断言是 `indexOf` 比较，只钉「exit 0 出现在 commit-lint 字符串之前」，不能识别更诡异的换序写法——静态断言级别的合理上限（`ad79b0d` 已关原始 NOTE）。

## 11. 复现命令速查（审计用）

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-flutter-liquid-glass-gap-batch"

# 1) 定向三套件（36 pass）
X100_FAST=1 node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs test/commit-lint.test.mjs

# 2) 邻域
X100_FAST=1 node --test test/check.test.mjs test/trust-local.test.mjs test/trust-coderabbit.test.mjs test/agentic-benchmark.test.mjs

# 3) 校验 / lint / 台账
node bin/100x.mjs validate --prose            # validate ok. prose lint ok
npx eslint test/workflows.test.mjs test/trust-ci-scripts.test.mjs
node bin/100x.mjs verify status               # exit 0

# 4) commit-lint 正反（模拟 job 管道）
printf 'fix: 修 PR 标题门\n' | node scripts/commit-lint.mjs --stdin; echo $?        # 0
printf 'Update README\n'    | node scripts/commit-lint.mjs --stdin; echo $?        # 1 + 原因

# 5) 冲突预演
git merge-tree --write-tree --name-only feat/flutter-liquid-glass-gap-batch main   # 期望唯一 CHANGELOG.md

# 6) 全量快车道（~11–20 分钟；并发 2 防 OOM）
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
# 终态实测：3edc4a8 树 1349 tests / 1294 pass / 0 fail / 55 skipped / EXIT 0 / 657.9 s
#           fix 树（2488412→ad79b0d） 1349 / 1294 / 0 / 55 / EXIT 0 / 535.1 s
```

## Critic 记录

- **轮 1**（对 `3edc4a8`，只读子代理，30 次工具调用 ~8.6 分钟）：**Request Changes** ——
  - F1 **MAJOR**：`.github/dependabot.yml:26` 根 npm `prefix: "lint"` 不在 `TYPES`（`scripts/commit-lint.mjs:21`）→ dependabot 的 eslint 升级 PR 标题 `lint: bump eslint from …` 会被新门每周判红（历史实证 `f7310c6 lint: bump eslint from 10.16.0 to 10.17.0` 已合入 main）；修法三选一（改 prefix / 加 TYPES / 作者豁免）。
  - F2 **MINOR**：`docs/contributing` 两语「改 PR 标题后重新运行该任务即可」不成立——`edited` 不在 types，Re-run 复用旧事件载荷（UNVERIFIED 标注）；措辞需改为推 commit / reopen。
  - F3 **MINOR**：守卫只钉了 `if […]` 与 `EVENT_NAME`，删掉 `exit 0` 测试仍绿（实测内存 replace）→ push main 会落到 lint 空标题 exit 1。
  - N1 注入面干净（env 传递 + 引号 printf，实测 `$HOME`/引号标题 rc=0）；N2 空/`#` 标题 fail-closed、Revert/Merge 豁免；N4 台账 commit 列记法一致；N6 全仓无「七项/seven」残留（`docs/contributing:16` 的「七个主流程」是另一回事，未动）等。
- **修复**（`2488412`，7 文件 +18/−7）：`prefix: "lint"`→`"chore"` + 注释；`import { TYPES }` + dependabot 测试加「四 prefix ∈ TYPES」断言；docs 两语复跑说明重写（edited 限制 + 恢复路径）；守卫正则跨行化（`then\n echo…\n exit 0\n fi`）+ planted 删 exit 0 用例；CHANGELOG 两条同步。
- **轮 2 复验**（同 Critic，~4.1 分钟）：**Approve** —— F1/F2/F3 全 FIXED（内存变异复核：prefix 回退 `lint` → 断言红；删 exit 0 → 规则红；当前通过）；修复未引入新问题（TYPES import 无副作用、台账 hash 一致、CHANGELOG 与实现一致）；残差 NOTE：顺序未钉（守卫挪到 lint 后正则仍过）→ 主控 `ad79b0d` 加 `indexOf` 顺序断言关闭（正反验证通过）。
- **剩余**：无 BLOCKER / MAJOR / MINOR；NOTE 级限制见 §10。

