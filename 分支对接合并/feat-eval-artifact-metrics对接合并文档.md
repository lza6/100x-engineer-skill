# feat/eval-artifact-metrics 对接合并文档

> 分支：`feat/eval-artifact-metrics`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-eval-artifact-metrics`
> 基线：`main` @ `b98ec31`（2027-01-01，`docs(handoff): record the gh-pages rebuild in the feat/instructor-gap-batch merge document`）= merge-base
> main 前进：撰写期间并发会话推进到 `8d5cfb4`（6 个 commit：`dfb343b` → `9d33f5d` → `bb4fe7f` → `98869b5` → `59236cd` → `8d5cfb4`）；对 `8d5cfb4` 复演无冲突，见 §7
> 分支提交（`b98ec31..HEAD`）：`54e3d7c` → `8c1b0ad` →（本文档提交）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-01，merge commit `df7aad6`）；origin/main 已推，worktree 与分支已清理

---

## 0. 一两句话

**这份文档解决什么问题：** `evals/agentic` 的每次 run 记录里加一个 `x100` 字段——工作区里有没有 100x 的运行产物（`none` 无 `.100x/`、`dir` 有目录无 `finished.json`、`finished` 走到 `100x finish`），并让 `--compare` 输出一行两臂的产物计数；同时完成 install 边界的三问只读自查（对照 hyperresearch 安装器三则教训，结论：无缺陷）。

**照它改完能得到什么：** 任何一次 benchmark 结果都能回答「带 `/100x` 的臂到底碰没碰 100x 流程」——2027-01-01 的真实探针给出了答案：**没有**（100x 臂 pass 了隐藏检查、6 turns、$0.77，但整个工作区从头到尾没有建过 `.100x/`）。此前这个事实在结果里完全不可见。install 边界三问有 file:line 证据（卸载只删 manifest 记录且状态一致的项、不写任何 hooks 配置、`--project` 不存在路径会创建目录并真拷贝）。

**背景一句：** Phase A 对标 `jordan-gibbs/hyperresearch` 后唯一立项的差距（D1：eval 只有结果指标、没有过程指标；对照 `codex_bench/README.md` 的 0-vault-notes 事故）。报告：仓库根 `深度研究参考的结果计划指南.md`。

### 优点

- **纯观测字段，不改任何门**：`ok` / `srcLoc` / `seconds` / `runner` 不动；`--selftest` 原有断言照旧。回滚就是 revert。
- **向后兼容**：旧结果文件（2026-12-31、2027-01-01 两轮，都没有 `x100` 键）在 `--compare` 里显示 `n/a`，其余数字照常。
- **三态枚举够用且不夸张**：`none` / `dir` / `finished` 区分「没碰」「只建了目录」「走到 finish」；README 明确写它是**产物存在性，不是 adherence**。
- **自检零模型零网络**：selftest +3 行三态断言；test 里 fake-good 断言 `none`、壳 runner 建 `.100x` 断言 `dir` / `finished`。
- **口径有实测依据**：探针证据随分支入库（`evidence/P2A-x100-artifact-probe.{json,md}`），不是想象的产物形态。
- **P3-A 自查有 file:line**：`evidence/P3A-install-boundary.md` 逐条给出 install/uninstall 的删除与写入保护位置；三问两个「不是缺陷/已防住」，一个「非缺陷（设计选择）」。
- **改动面小**：5 文件 +77/−3，外加 3 个 evidence 文件与本文件。

### 缺点

- `x100` 测的是产物存在性，不是流程真实性：`dir` 只证明「碰过 100x」，不证明走了评审轮（README 措辞已限定）。
- 只看工作区内的 `.100x/`：agent 把产物写到别处、或建了又清理，都读作 `none`（探针核实过 `~/.100x` 也没有新文件，但这只是这一次的情形）。
- 探针 n=1（1 任务 1 次）：证明「可以 pass 而无产物」存在，不是频率估计。
- 新字段要等下一次真实 benchmark 才会出现在真结果文件里；本轮不重跑（除已批准的 1 次 $0.77 探针外没有新增模型花费）。
- 未跑独立 Critic 子代理（改动 L1、纯观测；如需可补）。

### 前后对比

| 维度 | 之前（main @ b98ec31） | 之后（本分支） |
|---|---|---|
| 每次 run 的记录 | `{task, arm, ok, detail, srcLoc, seconds, runner}` | 同左 + `x100: 'none' \| 'dir' \| 'finished'` |
| `--compare` 输出 | 任务表 + geomean/CI/sign-test 行 | 末尾多一行 `100x artifacts: arm X/N with .100x (F finished), baseline …` |
| `--selftest` | 11 行 ok | +3 行三态断言（bare→none、mkdir→dir、finished.json→finished） |
| `test/agentic-benchmark.test.mjs` | 5 tests | 6 tests（新增壳 runner 造 .100x 的端到端用例） |
| 能否回答「/100x 臂跑没跑 100x 流程」 | 不能（只能看 ok/srcLoc） | 能（产物级：`none` 即没碰） |
| install 边界三问 | 未核查 | 已核查：`evidence/P3A-install-boundary.md`（无缺陷） |
| CHANGELOG | — | `[Unreleased]` +1 条 |
| 技能文本 / CLI / 站点 / verify 台账 | — | **零改动** |

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

### 总表（从 P0 到全部完成）

| 步骤 | 内容 | 状态 | 依据 |
|---|---|---|---|
| Phase A | 对标 `jordan-gibbs/hyperresearch`（v0.13.3 @ `ea74a73`）：九部分报告 + 状态文件 `深度研究参考的结果计划指南.md` | **DONE**（2027-01-01） | 状态文件全文 + 附录 |
| B0 拍板 | AskUserQuestion 4 项：B0 暂缓（后由「新分支解决上文所有问题」指令覆盖）、口径等真实产物形态、允许 1 次真实 run（~$0.8）、stop-gate 不立项 | **DONE**（2027-01-01） | 状态文件 Decisions |
| 探针 | 1 次真实 `/100x` 臂 run（coupon-fix、`--keep`、CLAUDE 2.1.358、claude-opus-5、$0.767、6 turns、186.7s、pass +1 行）→ 工作区**无 `.100x/`** | **DONE** | `evidence/P2A-x100-artifact-probe.{json,md}` |
| B-P2-1 | `x100` 产物字段：run.mjs / score.mjs / test / README / CHANGELOG | **DONE**（`54e3d7c`） | §3、§5 |
| B-P3-1 | install 边界只读自查（三问对照 hyperresearch #206 / 0.13.1 / #155） | **DONE**（`8c1b0ad`）：无缺陷，无代码改动 | `evidence/P3A-install-boundary.md` |
| 验证 | 定向（selftest / 6 tests / eslint / compare 实测）+ 全量 test:fast + validate --prose | **DONE**（§5 表） | 实跑输出 |
| 对接合并文档 | 本文件（10 章 + §0/§0.5 + 附录） | **DONE**（本文档提交） | 本文件 |
| 合并 | 用户说「合并」→ `--no-ff` merge → 复跑门禁 → push | **DONE**（2027-01-01：merge `df7aad6`，门禁全绿，push + 清理完成） | §6 合并记录 |
| 上线 | push 后（站点未动无需重建；版本不 bump；Actions 仍被禁，push 不触发 CI） | **DONE**（已 push；gh-pages 未动 `c212a9f`） | §9 |
| 收尾 | 状态文件批次表更新（已在主树更新，见前瞻）；合并后如需要再补「已合并」 | **DONE**（状态文件已补「已合并」） | 状态文件 Next Gate |

**P0 / P1 为空**：Phase A 逐项对账后判 P0、P1 无新项（主项目既有 P0 级问题——Actions 被禁、trust FAIL——属运营/账号事务，记录在 `.agent/memory/known-issues.md`，不属本次对标）。本条线从 P2 直入，无跳过项。

**全部完成的判定**：§6 合并后门禁全绿（selftest、agentic test、lint、validate --prose）+ `git push origin main` 成功 + 状态文件批次表全 DONE（合并后由用户或执行合并者补「已合并」一行）。

### 下一步怎么做（按顺序照做即可）

1. **看分支差异**（可选）：`git -C "<worktree>" diff b98ec31..HEAD --stat`（改 5 文件 +77/−3；新 3 个 evidence + 本文件）。
2. **回一句「合并」**：收到指令后在 `main` checkout 上 `git merge --no-ff feat/eval-artifact-metrics -m "Merge feat/eval-artifact-metrics: the x100 artifact field in agentic benchmark results"`（§7 实测对 main @ `b98ec31` 零冲突；若 main 又前进，先重跑一次 merge-tree 预演）。
3. **合并后复跑门禁**（全部期望 exit 0）：`node evals/agentic/run.mjs --selftest`、`node --test test/agentic-benchmark.test.mjs`、`npm run lint`、`node bin/100x.mjs validate --prose`（§6 有完整命令表）。
4. **push**：`git push origin main`（Pages 工作流重建站点——本分支未动 `site/`、未动 README.md，无额外产物；Actions 被禁期间 push 不触发 CI，属常态）。
5. **清理**：`git worktree remove .worktrees/feat-eval-artifact-metrics`；`git branch -d feat/eval-artifact-metrics` 可留可删。
6. **收尾记录**：把状态文件 `深度研究参考的结果计划指南.md` 的 Next Gate 改「已合并（merge sha）」——本分支作者已完成合并前的一切更新。

## 1. 元信息

- 仓库：`100x-engineer-skill`（`package.json` v0.2.3，MIT，Node ≥ 22）
- 分支：`feat/eval-artifact-metrics`；worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-eval-artifact-metrics`（`.worktrees/` 已写入 `.git/info/exclude`，不进 git status）
- 基线：`main` @ `b98ec31`（= merge-base；撰写期间 main 未前进，与 origin/main 一致，2027-01-01）
- 分支 commit 列表（`b98ec31..HEAD`，时间序）：
  1. `54e3d7c` feat(evals): record the x100 artifact field in agentic benchmark results（5 files, +77/−3）
  2. `8c1b0ad` docs(evidence): add the P2A probe record and the P3A install boundary self-check（3 新文件）
  3. （本文档提交）docs(handoff): add the feat/eval-artifact-metrics merge document（本文件）
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-01，merge commit `df7aad6`；origin/main 已推）

## 2. 背景与验收范围

### 用户拍板原文要点

- Phase A 报告落盘后，AskUserQuestion 4 项：「B0 审批门」= 暂不批准（Phase A 到此）、「P2-A 指标口径」= 等真实 run 产物形态后定、「付费 run」= 允许 1 次（~$0.8）、「P2-B stop-gate」= 不立项。
- 随后新指令：「请你在这个新分支当中解决你上文的所有问题吧……开新分支……在该目录（分支对接合并）下出文档……越详细越好……等我指令我会叫你合并进主分支」——即 Phase B 开工：P2-A（eval 产物指标）+ P3-A（install 边界只读自查），在独立分支做完、本地验收、写对接合并文档、不合并 main。
- 「这份报告没有给出清晰的下一步怎么做和从 P0 到全部完成的完整计划」→ 本文件 §0.5 与 §6 补齐（格式对齐 `feat-context-budget-gate对接合并文档.md` 的 §0/§0.5 模板）。

### 批次边界

- **做**：x100 产物字段（run.mjs / score.mjs / test / evals README / CHANGELOG）+ 1 次已获批准的探针 run 的 evidence + P3-A 只读自查 evidence + 本对接文档。
- **不做**：stop-gate（已裁不立项）；golden prompt 快照（Phase A 判不迁移：100x 无渲染层，git diff + validate + budget + prose + review 已覆盖）；任何技能文本、CLI 行为、站点、verify 台账改动；不重跑 benchmark。

### 验收标准清单

| # | 标准 | 结果 |
|---|---|---|
| A1 | 每次 run 的结果 JSON 带 `x100` 字段（none/dir/finished 三态） | 通过（run.mjs:190 附近 run 对象；selftest + test 双双断言） |
| A2 | `--compare` 输出两臂产物计数行；旧结果文件显示 `n/a` | 通过（旧文件与 fake 结果实测，§5） |
| A3 | `--selftest` 覆盖三态；`test/agentic-benchmark.test.mjs` 有新用例 | 通过（+3 行 selftest；6 tests / 6 pass） |
| A4 | 文档同步：`evals/agentic/README.md`（字段 + compare 行 + 限制措辞）+ `CHANGELOG.md` Unreleased | 通过（§3 修改表） |
| A5 | 全量 fast 套件全绿 | 通过（1155 / 1102 pass / 0 fail / 53 skipped，1099s） |
| A6 | P3-A 三问有 file:line 证据；无缺陷或如实记录 | 通过（`evidence/P3A-install-boundary.md`，无缺陷） |
| A7 | 对接合并文档 10 章 + §0/§0.5 + 附录 | 本文件 |
| A8 | 状态文件（`深度研究参考的结果计划指南.md`）批次表/Validation Matrix/Next Gate 更新 | 通过（主树 untracked 文件，不在本分支提交范围） |

## 3. 改动总览

`git diff b98ec31..54e3d7c --shortstat`：`5 files changed, 77 insertions(+), 3 deletions(-)`；`8c1b0ad` 加 3 个新 evidence 文件；本文档提交加本文件。全分支合计 6 个修改文件 + 4 个新文件（含本文件），无删除。

| 文件 | 增/改 | 内容 |
|---|---|---|
| `evals/agentic/run.mjs` | +30 / −2 | `x100Artifacts(dir)` 函数（三态）；run 对象加 `x100` 字段；`selftest()` 加三态断言（3 行）；`printCompare()` 加 `100x artifacts:` 行；import `x100ArtifactCounts` |
| `evals/agentic/score.mjs` | +17 | `x100ArtifactCounts(runs)` 纯函数（counted/dir/finished）；`scoreSelftest()` 加固定向量（含缺字段的 run 不计入） |
| `test/agentic-benchmark.test.mjs` | +27 | fake-good 断言 `x100 === 'none'`；新测试：壳 runner 先建 `.100x` 读 `dir`、再写 `finished.json` 读 `finished`（且 ok 仍为 false——产物不换通过） |
| `evals/agentic/README.md` | +2 / −1 | 「记录了什么」加 `x100` 条目（含「产物存在性 ≠ 流程真实性」限定）；compare 段尾加产物计数行说明 |
| `CHANGELOG.md` | +1 | `[Unreleased] / 新增` 一条 |
| `evidence/P2A-x100-artifact-probe.json` | 新 | 探针 run 的结果 JSON（原样嵌入 result；kept 工作区观察字段；路径用 `<TEMP>` 占位避开 no-personal-paths 守卫） |
| `evidence/P2A-x100-artifact-probe.md` | 新 | 探针命令、输出摘要、工作区观察（无 `.100x/`、`~/.100x` 无新文件）、结论 |
| `evidence/P3A-install-boundary.md` | 新 | install 边界三问的 file:line 结论（无缺陷） |
| `分支对接合并/feat-eval-artifact-metrics对接合并文档.md` | 新 | 本文件 |

## 4. 行为变更面

- **CLI**：`100x` 命令数与行为零变化（未动 `bin/`、`lib/`、`skills/`）。变的是 **eval 脚手架** `evals/agentic`。
- **结果 JSON schema**：`--out` 写出的每个 run 对象新增一个键 `x100`（字符串，`'none' | 'dir' | 'finished'`），位于 `seconds` 与 `runner` 之间：
  - `none`：工作区没有 `.100x/`（没碰 100x 流程）；
  - `dir`：有 `.100x/` 但没有 `finished.json`（碰过，没走到 finish）；
  - `finished`：有 `.100x/finished.json`（走到了 `100x finish`）。
  - 既有键（`task/arm/ok/detail/srcLoc/seconds/runner`）与形状全部不变。
- **`--compare` 输出**：末尾新增一行，例如 `100x artifacts: arm 0/3 with .100x (0 finished), baseline 0/3 with .100x (0 finished)`；输入文件里没有 `x100` 键（旧结果文件）时该项显示 `n/a`，其余输出逐字不变。
- **`--selftest` 输出**：新增 3 行 `ok  x100 artifacts: …`（bare→none、mkdir→dir、finished.json→finished），总行数与「selftest ok」的语义不变（任一行 FAIL 仍 exit 1）。
- **技能 / 配置键 / doctor 项 / 站点 / verify 台账**：零变化。
- **数据文件**：无新数据文件；`evidence/` 新增 3 个只读证据文件。
- **兼容性与迁移**：无数据迁移。旧结果文件（`evals/agentic/results/2026-12-31-*`、`2027-01-01-*`）无 `x100` 键 → `x100ArtifactCounts` 忽略缺键 run → compare 显示 `n/a`；新跑出的结果文件带键，跨文件 compare 时 n/a 与数字并存（分母只算带键的 run）。

---

## 5. 验收证据

以下命令全部在 worktree `…\.worktrees\feat-eval-artifact-metrics`、分支 `feat/eval-artifact-metrics` @ `8c1b0ad`（本文档提交前）实际跑过。

### 门禁与测试

| 命令 | 结果 |
|---|---|
| `node evals/agentic/run.mjs --selftest` | `selftest ok`；新增 3 行：`ok  x100 artifacts: a bare workspace reads none` / `…a .100x directory without finished.json reads dir` / `…finished.json reads finished` |
| `node --test test/agentic-benchmark.test.mjs`（改动前基线） | 5 tests / 5 pass / 0 fail（3.0 s） |
| `node --test test/agentic-benchmark.test.mjs`（改动后） | **6 tests / 6 pass / 0 fail**（21.4 s；新用例耗时来自两次壳 runner 端到端） |
| `npx eslint evals/agentic/run.mjs evals/agentic/score.mjs test/agentic-benchmark.test.mjs` | exit 0，无输出 |
| `node evals/agentic/run.mjs --compare evals/agentic/results/2027-01-01-claude-100x.json evals/agentic/results/2027-01-01-claude-baseline.json` | 旧文件兼容：`100x artifacts: arm n/a, baseline n/a`（其余行逐字不变：geomean 1.20 … p = 1.0000） |
| `--runner fake-good` / `fake-bad` 产出的新结果文件 compare | `100x artifacts: arm 0/3 with .100x (0 finished), baseline 0/3 with .100x (0 finished)` |
| `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（全量 fast，后台单跑） | **1155 tests / 1102 pass / 0 fail / 53 skipped**（1099.2 s，exit 0） |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（exit 0） |

说明：53 个 skipped 是 `X100_FAST` 排掉的浏览器驱动项（与 main 上的既有口径一致）；本分支未碰浏览器相关代码，未跑含浏览器项的完整 `npm test`。DEP0190（shell+args 弃用警告）出现在其它既有测试的输出里，改动前定向跑本测试文件没有该警告，与本次改动无关。

### P2A 探针（1 次真实 100x 臂 run，已获批准）

```bash
AGENTIC_PREFIX=/100x AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none" \
  node evals/agentic/run.mjs --runner claude --arm 100x --tasks coupon-fix --repeat 1 --keep --timeout 900 \
  --out <tmp>/agentic-keep-probe-100x.json
```

```text
pass coupon-fix [100x] 186.7s, +1 src lines
kept <TEMP>/agentic-coupon-fix-R8fvuZ
```

runner 摘要：`claude-opus-5`，`costUsd 0.7673298`，`turns 6`，`durationMs 180322`。kept 工作区顶层 = `.git/ .gitignore .ignore BRIEF.md graft/ src/`——**没有 `.100x/`**；`src/cart.mjs` 相对 seed 改 1 行；`~/.100x` 无 2027-01-01 12:00 后的新文件。完整记录：`evidence/P2A-x100-artifact-probe.{json,md}`。

**结论**：这次真实 run 的 `x100` 读数 = `none`——带 `/100x` 前缀且通过隐藏检查，不代表 100x 流程被执行。这正是字段存在的理由；对比 hyperresearch `codex_bench/README.md` 记录的 0-vault-notes 事故，是同一失败模式在 100x 上的第一次现场证据。

### P3A install 边界只读自查（摘要）

对照 hyperresearch 三则安装器教训，三问全部有 file:line 答案（全文见 `evidence/P3A-install-boundary.md`）：

| 问 | 答 | 关键位置 |
|---|---|---|
| uninstall 会不会删用户自建/编辑的技能目录？ | **不会**：删除只认 manifest 记录 + 删除前状态校验（link 仍指向记录 target、copy hash 一致、file sha 一致、dir 非空不删）；内容相同但别人装的目录显式不记录（防卸载误删） | `lib/install.mjs:292-299, 417-431, 432-453, 454-464, 472-482` |
| install 写哪些全局路径？碰 hooks 配置吗？ | 写 `~/.100x`（manifest/bin/repo/config.json/profile.md）、`~/.local/bin`、`~/.agents/skills`、`--also/--also-dir` 目录、`--project` 目录；`config.json`/`profile.md` 为 overwrite:false、symlink 不写穿、内容不同不覆盖。**不写任何 hooks/settings 配置文件**（全文无 hook 写入） | `lib/install.mjs:184-407, 265-284, 329-331` |
| `--project` 指向不存在的路径是否静默假成功？ | **会创建目录并真拷贝完**（`ensureDir` 递归 mkdir + copySkill 真拷 + 输出逐条 created/copied + 打印 copies 去向），非假成功；与 hyperresearch #155（空 vault 假成功）不同类。判定：非缺陷（`mkdir -p` 语义的设计选择） | `lib/install.mjs:152-154, 204-219, 335-355`；`lib/commands/install.mjs:77-80` |

**判定：无缺陷，无代码改动。** P3-A 全部交付即该 evidence 文件与其 commit（`8c1b0ad`）。

### 独立 Critic 审查

本轮**未跑**独立只读子代理 Critic。理由：改动 L1（5 文件 +77/−3，纯观测字段、不改门禁、不改技能/CLI），定向+全量验证均绿。如需补跑，把 §3 修改表与 §5 证据行直接喂给只读子代理即可。

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

以下在**主 checkout**（`Desktop/100x/100x-engineer-skill`，main）执行（2027-01-01 已执行，记录见本节末）：

```bash
# 1. 确认主 checkout 状态（别的会话的未跟踪 *参考的结果计划指南.md 与本任务无冲突，不参与合并）
git status --short

# 2. 重新预演冲突（main 可能又前进；实测见 §7）
git merge-tree --write-tree --name-only feat/eval-artifact-metrics main
# 期望：exit 0，首行是 tree OID（b98ec31 时是 fc188fc5446caf2b00c7ee7244ac5d4e499ea2aa），其后没有任何文件名。
# 若列出文件 → 冲突出现，按 §7 的说明处理（本分支与 main 之间目前无任何冲突文件）。

# 3. 合并（--no-ff 保留分支记录）
git merge --no-ff feat/eval-artifact-metrics -m "Merge feat/eval-artifact-metrics: the x100 artifact field in agentic benchmark results"

# 4. 合并后复跑门禁（全部期望 exit 0）
node evals/agentic/run.mjs --selftest
node --test test/agentic-benchmark.test.mjs
npm run lint
node bin/100x.mjs validate --prose
# 可选：npm run test:fast（本机需 --test-concurrency=2 或直接用 test-fast；本分支实跑 1155/1102/0/53）

# 5. 推送（Pages 工作流属 gh-pages legacy 状态；本分支未动 site/，无额外产物要重建）
git push origin main

# 6. 清理
git worktree remove .worktrees/feat-eval-artifact-metrics
# git branch -d feat/eval-artifact-metrics   # 可留可删
```

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `916463f`，`origin/main` 同点；比 §7 最终复演点 `8d5cfb4` 又前进 `3263b19`/`916463f` 两个纯文档提交——01-01 收尾与计划文档审计，均未碰本分支文件）：`git merge-tree --write-tree --name-only feat/eval-artifact-metrics main` → 单 OID `c661ec6f6e7288b64bc9b3e387df3662e20afcda`，exit 0，零冲突。
- `git merge --no-ff feat/eval-artifact-metrics` → merge commit **`df7aad6`**（父 `916463f` + `05ad27d`；9 文件 +493/−3；`CHANGELOG.md` 自动合并——x100 条目落在 `[Unreleased] → ### 新增` 首位）。
- 合并后门禁全绿：`node evals/agentic/run.mjs --selftest` ok；`node --test test/agentic-benchmark.test.mjs` **6/6**；`npm run lint` exit 0；`node bin/100x.mjs validate --prose` ok；`npm run test:fast` **1155 tests / 1102 pass / 0 fail / 53 skipped**（293.6 s，exit 0）。
- 清理：worktree `.worktrees/feat-eval-artifact-metrics` 已删（`node_modules` junction 先拆，main 的 node_modules 未受影响）；分支 `feat/eval-artifact-metrics` 已删（`git branch -d`，was `05ad27d`）。
- 推送：`git push origin main`（`916463f` → 含 merge `df7aad6` 与本文档标记提交）；gh-pages 未动（仍 `c212a9f`——本分支无站点同步内容变化）；未发版（0.2.3）。

## 7. 冲突预判（merge-tree 实测）

`git merge-tree --write-tree --name-only feat/eval-artifact-metrics main`（2027-01-01，main = `b98ec31`，与 origin/main 一致）：

```text
fc188fc5446caf2b00c7ee7244ac5d4e499ea2aa
exit=0
```

首行 tree OID、其后**零文件名** → 与 main **无冲突**，无需任何逐文件整合。（同一命令对 `origin/main`：同结果。）

**main 前进后复演（最终态）**：撰写期间 main 由并发会话推进 6 个 commit 到 `8d5cfb4`（`dfb343b` CHANGELOG 一行 → `9d33f5d` memory → `bb4fe7f` agent skill → `98869b5` verify logs → `59236cd` 收尾报告 → `8d5cfb4` evidence 措辞），对最新 main 再跑同一命令：

```text
a7a082c57b939cbb5ec646c4ff2f4a995c865569
exit=0
```

仍零冲突。其中 `dfb343b` 也在 `CHANGELOG.md` 的 `[Unreleased]/新增` 段加了一行（context budget gate）——与本分支的 x100 行自动合并成功（merge-tree exit 0），无需手工整合。

同时在途的远端 feat 分支预演（同一命令，把 `main` 换成相应 ref）：

| 对照 ref | 结果 | 说明 |
|---|---|---|
| `origin/feat/context-handoff` | exit 0，零冲突 | — |
| `origin/feat/trendshift-badge-devin-desktop` | exit 0，零冲突 | — |
| `origin/feat/dsh-plugin` | **exit 1**，8 个冲突文件：`docs/dsh.md`、`docs/install.md`、`dsh/cli-shim.mjs`、`dsh/cordis.patch.yml`、`dsh/index.mjs`、`dsh/skills.mjs`、`package.json`、`test/dsh-plugin.test.mjs` | 全部是该分支与 **main 之间**的 add/add 或 content 冲突（它不在 main 里、基线早于 main 的 dsh 提交）；**与本分支改动文件零重叠**——无论谁先合，都不产生跨分支整合工作。该分支合并时按它自己的对接文档处理 |

本分支只碰 `evals/agentic/*`、`test/agentic-benchmark.test.mjs`、`CHANGELOG.md`、`evidence/`、`分支对接合并/`。若 main 在合并前又被并发会话推进：重跑一次 step 2；唯一有理论冲突可能的是 `CHANGELOG.md` 的 `[Unreleased]/新增` 段（别的分支若同时改这一区域）——届时以 main 版为底，把本分支那条（`x100 产物字段`）按序插入即可，无代码冲突面。

## 8. 回滚

- 合并前丢弃：`git branch -D feat/eval-artifact-metrics` + `git worktree remove .worktrees/feat-eval-artifact-metrics`。
- 合并后整批回滚：`git revert -m 1 <merge sha>`（一次撤销 docs + evidence + feat 三个提交）。
- 分批回滚：`git revert 54e3d7c`（代码+测试+README+CHANGELOG）；`git revert 8c1b0ad`（evidence）；文档提交同理。
- 数据影响：无持久化数据、无迁移；revert 后旧结果文件照常被 `--compare` 读取（缺键容忍逻辑在 revert 后不存在，但旧文件此前也没有该键，等价于回到改动前）。

## 9. 上线注意

- **版本号不 bump**：`package.json` 0.2.3 不动；CHANGELOG 条目留在 `[Unreleased]`。
- **站点不重建**：`site/` 与根 `README.md` 零改动；push main 后 Pages 若经 gh-pages legacy 分支不会自动更新（known-issues 在案），本分支无站点内容变化，无影响。
- **Actions 仍被禁**（最后 run 2026-12-28T17:21Z）：push 不会触发 CI；本地验证即门（§5）。
- **npm 不发布**：无版本、无 release。
- push 后如有并发会话共享 main，无共享文件被本分支触碰（`workflow_status.md`、`test_ledger.md` 未改）。

## 10. 已知限制

- `x100` 是**产物存在性**指标，不是流程真实性：`dir` 只证明碰过 100x，不证明走了评审轮；README 措辞已限定，引用结果时不得写成 adherence。
- 只检查工作区内的 `.100x/`；产物写到别处/建了又删读作 `none`。
- 探针 n=1（coupon-fix、1 次、claude-opus-5、2.1.358 CLI）：证明「pass 且无产物」存在，不是频率估计；其它任务/模型/更复杂任务是否常建 `.100x/` 未知（值得下一轮 benchmark 顺带观察——新字段就位后无需额外工作）。
- 本轮不重跑 benchmark：现有两轮结果文件（2026-12-31、2027-01-01）无 `x100` 键，compare 显示 `n/a`；要看到真实分布需下一次带该字段的 run。
- 未跑独立 Critic 子代理（L1 改动；需要可补）。
- 未跑含浏览器项的完整 `npm test`（只跑 `test:fast` + 定向；skipped 53 为 `X100_FAST` 既定行为）。
- P3-A 为读码级自查（未做运行时注入验证——不需要，结论不依赖运行）；`~/.100x` 的 mtime 判断依赖本机时钟。
- 状态文件 `深度研究参考的结果计划指南.md` 位于主 checkout 根（untracked，不随本分支提交）：其批次表/Next Gate 已由本分支作者在主树更新，合并后如需再改由执行合并者补一行「已合并（merge sha）」。

## 附录：提交记录

```text
54e3d7c feat(evals): record the x100 artifact field in agentic benchmark results    (2027-01-01)
8c1b0ad docs(evidence): add the P2A probe record and the P3A install boundary self-check  (2027-01-01)
（本文档提交）docs(handoff): add the feat/eval-artifact-metrics merge document      (2027-01-01)
```

配对文件：

- 状态文件（Phase A 九部分报告 + 本批在案）：`深度研究参考的结果计划指南.md`（主 checkout 根）
- 探针证据：`evidence/P2A-x100-artifact-probe.json` / `evidence/P2A-x100-artifact-probe.md`
- P3-A 自查：`evidence/P3A-install-boundary.md`
- 参考仓库（临时克隆，未随仓库分发）：`hyperresearch` main @ `ea74a73af425b7ab855864be9fdb6355de90d2bd`（2026-12-08）

