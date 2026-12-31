# feat/remove-cursor-module 对接合并文档

> 分支：`feat/remove-cursor-module` · 状态：**已合并**（2026-12-31：merge commit `870bc4c` → main，已 push；gh-pages `cc9597a`）· 撰写：2026-12-31 (+0800)
> 主项目：`100x-engineer-skill` 分支基线 v0.2.2（合并时 main 已是 0.2.3；Node ≥22，零运行时依赖）

## 1. 元信息

| 项 | 值 |
|---|---|
| 仓库 / 工作树 | `C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\.worktrees\remove-cursor-module`（worktree 在仓库外，主工作树 `Desktop\100x\100x-engineer-skill` 未动） |
| 分支 | `feat/remove-cursor-module` |
| merge-base（分支基点） | `da77a367f98de24217b683698b69482aabdbc91a` docs(plans): archive and remove the v0.2.2 guide after the user's decision |
| `main` 在分支创建后的前进 | **5 个 commit**（2026-12-31 复核）：`abf17ad`（去原作者痕迹 + update guide）、`658fcdb`（copy install 修正 + 完成 de-brand）、`186e946`（rebrand 审计报告/证据）、`536556c`（**Release 0.2.3**：version + stamps + plugin copy）、`640285e`（install 页钉 0.2.3 校验和）。**核对时 main HEAD = `640285e`**；冲突预演已按它复核（§7 冲突清单不变）。提交收尾时 main 再前进 1 个 commit：`0aaa773` docs(audit) v0.2.3 release records（只动 `.agent/memory/`、`evidence/`、`project_specs.md`、`reports/`、`workflow_status.md`）；再跑预演冲突清单仍为 11 文件、合并树仍 0.2.3。**合并时以 §6 第 1 步重跑的 `merge-tree` 为准** |
| 分支 commit（旧 → 新） | `e76b805` docs(plan): state guide through B-P1-1 · `e13f102` test(isolation): isolation-law 静态法则（B-P1-1）· `f7da82b` refactor: remove the Cursor helper stack, bakeoff and evals（B-P1-2 主体）· `1f48552` chore(verify): re-run the lifecycle rows · `dbaea4f` chore: restore the evidence screenshots the site e2e rewrote · `00cc7ba` docs: align the remaining 14-skill and helper wording with the removal（Critic 整改 + 分支对接文档与状态指南首次提交）· 本文件的 docs commit（审查记录回填 + main/版本引用刷新）为分支最后一个 commit |
| 改动规模（`da77a36..dbaea4f`，不含本目录与状态指南） | 132 文件，+1242 −8133；`41 D / 89 M / 2 A`（新增 2 个文件 = `test/isolation-law.test.mjs`、`Agent工具链参考的结果计划指南.md`） |
| 本分支覆盖的批次 | **B-P1-1**（测试隔离自检，L1）+ **B-P1-2**（彻底摘除 Cursor helper 栈，L3，用户拍板选项 1） |
| 是否变更版本号 | 分支未 bump（基线 0.2.2）；合并时 main 已发 0.2.3（`536556c`/`640285e`，**不含本分支摘除**）；合并树 `package.json`=0.2.3 自动合并——发版须先 bump（§9） |
| 是否 push / 合并 | 已合并：`870bc4c`（--no-ff，父 `0aaa773` + `4b6dd9a`）→ `origin/main`；gh-pages `cc9597a`（site/dist 重建） |

## 2. 背景与验收范围

### 2.1 决策链（2026-12-30，AskUserQuestion 两次拍板）

1. Phase A 对标 `rtk-ai/rtk` 后，用户批准 **B-P1-1**（测试隔离自检）、确认对标意图=借工程纪律、**Actions 不恢复**（门禁本地跑）、裁定 **Cursor/bakeoff 模块移除、不再排期**。
2. 第二次拍板：B-P1-2 边界 = **选项 1「彻底摘除」**——删 helper / cursor-sdk / helper-lock / provenance / review-verify / delegate / receipt / eval 整套 / 100x-bakeoff 技能，并重写全部引用方。用户原话要点：「我们根本不想用到什么 cursor 什么模块……希望你去掉……不要在排这个什么 cursor 了」。
3. 用户随后指令：开新分支实施、其他会话的工作稍后合并到主分支，**「最后等我合并指令哈」**。本分支即该指令的产物。

### 2.2 批次边界

- **B-P1-1**：仅新增 `test/isolation-law.test.mjs`（205 行，静态守卫：`test/*.test.mjs` 中每个 `cli()` 调用必须带 sandbox env；只读命令与 `--help` 豁免；`spawn*()` 里出现 BIN 必须带 env；带正反例自测；词法状态机掩码注释/字符串/模板/正则）。
- **B-P1-2**：删除 Cursor SDK 及其上层（helper 命令、review-verify 命令、eval 命令与 `lib/eval/`、bakeoff 技能与 `evals/`、delegate、receipt、spend、helper-lock、provenance、`lib/cursor-sdk.mjs`），重写所有引用方（lib / skills / references / docs 双语 / README / SECURITY / dsh / plugins 构建产物 / tests / 台账）。

### 2.3 验收标准与结论

| # | 验收标准 | 结论 | 证据位置 |
|---|---|---|---|
| AC1 | §3.2 删除清单全部删除，无残留文件 | 通过 | §3.2、§5.1 |
| AC2 | 全部引用方重写，无 broken import / 悬挂命令 / 失效设置键 | 通过 | §3.3、§5.2（help/doctor/config/validate 实跑） |
| AC3 | CLI 命令 33 → 30（删 `eval` / `helper` / `review-verify`）；**合并 main 后为 29**（main 已删 `upstream`） | 通过 | §4.1、§7 |
| AC4 | skills 14 → 13（删 `100x-bakeoff`） | 通过 | §4.2 |
| AC5 | 设置键 `helper.only` / `helper.ceiling` / `budget.tokens` 移除；旧配置含 helper 段仅告警忽略 | 通过 | §4.3 |
| AC6 | `lib/pins.mjs` 只锁 Playwright（playwright + playwright-core） | 通过 | §4.7 |
| AC7 | 全量 fast 测试 0 fail | 通过 | §5.1（1124 tests / 1073 pass / 0 fail / 51 skip，exit 0） |
| AC8 | `eslint .` exit 0；`validate` 与 `validate --prose` 通过 | 通过 | §5.2 |
| AC9 | `verify status` exit 0（109 holds / 4 waived / 0 stale） | 通过 | §5.3 |
| AC10 | site 重建 + 静态校验 + Playwright E2E 通过 | 通过 | §5.4（build 43 pages / static ok / e2e 40/40） |
| AC11 | 只读静态门（plugin 构建、harness 文档、readme 文案、badge、vendor、spec）通过 | 通过 | §5.5 |
| AC12 | 独立 Critic 审查 + Evaluator 终验 | 通过（见 §5.6） | §5.6 |

## 3. 改动总览

### 3.1 数字（`git diff --shortstat da77a36..dbaea4f`）

- `132 files changed, 1242 insertions(+), 8133 deletions(-)`；`41 D / 89 M / 2 A`。
- 净效果：−6891 行（主要为 Cursor helper 栈与 eval 体系及其测试）。
- 修改按区域：`lib/` 14 · `skills/` 11 · `docs/` 21 · `test/` 19 · `plugins/100x/` 13（11 生成 + 2 手写 README）· `verify/` 3（closing-line.check.mjs + ledger.tsv + history.tsv）· `dsh/` 2 · 其它 6（`README.md`、`SECURITY.md`、`SECURITY.en.md`、`package.json`、`.github/skills-audit-policy.json`、`scripts/audit-status.mjs`）。
- 另有本目录（`分支对接合并/README.md` + 本文件）与 `Agent工具链参考的结果计划指南.md` 的更新，随最后一个 docs commit 提交。

### 3.2 删除（41 文件）

| 组 | 文件 |
|---|---|
| Cursor SDK 核心 | `lib/cursor-sdk.mjs`、`lib/helper-lock.mjs`、`lib/provenance.mjs`、`lib/delegate.mjs`、`lib/receipt.mjs`、`lib/spend.mjs` |
| 命令 | `lib/commands/helper.mjs`、`lib/commands/review-verify.mjs`、`lib/commands/eval.mjs` |
| eval 库 | `lib/eval/{blind,help,pictures,plan,routing,screen,stats,tally,words}.mjs`（9 个） |
| 技能与评估集 | `skills/100x-bakeoff/SKILL.md`、`plugins/100x/skills/100x-bakeoff/SKILL.md`（构建产物）、`evals/{PROTOCOL.md,PROTOCOL.en.md,briefs.json,triggers.json,runners/cursor-sdk.mjs,runners/ollama.mjs}`、`scripts/eval-mutations.mjs` |
| 测试 | `test/{helper,delegate,provenance,routing-runner,eval-bakeoff,eval-bakeoff-grid,eval-bakeoff-guards,eval-plan,eval-routing,eval-screens}.test.mjs`、`test/bakeoff-helpers.mjs`、`test/fuzz/fuzz_helper_starts.js`、`test/fuzz/seeds/fuzz_helper_starts/log` |
| 台账 | `verify/red/closing-helpers.txt`（随 `closing-helpers` 属性行一起退休） |

### 3.3 修改（按文件目的）

**lib/（14 文件）**

- `lib/commands/index.mjs` —— 删 3 个命令及其 helpGroups 条目（Judging 组现为 `brief, review-call, review-run, solo, triage`）。
- `lib/config.mjs` / `lib/config.defaults.json` —— 删 `helper.only` / `helper.ceiling` / `budget.tokens` 键、`parseOnly` 与 `GLOBAL_ONLY` 机制、load 时 helper owner/ceiling 合并块；`writeScope` 改用 `SHELL_COMMANDS.includes`。
- `lib/commands/config.mjs` —— 去 `helperTarget` 依赖；`plainSummary` 去 budget 行；`config role` / `config target` 直接 `JSON.stringify(cfg.targetFor(...))`。
- `lib/doctor.mjs` —— 删 helper-lock / provenance 依赖与 window / lock / helper 限制类检查；仅保留 `judgeCheck(review, builderModel)`。
- `lib/review.mjs` / `lib/review-run.mjs` / `lib/night.mjs` —— `helperTarget(...)` → `targetFor(...)`；删 `checkCommand`、`cursorRoute`、`startInCursor`；返回值不再带 `startInCursor`。
- `lib/commands/review-call.mjs`、`lib/commands/night.mjs` —— 输出串去掉 `${...startInCursor}`。
- `lib/closing-line.mjs` —— 去 `helperModelsSince`：`staffing()` 恒 `no helpers`（solo/mockup 除外），`recorded()` 只记 judge 模型，`closingLine(entry, { overnight, cook, grind })` 不再接收 helpers。
- `lib/solo-check.mjs` —— 去 `helperRunsSince` 与 `.100x/helpers.jsonl` 检查。
- `lib/status.mjs` —— 去 `spendLine` / `spend` 字段。
- `lib/pins.mjs` —— 删 `@cursor/sdk*`×6、`@bufbuild/protobuf`、`@connectrpc/connect*`、`@statsig/*`、`zod` 等 pin；`INSTALLS` 仅剩 `playwright: ['playwright','playwright-core']`。

**dsh/（2）**

- `dsh/cli-shim.mjs` —— 删 `X100_CURSOR_LOGS` 日志开关与 logs 目录创建。
- `dsh/skills.mjs` —— adapter 文本更新（“DSH keeps no record of the subagent it started… did not verify the model”；不再提 helper-start record / Cursor SDK；14→13）。

**skills/（11）**

- `skills/100x/SKILL.md` —— description 去 `, 100x-bakeoff.`；删 bakeoff 模式表行；judge 段去 `(helper.only, helper.ceiling)`；删 “In Cursor every helper starts through the SDK…” 条目。
- `skills/100x-solo/SKILL.md`、`100x-setup/SKILL.md`、`100x-judge/SKILL.md`、`100x-overnight/SKILL.md` —— 去 helper/Cursor SDK/helper.only/review-verify 相关句；`100x-judge` 的 harness / none / check-model 三 bullet 重写。
- `skills/100x/references/{apps,trust,solo,variants,words,finish}.md` —— 删 `## In Cursor every helper starts through the SDK` 整节与 TOC 项；helper 计数/预算行改写；`100x helper setup/login` 表格行删除；`100x` 三处 “first three→first two”；bakeoff 词表行删除；finish 句改 “the judge it recorded”。

**docs/（21，zh+en 成对）**

- `docs/cli*.md`（删 review-verify/helper/eval 三行）、`docs/settings*.md`（删 helper.only/helper.ceiling/budget.tokens 行）、`docs/judge-commands*.md`（删整个 `### cursor` 段）、`docs/install*.md`（模式列表去 bakeoff；“固定版本”段改 playwright-only）、`docs/dsh*.md`（review-verify 段与 X100_CURSOR_LOGS 句）、`docs/design*.md`（技能列表去 bakeoff；命令表去 3 命令）、`docs/contributing*.md`、`docs/using*.md`、`docs/plans-and-setup*.md`、`docs/pipeline.en.md`、`docs/i18n/README.en.md`、`docs/readme/readme.spec.json`（模式块去 bakeoff 行；推理句去 bake-off 从句）。

**根文档（3）**：`README.md`（删 `/100x-bakeoff` 表行 + 推理句）、`SECURITY.md` / `SECURITY.en.md`（helper/Cursor SDK 文案改写：删 helper setup/login 下载与联网描述、Cursor SDK 凭据句、helper 输出句；en 版 9 处对齐 zh 版；保留 `CURSOR_API_KEY` 永不读取的承诺与历史审计条目名）。

**tests/（19）**：`apps`（cursor 模板期望移除 + 删 PROGRAM 特例）、`browsers`、`closing-line`、`config`（helper 设置被拒 + 旧配置仅告警忽略 + review-call 1m 窗口 + config target 直出）、`dsh-plugin`、`doctor`、`finish`、`fuzz-targets`、`guard`、`install-pin`（Playwright-only 且 docs 无 @cursor/sdk）、`must-not-break-flow`（14→13）、`night`、`package`、`pins`（playwright-only 重写）、`security-doc`、`skill-lists`、`solo`、`trust`、`voice`（14→13）。

**构建产物与其它（plugins 13 + 4）**：`plugins/100x/` 由 `node scripts/build-claude-plugin.mjs` 重建（“wrote 11, removed 1”）；手写 `plugins/100x/README.md`、`README.en.md` 去 bakeoff 行与 Cursor SDK 行；`package.json` 的 `files` 去 `evals`；`.github/skills-audit-policy.json` 删 ceiling `100x-bakeoff` 条目；`scripts/audit-status.mjs` 注释去掉 `100x-bakeoff` 例子；`verify/closing-line.check.mjs` 重写为无 helper ledger 模型（见 §5.3）。

## 4. 行为变更面

### 4.1 CLI 命令（33 → 30；合并 main 后 29）

- 删除：`100x eval`、`100x helper`（setup/login/models/run）、`100x review-verify`。
- 分支上 `node bin/100x.mjs help` 列 30 个命令：`brief browsers clock config doctor finish handoff init install log morning night port prompt proof ref registry report review-call review-run run shots solo status text triage upstream validate verify watchdog`。
- **合并后**：`main` 的 `abf17ad` 已删 `upstream` 命令 → 合并结果 29 个命令（help、docs/design 命令表、README 命令清单都要按“两边都删”的结果落定，见 §7）；main 后来的 `186e946`/`536556c`/`640285e`（审计报告、0.2.3 发版）不动命令面。

### 4.2 技能（14 → 13）

- 删除 `skills/100x-bakeoff/`；`100x` 技能 description 不再列 `100x-bakeoff`；tests/skill-lists/voice/must-not-break-flow 均按 13 断言。
- `plugins/100x/skills/` 重建后同样 13 个；`plugins/100x/README*.md` 模式表去 bakeoff。

### 4.3 设置与配置

- 设置键面收缩：删除 `helper.only`、`helper.ceiling`、`budget.tokens`。
- `100x config set helper.only …` / `helper.ceiling …` → 以 “unknown setting” 拒绝（非 0 退出）。
- **旧配置兼容（已实测）**：项目/全局 config 里残留 `helper: {…}` 段 → `100x config validate` 输出 `warn helper unknown setting, ignored`，生效值不受影响（`subagents.atOnce` 等照旧），`config print` / `doctor --json` 不崩溃。
- `budget.tokens` 被移除后 `config print` 的 plain summary 不再有 budget 行。

### 4.4 评审路径（review-call / review-run / night）

- `100x review-call` 输出不再带 `startInCursor: Cursor via …` 行；`100x review-run` / `100x night next` 同理。
- `review-call` 不再因 `contextWindow=1m` 被拒（原 helper window 上限逻辑已删；300k/1m 均可）。
- `100x doctor`：helper-lock / provenance / judge-window / helper 限额类检查移除；项目实测 doctor 项 = **25**（Phase A 盘点时为 27）。`judgeCheck` 仍检查 judge 与 builder 同模型。

### 4.5 收尾行（closing line）与状态

- 普通运行的 staffing 恒为 `no helpers`；`recorded()` 只可能写 `judge <model>` / `models not recorded`（solo 仍 `all work by <judge>` / `model not recorded`；mockup 仍 `models not recorded`）。不再出现 “N helper runs / helper model xN”。
- `100x status` 不再显示 spend 行；`solo-check` 不再读取 `.100x/helpers.jsonl`（旧文件残留会被忽略，不报错）。
- `100x finish` 的 closing line 规则与文案：剩 13 个模式词（无 `100x-bakeoff`）；推理说明不再提 bake-off。

### 4.6 技能/文档面

- `100x-judge` 以 `via=command` 为准（`harness` 仍可用，但 DSH adapter 与 judge 文案改为 “app 不验证模型时写 model not verified by the app”）。
- `docs/judge-commands.md` 不再有 `### cursor` 模板；`docs/settings.md` 不再有 3 个已删键；`docs/cli.md` 命令表少 3 行；`docs/dsh.md` 无 review-verify / X100_CURSOR_LOGS；`README.md` / 站点的模式表无 `/100x-bakeoff`。
- SECURITY 双版对齐（en 版与 zh 版同事实）：下载只提 Playwright；无 helper setup/login；凭据段只保留 “`lib/` 中没有任何代码读取、存储或打印 `CURSOR_API_KEY`”（保留的负向安全承诺，`test/trust.test.mjs` 继续扫描 `lib/` 不读该环境变量）。

### 4.7 依赖锁定（pins）

- `lib/pins.mjs` 只剩 `playwright`（`playwright`、`playwright-core` 两包）；`100x browsers` 行为不变。
- `docs/install*.md` 固定版本段与 `test/install-pin.test.mjs` 均按 Playwright-only 断言，并断言 docs 不再出现 `@cursor/sdk`。

### 4.8 数据与迁移

- 无数据迁移；无 schema 变化。旧 `.100x/helpers.jsonl` 与旧配置里的 `helper` 段都属于“被忽略、不报错”的降级路径（§4.3/§4.5）。
- `verify/ledger.tsv`：114 → 113 行（`closing-helpers` 退休）；其余受影响行的属性文案按新语义 amend，行状态重新 sync 到 `holds`（§5.3）。

## 5. 验收证据

> 全部命令在分支工作树（Windows 10，Node 22，Git Bash）实跑；生命周期 13 项在 WSL Ubuntu（Node v22.23.2）实跑。以下为实测输出摘要。

### 5.1 全量测试（fast 模式）

```
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
→ ℹ tests 1124 · ℹ pass 1073 · ℹ fail 0 · ℹ cancelled 0 · ℹ skipped 51 · exit=0（约 16 分钟）
```

- `test/*.test.mjs` 89 个文件（删 10 个测试文件后；原 98 个 + 新增 `isolation-law.test.mjs`）。
- 测试数变化：删掉 helper / eval-×6 / provenance / delegate / routing-runner 等用例；新增 isolation-law 与配置兼容用例（helper 设置被拒、review-call 1m 窗口、config target）。
- `X100_FAST=1` 下 skipped 51 项为测试自身的 fast 门控。
- `00cc7ba`（Critic 整改）后的最终树复跑（fast4）：**1124 / 1073 pass / 0 fail / 51 skip，exit 0**（约 11.4 分钟）。

### 5.2 lint / validate / 定向测试

| 命令 | 结果 |
|---|---|
| `npx eslint .` | exit 0（无输出） |
| `node bin/100x.mjs validate` | `validate ok` |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `X100_FAST=1 node --test test/apps.test.mjs` | 7/7 pass（cursor 模板期望已移除） |
| `X100_FAST=1 node --test test/dsh-plugin.test.mjs test/trust.test.mjs test/security-doc.test.mjs test/trust-audit-status.test.mjs` | 48/48 pass |
| `node bin/100x.mjs help` | 30 命令（分支口径）；doctor --json 25 项 |

### 5.3 verify 台账

- 起点：`f7da82b` 后 `verify status` 报 **40 stale**（本批改到的 covers 命中 40 行：26 行本地可跑 + 13 行 lifecycle + `closing-helpers` 的 covers 文件 `lib/spend.mjs` 已删 + `fuzz-targets-hold` 的 covers 含已删 fuzz 目标）。
- 处置：
  - `verify retire closing-helpers --why "lib/spend.mjs and the helper ledger were removed ..."`（并 `git rm verify/red/closing-helpers.txt`）。
  - `verify amend fuzz-targets-hold --covers <去掉 fuzz_helper_starts.js 的 8 条>`；`verify amend closing-shape/closing-solo/closing-words --property ...`（按无 helper 语义改写描述）。
  - `verify/closing-line.check.mjs` 重写：去掉 `HELPERS` ledger 建模与 3 个 helper ledger 网格（网格从 73080 例变为 66360 例）；实跑 5 组全过：`light 66360 / shape 66360 / words 66360 / solo 22120 / pure 66360`，exit 0。
  - 26 行本地 `verify run <id>` + `verify sync <id> --note ...` 全绿（含 closing-×7、watchdog-×5、trust-×5、brief-×3、config-shell-commands、finding-detail-own、triage-id-case、fuzz-targets-hold、finish-show-×2、msg-locale、msg-step-cap）。
  - 13 行 lifecycle（covers 含 `lib/doctor.mjs`）：Windows 直跑不可行（`lifecycle.mjs` 自述假设 macOS/Linux 路径）。在 WSL Ubuntu 的该分支 clone（`f7da82b`，Node v22.23.2）里 `node bin/100x.mjs verify run <id>` + `verify sync`：首个属性 `survives-wipe` 跑完整搜索（**1482 states**，约 80 s），其余 12 项命中 `verify/.cache/lifecycle-*.json` 缓存（cache key 覆盖 package files + lifecycle.mjs），**13/13 pass**。把 clone 的 `verify/ledger.tsv` 与 `verify/history.tsv` 拷回工作树后提交（`1f48552`）。
  - 最后一轮文案/注释改动（`test/trust.test.mjs`、`scripts/audit-status.mjs`）后，重跑了受影响的 8 行（trust-×5、audit-×3）并 sync。
- 终态：`node bin/100x.mjs verify status` → **109 holds / 4 waived / 0 stale / 0 broken，exit 0**；`verify/red/` 109 个文件；`verify gaps` 的 changed-code 无新增未覆盖项（未覆盖的 dsh/pins/commands/* 在分支基线上即无规则，非本批新增缺口）。

### 5.4 文档站（site/）

| 步骤 | 结果 |
|---|---|
| `cd site && npm run build`（先 `sync-content.mjs` 再 astro build） | exit 0，43 pages built（约 26 s） |
| `node scripts/verify-static.mjs` | `routes 42, htmlFiles 43, internalLinks 1970, anchorMisses 0, failures [], ok true` |
| `node scripts/verify-e2e.mjs`（Playwright，全 42 路由 axe + 移动端 + 暗色） | `total 40, passed 40, failed []`，exit 0 |

> 注意：`verify-e2e.mjs` 会写 `evidence/screenshots/*.png`（见 `dbaea4f`：已把被改写的 6 张截图还原到基线，避免与 main 重渲染的截图冲突）。合并后重跑 E2E 同样会弄脏这几张 PNG，提交前先 `git checkout -- evidence/screenshots`。

### 5.5 只读静态门

| 命令 | 结果 |
|---|---|
| `node scripts/build-claude-plugin.mjs --check` | `plugins/100x is current`，exit 0 |
| `node scripts/vendor-companions.mjs --check` | `ok unslop-text 0.1.0 at 9755684`，exit 0 |
| `node scripts/harnesses-docs.mjs --check` | `The harness page and the README section match the table.`，exit 0 |
| `node scripts/readme-message.mjs --check` | exit 0（无差异） |
| `node scripts/trust-badges.mjs --check` | `The studio badges match docs/readme/checks.md.`，exit 0 |
| `node scripts/validate-spec.mjs` | 13 个技能逐个 `Valid skill: …`，exit 0 |
| `node scripts/trust.mjs` | `NOT COMPLETE: 1 of 3 passed, 2 not confirmed`（skill-lint pass；audit-status unverified 需 skills.sh 联网；scorecard skipped 未安装），exit 0 —— 环境限制见 §10 |

### 5.6 独立审查

- **独立 Critic（只读子 Agent，审 `da77a36..1f48552`）— R1 Request changes**：无 BLOCKER/MAJOR，仅文档与注释。
  - MINOR：`docs/dsh*.md`（3/27/54）与 `docs/install*.md:9` 仍写 14 技能，`dsh*:54` 仍称测试含 “Cursor 日志隔离”；`docs/using*.md:31` 与 `skills/100x/references/finish.md:53` 仍写 finish 拒绝“日志中出现任何帮手”（`lib/solo-check.mjs` 已只拒 `review-run` 的 judge command）；`docs/settings*.md:14` 仍指“在 Cursor 上使用 SDK 命令行”；`docs/pipeline.md:33` 中文仍写“帮手模型”。
  - NIT：4 处注释提已删功能（`lib/cli.mjs:5` 示例 `100x eval bakeoff score --help`、`lib/closing-line.mjs:32/59`、`lib/config.mjs:195` “the owner's limits”、`dsh/index.mjs:12` “14 skills”）。
  - 证据归属披露（不阻塞）：`verify/history.tsv` 中 18:07–18:51Z 的 30 余条 run/sync 的 commit 列是 `e13f102`（在脏工作树上跑 verify 时 HEAD 未动），note 描述的是 `f7da82b` 的改动；按 `ledger-stale-by-bytes` 以字节判 stale，holds 为真；13 条 lifecycle 行确实在 `f7da82b` 下重跑。
  - 已核通过：无断链 import；help 30 命令 / 13 技能；validate + prose ok；verify status exit 0（109/4）；113 行 covers_hash 重算 0 不匹配；closing-line.check 66360 例 pass；台账 43 个变动行均有 history 条目；`closing-helpers` 以 retire 退役且 red 同删。
- **整改 `00cc7ba`**：MINOR/NIT 全改（14→13、删 Cursor 日志隔离/帮手句/SDK 行、pipeline 中文对齐、4 处注释改写）；重建 `plugins/100x`（wrote 1）；重跑并 sync 6 行台账（config-shell-commands、closing-×5）；定向复跑 51/52 与 105/110 pass、0 fail；validate + validate --prose ok；**最终树 fast 全量复跑（fast4）：1124 / 1073 pass / 0 fail / 51 skip，exit 0**（约 11.4 分钟）。
- **独立 Evaluator — 首判 CONDITIONAL PASS → 复验 PASS**：首判条件 = ①刷新文档 main 引用（main 已前进到 `640285e`：+`186e946`、`536556c` Release 0.2.3、`640285e` install 页 pin 0.2.3）；②如实记录 Critic/Evaluator 链条；③修正 §9 版本/校验和说明（0.2.3 发布包构建于 `536556c`、不含本分支，合并后发版须 bump 0.2.4）。三条件已落实并复查，**PASS**。残差：Evaluator 未重跑全量 fast/eslint/site（沿用记录 + 抽跑 56 项定向全过）；合并后按 §6 第 4 步复跑门禁。

## 6. 合并步骤（等用户指令后执行）

前置：主工作树 `Desktop\100x\100x-engineer-skill` 可能还有**其他会话的未提交改动**（例如 `site/scripts/verify-e2e.mjs`、若干文档/截图）。合并前先确认它们的状态，别把无关改动混进 merge commit；合并操作本身不要 `git reset --hard` / `git clean` 清掉它们。

```bash
# 0) 在主线工作树确认状态（只读）
cd "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/100x-engineer-skill"
git status --short          # 其他会话的未提交改动：先记录、别提交
git branch --list "feat/remove-cursor-module"
git log --oneline -3 main   # 记录合并前 main HEAD

# 1) 预演（仍只读）：以当前 main 重跑冲突预演
git merge-tree --write-tree --name-only feat/remove-cursor-module main
#   期望输出与 §7 一致（11 个冲突文件 + 若干 Auto-merging 行）

# 2) 合并（建议 --no-ff 保留分支历史）
git checkout main
git merge --no-ff feat/remove-cursor-module
#   → 停在 11 个冲突文件上，按 §7 逐文件整合

# 3) 解冲突后核对合并结果
git add -A
git status --short          # 应只有本分支 + main 的既有改动，无意外文件
node bin/100x.mjs help | awk '/^  [a-z-]+ +[A-Z]/ {print $1}' | sort | tr '\n' ' '   # 29 命令（无 upstream/helper/review-verify/eval）
ls skills | wc -l           # 13（无 100x-bakeoff）

# 4) 合并后复跑门禁（本地，不依赖 Actions）
X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs
npx eslint .
node bin/100x.mjs validate
node bin/100x.mjs validate --prose
node bin/100x.mjs verify status                 # 期望 exit 0
node scripts/build-claude-plugin.mjs --check
node scripts/harnesses-docs.mjs --check
node scripts/readme-message.mjs --check
node scripts/trust-badges.mjs --check
node scripts/vendor-companions.mjs --check
node scripts/validate-spec.mjs
cd site && npm run build && node scripts/verify-static.mjs
# 重跑 E2E 会改写 evidence/screenshots/*.png；跑完立刻还原，别提交：
# node scripts/verify-e2e.mjs && cd .. && git checkout -- evidence/screenshots

# 5) 提交合并结果（merge commit 由 git merge 生成；如有冲突整合改动，git add 后 git commit）
git commit          # 若 merge 停在冲突态，由 git merge 的 MERGE_MSG 生成提交信息
```

> 合并后 `verify status` 若因 main 侧新改的 covers 行报 stale（例如 `audit-*` 行被 main 的 de-brand 改动触碰），在主线按同样流程 `verify run <id>` + `verify sync <id> --note ...` 即可；本分支未发现此类行。

**合并记录（2026-12-31）**：以 main `0aaa773` 为底 `git merge --no-ff feat/remove-cursor-module` → 11 个冲突按 §7 逐文件整合（`index.mjs` 29 命令；`package.test` need 两边删；bakeoff SKILL `git rm`；README(.en)/spec/design(.en)/SECURITY(.en) 以 main 去品牌文本为底重放分支删除）→ 门禁全过：fast **1099/1048 pass/0 fail/51 skip**（876 s）；eslint 0；`validate --prose` ok；`verify status` exit 0；plugin/harnesses/readme-message/vendor/validate-spec 全 ok；site build 41 html / 40 routes、verify-static ok、verify-e2e 40/40；gh-pages → `cc9597a`，verify-online 59/59。

## 7. 冲突预判（`merge-tree` 实测）

预演命令与结果（**main = `640285e`**，分支 = `00cc7ba`；2026-12-31 复核。此前对 `658fcdb` 的预演冲突清单相同）：

```
git merge-tree --write-tree --name-only feat/remove-cursor-module main
```

- 退出码 1（有冲突）；合并树可构建，**冲突文件 11 个**：`README.md`、`SECURITY.md`、`SECURITY.en.md`、`docs/design.md`、`docs/design.en.md`、`docs/i18n/README.en.md`、`docs/readme/readme.spec.json`、`lib/commands/index.mjs`、`skills/100x-bakeoff/SKILL.md`、`plugins/100x/skills/100x-bakeoff/SKILL.md`、`test/package.test.mjs`。
- 其余全部自动合并（`docs/cli*`、`docs/settings*`、`docs/install*`、`docs/dsh*`、`docs/judge-commands*`、`docs/contributing*`、`docs/using*`、`docs/plans-and-setup*`、`docs/pipeline.en.md`、`.github/skills-audit-policy.json`、`package.json`、`skills/**`、`lib/**` 等 Auto-merging 成功）。
- 2026-12-31 对 main=`640285e` / `0aaa773` 的复核：冲突文件仍为上述 11 个；合并树里 `package.json` 版本 = **0.2.3**（main 的 Release 0.2.3 自动合并；本分支没碰 `version` 字段），skills 的 `version: 0.2.3` stamps 与 `plugins/100x` 也自动合并。0.2.3 发布包构建于 `536556c`、**不含本分支**（见 §9）。

### 逐文件整合指引

| 文件 | main 侧改了什么 | 分支侧改了什么 | 整合办法 |
|---|---|---|---|
| `lib/commands/index.mjs` | 删 `upstream` 命令（import、commands 数组、helpGroups 的 `Setup and health` 条目） | 删 `helper`/`reviewVerify`/`evalCommand` 三个命令（import、commands 数组、Judging 组） | 两边删除都保留：`commands` 数组**去掉 upstream、reviewVerify、helper、evalCommand**（29 个命令）；`helpGroups` Judging = `['brief', 'review-call', 'review-run', 'solo', 'triage']`，`Setup and health` = `['install', 'config', 'browsers', 'doctor', 'validate']`；import 行删 `import upstream from './upstream.mjs';` 并保留其余（无 reviewVerify/helper/eval） |
| `test/package.test.mjs` | `need` 数组去掉 `'docs/upstream.md'` | `need` 数组去掉 `evals/briefs.json`、`evals/PROTOCOL.md`、`evals/triggers.json` | `need` 取两边：`[pkg.bin['100x'], 'LICENSE', 'README.md', 'vendor/companions.json', 'vendor/unslop-text/SKILL.md', 'scripts/install.sh', 'skills/100x/references/apps.md', 'skills/100x/assets/asset-check.mjs', ...skills.map(...)]`（既无 evals 也无 docs/upstream.md） |
| `skills/100x-bakeoff/SKILL.md` | 仅 front-matter 去品牌 4 行（author/repository） | 删除该文件 | 接受删除：`git rm skills/100x-bakeoff/SKILL.md`（main 的 4 行改动无落点） |
| `plugins/100x/skills/100x-bakeoff/SKILL.md` | 同上（构建产物） | 删除 | 接受删除：`git rm plugins/100x/skills/100x-bakeoff/SKILL.md` |
| `README.md` | 换页眉徽章/删赞助徽章/去作者痕迹（约 96 行改动） | 删 `/100x-bakeoff` 模式表行；「推理」句去掉 bake-off 从句 | 以 main 版为底，重新应用分支两处删除（表行 + 推理句）；确认命令清单无 `review-verify|helper|eval`（main 版已无 `upstream`） |
| `docs/i18n/README.en.md` | 同 README（英文版） | 同 README（英文版的两处删除） | 同 README 的整合办法 |
| `docs/readme/readme.spec.json` | 去品牌（25 行） | 「模式」块去 bakeoff 行；「寻找赞助商/推理」块去 bake-off 从句 | 以 main 版为底，重新应用分支两处删除；`README.md` 由仓外生成器从本 spec 构建，改完跑 `node scripts/readme-message.mjs --check`、`node --test test/readme-spec.test.mjs test/trust-badges.test.mjs` |
| `docs/design.md` / `docs/design.en.md` | 去品牌 4 行（org/链接） | 技能列表去 `100x-bakeoff`；命令表去 `review-verify|helper|eval` | 以 main 版为底（它的命令表已无 `upstream`），再删 3 个命令与 bakeoff 技能名 |
| `SECURITY.md` / `SECURITY.en.md` | 去品牌 11 行（作者/链接类） | helper/Cursor SDK 事实改写（zh：3 处；en：9 处对齐 zh） | 以 main 版为底，重新应用分支改写（下载只说 Playwright、无 helper setup/login、凭据段短句、en 的 84/94/103/108-109/123/136/172 行） |

> 分支侧改写细节都在 `git diff da77a36..feat/remove-cursor-module -- <file>` 里，可逐块照搬。解完冲突跑 `node bin/100x.mjs validate --prose` 与 §6 第 4 步全部门禁，可抓出文档不一致。

## 8. 回滚

| 场景 | 操作 |
|---|---|
| 合并前反悔 | 不合并即可；分支保留（`git branch -D feat/remove-cursor-module` 删除）。主工作树不受影响 |
| merge 已提交、未推送 | `git revert -m 1 <merge commit>`（保留历史）；或 `git reset --hard <merge 前 main HEAD>`（会丢弃 merge commit，慎用） |
| 只退 B-P1-1 | 删 `test/isolation-law.test.mjs`（或 revert `e13f102`） |
| 只退 B-P1-2 主体 | `git revert f7da82b` 会与 `1f48552`（台账刷新）冲突；实践中按「合并前不合并」处理即可 |
| 分支内逐 commit | `e13f102`（isolation-law）· `f7da82b`（主体删除）· `1f48552`（lifecycle 台账刷新）· `dbaea4f`（截图还原）· 文档 commit |

回滚后重跑 §6 第 4 步门禁确认恢复原状。

## 9. 上线注意

- **版本与发布**：分支未 bump（基线 0.2.2）。合并时 main 已发 **0.2.3**（`536556c` 构建 + `640285e` 在 `docs/install.md` 钉 SHA-256 `567309bc…`）——**0.2.3 发布包不含本分支的摘除**；合并树里 `package.json`/stamps 仍是 0.2.3（自动合并），所以合并后不能把合并树当作已发布的 0.2.3：要发版须 bump 到 **0.2.4**（或 0.3.0）、重新 `npm pack`、更新 `docs/install*.md` 的版本与校验和、tag；属维护者流程、不在本分支范围。`main` 的 GitHub Actions 当前被禁（文档记录），本地发版无 attestation。
- **文档站**：分支改了 `docs/**`、README、readme.spec.json。如站点从 main 构建部署（此前临时走 gh-pages legacy 分支），合并后要 `cd site && npm run build` 再推送 dist/gh-pages；本分支只验证了 `verify-static`（42 路由 / 1970 内链 / 0 anchor miss）与 E2E（40/40），没有部署。
- **README 生成器在仓外**：`README.md` 由 studio generator 从 `docs/readme/readme.spec.json` 构建。解冲突时若只改 README 不改 spec（或反之）会不一致；`node scripts/readme-message.mjs --check`、`test/readme-spec.test.mjs`、`test/trust-badges.test.mjs` 会报警。
- **不推送**：按用户指令，合并与推送都在收到明确指令后再做。
- **合并后立即复跑**：`validate --prose`、`readme-spec`/`trust-badges` 测试、`node --test test/package.test.mjs`（need 数组整合是否正确）、`verify status`。

## 10. 已知限制

**故意保留（不是遗漏）**

- `lib/apps.mjs` 的 `cursor` 行：74 个「读 skills 文件夹的 agent 应用」通用安装目标表的一行，与 Cursor SDK/helper 无关。
- `100x` 永不读 `CURSOR_API_KEY` 的负向安全承诺：`skills/100x/references/trust.md` 一句 + `test/trust.test.mjs` 扫描 `lib/` 不读该环境变量。
- `SECURITY*.md` 的历史审计记录标题 `Hub：命令执行、下载、CURSOR_API_KEY`（`test/security-doc.test.mjs` 要求存在）。
- 记录性/历史文件仍提 `100x-bakeoff` / helper：`workflow_status.md`、`project_specs.md`、`tasks/*`、`.agent/memory/known-issues.md`、`docs/archive/*`、`CHANGELOG.md`；录制的审计快照 fixtures `test/fixtures/trust/audits-live.json`、`audits-fresh-ok.json`、`test/fuzz/seeds/fuzz_trust_gates/audits.json`（含一条 `100x-bakeoff` 记录，不影响任何逻辑；`evaluate` 只按仓库现有 skills 出行）。
- `test/solo.test.mjs` / `test/closing-line.test.mjs` 仍写 `.100x/helpers.jsonl` 夹具——用来证明旧文件被忽略/不报错。

**未验证 / 环境限制**

- `node scripts/trust.mjs` 不是全绿：`audit-status` unverified（需要 skills.sh 联网）、`scorecard` skipped（未安装）；`skill-lint` pass。
- 13 条 lifecycle 检查在 Windows 直跑失败（脚本自述假设 macOS/Linux）；本分支在 WSL Ubuntu（Node v22.23.2）跑通并写入台账。合并后 Windows 主机上直接用 `verify run` 跑这 13 行仍需要 WSL/POSIX 环境——基线既有约束。
- 全量 `npm test`（含浏览器测试，非 fast）未在本分支跑；fast 模式 1124 tests / 1073 pass / 0 fail / 51 skip。`site` 侧 Playwright E2E 40/40 实跑。
- WSL 端临时 clone（`~/x100-lc`、`~/lc-*.log`）不在仓库内，可删。
- `site/scripts/verify-e2e.mjs` 会改写 `evidence/screenshots/*.png`；本分支已还原（`dbaea4f`），合并后重跑 E2E 仍会弄脏，提交前需 `git checkout -- evidence/screenshots`。

**风险**

- 合并时 11 个文件冲突需人工整合（§7 给出逐文件办法），合并后必须复跑门禁；合并后 CLI 命令数为 **29**（两边删除叠加），文档/测试里对「30」的分支口径只存在于本分支的状态指南。
- `verify gaps` 中 dsh/、lib/pins.mjs、lib/commands/* 等 NO RULE 项在分支基点 `da77a36` 即无台账规则（非本批新增缺口），本批未为其新增属性。

---

## 附录 A：verify 台账处置明细

| 处置 | 行 | 说明 |
|---|---|---|
| retire | `closing-helpers` | covers `lib/spend.mjs` 已删；helper 台账不存在。`verify/red/closing-helpers.txt` 同步删除（`git rm`） |
| amend property | `closing-shape` | “the lineup and the model names”（去 helper ledger） |
| amend property | `closing-solo` | “name no helper”（去 ledger 措辞） |
| amend property | `closing-words` | 记录内容改为：solo `single agent enforced`、mockup `one agent`、其余 `no helpers`；只记 judge 模型 |
| amend covers | `fuzz-targets-hold` | 去掉 `test/fuzz/fuzz_helper_starts.js`，余 8 条 |
| 重写检查器 | `verify/closing-line.check.mjs` | 删 `HELPERS` 表与 3 个 helper ledger 网格；网格 73080 → 66360 例；5 组全过 |
| run + sync（本地 26 行） | msg-locale、msg-step-cap、watchdog-{gate,record,tick,pure,twice}、trust-fence、brief-boundary、brief-markers、fence-sensitive、trust-run-notes、config-shell-commands、finding-detail-own、brief-forged-mark、triage-id-case、fuzz-targets-hold、closing-{light,shape,solo,pure,words,last,refusal}、finish-show-{reprints,refuses} | 每行 `verify run` 绿 + `verify sync --note`（note 写明所读改动） |
| run + sync（WSL 13 行） | survives-wipe、no-cache-links、links-into-copy、copy-whole、clone-leaves-pkg、dry-run-writes-nothing、rerun-changes-nothing、uninstall-restores、ends-honestly、keeps-owners-files、writes-only-its-roots、failed-copy-leaves-old-install、uninstall-twice-changes-nothing | `~/x100-lc`（分支 clone，`f7da82b`，WSL Node 22）里 run + sync；copy 回 ledger.tsv/history.tsv |
| 二次 run + sync（8 行） | trust-fence、brief-boundary、brief-markers、fence-sensitive、trust-run-notes、audit-pass-needs-fresh-known-green、audit-headline-pass-only-when-every-required-audit-passes、audit-evaluate-covers-every-pair-and-changes-nothing | `test/trust.test.mjs` 注释与 `scripts/audit-status.mjs` 注释改动后重跑 |

终态：`verify/ledger.tsv` 113 行 = 109 holds + 4 waived；`verify/history.tsv` 追加对应 run/sync/amend/retire 记录；`verify status` exit 0。

## 附录 B：分支 commit 一览

| commit | 内容 |
|---|---|
| `e76b805` | `docs(plan)`: 状态指南到 B-P1-1（`Agent工具链参考的结果计划指南.md`） |
| `e13f102` | `test(isolation)`: `test/isolation-law.test.mjs` 静态法则（B-P1-1） |
| `f7da82b` | `refactor`: 删除 Cursor helper 栈 / bakeoff / eval 及引用方重写（B-P1-2 主体，132 文件中大部分） |
| `1f48552` | `chore(verify)`: lifecycle 13 行重跑 + 同步（WSL） |
| `dbaea4f` | `chore`: 还原 site E2E 改写过的 6 张 evidence 截图 |
| `00cc7ba` | `docs`: Critic 整改（14→13、删 helper/Cursor 文案与注释、plugins 重建、6 行台账 run+sync）+ 状态指南与 `分支对接合并/` 首次提交 |
| （最后）docs commit | 审查记录（Critic R1 + Evaluator PASS）回填 + main=`640285e`/0.2.3 版本引用刷新 + fast4 证据 |

