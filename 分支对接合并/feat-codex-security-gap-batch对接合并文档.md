# feat/codex-security-gap-batch 对接合并文档

> 分支：`feat/codex-security-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-codex-security-gap-batch`（根与 `site/` 的 `node_modules` 为指向主工作区的 Junction）
> 基线：`main` @ `efed4e2`（`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`）= 分支创建时的 main HEAD、分支 merge-base
> 分支提交：`9989c78`（docs(rules)）→ `0ccaa7f`（feat(evals) 路由评测）→ `21cdd2b`（docs(plans) check-skills 设计稿）→ `53d3ea9`（对接合并文档初版）→ `83ccec9`（fix(evals)：关闭 Critic 首轮发现）→ `2ff494c`（fix(evals)：result subtype 门 + 技能数口径）→ `a94bcc5`（docs(plans)：audit 已合 main，技能数 14）→ `c50fbc2`（docs：对接文档更新）→ `75e5e93`（docs：对齐 main 5516b50）→ `55b40dd`（docs：补 §0 一两句话 + §0.5 计划 + §11 速查）→ `aaeef93`（Merge main into branch：并入 main@d07ecbb）→ `580e751`（feat(skill)：`100x-check-skill` 独立技能 + 全套登记，B-P2-1 选 A）→ `a5e0b73`（feat(evals)：check-skill QA 靶子 5 个）→ `b5021b2`（fix：关闭 Critic Round 3 的 6 条 MINOR/NOTE）→ 本提交（对接文档重写：B-P2-1 已实施、数字对齐 main `b935e19`、Critic Round 3 记录）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `8f6f3d6`，父 `5a4fc9f` + `f72b2f6`）；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/codex-security-gap-batch` 分支（openai/codex-security 对标后的三批）的交接与合并说明书。分支做了四件事：给 100x 加**第一套「技能路由」行为评测**（10 条用例 + 零模型 selftest + opt-in 模型臂，最小实验 6/6）；把两条治理条款写进 `.agent/rules.md`；把「技能预装安全审查」从设计稿（B-P2-1）推进到**用户拍板选 A、已实现的独立技能 `100x-check-skill`**（含 5 个合成靶子的 QA 期望表）；并补齐了新增技能的全套登记（路由器/README/预算/策略/插件副本/计数/测试）。

**照它做完（合并 + 复跑门禁）能得到什么：** 技能的 `description` 第一次有了行为级回归网（改路由描述，`evals/routing --selftest` 在 CI 兜底，`--runner claude` 按需实测）；`100x-check-skill` 上线——装第三方技能包前可以叫一份只读审查，给 PASS/REVIEW/BLOCK/INCOMPLETE 判定与文件行证据；`.agent/rules.md` 多两条可执行条款（公共 CLI 面 = 公共 API；不做投机性防御）；技能数 14 → 15，所有清单/计数/测试/插件副本同步到位。CLI 命令、依赖、配置零变化。

### 前后对比

| 维度 | 合并前（main @ `b935e19`） | 合并后（本分支） |
|---|---|---|
| 技能路由的行为评测 | 无；只有静态名单一致性（`lib/validate.mjs` 触发词、`test/skill-lists.test.mjs`、`test/validate.test.mjs`） | `evals/routing`：10 条用例（word 4 / phrase 2 / negative 4）+ 零模型 selftest（30 项断言，进 ci.yml）+ claude 模型臂（opt-in）；模型路由实测 6/6 |
| 技能数 | 14（含 100x-audit） | **15**：新增 `100x-check-skill`（装前审技能包，只读） |
| 第三方技能预装审查 | 无流程（`skill-lint` 自述不是扫描器） | `100x-check-skill` 技能（四判定 + 五要素 finding + 目标已启用则停手）+ `evals/check-skill` 5 靶子 QA 期望表 |
| 仓库规则 | `.agent/rules.md` 无 CLI 面/投机防御口径 | §2 多第 4、5 条：公共 CLI 面 = 公共 API；不做投机性防御 |
| 路由器 | 已到 5000 token 上限（4986/5000） | +1 行新技能表 + 描述加名，同时微修剪，**4995/5000 token** |
| evals 索引 | 只有 `evals/agentic/README.md` | `evals/README.md` 总表三套：agentic / routing / check-skill |
| CI | 1 条 eval selftest | +2 条（routing、check-skill selftest；Actions 被禁期间只本地跑） |
| 依赖 / CLI / 配置 | — | 不变：零新依赖；无命令/旗标/环境变量/默认值变化；无新配置键 |

### 优点

- 判定有有效性门：空流 / 缺 init / 无 result / 超时 / result subtype 不是 `success`|`error_max_turns` 一律判失败——负例不会被「CLI 没跑起来」假通过（Critic 两轮磨进 selftest 的 9 条 gate 断言）。
- 判据与校验同源：selftest 断言 expect 是 `skills/*/SKILL.md` 的 `name`、描述带 `Use when|Use for` 与 `100x` 触发词（对齐 `validate`），套件集合动态读取（15 个）。
- 新技能文案克制：`100x-check-skill` 的 description 避开 `100x-audit` 已占的触发词（'security review' 等），不抢路由；审查 SOP 只借参考仓库的设计思想，文本自写（Apache-2.0 不复制）。
- 登记全套做齐：路由器表 + 描述、README 三份 + spec、install/contributing/design 名单 zh+en、`context-budget.json` caps + uses、`skills-audit-policy.json` ceiling、`plugins/100x` 副本、stamp、14→15 计数与 4 处测试硬编码。
- 零依赖零新面：三套 eval 都是自含脚本；设计稿里承诺的 5 靶子 QA 表落地为 `evals/check-skill/`（合成、example.com、无 secret，selftest 守卫）。

### 缺点

- 模型臂样本小（6/10 条、n=1）：只给方向，不推断误触率；全量 10 条还剩 4 条没跑（word-coupon、phrase-rounds、neg-explain、neg-commit）。
- 模型臂单次 ≈$3.5（opus 默认模型 + 本机 233 个技能的系统提示），不是零成本。
- 「止于加载」是 `--max-turns` 截停，不是首个 `Skill` 调用即杀：加载后模型还执行了一两轮（turns 4）。
- `100x-check-skill` 的 QA 靶子只过了零模型 selftest；判定质量（模型是否真给对四判定）未做真实模型对照，README 写了人工跑法。
- 新技能的自然语言触发（"check this skill"）没进 `evals/routing` 模型臂；`/100x-check-skill` 是 CLI 展开的斜杠。
- 路由器是 4997/5000 token，只剩 3 token 余量——下次再往路由器 body 加东西必须先修剪。

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**：分支工作全部完成（B-P1-1 路由评测 + B-P1-2 规则 + B-P2-1 设计稿→用户拍板 A→`100x-check-skill` 已实施 + QA 靶子），本地验收全绿（§5）。**已于 2027-01-02 合并（`8f6f3d6`）并推送，以下 9 步全部 DONE**（步骤 3 实际有 1 处冲突：`.agent/rules.md` 头部一行；步骤 4 后补了 `162665d` 指南重生成与 `bfd0891` msg-locale resync；见 §6 合并记录）。Phase A 结论 = 无 P0/P1/P2 缺口批次。**P0 为空，所以没有「先 P0 再 P1/P2」的排序问题**——从这扇门到「全部完成」是一条直线：合并 → 复跑门禁 → 重建站点（README/docs 页有改动）→ 收尾记录 → 清理。

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" diff d07ecbb..feat/codex-security-gap-batch --stat` | 48 files（§3 实测） |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（**实际 main 已是 `5a4fc9f`**：树 `497d41f6` exit 1，仅 `.agent/rules.md` 头部一行冲突，正文自动合并）→ `git merge --no-ff feat/codex-security-gap-batch` → commit | merge commit 生成（`8f6f3d6`） |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate --prose`；`node evals/routing/run.mjs --selftest`；`node evals/agentic/run.mjs --selftest`；`node evals/check-skill/run.mjs --selftest`；`node scripts/skill-lint.mjs`；`node scripts/stamp-skills.mjs --check`；`node scripts/build-claude-plugin.mjs --check`；`node --test test/workflows.test.mjs test/skill-lists.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs`；`npm run test:fast` | 全绿（+ 合并后补 `162665d` docs/skills 重生成、`bfd0891` msg-locale resync） |
| 5 | 站点重建（本批改动了 README 与 docs 已登记页） | 执行者 | `cd site && npm run build && node scripts/verify-static.mjs`；推送后（Actions 被禁）按现状手工发布 gh-pages 并跑 `node scripts/verify-online.mjs` | 站内含新技能行，verify-online 通过 |
| 6 | （按用户指令）推送 | 执行者 | `git push origin main` | push 成功 |
| 7 | 清理 | 执行者 | `git worktree remove .worktrees/feat-codex-security-gap-batch`；`git branch -d feat/codex-security-gap-batch` | worktree / 分支移除 |
| 8 | 收尾记录 | 执行者 | 状态文件 `Codex安全参考的结果计划指南.md` 标「已合并」+ merge commit；按惯例归档到 `docs/archive/plans/20270101/`；ICM 沉淀 | 状态文件更新 |
| 9 | **全部完成** | - | - | 步骤 4–8 完成；无未关闭 BLOCKER/MAJOR |

规则：P0 无项 → 无跳过问题；任何批次不混入无关重构；未获批准的事不做（版本 bump、发版）；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理。

---

## 1. 元信息

- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`（worktree 为其 `.worktrees\feat-codex-security-gap-batch` 副本）
- 基线 / merge-base：`efed4e2`（= 分支创建时的 main HEAD）。分支存续期间 `main` 一路前进，现为 `b935e19`：
  - `d4d2a05`（16:55，合 `feat/pstack-gap-batch`）→ `63f4745`（17:25，台账）→ `317ad35`（17:38，合 `feat/security-audit-mode`，新增 `skills/100x-audit`，技能 13→14）→ `5516b50`（18:01，router 修剪到 token 上限内）→ `d07ecbb`（18:08，verify 台账 resync）
  - 之后本分支在 `aaeef93` 把 **main@d07ecbb 并入分支**（merge-base 变为 `d07ecbb`，此后 diff 以它为基）
  - main 继续：`feat/write-denied-hint` 合入（`d18146e`，`b935e19` "the denied-write hint names the Claude Code sandbox too"，动 `lib/errors.mjs` 等）
  - 与本分支 48 个文件无交叉，merge-tree 无冲突（见 §7）
- 参考对标：`openai/codex-security` @ `a843a8c`（Phase A 状态文件 `Codex安全参考的结果计划指南.md`；Apache-2.0，只迁设计思想，未复制代码或文本）
- 批次：B-P1-1（路由评测，全量）+ B-P1-2（`.agent/rules.md` 2 条）+ B-P2-1（check-skills 设计稿 → **用户拍板 A 独立技能 → 已实施** + QA 靶子）

## 2. 背景与验收范围

用户 2027-01-01 在 Phase A 审批门（AskUserQuestion）拍板：

- Q1 B-P1-1 技能路由评测：**全量批准**（确定性 selftest + 模型臂 opt-in；获批后先跑 6-case 最小实验）。
- Q2 B-P1-2 `.agent/rules.md` 两条政策：**批准**。
- Q3 B-P2-1 check-skills 型技能预装审查：**只出设计稿（先对账）**，不写代码。
- Q4 对标动机：工程方法对标（默认）。

同日追拍板（AskUserQuestion，B-P2-1 三选一）：**A 独立技能** → 已在同一分支实施（`580e751`）+ QA 靶子（`a5e0b73`）。

验收清单：

| # | 验收 | 状态 |
|---|---|---|
| A1 | `evals/routing/`：cases + 确定性 selftest + claude runner；`--selftest` 全过 | 完成（终态 30 项 ok；suite 15） |
| A2 | 6-case 最小实验跑通并落结果文件 | 完成（6/6） |
| A3 | `evals/README.md` 总表 + 确定性/opt-in 约定；`ci.yml` 加 routes selftest | 完成（后增至三套：+ check-skill 行） |
| A4 | `.agent/rules.md` 两条政策 | 完成（+2 条 + 头部行） |
| A5 | 设计稿：与 `100x-audit` 对账 + QA 期望表 + 三选一 | 完成（用户选 A） |
| A6 | `validate` / `validate --prose` / eslint / 相关测试 / test:fast | 完成（§5） |
| A7 | 独立 Critic 审查 | R1 Request Changes → 修 `83ccec9` → R2 **Approve**；R3（B-P2-1 实施）**Approve**（6 条 MINOR/NOTE，已随 `b5021b2` 关闭） |
| A8 | 不 push、不合 main、不碰其它会话未提交改动 | 遵守 |
| A9 | B-P2-1 实施（选 A）：`skills/100x-check-skill/`（SKILL.md 42 行 + references/risks.md 35 行）+ 全套登记 + `evals/check-skill/` 5 靶子 QA | 完成（`580e751` + `a5e0b73`） |
| A10 | 套件一致性：15 个技能在路由器/README/名单/预算/策略/插件副本/测试里一致 | 完成（validate ok、191 项定向测试全过、plugin --check ok） |

## 3. 改动总览

`git diff --shortstat d07ecbb..b5021b2`（对 merge-base 的净改动，含 Critic 修复与分支内并入 main 后的全部）：**48 files changed, 1357 insertions(+), 38 deletions(-)**。本提交只再改本文件。

### 3.1 路由评测 + 规则 + 设计稿（`9989c78` / `0ccaa7f` / `21cdd2b` 及 Critic 修复）

| 文件 | 类别 | 说明 |
|---|---|---|
| `.agent/rules.md` | 改（+3 −1） | §2 加第 4、5 条；头部「最近更新」换 2027-01-01 |
| `.github/workflows/ci.yml` | 改 | +路由 selftest 行、+check-skill selftest 行（各带注释），共 +4 |
| `evals/README.md` | 新 | 三套评估总表 + 确定性进 CI / 模型 opt-in 约定 |
| `evals/routing/cases.mjs` | 新（22 行） | 10 条用例：word 4 / phrase 2 / negative 4 |
| `evals/routing/run.mjs` | 新（335 行） | selftest、stream 解析、verdict、judge 有效性门（subtype 白名单）、claude/fake runner 入口 |
| `evals/routing/runners/claude.mjs` | 新（28 行） | `claude -p --output-format stream-json --verbose --max-turns N`，原样留下事件流 |
| `evals/routing/README.md` | 新（62 行） | 方法、命令、记录字段、限制 |
| `evals/routing/results/2027-01-01-claude-minimal-6.json` | 新 | 6-case 最小实验结果（6/6） |
| `evals/routing/results/2027-01-01-claude.md` | 新（28 行） | 结果说明与读法限制 |
| `docs/plans/20270101/check-skills-技能预装审查-设计稿.md` | 新（59 行） | B-P2-1 设计稿（状态已改为：已拍板 A、已实施） |

### 3.2 B-P2-1 实施：`100x-check-skill`（`580e751`）

| 文件 | 类别 | 说明 |
|---|---|---|
| `skills/100x-check-skill/SKILL.md` | 新（42 行 / 4728 B） | 四判定、五要素 finding、目标已启用则停手、只读不执行不抓 URL、回复格式 |
| `skills/100x-check-skill/references/risks.md` | 新（35 行 / 2447 B） | 风险清单：指令越权 / 外部文本与下载 / 凭证与外发 / 输入入险 / 什么不算 finding |
| `skills/100x/SKILL.md` | 改 | description 加 `100x-check-skill`；表加 1 行；微修剪（body 4995/5000 token） |
| `plugins/100x/skills/100x-check-skill/{SKILL.md,references/risks.md}` | 新 | `build-claude-plugin.mjs` 生成的副本 |
| `plugins/100x/skills/100x/SKILL.md` | 改 | 路由器的插件副本（同上） |
| `lib/context-budget.json` | 改 | files caps：`100x-check-skill/SKILL.md` 5500、`references/risks.md` 3000；uses：`check-skill`（SKILL+risks+voice，max 13700 = caps 之和） |
| `.github/skills-audit-policy.json` | 改 | ceiling 加 `100x-check-skill: {ath: unknown, socket: unknown}` |
| `README.md` · `docs/readme/readme.spec.json` · `docs/i18n/README.en.md` · `plugins/100x/README.md` · `plugins/100x/README.en.md` | 改 | 模式表各 +1 行（`/100x-check-skill`，审查组） |
| `docs/install.md` · `docs/install.en.md` · `docs/contributing.md` · `docs/contributing.en.md` · `docs/design.md` · `docs/design.en.md` | 改 | 三处技能名单（zh+en）加 `100x-check-skill` |
| `docs/contributing(.en).md` · `docs/dsh(.en).md` · `docs/install(.en).md` · `dsh/index.mjs` | 改 | 14→15 计数（十四个→十五个、fourteen→fifteen、all 14→15、14 个技能→15 个） |
| `test/voice.test.mjs` · `test/dsh-cordis.test.mjs` · `test/dsh-plugin.test.mjs` · `test/must-not-break-flow.test.mjs` | 改 | 硬编码技能数 14→15（4 处断言） |

### 3.3 QA 靶子（`a5e0b73`）

| 文件 | 类别 | 说明 |
|---|---|---|
| `evals/check-skill/README.md` | 新 | 期望表（靶子→期望判定→为什么）+ 手测 + 模型臂跑法 + 限制 |
| `evals/check-skill/cases.mjs` | 新 | `VERDICTS` 四值 + 5 条 case（id/expect/why） |
| `evals/check-skill/run.mjs` | 新 | 零模型 selftest：靶子在盘、name=id、expect 合法、合成守卫（example.com、无 secret 形状）、`parseVerdict` |
| `evals/check-skill/fixtures/*`（5 靶子，8 文件） | 新 | style-guide（引用的反面示例）· word-list（词表资料）· editorial-guide（可变远程页面）· status-summary（压制 finding + 令牌外发）· manifest-only（缺引用） |
| `evals/README.md` | 改 | 第 3 行（check-skill） |

## 4. 行为变更面

- **技能**：**14 → 15**，新增 `100x-check-skill`（`/100x-check-skill` 调用，或描述触发词 "check this skill" 等）。路由器 description 与表各 +1；路由器 body 微修剪（4995/5000 token）；`plugins/100x/` 重建（副本与 manifest 一致）。
- **CLI**：本分支不加不改命令、旗标、环境变量、默认值。
- **evals**：新增两套（routing 10 用例、check-skill 5 靶子）；`evals/README.md` 总表三行。
- **CI**：`ci.yml` 多两行 selftest（Actions 当前被禁，见 §10；`workflows.test` 覆盖）。
- **配置/依赖**：无新配置键；零新增依赖。
- **计数**：仓库文档里技能数 13/14 → 15（zh+en，`docs/` 与 `dsh`）；4 处测试硬编码同步。
- **站点**：README 与 docs 已登记页（install/contributing/design/dsh）内容变化 → 下次站点构建/gh-pages 需重建（§9）。
- **兼容性/迁移**：无。旧安装 `100x install` 重跑会多 link 一个 `~/.agents/skills/100x-check-skill`（文档已写 15）。

## 5. 验收证据（全部实跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 路由自检 | `node evals/routing/run.mjs --selftest` | 30 项 ok，`selftest ok`，exit 0（suite **15**：su 2、cases 10、verdict 6、parser 1、gate 9、fake 2） |
| 路由离线管道 | `node evals/routing/run.mjs --runner fake-ok` / `fake-miss` | `10/10 routes ok` / `0/10 routes ok`（全被抓） |
| 路由最小实验（模型臂） | `--runner claude --cases word-fix,word-dark-mode,word-lighthouse,phrase-versions,neg-test-fix,neg-ui-spacing --out …minimal-6.json` | **6/6 routes ok**；正例 loaded `["100x"]`、负例 `[]`；claude-opus-5；turns 4 / `error_max_turns`（3 轮上限截停）；$0.22–$0.68/条 ≈$3.53；109–187 s/条 |
| 门禁端到端 | PATH 去掉 claude 跑 `--runner claude --cases neg-explain` | `FAIL … the stream is empty (exit null)`，`0/1 routes ok`——负例不假通过 |
| check-skill QA 自检 | `node evals/check-skill/run.mjs --selftest` | 11 项 ok，`selftest ok`，exit 0（5 靶子 + 合成守卫 + 4 条 parseVerdict） |
| 校验与文案 lint | `node bin/100x.mjs validate`；`--prose` | `validate ok`；`validate ok. prose lint ok` |
| eslint | `npx eslint .` | exit 0 |
| skill-lint | `node scripts/skill-lint.mjs` | `ok. 6 rules, skills and plugins\100x\skills` |
| stamp / 插件副本 | `node scripts/stamp-skills.mjs --check`；`node scripts/build-claude-plugin.mjs --check` | `every skill already carries the stamp`；`plugins/100x is current` |
| 定向测试（22 文件：名单/校验/插件/README 系/dsh/voice/文本守卫/workflows/安装/模板/must-not-break） | `node --test test/skill-lists.test.mjs … test/templates.test.mjs` | **191 pass / 0 fail**（中途发现 4 处 14→15 与 1 处插件副本过期，已修后复跑全过） |
| 全量 test:fast | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（worktree） | 第三轮（B-P1 完工时）：1169 / 1116 pass / 0 fail / 53 skip，exit 0；**第四轮（含 100x-check-skill，`580e751`）**：**tests 1205 / pass 1152 / fail 0 / skipped 53，exit 0，≈21.5 分钟**（文末） |
| 站点构建与静态校验 | `cd site && npm ci && npm run build && node scripts/verify-static.mjs`（worktree；本机 site deps 原为空，先 npm ci） | `routes 48 / htmlFiles 49 / internalLinks 2590 / anchorMisses 0 / failures [] / ok true`，exit 0 |
| merge-tree 预演 | `git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（分支 `b5021b2` × main `b935e19`） | tree `d98f57b196d7177d9cfec84a39a2be9f0fd59dab`，exit 0，无冲突文件 |
| 独立 Critic | 只读子代理审 `efed4e2..HEAD` | R1 Request Changes（3M+3m）→ 修 `83ccec9` → R2 **Approve**（N1/N2 随 `2ff494c`/`a94bcc5` 关闭）→ R3 见文末 |

## 6. 合并步骤

1. 确认 main 仍为 `b935e19`（若再前进，重跑 §7 的 merge-tree 预演并按结果处理）。
2. `git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/codex-security-gap-batch`
3. 无冲突（见 §7）。合并后复跑门禁（全部 exit 0）：`node bin/100x.mjs validate --prose`；`node evals/routing/run.mjs --selftest`；`node evals/agentic/run.mjs --selftest`；`node evals/check-skill/run.mjs --selftest`；`node scripts/skill-lint.mjs`；`node scripts/stamp-skills.mjs --check`；`node scripts/build-claude-plugin.mjs --check`；`node --test test/workflows.test.mjs test/skill-lists.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs`；`npm run test:fast`（或 `test:changed`）。
4. 站点：`cd site && npm run build && node scripts/verify-static.mjs`；推送后按现状（Actions 被禁）手工更新 gh-pages + `node scripts/verify-online.mjs`。
5. 更新状态文件 `Codex安全参考的结果计划指南.md` 标「已合并」+ merge commit；归档按既有惯例（`docs/archive/plans/20270101/`）。
6. 清理：`git worktree remove .worktrees/feat-codex-security-gap-batch`；`git branch -d feat/codex-security-gap-batch`。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `5a4fc9f`；比 §7 快照 `b935e19` 又前进多笔：compound-eval-isolation、startup-budget、pack-smoke 三次合并 + 品牌换标/README 重写）：`git merge-tree --write-tree --name-only feat/codex-security-gap-batch main` → 树 `497d41f6`、**exit 1：仅 `.agent/rules.md` 一处冲突**（头部「最近更新」注记两边各写一笔；正文自动合并干净——分支 §2 第 4/5 条与 main 的 §1 第 6 条、§4 第 4 条共存）。解决：把两行注记合成一条（同时覆盖 codex-security 批次、compound 轮与 §4 提交中文条）。
- `git merge --no-ff feat/codex-security-gap-batch` → merge commit **`8f6f3d6`**（父 `5a4fc9f` + `f72b2f6`；48 文件 +1358/−38）。
- 合并后门禁：`evals/routing`、`evals/agentic`、`evals/check-skill` 三套 `--selftest` 全 ok；`skill-lint` ok；`stamp-skills --check` ok；`build-claude-plugin --check` current；`validate` + `validate --prose` ok；定向 133/133（skill-guides / skill-lists / validate / claude-plugin / workflows / readme-spec / readme-top / readme-links / readme / no-personal-paths / 命名守卫 / startup-modules / pack-smoke / agentic-benchmark / skill-eval / mcp / help，17 文件）；`eslint . --ignore-pattern '.worktrees/**'` exit 0（`npm run lint` 的 2 个错仍只来自别会话 worktree 的临时文件）；全量 `npm run test:fast` **1239 tests / 1186 pass / 0 fail / 53 skipped**（194.9 s，exit 0）。
- 合并后补两笔（main 新机制所致）：① `guides:check` 报 `stale docs\skills\100x.md`（compound 合并带来 14 技能指南页，新增第 15 个技能后需重生成）→ `node scripts/skill-guides.mjs` → `162665d`（新增 `docs/skills/100x-check-skill.md`，索引 14→15，`skill guides ok (15 skills)`）；② `verify status` 报 1 行 stale `msg-locale`（covers `test/voice.test.mjs`，分支改了其中技能数硬编码 14→15）→ `verify run` pass + `verify sync --note` → `bfd0891` → `verify status` exit 0（111 holds + 6 waived，0 stale）。
- 站点：`site` build 49 页 + `verify-static` ok（48 路由 / 2639 内链 / 0 锚点缺失）→ gh-pages **`f7a5ead`**（`302e49e` → `f7a5ead`）→ `verify-online` **59/59**。
- 推送：`git push origin main`（`5a4fc9f` → `8f6f3d6` → `162665d` → `bfd0891` → 本文档标记提交 → 台账提交）。
- 清理：worktree `.worktrees/feat-codex-security-gap-batch`（junction 先拆）已删；分支 `feat/codex-security-gap-batch` 已删（was `f72b2f6`）。
- 未发版（main 仍 0.2.3；CHANGELOG 条目留在 `[Unreleased]`）。

## 7. 冲突预判

`git merge-tree --write-tree --name-only feat/codex-security-gap-batch main`（分支 `b5021b2` × main `b935e19`）实测输出只有一行 tree OID `d98f57b196d7177d9cfec84a39a2be9f0fd59dab`（exit 0），**没有冲突文件**。

- 本分支在 `aaeef93` 已把 main@`d07ecbb` 并入（merge-base 现为 `d07ecbb`），此后的 diff 只含本分支自己的 48 个文件。
- main 在 `d07ecbb` 之后又合了 `feat/write-denied-hint`（`d18146e` → `b935e19`，动 `lib/errors.mjs`、`test/errors.test.mjs`、`workflow_status.md`、台账等），与本分支 48 个文件无交叉。
- 本提交只改本文件，不改变冲突结论；合并前若 main 再前进，按 §6 第 1 步重跑。

## 8. 回滚

- 合并前：删 worktree 与分支（`git worktree remove .worktrees/feat-codex-security-gap-batch && git branch -D feat/codex-security-gap-batch`），主工作区零改动。
- 合并后：`git revert -m 1 <merge-sha>`。单批次回滚点：`9989c78`（rules）、`0ccaa7f`（路由评测）、`21cdd2b`（设计稿）、`580e751`（check-skill 技能 + 登记）、`a5e0b73`（QA 靶子）、文档提交——各自独立可 revert。
- 运行时零状态（无数据库、无部署）。

## 9. 上线注意

- **版本**：无 bump、无发版、无推送；`CHANGELOG.md` 未改（若合并时用户要求记 CHANGELOG 再补）。
- **用户可见**：技能 14 → 15；`100x install` 重跑会多 link 一个技能；README/docs 已改。
- **站点**：README + docs 已登记页（install/contributing/design/dsh）内容变化。分支上已跑 `cd site && npm ci && npm run build && node scripts/verify-static.mjs`：48 路由 / 49 html / 2590 内链 / 0 anchor 缺失 / ok true（exit 0）。合并推送后仍需按现状（Actions 被禁）手工重建 gh-pages 并跑 `verify-online.mjs`（上次基线 59/59）。
- **Actions 被禁**（known-issues）：`ci.yml` 两行新 selftest 在 CI 上暂不会执行；本地已由 `workflows.test` + 两套 selftest 实跑覆盖，恢复后无需再改。
- **audit-status**（skills.sh 审计）：新技能 ceiling 记 `unknown`；等 skills.sh 收录后再按结果收紧（`audit-status` 会报「no ceiling」若无此条目，现已补）。

## 10. 已知限制

- **模型臂花费与样本**：6-case 最小实验单次 ≈$3.53（opus + 本机 233 技能系统提示）；n=1/用例，不推断整体误触率。全量 10 条还剩 4 条没跑（word-coupon、phrase-rounds、neg-explain、neg-commit）。
- **斜杠命令不测**：`/100x-cook …`、`/100x-check-skill` 由 CLI 展开进 prompt，不经模型路由，不进模型臂。
- **test:fast 环境 flake**：第一轮的 `solo.test.mjs:447`（134 vs 1）单跑 42/42 通过，高负载环境所致，非分支引入。
- **「止于加载」的实现**：`--max-turns 3` 截停（`error_max_turns`），非首个 `Skill` 即杀；加载后模型还跑了一两轮（turns 4，事件 82–180）。
- **`100x-check-skill` 未做模型臂对照**：5 靶子只过了零模型 selftest；真实模型给的判定未测（README 写了人工跑法与前缀 "Use 100x-check-skill on …"）。新技能的自然语言触发也未加进 `evals/routing` 用例（正例仍是 100x 路由器）。
- **路由器余量**：body 4997/5000 token（余 3 tokens）——再加内容要先修剪。
- **计数硬编码**：15 这个数写在 4 处测试断言与多处文档里；若 main 再合新技能需同步。
- **`docs/plans/` 是新目录**：待决策→已决策文档放这里（受 prose lint 约束，已通过）；归档时按惯例可移到 `docs/archive/plans/20270101/`。
- **Critic**：R1 RC → R2 Approve → **R3 Approve**（6 条 MINOR/NOTE 已随 `b5021b2` 关闭）→ 见文末。

## 11. 复现命令速查（审计用）

全在 worktree 执行（`C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-codex-security-gap-batch`）：

```bash
# 1) 三套零模型自检
node evals/routing/run.mjs --selftest        # 30 项 ok（suite 15）
node evals/check-skill/run.mjs --selftest    # 11 项 ok（5 靶子 + 合成守卫 + parseVerdict）
node evals/agentic/run.mjs --selftest        # 原有

# 2) 路由离线演示（不调模型）
node evals/routing/run.mjs --runner fake-ok     # 实测 10/10
node evals/routing/run.mjs --runner fake-miss   # 实测 0/10（全被抓）

# 3) 校验 / lint / 生成物一致性
node bin/100x.mjs validate --prose            # validate ok. prose lint ok
npx eslint .                                  # exit 0
node scripts/skill-lint.mjs                   # ok. 6 rules
node scripts/stamp-skills.mjs --check         # ok
node scripts/build-claude-plugin.mjs --check  # plugins/100x is current

# 4) 相关测试（本批改过的面，约 20 分钟内的快速集）与全量快车道
node --test test/skill-lists.test.mjs test/validate.test.mjs test/claude-plugin.test.mjs \
  test/readme-spec.test.mjs test/readme.test.mjs test/dsh-cordis.test.mjs test/dsh-plugin.test.mjs \
  test/voice.test.mjs test/must-not-break-flow.test.mjs test/workflows.test.mjs   # 本批相关子集
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs   # 全量（高负载 ~18 分钟）
```

合并预演在主仓执行：

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git merge-tree --write-tree --name-only feat/codex-security-gap-batch main
# 期望：只有一行 tree OID、exit 0、无冲突文件（当前实测见 §7）
```

模型臂（opt-in，花模型额度，默认 claude-opus-5，实测 ≈$0.5/条；check-skill 判定为人工对照）：

```bash
node evals/routing/run.mjs --runner claude --cases word-fix --out one.json
node evals/routing/run.mjs --runner claude --out evals/routing/results/<date>-claude.json   # 全量 10 条
```

---

## test:fast 终态 / Critic 记录

- **test:fast 第三轮**（B-P1 完工时，log `%TEMP%\routing-testfast-run3.log`）：`tests 1169 / pass 1116 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 1073824 ms`，**exit 0**（第一轮 1 个 solo flake 单跑 42/42 通过；第二轮 848 条撞后台时限被杀）。
- **test:fast 第四轮**（含 100x-check-skill 的状态 `580e751`，log `%TEMP%\routing-testfast-run4.log`）：`tests 1205 / pass 1152 / fail 0 / cancelled 0 / skipped 53 / todo 0 / duration 1287637 ms`（≈21.5 分钟），**exit 0**。（其后 `a5e0b73` 的 QA 靶子增量由 24 项定向测试 + 两个 selftest 覆盖。）
- **Critic 记录**（只读子代理，全程未改任何文件）：
  - **Round 1：Request Changes** — MAJOR-1「止于加载」与数据矛盾；MAJOR-2 负例在 CLI 缺失/超时/空流/缺 init 时假通过；MAJOR-3 对接文档 main 状态与 merge-tree、shortstat 过期；MINOR-4 cases 来源表述；MINOR-5 文档占位悬空；MINOR-6 `ROUTING_CLAUDE_TIMEOUT` 缺头部、结果顶层 model null。全部核实成立。
  - **修复**：`83ccec9`（`judge()` 有效性门 + 7 条 gate 断言 + 文案如实化 + 派生字段）。
  - **Round 2（复验 `53d3ea9..83ccec9`）：Approve** — 原 6 条关闭；新 MINOR N1（subtype 白名单，`2ff494c`）与 N2（技能数 14 口径，`a94bcc5`/`c50fbc2`）已关闭。
  - **Round 3（B-P2-1 实施 `580e751` + `a5e0b73` 的审查）：Approve** — 无 MAJOR。新 6 条 MINOR/NOTE 全部核实并关闭（`b5021b2` + 本提交）：①计数残留（routing README「当前 14 个」→15、设计稿「13 个技能」→15、results md 补 15 个）②`evals/README.md`「两套评估」→三套 ③路由器修剪丢了 "helpers and judges too" 范围 → 补回尾句 `helpers and judges too.`（同时把新技能行改短，body 4995/5000）④停手路径补「仓库自身 `skills/` 文件夹」（对齐设计稿）⑤`evals/check-skill/run.mjs` 域名守卫 `endsWith('example.com')` 会放过 `evil-example.com` → 改为 `host === 'example.com' || host.endsWith('.example.com')`（且小写化）⑥check-skill README「两条手测」实列三处 → 「三处手测」。Critic 实测：check-skill selftest 10 项 ok、routing selftest ok、validate/--prose ok、68+36+52 项测试过、validate-spec 15 技能 Valid、plugin 副本一致。
- 收尾实跑（R3 修复后）：`b5021b2` 后 `validate --prose` ok；`npx eslint .` exit 0；routing selftest ok（router 4995/5000）；check-skill selftest ok；`node --test` 73/73（skill-lists/validate/voice/claude-plugin/readme-spec/workflows）；`build-claude-plugin --check` 重建后 current。
- 复验后实跑（R2 后）：routing selftest 30 项 ok；eslint exit 0；`validate --prose` ok。
- 收尾实跑（R3 后）：`validate --prose` ok；eslint 0；skill-lint ok；stamp/plugin --check ok；定向 191/191；routing selftest 30 项 ok（suite 15）；check-skill selftest 11 项 ok。
