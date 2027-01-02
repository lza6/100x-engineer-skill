# feat/glisse-gap-batch 对接合并文档

> 分支：`feat/glisse-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-glisse-gap-batch`
> 基线（merge-base）：`main` @ `59d006a`（2027-01-03）
> 分支提交（按序）：`9c03d71`（feat）→ `4258875`（merge main@72dd1ba，解 CHANGELOG 追加冲突）→ `a030e78`（本文档与植入证据）→ `a382bc3`（merge main@066a8d4）→（§7 预演补记）
> 写入日期：2027-01-03
> 状态：**已合并**（2027-01-03，merge commit `94ae79c`，父 `99811bd` + `fda9719`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么（一两句话）**：给最后两个没有 Codex 接口元数据的技能（`100x-audit`、`100x-check-skill`）补上 `agents/openai.yaml`（3 行：display_name + 一句话中文简介），`plugins/100x` 生成物同步重生，并新增 `test/agents-openai.test.mjs` 把「每个技能都带这份三行块」钉进测试；`CHANGELOG.md` 记一条。

**解决什么问题**：15 个技能里 13 个带 `agents/openai.yaml`（Codex 在技能界面显示的显示名与一句话简介），`100x-audit` 与 `100x-check-skill` 漏配，且全仓没有任何检查盯这件事——13/15 这个不均匀数字就是手工漂移的结果。来源：`Glisse参考的结果计划指南.md` §8.3 候选 C-1/C-2（Phase A 对标 `0kzh/glisse` 时顺手发现的 **100x 自身**观察项，不是参考带来的差距），用户 2027-01-03 B0 拍板双立项。

**改完能得到什么**：覆盖率 13/15 → **15/15**；以后任何技能漏配或被删这份文件，`node --test test/agents-openai.test.mjs`（及 `npm run test:fast`）当场红并点名技能。

| 面 | 合并前 | 合并后 |
|---|---|---|
| `skills/*/agents/openai.yaml` 覆盖 | 13/15（缺 `100x-audit`、`100x-check-skill`） | **15/15** |
| `plugins/100x/skills/*/agents/openai.yaml`（生成物） | 13/15，同缺两个 | **15/15**（`build-claude-plugin` 重生，+2 文件） |
| 覆盖率守卫 | 无（`rg 'openai' lib/ scripts/ test/` 无任何规则命中） | `test/agents-openai.test.mjs`：1 条 test 遍历 `skills/` 全部目录，每目录必须有 `agents/openai.yaml` 且为三行 interface 块；漏配即红 |
| `test/*.test.mjs` 数 | 110 | **111** |
| `CHANGELOG.md` `[Unreleased]` | （空） | `### 新增` +1 条；并入 main 后与 main 的 `### 修复` 并存 |
| 依赖 / CLI 命令 / 技能行为 / 配置键 / 输出文案 | — | 无变化；零新增依赖 |

**优缺点**：优点——+2 个 3 行文本文件 + 1 条 26 行测试，L1 最低风险、纯增量、单 commit 可 revert；补掉 Codex 渠道里这两个技能没有显示名/简介的空缺；守卫可证伪（植入反例：删任一 yaml 即红、还原即绿）。缺点——新增 1 个测试文件要随技能清单变化维护（增技能漏配即红，这恰是目的）；`display_name` / `short_description` 文案是手写维护，测试只钉三行形状不钉语义（改错别字测试不拦，属合理边界）。

## 0.5 看 diff 的基准

本分支中间并入过 main（merge commit `4258875` 并入 main@`72dd1ba`；`a382bc3` 又并入 main@`066a8d4`）。看「本分支自己的改动」请以最新 main 为基准：`git diff 066a8d4..feat/glisse-gap-batch` = **9 文件 +270 行**（代码 6 文件 +42 行 + `evidence/agents-openai-guard.{json,txt}` 64 行 + 本文档 164 行）。不要用 `main..feat/glisse-gap-batch`——main 再前进会出反向差分（`abe2a33` 的既有教训）。

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-glisse-gap-batch`）
- 分支：`feat/glisse-gap-batch`；基线（merge-base）：`main` @ `59d006a`；分支内已并入 `main` @ `72dd1ba`（merge commit `4258875`）
- 分支 commit（`59d006a..HEAD`，含并入的 main 提交之外的自有提交）：
  - `9c03d71` `feat(skills): 补齐 agents/openai.yaml 到 15/15 并加覆盖率守卫`——6 文件 +42 行
  - `4258875` `Merge branch 'main' into feat/glisse-gap-batch`——mechanical merge；`CHANGELOG.md` 追加型冲突手工解决（两边条目都留：`### 新增`〔本分支〕在前、`### 修复`〔main 的 cloudy 批〕在后）
  - `a030e78` `docs(handoff): feat/glisse-gap-batch 对接合并文档与植入证据落盘`——本文档 + `evidence/agents-openai-guard.{json,txt}`
  - `a382bc3` `Merge branch 'main' into feat/glisse-gap-batch`——并入 main@`066a8d4`（cloudy 批合并记录：audit-history / workflow_status / 对接文档，3 文件 +36 行）
  - （§7 预演补记提交：只改本文档）
- 撰写日期：2027-01-03；状态：**已合并**（2027-01-03，merge commit `94ae79c`；见 §6 合并记录）

## 2. 背景与验收范围

- 来源：`Glisse参考的结果计划指南.md`（Phase A，2027-01-03）§8.3 候选 C-1 / C-2。它们是 100x 自身现状观察：`agents/openai.yaml` 13/15 覆盖是手工维持、无任何校验（`rg 'openai' lib/ scripts/ test/` 零规则命中）；glisse 只有 1 个技能，不构成对照压力。
- 用户拍板（2027-01-03，B0 AskUserQuestion 两问，均选「立项（推荐）」）：
  1. **C-1 立项**：给 `skills/100x-audit/` 与 `skills/100x-check-skill/` 补 `agents/openai.yaml`（13/15 → 15/15），与既有 13 个同款；
  2. **C-2 立项**：给覆盖率加一条机器守卫（test 断言，防再次漏配）。
- 分支名：`feat/glisse-gap-batch`（沿用 `<参考名>-gap-batch` 惯例）。
- 验收标准（逐条已验，证据见 §5）：
  1. 15 个技能目录都有 `agents/openai.yaml`，格式与既有 13 个同款（3 行 interface 块：`display_name` / `short_description`，双引号一句话）；
  2. `test/agents-openai.test.mjs` 可证伪：删任一 yaml → 红且点名该技能；还原 → 绿；
  3. `plugins/100x` 生成物同步（`node scripts/build-claude-plugin.mjs --check` 说 current）；
  4. `node bin/100x.mjs validate --prose` ok；eslint 新测试文件 0 问题；
  5. 并入 main@72dd1ba 后交叉验证（lib-mentions 扫描面扩到 test/ 与 yml 后不误报本批新文件）全绿；
  6. `CHANGELOG.md` `[Unreleased]` 有条目；合并 main 的冲突解决后 `### 新增` 与 `### 修复` 两节并存。

## 3. 改动总览

- `git diff --shortstat 72dd1ba..feat/glisse-gap-batch`（合并后 main 基准，不含本文档）：**6 files changed, 42 insertions(+)**
- 新增 5 个文件 + 修改 1 个文件：
  - `skills/100x-audit/agents/openai.yaml`（+3 行，新）
  - `skills/100x-check-skill/agents/openai.yaml`（+3 行，新）
  - `plugins/100x/skills/100x-audit/agents/openai.yaml`（+3 行，新，生成物）
  - `plugins/100x/skills/100x-check-skill/agents/openai.yaml`（+3 行，新，生成物）
  - `test/agents-openai.test.mjs`（+26 行，新：1 条 test + 注释）
  - `CHANGELOG.md`（+4 行：`### 新增` 节头 + 1 条条目）
- 无删除文件；无依赖、workflow、lib/、CLI、SKILL.md 正文改动。
- 附带动作：merge commit `4258875` 带入 main@72dd1ba 的全部内容（cloudy 批等），那是 main 自己的改动不是本分支的。

## 4. 行为变更面

- 用户可见变化：仅 Codex 渠道（读 `agents/openai.yaml` 的应用）里 `100x-audit` 与 `100x-check-skill` 首次有显示名与一句话简介；其余 13 个技能与全部 CLI 行为不变。
- 新增的两份文案（与 `README.md:371-372` 既有中文简介一致，未新造事实）：
  - `100x-audit`：display_name `"100x Audit"`；short_description `"只读的安全审计：发现写明谁能做、跨过哪道边界、拿到什么"`
  - `100x-check-skill`：display_name `"100x Check Skill"`；short_description `"装之前审一个技能包：给出一个判定，每个发现带文件与行号"`
- 新增测试的语义（`test/agents-openai.test.mjs`，1 条 test）：
  - 遍历 `skills/` 下全部目录（动态读取，不是硬编码 15 个名字；`names.length >= 15` 只作地板断言）；
  - 每目录必须存在 `agents/openai.yaml`（缺失 → 断言红，消息 `skills/<name> has agents/openai.yaml`）；
  - 内容必须匹配三行 interface 块正则：`^interface:\n {2}display_name: "[^"\n]+"\n {2}short_description: "[^"\n]+"\n?$`（两引号串均非空；尾部换行可有可无）。
  - 触发面：增技能漏配、删文件、改坏缩进/引号都红；改文案字面不红（形状守卫，非语义守卫）。
- CLI / 命令数 / 配置键 / 输出文案 / 数据格式 / 技能行为：**无变化**。兼容性：无迁移、无破坏。运行面：无（纯静态文件 + 测试）。

## 5. 验收证据

全部为实际运行过的命令与观察到的输出（worktree 内执行；2027-01-03）：

| # | 验收项 | 命令 | 实际结果 |
|---|---|---|---|
| 1 | 定向测试（实施 commit 后） | `node --test test/agents-openai.test.mjs test/claude-plugin.test.mjs` | `tests 14 / pass 14 / fail 0`（约 1.1 s） |
| 2 | 守卫可证伪（植入反例） | `rm skills/100x-audit/agents/openai.yaml` → `node --test test/agents-openai.test.mjs` → 还原 → 复跑 | 删后 `fail 1`，`AssertionError: skills/100x-audit has agents/openai.yaml`；还原后 `pass 1 / fail 0`；还原文件与 plugins 副本 `diff` 一致 |
| 3 | validate + 文案 lint | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| 4 | 生成物同步 | `node scripts/build-claude-plugin.mjs`；`node scripts/build-claude-plugin.mjs --check` | `plugins/100x: wrote 2, removed 0`；`plugins/100x is current` |
| 5 | eslint 新测试 | `node ../../node_modules/eslint/bin/eslint.js test/agents-openai.test.mjs`（主区 node_modules 的 eslint） | exit 0，零输出 |
| 6 | verify 台账 | `node bin/100x.mjs verify status` | exit 0，无 stale |
| 7 | 并入 main@72dd1ba 后交叉验证 | `node --test test/agents-openai.test.mjs test/lib-mentions.test.mjs test/claude-plugin.test.mjs` | `tests 18 / pass 18 / fail 0`（lib-mentions 扫描面扩到 test/ 与 yml 后不误报本批新文件） |
| 8 | merge-tree 预演（当前） | `git merge-tree --write-tree --name-only HEAD main` | 树 `a9f55c59ce17f3186dfa88392f4ad31bcdc49e01`，exit 0，零冲突（分支已含 main@72dd1ba） |
| 9 | 覆盖率收官 | `ls skills/*/agents/openai.yaml \| wc -l`；`ls test/*.test.mjs \| wc -l` | 15/15；111（110+1） |
| 10 | 独立 Critic | 只读 Explore 子代理（只给 diff 与验收标准，不给实现者推理），审查对象 `9c03d71` | **Approve**——0 BLOCKER / 0 MAJOR / 2 MINOR（分别由本文档与 #11 关闭）/ 3 NOTE；详见本节末 Critic 记录 |
| 11 | 植入证据落盘 | `evidence/agents-openai-guard.json` + `evidence/agents-openai-guard.txt` | 红/绿原始输出与命令表（Critic MINOR 2 的处置） |

**未运行的验证及原因**：全量 `npm run test:fast` / `npm run check` 未跑——按「按风险适度验证」：本批改动面 = 2 个 3 行 yaml + 1 条 26 行 test + 生成物 2 文件，定向 18 测试 + validate --prose + eslint + verify status + build --check 已覆盖全部触面；合并时可 `npm run check` 全量复验（见 §6 步骤 4）。未装依赖（`npm ci`）——eslint 用主工作区 node_modules 的二进制对 worktree 文件运行即可。

**Critic 记录（独立只读 Explore 子代理，2027-01-03，审查对象 `9c03d71`，结论 Approve）**：

- 判定：**Approve**——0 BLOCKER / 0 MAJOR / 2 MINOR / 3 NOTE。
- 核对通过项：C-1 两个 yaml 与既有 13 个 od 级同款（双引号、两空格缩进、LF、尾部 `" \n`）；文案与 README.md:371-372 的既有简介一致、无事实错误；C-2 可证伪且没有「新增技能漏配仍绿」的洞（`readdirSync` 全目录遍历，`names.length >= 15` 只是地板，写法与 manifest-versions 的 `>= 6` 同款）；生成物 `diff -q` identical + `--check` current；`rg 'openai\.yaml' docs/ 等` 无受维护文档需要同步（CONTEXT.md:17 是泛指、docs/contributing.md 的「十五个」仍成立）；CHANGELOG 措辞逐项属实；`git show -s --format=%B 9c03d71 | node scripts/commit-lint.mjs --stdin` exit 0。
- MINOR 1「缺对接合并文档」→ **已关闭**：本文档即处置（随分支提交）。
- MINOR 2「植入反例证据未落盘（contributing.yaml checks 类要求 proof）」→ **已关闭**：`evidence/agents-openai-guard.json` + `evidence/agents-openai-guard.txt`（植入红/还原绿原始输出，§5 #11）；`workflow_status.md` 的合并记录节按先例在合并时追加（§6）。
- NOTE（不修，留档）：① 守卫不校验 display_name 与技能名对应、不校验文案与 SKILL.md 的关系（形状守卫，超本次验收范围）；② 正则钉死三行块——未来 `interface` 加合法键需同步改测试（与「同款三行」验收面一致）；③ 审查期间分支被并发并入 main（HEAD 变 4258875）不是缺陷。

## 6. 合并步骤

用户在明确指令合并时执行（分支作者不自行合并）：

```bash
cd C:\Users\<name>\Desktop\100x\100x-engineer-skill
git status --short | grep -v '^??'        # 期望 0 行（并发会话的未跟踪指南除外）
git rev-parse --short main                 # 若仍是 72dd1ba，下一步会 ff；若已前进，见 §7
git merge feat/glisse-gap-batch            # ff 或 merge commit（若 main 前进且撞 CHANGELOG，按 §7 指引解）
node --test test/agents-openai.test.mjs test/claude-plugin.test.mjs test/lib-mentions.test.mjs
node bin/100x.mjs validate --prose
node scripts/build-claude-plugin.mjs --check
# 可选全量复验：npm run check（或 npm run test:fast）
git status --short                         # 确认无残留
git push                                   # 由用户决定（不 push 是本仓默认）
```

- 若 merge 产生 merge commit：提交消息默认 `Merge branch 'feat/glisse-gap-batch' …`（commit-lint 豁免 `Merge ` 前缀）。
- 合并完成后按先例在 `workflow_status.md` 追加一节（形如 `# workflow_status.md — 合并 feat/glisse-gap-batch（2027-01-03）` 表：merge-tree 预演结果、合并 commit、合并后 verify/门禁数字；先例见该文件尾部 2027-01-02/01-03 各节）。
- 合并后 worktree 清理（用户决定）：`git worktree remove .worktrees/feat-glisse-gap-batch && git branch -d feat/glisse-gap-batch`。

**合并记录（2027-01-03 执行）**：

- 预演复跑（main @ `99811bd`，较 §7 的 `71b780f` 又前进 3 笔：electron/lgui 合并与台账，其中 lgui 在 `[Unreleased]` 顶部新增 `### 变更` 节）：`git merge-tree --write-tree --name-only feat/glisse-gap-batch main` → **exit 1，唯一冲突 `CHANGELOG.md`**（追加型：main 的 `### 变更` vs 本分支的 `### 新增`）。
- 冲突解决：`git merge --no-ff feat/glisse-gap-batch` → 手工解 `CHANGELOG.md`：`### 新增`（本分支）在前、`### 变更`（lgui）居中、`### 修复`（cloudy）在后，按 Keep a Changelog 节序三节并存、条目零丢失 → merge commit **`94ae79c`**（父 `99811bd` + `fda9719`；9 文件 +273，含本文档）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：`validate` + `validate --prose` ok；`build-claude-plugin --check` current；eslint（--ignore-pattern `.worktrees/**`）0；定向 18 测（agents-openai / claude-plugin / lib-mentions）18/18；守卫 10/10；test:fast **1351 / 1296 pass / 0 fail / 55 skip**（224.8 s）。
- 推送：`git push origin main`（合并 + 台账两笔）。
- 站点：站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`）。
- 清理：worktree `.worktrees/feat-glisse-gap-batch` 已删（无 junction，主树 node_modules 66/234 完好）；分支已删（was `fda9719`）。
- 未发版（CHANGELOG 条目在 `[Unreleased]`）。

## 7. 冲突预判（merge-tree 实测）

- **当前实测**（2027-01-03，分支 HEAD=`69537ec` × main@`71b780f`）：`git merge-tree --write-tree --name-only HEAD main` → 树 `2c92b6ea3676ce185b4a41efcd2da62fc8e4f017`，**exit 0，零冲突**（main 自 066a8d4 只多 ElectronLiquidGlass 收尾 docs 1 文件 230 行，与本分支零交集）。合并时以届时 main HEAD 复演为准。
- **前次实测**（2027-01-03，分支 HEAD=`a382bc3` × main@`066a8d4`）：树 `61eb96741b58fe297b248b86479f843dc495f9e1`，exit 0 零冲突。分支已先后并入 main@`72dd1ba`（`4258875`）与 main@`066a8d4`（`a382bc3`；main 自 72dd1ba 只多 cloudy 批合并记录 docs 3 文件 +36）。合并时 main 若不再前进：`git merge feat/glisse-gap-batch` 零冲突通过。
- **历史冲突（已解决）**：并入 main@72dd1ba 之前（分支 `9c03d71` × main@`72dd1ba`）merge-tree 报唯一冲突 = `CHANGELOG.md` 追加型——两边都在 `## [Unreleased]` 顶部插入不同小节（我方 `### 新增`、main 的 cloudy 批 `### 修复`）。已在 `4258875` 手工解决：**两节并存，新增在前、修复在后，不删任何一边的条目**。
- **若合并时 main 已再前进**：先 `git merge-tree --write-tree --name-only feat/glisse-gap-batch main` 复演（以实测为准）。预期（INFERENCE）：main 若又有新提交在 `[Unreleased]` 顶部插节，会再撞 `CHANGELOG.md`——同一整合指引：保留全部条目、按既有节序（新增→变更→修复）合并，不删任何一边。其余 5 个文件（2 个 skills yaml、2 个 plugins 生成物、`test/agents-openai.test.mjs`）是纯新增路径，无冲突面。main 若合入改到 `test/` 或 `plugins/100x` 的新批，合并后复跑 `node scripts/build-claude-plugin.mjs --check` 与 §6 的测试命令即可。

## 8. 回滚

- **合并前（分支上）**：`git revert 9c03d71`（单 feat commit；`4258875` 只是并入 main，无需处理），或直接弃用/删除分支。无任何数据副作用（纯文本）。
- **合并后（main 上）**：
  - ff 合并：`git revert 9c03d71` + `git revert <文档提交 sha>`（或一次 `git revert <merge或范围>`）。
  - merge commit 形式：`git revert -m 1 <merge sha>`。
  - 内容级最小回滚：删 `skills/{100x-audit,100x-check-skill}/agents/openai.yaml`、`plugins/100x/skills/{100x-audit,100x-check-skill}/agents/openai.yaml`、`test/agents-openai.test.mjs`，撤 `CHANGELOG.md` 该条 → `node scripts/build-claude-plugin.mjs --check` 应回到 current。

## 9. 上线注意

- **版本号**：不 bump——条目进 `CHANGELOG [Unreleased]`，下次发版随 `release-check.mjs --tag v<版本>` 一并核。
- **npm 包**：`package.json` 的 `files` 白名单含 `skills`（不含 `plugins`）→ 下次 `npm publish` 会自动带上两个新 yaml；本批无需任何发布动作。
- **文档站**：未动 `site/` 内容，无需重建；`docs/` 未动（全仓 `rg 'openai\.yaml' docs/` 无既有文档承诺覆盖面，无从漂移）。
- **Actions 现状**：Actions 被禁（`.agent/memory/known-issues.md`）——本批验收全部为本机实跑，CI 恢复后 `ci.yml` 的 test/lint 会自动覆盖新测试。
- **推送**：等用户明确指令；本分支未 push。

## 10. 已知限制

- **未跑全量**：`npm run test:fast` / `npm run check` 全量未在本分支跑（按风险适度的选择；定向 18 测试 + validate --prose + eslint + verify status + build --check 覆盖全部触面）。合并步骤里保留了全量复验命令。
- **守卫范围**：`test/agents-openai.test.mjs` 钉三行 interface 块**形状**（存在性、缩进、引号、非空），不钉文案语义——改错别字不红，合理边界；`names.length >= 15` 是地板断言，遍历按目录动态进行（增技能自动纳入，漏配即红）。
- **并入 main 的改动**：merge commit `4258875` 带入 main@72dd1ba（cloudy 批等）的全部内容——那是 main 的既有改动，不是本分支交付物，§3 的 6 文件 +42 行仅计本分支自有改动。
- **Critic 形式**：只读 Explore 子代理一轮（见 §5 Critic 记录）；非 Evaluator 级终验。
- **未验证项**：Codex 实际渲染 display_name/short_description 的效果（无 Codex 环境实测，按既有 13 个同构文件推断同效）。

