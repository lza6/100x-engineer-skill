# feat/bombadil-gap-batch 对接合并文档

> 分支：`feat/bombadil-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-bombadil-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction）
> 基线：`main` @ `6667a50`（`merge: 合入 feat/hatchet-gap-batch（100x mcp install + 文档站 llms.txt 与逐页 markdown）`）= 分支创建时的 main HEAD；main 随后前进 1 笔 `c16f082`（`fix(cli): 静态表 defs.mjs 的 mcp summary 跟上 mcp install 新文案`，只改 `lib/commands/defs.mjs` 第 36 行），已在 `553141a` 并入分支（merge-base 现为 `c16f082`）。main 其后又前进 2 笔文档 commit（`f05a9b4` 标 hatch 对接文档已合并、`6b6789a` 记台账），现为 `6b6789a`——merge-tree 复演仍无冲突（§7）
> 分支提交：`65eaa77`（test(cli)：claims 测试 + CHANGELOG 条）→ `553141a`（Merge main into branch：并入 main@`c16f082`）→ `80a9ea4`（fix(docs)：关 Critic NOTE 3 的 CHANGELOG 措辞）→ `18ef528`（docs：本对接合并文档）→ `1090a9f`（docs：冲突预演更新至 main `6b6789a`）→ 本提交（docs：提交清单补全）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `273d62d`，父 `ce36467` + `8ae3c35`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/bombadil-gap-batch` 分支（`antithesishq/bombadil` 对标 Phase A 产出的唯一 P2 微批 B-P2-1）的交接与合并说明书。分支只做一件事：给 100x 的 CLI 文档命令表加一条 claims 测试（`test/cli-docs-claims.test.mjs`），把 `docs/cli.md` 与 `docs/cli.en.md` 的命令表钉到 `lib/commands/defs.mjs` 的 COMMANDS（31 个命令）上。

**照它做完（合并 + 复跑门禁）能得到什么：** 命令增删或改名时，中英任一 CLI 文档表格漏改都会立刻让测试失败——断言消息点名文档，`deepEqual` diff 列出缺/多的命令。此前这条缝没有守卫：31 行表格只有 `mcp` 一行被 `test/mcp.test.mjs:213` 顺带断言，其余 30 行靠人工 review。

### 前后对比

| 维度 | 合并前（main @ `c16f082`） | 合并后（本分支） |
|---|---|---|
| `docs/cli.md` / `docs/cli.en.md` 命令表守卫 | 无 claims 测试；仅 `test/mcp.test.mjs:213` 断言 `mcp` 一行；`test/help.test.mjs` 钉的是 CLI 内 `helpGroups ↔ commands`（不钉文档）；`lib/harness-docs.mjs` COUNTS 5 条不含命令表 | `test/cli-docs-claims.test.mjs`：两份表首列 == COMMANDS 集合（31），行序无关 |
| 命令增删/改名的漂移 | 静默（zh 或 en 漏改无人发现；合并删/加命令时靠人工重算表） | 测试红：断言消息点名文档，diff 列出缺/多的命令 |
| 产品代码 / CLI / 技能 / 配置 / 依赖 | — | 不变：零产品改动、零新依赖、无命令/旗标/环境变量/配置键变化 |
| 测试文件数 / 用例 | 101 个 `*.test.mjs` | 102 个（+1 文件，+1 用例） |

### 优点

- 钉「文档表 ↔ 代码真源」两端：真源是 `lib/commands/defs.mjs` 的 COMMANDS（`100x help` 与 startup 预算测试共用的静态表），不新造第二份名单。
- 两种语言都查：最可能的漂移形态（只改 zh 漏 en，或反之）直接命中；两族一致由「各自等于 COMMANDS」传递保证。
- 行序无关：文档表的顺序属于排版，不误报（当前 zh 表按字母序、COMMANDS 按 help 分组序，实测通过）。
- 失败可诊断：断言消息带文档名；`deepEqual` 的 diff 直接显示 `+'fakename'` / `-'mcp'`。
- 零依赖、毫秒级（实测 ~3–9 ms/次）、只读 3 个文件，不 spawn CLI；与既有 claims 家族（`readme-spec`、COUNTS、`lib-mentions`）同风格。
- 与 `scripts/test-select.mjs` 兼容：改 `docs/cli.md(.en.md)` 时按源码路径字符串规则自动选中本测试（Critic 核实）。

### 缺点

- 只钉命令名，不钉每行描述文字是否与真实行为一致（描述句写错测试不会红，仍靠 review）。
- 行格式耦合：测试认识的是「首列 `` `name` `` 的表格行」；若将来改表格排版（去掉首列反引号或改列），测试会红，需同步改正则（预期内的耦合）。
- 正则 `/^\| `([a-z-]+)` \|/gm` 的字符类不含数字/大写：将来若出现含数字的命令名，文档行不会被捕获，失败会表现为「missing」而非「格式不识别」（Critic NOTE 2，判不改）。
- 同一文档将来若在同构「首列为反引号 token」的表格里列旗标（如 `` | `--fill` | ``），会被误匹配而报红——大声失败不是静默放过（Critic NOTE 1，判不改）。
- 退出码表与文件位置段不在本测试范围（Critic NOTE 6，正确克制：退出码表「出现在」列含 `verify status`、`verify mutate --min` 等非顶层命令，纳入同一集合断言会误报）。

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**：分支工作全部完成（B-P2-1 = claims 测试 + CHANGELOG 条 + Critic NOTE 修复 + 本对接文档），本地验收全绿（§5：定向 1/1、植入红→绿、邻域 36 项、eslint 0、validate --prose ok、test:fast **1253 tests / 1200 pass / 0 fail / 53 skip，exit 0**、Critic **Approve**）。**已合并**（2027-01-02，merge `273d62d`，父 `ce36467` + `8ae3c35`；verify 0 stale；test:fast 1329/1274/0；gh-pages 不重建；worktree 与分支已清理）。Phase A 结论 = 零 P0/P1，只有这 1 个 P2 微批；**P0 为空，没有「先 P0 再 P1/P2」的排序问题**——从这道门到「全部完成」是一条直线：用户「合并」→ merge → 复跑门禁 → 清理 → 收尾记录。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C <主仓> diff c16f082..feat/bombadil-gap-batch --stat` | 3 files +249（§3 实测，截至 c058f6c） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达（2027-01-02） |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/bombadil-gap-batch main`（实测见 §7）→ `git merge --no-ff feat/bombadil-gap-batch` → commit | merge `273d62d`（1 冲突 CHANGELOG 已解） |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate --prose`；`node --test test/cli-docs-claims.test.mjs test/help.test.mjs test/mcp.test.mjs`；`npm run test:fast`；`npx eslint .` | DONE（37 测；validate + --prose ok；eslint 0；test:fast 1329/1274/0） |
| 5 | （按用户指令）推送 | 执行者 | `git push origin main` | push 成功（`ce36467..273d62d`） |
| 6 | 清理 | 执行者 | 先拆两个 Junction（`node_modules`、`site\node_modules`）→ `git worktree remove .worktrees/feat-bombadil-gap-batch` → `git branch -d feat/bombadil-gap-batch` | DONE（junction 先拆；was `8ae3c35`） |
| 7 | 收尾记录 | 执行者 | 状态文件 `Bombadil参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | DONE |
| 8 | **全部完成** | - | - | 步骤 3–7 完成；无未关闭 BLOCKER/MAJOR（2027-01-02 已达成） |

规则：P0 无项 → 无跳过问题；未获批准的事不做（版本 bump、发版）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理（唯一潜在交叉面 = `CHANGELOG.md` 顶部 `### 新增` 第一条，整合指引见 §7）。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-bombadil-gap-batch` 副本；根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
- 基线 / merge-base：`6667a50`（分支创建时 main HEAD）；main 随后前进 `c16f082`（`fix(cli): 静态表 defs.mjs 的 mcp summary 跟上 mcp install 新文案`，`lib/commands/defs.mjs` 1 行）→ 已在 `553141a` 并入分支，merge-base 现为 `c16f082` = 当前 main HEAD
- 参考对标：`antithesishq/bombadil` @ `7e3056c3`（Phase A 状态文件 `Bombadil参考的结果计划指南.md`；MIT，仅参考设计，零代码复用）
- 批次：B-P2-1（唯一）——Phase A 的 S×5 仅参考设计、N×15 不建议迁移
- 关联提交：`65eaa77`、`553141a`、`80a9ea4`、`18ef528`、`1090a9f`、本提交

## 2. 背景与验收范围

Phase A（2027-01-02，`Bombadil参考的结果计划指南.md`）结论：零 P0/P1；1 个 P2 微批 B-P2-1；唯一 DIRECT 缺口 G1 = `docs/cli.md` 与 `docs/cli.en.md` 的命令表现无漂移（31=31 MATCH×2）但无 claims 测试（仅 `test/mcp.test.mjs:213` 断言 mcp 一行；COUNTS 5 条不含命令表；`test/help.test.mjs` 只钉 helpGroups）。参考依据：bombadil 的 `lib/cli-reference/src/main.rs` 用 clap 命令树**生成** CLI 参考（参考与定义同源，无法漂移）；100x 走手写 + claims 风格，等价落地 = 测试钉住。

用户 2027-01-02 指示（要点）：在其他会话还有任务、共享工作树的前提下，**开新分支**实施 B-P2-1；完成后在 `分支对接合并/` 下写 `<分支名>对接合并文档.md`（越详细越好，可分批写）；等用户指令再合并进主分支；文档要有「一两句话 + 优缺点 + 前后对比 + 清晰的下一步怎么做与从 P0 到全部完成」。

验收清单：

| # | 验收 | 状态 |
|---|---|---|
| A1 | 新增 `test/cli-docs-claims.test.mjs`：两份 cli 文档命令表首列 == COMMANDS（31），行序无关 | 完成（1/1 pass） |
| A2 | 植入：漏行 / 多命令均红且能读出文档与缺/多命令；还原后绿 | 完成（§5 两个植入实测） |
| A3 | 邻域不回归：help / readme-spec / mcp / startup-modules | 完成（11 + 19 + 6 实测；并入 main 后 startup-modules + 新测试 7/7） |
| A4 | eslint 新文件 exit 0；`validate --prose` ok | 完成 |
| A5 | 全量 `npm run test:fast` exit 0 | 完成（run 2：1253 / 1200 / 0 fail / 53 skip） |
| A6 | 独立 Critic（只读子代理）审 diff | **Approve**；6 条 NOTE，NOTE 3 已关（`80a9ea4`），其余判不改（§10） |
| A7 | 零产品代码 / 零文档 / 零依赖改动（除 CHANGELOG 一条与本文档） | 遵守（`git diff --shortstat main..80a9ea4` = 2 files +21） |
| A8 | 不 push、不合 main、不碰其它会话未提交改动 | 遵守（提交只在分支 worktree） |
| A9 | 对接合并文档 + merge-tree 预演实测 | 本文件 + §7 |

## 3. 改动总览

`git diff --shortstat c16f082..80a9ea4`（对 main 的净改动，不含本对接文档）：**2 files changed, 21 insertions(+)**；含本对接文档的净改动：`git diff --shortstat c16f082..c058f6c` = **3 files changed, 249 insertions(+)**（test +20、CHANGELOG +1、本对接文档 +228）。

| 文件 | 类别 | 说明 |
|---|---|---|
| `test/cli-docs-claims.test.mjs` | 新（20 行） | claims 测试：读 `docs/cli.md`、`docs/cli.en.md`，取 `^\| \`([a-z-]+)\` \|` 首列名集，与 `lib/commands/defs.mjs` 的 COMMANDS 名集排序后 `assert.deepEqual`（两份都判） |
| `CHANGELOG.md` | 改（+1） | `[Unreleased]` → `### 新增` 顶部一条（`65eaa77` 初稿，`80a9ea4` 按 Critic NOTE 3 修措辞） |
| `分支对接合并/feat-bombadil-gap-batch对接合并文档.md` | 新 | 本文件（随分支提交） |

分支提交顺序：`65eaa77`（test(cli)）→ `553141a`（Merge main into branch，并入 main@`c16f082`）→ `80a9ea4`（fix(docs)，Critic NOTE 3）→ `18ef528`（docs，本文件）→ `1090a9f`（docs，冲突预演更新）→ 本提交（docs，提交清单补全）。

### 3.1 为什么并入了 main（`553141a`）

首个 test:fast 全量（分支 @ `65eaa77`，基线 `6667a50`）出现 **1 个与本批无关的既有失败**：`test/startup-modules.test.mjs:83`「the static definitions match the modules」——`mcp: the summary in defs.mjs drifted from the module's own summary`。根因：hatchet 分支改了 `lib/commands/mcp.mjs` 的 summary（加 install），而 startup-budget 合入的 `defs.mjs` 还是旧文案；main 已在 `c16f082` 修掉（换 defs 第 36 行），但该修复在分支基线 `6667a50` 之后。处置：把 main 并入分支（`553141a`，1 文件 +1/−1），复跑 `startup-modules + cli-docs-claims` 7/7 与全量 test:fast（§5 run 2 = 0 fail）。

## 4. 行为变更面

- **CLI**：不变（命令、旗标、环境变量、默认值、退出码均无变化）。
- **技能/文档**：`docs/cli.md`、`docs/cli.en.md` 内容不变（只是从此有测试钉住）；`CHANGELOG.md` `[Unreleased]` 多一条。
- **测试**：新增 1 个测试文件 1 个用例；`npm test` / `npm run test:fast` 用 `test/*.test.mjs` 通配自动收进；`npm run test:changed` 改 `docs/cli.md(.en.md)` 时按路径命中本测试（`scripts/test-select.mjs`，Critic 核实）。
- **配置/依赖**：无新配置键；零新增依赖。
- **兼容性/迁移**：无。

## 5. 验收证据（全部实跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 新测试 | `node --test test/cli-docs-claims.test.mjs`（worktree） | **1 pass / 0 fail**（~3–9 ms）；并入 main 后复跑仍 1 pass |
| 植入 A：删文档行 | `sed -i '/^\| `mcp` \|/d' docs/cli.en.md` → 跑测试 → `git checkout -- docs/cli.en.md` | 红：`AssertionError: docs/cli.en.md lists a different set of commands than lib/commands/defs.mjs…`，diff `- 'mcp'`；还原后 1 pass / 0 fail |
| 植入 B：加假命令 | defs 的 COMMANDS 插 `['zzz-fake', …, () => import('./init.mjs')]` → 跑测试 → `git checkout -- lib/commands/defs.mjs` | 红：`docs/cli.md lists a different set…`，diff `+ 'zzz-fake'`；还原后 1 pass / 0 fail |
| 邻域：help + readme-spec | `node --test test/help.test.mjs test/readme-spec.test.mjs` | 11 tests / 11 pass / 0 fail |
| 邻域：mcp | `node --test test/mcp.test.mjs` | 19 tests / 19 pass / 0 fail |
| 邻域：startup-modules（并入 main 后） | `node --test test/startup-modules.test.mjs test/cli-docs-claims.test.mjs` | 7 tests / 7 pass / 0 fail |
| eslint | `npx eslint test/cli-docs-claims.test.mjs` | exit 0，无输出 |
| 校验与文案 lint | `node bin/100x.mjs validate --prose`（worktree） | `validate ok. prose lint ok`，exit 0 |
| 全量 test:fast（run 1，`65eaa77` @ 基线 6667a50） | `npm run test:fast` | **tests 1253 / pass 1199 / fail 1 / skipped 53**，EXIT 1——唯一失败为基线既有 `startup-modules` mcp summary drift（main `c16f082` 已修，§3.1），非本批引入 |
| 全量 test:fast（run 2，`553141a` @ main c16f082 已并入） | `npm run test:fast` | **tests 1253 / pass 1200 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 314007.66 ms（≈5.2 分钟）；EXIT 0** |
| 独立 Critic | 只读子代理（Explore，41 次工具调用，未改任何文件）审新测试 + 两份 doc + defs + 邻域 | **Approve**；6 条 NOTE（§10 / 文末 Critic 记录）；NOTE 3 由 `80a9ea4` 关闭 |
| merge-tree 预演 | `git merge-tree --write-tree --name-only feat/bombadil-gap-batch main`（`80a9ea4` × main `c16f082`） | 单行树 OID `43699be1e96528fe603188831bd5112cd029188d`，exit 0，无冲突文件（§7） |

未跑：`npm test` 全量（含浏览器测试；快车道 1253 用例已覆盖非浏览器面）；`npm run trust`（Actions 被禁下 audit-status 环境态已知 FAIL，与本批无关）；站点构建（未改站点内容，无需重建）。

## 6. 合并步骤

1. 确认 main 当前 HEAD 仍为撰写时的 `6b6789a`（若再前进，重跑 §7 的 merge-tree 预演并按结果处理；唯一潜在交叉面是 CHANGELOG 顶部）。
2. `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/bombadil-gap-batch`
3. 无冲突（§7）。合并后复跑门禁（全部 exit 0）：`node bin/100x.mjs validate --prose`；`node --test test/cli-docs-claims.test.mjs test/help.test.mjs test/mcp.test.mjs`；`npm run test:fast`；`npx eslint .`（必要时 `--ignore-pattern '.worktrees/**'`）。
4. （按用户指令）`git push origin main`。
5. 更新状态文件 `Bombadil参考的结果计划指南.md`：标「已合并」+ merge commit。
6. 清理：先拆 Junction（PowerShell `Remove-Item <worktree>\node_modules` 只删链接，或 `cmd /c rmdir`），再 `git worktree remove .worktrees/feat-bombadil-gap-batch`；`git branch -d feat/bombadil-gap-batch`。
7. 站点：不需要重建（未改 README / docs 已登记页 / site 内容）；Actions 被禁期间的 gh-pages 状态不变。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `ce36467`，比 §7 预演点 `6b6789a` 又前进多笔：rules-sync、bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches、brainmaxxing-profile-writeback、entry-docs-guard、release-cache-zizmor、cursor-plugins-gap-batch、ladybird-gap-batch、noodle-skill-trigger-eval 各合并与收尾）：`git merge-tree --write-tree --name-only feat/bombadil-gap-batch main` → 1 个冲突文件（`CHANGELOG.md`）。
- 冲突解决：`CHANGELOG.md`（`### 新增` 节，1 块）：main 4 行（入口文档守卫、zizmor、check.mjs、commit-lint.mjs）在前 + 分支 1 行（命令表 claims 测试）接后。
- `git merge --no-ff feat/bombadil-gap-batch` → merge commit **`273d62d`**（父 `ce36467` + `8ae3c35`；3 文件 +250，含本文档）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 守卫修正：本文档 3 处真实用户目录（lines 4/65/137）→ 改 `C:\Users\<name>` 占位；修后守卫 16/16。
- 合并后门禁：定向 37 测（cli-docs-claims / help / readme-spec / mcp / startup-modules）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；全量 `npm run test:fast` 首轮 3 fail（2 = 上述文档路径同因的 no-personal-paths + test-select --run；1 = `test/mutate.test.mjs`「a defect that never ends…」负载 flake，隔离重跑 32 tests / 31 pass / 0 fail）→ 修文档后复跑 **1329 tests / 1274 pass / 0 fail / 55 skipped**（201 s）。
- 推送：`git push origin main` → `ce36467..273d62d`（合并；两笔文档提交同推）。
- 站点：改动文件不进站点源 → gh-pages 不重建（保持 `141244e`）。
- 清理：worktree `.worktrees/feat-bombadil-gap-batch`（node_modules / site/node_modules 两个 junction 先拆）已删，主树 node_modules 完好；分支 `feat/bombadil-gap-batch` 已删（was `8ae3c35`）。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

`git merge-tree --write-tree --name-only feat/bombadil-gap-batch main`（分支 `80a9ea4` × main `c16f082`）实测输出：单行 tree OID `43699be1e96528fe603188831bd5112cd029188d`，**exit 0，没有冲突文件**。

- 复演（本对接文档提交 `18ef528` 之后）：main 前进到 `6b6789a`（`f05a9b4` + `6b6789a`，只动 `分支对接合并/feat-hatchet-gap-batch对接合并文档.md`、`.agent/memory/audit-history.md`、`workflow_status.md`）→ 同一条 `git merge-tree --write-tree --name-only feat/bombadil-gap-batch main` → 单行树 OID `34d9fe8bfb0605256d94f73109cf4c67b4f6baea`，**exit 0，无冲突文件**。main 移动后 `git diff main..HEAD` 会把 main 的 3 个文档文件显示成反向差分（6 files / +252 −40）；本分支净改动以 `c16f082..HEAD` 为准：截至 `c058f6c` 为 **3 files changed, 249 insertions(+)**（test +20、CHANGELOG +1、本对接文档 +228；其后只有本文件的措辞同步）。

- 本分支已把 main@`c16f082` 并入（`553141a`），merge-base = `c16f082` = 当前 main HEAD；净改动只有 2 个文件（新测试 + CHANGELOG 一行）。
- 本对接文档提交只新增 `分支对接合并/feat-bombadil-gap-batch对接合并文档.md`，不改变冲突结论。
- 在途邻居（2027-01-02 收尾时观察）：主工作树那时正在合入 `feat/rules-sync`（多个 `UU`），它新增 `rules` 命令——`lib/commands/index.mjs` 的 commands/helpGroups 各 +1、`docs/cli.md`/`docs/cli.en.md` 各 +1 行、新 `lib/commands/rules.mjs` + `lib/rules.mjs` + `test/rules.test.mjs`。本分支不碰这些文件，无文本冲突。若它先合入 main：命令数 31→32，本测试按 COMMANDS 动态取值不受影响（rules-sync 的 `rules` 同步进 defs 后 docs（32）== COMMANDS（32）照常通过；若 docs 与 defs 不一致，本案测试合并后恰好会把它抓红——那是它该抓的）。合并前仍以重跑 merge-tree 的结果为准。
- 已知唯一潜在交叉面：`CHANGELOG.md` 的 `[Unreleased] → ### 新增` 顶部。若 main 在合并前又被别的在途分支在同一位置追加条目，merge-tree 会报 CHANGELOG 冲突——整合：以 main 版为底，把本分支那一行（「命令表有 claims 测试：…」）原样插到 `### 新增` 列表顶部，其余行不动；`test/cli-docs-claims.test.mjs` 是新文件，不会冲突。
- 若 main 在合并前又前进：重跑本条命令并以结果为准。

## 8. 回滚

- 合并前：拆 Junction → `git worktree remove .worktrees/feat-bombadil-gap-batch` → `git branch -D feat/bombadil-gap-batch`；主工作区零改动。
- 合并后：`git revert -m 1 <merge-sha>`。单提交回滚点：`65eaa77`（测试 + CHANGELOG）、`80a9ea4`（措辞）、文档提交——各自可 revert。
- 运行时零状态（无数据库、无部署）。

## 9. 上线注意

- **版本**：无 bump、无发版；CHANGELOG 条目留在 `[Unreleased]`。
- **用户可见**：无（无 CLI/技能/文档行为变化）。
- **站点**：不需要重建（README/docs 已登记页未改）。
- **Actions 被禁**（known-issues）：新测试属 `npm test` / `test:fast` 集合，CI 恢复后自然执行，无需 workflow 改动（`ci.yml` 的 test job 跑 `test:fast`）。
- **台账**：本批不新增/修改 `verify/ledger.tsv` 行（无 lib 代码改动 → 无 stale 面）。

## 10. 已知限制

- **只钉命令名**：每行描述文字是否与真实行为一致，测试不管（`docs/cli.md:41` 的 mcp 描述随 hatchet 合并由 main 更新过，属人工面）。
- **行格式耦合**：测试认识「首列 `` `name` `` 的表格行」；改表格排版会红，需同步改正则。
- **正则字符类 `[a-z-]+`**（Critic NOTE 2）：未来含数字/大写的命令名不会被捕获，失败表现为「missing」而非「格式不识别」——判不改（当前 31 个命令全 kebab-case）。
- **同构表格误匹配**（Critic NOTE 1）：将来文档里出现「首列为反引号 token」的旗标/预设表（如 `` | `--fill` | ``）会被误匹配而报红——大声失败不是静默放过，判不改。
- **退出码表 / 文件位置段不钉**（Critic NOTE 6）：退出码表「出现在」列含 `verify status`、`verify mutate --min` 等非顶层命令，纳入同一断言会误报——保持现状。
- **与 `test/mcp.test.mjs:213` 部分重叠**（Critic NOTE 5）：`assert.match(read('docs/cli.md'), /\| \`mcp\` \|/)` 被本测试覆盖而变得冗余；留作历史，不在「只加测试」批次里删。
- **test:fast run 1 的 1 个失败**是基线既有（`6667a50` 的 `startup-modules` summary drift），非本批引入；已通过并入 main@`c16f082` 消除（§3.1），run 2 = 0 fail。
- **Critic 为只读子代理（Explore）单轮**：Verdict Approve；NOTE 3 已关（`80a9ea4`）；NOTE 1/2/4/5/6 判不改 / 记录在案（NOTE 4：feat 提交含 CHANGELOG 一行属仓库惯例 `.agent/rules.md` §4.4，在范围内）。

## 11. 复现命令速查（审计用）

全在 worktree 执行（`C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-bombadil-gap-batch`）：

```bash
# 1) 新测试（1 pass）
node --test test/cli-docs-claims.test.mjs

# 2) 邻域
node --test test/help.test.mjs test/readme-spec.test.mjs   # 11 pass
node --test test/mcp.test.mjs                               # 19 pass
node --test test/startup-modules.test.mjs                   # 6 pass（并入 main@c16f082 后）

# 3) 校验 / lint
node bin/100x.mjs validate --prose                          # validate ok. prose lint ok
npx eslint test/cli-docs-claims.test.mjs                    # exit 0

# 4) 全量快车道（~5–20 分钟）
npm run test:fast
# 终态实测：tests 1253 / pass 1200 / fail 0 / skipped 53 / EXIT 0
```

植入复现（改完立刻还原，`git status --short` 应回到空）：

```bash
sed -i '/^| \`mcp\` |/d' docs/cli.en.md && node --test test/cli-docs-claims.test.mjs; git checkout -- docs/cli.en.md
# 期望：AssertionError 点名 docs/cli.en.md，diff 里 - 'mcp'；还原后 1 pass
```

合并预演在主仓执行：

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git merge-tree --write-tree --name-only feat/bombadil-gap-batch main
# 期望：只有一行 tree OID、exit 0、无冲突文件（当前实测见 §7）
```

---

## Critic 记录

- **独立 Critic**（只读子代理 Explore，41 次工具调用，未改任何文件；审 `test/cli-docs-claims.test.mjs` + 两份 doc + defs + 邻域测试 + 全库扫描类测试）：**Verdict: Approve**。5 条验收全部满足；6 条 NOTE 全部核实为不阻塞：
  1. NOTE 正则作用域「任意表格首列为反引号 token」（未来旗标表会误匹配报红）→ 判不改（大声失败）。
  2. NOTE 字符类 `[a-z-]+` 不含数字/大写 → 判不改。
  3. NOTE CHANGELOG 措辞「失败消息点名文档与缺/多的命令」略强于字面 → **已关**：`80a9ea4` 改为「断言消息点名文档，deepEqual diff 列出缺/多的命令」。
  4. NOTE 审查期间工作树被并发提交（`65eaa77`/`553141a`）；feat 提交含 CHANGELOG 一行 → 属仓库惯例（`.agent/rules.md` §4.4），确认可接受。
  5. NOTE 与 `test/mcp.test.mjs:213` 部分重叠 → 留历史，不删。
  6. NOTE 退出码表 / 文件位置不钉 → 正确克制，保持现状。
- Critic 额外核实通过：行序无关（zh 表字母序 vs COMMANDS 分组序，仍通过）；重复行会被抓（内存模拟复制 `init` 行）；en/zh 一致性由各自等于 COMMANDS 传递保证；注释属实（`grep -rn "cli\.md" site/scripts scripts lib bin` 零命中——`docs/cli.md` 确无生成器）；`docs/cli.en.md` 表格行格式与 zh 一致（LF）；eslint 0；全库扫描类测试 18 pass 未误伤；`test/test-select.test.mjs` 13 pass；其审查时点工作树终态干净。
