# feat/agentic-benchmark 对接合并文档

## 0. 一页速览（这份文档解决什么 → 改完得到什么）

**一句话**：100x 一直没有"同一个 agent 用 / 不用 100x 差多少"的可执行度量——README 的 benchmark 段只有占位，既有盲评 bakeoff 又卡在 Cursor 登录；本分支交付一个零依赖、可离线自检的 agentic 结果基准脚手架（3 个带隐藏检查的小任务 + good/bad 参考 + 统计口径 + claude -p runner），并用它跑了首轮 6 个真实无头会话，把一条不依赖 Cursor 的度量通道和一组可复算数字放进了仓库。

**按文档合完之后能得到的效果**：CI 每次自动跑 `node evals/agentic/run.mjs --selftest`，证明隐藏检查"seed 必败、good 必过、bad 必抓"（零模型、零网络，约 2 秒）；任何人用 `--runner claude`（或任意 shell 命令）就能复跑 3 个任务，用 `--compare` 出中位数、几何均值、bootstrap 95% 区间、精确符号检验。首轮 6 个 run 全过、srcLoc 1/5/17 vs 1/5/19（p = 1.0，只证明管道通，不下结论）。

**优点**：零依赖；selftest 进 CI（约 2 秒，零 API）；任务 2 个取自 100x 自己的文档例子 + 1 个外部安全任务（混合）；统计口径沿用 `evals/PROTOCOL.md`（5 胜 0 负 p = 0.0625，6 胜 0 负才 0.03125）；runner 可插拔（`fake-good|fake-bad|fake-good-commit|claude|<shell>`）；纯新增，不碰 `lib/`、`skills/`、插件、发布物，`git revert` 一步可回滚。

**缺点**：首期只有 3 个单文件小任务，n = 1 下不了结论；真跑要模型额度（首轮 6 run 约 30 分钟会话时间 + 1 次 model-check）；两臂都带操作者全局 CLAUDE.md（Ponytail 规则）这一环境带入；100x 臂会走 `100x proof` 流程，会话明显更长（752 s vs 162 s）。

**前后对比**：

| | 之前（main `abf17ad`） | 之后（合并本分支） |
|---|---|---|
| 量化效果证据 | `README.md:60` 占位注释；bakeoff 阻塞于 Cursor 登录 | `evals/agentic/`：selftest + 3 任务 + 统计 + 首轮 6 run 结果（`evals/agentic/results/2026-12-31-claude.md`） |
| 度量通道 | 只有 Cursor SDK 回执一路 | 新增 `claude -p` 无头 CLI 通道（`--runner claude`），不依赖 Cursor |
| CI | 无基准相关 step | `test` job 多一步 `node evals/agentic/run.mjs --selftest`（零 API） |
| 测试 | 1280 | 1288（+8：5 agentic + 3 shortcut-debt） |
| 债务标记 | 无约定 | `shortcut: <上限>, <何时升级>` 注释约定 + `scripts/shortcut-debt.mjs` 采集（本仓当前 Clean ledger） |
| hooks / 子代理注入 | 未评估 | 已评估：**不需要**（judge 的 reviewTask / brief 自洽；73 个 review/rounds 测试佐证），零代码改动 |

**怎么读这份文档**：合并人照 §6、§7 操作；合并后按 §6 的复验清单跑；出问题按 §8 回滚；上线注意 §9；限制 §10。

## 1. 元信息

| 项 | 值 |
|---|---|
| 分支 | `feat/agentic-benchmark`（本地分支，未 push） |
| worktree | `C:\Users\<name>\Desktop\100x\.worktrees\agentic-benchmark` |
| 分支基线 | `da77a36`（开工时 main 的 HEAD） |
| 提交（旧 → 新） | `759d5a0` → `610d286` → `8e710d7` → `1556245` |
| 当前 main | `abf17ad`（品牌迁移：去原作者痕迹 + Updating 节）——比基线多 1 个提交，+488/−1294，135 文件 |
| 状态 | 已合并（2026-12-31：merge commit `87183dd` → main；对当刻 main 零冲突） |
| 产出日期 | 2026-12-31 凌晨（Phase A 2026-12-30，B0 批准后开工） |
| 来源 | `极简编码参考的结果计划指南.md`（Phase A 对标 `DietrichGebert/ponytail` @ `c0184881`）的 B0 批准批次 |
| 改动规模 | 24 文件，+1077（`git diff da77a36...feat/agentic-benchmark --stat`） |

提交清单：

| 提交 | 批次 | 标题 | 文件数 |
|---|---|---|---:|
| `759d5a0` | B-P2-1 | feat(evals): add an agentic outcome benchmark scaffold (selftest, hidden checks, stats) | 18（+772） |
| `610d286` | B-P3-3 | test(evals): record the first claude -p benchmark run (3 tasks, baseline vs 100x) | 4（+148） |
| `8e710d7` | B-P3-1 | feat(scripts): add the shortcut debt ledger (shortcut: marker convention) | 2（+158） |
| `1556245` | B-P3-1 | fix(scripts): keep the shortcut debt ledger's own header out of the ledger | 1（+2/−3） |

## 2. 背景与验收

**背景**：Phase A 把 `DietrichGebert/ponytail`（v5.4.0，MIT，234 文件）与主项目对标，结论是无 P0/P1，最大缺口是**没有量化效果证据**（`README.md:60` 占位；`project_specs.md:17,89,111` 的 v0.3.0 bakeoff + benchmark 阻塞于 Cursor 登录）。参考仓库的 `benchmarks/agentic/`（39 任务无头会话 + 隐藏检查 + good/bad 参考 `--selftest` 进 CI + 中位/几何均值/bootstrap/符号检验）是最可迁移的方法论。

**用户 B0 拍板（四问四答，2026-12-31 00:3x，AskUserQuestion）**：

1. 范围 → **P2-1 + P3-1 + P3-2 实验**。
2. 基准真跑 runner → **无头 CLI（claude -p）**。
3. 首期任务场景 → **混合**（2 个 100x 自有 + 1 个外部）。
4. 分支 → **`feat/agentic-benchmark`**（worktree `.worktrees/agentic-benchmark`）。

**验收标准**：

| 编号 | 标准 | 结果 |
|---|---|---|
| ACC-B1 | `node evals/agentic/run.mjs --selftest` 退出 0——good 参考全过、bad 参考被抓；零网络/零 API | 达成（10 条 ok + `selftest ok`） |
| ACC-B2 | 假 runner 端到端产出评分文件；`node --test` 全过；CI 有 selftest step 并有测试断言 | 达成（`fake-good`/`fake-bad`/`fake-good-commit`；5 条测试；`test/agentic-benchmark.test.mjs` 断言 ci.yml） |
| ACC-B3 | 文档写明统计口径与限制；`README.md:60` 占位保持原样 | 达成（`evals/agentic/README.md`、`docs/readme/benchmark(.en).md` 增补；README 未动） |
| ACC-B4 | `validate --prose`、eslint、`test:fast` 通过 | 达成（见 §5） |
| ACC-P3-1 | `shortcut:` 约定 + 采集脚本 + 测试；本仓 clean ledger | 达成（3 测试；`No shortcut debt. Clean ledger.`） |
| ACC-P3-2 | hooks/子代理注入评估结论 + 证据 | 达成（结论：不做；`lib/review.mjs:442-450` 自洽 + 73 测试通过） |
| ACC-P3-3 | claude -p 真跑落盘 + 结果说明 | 达成（6 run + 1 model-check + `2026-12-31-claude.md`） |

## 3. 改动总览

### 3.1 B-P2-1 · agentic 结果基准脚手架（`759d5a0`，18 文件 +772）

| 文件 | 改动 |
|---|---|
| `evals/agentic/README.md`（新，65 行） | 方法与限制、3 任务表、selftest / 真跑 / compare 命令、记录字段、与 `evals/PROTOCOL.md` 的关系 |
| `evals/agentic/tasks.mjs`（新，98 行） | 3 个任务定义（brief + 隐藏检查）、seed 复制、good/bad 参考 |
| `evals/agentic/score.mjs`（新，137 行） | 纯函数：`median`/`geomean`/`bootstrapCI`（种子化 mulberry32）/`signTest`（精确双侧）/`summarize`/`compare` + `scoreSelftest` 固定向量 |
| `evals/agentic/run.mjs`（新，249 行） | CLI：`--selftest` / `--runner`（fake-*/claude/shell）/`--arm` / `--repeat` / `--timeout` / `--out` / `--compare` / `--keep`；srcLoc 按 seed 提交取 `git diff --cached <seed> --numstat`（测试文件不计）；runner 摘要读取（model/cost/turns） |
| `evals/agentic/runners/claude.mjs`（新，41 行） | `claude -p --output-format json`，prompt 走 stdin；`AGENTIC_PREFIX=/100x` 用技能臂；`AGENTIC_CLAUDE_ARGS` 传旗标；写 `AGENTIC_RUNNER_REPORT`（`model`/`costUsd`/`turns`/`durationMs`） |
| `evals/agentic/fixtures/**`（新，9 文件） | `coupon-fix`（自 `docs/examples/fix-receipt.md` 的 SAVE10 例）、`coupon-missing`（自 README 的"不存在优惠码"例）、`safe-path`（外部，仿 ponytail safety 任务）各含 seed/good/bad |
| `test/agentic-benchmark.test.mjs`（新，5 测试，85 行） | selftest 退出码与必含行；统计固定向量；fake runner 端到端；`fake-good-commit`（agent 自己 commit 后行数照算）；ci.yml 含 selftest step |
| `.github/workflows/ci.yml`（+2 行） | `test` job 在 `npm run test:fast` 之后加 `run: node evals/agentic/run.mjs --selftest`（带注释） |
| `docs/readme/benchmark.md` / `.en.md`（各 +约 10 行） | 增「用脚手架跑（evals/agentic）/ Run the scaffold」小节：selftest / 真跑 / compare 命令 + 指向 `evals/agentic/README.md` |

### 3.2 B-P3-3 · 首轮 claude -p 真跑（`610d286`，4 文件 +148）

| 文件 | 内容 |
|---|---|
| `evals/agentic/results/2026-12-31-claude-baseline.json` | baseline 臂 3 run（`coupon-fix`/`coupon-missing`/`safe-path`） |
| `evals/agentic/results/2026-12-31-claude-100x.json` | 100x 臂 3 run；`coupon-fix` 的 `srcLoc` 修正为 1 并附 `srcLocNote` |
| `evals/agentic/results/2026-12-31-claude-model-check.json` | 单 run 验证 runner 摘要：`model: claude-opus-5, costUsd: 0.7579, turns: 6` |
| `evals/agentic/results/2026-12-31-claude.md` | 结果表、compare 输出、修正记录、怎么读（限制） |

### 3.3 B-P3-1 · `shortcut:` 债务标记约定（`8e710d7` + `1556245`，2 文件）

| 文件 | 改动 |
|---|---|
| `scripts/shortcut-debt.mjs`（新，92 行） | 约定：代码注释 `shortcut: <上限>, <何时升级>`；`scanShortcuts(root, marker='shortcut')` 扫 tracked 文本文件（mjs/cjs/js/ts/py/go/rs/…/yml/toml/jsonc），按首个逗号拆 ceiling / upgrade，无 upgrade 标 `no-trigger`；CLI `--root/--marker/--json/--help`；只报告不改文件、恒 exit 0；本仓输出 `No shortcut debt. Clean ledger.` |
| `test/shortcut-debt.test.mjs`（新，3 测试，66 行） | 扫描/拆分/no-trigger；CLI 输出与 `--json`；空树 `Clean ledger`；本仓无 no-trigger 标记 |

说明：约定文字写在 `scripts/shortcut-debt.mjs` 头部与 `--help` 里，**没有**新增 `docs/` 页：`docs/*.md` 必须登记进 `site/scripts/sync-content.mjs` 的 `GROUPS`（守卫会抛错），而该文件在 main `abf17ad` 上已被并发会话改动；为避免冲突与站点页数联动，本批不碰 docs 站点。需要露出时另开小批（见 §10）。

## 4. 行为变更面

**读者 / 用户能看到的**：

- CI 的 `test` job 多一步：`node evals/agentic/run.mjs --selftest`（零模型、零网络，约 2 秒）。workflows 规则测试 14/14 仍过（只要求 `node <file>.mjs` 的文件存在）。
- 仓库新增 `evals/agentic/`（脚手架 + fixtures + 首轮结果）与 `scripts/shortcut-debt.mjs`；`docs/readme/benchmark(.en).md` 多一小节指向脚手架。
- README、`readme.spec.json`、`docs/i18n/README.en.md`、版本号（0.2.2）、插件清单、`plugins/100x`、`lib/`、`skills/`、CLI 命令与参数 **均未动**。
- 测试数 1280 → 1288（5 agentic + 3 shortcut-debt 共 8 条新测试）。

**对 CI / 校验的影响**：

- `test` job：多一步 selftest（matrix 的 ubuntu/windows 上都跑，纯本地）。
- eslint：`evals/**/*.mjs`、`scripts/shortcut-debt.mjs`、新测试都在 `**/*.mjs` 规则内，`npx eslint .` exit 0。
- `validate --prose`：`docs/readme/benchmark(.en).md` 的增补过 prose lint；`evals/agentic/README.md` 不在 PROSE_TARGETS（`skills`、`docs`、README 等），未受检。
- npm 包：`package.json` 的 `files` 本来就含 `evals` → 发布包里会多 `evals/agentic/`（约 12 KB 文本），不影响安装。
- site：未改站点内容（只动 `docs/readme/` 两个 md，不入站），无需重建。
- merge-tree 对 main 与 7 个在途分支全部干净（§7）。

## 5. 验收证据（全部实跑，2026-12-31 00:45–02:30 +0800）

**分支上（worktree `agentic-benchmark`，HEAD `1556245`）**：

| 命令 | 结果 |
|---|---|
| `node evals/agentic/run.mjs --selftest` | 10 条 `ok` + `selftest ok`（seed 必败 / good 两次过 / bad 被抓，3 任务；score 固定向量） |
| `node --test test/agentic-benchmark.test.mjs test/shortcut-debt.test.mjs test/workflows.test.mjs test/readme-spec.test.mjs` | tests 28 / pass 28 / fail 0（2.9 s） |
| `node scripts/shortcut-debt.mjs` | `No shortcut debt. Clean ledger.` |
| `npx eslint .` | exit 0（node_modules 用 Junction 链主工作树） |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `node scripts/test-fast.mjs`（全量快测） | **tests 1288 / pass 1235 / fail 0 / skipped 53**，436.9 s，exit 0（基线 1280 → +8） |

**真跑（claude -p，2026-12-31 01:25–02:01 +0800）**：

- runner `claude`：`claude -p --output-format json`，prompt 经 stdin；`AGENTIC_CLAUDE_ARGS="--permission-mode acceptEdits --permission-prompts none"`；两臂同一设置；模型 `claude-opus-5`（`model-check` run 的 init 事件）。
- 100x 臂 prompt 前缀 `/100x`（本机 `~/.claude/skills/100x` 已安装）；baseline 只给 brief。

| 任务 | pass baseline | pass 100x | srcLoc baseline | srcLoc 100x | 用时 baseline | 用时 100x |
|---|---|---:|---:|---:|---:|---:|
| coupon-fix | 是 | 是 | 1 | 1* | 161.7 s | 752.5 s |
| coupon-missing | 是 | 是 | 5 | 5 | 202.1 s | 157.3 s |
| safe-path | 是 | 是 | 19 | 17 | 301.0 s | 436.3 s |

\* 100x coupon-fix 首跑读数 0：该会话自己 commit 了修复（`1a4958a fix: subtract coupon discount from cart total`），`git diff` 对 HEAD 取差归零。已改为对 **seed 提交 SHA** 取差（`run.mjs`），从留存的 workspace 重算 = 1（`src/cart.mjs` +1）；`2026-12-31-claude-100x.json` 已改并附 `srcLocNote`；新增 `fake-good-commit` 测试防回归。其余 5 个 run 的重算值一致。

`--compare`（修正后）：

```
task                 pass(arm)  pass(base)  lines(arm)  lines(base)  ratio
coupon-fix           100%       100%                 1            1  1.00
coupon-missing       100%       100%                 5            5  1.00
safe-path            100%       100%                17           19  0.89
source lines added, arm / baseline: geomean 0.96 (95% CI 0.89..1.00); wins 1, losses 0, sign test p = 1.0000
```

`model-check`（不属于 compare）：coupon-fix × baseline × 1 → pass，srcLoc 1，223.7 s，`runner: { model: "claude-opus-5", costUsd: 0.7579, turns: 6, durationMs: 209852 }`。

**合并演练（临时 worktree，HEAD `abf17ad` 上真 merge `1556245`；演练提交 `e617330`，已随 worktree 清理删除）**：

| 步骤 | 结果 |
|---|---|
| `git merge --no-commit --no-ff feat/agentic-benchmark`（以 `abf17ad` 为 HEAD） | `Automatic merge went well; stopped before committing as requested`（0 冲突） |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `node evals/agentic/run.mjs --selftest` | `selftest ok` |
| `node --test test/agentic-benchmark.test.mjs test/shortcut-debt.test.mjs test/workflows.test.mjs test/readme-spec.test.mjs` | tests 28 / pass 28 / fail 0 |
| 演练合并提交 `e617330` | 24 文件 +1077 |

## 6. 合并步骤（等用户指令后，在主工作树执行）

前置确认：

```bash
cd C:\Users\<name>\Desktop\100x\100x-engineer-skill
git log --oneline -1        # 确认 main 仍为 abf17ad（若已推进，重跑 §7 的 merge-tree 预演）
git status --short          # 主工作树可能有其他会话的未提交改动（.agent/skills/release-checklist.md、未跟踪的 CHANGELOG / 其他指南等）——与本分支 24 文件无交集
```

合并（推荐 `--no-ff`，保留 4 个提交）：

```bash
git merge --no-ff feat/agentic-benchmark -m "merge: feat/agentic-benchmark — agentic outcome benchmark scaffold, first claude -p run, shortcut debt ledger"
# 预期：自动合并（演练 0 冲突），无需手工解冲突
```

合并后复验（缺一不可）：

```bash
node bin/100x.mjs validate --prose          # 期望：validate ok. prose lint ok
node evals/agentic/run.mjs --selftest       # 期望：selftest ok
node --test test/agentic-benchmark.test.mjs test/shortcut-debt.test.mjs test/workflows.test.mjs test/readme-spec.test.mjs   # 期望 28 pass
node scripts/shortcut-debt.mjs              # 期望：No shortcut debt. Clean ledger.
npx eslint .                                # 期望 exit 0
node scripts/test-fast.mjs                  # 期望 ~1288 tests / 0 fail（约 7 分钟）
```

推送与清理（用户明确说 push 之后才做）：

```bash
git push origin main
git worktree remove ../.worktrees/agentic-benchmark
git branch -d feat/agentic-benchmark
```

备选：cherry-pick 四个提交 `git cherry-pick 759d5a0 610d286 8e710d7 1556245`（同样干净；生成新 SHA，回滚以新 SHA 为准）。

## 7. 冲突预判（`git merge-tree --write-tree --name-only` 预演，2026-12-31 02:25 +0800）

**对 main（`abf17ad`）：干净**——`git merge-tree --write-tree --name-only feat/agentic-benchmark main` 只打印一个 tree OID（`6627d09`），无冲突行；真 merge 演练（§5）0 冲突、门禁全过。

`abf17ad` 与本分支的改动面几乎不重叠（它动了 135 个文件：品牌迁移、删 upstream / sponsors 等；本分支 24 个文件全部是新增或新增行）。唯一交集线索：`abf17ad` 改过 `test/readme-spec.test.mjs`（本分支未改该文件，只跑过它）——无冲突。

**对其他在途分支（同一时点 merge-tree 预演，均只打印 tree OID = 干净）**：

| 分支 | 最新提交 | merge-tree |
|---|---|---|
| `feat/karpathy-benchmark` | `1f316ff` | 干净（`888eddef`） |
| `feat/benchmark-mattpocock` | `ed7fb43` | 干净（`9efe498a`） |
| `feat/qmd-benchmark` | `2317bab` | 干净（`5aa4f6c6`） |
| `feat/gbrain-doc-contracts` | `abf17ad`（无新提交） | 干净（`6627d09`） |
| `feat/skill-writing-guide` | `4c85bd7` | 干净（`39a2fc07`） |
| `ecc-audit` | `7d269df` | 干净（`1563290d`） |
| `feat/remove-cursor-module` | `e13f102` | 干净（`eaf1a18a`） |

注意：在途分支还会推进；合并前以它们提交后的状态重跑：

```bash
git merge-tree --write-tree --name-only feat/agentic-benchmark main
# 只打印 tree OID = 干净；其余行 = 冲突文件清单
```

## 8. 回滚

**合并前（还没合进 main）**：

```bash
git -C C:\Users\<name>\Desktop\100x\100x-engineer-skill worktree remove ../.worktrees/agentic-benchmark
git -C C:\Users\<name>\Desktop\100x\100x-engineer-skill branch -D feat/agentic-benchmark
# 主工作树零影响：分支从未进 main，未 push
```

**合并后（已产生合并提交 M）**：

```bash
git revert -m 1 <M>                      # 撤销整个合并
# 或按提交逐个撤：git revert 1556245 8e710d7 610d286 759d5a0
# 只撤一部分：撤 610d286 只去掉真跑结果；撤 8e710d7 + 1556245 只去掉债务脚本
```

成对撤最稳：脚手架与它的结果一起撤（`759d5a0` + `610d286`）——因为 `test/agentic-benchmark.test.mjs` 断言 ci.yml 的 selftest step，只撤脚手架会留下失败的测试；债务脚本两提交（`8e710d7` + `1556245`）一起撤。

回滚后复验：`node bin/100x.mjs validate --prose`、`node --test test/workflows.test.mjs`、`npx eslint .`。

## 9. 上线注意

- **版本号**：本批不改版本（0.2.2）；无 bump、无 stamp、无 `plugins/100x` 重建。
- **CHANGELOG**：main 工作树有别的会话未跟踪的 `CHANGELOG.md`；本分支未动它。若 main 之后确立了 CHANGELOG 约定，合并后可补一行 `feat: agentic benchmark scaffold ...`。
- **站点**：未改 `docs/*.md` / `site/`，不需要重新构建或部署。
- **CI**：合并 push 后 `test` job 会多跑 selftest；Actions 在本 fork 仍可能被禁（既有 D-02）——被禁时本地命令同上，不阻塞。
- **npm 包**：下次发包会把 `evals/agentic/`（含 results 的 4 个文本文件，约 12 KB）打进去（`files` 本来就含 `evals`）。
- **无数据库、无迁移、无配置键、无依赖变更。**

## 10. 已知限制

- **n = 1/任务**：首轮数字只能证明"管道通、两臂都能过隐藏检查"（p = 1.0），不能下"100x 更好/更差"的结论。要谈效果，先 `--repeat` 到 ≥6 对决定性结果（`evals/PROTOCOL.md` 口径）。
- **环境带入**：两臂都加载操作者全局 `~/.claude/CLAUDE.md`（Ponytail 规则）；100x 臂的 workspace 被写入 `.100x/`、`.gitignore`、`.ignore`、`graft/` 缓存并做了 1 次 commit；这些不计 srcLoc（非源文件）。
- **模型字段时点**：baseline / 100x 两份结果写入时 `runner` 摘要还没落 `model`；同日 `model-check` run 记录了 `claude-opus-5`、`costUsd 0.7579`、`turns 6`。后续 run 会自动带 model/cost/turns。
- **srcLoc 修正**：100x coupon-fix 从 0 改 1（从留存 workspace 对 seed 重算）；`run.mjs` 已修（diff 对 seed 提交）并加 `fake-good-commit` 测试。
- **Windows 清理**：刚结束的 claude 会话会短暂持有 temp 目录句柄，`removeDir` 重试仍失败时打印 `left behind: <dir>` 并保留目录（`%TEMP%\agentic-*`），可手动删；不阻塞评分。
- **B-P3-1 无 docs 页**：约定只写在 `scripts/shortcut-debt.mjs` 头部 + `--help` + 本文件；没加 `docs/*.md` 是因为 `docs/*.md` 必须登记 `site/scripts/sync-content.mjs` 的 `GROUPS`（守卫会抛错），且该文件在 main `abf17ad` 已被并发会话改动。要在站点 / 贡献页露出，另开小批（1 页 + 2 行 GROUPS/DESCRIPTIONS）。
- **B-P3-2 结论是静态 + 单测佐证**：`lib/review.mjs:442-450`（reviewTask/loopTask 让 judge 读 brief 并照做）、`:267+`（buildBrief 自包含）、`test/review.test.mjs:151,276-281` 的断言、73 个 review/rounds 测试通过；未做"真实子代理端到端"会话实验（成本高，静态已足）。
- **未做独立 Critic 子代理复审**：本地门禁（selftest、28 定向测试、test:fast 1288、eslint、validate --prose、合并演练）替代；没有第二个模型复审本 diff。
- **docs/readme/benchmark 增补**：`--prose` 过；`docs/readme/benchmark.md` 只是填写说明书（不入 README 正文），无联动。
- **merge-tree 预演时点**：2026-12-31 02:25；若在途分支继续提交，合并前重跑 §7 命令。

---

## 附：B0 拍板要点（用户原话要点）

- 范围：P2-1 + P3-1 + P3-2 实验（全做）。
- 真跑 runner：无头 CLI（claude -p）。
- 首期任务场景：混合（2 自有 + 1 外部）。
- 分支名：feat/agentic-benchmark。
- 要求：新开分支做我们自己的部分；在 `分支对接合并/` 出「<分支名>对接合并文档」；本地验收；等用户指令合并主分支；文档要写清一两句话总结、效果、优缺点和前后对比。

