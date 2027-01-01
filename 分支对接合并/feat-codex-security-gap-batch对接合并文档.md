# feat/codex-security-gap-batch 对接合并文档

> 分支：`feat/codex-security-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-codex-security-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction）
> 基线：`main` @ `efed4e2`（2027-01-01，`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`）= merge-base = 分支创建时的 main HEAD
> 分支提交：`9989c78`（docs(rules)）→ `0ccaa7f`（feat(evals)）→ `21cdd2b`（docs(plans)）→ `53d3ea9`（对接合并文档）→ `83ccec9`（fix(evals)：关闭 Critic 首轮发现）→ `2ff494c`（fix(evals)：result subtype 门 + 技能数口径）→ `a94bcc5`（docs(plans)：audit 已合 main，技能数 14）→ `c50fbc2`（docs：对接文档更新，main 317ad35、终态与 Critic 记录）→ `75e5e93`（docs：对齐 main 5516b50）→ 本提交（补 §0 一两句话与 §0.5 完整计划；数字对齐 main `d07ecbb`）
> 写入日期：2027-01-01
> 状态：**等待合并指令**（不 push、不合 main）

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/codex-security-gap-batch` 分支（openai/codex-security 对标后的三批：技能路由评测 + 两条仓库政策 + check-skills 设计稿）的交接与合并说明书。分支给 100x 加了**第一套「技能路由」行为评测**（10 条用例 + 零模型 selftest + opt-in 模型臂，最小实验 6/6）、把两条治理条款写进 `.agent/rules.md`、并把「技能预装安全审查」做成带 `100x-audit` 对账的设计稿。

**照它做完（合并 + 复跑门禁）能得到什么：** 技能的 `description` 第一次有了行为级回归网——以后改路由描述，`evals/routing --selftest` 在 CI 兜底，`--runner claude` 按需实测（正例该加载谁、负例不误触）；`.agent/rules.md` 多两条可执行条款（公共 CLI 面 = 公共 API；不做投机性防御）；未来可选的 check-skills 技能有了一份对过账的设计稿。对既有行为零改动：CLI 命令不变、`skills/` 零改动、零新依赖、零新配置。

### 前后对比

| 维度 | 合并前（main @ `d07ecbb`） | 合并后（本分支） |
|---|---|---|
| 技能路由的行为评测 | 无；只有静态名单一致性（`lib/validate.mjs:84` 触发词、`test/skill-lists.test.mjs:11`、`test/validate.test.mjs:190`） | `evals/routing`：10 条用例（word 4 / phrase 2 / negative 4）+ 零模型 selftest（30 项断言，进 ci.yml）+ claude 模型臂（opt-in） |
| 模型路由的实测证据 | 无 | 6/6（正例 loaded `["100x"]`、负例 `[]`；opus-5；≈$3.53；结果 JSON + 说明 md 在 `evals/routing/results/`） |
| 仓库规则 | `.agent/rules.md` 46 行，无 CLI 面/投机防御口径 | §2 多第 4、5 条：公共 CLI 面 = 公共 API；不做投机性防御 |
| 第三方技能预装审查 | 无流程（`skill-lint` 自述不是扫描器） | 只读设计稿（对账 `100x-audit`；A/B/C 三选一待拍板，未实施） |
| evals 索引 | 只有 `evals/agentic/README.md` | `evals/README.md` 总表 + 「确定性进 CI / 模型 opt-in」约定 |
| CI | 1 条 eval selftest（agentic） | +1 条 routing selftest（Actions 被禁期间只本地跑；`workflows.test` 覆盖命令存在性） |
| 测试 / 依赖 / CLI / 技能 | — | 不变：零新依赖；无命令/旗标/环境变量/默认值变化；`skills/` 零改动（合并后技能数以 main 为准，14 个） |

### 优点

- 判定有有效性门：空流 / 缺 init / 无 result / 超时 / result subtype 不是 `success`|`error_max_turns` 一律判失败——负例不会被「CLI 没跑起来」假通过（Critic 两轮把这条磨进 selftest 的 9 条 gate 断言）。
- 判据与校验同源：selftest 断言 expect 是 `skills/*/SKILL.md` 的 `name`、描述带 `Use when|Use for` 与 `100x` 触发词（对齐 `validate` 规则），套件集合动态读取（合并 100x-audit 后自动 14 个）。
- 模型臂止于截停（`--max-turns 3`，`error_max_turns`），不会跑完整个任务；结果 JSON 记 model / costUsd / turns / seconds / events，可复查。
- 零依赖零新面：与 `evals/agentic` 同款自含脚本；不改生产代码、不改技能、不动 CLI。
- 设计稿先对账后拍板：与 `100x-audit` 的边界写清（审 codebase 的 attacker path vs 审技能包的指令风险），避免两套安全技能抢路由。

### 缺点

- 模型臂样本小（6/10 条、n=1）：只给方向，不推断误触率；全量 10 条还剩 4 条没跑（word-coupon、phrase-rounds、neg-explain、neg-commit）。
- 模型臂单次 ≈$3.5（opus 默认模型 + 本机 233 个技能的系统提示），不是零成本。
- 「止于加载」是 `--max-turns` 截停，不是首个 `Skill` 调用即杀：加载后模型还执行了一两轮（turns 4）。
- 设计稿是待决策文档（`docs/plans/` 新目录），若用户选「不做」，合并后可删。

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**：分支工作全部完成，本地验收全绿（§5），停在**合并门**。Phase A 结论 = 无 P0/P1/P2 缺口批次；本分支 = B-P1-1 + B-P1-2 + B-P2-1 设计稿（用户 2027-01-01 拍板）。**P0 为空，所以没有「先 P0 再 P1/P2」的排序问题**——从这扇门到「全部完成」是一条直线：合并 → 复跑门禁 → 收尾记录 → 清理；B-P2-1 的 A/B/C 另轨，不挡合并。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-codex-security-gap-batch" diff efed4e2..HEAD --stat` | 11 files（§3 实测） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（main 现 `d07ecbb`，无冲突；若再前进按实测结果处理）→ `git merge --no-ff feat/codex-security-gap-batch` → commit | merge commit 生成 |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate --prose`；`node evals/routing/run.mjs --selftest`；`node evals/agentic/run.mjs --selftest`；`node --test test/workflows.test.mjs`；`npm run test:fast`（或 `test:changed`） | 全绿 |
| 5 | （按用户指令）推送 | 执行者 | `git push origin main` | push 成功（Actions 被禁 → gh-pages 按现状手工，见 §9） |
| 6 | 清理 | 执行者 | `git worktree remove .worktrees/feat-codex-security-gap-batch`；`git branch -d feat/codex-security-gap-batch` | worktree / 分支移除 |
| 7 | 收尾记录 | 执行者 | 状态文件 `Codex安全参考的结果计划指南.md` 标「已合并」+ merge commit；按惯例归档到 `docs/archive/plans/20270101/`；ICM 沉淀 | 状态文件更新 |
| 8 | B-P2-1 三选一（独立轨道，不挡合并） | 用户 | A 独立技能 / B 并入 `100x-audit` / C 不做 | 用户拍板；选 A/B 另开实施（L2） |
| 9 | **全部完成** | - | - | 步骤 4–7 完成；无未关闭 BLOCKER/MAJOR |

规则：P0 无项 → 无跳过问题；任何批次不混入无关重构；未获批准的事不做（版本 bump、发版、设计稿实施）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-codex-security-gap-batch` 副本）
- 基线 / merge-base：`efed4e2`（= 分支创建时的 main HEAD）。分支存续期间 `main` 前进到 `d07ecbb`：另一会话先合 `feat/pstack-gap-batch`（`d4d2a05`，16:55）与台账（`63f4745`，17:25），再合 `feat/security-audit-mode`（`317ad35`，17:38，新增 `skills/100x-audit`，main 技能数 13 → 14），再修 `skills/100x/SKILL.md` 与 `plugins/100x` 副本各 6 行（`5516b50`，18:01），再 resync verify 台账（`d07ecbb`，18:08，只动 `verify/history.tsv` 与 `verify/ledger.tsv`）。与本分支 11 个文件无交叉，merge-tree 无冲突（见 §7）
- 参考对标：`openai/codex-security` @ `a843a8c`（Phase A 状态文件 `Codex安全参考的结果计划指南.md`；Apache-2.0，只迁设计思想，未复制代码或文本）
- 批次：B-P1-1（路由评测，全量）+ B-P1-2（`.agent/rules.md` 2 条）+ B-P2-1（check-skills 设计稿，只出设计稿）

## 2. 背景与验收范围

用户 2027-01-01 在 Phase A 审批门（AskUserQuestion）拍板：

- Q1 B-P1-1 技能路由评测：**全量批准**（确定性 selftest + 模型臂 opt-in；获批后先跑 6-case 最小实验）。
- Q2 B-P1-2 `.agent/rules.md` 两条政策：**批准**。
- Q3 B-P2-1 check-skills 型技能预装审查：**只出设计稿（先对账）**，不写代码。
- Q4 对标动机：工程方法对标（默认）。

验收清单：

| # | 验收 | 状态 |
|---|---|---|
| A1 | `evals/routing/`：cases + 确定性 selftest + claude runner；`node evals/routing/run.mjs --selftest` 全过 | 完成（终态 30 项 ok；Critic 修复后补 gate 7 + subtype 2 条断言） |
| A2 | 6-case 最小实验跑通并落结果文件 | 完成（6/6） |
| A3 | `evals/README.md` 总表 + 确定性/opt-in 约定；`ci.yml` 加一行 selftest | 完成 |
| A4 | `.agent/rules.md` 两条政策（≤6 行以内、改写不照抄） | 完成（+2 条 + 头部行） |
| A5 | 设计稿：含与 `100x-audit`（feat/security-audit-mode）的边界对账 + QA 期望表 + 三选一 | 完成 |
| A6 | `validate` / `validate --prose` / eslint / 相关测试 / test:fast | 完成：test:fast 终态 1169 tests / 1116 pass / 0 fail / 53 skip，exit 0（§5） |
| A7 | 独立 Critic 审查 | 完成：首轮 Request Changes（3 MAJOR + 3 MINOR）→ 修复 `83ccec9` → 复验（文末 Critic 记录） |
| A8 | 不 push、不合 main、不碰其它会话未提交改动 | 遵守 |

## 3. 改动总览

`git diff --shortstat efed4e2..75e5e93`（最后一个含非本文档改动的提交）：**11 files changed, 804 insertions(+), 1 deletion(-)**。此后只改本文件。

| 文件 | 类别 | 说明 |
|---|---|---|
| `.agent/rules.md` | 改（+3 -1） | §2 加第 4、5 条；头部「最近更新」换 2027-01-01 |
| `.github/workflows/ci.yml` | 改（+2） | test job 在 agentic selftest 行后加 `node evals/routing/run.mjs --selftest` 一行 + 注释 |
| `evals/README.md` | 新（10 行） | 两套评估的总表 + 确定性进 CI / 模型 opt-in 约定 |
| `evals/routing/cases.mjs` | 新（22 行） | 10 条用例：word 4 / phrase 2 / negative 4 |
| `evals/routing/run.mjs` | 新（335 行） | selftest（零模型零网络）、stream 解析、verdict、judge 有效性门（含 subtype 白名单）、claude/fake 两族 runner 入口 |
| `evals/routing/runners/claude.mjs` | 新（28 行） | `claude -p --output-format stream-json --verbose --max-turns N`，原样留下事件流 |
| `evals/routing/README.md` | 新（62 行） | 方法、命令、记录字段、限制 |
| `evals/routing/results/2027-01-01-claude-minimal-6.json` | 新 | 6-case 最小实验结果（6/6） |
| `evals/routing/results/2027-01-01-claude.md` | 新（28 行） | 结果说明与读法限制 |
| `docs/plans/20270101/check-skills-技能预装审查-设计稿.md` | 新（57 行） | B-P2-1 设计稿（待拍板，不实施） |
| `分支对接合并/feat-codex-security-gap-batch对接合并文档.md` | 新 | 本文件 |

## 4. 行为变更面

- **CLI**：本分支不加不改命令、旗标、环境变量、默认值（命令总数以 main 为准；B-P1-2 的条款本身约束未来变更）。
- **技能**：本分支不改 `skills/`；skill 头部 stamp、`plugins/100x/` 副本、README 表、路由器描述、context-budget 均不动。合并后的技能数以 main 为准（main 于 17:38 合入 `100x-audit`，14 个）；`evals/routing` 的套件集合动态读 `skills/*/SKILL.md`，合并后自动是 14 个。
- **配置**：无新配置键。**依赖**：零新增（新 eval 零依赖，与 `evals/agentic` 同款）。
- **CI**：`.github/workflows/ci.yml` 多一行 selftest（Actions 当前被禁，见 §10）。
- **文档**：`docs/plans/` 为新目录（不在 site 同步守卫扫描面：`site/scripts/sync-content.mjs` 只扫 `docs/*.md` 顶层与 `docs/examples/*.md`；`validate --prose` 会 lint 它并已通过）。
- **兼容性/迁移**：无。

## 5. 验收证据（全部实跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 路由自检 | `node evals/routing/run.mjs --selftest` | 30 项 ok，`selftest ok`，exit 0（suite 2、cases 10、verdict 6、parser 1、gate 9、fake 2） |
| 路由最小实验（模型臂） | `node evals/routing/run.mjs --runner claude --cases word-fix,word-dark-mode,word-lighthouse,phrase-versions,neg-test-fix,neg-ui-spacing --out evals/routing/results/2027-01-01-claude-minimal-6.json` | **6/6 routes ok**；正例 loaded `["100x"]`，负例 `[]`；claude-opus-5，`--max-turns 3` → turns 4 / subtype `error_max_turns`（3 轮上限截停：加载后还跑了一两轮，未跑完任务）；$0.22–$0.68/条，合计 ≈$3.53；109–187 s/条 |
| 门禁端到端 | `PATH="$NODE_DIR:/usr/bin" node evals/routing/run.mjs --runner claude --cases neg-explain --timeout 5`（PATH 去掉 claude） | `FAIL neg-explain ... the stream is empty (exit null)`，`0/1 routes ok`——负例不再假通过 |
| 验证与文案 lint | `node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose` | `validate ok`；`validate ok. prose lint ok` |
| eslint | `npx eslint .`（worktree） | exit 0 |
| 定向测试（10 文件，覆盖新文档/新 evals 可能碰到的守卫） | `node --test test/no-personal-paths.test.mjs test/no-unslop-design.test.mjs test/voice.test.mjs test/shortcut-debt.test.mjs test/lib-mentions.test.mjs test/skill-lists.test.mjs test/validate.test.mjs test/agentic-benchmark.test.mjs test/no-evasion-text.test.mjs test/what-and-why.test.mjs` | 74 pass / 0 fail |
| workflow 测试（ci.yml 改动） | `node --test test/workflows.test.mjs` | 14 pass / 0 fail |
| 全量 test:fast | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（worktree） | 见下方「test:fast 三轮」 |
| merge-tree 预演 | `git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（分支 `75e5e93` × main `d07ecbb`） | tree `cefb4c46a8879d25f4db1f9bbb41d3be3eea2350`，exit 0，无冲突文件（main 存续期前进到 `d07ecbb`，见 §7） |
| 独立 Critic | 只读子代理审 `efed4e2..HEAD` | 首轮 **Request Changes**（3 MAJOR + 3 MINOR，均带 file:line 与证据）→ 修复 `83ccec9` → 复验结论见文末「Critic 记录」 |

**test:fast 三轮**（本机同时有并发会话跑任务，负载高）：

1. 第一轮（16:33 起）：1 个失败——`test/solo.test.mjs:447` `actual 134, expected 1`（子进程被信号终止的退出码）。单独复跑 `node --test test/solo.test.mjs`：**42/42 pass**。判定为高负载下的环境性 flake（既存现象，见 `.agent/memory/known-issues.md`；当时其它并发会话另起了大量 node 进程），与分支改动无关（分支不碰 `lib/`、`solo`）。
2. 第二轮：跑到 848 条时撞到 20 分钟后台时限被杀（机器负载所致），无失败记录。
3. 第三轮（终态，log 在 `%TEMP%\routing-testfast-run3.log`）：`tests 1169 / pass 1116 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 1073824 ms`（≈17.9 分钟），**exit 0**。

## 6. 合并步骤

1. 确认 main 仍为 `d07ecbb`（若再前进，重跑 §7 的 merge-tree 预演并按结果处理）。
2. `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/codex-security-gap-batch`
3. 无冲突（见 §7）。合并后复跑门禁：`node bin/100x.mjs validate --prose`；`node evals/routing/run.mjs --selftest`；`node evals/agentic/run.mjs --selftest`；`node --test test/workflows.test.mjs`；`npm run test:fast`（或 `test:changed`）。
4. 更新状态文件 `Codex安全参考的结果计划指南.md` 标「已合并」+ merge commit；归档时按既有惯例（`docs/archive/plans/20270101/`）。
5. 清理：`git worktree remove .worktrees/feat-codex-security-gap-batch`；`git branch -d feat/codex-security-gap-batch`。

## 7. 冲突预判

`git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（分支 `75e5e93`，最后一个含非本文档改动的提交 × main `d07ecbb`）实测输出只有一行 tree OID `cefb4c46a8879d25f4db1f9bbb41d3be3eea2350`（exit 0），**没有冲突文件**。分支存续期间 main 从 `efed4e2` 前进到 `d07ecbb`（feat/pstack-gap-batch 合并 `d4d2a05`、台账 `63f4745`、feat/security-audit-mode 合并 `317ad35` 新增 `skills/100x-audit`、router 修剪 `5516b50`、verify 台账 resync `d07ecbb`）；main 侧改动（`skills/100x/SKILL.md`、`references/principles.md`、`plugins/100x/skills/100x/SKILL.md`、`skills/100x-audit`、`verify/*.tsv` 等）与本分支 11 个文件无交叉。本提交只改本文件，不改变冲突结论；合并前若 main 再前进，按 §6 第 1 步重跑。

## 8. 回滚

- 合并前：删 worktree 与分支即可（`git worktree remove .worktrees/feat-codex-security-gap-batch && git branch -D feat/codex-security-gap-batch`），主工作区零改动。
- 合并后：`git revert -m 1 <merge-sha>`。单批次回滚点：`9989c78`（rules）、`0ccaa7f`（evals）、`21cdd2b`（plans 设计稿）、本文档提交，各自独立可 revert。
- 运行时零状态（无数据库、无部署）。

## 9. 上线注意

- 无版本 bump、无发版、无推送；`CHANGELOG.md` 未改（这批是 evals/规则/设计稿，不动用户可见行为；若合并时用户要求记 CHANGELOG 再补）。
- 文档站不受影响（不改 docs 已登记页面；`docs/plans/` 不在 site 同步守卫扫描面），无需重建 gh-pages。
- Actions 被禁（known-issues）：`ci.yml` 新行在 CI 上暂不会执行；本地由 `workflows.test` + `evals/routing --selftest` 实跑覆盖。Actions 恢复后无需再改。

## 10. 已知限制

- **模型臂花费与样本**：6-case 最小实验单次 ≈$3.53（opus 默认模型 + 本机 233 个技能的系统提示）；n=1/用例，只回答「触发词四条 brief 都加载 100x、两条普通请求不误触」，不推断整体误触率。全量 10 条没跑（剩余 4 条：word-coupon、phrase-rounds、neg-explain、neg-commit，按需 `--runner claude` 补跑）。
- **斜杠命令不测**：`/100x-cook …` 由 CLI 展开进 prompt（探针：模型 thinking 写 "The user typed /100x-cook"），不经模型路由，不进模型臂。
- **test:fast 环境 flake**：第一轮的 `solo.test.mjs:447`（134 vs 1）单独复跑通过；本机并发负载是变量，非分支引入。终态见 §5 第三轮（1116 pass / 0 fail）。
- **「止于加载」的实现**：靠 `--max-turns 3` 截停（`error_max_turns`），不是首个 `Skill` 调用即杀进程；加载后模型还执行了一两轮（turns 4，事件 82–180）。要更干净需要流式读边杀进程，未实现（README 限制已如实写）。
- **设计稿待拍板**：`docs/plans/20270101/check-skills-技能预装审查-设计稿.md` 是三选一的可行性文档；若用户选「不做」，合并后可删；选 A/B 则另开实施（L2）。
- **`docs/plans/` 是新目录**：此前计划文档走 `docs/archive/plans/<date>/`（归档语义，prose lint 豁免）；本设计稿是待决策文档放 `docs/plans/20270101/`，会受 `validate --prose` 约束（已通过）。若提交惯例要求统一到 archive，合并时移动即可。
- **Critic**：首轮 Request Changes → 修复 `83ccec9` → 复验 **Approve**（新 MINOR N1/N2 已随 `2ff494c`/`a94bcc5`/`c50fbc2` 关闭）→ 记录见下节。

## 11. 复现命令速查（审计用）

全在 worktree 执行（`C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-codex-security-gap-batch`），零模型命令可随时重跑：

```bash
# 1) 路由评测：确定性自检（零模型零网络）—— 30 项 ok，selftest ok，exit 0
node evals/routing/run.mjs --selftest

# 2) 路由评测：离线演示两个方向（不调模型；fakes 把编造的 loaded 喂给 verdict）
node evals/routing/run.mjs --runner fake-ok     # 实测：10/10 routes ok
node evals/routing/run.mjs --runner fake-miss   # 实测：0/10 routes ok（全部被抓，如「a negative case loaded 100x」）

# 3) 文档/技能校验 —— validate ok. prose lint ok
node bin/100x.mjs validate --prose

# 4) lint 与相关测试 —— exit 0；14 pass / 0 fail
npx eslint .
node --test test/workflows.test.mjs

# 5) 全量快车道（约 7–18 分钟，视机器负载；本机高负载下实测 17.9 分钟）
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
```

合并预演在主仓执行：

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git merge-tree --write-tree --name-only feat/codex-security-gap-batch main
# 期望：只有一行 tree OID、exit 0、无冲突文件（当前实测见 §7）
```

模型臂（opt-in，花模型额度，默认模型 claude-opus-5，2027-01-01 实测 ≈$0.5/条）：

```bash
node evals/routing/run.mjs --runner claude --cases word-fix --out one.json
node evals/routing/run.mjs --runner claude --cases word-fix,neg-explain --out two.json
node evals/routing/run.mjs --runner claude --out evals/routing/results/<date>-claude.json   # 全量 10 条
```

---

## test:fast 终态 / Critic 记录

- **test:fast 终态**（第三轮，log `%TEMP%\routing-testfast-run3.log`）：`tests 1169 / pass 1116 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 1073824 ms`，**exit 0**。（第一轮 1 个 solo flake，单跑 42/42 通过；第二轮 848 条时被 20 分钟后台时限杀，无失败。）
- **Critic 记录**（只读子代理，审 `efed4e2..HEAD`，全程未改任何文件）：
  - **Round 1：Request Changes** — MAJOR-1「止于加载，不跑任务」与数据矛盾（6 run 全 `error_max_turns`、turns 4、事件 82–180）；MAJOR-2 负例在 CLI 缺失/超时/空流/缺 init 时假通过；MAJOR-3 对接文档 main 状态与 merge-tree、shortstat 过期（main 已前进）；MINOR-4 cases 来源表述不准；MINOR-5 文档占位悬空；MINOR-6 `ROUTING_CLAUDE_TIMEOUT` 缺头部、结果顶层 model null。6 条全部核实成立。
  - **修复**：`83ccec9`（`judge()` 有效性门 + 7 条 gate 断言 + 文案四处如实化 + 派生字段）+ 本更新提交（文档数字与记录）。
  - **Round 2（复验 `53d3ea9..83ccec9`）：Approve** — 原 6 条关闭（MAJOR-3/MINOR-5 记为「随文档更新提交补齐」的 NOTE）；新 MINOR **N1**（judge 未白名单 result subtype，`error_during_execution` 等仍可让负例通过）与 **N2**（main 合入 `100x-audit` 后「13 个技能 / 未合 main」口径过期）。两条已分别随 `2ff494c`（subtype 只认 `success`/`error_max_turns` + 2 条 selftest 断言 + 技能数改动态口径）与 `a94bcc5`/本提交（设计稿与文档改 14→15、audit 已合 main）关闭。
- 复验后实跑：`node evals/routing/run.mjs --selftest` → 30 项 ok（28 + 2 条 subtype 断言），`selftest ok`，exit 0；`npx eslint evals/routing` exit 0；`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
