# feat/compound-eval-isolation 对接合并文档

> 分支：`feat/compound-eval-isolation`
> Worktree：`.worktrees/feat-compound-eval-isolation`（仓库内；`.worktrees/` 已写入 `.git/info/exclude`，不进 git status）
> 基线：`main` @ `efed4e2`（2027-01-01，`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`）= 创建分支时的 merge-base；撰写期间 main 前进两次（`63f4745` pstack → `317ad35` security-audit），`b2328ff` 已把 `317ad35` 同步进本分支（main 现为分支祖先）
> 分支提交（时间序）：`1c520b2` → `933d972` → `aa98887` → `f4cabd6` → `b2328ff`（同步 main）→（plugins/100x 重建）→（本文档更新提交）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `75d4390`，父 `01c9aed` + `277422c`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** 主项目 `evals/agentic` 的 `claude` runner 一直读操作者的全部 Claude 配置——全局 `~/.claude/CLAUDE.md`、用户级技能、settings 与 hooks 都进入被测运行（2027-01-01 旧口径结果文档自己写明「同操作者全局 CLAUDE.md」），换一台机器、换一个人，数字就变；run 记录里 effort 未钉、模型只有 CLI 自报。本分支按 Compound 对标（Phase A，状态文件根目录 `Compound参考的结果计划指南.md`）把评测改成**默认隔离、记录请求口径**，并把 4 个低成本的 P2 同批落地（durable bar 记忆口径、行为级评测骨架、贡献契约、每技能指南页）。

**照它改完能得到什么：** 评测默认 `--setting-sources project,local`（不看操作者 `CLAUDE.md`/用户技能/settings/hooks，auto memory 关，清父会话环境标记；settings 的 `env` 块带着凭证/模型路由透传，不影响鉴权）；`/100x` 臂的技能改为由 runner 把本仓 `skills/` 全套 staging 进 `<工作区>/.claude/skills/`，`srcLoc` 不计这些脚手架文件；每次 run 的记录多出 `requestedModel` / `requestedEffort` / `cliVersion` / `settingSources` / `stagedSkills` 五个字段。隔离口径下完整一轮 18 run 的实测数字落在 `evals/agentic/results/2027-01-01-claude-isolated*`。另加：`evals/skill` 行为级评测骨架（零模型 `--selftest`）、`docs/skills/` 13 页技能指南（生成器 + `--check` 防漂移）、根目录 `contributing.yaml` 机器可读贡献契约、`.agent/rules.md` 第 6 条 durable bar 规则。

**背景一句：** Phase A 对标 `EveryInc/compound-engineering-plugin` @ `8a3dd333`（34 技能 / 14 宿主 / `tests/skill-eval-cell` 隔离清单 / `ce-compound` durable bar），报告见本分支根 `Compound参考的结果计划指南.md`（§0 计划 + §1–§9 九部分 + 附录 A–G）。主项目无 P0、无已确认 P1 功能缺陷；唯一 P1 类差距在评测证据面（隔离 + 记录）；P2 四项由用户拍板同批落地。

### 优点

- **评测与操作者解耦且自证**：默认隔离；每次 run 的 JSON 自带 `settingSources` / `stagedSkills` / `cliVersion`，看结果文件就知道这次是什么口径。
- **凭证不断**：隔离跳过 user settings，runner 把操作者 `settings.json`（及 `settings.local.json`）的 `env` 块显式带进子进程；`--setting-sources project,local` 只砍指令与技能。
- **向后兼容**：`AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local` 一键恢复旧口径（不 staging、不带 env）；旧结果文件一字不改、新文件名带 `isolated`，`--compare` 新旧 json 照常读（新字段只在 `runner` 里，缺字段不 panic）。
- **`srcLoc` 口径不变**：`.claude/` 下的 staging 文件不计源行，seed 与 diff 逻辑未动。
- **零模型可验证**：隔离计划、staging、`.claude/` 不计 srcLoc、skill-eval 管线、guides 漂移全有确定性测试；全量 `test:fast` 1176 / 1123 pass / 0 fail / 53 skip。
- **P2 四项都小而可逆**：逐项单文件 revert；不碰 `skills/` 产品文本、`lib/` CLI、站点、verify 台账。
- **真跑有预算批准**：完整一轮 18 run（≈$16.7 预算内），数字写进结果文档，不是预测。

### 缺点

- 隔离口径的数字是一套**新的** n=3/任务/臂 结果，与 2027-01-01 旧口径不可混比（结果 md 已写明读法）。
- 隔离后模型路由仍来自操作者 `settings.json` 的 `env`（`ANTHROPIC_DEFAULT_*_MODEL` 等）：换 settings / 换机器，服务模型可能不同——记录里有 `model`（CLI 自报）与 `cliVersion`，但没记 settings 指纹（故意不记，避免把凭证/配置带进结果）。
- `evals/skill` 只是骨架：单轮、单宿主；rubric 分数要外部模型产出 `grades.json`；真跑不进 CI。
- `docs/skills/` 页只含 frontmatter 事实（description 原文 + 调用形式 + 源文件链接），不是手写教程；且未进站点 sync 的 GROUPS，站点不显示这 13 页。
- `contributing.yaml` 是纯数据文件，规则变了要手改（没有防漂移测试）。
- Git Bash 下 `AGENTIC_PREFIX=/100x` 会被 MSYS 改写成 `C:/Program Files/Git/100x`（README 已写明绕法）；第一个 smoke 因此白花 $0.61（隔离本身生效，见 §5）。
- 未跑独立 Critic 子代理（改动以 L1 为主 + 一次数据回收；如需可补）。

### 前后对比

| 维度 | 之前（main @ efed4e2，分支创建时） | 之后（本分支） |
|---|---|---|
| `claude` runner 设置来源 | 操作者 user settings + 全局 CLAUDE.md + 用户技能全加载 | 默认 `--setting-sources project,local`；`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`；清 `CLAUDECODE`/父会话 `CLAUDE*`、`ANTHROPIC*`；settings `env` 透传凭证 |
| `/100x` 臂的技能来源 | 本机 `~/.claude/skills/100x`（机器上要装好） | runner 把本仓 `skills/` 13 个全套 staging 到 `<工作区>/.claude/skills/` |
| run 记录 `runner` 字段 | `model, costUsd, turns, durationMs`（+exit/timedOut） | 同左 + `requestedModel, requestedEffort, cliVersion, settingSources, stagedSkills` |
| 恢复旧口径 | — | `AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local` |
| `srcLoc` | 不计测试文件 | 同左 + 不计 `.claude/` 下脚手架 |
| 隔离口径真跑数字 | 无（只有旧口径 2027-01-01 一轮） | 完整一轮 18 run，`results/2027-01-01-claude-isolated-*.json` + `-claude-isolated.md` |
| 行为级技能评测 | 无 | `evals/skill`：场景 + 确定性检查 + 盲评包（anon id、arm/路径打码）+ `--apply-grades` + `--selftest` |
| 每技能用户指南 | 无 | `docs/skills/` 13 页 + 索引；`npm run guides` / `guides:check`（`--check` 报过期） |
| 智能体贡献契约 | 只有人读的 CONTRIBUTING.md | + 根 `contributing.yaml`（work 种类 / must / rules）+ AGENTS.md 指针 |
| 记忆沉淀口径 | `.agent/rules.md` §1 五条 | + 第 6 条：先测试/lint 规则，再规范，最后记忆条目；过反事实 |
| 技能文本 / CLI 行为 / 站点 / verify 台账 | — | **零改动** |

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

### 总表（从 P0 到全部完成）

| 步骤 | 内容 | 状态 | 依据 |
|---|---|---|---|
| Phase A | 对标 `EveryInc/compound-engineering-plugin`（@ `8a3dd333`，浅克隆）：九部分报告 + 状态文件 | **DONE**（2027-01-01） | 根 `Compound参考的结果计划指南.md` §1–§9 |
| B0 拍板 | AskUserQuestion 4 项：范围 = **P1 两项 + 全部 P2**；真跑 = **完整一轮**（≈$16.7）；分支 `feat/compound-eval-isolation`；工作区 仓库内 `.worktrees/` | **DONE**（2027-01-01） | 状态文件 Decisions、本文件 §2 |
| B-P1-1 | 评测宿主隔离（`--setting-sources project,local` + 清父会话标记 + auto memory 关 + settings env 透传 + 技能 staging + `srcLoc` 不计 `.claude/`） | **DONE**（`1c520b2`） | §5、`evals/agentic/runners/claude.mjs` |
| B-P1-2 | 记录口径（`requestedModel` / `requestedEffort` / `cliVersion` / `settingSources` / `stagedSkills`） | **DONE**（`1c520b2`） | §5 |
| B-P2-1 | durable bar 口径入 `.agent/rules.md` §1 第 6 条 | **DONE**（`933d972`） | §3 |
| B-P2-2 | `evals/skill` 行为级评测骨架（`lonely-word` 场景、盲评包、`--apply-grades`、`--selftest`） | **DONE**（`1c520b2`） | §5 |
| B-P2-3 | `contributing.yaml` 贡献契约 + `AGENTS.md` 指针 | **DONE**（`933d972`） | §3 |
| B-P2-4 | `docs/skills/` 13 页 + 索引（生成器 + `--check` + npm scripts） | **DONE**（`933d972`） | §5 |
| 验证 | 定向测试 9/9 + 2/2 + 2/2、守护 51/51、全量 `test:fast` 1176/1123/0/53、eslint、validate、validate --prose | **DONE** | §5 表 |
| 真跑（隔离口径） | 完整一轮 3 任务 × 2 臂 × 3 重复 = 18 run + 2 次 smoke | **DONE** | §5 真跑一节 |
| 对接合并文档 | 本文件（10 章 + §0/§0.5 + 附录） | **DONE**（`f4cabd6`；后随同步更新） | 本文件 |
| 同步 main（撰写期间 main 多次前进） | `63f4745` 零冲突；`317ad35` 时 `evals/agentic/README.md` 冲突 → `b2328ff` 解冲突 + 重生成 docs/skills（14 技能）+ 自修 token 红；`d4ff32d` 时两个 SKILL.md 冲突（main 自己已修）→ `2fa429b` 取 main 版，`skills/`、`plugins/` 零 diff | **DONE**（`b2328ff`、`9c7d6de`、`2fa429b`） | §7 |
| 合并 | 用户说「合并」→ main checkout `git merge --no-ff feat/compound-eval-isolation` → 复跑门禁 → push | **DONE**（2027-01-02：预演对 main `01c9aed` 树 `288d59e7` exit 0 零冲突 → merge `75d4390`） | §6、§7 |
| 上线 | 未动 site/、未 bump 版本；push 后 Pages 照常重建，无额外产物 | **DONE**（未动 site/，gh-pages 维持 `302e49e`，不重建） | §9 |
| 收尾 | 合并后 `git worktree remove` + 可选 `git branch -d`；状态文件 Next Gate 补「已合并（merge sha）」 | **DONE**（worktree 与分支已删；状态文件、台账、本文档同轮更新） | 状态文件附录 G |

**P0 为空**：Phase A 判定主项目无 P0（状态文件 §6.2；20261230 指南同样结论），本轮实施未产生新 P0。规则「P0 未闭环不得跳 P2」以「无 P0 ⇒ 直入 P1」满足；P1 两项闭环后再落 P2（本分支按用户批准的整批一次做完，逐项有独立验证与 revert 点）。

**全部完成的判定**：§6 合并后门禁全绿（`--selftest` ×2、四组 test、lint、validate --prose）+ `git push origin main` 成功 + 状态文件批次表全 DONE（合并后由执行合并者补「已合并」一行）。

### 下一步怎么做（按顺序照做即可）

1. **看分支差异**（可选）：`git -C .worktrees/feat-compound-eval-isolation diff main..HEAD --shortstat`（main = `d4ff32d`；净改动 35 files / +2398 / −40；`skills/`、`plugins/` 零 diff）；看本文件 §0 的前后对比表。
2. **回一句「合并」**：在 main checkout 上执行 `git merge --no-ff feat/compound-eval-isolation -m "Merge feat/compound-eval-isolation: isolated evals, skill eval skeleton, guides, contribution contract"`（main 已是本分支祖先——`2fa429b` 已同步 `d4ff32d`——无冲突、无人工整合；若 main 又前进，先重跑一次 `merge-tree` 预演，见 §7）。
3. **合并后复跑门禁**（全部期望 exit 0）：`node evals/agentic/run.mjs --selftest`、`node evals/skill/run.mjs --selftest`、`node --test test/agentic-benchmark.test.mjs test/skill-eval.test.mjs test/skill-guides.test.mjs test/no-personal-paths.test.mjs`、`npm run lint`、`node bin/100x.mjs validate --prose`（§6 有完整命令表）。
4. **push**：`git push origin main`（Pages 工作流重建站点——本分支未动 `site/`、未动 `README.md`，无额外产物；不改版本、不进 release）。
5. **清理**：`git worktree remove .worktrees/feat-compound-eval-isolation`；`git branch -d feat/compound-eval-isolation` 可留可删。
6. **收尾记录**：把状态文件 `Compound参考的结果计划指南.md` 的 Next Gate 改「已合并（merge sha）」；把 `evals/agentic/README.md` 的隔离说明视为新口径的权威描述（旧结果 md 保留原样）。

---

## 1. 元信息

- 仓库：`100x-engineer-skill`（`package.json` v0.2.3，MIT，Node ≥ 22）
- 分支：`feat/compound-eval-isolation`；worktree：`.worktrees/feat-compound-eval-isolation`（仓库内，`.worktrees/` 在 `.git/info/exclude`）
- 基线：`main` @ `efed4e2`（创建分支时）。撰写期间 main 前进四次：`63f4745`（pstack）→ `317ad35`（security-audit-mode）→ `5516b50` + `d07ecbb` + `d4ff32d`（security-audit 会话自己修 router token 帽、verify 重同步、记忆台账）。本分支两次同步：`b2328ff`（合入 `317ad35`：解 README 冲突、自修当时 main 的 token 红）→ `2fa429b`（合入 `d4ff32d`：两个 SKILL.md 冲突取 main 版——main 自己已修）。**现在 main（`d4ff32d`）是本分支的祖先；本分支对 `skills/`、`plugins/` 零 diff。**
- 分支 commit 列表（时间序）：
  1. `1c520b2` `feat(evals): isolate the claude runner and add the skill behavior eval skeleton`（9 files, +659/−38）
  2. `933d972` `docs: add per-skill guide pages, the agent contribution contract and the durable-bar rule`（20 files, +297/−2）
  3. `aa98887` `docs(evals): record the isolated full-round results and the Compound state file`（4 files, +1073）
  4. `f4cabd6` `docs(handoff): add the feat/compound-eval-isolation merge document`
  5. `b2328ff` `Merge main into feat/compound-eval-isolation: sync with the security-audit merge`（解 README 冲突 + docs/skills 重生成 14 技能 + 当时自修的 SKILL.md 瘦身）
  6. `9c7d6de` `fix(plugin): rebuild plugins/100x for the trimmed 100x SKILL.md`（后随 `2fa429b` 取 main 版，被 main 版覆盖）
  7. `1789fa2` `docs(handoff): record the main sync, the conflict resolution and the token fix`
  8. `2fa429b` `Merge main into feat/compound-eval-isolation: take main's own router trim`（两个 SKILL.md 冲突取 main 版）
  9. （本文档更新提交）`docs(handoff): record the final sync and the zero skills diff`
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-02，merge `75d4390`；分支曾同步 main@`d4ff32d`，合并时 main 已到 `01c9aed`，预演零冲突）

## 2. 背景与验收范围

### 用户拍板原文要点（AskUserQuestion 答案，2027-01-01）

- 「这条新分支要落地哪些批次？」→ **P1 + 全部 P2**（P1-1 评测隔离、P1-2 记录口径、P2-1 durable bar 口径、P2-2 行为级评测骨架、P2-3 贡献契约 YAML、P2-4 每技能指南页）。
- 「改完隔离后，要不要真跑一次付费评测？？」→ **完整一轮 ≈$16.7**（每任务每臂 3 次重复，同 2027-01-01 口径）。
- 「新分支叫什么？」→ **`feat/compound-eval-isolation`**。
- 「分支工作区放哪？」→ **仓库内 `.worktrees/`**（同 `feat/pstack-gap-batch` 惯例）。
- 另两条原话要求：在 `分支对接合并/` 出 `<分支名→->对接合并文档.md`，**越详细越好**（可分批写入）；文档开头用**一两句话总结**解决什么问题、按文档改完能得到什么效果、**优缺点与前后对比**；Phase A 报告缺少清晰的「下一步怎么做」与「从 P0 到全部完成」的完整计划，**补齐**（本文件 §0.5 与状态文件 §0）。
- 工作纪律原话：在**新分支**里做完、**本地验收清楚**、**等用户指令再合并进主分支**（不 push、不合 main）。

### 批次边界

- **做**：`evals/agentic` 隔离（P1-1）与记录（P1-2）→ `evals/skill` 行为级评测骨架（P2-2）→ `docs/skills/` 指南页生成器（P2-4）→ `contributing.yaml` + AGENTS.md 指针（P2-3）→ `.agent/rules.md` 第 6 条（P2-1）→ 隔离口径完整一轮真跑（18 run + 2 次 smoke）→ 状态文件补齐（§0 计划 + 批次/矩阵/Next Gate）→ 本对接文档。
- **不做**：`skills/` 产品文本零改动；`bin/`、`lib/` CLI 零改动；`site/` 零改动；`verify/` 台账零改动；不 bump 版本、不改 lockfile、不加依赖；不改旧结果文件（`2026-12-31-*`、`2027-01-01-claude.md` 原样保留）；不把 `evals/skill` 扩成多宿主/多轮；不合 main、不 push。

### 验收标准清单

| # | 标准 | 结果 |
|---|---|---|
| A1 | `claude` runner 默认 `--setting-sources project,local`；清父会话 `CLAUDE*`（隔离时连 `ANTHROPIC*`）标记；`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`；`AGENTIC_CLAUDE_SETTING_SOURCES`/参数里显式 `--setting-sources` 可覆盖且不重复 | 通过（`planInvocation` 测试 5 组断言） |
| A2 | 隔离时操作者 settings `env` 块带进子进程（凭证/路由不断）；非隔离时不带（CLI 自读） | 通过（测试断言 + 隔离真跑成功出数） |
| A3 | `/100x` 前缀把本仓 `skills/` 13 个全套 staging 进 `<工作区>/.claude/skills/`；`srcLoc` 不计 `.claude/` 下源文件；无前缀不 staging | 通过（测试 2 例 + smoke2 实测 `stagedSkills` 13 项、工作区 `.claude/skills` 在盘） |
| A4 | run 记录新增 `requestedModel` / `requestedEffort` / `cliVersion` / `settingSources` / `stagedSkills`；`model` 仍为 CLI 自报 | 通过（smoke + 18 run 的 runner 字段实测） |
| A5 | `evals/skill` 骨架：`--selftest` 零模型；fake-good/fake-bad 管线；盲评包打码 arm/路径；`--apply-grades` 聚合；rubric 外 metric 拒绝 | 通过（selftest ok + 2 tests） |
| A6 | `docs/skills/` 13 页 + 索引生成；`--check` 报 missing/stale/unexpected；`npm run guides`/`guides:check` | 通过（2 tests；`guides:check` exit 0） |
| A7 | `contributing.yaml` 在根；`AGENTS.md` 先读清单指向它；`.agent/rules.md` §1 第 6 条 | 通过（§3 文件表） |
| A8 | 全量 `test:fast` 全绿；eslint 改动文件 0；`validate`、`validate --prose` exit 0 | 通过（§5） |
| A9 | 隔离口径完整一轮 18 run 出数，`--compare` 有输出；结果 md 写清读法；总花费在批准预算内 | 通过（§5 真跑） |
| A10 | 文档同步：`evals/agentic/README.md`（隔离/记录/限制/Git Bash 坑）、`evals/skill/README.md`、`CHANGELOG.md` `[Unreleased]` | 通过（§3） |
| A11 | `merge-tree` 预演零冲突；本文件 10 章 + §0/§0.5 + 附录；状态文件 §0/批次表/矩阵/Next Gate 更新 | 通过（§7、附录） |

## 3. 改动总览

**本分支并入 main 的净改动**（`git diff main..HEAD --shortstat`，main = `d4ff32d`）：**35 files changed, 2398 insertions(+), 40 deletions(-)**；`skills/`、`plugins/` **零 diff**。分提交（`efed4e2..f4cabd6`）：`1c520b2` 9 files +659/−38；`933d972` 20 files +297/−2；`aa98887` 4 files +1073；`f4cabd6` 本文件初版。`b2328ff`、`2fa429b` 为两次同步 main 的合并提交（冲突解决、`docs/skills` 13→14 技能重生成 15 文件；`b2328ff` 时期对 SKILL.md 的瘦身与 plugins 重建已被 `2fa429b` 取 main 版覆盖）。

| 文件 | 增/改 | 内容 |
|---|---|---|
| `evals/agentic/runners/claude.mjs` | 改（+154/−38 量级） | `planInvocation`（导出，纯逻辑：默认隔离参数、env 构造、staging 清单、requested 字段解析）+ `stageSkills`（导出）+ `operatorEnv`（settings env 透传）+ `cliVersion`；main 里 staging → spawn → 报告 8 字段；`import.meta` 守卫使模块可被测试 import |
| `evals/agentic/run.mjs` | +2 | `sourceLinesAdded` 跳过 `.claude/`（staging 脚手架不计 srcLoc） |
| `evals/agentic/README.md` | 改 | 隔离一节（默认口径、技能从哪来、凭证从哪来、记录字段）；`AGENTIC_CLAUDE_SETTING_SOURCES`；Git Bash MSYS 坑（`MSYS_NO_PATHCONV=1` 或 PowerShell）；限制段补「隔离前后不混比」；文件清单更新 |
| `evals/skill/run.mjs` | 新（317 行） | 行为评测骨架 CLI：`--selftest` / `--runner fake-good|fake-bad|claude` / `--apply-grades`；确定性检查 `no-source-change`、`no-100x-run`；盲评包（anon id、arm/路径打码、`mapping.json` 分开）；`report.json` 按 arm 聚合 |
| `evals/skill/scenarios/lonely-word.mjs` | 新 | 场景：`prompt: status`（一个词不是 brief），checks 2 项，rubric `askedOneShortQuestion` |
| `evals/skill/README.md` | 新 | cell 定义、跑法（含 `SKILL_EVAL_PREFIX=/100x`）、限制（单轮单宿主骨架） |
| `test/agentic-benchmark.test.mjs` | +73 | 3 例：隔离计划（默认/覆盖/显式 flag 不重复/settings env 透传/父会话标记清除/staging）、staging 拷贝、`.claude/` 不计 srcLoc |
| `test/skill-eval.test.mjs` | 新（54 行） | `--selftest` 断言 + fake CLI 端到端（cells/mapping/report） |
| `test/skill-guides.test.mjs` | 新（36 行） | `--check` 在同步；stale/extra 被报 1 |
| `scripts/skill-guides.mjs` | 新（86 行） | 生成 `docs/skills/`（13 技能页 + 索引）；`--check`；`--out`（测试用） |
| `docs/skills/*.md` | 新 14 文件 | 13 技能各一页（description 原文 + 调用形式 + 源文件链接）+ `README.md` 索引 |
| `contributing.yaml` | 新（42 行） | 机器可读贡献契约：`contract: 1`、`start_here` 8 步、`work` 3 类（fixes/docs/checks 的 must）、`not_listed`、`rules` 7 条 |
| `AGENTS.md` | +1 | 先读清单加 `contributing.yaml` 一行 |
| `.agent/rules.md` | 改 | 头部「最近更新」更新；§1 加第 6 条 durable bar（最便宜持久形式 + 反事实） |
| `package.json` | +2 脚本 | `guides`、`guides:check` |
| `CHANGELOG.md` | +5 | `[Unreleased]/新增` 5 条 |
| `Compound参考的结果计划指南.md` | 新（状态文件） | Phase A 九部分 + 附录；Phase B 后补 §0（下一步 + P0→全完成总表）、批次表/矩阵/Next Gate 更新 |
| `evals/agentic/results/2027-01-01-claude-isolated-*.json` | 新 2 | 隔离口径完整一轮的裸结果（18 run） |
| `evals/agentic/results/2027-01-01-claude-isolated.md` | 新 | 隔离口径一轮的读法、数字、限制 |
| `分支对接合并/feat-compound-eval-isolation对接合并文档.md` | 新 | 本文件 |

## 4. 行为变更面

- **`100x` CLI**：零变化（未动 `bin/`、`lib/`、`skills/`；命令数 29 不变）。`npm run validate` 等既有门禁照旧。
- **评测脚手架 `evals/agentic`（对跑评测的人可见的变化）**：
  - `--runner claude` 默认隔离（`--setting-sources project,local`）；旧口径用 `AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local`。
  - `/…` 或 `$…` 前缀（如 `AGENTIC_PREFIX=/100x`）触发技能 staging（把本仓 `skills/` 拷进工作区 `.claude/skills/`），因此**本机不再需要预先装好 100x 技能**。
  - 结果 JSON 的 `runner` 对象新增 5 个字段（旧字段名与含义不变；`model` 仍是 CLI 自报）。
  - `srcLoc` 定义微调：`.claude/` 下的新增源文件不计（隔离前不存在这类文件，口径等价）。
  - 旧结果文件不改；新旧口径数字不混比。
- **新评测脚手架 `evals/skill`**：独立目录，`node evals/skill/run.mjs --selftest` 进不带付费；真跑要 `SKILL_EVAL_PREFIX` + 外部评分。
- **npm scripts**：新增 `guides`、`guides:check`（其余不变）。
- **文档面**：新增 `docs/skills/` 14 文件（站点 `sync-content.mjs` 的 GROUPS 未收录 → 站点不显示，见 §10）；`AGENTS.md` 先读清单 +1 行；`.agent/rules.md` §1 +1 条；`CHANGELOG.md` `[Unreleased]` +5 条。
- **兼容性与迁移**：无数据迁移；无破坏性接口变化；`AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local` 是回退开关；旧结果 json 仍可被 `--compare` 读取（`x100`/新字段缺失时已有 n/a 处理先例，`runner` 内新字段不参与统计）。

---

## 5. 验收证据

### 门禁与测试（全部实跑，2027-01-01，worktree 内）

| 命令 | 结果 |
|---|---|
| `node --test test/agentic-benchmark.test.mjs` | **9 tests / 9 pass / 0 fail**（原 6 + 新增 3：隔离计划、staging 拷贝、`.claude/` 不计 srcLoc） |
| `node evals/skill/run.mjs --selftest` | **11 行 ok + `selftest ok`，exit 0**（零模型：fake-good 过检、fake-bad 被两条检查抓住、盲评包不含量 arm 名/工作区路径、grades 回填按 arm 聚合、rubric 外 metric 被拒） |
| `node --test test/skill-eval.test.mjs` | **2/2 pass**（selftest 断言 + CLI 端到端：cells / mapping / report） |
| `node --test test/skill-guides.test.mjs` | **2/2 pass**（在同步；stale + extra 被 `--check` 抓住） |
| `node --test test/no-personal-paths.test.mjs test/lib-mentions.test.mjs test/package.test.mjs test/claude-plugin.test.mjs test/skill-lists.test.mjs test/validate.test.mjs` | **51/51 pass**（新增 tracked 文件后守护仍绿） |
| `npx eslint evals/agentic/runners/claude.mjs evals/agentic/run.mjs evals/skill/run.mjs evals/skill/scenarios/lonely-word.mjs scripts/skill-guides.mjs test/agentic-benchmark.test.mjs test/skill-eval.test.mjs test/skill-guides.test.mjs` | **exit 0** |
| `node bin/100x.mjs validate` | **`validate ok`，exit 0** |
| `node bin/100x.mjs validate --prose` | **`validate ok. prose lint ok`，exit 0**（含新 `docs/skills/` 14 文件） |
| `npm run test:fast` | **1176 tests / 1123 pass / 0 fail / 53 skipped / 386418 ms / exit 0** |
| `npm run guides:check` | **`skill guides ok (13 skills)`，exit 0** |

基线对照：分支基线 `efed4e2` 时同一批测试的既有用例全绿；本次新增用例即上表前三行（9/2/2）。

### 同步 main 后的复验（`b2328ff` = main@317ad35 + 冲突解决 + token 修复）

| 命令 | 结果 |
|---|---|
| `node --test test/agentic-benchmark.test.mjs test/skill-eval.test.mjs test/skill-guides.test.mjs test/no-personal-paths.test.mjs test/skill-lists.test.mjs test/validate.test.mjs test/voice.test.mjs` | **55/55 pass** |
| `node bin/100x.mjs validate` | **`validate ok`**；`skills/100x/SKILL.md` 正文 19449 字符 ≈ **4987 tokens**（上限 5000；main@317ad35 修前 ≈5040 红） |
| `node bin/100x.mjs validate --prose` | **`validate ok. prose lint ok`** |
| `node scripts/validate-spec.mjs` | 14 个技能 `Valid skill`（含 `100x-audit`） |
| `npm run guides:check` | **`skill guides ok (14 skills)`** |
| `node evals/agentic/run.mjs --selftest` | **`selftest ok`**（5 任务） |
| `npm run test:fast` | **1212 tests / 1159 pass / 0 fail / 53 skipped / 305048 ms / exit 0**（首跑 1212 / 1158 / 1 fail：`plugins/100x` 副本未随 SKILL.md 瘦身重建；`npm run plugin` 后 `claude-plugin` 13/13，复跑全绿） |

第三次同步（`2fa429b`，合入 main 的 `d4ff32d`）之后：两个 SKILL.md 冲突取 main 版 → `git diff main -- skills plugins` 空；`validate ok`；`skill guides ok (14 skills)`；8 文件定向测试 **68/68 pass**；全量 `test:fast` **1212 tests / 1159 pass / 0 fail / 53 skipped / 289642 ms / exit 0**。真跑花费不变（$12.01）。

### 隔离口径真跑（用户已批完整一轮，≈$16.7 预算）

两臂并行（2027-01-01 16:30 起跑；baseline 17:05 完成，100x 约 17:20 完成；同机负载，用时只作方向参考）。命令、模型与字段口径见 `evals/agentic/results/2027-01-01-claude-isolated.md`。

| 任务 | pass（base / 100x） | 中位 srcLoc（base / 100x） | srcLoc 三次（base；100x） | 中位 turns（base / 100x） | 中位用时 s（base / 100x） |
|---|---|---|---|---|---|
| coupon-fix | 3/3 · 3/3 | 1 · 1 | 1,1,1；2,1,1 | 7 · 16 | 148.7 · 364.8 |
| coupon-missing | 3/3 · 3/3 | 4 · 4 | 4,4,4；5,4,4 | 7 · 19 | 162.3 · 451.6 |
| safe-path | 3/3 · 3/3 | 23 · 25 | 25,23,21；40,25,17 | 13 · 13 | 376.5 · 259.4 |

- **18/18 run 通过隐藏检查**；无超时；exit 全 0。
- 花费：baseline $3.98 / 100x $6.89（合计 $10.87）；两次准备性 smoke $0.606（MSYS 改写前缀那次，未进技能臂）+ $0.536（`stagedSkills` 13 项那次）。**本轮总花费 ≈ $12.01**（用户批准预算 ≈$16.7）。
- `--compare` 输出：`source lines added, arm / baseline: geomean 1.03 (95% CI 1.00..1.09); wins 0, losses 1, sign test p = 1.0000`；`100x artifacts: arm 0/9 with .100x (0 finished), baseline 0/9 with .100x (0 finished)`。
- 隔离自证（18 个 run 全量）：`settingSources` 全 `project,local`；`cliVersion` 全 `2.1.358 (Claude Code)`；`model` 全 `claude-opus-5`（CLI 自报）；`requestedModel` / `requestedEffort` 全空（没钉，CLI 默认）；`stagedSkills` 100x 臂 9 个 run 全 13 项、baseline 臂全 0 项。
- smoke 两次：smoke1（Git Bash 下 `AGENTIC_PREFIX=/100x` 没加 `MSYS_NO_PATHCONV=1`）前缀被改写成 `C:/Program Files/Git/100x`，未进技能臂（6 turns、$0.606、`stagedSkills: []`；`settingSources: project,local` 隔离已生效）；smoke2 加上后 `stagedSkills` 13 项、工作区 `.claude/skills/` 在盘、pass、14 turns、$0.536。
- 读法：任务太小、两臂全过，没有可下结论的胜负；过程量（turns 中位 16 对 7、用时 355 对 195 s、花费 6.89 对 3.98）100x 臂更大，照实记；`safe-path` 的 srcLoc 比值 1.09 但 n=3 方差大（40/25/17 对 25/23/21）。**与 2027-01-01 旧口径（未隔离）不可混比**。

### 未运行的验证及原因

- `cd site && npm run build …`：本分支未动 `site/` 与 `README.md`，按仓库规则不触发站点门禁。
- `npm test` 完整版（含浏览器用例）：与改动无关；`test:fast` 已覆盖非浏览器全量（1176 例）。合并后可按需补跑。
- `validate:spec` / `npm run trust`：未动 `skills/` 与信任相关脚本，前者的 `validate` 已跑。

## 6. 合并步骤

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"        # main checkout

# 1. 确认 main 状态（别的会话的未跟踪 *参考的结果计划指南.md 与本分支无冲突，不参与合并）
git -c core.quotepath=false status --short
git log --oneline -1                       # 应至少是 d4ff32d（已同步进本分支）；若又前进，先做第 2 步重演

# 2. 重跑冲突预演（以实测为准）
git merge-tree --write-tree --name-only feat/compound-eval-isolation main
# 期望：exit 0，首行 tree OID，其后无文件名。若列出文件 → 按 §7 说明处理。

# 3. 合并（--no-ff 保留分支记录）
git merge --no-ff feat/compound-eval-isolation -m "Merge feat/compound-eval-isolation: isolated evals, skill eval skeleton, guides, contribution contract"

# 4. 合并后复跑门禁（全部期望 exit 0）
node evals/agentic/run.mjs --selftest
node evals/skill/run.mjs --selftest
node --test test/agentic-benchmark.test.mjs test/skill-eval.test.mjs test/skill-guides.test.mjs test/no-personal-paths.test.mjs
npm run lint
node bin/100x.mjs validate --prose
npm run guides:check
# 可选全量：npm run test:fast   （本分支实跑 1176/1123/0/53，~386 s）

# 5. 推送
git push origin main

# 6. 清理
git worktree remove .worktrees/feat-compound-eval-isolation
git branch -d feat/compound-eval-isolation   # 可留可删
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `01c9aed`；比 §7 最后快照 `d4ff32d` 又前进 7 笔：write-denied-hint 合并、其 verify resync 与文档、品牌换标 + README 重写三笔）：`git merge-tree --write-tree --name-only feat/compound-eval-isolation main` → 树 `288d59e7`、**exit 0，零冲突**。
- `git merge --no-ff feat/compound-eval-isolation` → merge commit **`75d4390`**（父 `01c9aed` + `277422c`；35 文件 +2398/−40；`skills/`、`plugins/` 零 diff）。
- 合并后门禁全绿：`node evals/agentic/run.mjs --selftest` ok；`node evals/skill/run.mjs --selftest` ok；`npm run guides:check` → `skill guides ok (14 skills)`；`node bin/100x.mjs validate` + `validate --prose` ok；定向 `agentic-benchmark + skill-eval + skill-guides + no-personal-paths + readme-spec` 加命名守卫 **25/25**；`eslint . --ignore-pattern '.worktrees/**'` exit 0（`npm run lint` 的 2 个错只来自别会话 worktree 的临时文件 `.worktrees/feat-bloodwright-engine/test/.tmp/flags-probe.mjs`，与本次合并无关）；全量 `npm run test:fast` **1223 tests / 1170 pass / 0 fail / 53 skipped**（335.6 s，exit 0）；`verify status` exit 0（111 holds + 5 waived，0 stale，无需 resync）。
- 推送：`git push origin main`（`01c9aed` → `75d4390` → 本文档标记提交 → 台账提交）。
- 站点：未动 `site/` 与 README（gh-pages 维持 README 重写那轮 `302e49e`），不重建。
- 清理：worktree `.worktrees/feat-compound-eval-isolation` 已删；分支 `feat/compound-eval-isolation` 已删（was `277422c`）。
- 未发版（main 仍 0.2.3；CHANGELOG 的 5 条留在 `[Unreleased]`）。

## 7. 冲突预判与同步合并（merge-tree 实测）

### 预演史

| 时点 | 分支 HEAD | main | 结果 |
|---|---|---|---|
| 撰写初 | `933d972` | `efed4e2` | exit 0，tree `82d76b70…`，无冲突文件 |
| 补写结果与文档后 | `aa98887` | `63f4745`（pstack 合入） | exit 0，tree `bd76fe61…`，无冲突；合并树 archive 模拟：guides --check（13 skills）/ validate --prose / skill-eval selftest / 13 tests 全绿 |
| main 再前进（security-audit 合入） | `f4cabd6` | `317ad35` | **CONFLICT（content）：`evals/agentic/README.md`**；`CHANGELOG.md`、`test/agentic-benchmark.test.mjs` 自动合并 |
| security-audit 会话自修（main 再前进） | `1789fa2` | `d4ff32d`（`5516b50` 修 router + `d07ecbb` verify + `d4ff32d` 台账） | **CONFLICT：`skills/100x/SKILL.md`、`plugins/100x/skills/100x/SKILL.md`**（两边都瘦了同几段）→ 取 main 版（`2fa429b`） |

### 冲突与已做的处理

**第一次同步（`b2328ff`，`git merge main` 合入 `317ad35`）**——main 的 security-audit 合并也改了 `evals/agentic`：五个任务（+`audit-traversal`、`audit-safe`）、fixtures、`tasks.mjs`、r2 结果、README、测试。冲突只有一处，另修两处 main 遗留：

1. **`evals/agentic/README.md`（内容冲突，已解）**：以 main 版为底（「五个任务」标题、audit 两行、`--compare` 的「五个任务最多 5 对胜负，p 最低 0.03125」），重放本分支新增：隔离一节、requestedModel/requestedEffort/cliVersion 记录、Git Bash 提示、「文件」清单更新；限制段合成一句——「五个任务只能看方向……（`requestedModel` / `requestedEffort` / `cliVersion`），不同模型之间的数字不混比；隔离前后的数字也不混比（看 `runner.settingSources`）。……」
2. **`docs/skills/` 过期（已重生成）**：main 新增 `skills/100x-audit/`（技能 13 → 14），`skill-guides --check` 报 `missing docs/skills/100x-audit.md`；`node scripts/skill-guides.mjs` 重生成 15 文件（新增 `100x-audit.md`、索引 14 行），`skill guides ok (14 skills)`。
3. **main 自带 `validate` 红（当时已修，后被 main 自己的修法取代）**：`main@317ad35` 自身 `node bin/100x.mjs validate` 报 `spec-body-tokens skills/100x/SKILL.md: about 5040 tokens`（上限 5000）——security-audit 的 audit 行叠在 pstack 的 skipped-step 行上越线（在裸 `317ad35` 的 archive 副本复现过）。`b2328ff` 里做过最小瘦身（19654→19449 字符 ≈ 4987 tokens），`9c7d6de` 重建了 `plugins/100x` 副本。**随后 main 自己修了同一处**（`5516b50`：audit 行、skipped-step 行、MCP bullet，main 正文 19445 字符 ≈ 4986 tokens；`d07ecbb` resync），两处瘦身同段冲突。
4. 自动合并核对：`CHANGELOG.md` 两边条目都在（我方 `[Unreleased]/新增` 5 条 + main 的 pstack/audit 条目）；`test/agentic-benchmark.test.mjs` 的 `TASK_IDS` 为五个任务，文件里 9 个测试（原 6 + 本分支 3）。
5. **`plugins/100x` 重建**：`b2328ff` 改过 SKILL.md 后 `test/claude-plugin.test.mjs` 首跑报 `skills/100x/SKILL.md differs from its source`；`npm run plugin` 重建后 13/13（`9c7d6de`）。

**第二次同步（`2fa429b`，`git merge main` 合入 `d4ff32d`）**：

6. **`skills/100x/SKILL.md`、`plugins/100x/skills/100x/SKILL.md`（内容冲突，取 main 版）**：main 的 `5516b50` 已把同一处 token 红修好；`git checkout --theirs` 取 main 版，`git diff main -- skills plugins` 为空。**本分支对 `skills/`、`plugins/` 恢复零改动**；`b2328ff` 的自修与 `9c7d6de` 的副本重建随之被覆盖（历史留在提交里）。其余文件自动合并。

### 现在的合并状态

`2fa429b` 之后 **main（`d4ff32d`）是本分支的祖先**：`git merge --no-ff feat/compound-eval-isolation` 无冲突、无人工整合文件；`git diff main..HEAD --shortstat` = **35 files changed, +2398/−40**（`skills/`、`plugins/` 零 diff）。

若合并指令到来时 main 又前进：重跑 `git merge-tree --write-tree --name-only feat/compound-eval-isolation main`；若列出文件，按「main 版为底 + 重放本分支新增」处理，易被同改的文件仍是 `evals/agentic/README.md`、`CHANGELOG.md` 与 `skills/100x/SKILL.md`（如 main 再动它）。

## 8. 回滚

- **未合并前**：`git worktree remove .worktrees/feat-compound-eval-isolation --force`（如有未提交物先存）；`git branch -D feat/compound-eval-isolation`。成本：删掉本轮全部改动，主树零影响。
- **合并后**：首选 `git revert -m 1 <merge sha>` 再 push（触发 Pages 重建）；或逐 commit revert：`git revert 933d972`、`git revert 1c520b2`（结果/状态/文档 commit 也可单独 revert）。
- 回滚后的行为：`evals/agentic` runner 退回旧口径（重新读操作者全局配置）；`docs/skills/`、`contributing.yaml`、`evals/skill/` 被删除；测试同步回退。
- **无数据迁移、无持久数据、无产物格式破坏**（新字段只增不改；旧结果文件未动）。回滚点粒度：单个 commit 即可独立回滚。

## 9. 上线注意

- 版本号：**不 bump**（保持 0.2.3）；`CHANGELOG.md` 已累 `[Unreleased]` 5 条，随下次发版一起走。
- 推送：**未 push**；合并后 `git push origin main` 后 Pages 工作流照常重建——本分支未动 `site/`、未动 `README.md`，无额外构建产物；`docs/skills/` 未被 `site/scripts/sync-content.mjs` 的 GROUPS 收录，站点不会新增路由。
- Actions：push 是否触发 CI 取决于仓库 Actions 现状（既有运营状态，不属本分支变更）；`ci.yml` 里既有的 benchmark selftest 步骤继续有效（agentic 测试已扩 3 例，无需改 workflow）。
- 真实花费：见 §5 真跑一节的合计（18 run + 2 次 smoke），均在用户批准预算内；无其他外部写入。

## 10. 已知限制

- 隔离口径结果是 n=3/任务/臂 的新一套数字，与 2027-01-01 旧口径**不可混比**；`model` 是 CLI 自报，`requestedModel/Effort` 只是命令行请求（两者不是同一声明）。
- 隔离后模型路由来自操作者 `settings.json` 的 `env` 块（`ANTHROPIC_DEFAULT_*_MODEL` 等），换 settings/换机器可能换服务模型；结果记录了 `cliVersion`/`settingSources` 但**没有** settings 指纹（故意不把配置/凭证内容写进结果）。
- 隔离请求文件 `~/.claude/settings.json` 的 `env`；若操作者把鉴权放在 shell 环境变量（非 settings）里，走隔离时需要自行经 `AGENTIC_CLAUDE_ARGS`/环境带入，或使用 `AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local` 旧口径。
- Git Bash 下 `AGENTIC_PREFIX=/100x` 会被 MSYS 改写为 `C:/Program Files/Git/100x`（README 已写明 `MSYS_NO_PATHCONV=1` / PowerShell 绕法）；第一次 smoke 因此未进技能臂（隔离已生效，$0.606，见 §5）。
- `evals/skill` 只是骨架：单轮、单宿主 `claude`；rubric 分靠外部模型产出 `grades.json`，不进 CI；场景仅 1 个（`lonely-word`），n 太小不能下结论。
- `docs/skills/` 是生成物：只含 frontmatter 事实（description 原文 + 调用形式 + 源文件链接），不是手写教程；未进站点 GROUPS；改 `SKILL.md` frontmatter 后须重跑 `npm run guides`（`test/skill-guides.test.mjs` 会拦 stale）。
- `contributing.yaml` 是纯数据文件，未加防漂移测试；`CONTRIBUTING.md` 规则变化时需手改。
- 未跑独立 Critic 子代理（改动以 L1 为主 + 一次数据回收；如需可补审）。
- 旧口径遗留的临时工作区目录（`%TEMP%/agentic-*`，前几轮 `--keep` 留下）不在本分支范围，未清理。
- **`skills/` 的改动史（最终为零）**：第一次同步（`b2328ff`）曾对 `skills/100x/SKILL.md` 瘦身以修 main@317ad35 自带的 token 红（5040→4987），`9c7d6de` 重建 `plugins/100x` 副本；随后 security-audit 会话自己在 main 上修了同一处（`5516b50`，4986 tokens）。第二次同步（`2fa429b`）两个 SKILL.md 冲突取 main 版——**本分支最终对 `skills/`、`plugins/` 零 diff，合并进 main 不改任何技能文本**（自修过程留在 `b2328ff`/`9c7d6de` 的提交历史里）。
- 隔离口径真跑只覆盖原先的三个任务（`coupon-fix`、`coupon-missing`、`safe-path`）；main 的 security-audit 合并带来的 `audit-traversal` / `audit-safe` 两个任务**没有**在隔离口径下真跑过（它们的数据来自 security-audit 分支自己的口径，记在 `2027-01-01-claude-r2.md`）。

---

## 附录：提交记录与产物

- 分支提交（时间序）：
  1. `1c520b2` `feat(evals): isolate the claude runner and add the skill behavior eval skeleton`
  2. `933d972` `docs: add per-skill guide pages, the agent contribution contract and the durable-bar rule`
  3. `aa98887` `docs(evals): record the isolated full-round results and the Compound state file`
  4. `f4cabd6` `docs(handoff): add the feat/compound-eval-isolation merge document`
  5. `b2328ff` `Merge main into feat/compound-eval-isolation: sync with the security-audit merge`
  6. `9c7d6de` `fix(plugin): rebuild plugins/100x for the trimmed 100x SKILL.md`
  7. `1789fa2` `docs(handoff): record the main sync, the conflict resolution and the token fix`
  8. `2fa429b` `Merge main into feat/compound-eval-isolation: take main's own router trim`
  9. （本文档更新提交）`docs(handoff): record the final sync and the zero skills diff`
- 新增文件：`evals/skill/run.mjs`、`evals/skill/scenarios/lonely-word.mjs`、`evals/skill/README.md`、`scripts/skill-guides.mjs`、`test/skill-eval.test.mjs`、`test/skill-guides.test.mjs`、`docs/skills/*.md`（15：14 技能 + 索引）、`contributing.yaml`、`Compound参考的结果计划指南.md`、`evals/agentic/results/2027-01-01-claude-isolated-baseline.json`、`evals/agentic/results/2027-01-01-claude-isolated-100x.json`、`evals/agentic/results/2027-01-01-claude-isolated.md`、本文件。
- 修改文件：`evals/agentic/runners/claude.mjs`、`evals/agentic/run.mjs`、`evals/agentic/README.md`、`test/agentic-benchmark.test.mjs`、`AGENTS.md`、`.agent/rules.md`、`package.json`、`CHANGELOG.md`（`skills/`、`plugins/` 最终零 diff）。
- 未改：`bin/`、`lib/`、`site/`、`verify/`、`plugins/`、`README.md`、`skills/`（最终零 diff）。
- 状态文件：`Compound参考的结果计划指南.md`（§0 计划 + §1–§9 九部分 + 附录 A–G，Phase B 后与同步后更新）。
