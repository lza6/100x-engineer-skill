# feat/codex-security-gap-batch 对接合并文档

> 分支：`feat/codex-security-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-codex-security-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction）
> 基线：`main` @ `efed4e2`（2027-01-01，`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`）= merge-base = 分支创建时的 main HEAD
> 分支提交：`9989c78`（docs(rules)）→ `0ccaa7f`（feat(evals)）→ `21cdd2b`（docs(plans)）→ `53d3ea9`（对接合并文档）→ `83ccec9`（fix(evals)：关闭 Critic 首轮发现）→ `2ff494c`（fix(evals)：result subtype 门 + 技能数口径）→ `a94bcc5`（docs(plans)：audit 已合 main，技能数 14）→ `c50fbc2`（docs：对接文档更新，main 317ad35、终态与 Critic 记录）→ 本提交（对齐 main `5516b50`）
> 写入日期：2027-01-01
> 状态：**等待合并指令**（不 push、不合 main）

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-codex-security-gap-batch` 副本）
- 基线 / merge-base：`efed4e2`（= 分支创建时的 main HEAD）。分支存续期间 `main` 前进到 `5516b50`：另一会话先合 `feat/pstack-gap-batch`（`d4d2a05`，16:55）与台账（`63f4745`，17:25），再合 `feat/security-audit-mode`（`317ad35`，17:38，新增 `skills/100x-audit`，main 技能数 13 → 14），再修 `skills/100x/SKILL.md` 与 `plugins/100x` 副本各 6 行（`5516b50`，18:01）。与本分支 11 个文件无交叉，merge-tree 无冲突（见 §7）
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
| A1 | `evals/routing/`：cases + 确定性 selftest + claude runner；`node evals/routing/run.mjs --selftest` 全过 | 完成（21 项 ok） |
| A2 | 6-case 最小实验跑通并落结果文件 | 完成（6/6） |
| A3 | `evals/README.md` 总表 + 确定性/opt-in 约定；`ci.yml` 加一行 selftest | 完成 |
| A4 | `.agent/rules.md` 两条政策（≤6 行以内、改写不照抄） | 完成（+2 条 + 头部行） |
| A5 | 设计稿：含与 `100x-audit`（feat/security-audit-mode）的边界对账 + QA 期望表 + 三选一 | 完成 |
| A6 | `validate` / `validate --prose` / eslint / 相关测试 / test:fast | 完成：test:fast 终态 1169 tests / 1116 pass / 0 fail / 53 skip，exit 0（§5） |
| A7 | 独立 Critic 审查 | 完成：首轮 Request Changes（3 MAJOR + 3 MINOR）→ 修复 `83ccec9` → 复验（文末 Critic 记录） |
| A8 | 不 push、不合 main、不碰其它会话未提交改动 | 遵守 |

## 3. 改动总览

`git diff --shortstat efed4e2..c50fbc2`（含 Critic 修复与对接文档更新）：**11 files changed, 804 insertions(+), 1 deletion(-)**。本提交只再改本文件。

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
| merge-tree 预演 | `git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（main `efed4e2`） | tree `d8bb10a9be6daaa80c7e68cddfa29a7dcb3f97f7`，exit 0，无冲突文件 |
| 独立 Critic | 只读子代理审 `efed4e2..HEAD` | 首轮 **Request Changes**（3 MAJOR + 3 MINOR，均带 file:line 与证据）→ 修复 `83ccec9` → 复验结论见文末「Critic 记录」 |

**test:fast 三轮**（本机同时有并发会话跑任务，负载高）：

1. 第一轮（16:33 起）：1 个失败——`test/solo.test.mjs:447` `actual 134, expected 1`（子进程被信号终止的退出码）。单独复跑 `node --test test/solo.test.mjs`：**42/42 pass**。判定为高负载下的环境性 flake（既存现象，见 `.agent/memory/known-issues.md`；当时其它并发会话另起了大量 node 进程），与分支改动无关（分支不碰 `lib/`、`solo`）。
2. 第二轮：跑到 848 条时撞到 20 分钟后台时限被杀（机器负载所致），无失败记录。
3. 第三轮（终态，log 在 `%TEMP%\routing-testfast-run3.log`）：`tests 1169 / pass 1116 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 1073824 ms`（≈17.9 分钟），**exit 0**。

## 6. 合并步骤

1. 确认 main 仍为 `5516b50`（若再前进，重跑 §7 的 merge-tree 预演并按结果处理）。
2. `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/codex-security-gap-batch`
3. 无冲突（见 §7）。合并后复跑门禁：`node bin/100x.mjs validate --prose`；`node evals/routing/run.mjs --selftest`；`node evals/agentic/run.mjs --selftest`；`node --test test/workflows.test.mjs`；`npm run test:fast`（或 `test:changed`）。
4. 更新状态文件 `Codex安全参考的结果计划指南.md` 标「已合并」+ merge commit；归档时按既有惯例（`docs/archive/plans/20270101/`）。
5. 清理：`git worktree remove .worktrees/feat-codex-security-gap-batch`；`git branch -d feat/codex-security-gap-batch`。

## 7. 冲突预判

`git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（分支 `c50fbc2` × main `5516b50`）实测输出只有一行 tree OID `be9bbff3eed3454e5b52d6f819b385f18eb23836`（exit 0），**没有冲突文件**。分支存续期间 main 从 `efed4e2` 前进到 `5516b50`（feat/pstack-gap-batch 合并 `d4d2a05`、台账 `63f4745`、feat/security-audit-mode 合并 `317ad35` 新增 `skills/100x-audit`、router 修剪 `5516b50`）；main 侧改动（`skills/100x/SKILL.md`、`references/principles.md`、`plugins/100x/skills/100x/SKILL.md`、新技能等）与本分支 11 个文件无交叉。本提交只改本文件，不改变冲突结论。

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
- **Critic**：首轮 Request Changes → 修复 `83ccec9` → 复验 **Approve**（新 MINOR N1/N2 已随 `2ff494c`/`a94bcc5`/本提交关闭）→ 记录见下节。

---

## test:fast 终态 / Critic 记录

- **test:fast 终态**（第三轮，log `%TEMP%\routing-testfast-run3.log`）：`tests 1169 / pass 1116 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 1073824 ms`，**exit 0**。（第一轮 1 个 solo flake，单跑 42/42 通过；第二轮 848 条时被 20 分钟后台时限杀，无失败。）
- **Critic 记录**（只读子代理，审 `efed4e2..HEAD`，全程未改任何文件）：
  - **Round 1：Request Changes** — MAJOR-1「止于加载，不跑任务」与数据矛盾（6 run 全 `error_max_turns`、turns 4、事件 82–180）；MAJOR-2 负例在 CLI 缺失/超时/空流/缺 init 时假通过；MAJOR-3 对接文档 main 状态与 merge-tree、shortstat 过期（main 已前进）；MINOR-4 cases 来源表述不准；MINOR-5 文档占位悬空；MINOR-6 `ROUTING_CLAUDE_TIMEOUT` 缺头部、结果顶层 model null。6 条全部核实成立。
  - **修复**：`83ccec9`（`judge()` 有效性门 + 7 条 gate 断言 + 文案四处如实化 + 派生字段）+ 本更新提交（文档数字与记录）。
  - **Round 2（复验 `53d3ea9..83ccec9`）：Approve** — 原 6 条关闭（MAJOR-3/MINOR-5 记为「随文档更新提交补齐」的 NOTE）；新 MINOR **N1**（judge 未白名单 result subtype，`error_during_execution` 等仍可让负例通过）与 **N2**（main 合入 `100x-audit` 后「13 个技能 / 未合 main」口径过期）。两条已分别随 `2ff494c`（subtype 只认 `success`/`error_max_turns` + 2 条 selftest 断言 + 技能数改动态口径）与 `a94bcc5`/本提交（设计稿与文档改 14→15、audit 已合 main）关闭。
- 复验后实跑：`node evals/routing/run.mjs --selftest` → 30 项 ok（28 + 2 条 subtype 断言），`selftest ok`，exit 0；`npx eslint evals/routing` exit 0；`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
