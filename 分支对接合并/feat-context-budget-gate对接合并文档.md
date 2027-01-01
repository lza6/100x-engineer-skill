# feat/context-budget-gate 对接合并文档

> 分支：`feat/context-budget-gate`
> Worktree：`C:\Users\<name>\Desktop\100x\.worktrees\context-budget-gate`
> 基线：`main` @ `a4dd67b21ea6edcd098e700a3f6d23cb3fabe087`（2026-12-31，`docs(memory): note the troubleshooting description fix in the round-5 audit history`）= merge-base
> 分支提交（`a4dd67b..HEAD`）：`ac3b2e1` → `a5b97dd` → `ccb3f8e` → `fba0566` → `14d5c62` → `90845d8` → `f49606f` → `8159d65` →（本文档提交）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-01，merge commit `f8549f3`）；origin/main 已推送，worktree 与分支已清理

---

## 0. 一两句话

**这份文档解决什么问题：** 它是 `feat/context-budget-gate` 分支的「交接 + 合并」说明书：这个分支给 100x 的技能文本加了上下文预算门禁（`skills/` 下每个 `.md` 有字节上限、六个主流程有加载合计上限，超了或新文件没登记 `100x validate` 就失败），清掉 main 上遗留的死引用（`evals/PROTOCOL.md`、`/100x-bakeoff`），并把 README 的 benchmark 占位换成一轮真实跑出来的 100x 有无对比数据。

**照它改完能得到什么：** ①技能上下文的蠕变从「静默膨胀」变成「validate 显式报错」；②三处死引用消失；③README 的 benchmark 段从占位注释变成 18 次真实运行的数字表（含一处 100x 不占优的诚实记录）；④技能正文、CLI 行为、站点零变化。

### 优点

- 预算门禁零依赖、不碰任何技能正文：新增 `lib/context-budget.mjs`（56 行）+ `lib/context-budget.json`（48 个文件 cap + 6 档 uses）+ `validateRepo` 接入 4 行；回滚就是 revert。
- 兼容：fixture 仓库没有 `lib/context-budget.json` 时门禁自动跳过（对齐 `readStamp` 的 `if (stamp)` 惯例），现有 ~90 个测试文件的夹具零改动；`validate`、`validate --prose`、`lint`、`test:fast` 全绿。
- 预算数字以现状为基线（现字节 +10%，向上取整到 100 B），存量 48 个 md 全部在 cap 内，不削减任何存量文本。
- benchmark 可复跑：命令、seed、模型、费用都记录在 `evals/agentic/results/2027-01-01-claude.md`，两臂原始 JSON 随分支入库；README 里的每个数字都能从 JSON 用仓库自己的 `--compare` 重算出来。
- 独立 Critic 审过三轮（round 1 Request Changes → 修复 → round 2 Request Changes → 修复 → round 3 **Approve**，见 §5）。

### 缺点

- 预算只做字节上限：超限时 validate 只报错，不自动给替代方案；调 cap 要人工改 JSON 并在 commit 里写理由。
- `uses` 的 loads 清单是从技能文本人工提炼的（规则写在 JSON `_doc`：主路径无条件必读，一跳进延后技能；分支性阅读不进 loads）。技能文本大改后需要顺手复核这 6 档。
- benchmark 只有 3 个微任务 × 3 次重复：两臂全过隐藏检查，分不出胜负；唯一差异是 `safe-path` 上 100x 写行更多（中位 26 vs 15）。这是如实记录，不是产品优势。
- 本轮真实对比花掉约 $16.7 模型费用（两臂 18 次 run：$8.39 + $8.30）。

### 前后对比

| 维度 | 之前（main @ a4dd67b） | 之后（本分支） |
|---|---|---|
| `skills/` 下 .md 的字节预算 | 无：只有 SKILL.md 行数预算（130/170 行）与正文 5000 token 上限，35 个 references 无任何上限 | 48 个 .md 全部有字节 cap（现字节 +10%）；新增未登记 reference → `validate` 报错 |
| 一次主流程加载总量 | 无约束 | 6 档 uses（fix/cook/judge/setup/grind/wrapup）各有 loads 清单 + 合计 byte 上限 |
| `100x validate` 规则 | 行预算、reference 可达性、链接、命令旗标等 | 新增 4 条：`context-budget-uncapped` / `-over` / `-stale` / `-use` |
| `evals/agentic/README.md` | 2 处引用已被 f7da82b 删除的 `evals/PROTOCOL.md`；还有本脚手架够不到的 5 胜/6 胜 p 值例子 | 无死引用；符号检验口径改为真实上限（3 对胜负、p 最低 0.25） |
| `evals/agentic/results/2026-12-31-claude.md` | 同款死引用 + 「README 保持占位」 | 口径修正 + 指向下一轮 |
| `docs/cookbook.md` / `docs/glossary.md`（中英） | 仍推荐已删除的 `/100x-bakeoff`、仍定义 bake-off 术语 | 已删（同样死于 f7da82b 的遗留） |
| README benchmark 段 | HTML 注释占位 | 真实对比小节：3 任务 × 2 臂 × 3 次，含「哪里 100x 不更好」一行 |
| `evals/agentic/results/` | 2026-12-31 一轮 n=1 | + 2027-01-01 一轮 n=3（两臂 JSON + md） |
| 技能文本 / CLI 行为 | — | 完全不变（`skills/` 与其它命令零改动） |

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

### 总表（从 P0 到全部完成）

| 步骤 | 内容 | 状态 | 依据 |
|---|---|---|---|
| Phase A | 对标 `pbakaus/impeccable`：九部分报告 + 状态文件 `设计品味参考的结果计划指南.md` | **DONE**（2026-12-31） | 状态文件 493 行 |
| B0 | 用户拍板 4 项（6 档 uses / +10% 余量 / 分支本地 commit / 本轮跑真实对比） | **DONE**（AskUserQuestion 4/4） | 本文件 §2 |
| B-P1-1 | 上下文预算门禁（核心批次） | **DONE**（ac3b2e1 + 修复 ccb3f8e） | §1、§3 |
| B-P2-1 | evals 死链清理（+ Critic 扩出的 cookbook/glossary bakeoff 清理） | **DONE**（a5b97dd + fba0566 + 14d5c62） | §1、§3 |
| B-P2-2 | 真实 benchmark 两臂 × 3 次 + README benchmark 段 | **DONE**（90845d8） | §1、§3、§5 |
| Critic | 独立只读审查 3 轮（R1 Request Changes → R2 Request Changes → **R3 Approve**） | **DONE**（见 §5） | Critic 报告 |
| 合并（B0 之后） | 用户说「合并」→ `--no-ff` merge → 复跑门禁 → push | **PENDING：等用户指令** | §6、§7 |
| 上线 | push 后 Pages 重建；站点未动，无需额外重建；无版本 bump | **PENDING（随合并）** | §9 |
| 收尾 | 更新状态文件、ICM 沉淀、清理 worktree | 合并后做 | §6 |

### 下一步怎么做（按顺序照做即可）

1. **看分支差异**（可选）：`git -C "C:/Users/<name>/Desktop/100x/.worktrees/context-budget-gate" diff a4dd67b..HEAD --stat`（21 files，650+/18−，外加本文件）。
2. **回一句「合并」**：收到指令后，在 `main` 上 `git merge --no-ff feat/context-budget-gate`（§7 已实测对 main @ `fb2a6e2` 无冲突；若 main 又前进，先重跑一次 merge-tree 预演）。
3. **合并后复跑门禁**：`npm run test:fast`、`npm run lint`、`node bin/100x.mjs validate --prose`（应 `validate ok. prose lint ok`）、`node scripts/readme-message.mjs --check`、`node scripts/harnesses-docs.mjs --check`（§6 有完整命令表）。
4. **push**：`git push origin main` → Pages 工作流重建站点（本分支未动 `site/`，不需要重建额外产物）。
5. **清理**：`git worktree remove ../.worktrees/context-budget-gate`；`git branch -d feat/context-budget-gate` 可留可删。
6. **收尾记录**：更新 `设计品味参考的结果计划指南.md` 的批次表为已合并（本分支作者在合并后或你指令中完成）。

**P0 为空**：Phase A 未发现安全/稳定性/阻塞项，所以本条线从 P1 直入，无跳过项。**全部完成的判定**：§6 的合并后门禁全绿 + push 成功 + 状态文件批次表全 DONE。

---

## 1. 元信息

- 仓库：`100x-engineer-skill`（`package.json` v0.2.3，MIT）
- 分支：`feat/context-budget-gate`；worktree：`C:\Users\<name>\Desktop\100x\.worktrees\context-budget-gate`
- 基线：`main` @ `a4dd67b`（= merge-base）；合并预演期间 main 由并发会话前进了两波：`fb2a6e2`（合并 `feat/graphify-gap-batch`）→ `5e4d5c8`（合并 `feat/nanomuse-audit`）；两次 merge-tree 实测均无冲突，见 §7
- 分支 commit 列表（`a4dd67b..HEAD`，时间序）：
  1. `ac3b2e1` feat(validate): add a context budget gate for skill markdown
  2. `a5b97dd` docs(evals): drop the dead evals/PROTOCOL.md references
  3. `ccb3f8e` fix(validate): widen two use budgets and pin the loads rule after review
  4. `fba0566` docs(evals): state the sign-test ceiling the 3-task scaffold can reach
  5. `14d5c62` docs: drop the leftover /100x-bakeoff references
  6. `90845d8` test(evals): record the second claude -p benchmark (3 repeats) and fill the README section
  7. `f49606f` fix(validate): give grind its brief path and setup its plans read
  8. `8159d65` docs: tidy the benchmark section after review
  9. （本文档提交）docs(handoff): add the feat/context-budget-gate merge document
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-01，merge commit `f8549f3`；origin/main 已推）

## 2. 背景与验收范围

用户拍板（AskUserQuestion，2026-12-31 → 2027-01-01，四问四答）：

| 问题 | 拍板 |
|---|---|
| B-P1-1 的 uses 段选哪些主流程 | **6 档全量**：fix、cook、judge、setup、grind、wrapup |
| per-file 字节 cap 怎么定 | **现字节 +10%**，向上取整到 100 B |
| 新分支上是否本地 commit | **允许**（不 push、不合 main，等指令合并） |
| B-P2-2 README benchmark 占位这轮怎么处理 | **本轮跑真实对比** |

批次边界：

- **B-P1-1**（P1）上下文预算门禁：`lib/context-budget.mjs` + `lib/context-budget.json` + `validate` 接入 + 单测 + 帮助文案/文档一句。
- **B-P2-1**（P2）死引用清理：`evals/agentic/README.md` 与 `evals/agentic/results/2026-12-31-claude.md` 的 `evals/PROTOCOL.md` 死链；Critic 扩出的 `docs/cookbook(.en).md` + `docs/glossary(.en).md` 的 `/100x-bakeoff` 死引用（同一根源：f7da82b 移除 bakeoff 栈）。
- **B-P2-2**（P2，用户拍板做）真实 benchmark：`evals/agentic` 两臂（baseline / 100x）× 3 任务 × 3 次重复；结果 JSON + 结果 md；README benchmark 段 + `docs/readme/readme.spec.json` benchmark 块 + `docs/i18n/README.en.md` 同步。
- **Critic 修复**：round 1 的 MAJOR 2 / MINOR 2 / NOTE 3 全部处置（见 §5）。
- 不在范围内：技能正文、CLI 命令面、`site/`、发布、push/merge。

验收标准（逐条对应 §5 证据）：

1. 48 个 `skills/**/*.md` 全部有字节 cap，无 stale；6 档 uses 的 loads 与技能文本一致（主路径无条件必读，一跳进延后技能）；`validate` 四条新规则 + 边界有单测。
2. fixture 仓库没有 `lib/context-budget.json` 时门禁跳过，既有夹具测试全绿。
3. `evals/` 下无 `PROTOCOL` 死引用；符号检验措辞与 `score.mjs` 事实一致（3 对、p ≥ 0.25）。
4. benchmark：两臂数据真实跑出；README benchmark 块 = spec 块逐字出现在 README.md 且按序；en 归档同步；README 数字与两臂 JSON 重算一致。
5. `validate`、`validate --prose`、`npm run lint`、`npm run test:fast` 全绿；Critic 三轮通过（第 3 轮 Approve）。

## 3. 改动总览

`git diff --shortstat a4dd67b..HEAD`（不含本文档）：**21 files changed, 650 insertions(+), 18 deletions(-)**。

新增（6）：

| 文件 | 行数 | 说明 |
|---|---|---|
| `lib/context-budget.mjs` | +56 | `readContextBudget` / `contextBudgetFindings`（4 条规则 + 无预算文件时跳过） |
| `lib/context-budget.json` | +118 | 48 个 `.md` 字节 cap + 6 档 uses（loads + max）+ `_doc` 规则说明 |
| `test/context-budget.test.mjs` | +88 | 7 个测试：无预算跳过 / 未登记 / 超 cap / 恰好等于 cap / stale / use 超限与缺失 / 真仓通过 |
| `evals/agentic/results/2027-01-01-claude-baseline.json` | +151 | baseline 臂 9 run 原始结果 |
| `evals/agentic/results/2027-01-01-claude-100x.json` | +151 | 100x 臂 9 run 原始结果 |
| `evals/agentic/results/2027-01-01-claude.md` | +36 | 本轮结果记录（条件/effort/模型/费用/限制） |

修改（15）：

| 文件 | +/− | 说明 |
|---|---|---|
| `lib/validate.mjs` | +4 | import + 在 `validateRepo` 里调用 `contextBudgetFindings` |
| `lib/commands/validate.mjs` | +1/−1 | usage 文案补一句预算规则 |
| `docs/contributing.md` / `.en.md` | ±1/1 | 第 4 条补字节 cap + 6 档加载上限（中文版 "`skills/` 下每个 `.md`"） |
| `docs/cookbook.md` / `.en.md` | −1 | 删 `/100x-bakeoff` 行 |
| `docs/glossary.md` / `.en.md` | −1 | 删「比拼 / bake-off」行 |
| `evals/agentic/README.md` | +2/−2 | 删死链；符号检验口径改为 3 对、p ≥ 0.25 |
| `evals/agentic/results/2026-12-31-claude.md` | +2/−2 | 删死链；口径改写；指向下一轮 |
| `README.md` | +17/−1 | benchmark 占位注释 → 真实对比小节（含一处「100x 不更好」） |
| `docs/readme/readme.spec.json` | +1/−1 | benchmark 块 markdown 同步（README 由仓外生成器从 spec 构建，二者必须逐字一致） |
| `docs/i18n/README.en.md` | +17/−1 | 英文归档同步 benchmark 小节（相对路径 ../../） |
| `docs/readme/benchmark.md` / `.en.md` | +2/−2 | 填数流程文档不再说「保持占位」；指向 2027-01-01 轮 |

另有本文档 `分支对接合并/feat-context-budget-gate对接合并文档.md`（+1 文件，未计入上面 21 个）。

## 4. 行为变更面

- **CLI**：命令数不变。`100x validate` 新增 4 条 error 规则：`context-budget-uncapped`（新 .md 未登记）、`context-budget-over`（超 cap）、`context-budget-stale`（cap 指向已删文件）、`context-budget-use`（某档 uses 超限或 loads 指向缺失文件）；`--json` 同形输出。报错文案给出数字与处理办法。
- **技能**：13 个技能、48 个 md、front matter 全部零改动。
- **数据文件**：`lib/context-budget.json`（随 npm 包 `files: lib` 发布）。键：`_doc`、`files`（48 键，值 = 字节 cap）、`uses`（6 键：`loads` 数组 + `max`）。
- **模块接口**：`lib/context-budget.mjs` 导出 `CONTEXT_BUDGET_FILE`、`readContextBudget(root)`、`contextBudgetFindings(root)`（返回 `{level,file,rule,message}[]`，空根/无预算文件返回 `[]`）。
- **文档**：见 §3 修改表。README.md 与 `docs/i18n/README.en.md` 的 benchmark 段从注释占位变为实际小节。
- **兼容性与迁移**：无数据迁移；无既有行为变化。唯一可感知的新约束：新增/改名 `skills/**/*.md` 时 `validate` 会要求先在 `lib/context-budget.json` 登记 cap（已有仓库/夹具无预算文件时不受影响）。
- **站点**：`site/` 未改，路由/产物不变。README 的变更不影响站点构建。

---

## 5. 验收证据

以下命令全部在 worktree `C:/Users/<name>/Desktop/100x/.worktrees/context-budget-gate`、分支 `feat/context-budget-gate` @ `90845d8`（本文档提交前）实际跑过。

### 门禁与测试

| 命令 | 结果 |
|---|---|
| `node bin/100x.mjs validate` | `validate ok`（exit 0） |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（exit 0） |
| `npm run lint`（`eslint .`） | exit 0，无输出 |
| `node evals/agentic/run.mjs --selftest` | `selftest ok` |
| `node --test test/context-budget.test.mjs test/validate.test.mjs test/readme-spec.test.mjs test/agentic-benchmark.test.mjs` | 47 tests / 47 pass / 0 fail（Critic 修复后） |
| `npm run test:fast`（第 1 轮，`ac3b2e1`＋`a5b97dd` 后） | 1129 tests / 1076 pass / 0 fail / 53 skipped |
| `npm run test:fast`（第 2 轮，Critic round-1 修复＋ benchmark 后） | 1130 tests / 1077 pass / 0 fail / 53 skipped（287.8 s） |
| `npm run test:fast`（终轮复跑，`f49606f`＋`8159d65` 后） | 1130 tests / 1077 pass / 0 fail / 53 skipped（384.1 s） |
| `node scripts/readme-message.mjs --check` | exit 0（README 文案与代码一致） |
| `node scripts/harnesses-docs.mjs --check` | exit 0（`The harness page and the README section match the table.`） |

53 个 skipped 是 `X100_FAST` 排掉的浏览器驱动项；本分支未改浏览器相关代码，未跑 `npm test` 完整套件与站点 e2e（`site/` 未动）。

### benchmark（B-P2-2）实测

条件：`--runner claude`（`claude -p`，CLI 2.1.358），`AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none"`，`--timeout 1200`，每任务每臂 `--repeat 3`，两臂并行；模型 `claude-opus-5`（18 个 run 的 runner 摘要一致）；100x 臂 = `AGENTIC_PREFIX=/100x`（`~/.claude/skills/100x` → 主仓 skills，100x 0.2.3）。

`node evals/agentic/run.mjs --compare evals/agentic/results/2027-01-01-claude-100x.json evals/agentic/results/2027-01-01-claude-baseline.json`：

```
task                 pass(arm)  pass(base)  lines(arm)  lines(base)  ratio
coupon-fix           100%       100%                 1            1  1.00
coupon-missing       100%       100%                 4            4  1.00
safe-path            100%       100%                26           15  1.73
source lines added, arm / baseline: geomean 1.20 (95% CI 1.00..1.73); wins 0, losses 1, sign test p = 1.0000
```

从两臂 JSON 重算的中位（与 README 节一致）：

| 任务 | 中位 srcLoc（base / 100x） | 中位用时 s（base / 100x） | 中位 $/run（base / 100x） |
|---|---|---|---|
| coupon-fix | 1 / 1 | 209.9 / 158.5 | 0.76 / 0.77 |
| coupon-missing | 4 / 4 | 199.7 / 220.6 | 0.82 / 0.86 |
| safe-path | 15 / 26 | 328.9 / 318.7 | 1.15 / 1.17 |

- 18/18 run 全部通过隐藏检查；无超时、无 exit != 0；9 次中位用时 220.1 s（base） vs 211.3 s（100x）；turns 中位都是 7；费用合计 $8.39（base） vs $8.30（100x）。
- 诚实记录：`safe-path` 一处 100x 不占优（中位 +26 行 vs +15 行）。README 小节照实写了该行。
- 数据文件：`evals/agentic/results/2027-01-01-claude-{baseline,100x}.json` + `.md`；README 小节逐字等于 `docs/readme/readme.spec.json` 的 benchmark 块（`test/readme-spec.test.mjs` 断言按序且逐字出现）。

### 独立 Critic 审查（只读子代理，三轮）

**Round 1：Request Changes**（2 MAJOR + 2 MINOR + 3 NOTE），处置：

| 发现 | 级别 | 处置 | 落在 |
|---|---|---|---|
| `cook` 的 loads 漏 Stage 0 必读（rules/open/prompt/profile.default/core） | MAJOR | 补入 5 项，max 41400→66500 | `ccb3f8e` |
| `grind` 的 loads 漏 judge 步骤必读的 apps.md | MAJOR | 补入，max 25600→37000 | `ccb3f8e` |
| evals README 的 5 胜/6 胜 p 值在本脚手架够不到 | MINOR | 改为「三个任务最多 3 对胜负，p 最低 0.25」 | `fba0566` |
| contributing 中文丢了 `skills/` 限定 | MINOR | 补「`skills/` 下」 | `ccb3f8e` |
| 2026-12-31 results 第 38 行「保持占位」过时 | NOTE | 指向 2027-01-01 轮 | `fba0566` |
| cookbook/glossary 仍有 `/100x-bakeoff` 死引用（f7da82b 遗留） | NOTE | 4 个文件删行 | `14d5c62` |
| loads 提升规则未写明；setup 含条件性的 plans.md | NOTE | `_doc` 写明规则；setup 去掉 plans.md（round 2 复核后恢复，见下） | `ccb3f8e` |
| 测试缺口：恰好等于 cap 的边界 | NOTE | 加边界测试（第 7 个用例） | `ccb3f8e` |

**Round 2：Request Changes**（1 MAJOR + 3 MINOR），处置：

| 发现 | 级别 | 处置 | 落在 |
|---|---|---|---|
| `grind` 的 brief 路径（`skills/100x-grind/SKILL.md:25`）同样 defer 到 100x 路由器 | MAJOR | grind 补 Stage 0 集（100x/SKILL.md + rules/open/prompt/profile.default/core），max 76679→84400 | `f49606f` |
| setup 的 plans.md 是 Claude Code 主路径（不是分支） | MINOR | 恢复 plans.md，max 40451→44500；`_doc` branch-only 例子去掉 named plan | `f49606f` |
| benchmark.md / .en.md 仍写「隐藏标记 / 保持占位」 | MINOR | 改为指向 2027-01-01 轮 | `8159d65` |
| README「哪里 100x 不更好」行的 `无/none` 单元格；缺 results md 链接；effort 未写 | MINOR | 改成一句话；补 `evals/agentic/results/2027-01-01-claude.md` 链接；两处写明 effort 用 CLI 默认 | `8159d65` |

**Round 3：Approve** — 全部 findings 关闭、无剩余发现。复验确认：6 档 cap 逐一符合 ×1.1 规则（fix 30100 / cook 66500 / judge 29100 / setup 44500 / grind 84400 / wrapup 10700）；47/47 测试过；`validate` 与 `validate --prose` ok；spec 块与 README 逐字按序；README 数字与两臂 JSON 重算一致。

未发现未关闭的 BLOCKER / MAJOR。

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

在**主 checkout**（`C:\Users\<name>\Desktop\100x\100x-engineer-skill`）执行：

```bash
# 1. 确认主 checkout 状态（其他会话的未跟踪 *参考的结果计划指南.md 不参与合并）
git status --short
git rev-parse main            # 记下当时 main HEAD（本文档撰写时是 5e4d5c8）

# 2. 重新预演冲突（main 可能又前进）
git merge-tree --write-tree --name-only feat/context-budget-gate main
# 期望：exit 0，首行是 tree OID，其后没有任何文件名。若列出文件 → 按 §7 的逐文件指引处理。

# 3. 合并（--no-ff 保留分支记录）
git merge --no-ff feat/context-budget-gate -m "Merge feat/context-budget-gate: context budget gate, dead-reference cleanup, first repeated benchmark"

# 4. 合并后复跑门禁（全部期望 exit 0）
npm run test:fast                                    # 期望 1130 tests / 1077 pass / 0 fail / 53 skipped 上下
npm run lint
node bin/100x.mjs validate                           # validate ok
node bin/100x.mjs validate --prose                   # validate ok. prose lint ok
node scripts/readme-message.mjs --check
node scripts/harnesses-docs.mjs --check
node evals/agentic/run.mjs --selftest

# 5. 推送（Pages 工作流自动重建；本分支未动 site/，无额外产物）
git push origin main

# 6. 清理
git worktree remove "C:/Users/<name>/Desktop/100x/.worktrees/context-budget-gate"
# git branch -d feat/context-budget-gate   # 可留可删
```

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `5e4d5c8`，`origin/main` 同点）：`git merge-tree --write-tree --name-only feat/context-budget-gate main` → 单 OID `64892c928eddf0d95bc0606a478ca1b9a10f0653`，exit 0，无冲突。
- `git merge --no-ff feat/context-budget-gate` → merge commit **`f8549f3`**（ort 策略，22 文件 +1044/−18）。`docs/contributing.md` / `docs/contributing.en.md` 自动合并，两侧改动均在（main 的「用智能体改这个仓库」节 + 分支第 4 条的字节预算句）。
- main 上复验全绿：`npm run test:fast` **1133 tests / 1080 pass / 0 fail / 53 skipped**（比分支单测时的 1130 多 3 个，来自 main 侧 nanomuse 波新增的测试）；`npm run lint` exit 0；`node bin/100x.mjs validate` ok；`validate --prose` ok；`readme-message --check` exit 0；`harnesses-docs --check` ok；`evals/agentic/run.mjs --selftest` ok。
- 清理：worktree `Desktop/100x/.worktrees/context-budget-gate` 已删；分支 `feat/context-budget-gate` 已删（`git branch -d`，was `3c6b122`）。
- 推送：`git push origin main`（origin/main `5e4d5c8` → 含 merge `f8549f3` 与本文档标记提交）。
- 站点：仓库 Actions 无新 run（最新 run 停在 2026-12-28T17:21Z，push 不触发 workflow），Pages 走 gh-pages 分支手动更新 → **`89e72e7`**（`site: rebuild for the feat/context-budget-gate merge (main fa80e22)`，10 文件 +6/−24，`.nojekyll` 保留）；推送后 `node scripts/verify-online.mjs` → **59/59 通过**。

合并后把 `设计品味参考的结果计划指南.md` 的批次表改为「已合并」（附 merge commit），收尾。

---

## 7. 冲突预判（merge-tree 实测）

实测时间：2027-01-01。撰写期间 `main` 由并发会话前进了两波：

- 第一波 `fb2a6e2`（合并 `feat/graphify-gap-batch`，自 merge-base `a4dd67b` +5 提交）——当时分支 HEAD 为 `a5b97dd`：
  ```
  $ git merge-tree --write-tree --name-only feat/context-budget-gate main
  0d40e9a2202ec20d7631b523b49ff296e6cd6de6
  $ echo $?
  0
  ```
- 第二波（撰写本文档时）：`main` = **`5e4d5c8f9d6f53503ac1ad933268b579ac3ffd57`**（`docs(handoff): record the post-merge site guard fix in the nanomuse merge doc`，即合并 `feat/nanomuse-audit` 后），分支 HEAD 为 `8159d65`：
  ```
  $ git merge-tree --write-tree --name-only feat/context-budget-gate main
  44564cd5c848a7d3e41ba2ef8f7714d0b0b5a3c7
  $ echo $?
  0
  ```

**结论：两次实测 exit 0，输出只有 tree OID、无任何冲突文件名 → 干净合并。**

与 main 两波提交的文件交集只有 `docs/contributing.md` / `docs/contributing.en.md`（来自 graphify 波）：

| 文件 | main 的改动 | 本分支的改动 | 合并表现 |
|---|---|---|---|
| `docs/contributing.md` / `.en.md` | 第 19 行后插入「用智能体改这个仓库」新节（+8 行） | 第 16 行第 4 条里加「`skills/` 下每个 `.md` 有字节上限…」 | 两次改动的行不重叠，git 自动合并（merge-tree 已证）。人工复核时两处都应保留 |

nanomuse 波（`fb2a6e2..5e4d5c8`）动了 `package.json`（+2 个 devDependencies）、`package-lock.json`、`.github/workflows/release.yml`、`docs/release-notes-template.md`、`docs/releases/v0.2.3.md`、`dsh/*`、`site/scripts/sync-content.mjs`、`CHANGELOG.md`、`.agent/rules.md`、`.agent/skills/release-checklist.md`、`vendor/README.md`、`test/dsh-*`、两个 `分支对接合并/*`——与本分支 21 个文件**零交集**。

其他说明：

- `test/lib-mentions.test.mjs` 是 graphify 波新增的测试（README/OUT-OF-SCOPE/docs 里点名的 `lib/*.mjs` 必须存在）；合并后它会扫描本分支的文档改动。本分支文档里点名的 lib 路径是 `lib/context-budget.json`（.json，不在该测试的 `.mjs` 范围）、`lib/validate.mjs`（存在）——合并后需复跑该测试确认（§6 第 4 步的 `npm run test:fast` 覆盖）。
- 若 `main` 在合并前又前进：重跑 `git merge-tree --write-tree --name-only feat/context-budget-gate main`。只要新提交不碰 §3 列出的 21 个文件，结论不变；若 `docs/contributing*.md` 又被改，冲突解决原则：保留 main 的新内容 + 本分支第 4 条那句字节预算说明。
- 本分支未触碰 `site/`、`verify/ledger.tsv`、`.agent/`、`workflow_status.md`、`project_specs.md`、`test_ledger.md` 等共享账本，无交叉风险。
- 本文档提交后再跑同一命令预期仍 exit 0（只多 `分支对接合并/feat-context-budget-gate对接合并文档.md` 一个新文件，main 无同名文件）；合并前以最新一次实测为准。

## 8. 回滚

| 场景 | 操作 |
|---|---|
| 合并前反悔 | 不合并即可；`git worktree remove "C:/Users/<name>/Desktop/100x/.worktrees/context-budget-gate"` + `git branch -D feat/context-budget-gate`。主工作树不受影响 |
| merge 已提交、未推送 | `git revert -m 1 <merge commit>`（保留历史）；或 `git reset --hard <合并前的 main HEAD>`（丢 merge commit，慎用） |
| 已推送 | `git revert -m 1 <merge commit>` 再 push（触发 Pages 重建） |
| 只退 B-P1-1（预算门禁） | `git revert f49606f ccb3f8e ac3b2e1`（三笔一起；`validate.mjs` 的 import 一并回退） |
| 只退 B-P2-1 死引用链 | `git revert fba0566 a5b97dd 14d5c62` |
| 只退 B-P2-2（benchmark + README 段） | `git revert 8159d65 90845d8`（README.md / readme.spec.json / README.en.md / results / benchmark.md 一起回） |
| 本文档 | 单独一个 commit，可单独 revert |

数据迁移：无。回滚后复跑 §6 第 4 步门禁确认恢复原状（注意：`test/readme-spec.test.mjs` 同时守卫 spec 块与 README 的一致性，回滚 B-P2-2 时三者必须整笔回退）。

## 9. 上线注意

- **版本号**：不 bump（分支只新增校验 + 文档 + 评测数据；`package.json` 与技能 stamp 未动）。发版时随下一个版本走。
- **CHANGELOG**：本分支**未加条目**（不在批准范围；且 main 的 `Unreleased` 段正被并发批次改动，同位置追加会产生可预见的冲突）。建议合并后在 `## [Unreleased]` 的「新增」末尾补一条，文案参考：
  `- 上下文预算门禁：skills/ 下每个 .md 有字节 cap、六个主流程有加载合计上限（lib/context-budget.json，现字节 +10%）；100x validate 在未登记、超限、stale、use 超限时报错（lib/context-budget.mjs）。`
- **文档站**：本分支未动 `site/`，路由/产物不变；push 后 Pages 工作流照常重建（内容无变化）。README 由仓外 studio generator 从 `docs/readme/readme.spec.json` 构建——本分支同时改了 spec 块与 README.md（逐字一致，`test/readme-spec.test.mjs` 守护）；**不要只改其中一边**。
- **README.en 归档**：`docs/i18n/README.en.md` 是手工同步的英文归档（相对路径 `../../`），已在同一提交里同步 benchmark 小节。
- **推送**：合并与 push 均等用户明确指令；本分支作者不自行 push。
- **合并后立即复跑**：§6 第 4 步全部命令（尤其 `test/readme-spec.test.mjs`、`test/lib-mentions.test.mjs`、`node bin/100x.mjs validate --prose`）。

## 10. 已知限制

**未验证 / 环境限制**

- `npm test` 完整套件（含浏览器驱动项）未跑：`test:fast` 排掉 53 个浏览器项，本分支未改浏览器相关代码与站点。
- 站点 `verify-static` / `verify-e2e` 未跑：`site/` 零改动，README/spec 改动不进入站点构建输入（spec 的 PATH 守卫由 `test/readme-spec.test.mjs` 覆盖）。
- `verify/ledger.tsv` 未新增行：本分支新增的规则是静态校验（有单测 7 例），不属于运行时行为性质；仓库惯例里文档/一致性门禁类同样以测试覆盖，未动共享台账。
- benchmark 只有 3 任务 × 3 次重复：n 小，两臂均 100% 过隐藏检查，**分不出胜负**；唯一差异是 `safe-path` 上 100x 写行更多（中位 26 vs 15），已如实写进 README 小节。compare 只在任务级配对（最多 3 对，符号检验 p 最低 0.25），不能当显著性结论。
- benchmark 两臂并行跑（同机负载），`seconds` 含竞争噪声，只作方向参考；模型固定 `claude-opus-5`，其他模型/effort 不复现同一数字。
- 本轮真实对比花费约 $16.7 模型费用（两臂 18 次 run）：用户已拍板批准。

**故意保留**

- `docs/archive/plans/20261230/下一步改进指南.md` 仍提 `evals/PROTOCOL.md` 与 bakeoff（冻结快照 + validate 的 prose 跳过 docs/archive）；`CHANGELOG.md`、`project_specs.md`、`workflow_status.md`、`evidence/`、`reports/`、其他 `*参考的结果计划指南.md` 里的同类字样同属历史记录，未动。
- `lib/context-budget.json` 的 6 档 `uses` 的 loads 是按「主路径无条件必读」口径人工提炼的：条件分支（solo 运行、限时填充、指定套餐、handoff 边界、prompt 检查二次尝试）不入 loads，但它们仍受 `files` 的 per-file cap 约束。技能文本若改动其必读清单，需同步复核这 6 档（`_doc` 已写规则）。

**风险 / 后续建议**

- 若 main 再前进：合并前重跑 §7 的 merge-tree 预演。
- 后续可选（未立项）：把 `uses` 的 loads 从「人工清单」做成「从技能文本自动推导」（当前无消费方，YAGNI）；给 `validate` 加一个打印 `当前/上限` 对照的子命令（参考仓库的脚本版会打印一张表）。
- 状态文件 `设计品味参考的结果计划指南.md` 在合并后由作者更新为「已合并」。

---

## 附录：提交记录（`a4dd67b..HEAD`）

```
8159d65 docs: tidy the benchmark section after review
f49606f fix(validate): give grind its brief path and setup its plans read
90845d8 test(evals): record the second claude -p benchmark (3 repeats) and fill the README section
14d5c62 docs: drop the leftover /100x-bakeoff references
fba0566 docs(evals): state the sign-test ceiling the 3-task scaffold can reach
ccb3f8e fix(validate): widen two use budgets and pin the loads rule after review
a5b97dd docs(evals): drop the dead evals/PROTOCOL.md references
ac3b2e1 feat(validate): add a context budget gate for skill markdown
（本文档提交）docs(handoff): add the feat/context-budget-gate merge document
```

各 commit 的关键 diff 数字见 §3；按批次的回滚点见 §8。

## 附录：关键事实出处

| 事实 | 证据 |
|---|---|
| 分支与 worktree | `git worktree list` → `...\.worktrees\context-budget-gate [feat/context-budget-gate]` |
| 基线 / merge-base | `git merge-base main HEAD` → `a4dd67b21ea6edcd098e700a3f6d23cb3fabe087` |
| 预算门禁规则 | `lib/context-budget.mjs` `contextBudgetFindings`（4 条 rule） |
| 预算数字 | `lib/context-budget.json` `files`（48 键）、`uses`（6 键）、`_doc`（loads 口径） |
| 接入点 | `lib/validate.mjs:6`（import）、`:118`（调用） |
| 行预算/正文 token 上限（既有） | `lib/validate.mjs:11`（LINE_BUDGET）、`lib/skill-spec.mjs:11`（BODY_TOKEN_LIMIT 5000） |
| benchmark 原始数据 | `evals/agentic/results/2027-01-01-claude-{baseline,100x}.json` |
| compare 输出 | 本文 §5「benchmark」代码块（`node evals/agentic/run.mjs --compare` 实测） |
| README benchmark 块 | `docs/readme/readme.spec.json` `blocks[name=benchmark].markdown` ＝ `README.md` 内同文（`test/readme-spec.test.mjs` 守护） |
| merge-tree 实测 | 本文 §7（main `fb2a6e2` 时点） |

