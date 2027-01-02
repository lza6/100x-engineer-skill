# feat/entry-docs-guard 对接合并文档

> 分支：`feat/entry-docs-guard`
> Worktree：`.worktrees/feat-entry-docs-guard`
> 基线（merge-base）：`main` @ `aac4738`（2027-01-02 开分支时 main 已被并发会话推进：`75d4390 → defaab2 → aac4738`）
> 分支提交：`bb67a52`（feat）→ `e0f4589`（Critic 修复）→ `5c632ba`（本文档）→（§7 冲突预演更新）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `9ac48ae`，父 `aaa7d34` + `fec400a`）；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**这份文档解决什么问题（一句话）：** `100x validate` 此前只守 `skills/` 内，agent 每会话开头必读的三份入口文档（根 `AGENTS.md`、`.agent/rules.md`、`CONTEXT.md`）断链没人知道、膨胀没有上限——本分支给它们加上「相对链接可达 + 字节预算」两道检查。

**改完之后得到什么效果（一句话）：** `100x validate` 一次就能抓住入口文档里的死链和体积失控：链接断报 `entry-link-missing`，超预算报 `entry-budget`，代码块里的示例链接不误报。

| 面 | 合并前 | 合并后 |
|---|---|---|
| 入口文档断链 | 无检查（CONTEXT.md → `docs/glossary.md` 这类链接断了没人知） | 相对 Markdown 链接不可达 → `entry-link-missing`（validate exit 1） |
| 入口文档体积 | 无上限 | `entry-budget`：`AGENTS.md` ≤ 8192 B、`.agent/rules.md` ≤ 12288 B、`CONTEXT.md` ≤ 12288 B（2027-01 现值 1580 / 4016 / 4739 的 2.6–5.2 倍） |
| 代码示例误报 | — | 先剥 fenced 代码块与行内 code，示例链接与行内 code 示例不计 |
| 测试 | validate.test.mjs 29 tests | 30 tests（+1 test 五组断言：正例 / 断链 / 代码豁免 / 超预算 / 真实仓库零 `entry-*`） |
| CLI | `100x validate` | 同命令同退出码；usage 加一句；新规则名 2 个；无新命令、无新依赖、无配置键 |
| verify 台账 | — | 无连锁（ledger 无 covers `lib/validate.mjs` / `test/validate.test.mjs` 的行，实测） |

**优缺点：** 优点 = 与 NocoBase `scripts/check-agents-md.mjs` 同构的入口守卫（断链 + 膨胀双检查）、改动极小（6 文件 +78/−2，含 Critic 修复轮）、零依赖、单 commit 可 revert。取舍 = 只守 `[x](path)` 形态的 markdown 链接；`AGENTS.md` 的「先读」清单是行内 code 路径（`.agent/rules.md` 等 5 处 code span），不在检查内（对 `.agent/rules.md` 与 `CONTEXT.md` 的全量 code span 做存在性检查会大面积误报——那些是运行时产物路径如 `.100x/HANDOFF.md`，见 §10）。

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-entry-docs-guard`）
- 分支：`feat/entry-docs-guard`；基线（merge-base）：`main` @ `aac4738`
- 分支 commit：`bb67a52 feat: validate 增加入口文档守卫（AGENTS.md/.agent/rules.md/CONTEXT.md 体量与链接）`；`e0f4589 fix: 入口守卫 stripCode 改行扫描并补齐 Critic 断言（F1-F4/F7）`；本文档随分支提交
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `9ac48ae`；见 §6 合并记录）

## 2. 背景与验收范围

- 用户拍板（2027-01-02，B0 AskUserQuestion）：选「**链接解析 + 体量预算（推荐）**」；防护对象 = 根 `AGENTS.md`、`.agent/rules.md`、`CONTEXT.md`。
- 来源：`NocoBase参考的结果计划指南.md`（同仓根，第 30 份对标指南）§5.1 B-P2-1；思想参考 `nocobase/nocobase` v3 @ `335168a9` 的 `scripts/check-agents-md.mjs`（`:24` MAX_BYTES、`:35` findAgentsFiles、`:77` stripCode）与 `AGENTS.md:29` 的 32 KB 政策。**只借思想，未复制任何代码**（NocoBase 许可为 Apache-2.0 + 补充条款）。
- 批次边界：只动 validate 检查段 + 文案 + 测试；**不**扩 docs/ 全量链接检查、**不**动 skills/、README、site、workflow、依赖。
- 验收标准（拍板时给定，逐条对照见 §5）：
  1. 故意改坏入口文档任一 markdown 链接 → validate 报错点名文件（`entry-link-missing`）；
  2. 全量 `node bin/100x.mjs validate` exit 0；
  3. `node bin/100x.mjs validate --prose` exit 0；
  4. 新测试正负例通过；
  5. `100x verify status` 不因本批变红（ledger 无 covers 本批文件的行，无连锁）。

## 3. 改动总览

- `git diff --shortstat aac4738..e0f4589`：**6 files changed, 78 insertions(+), 2 deletions(-)**（2 个 code commit；本文档另计）。
- `bb67a52`（+49/−2）：`lib/validate.mjs` +22 行（`ENTRY_BUDGET` 常量、`stripCode`、`validateRepo` 内 entry 检查段）；`lib/commands/validate.mjs` +1 行 usage；`test/validate.test.mjs` +23 行（新 test）；`docs/contributing.md` / `docs/contributing.en.md` 各 +1 句；`CHANGELOG.md` +1 条。
- `e0f4589`（+36/−7，Critic 修复轮）：`stripCode` 由单正则改为逐行状态机（fence 任意缩进可开、闭合行须同字符同长以上且无其他文本、未闭合 fence 剥到文末）；`test/validate.test.mjs` 补齐断言（URL/锚点跳过、`.agent/rules.md` 断链的 file 归一化、`CONTEXT.md` 超预算、UTF-8 字节口径）。

## 4. 行为变更面

- 新规则名（finding 形状与既有完全一致 `{level:'error', file, rule, message}`）：
  - `entry-link-missing`：入口文件里相对 Markdown 链接按文件所在目录解析后不存在（message：`link <target> does not resolve`，与 skills 内 `link-missing` 同款文案）。
  - `entry-budget`：入口文件 UTF-8 字节数超 `ENTRY_BUDGET`（message 提示移出细节或调 `lib/validate.mjs` 里的预算）。
- 命中范围：仅根 `AGENTS.md`、`.agent/rules.md`、`CONTEXT.md`；文件不存在则跳过（fixture/子目录 validate 不受影响）。
- 链接解析语义：先剥 fenced 代码块（` ``` ` 或 `~~~` 行首、同字符同长度闭合）与行内 code span，再匹配 `](target)`；target 去 `#锚`；空目标与 URL scheme（`http:` 等）跳过；扫描范围与 skills 的 `link-missing` 同款正则（`\]\(([^)\s]+)\)`）。
- 预算：`Buffer.byteLength`（UTF-8 字节）；**8192 / 12288 / 12288**；2027-01 现值 1580 / 4016 / 4739。调预算是改常量的普通 commit（注释已写明）。
- CLI 命令表 / 退出码 / JSON 输出：无变化（`--json` 下新 findings 照常输出 JSON 数组）。
- 依赖 / 配置键 / workflow / 站点：无变化。README 的 The CLI 表不动（readme-spec 守卫不触发）。
- 兼容性：对存量 skills/ 检查零改动；本仓库实测 validate 保持 exit 0。

## 5. 验收证据

（2027-01-02，Windows 10，Node v24.22.3，worktree `.worktrees/feat-entry-docs-guard`）

- 基线（改动前，aac4738 树）：`node --test test/validate.test.mjs` → **tests 29 / pass 29 / fail 0**（6.7 s）；`node bin/100x.mjs validate` → `validate ok`；`validate --prose` → `validate ok. prose lint ok`。
- 定向（bb67a52 树）：`node --test test/validate.test.mjs test/context-budget.test.mjs test/skill-spec.test.mjs`（改动 lib 的 blast radius 三份测试）→ **tests 51 / pass 51 / fail 0**（72.3 s）。
- `node bin/100x.mjs validate` → `validate ok`；`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- 单文件复跑：`node --test test/validate.test.mjs` → 30 pass / 0 fail（2.7 s）。
- `npx eslint lib/validate.mjs lib/commands/validate.mjs test/validate.test.mjs` → exit 0。
- 真仓库零 `entry-*` findings：测试内断言 `validateRepo(ROOT, ...)` 过滤 `entry-` 前缀 = 0（CONTEXT.md 现存的 `[glossary](docs/glossary.md)` 链接可达，三文件均在预算内）。
- 全量 fast：`npm run test:fast`（bb67a52 树）→ **tests 1240 / pass 1187 / fail 0 / skipped 53**（178 s，exit 0）。
- 独立 Critic（只读子代理，审 `bb67a52`）：**Approve**。8 条发现全部 MINOR/NOTE：F1 URL/锚点跳过无测试钉住；F2 `.agent/rules.md`/`CONTEXT.md` 无负例（键拼错守卫静默失效测不出）；F3 4 空格缩进 fence（列表内）误报；F4 未闭合 fence/闭合行带尾随文本仍扫链接；F5 多反引号行内 code 未剥；F6 `//host`、`git+https:`、根绝对 `/docs/x.md`、`%20` 边界（沿用 skills `link-missing` 同款语义）；F7 UTF-8 字节单位无测试；F8 重复循环与注释数字小疵。Critic 实测：validate / --prose exit 0、validate.test 30/30、受影响测试 21/21、eslint 0、diff 仅 6 文件且未动 skills/README。
- Critic 修复轮 `e0f4589`：F3/F4（stripCode 改逐行状态机：fence 任意缩进可开、闭合行须同字符同长以上且无其他文本、未闭合剥到文末）、F1（URL/锚点/带锚断言）、F2（`.agent/rules.md` 断链 file 归一化断言 + `CONTEXT.md` 超预算断言）、F7（`'字'.repeat(2740)` UTF-8 字节口径断言）并修注释数字。F5/F6/F8 记入 §10 已知限制（不修：稀有 Markdown 与沿用既有语义）。
- 修复后复验（`e0f4589` 树）：`node --test test/validate.test.mjs` → **30 pass / 0 fail**（2.9 s）；`node bin/100x.mjs validate` → `validate ok`；`--prose` → `validate ok. prose lint ok`；`npx eslint lib/validate.mjs test/validate.test.mjs` → exit 0。
- 修复后全量 fast（`e0f4589` 树，尝试 3 次，均被邻近测试/环境干扰，未拿到干净全绿；证据链与定性见下）：
  - 第 2 次：EXIT=1，唯一 fail = `test/mutate.test.mjs:377`（断言 `killed {4}21.` 实际输出 `killed 21 (2 by a timeout).`，全量并发下 mutation `--timeout 60` 触发超时）；
  - 第 3 次：EXIT=1，唯一 fail = `test/mutate.test.mjs:569`（「a long failing run…」stderr 归并行为在负载下缺失，同文件）；
  - 第 4 次：Node OOM（`FATAL ERROR: Zone Allocation failed - process out of memory`，240 tests 即崩）——机器内存被其他并发会话负载压垮，非代码问题。
  - 定性反证：`test/mutate.test.mjs` 全文 0 处提及 validate（`grep validate` 空），与本批改动无依赖；该文件单跑整文件 **32 tests / 31 pass / 0 fail / 1 skipped**（59 s），失败用例 `--test-name-pattern` 复跑 **3/3 绿**。
  - 修复树 blast radius 复验（validate.test + context-budget.test + skill-spec.test）：**51 pass / 0 fail**（87.7 s）。
  - feat 树（`bb67a52`）曾有一次完整全量绿：**tests 1240 / pass 1187 / fail 0 / skipped 53**（178 s，exit 0）。`e0f4589` 与 `bb67a52` 的差异仅 stripCode 行状态机 + validate.test 断言，均已被 30 pass / 51 pass 定向覆盖。
  - 结论：本批改动自身验证完整；全量 fast 在本机高并发时段受到 `mutate.test.mjs` 负载 flaky 与 OOM 干扰，合并后建议在空闲机复跑一次全量。

## 6. 合并步骤

1. 确认主工作区与目标分支状态（不改主工作区在途改动）：`git -C <主工作区> status --short`、`git log --oneline -1 main`。
2. 合并：`git merge feat/entry-docs-guard`（基线 `aac4738`；若能 `--no-ff` 更便于 revert）。
3. 合并后复跑门禁：`node bin/100x.mjs validate`、`node bin/100x.mjs validate --prose`、`node --test test/validate.test.mjs`；稳妥再加 `npm run test:fast`。
4. （可选，随仓库惯例）合并后把 merge 记录写进 `workflow_status.md` / `.agent/memory/audit-history.md`。
5. 不 push、不发布，除非用户明示。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `aaa7d34`，比 §7 预演点 `162665d` 又前进多笔：codex-security-gap-batch、hatchet-gap-batch、rules-sync、bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches、brainmaxxing-profile-writeback 各合并与收尾）：`git merge-tree --write-tree --name-only feat/entry-docs-guard main` → **exit 0，零冲突** → 直接 `git merge --no-ff`。
- `git merge --no-ff feat/entry-docs-guard` → merge commit **`9ac48ae`**（父 `aaa7d34` + `fec400a`；7 文件 +212/−2，含本文档）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale；无 covers `lib/validate.mjs` 的行）。
- 守卫修正：本文档第 31 行带真实用户目录 → 改 `C:\Users\<name>` 占位（`no-personal-paths` 首轮 2 fail 同因，连带 `test-select --run`）；修后守卫 16/16。
- 合并后门禁：定向 48 测（validate / context-budget / startup-modules / help）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；site build + `verify-static` ok；全量 `npm run test:fast` **1306 tests / 1251 pass / 0 fail / 55 skipped**（208 s，空闲机复跑干净绿，闭环 §5 的 flaky 遗留）。
- 推送：`git push origin main` → `aaa7d34..9ac48ae`（合并提交；两笔文档提交同推）。
- 站点：gh-pages `23c9a8f`→**`b0f2d23`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-entry-docs-guard`（node_modules junction 先拆）已删，主树 node_modules 完好；分支 `feat/entry-docs-guard` 已删（was `fec400a`）。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

实测（2027-01-02 初版，`main` @ `aac4738`，分支 `bb67a52`）：

```
git merge-tree --write-tree --name-only feat/entry-docs-guard main
→ exit 0，输出仅 tree oid ef078ff（无冲突文件列表）
```

**main 已在实施期间前进**：`aac4738 → 162665d`（合入 `feat/codex-security-gap-batch`：新增 `100x-check-skill` 技能 + QA 靶子 + docs/skills 指南重生成；波及 `docs/contributing.md`、`docs/contributing.en.md`、README、design、install、dsh 等）。复跑预演（`main` @ `162665d`，分支 `5c632ba`）：

```
git merge-tree --write-tree --name-only feat/entry-docs-guard main
→ exit 0，输出仅 tree oid 8088971（仍无冲突路径）
```

并发热点：`docs/contributing(.en).md` 两边都改过（main 是 100x-check-skill 的规则增补，本分支是第 4 条句尾追加），merge-tree 判定无冲突；若合并时 main 再次前进，重跑上面命令并按结果整合（CHANGELOG [Unreleased] 属追加型，两边各留一条即可）。

## 8. 回滚

- 合并前放弃分支：`git worktree remove .worktrees/feat-entry-docs-guard` 后 `git branch -D feat/entry-docs-guard`（或只删 worktree、留分支）。
- 合并后回滚：`git revert <merge-commit>`，或 `git revert bb67a52`（纯新增检查段 + 文案，无数据/接口/依赖面）。
- 分支内回滚点：`bb67a52`（唯一 code commit；本文档另计）。

## 9. 上线注意

- 版本号不 bump（保持 v0.2.3；发版时把 CHANGELOG [Unreleased] 该条转正由发布流程处理）。
- 站点无需重建（site/ 未动）；README 未动（readme-spec 守卫无感）。
- workflow 未动；Actions 现状（被禁等）见 `.agent/memory/known-issues.md`，与本批无关。
- 对下游用户的影响：其仓库若不含这三份入口文档 → 检查跳过，零影响；若含且有断链/超限 → `validate` 首次报错，正是本批目的。

## 10. 已知限制

- **只守 markdown 链接**（`[x](path)`）。`AGENTS.md` 的「先读」清单是行内 code 路径（`.agent/rules.md`、`contributing.yaml`、`docs/contributing.md`、`docs/cli.md`、`docs/verification.md` 5 处）不在检查内。原因：对 `.agent/rules.md` / `CONTEXT.md` 的全量 code span 做存在性检查会把大量运行时产物路径（如 `.100x/HANDOFF.md`、`agents/openai.yaml`、`STATE.md`）误报为断链。这是取舍不是遗漏；未来 AGENTS.md 若使用 markdown 链接即自动受检。
- `stripCode` 的行扫描状态机覆盖：任意缩进开启的 fenced 块（`` ``` `` / `~~~`，同字符、闭合行须同长以上且无其他文本）、未闭合 fence 剥到文末、单反引号行内 code。**不覆盖**（Critic F5/F3 残项，稀有 Markdown，本仓库三份入口文档当前零此形态）：4 空格缩进代码块（无 fence 行）；多反引号行内 code span（`` ``x`` `` 内含反引号）。
- 链接目标边界沿用 skills `link-missing` 既有语义（Critic F6）：`//host/…`、`git+https://…` 不被当 URL 跳过；`/docs/x.md` 根绝对路径按文件目录解析（GitHub 语义不同）；`%20` 不解码。当前三份入口文档只有 1 条链接（CONTEXT.md → `docs/glossary.md`，可达），不触发；如将来需要可单独立批。
- 预算阈值是一次性定值（注释写明 2027-01 依据）；入口大改时调常量属正常 commit。
- docs/ 顶层 md 的全量链接检查仍不在任何门禁内（本批边界外，见 `NocoBase参考的结果计划指南.md` §6.3 Red Team 第 2 条）。
