# feat/liquidglassui-gap-batch 对接合并文档

> 分支：`feat/liquidglassui-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-liquidglassui-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
> 基线：`main` @ `59d006a`（分支创建时 main HEAD）；main 随后前进到 `72dd1ba`（`merge: 合入 feat/cloudy-gap-batch`），已在 `2bd6c3c` 并入分支——merge-base 现为 `72dd1ba` = 当时 main HEAD
> 分支提交：`b8106c3`（docs(memory)：研究 backlog 第 7 轮 + CHANGELOG 条）→ `2bd6c3c`（Merge main into branch：并入 main@`72dd1ba`，CHANGELOG 追加型冲突手工合并）→ `6abdfc4`（fix(docs)：Critic 第 1 轮来源行号校正）→ `3471f3b`（docs：本对接合并文档）→ 本提交（docs(handoff)：§7 预演更新至 main@`71b780f`）
> 写入日期：2027-01-03
> 状态：**已合并**（2027-01-03，merge commit `da88134`，父 `3273c48` + `db02f9f`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/liquidglassui-gap-batch` 分支（`bilalgursen/liquid-glass` 对标 Phase A，用户 2027-01-03 拍板「S×7 入 backlog + 对接文档」）的交接与合并说明书。分支只做一件事：把 Phase A 的 7 条 S 级「仅参考设计」（perf 基线预算、噪声地板判定式、冻结时钟与外部注入、自证式对比器、静默失败构建门、分发约束做进构建器、动词化选型表）连同触发回看条件，追加进 `.agent/memory/optimization-log.md` 的「研究 backlog 第 7 轮」一节；CHANGELOG [Unreleased] 记一条。

**照它做完（合并 + 复跑门禁）能得到什么：** 参考仓库的这套方法论不再只活在 untracked 状态文件里——未来任何会话读 `.agent/memory/optimization-log.md` 即可看到这 7 条「触发时才回看」的条目（每条写明来源 file:line、适用性、验证方式与触发条件），git 历史可查；产品代码、CLI、技能、配置、依赖零改动。

### 前后对比

| 维度 | 合并前（main @ `72dd1ba`） | 合并后（本分支） |
|---|---|---|
| `.agent/memory/optimization-log.md` | 137 行；backlog 记到第 6 轮（2027-01-02，explorer 7 条） | **153 行**；新增「2027-01-03 · 对标收菜 LiquidGlassUI（bilalgursen/liquid-glass Phase A，S×7 仅参考设计）」一节：主控评估 + 7 行 backlog 表 + 结论 |
| S×7 的可查性 | 只在工作区 untracked 状态文件 `LiquidGlassUI参考的结果计划指南.md` §5.2（git 查不到，换机即丢） | 进 git 仓库，`.agent/memory/` 记忆面可查；触发条件在「结果」列逐行写明 |
| CHANGELOG | `[Unreleased]` 只有 `### 修复` 一节（cloudy 批） | `[Unreleased]` 加 `### 变更` 一条（本分支），两节并存 |
| 产品代码 / CLI / 技能 / 配置 / 依赖 | — | **不变**：零产品改动、零新依赖、无命令/旗标/环境变量/配置键变化（§3/§4） |
| 测试与台账 | — | 不变：无新增/改动测试文件；`verify status` 122 行全 holds/waived、0 stale（§5） |

### 优点

- **零风险**：只动两个文档文件（+本新文档），无生产代码、无测试改动、无依赖变更；回滚 = revert 或丢分支。
- **记忆可查**：把「仅参考设计」从一次性报告变成仓内长期知识，沿用 `.agent/memory/` 既有的「研究 backlog」惯例（第 1–6 轮同格式同列）。
- **每条带触发条件**：不是泛泛的「好想法」清单；未来会话对照「结果」列的触发词就能判断该不该回看。
- **格式同源**：表格 7 列与第 1–6 轮完全一致（# / 实践 / 来源 / 适用性 / 收益 / 成本 · 风险 / 验证方式 / 结果），来源带参考仓库 file:line。
- **与状态文件互引**：状态文件 §5.2 与 backlog 条目互相指向，闭环不丢上下文。

### 缺点

- **纯文档/记忆价值，无行为变化**：合并后 100x 的 CLI、技能、站点行为一字不变。
- **信息重复面**：backlog 条目是状态文件 §5.2 的压缩复述，两处需同步维护（状态文件 untracked，实际以 backlog 为准）。
- **触发条件无人监控**：7 条全部「触发才回看」，没有机制提醒「触发器响了」。
- **表格行很长**：`.agent/memory/optimization-log.md` 的既有风格本如此（第 5、6 轮同形），可读性靠分段与加粗列名。

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态（2027-01-03，分支工作完成，本地验收绿）**：Phase A 的 P0/P1/P2 全部为零；B0 用户拍板的唯一实施项 = S×7 入 backlog + 对接文档，已在分支完成（`b8106c3` + `2bd6c3c` + 本文件提交）。本地验收：validate --prose ok、release-check ok、verify status exit 0、邻域 37/37、全量 test:fast 见 §5；Critic 见 §11。**P0 为空，没有「先 P0 再 P1/P2」的排序问题**——从这道门到「全部完成」是一条直线：用户「合并」→ merge → 复跑门禁 → 清理 → 收尾记录。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C <主仓> diff $(git -C <主仓> merge-base main feat/liquidglassui-gap-batch)..feat/liquidglassui-gap-batch --stat`（**用 merge-base 作基准**：main 前进后 `main..bran` 会混入反向差分） | 3 files（含本文件；本文件提交前为 2 files +20，见 §3 实测） |
| 2 | 用户回「合并」 | 用户 | 一句话指令 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/liquidglassui-gap-batch main`（实测 §7：rc 0 无冲突）→ `git merge --no-ff feat/liquidglassui-gap-batch` | merge commit 落地 |
| 4 | 合并后门禁（全 exit 0） | 执行者 | `node bin/100x.mjs validate --prose`；`node scripts/release-check.mjs --tag v0.2.4`；`node bin/100x.mjs verify status`；`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（或 `npm run check`） | 全绿（§5 有分支上同命令的数字） |
| 5 | （按用户指令）推送 | 执行者 | `git push origin main` | push 成功 |
| 6 | 清理 | 执行者 | 先拆两个 Junction（`node_modules`、`site\node_modules`）→ `git worktree remove .worktrees/feat-liquidglassui-gap-batch` → `git branch -d feat/liquidglassui-gap-batch` | DONE |
| 7 | 收尾记录 | 执行者 | 状态文件 `LiquidGlassUI参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | DONE |
| 8 | **全部完成** | - | - | 步骤 3–7 完成；无未关闭 BLOCKER/MAJOR |

规则：P0 无项 → 无跳过问题；未获批准的事不做（不 bump 版本、不发版、不推）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理（潜在交叉面 = `CHANGELOG.md` 的 `[Unreleased]` 与 `.agent/memory/optimization-log.md` 尾部，均为追加型，整合指引见 §7）。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-liquidglassui-gap-batch` 副本；根与 `site/` 的 `node_modules` 为指向主工作区的 Junction，非提交物）
- 基线 / merge-base：`59d006a`（分支创建时 main HEAD，= 0.2.4 发布记录）→ main 随后前进 `72dd1ba`（`merge: 合入 feat/cloudy-gap-batch（文档路径提及守卫扩到十个仓库前缀 + 删 design 悬挂指针）`）→ 已在 `2bd6c3c` 并入分支；merge-base 现为 `72dd1ba`
- 参考对标：`bilalgursen/liquid-glass` @ `64e81488d06060c6e5d3a4625a25d8fcf31afc0b`（`main`，2026-12-27；MIT；Phase A 状态文件 `LiquidGlassUI参考的结果计划指南.md`，515 行，工作区 untracked；零代码复用）
- 批次：B0 拍板的唯一项 = S×7 入 backlog + 对接文档（Phase A 的 P0/P1/P2 全零；S×7 仅参考设计；N×15 不建议迁移）
- 关联提交：`b8106c3`（backlog + CHANGELOG）→ `2bd6c3c`（Merge main into branch）→ `6abdfc4`（Critic 行号校正）→ `3471f3b`（本对接合并文档）→ 本提交（§7 预演更新）

## 2. 背景与验收范围

- Phase A 状态文件：`LiquidGlassUI参考的结果计划指南.md`（515 行，untracked）——对 `bilalgursen/liquid-glass`（React 19 + WebGL2 玻璃组件库 + EN/TR 文档站 + 52 文件 perf 测量套件 + agent 技能；258 文件 / 72,268 行；0 测试 0 CI 0 tag；v4.0.7；MIT）的九部分对标报告。
- Phase A 结论：**零 P0、零 P1、零 P2**；**S×7 仅参考设计**；**N×15 不建议迁移**；参考自身 5 处 DIRECT 漂移（`components.md` 缺 `GlassCarousel` 的生成物滞后、README/SKILL 动词表缺 Browse 行、`SKILL.md:59` 漏 sweep 无依赖、`AGENTS.md:38` routeTree 归类歧义）只作反例素材，不映射 100x 缺口；共享面 12 项逐条对账 100x 全部等价或更强；Red Team 六条对「零批次」的反证全部驳回（状态文件 §6.2）。
- 用户 2027-01-03 拍板（AskUserQuestion 三选一）：选「**S×7 入 backlog + 对接文档**」；未选的两条 = 纯对接文档（零改动收尾）/ 推翻零批次实做 S-1 基线预算批。
- 用户指示要点：其他会话有任务在跑，**开新分支**工作；完成后在 `分支对接合并/` 下写 `<分支名>对接合并文档.md`（越详细越好，可分批写）；**等用户指令再合并进主分支**；文档要有「一两句话 + 优缺点 + 前后对比 + 清晰的下一步怎么做与从 P0 到全部完成」。

验收清单：

| # | 验收 | 状态 |
|---|---|---|
| 1 | `.agent/memory/optimization-log.md` 追加「研究 backlog 第 7 轮」一节，7 条 S 级逐条带来源 / 适用性 / 触发条件 | DONE（§3） |
| 2 | 表格列与第 1–6 轮一致（7 列：`# \| 实践 \| 来源 \| 适用性 / 收益 \| 成本 · 风险 \| 验证方式 \| 结果`） | DONE（本文件 §3 行 + 文件实读） |
| 3 | CHANGELOG `[Unreleased]` 一条（`### 变更`） | DONE（§3） |
| 4 | 产品代码 / CLI / 技能 / 配置 / 依赖零改动 | DONE（§3 统计 + §4） |
| 5 | `node bin/100x.mjs validate --prose` exit 0 | DONE（§5） |
| 6 | `node scripts/release-check.mjs --tag v0.2.4` exit 0 | DONE（§5） |
| 7 | `node bin/100x.mjs verify status` exit 0、0 stale | DONE（§5） |
| 8 | 邻域测试（lib-mentions / workflows / mcp）全绿 | DONE（§5，37/37） |
| 9 | 全量 test:fast 全绿 | DONE（§5） |
| 10 | 独立 Critic 文案事实核对（引用必须 grep 实证） | DONE（§11） |
| 11 | 对接合并文档 = README 固定 10 章 + §0（一两句话/前后对比/优缺点）+ §0.5（完整计划） | DONE（本文件） |

## 3. 改动总览

`git diff 72dd1ba..HEAD --shortstat`（不含本文件时，实测）= **2 files changed, 20 insertions(+)**

| 文件 | 增删 | 说明 |
|---|---|---|
| `.agent/memory/optimization-log.md` | +16 | 追加「## 2027-01-03 · 对标收菜 LiquidGlassUI（bilalgursen/liquid-glass Phase A，S×7 仅参考设计）」节：主控评估引用块 + 7 行 backlog 表 + 结论行；文件 137 → 153 行 |
| `CHANGELOG.md` | +4 | `## [Unreleased]` 下加 `### 变更` 一条；并入 main 后与 main 的 `### 修复`（cloudy 批）并存，`### 变更` 在前（Keep a Changelog 序：新增→变更→修复→移除） |
| `分支对接合并/feat-liquidglassui-gap-batch对接合并文档.md` | 新增（本文件） | 10 章 + §0/§0.5 + §11 |

- 删除文件：0。改动测试：0。改动 lib / scripts / skills / workflows / package.json：0。
- backlog 表 7 行，对应状态文件 §5.2 的 S-1..S-7：
  1. 已知良好基线预算（`perf/kit/budget.mjs` + `perf/README.md:116-122`）
  2. 噪声地板判定式（`perf/README.md:54-56,70-73`）
  3. 冻结时钟 + 外部注入零感知（`perf/README.md:10-12,37-38,104-112`）
  4. 自证式对比器（`perf/README.md:107-108,294,318-323`）
  5. 专打一种静默失败的构建门（`scripts/verify-static-build.mjs:1-9`）
  6. 分发约束做进构建器（`scripts/ai-files.ts:28-50`）
  7. 动词化选型表 + 「安装不重写」纪律（`skills/liquid-glass/SKILL.md:16-57`）

## 4. 行为变更面

- CLI 命令数 32、技能 15、lib 84（`ls lib` 口径：81 个 `.mjs` + 2 个 json + `commands` 目录）、workflows 8、test 文件 110、`verify/ledger.tsv` 122 行——**全部不变**。
- 无新命令 / 旗标 / 环境变量 / 配置键 / 输出文案变化；无数据格式变化；无迁移需求；无需重建站点（`site/` 未动）。
- 唯一的「用户可见」变化：`.agent/memory/optimization-log.md` 多一节（仓内维护者与 agent 读的记忆文件），`CHANGELOG.md` `[Unreleased]` 多一条。
- 兼容性：对既有安装、doctor、validate、verify 均零影响（无代码面）。

## 5. 验收证据

全部在 worktree `…\.worktrees\feat-liquidglassui-gap-batch` 内实跑（Node 24，Windows）；「未运行 / 被阻塞」项见 §10。

| 命令 | 输出摘要 | 退出码 |
|---|---|---|
| `node bin/100x.mjs validate --prose`（合并 main 后，最终树） | `validate ok. prose lint ok` | 0 |
| `node scripts/release-check.mjs --tag v0.2.4` | `release-check ok: 0.2.4 has a CHANGELOG entry and the tag is v0.2.4.` | 0 |
| `node bin/100x.mjs verify status` | 122 行全 holds / waived，0 stale（输出行：holds…/waived…；末行无 stale 提示） | 0 |
| `node --test test/lib-mentions.test.mjs test/workflows.test.mjs test/mcp.test.mjs`（合并 main 前） | `ℹ tests 37 / ℹ pass 37 / ℹ fail 0 / cancelled 0 / skipped 0`，6.2 s | 0 |
| `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（合并 main 后，2bd6c3c 树） | `ℹ tests 1350 / ℹ pass 1295 / ℹ fail 0 / cancelled 0 / skipped 55 / todo 0`，744,993 ms（~12.4 min） | 0 |
| `git diff 72dd1ba..HEAD --shortstat`（不含本文件） | `2 files changed, 20 insertions(+)` | - |
| 独立 Critic（Explore 只读子代理，文案事实核对） | 见 §11 | - |

说明：
- 邻域三文件测试在并入 main **前**跑过一轮（37/37）；并入 main 的 `72dd1ba` 改了 `test/lib-mentions.test.mjs`（提及守卫扩面），全量 test:fast 在**合并后**重新跑过（上表第 5 行），覆盖该新版本。全量那一轮跑在 `2bd6c3c` 树；其后 Critic 修正只动 `.agent/memory/optimization-log.md` 的引用行号（文本），无测试覆盖该文件（`grep -rln optimization-log test/` 零命中），不影响结果。
- 本轮改动是纯 Markdown，无 eslint 相关面（`npm run lint` 只跑 `lib`/`scripts`/`bin` 的 js）；未跑 `npm run check` 全链（其 `test:fast` 项与上表等价，单独跑即可，另 `evals --selftest` 等与本改动面无交集）。
- 未跑站点构建：`site/` 零改动。

## 6. 合并步骤

用户回「合并」后，在主仓库（`C:\Users\<name>\Desktop\100x\100x-engineer-skill`）执行：

```bash
# 0. 确认主仓状态（并发会话可能仍有未提交改动：不要碰它们，只确认 merge 能下来）
git status --short
git rev-parse HEAD                                # 记下此刻 main HEAD（= 预演时间点）

# 1. 合并预演（以此刻 main HEAD 为准，对照 §7）
git merge-tree --write-tree --name-only feat/liquidglassui-gap-batch main

# 2. 合并（--no-ff 保留分支轨迹）
git merge --no-ff feat/liquidglassui-gap-batch -m "merge: 合入 feat/liquidglassui-gap-batch（LiquidGlassUI 对标 S×7 backlog 入册）"

# 3. 合并后门禁（都应 exit 0）
node bin/100x.mjs validate --prose
node scripts/release-check.mjs --tag v0.2.4
node bin/100x.mjs verify status
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs

# 4.（等用户指令）推送
git push origin main

# 5. 清理 worktree 与分支（先拆两个 Junction，再 remove）
#    PowerShell: Remove-Item .worktrees\feat-liquidglassui-gap-batch\node_modules, .worktrees\feat-liquidglassui-gap-batch\site\node_modules -Force
git worktree remove .worktrees/feat-liquidglassui-gap-batch
git branch -d feat/liquidglassui-gap-batch
```

冲突时：只在 `CHANGELOG.md`（`[Unreleased]` 顶部追加）与 `.agent/memory/optimization-log.md`（文件尾追加）可能出现追加型冲突，整合规则见 §7。

**合并记录（2027-01-03 执行）**：

- 预演复跑（main @ `3273c48`，较 §7 的 `71b780f` 又前进 1 笔——electron 合并台账，不碰 CHANGELOG / optimization-log）：`git merge-tree --write-tree --name-only feat/liquidglassui-gap-batch main` → **exit 0，零冲突**（树 `e22db2e8737344cea0ed8b1b4c44350ffc2bc1eb`）。
- `git merge --no-ff feat/liquidglassui-gap-batch` → merge commit **`da88134`**（父 `3273c48` + `db02f9f`；3 文件 +247，含本文档）；合并后 `[Unreleased]` 为 `### 变更`（本分支）在前、`### 修复`（cloudy 批）在后。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：`validate` + `validate --prose` ok；`release-check --tag v0.2.4` ok；eslint（--ignore-pattern `.worktrees/**`）0；守卫 9/9；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（177.8 s）。
- 推送：`git push origin main`（合并 + 台账两笔）。
- 站点：站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`）。
- 清理：worktree `.worktrees/feat-liquidglassui-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 66/234 完好）；分支已删（was `db02f9f`）。
- 未发版（CHANGELOG 条目在 `[Unreleased]`）。

## 7. 冲突预判

**预演实测（2027-01-03 最后一次，`main` @ `71b780f`；记录在本文档最后一次编辑提交之前——本提交只改本文档，树哈希会变、rc 仍 0，合并前重跑为准）**：

```
$ git merge-tree --write-tree --name-only feat/liquidglassui-gap-batch main
3cfeac0ea12cb3a7e7806fcd65f8ce18caca8a0d
$ echo $? → 0
```

rc 0、无冲突、树 `3cfeac0e`。main 在写作期间连动：`72dd1ba`（cloudy 批合入）→ `066a8d4`（标 cloudy 文档已合并：audit-history / workflow_status / cloudy 文档）→ `71b780f`（合入 `feat/electron-liquid-glass-closeout`，只加其对接合并文档 1 文件 +230 行）——三者都不碰 CHANGELOG 与 optimization-log，交叉面不变。对 `72dd1ba` 预演：树 `a7e3ab0a`；对 `066a8d4`：树 `2c054f8f`——都 rc 0。分支已把 `main@72dd1ba` 并入（`2bd6c3c`）。

**历史记录**：分支创建后 main 前进 3 笔（`59d006a` → `72dd1ba`：cloudy 批合入）。并入时 `CHANGELOG.md` 在 `[Unreleased]` 顶部出现**追加型冲突**（两边都在 `## [Unreleased]` 空行后加节），已在 `2bd6c3c` 手工合并：`### 变更`（本分支条目）在前、`### 修复`（main 的 cloudy 条目）在后，两节并存，无内容损失。

**若 main 在合并前再前进**（重跑上面 merge-tree 为准）：
- `CHANGELOG.md`：新条目同样落在 `[Unreleased]` → 追加型冲突 → 两边节都保留（按 新增→变更→修复→移除 排）。
- `.agent/memory/optimization-log.md`：在途的同族对标分支（`feat/glisse-gap-batch` 已有提交 `9c03d71`〔改 CHANGELOG + `skills/*/agents/openai.yaml`〕，HEAD 已并入 main 到 `a382bc3`；另有 `feat/electron-liquid-glass-closeout` @ `36c8177`；`feat/liquidglass-gnome-gap-batch`、`feat/flutter-liquid-glass-gap-batch` 仍在 `59d006a` 无提交）**若也往 backlog 追加同名「第 7 轮」节** → 在文件尾追加型冲突 → 两边节都保留，轮次编号按合并先后重编（先合者保留「第 7 轮」，后合者改「第 8 轮」并改节标题），表格列不动。
- 其余文件（skills / lib / scripts / docs）与本分支无交叉面。

## 8. 回滚

- **合并前**：不用回滚——丢弃分支即可：拆 Junction → `git worktree remove .worktrees/feat-liquidglassui-gap-batch` → `git branch -D feat/liquidglassui-gap-batch`；主仓零残留（本分支只在 worktree 内）。
- **合并后**：`git revert -m 1 <merge commit SHA>`——还原 3 个文档文件（optimization-log 一节、CHANGELOG 一条、本文件），无代码影响面。
- 单提交回滚点：`b8106c3`（backlog + CHANGELOG）；`2bd6c3c` 是 merge commit（回滚它需 `-m 1`）。

## 9. 上线注意

- **版本号不 bump**：0.2.4 已发布（tag 已打）；本分支条目挂在 `[Unreleased]`，等下次发版随 `release-check` 走。
- **站点不重建**：`site/` 未动，gh-pages 无变化。
- **推送**：等用户明确指令再 `git push origin main`；合并前不推。
- **Actions**：无新增/改动 workflow；`test/workflows.test.mjs` 未触碰，CI 行为无变化。
- 并发提示：主仓在写作期间被并发会话持续使用（0.2.4 发版 + cloudy 批已合入）；合并前先 `git status` 确认主仓干净或仅有无关未提交改动（互不覆盖）。

## 10. 已知限制

- **触发条件无人监控**：S×7 的「触发回看」写死在 backlog 表格「结果」列，没有机制在触发条件满足时提醒；靠读 `.agent/memory/optimization-log.md` 的人/agent 自己对照。
- **来源行号是参考仓库快照**：条目里 `perf/README.md:116-122` 等行号对应 `bilalgursen/liquid-glass` @ `64e81488`；参考仓库后续变动会漂，回看时以 `git show 64e81488:<path>` 为准（或按内容搜）。
- **行为未实跑**：S×7 的「适用性」描述来自参考仓库文本（`perf/README.md` 等），参考仓库内未跑任何脚本（Phase A 铁律）；触发时先做最小实验。
- **与状态文件重复**：状态文件 `LiquidGlassUI参考的结果计划指南.md` §5.2 有同一份 S×7 的完整版（更长、带「为什么只到 S 级」）；状态文件 untracked，仓内以 backlog 表为准。
- **纯文档分支**：无任何产品行为变化，故无「改完能感觉到什么」的效果——效果只在记忆/可查性。
- 全量 test:fast 与 Critic 的结果见 §5 / §11（若 §5 第 5 行或 §11 标注未跑/未完成，以那里的状态为准）。

## 11. Critic 记录

独立 Critic（Explore 只读子代理，2027-01-03，1 轮，25 次工具调用）：对 backlog 条目 + 本文件 + CHANGELOG 条目的可核查断言逐条 grep/read 实证，不改任何文件。

**第 1 轮发现（1 MAJOR + 4 MINOR + 3 NOTE），全部已修（`fix(docs)` 提交）**：

- MAJOR：backlog 第 2 行来源 `perf/README.md:36-42` 实为命令行代码段，不含 noise-floor 内容 → 改 `54-56,70-73`（median/MAD 句 + a,b,b,a/12 对句；判定常量另在 `perf/kit/stats.mjs:25`）。
- MINOR：S-1 来源 `114-125` 起点偏早、终点越段 → `116-122`；S-4 的 `--patch` 在 107-108、`--off` 在 294 → `107-108,294,318-323`；S-3 补冻结时钟句 `37-38`；§0.5 步骤 1 的「3 files」在本文档提交前为 2 files → 改两态注记；§7 兄弟分支 SHA 过期 → 更新（glisse `a382bc3`〔已并入 main〕、新分支 `feat/electron-liquid-glass-closeout` `36c8177`）。
- NOTE：main 已前进到 `066a8d4` → §7 预演基线改为 `066a8d4`（树 `2c054f8f`，rc 0）；`scripts/ai-files.ts:29-55` 起于函数声明之后 → `28-50`；`lib 84` 补口径注（81 `.mjs` + 2 json + `commands` 目录）。

**已核实无问题（Critic 主要项）**：表格 7 列与第 5/6 轮逐字节一致；7 行与状态文件 §5.2 的 S-1..S-7 逐条对应；`optimization-log.md` 137→153 行、+16 / CHANGELOG +4、`2 files changed, 20 insertions(+)` 全对；`site/scripts/verify-static.mjs` 229 行、ledger 122 行、test 110、skills 15、workflows 8、COMMANDS 32 全对；`scripts/verify-static-build.mjs:1-9`、`skills/liquid-glass/SKILL.md:16-57`、`perf/README.md:318-323` 精确命中；CHANGELOG `### 变更` 在前、`### 修复` 在后；「等待合并指令、不合不推」与 git 现状一致（`origin/main == main == 066a8d4`，无远端分支）；worktree 两个 `node_modules` 均为 Junction；`b8106c3` / `2bd6c3c` 提交与 stat 对得上。

**未核（Critic 未跑验证类命令，标 UNVERIFIED）**：§5 的 validate / release-check / verify status / 37-37 / 全量 test:fast——由 Builder 实跑，输出见 §5。

**复验**：修正后的行号逐条 `sed -n` 在参考克隆内复核命中（perf/README 54-56 / 70-73 / 116-122 / 107-108 / 294 / 37-38；ai-files.ts 28 起 `function closure`）。
