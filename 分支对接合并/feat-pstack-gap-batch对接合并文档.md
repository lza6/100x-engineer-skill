# feat/pstack-gap-batch 对接合并文档

> 分支：`feat/pstack-gap-batch` · 状态：**已合并**（2027-01-01，merge commit `d4d2a05`）；origin/main 已推，gh-pages `b5d3345`，worktree 与分支已清理 · 撰写：2027-01-01 (+0800)
> 主项目：`100x-engineer-skill` v0.2.3 · 分支基点（merge-base）= main @ `b98ec31`（`docs(handoff): record the gh-pages rebuild in the feat/instructor-gap-batch merge document`）
> 依据：`pstack参考的结果计划指南.md`（Phase A 对标 `michael-denyer/pstack-claude` 的结论 + Phase B 记录；该状态文件未入库，在主工作树根）
> 撰写时 main HEAD = `8f80c35`（并发会话已把 feat/eval-artifact-metrics 等合入；§7 预演即对它做的）

## 0. 三十秒看懂：这份文档解决什么问题、合并后得到什么效果

| 项 | 内容 |
|---|---|
| 一句话问题 | Phase A 对标 pstack-claude 后留下的四个可解问题：**CI 没有安全门**（无密钥扫描、无依赖评审、无 workflow 语法检查）；**Claude Code 会话没有 100x 的路由入口**（模型只能靠 description 触发词自己发现技能）；**技能文本缺两条纪律**（引用的原则没要求先读过；跳过的步骤没统一要求留痕）；**维护者没有共用术语表**（GLOSSARY 在 OUT-OF-SCOPE 挂着未决） |
| 一句话效果 | 合并后：push/PR 多三道安全门（Actions 恢复即生效）；`100x install --also claude` 会往 `~/.claude/settings.json` 加一条 SessionStart 钩子，Claude Code 每个新会话开头读到几行路由说明（`--uninstall` 精确移除，插件产物仍无 hooks 可上 Anthropic 目录）；技能两条纪律与根目录 `CONTEXT.md` 术语表落地；verify 台账 +1 行性质（exhaustive）且 13 条 lifecycle 行重跑同步 |
| 改动规模 | **27 文件 +1221/−42**（不含本合并文档；含它 28 文件 +1536/−42）：新 9（`lib/claude-hook.mjs` 149 行、`verify/claude-hook.check.mjs` 187 行、`test/claude-hook.test.mjs` 251 行、`CONTEXT.md`、`gitleaks.yml`、`dependency-review.yml`、`.gitleaks.toml`、`verify/red/claude-hook-merge.txt`、`verify/mutation/claude-hook-merge.txt`）+ 改 18；无新依赖；CLI 命令数仍 29；不改 package.json 版本 |
| 风险等级 | 唯一 L2 = 钩子（动 `lib/install.mjs` 安装链路 + 合并用户 `settings.json`；只增不改既有行为、`--uninstall` 精确还原、13 条 lifecycle 台账在 WSL 重跑通过）。其余三批 L1（纯新增 workflow / 文档 / 技能文本） |
| 回滚 | 十个 commit（c1–c10）可分别 revert，整分支 `git revert -m 1 <merge-sha>`；已安装用户跑一次 `100x install --uninstall` 即移除钩子（§8） |

### 0.1 前后对比（合并前 → 合并后）

| 场景 | 现在（main @ `8f80c35`） | 合并后（本分支） |
|---|---|---|
| push main / 开 PR 的检查 | 6 个 workflow（ci、audit-status、fuzz、pages、release、scorecard）；无密钥扫描、无依赖评审、无 workflow 语法检查 | + `.github/workflows/gitleaks.yml`（gitleaks 8.30.1 全史扫描，下载按 SHA-256 钉住；Actions 被禁 → 恢复后生效）、`dependency-review.yml`（PR 新增低危以上漏洞或 GPL/AGPL/LGPL 依赖直接失败）、`ci.yml` 新 `actionlint` job（1.7.12，SHA-256 钉住）——`ci-green` 现在等 6 个 job：test,lint,skill-lint,actionlint,scorecard,coderabbit |
| 误提交密钥 / 坏 workflow / 有毒依赖 | 无机器拦截（靠人读） | 三道门分别拦（本地已验 gitleaks 全史 0 泄漏 + allowlist 反例；actionlint 0 问题） |
| `100x install --also claude` | 只把 13 个技能链接进 `~/.claude/skills` | 同时写 `~/.100x/session-start.mjs`，并把一条 `SessionStart` 钩子**合并**进 `~/.claude/settings.json`（你其它设置与钩子原样保留；再跑一次不重复加） |
| 新开一个 Claude Code 会话 | 模型只能靠 description 触发词发现 100x | 会话开始先读到一段路由说明：给修复/功能/应用任务时先调用 `100x` 技能；直呼 `/100x-cook` 等照常；小问题直接做；所有者规则与项目规则优先 |
| `100x install --uninstall` | 卸链接、脚本、记录 | 同一套 + **精确摘掉** settings.json 里那一条钩子（文件是这个安装创建且已空时连文件删；你的其它内容字节不动） |
| settings.json 是符号链接 / 坏 JSON / 形状不符 | — | 原样保留，输出 `hook kept is not JSON…` / `is a symlink…`，安装照常成功 |
| `--also claude` 时 `.claude/skills` 被文件挡住或链接冲突 | 报 blocked，结束 Not finished | 同样报，但**不加钩子**（不把会话导向不存在的技能） |
| 引用原则 / 跳过步骤 | 无统一纪律 | `principles.md`：本次读过条目才引用；`SKILL.md` 流水线段：跳过的步骤要留痕带理由，不许悄悄跳过 |
| 找维护者术语 | 只有 `docs/glossary.md`（面向所有者，中文） | + 根 `CONTEXT.md`（22 个维护者术语：运行、阶段、评审、性质台账、red、生成物、安装记录、路由钩子…） |
| `verify` 台账 | 113 行 | 114 行：+`claude-hook-merge`（invariant, exhaustive，带 red 与 mutation 报告）；13 条 lifecycle 行重跑 sync；`verify status` exit 0 |

### 0.2 优点 / 缺点

| 优点 | 缺点 / 代价 |
|---|---|
| 三件 CI 门全按主项目既有风格：版本+SHA-256 校验下载（同 scorecard job 先例）、action pin 40 位、`test/workflows.test.mjs` 规则 + 植入用例、走 `ci-green` 单门；只引一个第三方 action（`actions/dependency-review-action` v5.0.1，必须） | **Actions 仍被禁用**：三条新 workflow 恢复前不跑；dependency-review 只在 GitHub PR 环境运行，本地无法验证 |
| gitleaks 本地全史实跑：562 commits / 54MB / **no leaks**；`.gitleaks.toml` 的 allowlist 窄到只放行 `test/trust-skill-lint.test.mjs` 那个假 AWS key（反例：别的假 key 仍 exit 1） | 安装器**第一次动自己根目录以外的文件**（`~/.claude/settings.json`）：usage 文案、docs/install 双语都为此加了「唯一例外」措辞；`--also claude` 的用户 settings 里会多一条钩子 |
| 钩子落在用户 settings 而非插件：插件保持无 hooks，继续可上架 claude.ai / Cowork（带顶层 `hooks/` 的插件会被拒，`docs/contributing.md:37` 有 0.1.8 前实证） | **真实 Claude Code 会话是否执行该钩子未在本机验证**（UNVERIFIED）：依据是官方 hooks schema + 参考仓同构写法，没开真会话看注入 |
| settings 合并有 exhaustive 性质行（9 形状 add/remove round-trip、空容器 `prior` 还原、5 种非法形状拒绝、非 JSON/符号链接不写）+ 251 行测试（含 7 个 CLI 端到端场景） | 合并时 `CHANGELOG.md` 会冲突一次（并发会话同改 `[Unreleased]`），需手工两行列表都留（§7 有实测与脚本） |
| 台账 upkeep 完整：新行了性质 + 检查器 + red + mutation；13 条 lifecycle 在 WSL 重跑 sync；`verify status` exit 0；合并演练过（解 CHANGELOG 后 validate --prose ok、66/66 测试通过） | settings.json 并发编辑不建模（两进程同时写会后写覆盖）；重写会把格式规范为 2 空格 JSON；钩子依赖 `node` 在 PATH（100x 本来就要 Node ≥22） |

## 1. 元信息

| 项 | 值 |
|---|---|
| 仓库 / 工作树 | `C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-pstack-gap-batch`（仓库内 `.worktrees/`，已在 `.git/info/exclude`；**主工作树未动源码**） |
| 分支 | `feat/pstack-gap-batch`（从 main @ `b98ec31` 切出） |
| merge-base（分支基点） | `b98ec31222340326d753a93af348bbb88497017d`（= 分支创建时 main HEAD） |
| 分支 commit（旧 → 新） | 见 §1.1（本合并文档随 c6 提交） |
| 改动规模 | 25 文件 +1158/−36（不含本合并文档；含它的总数见 §3.1） |
| 本分支覆盖的批次 | B-P2-1（CI 安全门）+ B-P2-2（CONTEXT 术语表）+ B-P2-3（两条形式纪律）+ B-P2-4（SessionStart 路由钩子），依据 `pstack参考的结果计划指南.md` §6 |
| 是否变更版本号 | 否（`package.json` 0.2.3 不动；CHANGELOG 只在 `## [Unreleased]` 加 4 条） |
| 是否 push / 合并 | 已合并（2027-01-01，merge commit `d4d2a05`）、已推 origin/main；worktree 与分支已清理（§6 合并记录） |
| 基线 | 分支基点 = main b98ec31；撰写时 main 已前进到 `8f80c35`（并发会话合入 eval-artifact-metrics 等），§7 预演对 8f80c35 做 |

### 1.1 分支 commit 列表

| # | commit | 内容 |
|---|---|---|
| c1 | `917323f` | `feat(ci): gitleaks, dependency-review and actionlint gates` —— B-P2-1：`.github/workflows/ci.yml`（actionlint job + ci-green 6 job）、新增 `gitleaks.yml` / `dependency-review.yml` / `.gitleaks.toml`、`test/workflows.test.mjs`（新规则 + 植入用例 + files 清单 + 作用域化 sha256 植入） |
| c2 | `c19a8b2` | `feat(install): a SessionStart routing hook when --also claude links the skills` —— B-P2-4：新增 `lib/claude-hook.mjs`、`lib/install.mjs` / `lib/install-record.mjs` / `lib/commands/install.mjs`（usage）、`docs/install.md` + `.en.md`、`test/claude-hook.test.mjs`、`verify/claude-hook.check.mjs` + `verify/ledger.tsv`（新行 `claude-hook-merge`）+ `verify/history.tsv` + red/mutation 报告 + release-pin / release-dispatch 重跑 sync |
| c3 | `2101bcd` | `docs: cite-after-read and logged skips in the skills, CONTEXT glossary` —— B-P2-3（`skills/100x/SKILL.md` + `references/principles.md` 各一句，`plugins/100x` 副本重建）+ B-P2-2（`CONTEXT.md`、`OUT-OF-SCOPE.md`）+ `CHANGELOG.md` |
| c4 | `bb7595a` | `verify: rerun and sync the install lifecycle rows after the SessionStart hook change` —— 13 条 lifecycle 行在 WSL Ubuntu 重跑 run+sync（`verify/ledger.tsv`、`verify/history.tsv`） |
| c5 | `4901d0d` | `fix(test): the placeholder home path and the ci-green job list after the full suite` —— 全量套件抓到的两处回归：`test/claude-hook.test.mjs` 的占位家目录名改 `owner`（`no-personal-paths` 白名单）；`test/trust-ci-scripts.test.mjs` 的 ci-green 岗位清单加 `actionlint`；`claude-hook-merge` 行随检查器改动重跑 sync |
| c6 | `e20e471` | `fix(review): actionlint in the contributing docs, the --project hook gate, checker dry-run cases` —— 独立 Critic（Approve + 3 MINOR + 1 NOTE）的处置：contributing 中英补 `actionlint`；`--project --also claude` 也加钩子（去掉 `!o.project` 门）+ 第 16 个测试；检查器加 dry-run add/remove 与不可读路径（EISDIR）用例并重跑 mutate（199/242 killed）；合并文档真实路径改占位符 |
| c7 | `0c6ac5c` | `verify: rerun and sync the install lifecycle rows after the review fix` —— 13 条 lifecycle 行因 c6 再改 `lib/install.mjs` 在 WSL 重跑 run+sync，拷回 ledger/history |
| c8 | `1576430` | `docs: the merge document for feat/pstack-gap-batch`（含 §5.5 Critic 记录与最终数字） |
| c9 | `6fad888` | `fix(skills): tighten the skipped-step line so the merged skill stays under the spec token cap` —— main 并入 hexstrike（`efed4e2`）后 SKILL.md 正文约 5007 tokens 超 spec 5000 上限；本分支那段从 315 缩到 200 字节（同义），插件副本重建 |
| c10 | （本文件补记） | `docs(handoff): record the merge rehearsal against the hexstrike main`（§7.6、§5.4 二轮演练） |

## 2. 背景与验收范围

**用户拍板原文要点（2027-01-01）**：

- 「这份报告没有给出清晰的『下一步怎么做』和『从 P0 到全部完成』的完整计划，请你完整补齐清楚」→ 已回填 `pstack参考的结果计划指南.md` §6.2（步骤 0–9 表 + 验收证据）与 Next Gate。
- 「帮我们开出新分支…我们工作我们的部分，稍后合并到主分支…创建目录 `分支对接合并`…文档命名按照分支名称命名 + 对接合并文档，越详细越好…在这个新分支当中解决上文的所有问题…等我指令我会叫你合并进主分支」。
- 「文档主要想解决什么问题…用一两句话总结清楚以便我知道按照这个文档改完之后能得到什么效果…优缺点和前后对比」→ §0。
- 两轮 AskUserQuestion 答复：①CI 安全面**三件全做**；②P2-3 形式纪律**写**；③P2-2 术语表**做**；④hooks 立场**改**——再一轮（新事实：claude.ai/Cowork 拒绝带 `hooks/` 的插件）后拍板**做进 `100x install`**（写 `~/.claude/settings.json`，`--uninstall` 清理），不碰 `plugins/100x`。

**批次边界**：四批可独立 revert（§8）。**明确不做**：plugins/100x 加 hooks/、changes 片段、TLA+ CI、上游同步、swarm/arena/principle 文本整建制、Pi 扩展/statechart 工具链、harness 映射与 schema 探针（理由见 `pstack参考的结果计划指南.md` §5.3）。

**验收标准清单**：

| # | 标准 | 验证方式 | 结果 |
|---|---|---|---|
| A1 | 三条 CI 安全门就位且规则被测试钉住 | `node --test test/workflows.test.mjs`；`actionlint -no-color`；gitleaks 本地全史 | ✅ 15/15；0 问题；0 泄漏（§5） |
| A2 | 钩子在 `--also claude` 时合并进 settings.json，幂等、保其它设置、异常保留、uninstall 精确还原 | `node --test test/claude-hook.test.mjs`；`verify/claude-hook.check.mjs`；`verify mutate` | ✅ 15/15；检查器 3 段 ok；mutate 抓到缺陷（§5） |
| A3 | 没链接 Claude 技能（普通 install / `--project` / 被文件挡 / 冲突）不加钩子 | 测试两例 + harness-adaptation 既有测试 | ✅ |
| A4 | 两条形式纪律与 CONTEXT 术语表落地，文档同步 | `node bin/100x.mjs validate --prose`；`stamp-skills --check`；`build-claude-plugin --check` | ✅ |
| A5 | 台账不腐：新行 holds、lifecycle 行不 stale、`verify status` exit 0 | WSL 13 行 run+sync；worktree `verify status` | ✅ 114 行全 holds |
| A6 | 全量测试无回归 | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | ✅ 见 §5.1（首轮抓到 2 处回归已修） |
| A7 | 合并可行且冲突可知 | `git merge-tree` + 临时 clone 演练（解冲突后 validate/66 测试全过） | ✅ §5.4/§7 |

## 3. 改动总览

### 3.1 实测数字

- 不含本合并文档（c1–c7，`git diff --shortstat b98ec31..HEAD`，c7 时）：**27 files changed, 1221 insertions(+), 42 deletions(-)**（含 c5/c6 两轮 review 修复）。
- 含本合并文档（319 行）的最终 `git diff --shortstat b98ec31`（c8 时）：**28 files changed, 1540 insertions(+), 42 deletions(-)**。

### 3.2 按文件的增删改清单

| 文件 | 类型 | 改了什么 |
|---|---|---|
| `.github/workflows/ci.yml` | 改 | 新增 `actionlint` job（下载 actionlint 1.7.12 并 `sha256sum -c -`，无参运行扫 `.github/workflows`）；`ci-green` 的 `needs` 与 `--expect` 加 `actionlint`（6 个 job） |
| `.github/workflows/gitleaks.yml` | 新 | gitleaks 8.30.1 全史扫描（PR + push main；`fetch-depth: 0`；sha256 钉住的 Linux 归档；`--config .gitleaks.toml --redact`） |
| `.github/workflows/dependency-review.yml` | 新 | `actions/dependency-review-action@bbc44d14…`（v5.0.1）：`pull_request`、`fail-on-severity: low`、`deny-licenses: GPL-2.0, GPL-3.0, AGPL-3.0, LGPL-2.1, LGPL-3.0` |
| `.gitleaks.toml` | 新 | `[extend] useDefault = true` + 一个 allowlist：`regexTarget = "match"`、`regexes = ['AKIAABCDEFGHIJKLMNOP']`（`test/trust-skill-lint.test.mjs` 的假 key 夹具） |
| `CHANGELOG.md` | 改 | `[Unreleased] ### 新增` 顶部 4 条（CI 三门 / 路由钩子 / 两条纪律 / CONTEXT） |
| `CONTEXT.md` | 新 | 维护者域术语表 22 条（中文；和面向所有者的 `docs/glossary.md` 区分） |
| `OUT-OF-SCOPE.md` | 改 | 未决项「GLOSSARY / ADR」更新：术语表已落地 `CONTEXT.md`，ADR 仍未决 |
| `docs/install.md` / `docs/install.en.md` | 改 | 四处：安装器「唯一例外」（`--also claude` 加 SessionStart 钩子）；文件清单加 `session-start.mjs`；新 bullet 讲清钩子合并/保留/kept/dry-run/uninstall；卸载段加钩子与脚本随 `--uninstall` 移除 |
| `lib/claude-hook.mjs` | 新（149 行） | 钩子模块：`ROUTING_NOTE`、`scriptText()`、`hookCommand()`（正斜杠路径）、纯函数 `hasHook` / `addHook`（返回 `prior`）/ `removeHook`（按 `prior` 保留用户空容器）、文件级 `addHookToFile`（added/present/kept+detail，created/prior）/ `fileHasHook` / `removeHookFromFile`（removed/fileRemoved、gone、kept） |
| `lib/install.mjs` | 改 | manifest 加 `hooks: []`；链接完 Claude 技能文件夹且未被挡/冲突时 `addHookToFile` 并记 record（含 `created`/`prior`）；`present` 沿用上次 record；carry 仍在 settings 里的旧钩子记录；`manifest.hooks.length` 时写 `file(~/.100x/session-start.mjs, scriptText(), overwrite)`；uninstall 按 record 调 `removeHookFromFile`（`kept`/`gone`/`removed` 三种事件） |
| `lib/install-record.mjs` | 改 | `readManifest` 校验新 `hooks` 数组（path/command 字符串；`created` 布尔可选；`prior.hooks`/`prior.sessionStart` 布尔可选） |
| `lib/commands/install.mjs` | 改 | usage 文案：「Nothing outside these paths is touched」加「except one SessionStart hook this command adds to ~/.claude/settings.json when it links Claude Code's skills folder (--uninstall removes it)」 |
| `plugins/100x/skills/100x/SKILL.md` + `plugins/100x/skills/100x/references/principles.md` | 改（生成物） | `node scripts/build-claude-plugin.mjs` 从技能源重建的副本（2 文件） |
| `skills/100x/SKILL.md` | 改 | Pipeline 表后一段：`A skipped step is logged, not dropped quietly: …`（100x 适配版「跳过留痕带理由」；c9 缩到 200 字节） |
| `skills/100x/references/principles.md` | 改 | 引言加一句：`Cite a principle only after reading its entry in this file this run.` |
| `test/claude-hook.test.mjs` | 新（251 行） | 16 个测试：命令正斜杠化、脚本输出、add/present、保其它设置+round-trip、混合组、空容器 prior 还原、5 种非法形状拒绝、文件级 created/owner-merge/symlink/non-JSON、6 个 CLI 端到端（安装/幂等/卸载、合并用户 settings 并原样还回、plain install 与 dry-run 不碰、非 JSON 保留、skills 被挡不加钩子） |
| `test/trust-ci-scripts.test.mjs` | 改 | ci-green 岗位清单加 `actionlint`（与 ci.yml 同步的防漂移断言） |
| `test/workflows.test.mjs` | 改 | `files()` 清单 +2；ci.yml 作用域化 sha256 植入（scorecard/actionlint 各一条）；gitleaks.yml 规则（PR、push main、fetch-depth 0、sha256、--config .gitleaks.toml）；dependency-review.yml 规则（仅 PR、fail-on-severity low、deny-licenses）；新植入用例（§5） |
| `verify/claude-hook.check.mjs` | 新（187 行） | 性质检查器：`merge`（9 形状 add/remove round-trip + 不变式）、`refuses`（5 非法形状）、`files`（真实文件 created/owner/symlink/non-JSON）；输出 `ok …` / `FAIL …`，失败退出 1 |
| `verify/ledger.tsv` / `verify/history.tsv` | 改 | +`claude-hook-merge`（invariant, exhaustive）行；release-pin / release-dispatch / claude-hook-merge 三次 sync；13 条 lifecycle 行 WSL 重跑 sync（history 追加 37 行） |
| `verify/red/claude-hook-merge.txt` | 新 | mutate 生成的红色观测（缺陷：`lib/claude-hook.mjs:30 compare: !== becomes ===`） |
| `verify/mutation/claude-hook-merge.txt` | 新 | mutate 报告（逐缺陷 killed/survived） |

**新增 9 文件**（下表中标「新」者）：

**补（c6）：`docs/contributing.md` / `docs/contributing.en.md`** | 改 | ci-green 清单五项→六项（+actionlint）；证明表格加 `actionlint` 行；故障排查段加 `actionlint` 手跑 bullet。

**新增 9 文件**：2 个 workflow、`.gitleaks.toml`、`CONTEXT.md`、`lib/claude-hook.mjs`、`test/claude-hook.test.mjs`、`verify/claude-hook.check.mjs`、`verify/red/claude-hook-merge.txt`、`verify/mutation/claude-hook-merge.txt`（其中后两项是台账文件）。
**修改 18 文件**（含生成物 2、台账 2、contributing 双语 2）。

## 4. 行为变更面

- **CLI 命令数不变**（29）。无新命令、无新 flag、无 config 键变化。
- **`100x install`（L2）**：
  - `--also claude`（或 `--also claude-code` 别名、`--also all` 且本机有 `~/.claude`）且 `.claude/skills` 链接成功时：在 `~/.claude/settings.json` 的 `hooks.SessionStart` 追加一组 `{ matcher: "startup|resume|clear|compact", hooks: [{ type: "command", command: "node \"<home>/.100x/session-start.mjs\"" }] }`，并写 `~/.100x/session-start.mjs`（打印路由说明的 3 行脚本）。事件行新增 kind `hook`：`added` / `unchanged` / `would add`（dry-run）/ `kept`（附原因）。
  - **不动**：plain install（无 `--also claude`）、纯 `--project`（没带 `--also claude`）、claude 文件夹被挡或冲突时——都不碰 settings.json。`--project --also claude` **会**加钩子：`--also claude` 在 `--project` 下同样链接 home 文件夹，钩子随 flag 走（c6 起；有专测）。
  - 幂等：第二次 `--also claude` 输出 `hook unchanged`，settings.json 字节不变（不重写）。
  - `--uninstall`：按 `install.json` 的 `hooks` record 精确摘除；`removed` / `gone`（钩子已被删）/ `kept`（settings 变符号链接或坏了）。settings.json 是本安装创建且摘完为空 → 连文件删。
  - **`~/.100x/install.json` 新字段 `hooks`**：`[{ path, command, created?, prior?: { hooks, sessionStart } }]`。旧记录无此字段照常读（`undefined` 容忍），旧 `--uninstall` 行为不变。
  - **`~/.100x/session-start.mjs`**：新文件（记在 `files`，内容与版本同步更新，用户改过则 uninstall 保留）。
- **`~/.claude/settings.json`**：只有满足上述条件的安装才被合并写（2 空格 JSON 规范化）；用户其它键、事件、SessionStart 组、混合组里的自有条目、空容器（按 `prior`）都原样还原。
- **CI**：`ci.yml` 的 ci-green 等 6 个 job（+actionlint）；新增 2 个 workflow（gitleaks 计入 push main/PR；dependency-review 只在 PR）。`test/workflows.test.mjs` 的 `files()` 期望清单 6 → 8。
- **技能文本**：`100x` 主技能 Pipeline 段多一段（c9 后该段 200 字节；初版 315 字节，因与 hexstrike 在 main 上的增量叠加后正文约 5007 tokens、越过 Agent Skills spec 的 5000 上限而缩短）；`principles.md` 引言 +1 句（+85 字节）。仍在 `lib/context-budget.json` 的字节上限内（validate 通过；principles 2608/2800）。插件副本同步重建。
- **文档**：`CONTEXT.md`（根新文件，未上站点）；`docs/install.md/.en.md`（上站点，Pages 重建后才显示新文案）；`OUT-OF-SCOPE.md`、`CHANGELOG.md` 各一处。
- **verify 台账**：+1 行（114 行）；13 条 lifecycle 行与 release-pin/release-dispatch 的 covers_hash 随代码/测试更新并已 sync。
- **兼容性与迁移**：无需数据迁移；无公开 API/协议破坏；老安装记录向后兼容；新 hook 只在显式 `--also claude` 时出现。

## 5. 验收证据（全部在分支 worktree 实跑，2027-01-01）

### 5.1 测试

| 命令 | 结果 |
|---|---|
| `node --test test/workflows.test.mjs` | **15/15 pass**（含新植入用例：gitleaks 缺 checksum / 缺全史 / 缺 config；dependency-review 非 PR / 不失败 / 无 deny-licenses；ci-green 的 needs/--expect 漂移；作用域化 sha256 植入） |
| `node --test test/claude-hook.test.mjs` | **16/16 pass**（c6 加 `--project --also claude` 用例后 16 个） |
| `node --test test/no-personal-paths.test.mjs test/trust-ci-scripts.test.mjs test/claude-hook.test.mjs`（c6 修后复跑） | **30/30 pass** |
| 全量 fast：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | **最终轮（c7 树 + 本合并文档）：1171 tests / 1118 pass / 0 fail / 53 skip / EXIT=0**。历程：首轮 1170/1116/2 fail（抓到 2 处回归 → c5 修）；c5 轮 1170/1117/0；c6 加 1 个测试后首跑 1171/1116/2 fail（§5.5 引述里漏网的一处真实用户名 + test-select 连带；改后两个文件 16/16）；最终轮见左。`--test-concurrency=2` 是本机已知 OOM 规避 |

### 5.2 工具与门禁

| 命令 | 结果 |
|---|---|
| `actionlint -no-color`（1.7.12，对 8 个 workflow） | **0 问题**（rc=0） |
| `gitleaks git --config .gitleaks.toml --no-banner --redact`（8.30.1） | **562 commits / ~54MB / no leaks found**（rc=0）；反例对照：另一把假 AWS key（`AKIAQZ7X…`）仍 exit 1，只含 allowlist 那一个串的仓库 no leaks（rc=0） |
| `node bin/100x.mjs validate` / `validate --prose` | **ok** / **ok**（prose lint ok） |
| `npx eslint <改动文件>`（lib/claude-hook、lib/install×3、verify 检查器、2 个测试） | 0 error |
| `node scripts/stamp-skills.mjs --check` | every skill already carries the stamp |
| `node scripts/harnesses-docs.mjs --check` | The harness page and the README section match the table. |
| `node scripts/build-claude-plugin.mjs --check` | plugins/100x is current（重建写入 2 文件） |
| `node verify/claude-hook.check.mjs all` | 3 段 ok（merge 9 形状 / refuses 5 形状 / files） |
| `node bin/100x.mjs verify mutate claude-hook-merge`（c6 后重跑） | **242 植入 / 199 killed / 43 survived / 82.2%**；Critic 点名的 3 处真存活（`:83` 读错误、`:109`/`:144` `!dryRun`）已转 killed；red：`verify/red/claude-hook-merge.txt`（defect: `lib/claude-hook.mjs:30 compare: !== becomes ===`）；报告 304 行 |

### 5.3 台账

- 新行 `claude-hook-merge`（invariant, exhaustive；covers `lib/claude-hook.mjs,verify/claude-hook.check.mjs`；command `node verify/claude-hook.check.mjs all`）。
- `release-pin`、`release-dispatch` 因 `test/workflows.test.mjs` 改动重跑 + sync（note 写明）。
- **13 条 lifecycle 行**（covers 含 `lib/install.mjs` 等）在 **WSL Ubuntu（node v22.23.2）** clone 中逐行 `verify run` + `verify sync`（lifecycle.mjs 假设 POSIX，Windows 直跑不可——仓库既有约定），拷回 `verify/ledger.tsv` + `verify/history.tsv` 提交（c4；c6 再改 `lib/install.mjs` 后于 c7 重跑第二轮）。worktree `node bin/100x.mjs verify status` → **exit 0，114 行全 holds**（stale/broken/unproven/unchecked 计数 0）。
- 语义说明：lifecycle 搜索的步骤都不带 `--also claude`，所以 `keeps-owners-files`（不动用户已有文件）与 `writes-only-its-roots`（只在自己根下写）在改动后仍成立——钩子写入被门控在 `--also claude` 且 Claude 技能链接成功时。

### 5.4 合并演练（临时 clone，/tmp）

clone → `git checkout feat/pstack-gap-batch` → `git merge main`（main @ 8f80c35）→ 仅 CHANGELOG.md 冲突 → 「两边行都留」解掉（markers left: 0）→ commit → 合并树上：
- `node bin/100x.mjs validate --prose` → **validate ok. prose lint ok**
- `node --test test/context-budget.test.mjs test/validate.test.mjs test/workflows.test.mjs test/claude-hook.test.mjs` → **66/66 pass**
（演练 clone 在 /tmp，未 push、未回写仓库。）
- **第二轮演练（main 前进到 `efed4e2`，已并入 feat/hexstrike-mcp 之后）**：merge-tree 现实为 3 处冲突（CHANGELOG.md、verify/history.tsv、verify/ledger.tsv，§7.6）；三处都按「两边行都留」串联后 commit → 合并树 `node bin/100x.mjs validate` 先报 `spec-body-tokens skills/100x/SKILL.md: the body is about 5007 tokens`（两分支各自通过，叠加超 7 tokens）→ c9 缩短那段到 200 字节 → 复验：**validate ok、validate --prose ok、`node --test test/context-budget.test.mjs test/validate.test.mjs test/workflows.test.mjs test/claude-hook.test.mjs test/skill-spec.test.mjs` 81/81 pass、`build-claude-plugin --check` current、`verify status` exit 0**（演练 clone 在 /tmp/rehearse2）。

### 5.5 独立 Critic 审查

- **形式**：独立只读子代理（general-purpose，只读约束、不许改文件），对 `git diff b98ec31..HEAD` 通读（lib/、workflows、.gitleaks.toml、test/、verify/ 全部 + docs/CHANGELOG/CONTEXT/skills diff）并独立实跑命令。**结论：Approve**（3 MINOR 建议 + 1 NOTE，均不阻塞）。
- **它独立复跑的结果**：`node --test test/claude-hook.test.mjs test/workflows.test.mjs` → 30 pass；`verify/claude-hook.check.mjs all` → exit 0；`verify status` → exit 0；`validate --prose` → ok；`build-claude-plugin --check`、`harnesses-docs --check` → 一致；用官方 checksum 校验过的 actionlint 1.7.12 与 gitleaks 8.30.1 二进制在 worktree 实跑 → actionlint exit 0、gitleaks 588 commits no leaks；用仅 `[extend] useDefault=true` 的临时 config 对照 → 恰好 1 条泄露（证明 allowlist 精确且必要）；GitHub API 复核 dependency-review v5.0.1 tag → `bbc44d14…` ✓、两份 checksums 与 workflow 内 sha256 逐字一致；`.gitleaks.toml` 的 `[[allowlists]]` 语法对 v8.30.1 的 config.go 合法。
- **发现与处置（全部已在本分支修掉，c6）**：
  1. [MINOR] `docs/contributing(.en).md:68` 的 ci-green 清单仍列五项、证明表格缺 actionlint → **已修**：两语文档列举改六项、表格加 `actionlint` 行、故障排查加本地跑 bullet、「五项→六项」两处。
  2. [MINOR] `lib/install.mjs` 的 `!o.project` 门让 `install --project --also claude` 链接了 home 却静默不加钩子，文档也没写该例外 → **已修**：去掉 `!o.project`（`--also claude` 在 `--project` 下同样链接 home 文件夹，钩子随 flag）；注释写明；新增测试 `a --project run that also passes --also claude …`（第 16 个）。
  3. [MINOR] `verify/claude-hook.check.mjs` 未建模 dry-run 与不可读文件，mutation 里 `lib/claude-hook.mjs:109/144` 的 `!dryRun`、`:83` 读错误三处**真存活** → **已修**：检查器加 dry-run add/remove「答了但不写」断言 + 以目录占位的不可读路径（EISDIR；assumptions 写明不是 EACCES）用例；重跑 mutate：242 植入 / 199 killed / 43 survived / 82.2%，点名三处全部转 killed（余下 43 为字符串词替换或模型外路径的等价/未建模存活）。
  4. [NOTE] 暂存区里的合并文档含真实用户目录名（`C:\Users\` 后跟真实用户名），会让 `no-personal-paths` 变红 → **已修**：§1/§6 改占位符 `C:\Users\<name>\…`；`test/no-personal-paths.test.mjs` 通过。（复验时 §5.5 本条引述里又漏写了一次用户名，亦已改掉。）
- **Critic 自述未覆盖**：未跑带浏览器的 `npm test`；未在 Linux/GitHub 上实跑三份新 workflow（同版本二进制在 Windows 上实跑了 actionlint 与 gitleaks；dependency-review 只核 tag SHA）；它未重跑 mutate（读的是当时报告——之后我们重跑了）。

### 5.6 未跑的项

- `dependency-review-action` 本体：只在 GitHub PR 事件运行，本机无法验证（首开 PR 见结果）。
- 真实 Claude Code 会话对 settings.json SessionStart 钩子的执行（§10-1，UNVERIFIED）。
- `npm test`（含真实浏览器的 lane）未跑：本分支不碰站点/浏览器页面；fast lane 已覆盖全部非浏览器测试（1170 条）。
- `site` 构建未跑：docs/install 文案改动不影响构建逻辑（sync-content 在构建期从 docs/ 取）。

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

```bash
cd C:\Users\<name>\Desktop\100x\100x-engineer-skill

# 0) 主工作树先确认状态（并发会话可能留了未提交改动——别把它们卷进 merge）
git status --short
git log --oneline -1          # 记下当时 main HEAD（撰写时 8f80c35）

# 1) 预演（main 若已前进，必须重跑；输出以那次为准）
git merge-tree --write-tree --name-only feat/pstack-gap-batch main

# 2) 合并（预期只有 CHANGELOG.md 一个内容冲突）
git merge feat/pstack-gap-batch

# 3) 解冲突：冲突两侧的行全留。main < efed4e2 时只有 CHANGELOG.md（§7.2/7.3）；
#    main ≥ efed4e2（含 hexstrike）时是 3 个文件：CHANGELOG.md、verify/ledger.tsv、verify/history.tsv（§7.6，同样两边行都留）
#    然后：git add CHANGELOG.md

# 4) 合并树上门禁复跑
node --test test/workflows.test.mjs test/claude-hook.test.mjs test/trust-ci-scripts.test.mjs test/context-budget.test.mjs test/validate.test.mjs
node bin/100x.mjs validate --prose
node bin/100x.mjs verify status          # 应 exit 0

# 5) 提交 merge commit 并推送
git commit
git push origin main
```

合并后（可选，等 Actions 恢复）：开一个测试 PR 看 `dependency-review`；push main 看 `gitleaks`；ci run 里看 `actionlint`。

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `efed4e2`，`origin/main` 同点）：`git merge-tree --write-tree --name-only feat/pstack-gap-batch main` → 树 `7c9652f2eb5dcec867be130b2b6ee63d416bb015`、exit 1，3 个冲突文件（`CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv`）——与 §7.6 完全一致。
- 冲突解决（§7.6「两边行都留」；脚本把 `>>>>>>> main` 换成实际标签 `>>>>>>> feat/pstack-gap-batch` 后逐文件清零）：`CHANGELOG.md` = main 两条（x100 字段 / 100x mcp）在前 + 本分支四条（CI 三门 / install 钩子 / 两条纪律 / CONTEXT.md）接后；`verify/ledger.tsv` 双方新增行都在（claude-hook-merge + mcp-envelope-per-call + waived-lib-commands-index-mjs）；`verify/history.tsv` 双方追加块都留；`skills/100x/SKILL.md` 与插件副本自动合并（c9 缩短段生效，validate 不再报 body tokens）。
- `git merge --no-ff feat/pstack-gap-batch` → merge commit **`d4d2a05`**（父 `efed4e2` + `e3716db`；28 文件 +1587/−42）。
- 合并后门禁：`node --test test/workflows.test.mjs test/claude-hook.test.mjs test/trust-ci-scripts.test.mjs test/context-budget.test.mjs test/validate.test.mjs` **78/78**；`validate` ok；`validate --prose` ok；`npm run lint` exit 0；`verify status` exit 0（111 holds + 5 waived，0 stale）；全量 `npm run test:fast` **1186 tests / 1133 pass / 0 fail / 53 skipped**（459.5 s，exit 0）。
  - 首跑注意：与 site 构建并发时撞整机内存压力（`FATAL ERROR: Zone Allocation failed - process out of memory`，9 例 exit 134 / 空 JSON 连锁）→ 7 个失败文件隔离复跑 **104 pass / 0 fail** → 干净重跑 **0 fail**（flakes，非回归）。
- 站点：`docs/contributing(.en).md` + `docs/install(.en).md` 改动 → site build 49 页 + verify-static ok → gh-pages **`b5d3345`**（`f363c58` → `b5d3345`；contributing + install 中英页、首页 test files 95→96、render-time）→ `verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-pstack-gap-batch` 已删（`node_modules` junction 先拆）；分支 `feat/pstack-gap-batch` 已删（`git branch -d`，was `e3716db`）。
- 推送：`git push origin main`（`efed4e2` → 含 merge `d4d2a05`、本文档标记提交）；未发版（0.2.3）。

## 7. 冲突预判（实测：main @ `8f80c35`，merge-base `b98ec31`）

### 7.1 merge-tree 实测输出

```
$ git merge-tree --write-tree --name-only feat/pstack-gap-batch main
93a60c78ca9ec9cc872dafb7d63ea201f48bc9de
CHANGELOG.md

Auto-merging CHANGELOG.md
CONFLICT (content): Merge conflict in CHANGELOG.md
```

- **唯一冲突文件：`CHANGELOG.md`**；其余 24 文件自动合并（main 自 b98ec31 的提交主要改 `.agent/memory/*`、docs、evals、新增 skills/100x-audit 等，与本分支文件不相交）。
- 冲突区：`## [Unreleased]` → `### 新增` 列表开头。**HEAD 侧** = 本分支插入的 4 条（CI 三门 / 路由钩子 / 两条纪律 / CONTEXT）；**main 侧** = `evals/agentic` 的 `x100` 产物字段 1 条。main 另在列表尾部加了「上下文预算门禁」1 条——自动合入，不需要动。

### 7.2 逐文件整合指引：CHANGELOG.md

1. 冲突 hunk 的两侧**全部 5 行都保留**（main 的 eval 行在上，本分支 4 行随后；顺序不影响语义，只要都在 `### 新增` 列表里）。
2. 不动文件下部自动合并进来的「上下文预算门禁」行。
3. 校验零冲突标记：`rg -n '^(<<<<<<<|=======|>>>>>>>)' CHANGELOG.md` 应无输出。
4. 可选复核：`node scripts/release-check.mjs --tag v0.2.3`（未 bump 版本，应通过）。

### 7.3 一键解冲突脚本（演练中实际用过）

```bash
node -e "
const fs=require('fs');let t=fs.readFileSync('CHANGELOG.md','utf8');
t=t.replace(/<<<<<<< HEAD\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> main\n/g,(m,ours,theirs)=>ours+theirs);
fs.writeFileSync('CHANGELOG.md',t);
console.log('markers left:',(t.match(/^(<<<<<<<|=======|>>>>>>>)/gm)||[]).length);"
```
（把冲突两侧原样串联。演练：markers left: 0 → validate --prose ok → 4 个关键测试文件 66/66。）

### 7.4 其它在途 feat 分支预演（同日实测）

| 对方分支 | merge-tree 结果 | 冲突文件 | 整合建议 |
|---|---|---|---|
| `feat/hexstrike-mcp` | CONFLICT（tree 6c0d98b…） | `CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv`；`skills/100x/SKILL.md` 与插件副本自动合并 | 两边都在 CHANGELOG 顶部与台账追加行 → 每次合并都按「**两边行都留**」解；ledger/history 是逐行表，冲突行保留两侧，合完 `node bin/100x.mjs verify status` 复核 |
| `feat/security-audit-mode` | 干净（tree 377c6db…） | 无 | 任意顺序 |

### 7.5 main 前进后的重跑义务

`git merge-tree --write-tree --name-only feat/pstack-gap-batch main` 再跑一次；若出现 CHANGELOG.md 之外的新冲突，以那次输出为准更新本节再合。

### 7.6 撰写后更新：main 又并入 hexstrike（`efed4e2`）后的预演

撰写本文档之后 main 又前进到 `efed4e2`（`docs(memory): record the feat/hexstrike-mcp merge in the ledgers`，已把 `feat/hexstrike-mcp` 合入——正是 §7.4 预演过的那个分支）。此刻的 merge-tree 实测输出：

```
$ git merge-tree --write-tree --name-only feat/pstack-gap-batch main
38969cf9a5cffa135fd6d80e346d506d0ba7d887
CHANGELOG.md
verify/history.tsv
verify/ledger.tsv

Auto-merging CHANGELOG.md
CONFLICT (content): Merge conflict in CHANGELOG.md
Auto-merging plugins/100x/skills/100x/SKILL.md
Auto-merging skills/100x/SKILL.md
Auto-merging verify/history.tsv
CONFLICT (content): Merge conflict in verify/history.tsv
Auto-merging verify/ledger.tsv
CONFLICT (content): Merge conflict in verify/ledger.tsv
```

- **3 个冲突文件**，全是「两边在同一个追加点加行」：
  - `CHANGELOG.md`：`### 新增` 顶部，我方 4 条 vs hexstrike 的 mcp 条目。解法同 §7.2/7.3。
  - `verify/ledger.tsv`：尾部，我方 `claude-hook-merge` 一行 vs 对方 `mcp-envelope-per-call` + `waived-lib-commands-index-mjs` 两行。**两边行都留**（行按 id 唯一，双方新增行不同 id）。
  - `verify/history.tsv`：末段，双方各自的 add/run/sync/mutate 追加块。**两边块都留**（只增不改）。
- 一脚本解三个文件（演练实测，每行末尾应打印 0）：

```bash
node -e "
const fs=require('fs');
for (const f of ['CHANGELOG.md','verify/ledger.tsv','verify/history.tsv']) {
  let t=fs.readFileSync(f,'utf8');
  t=t.replace(/<<<<<<< HEAD\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> main\n/g,(m,a,b)=>a+b);
  fs.writeFileSync(f,t);
  console.log(f,(t.match(/^(<<<<<<<|=======|>>>>>>>)/gm)||[]).length);
}"
```

- `skills/100x/SKILL.md` 与 `plugins/100x/skills/100x/SKILL.md` 自动合并（两分支改的是不同段落）。
- **合并树门禁与一个只在合并后才现形的问题**：解完冲突 commit 后 `node bin/100x.mjs validate` 报 `spec-body-tokens skills/100x/SKILL.md: the body is about 5007 tokens, the spec asks for under 5000`（两边各自通过，叠加超 7 tokens）→ 已由 c9 把本分支那段从 315 缩到 200 字节 → 复验 **validate ok、prose ok、81/81 tests（context-budget/validate/workflows/claude-hook/skill-spec）、plugin --check current、verify status exit 0**。
- main 若继续前进：以最新一次 `git merge-tree` 输出为准，本节即以 `efed4e2` 为快照。

## 8. 回滚

- **合并前**：`git worktree remove .worktrees/feat-pstack-gap-batch && git branch -D feat/pstack-gap-batch`（main 未受影响）。
- **合并后整回滚**：`git revert -m 1 <merge-sha> && git push origin main`（26 文件全还原：workflow、lib、技能副本、CONTEXT、台账、合并文档）。
- **单批回滚**（新→旧；相邻 commit 同改一处的，按提示走整分支回滚）：
  - c8（本合并文档）：`git revert <c8>`（只删文档）。
  - c7（lifecycle 台账第二轮 sync）：不回滚（随代码走；回了会 stale）。
  - c6（review 修复）：不建议单独 revert（--project 门、contributing 文档、检查器与台账会退回混态）；随整体。
  - c5（测试修复）：不建议单独 revert（占位名与岗位清单会退回失败态）；随整体。
  - c4（lifecycle 台账第一轮 sync）：只回滚它会让相关行 stale——正确做法是改代码后重跑 `verify run/sync`，不是 revert。
  - c1（CI 门）：`git revert 917323f`（撤 3 workflow + ci.yml actionlint/ci-green 两处 + workflows.test 规则；Actions 恢复后无副作用）。
  - c2（钩子）：`git revert c19a8b2`（撤 lib/claude-hook.mjs、install 记录字段、docs/install 文案、test/claude-hook.test.mjs）。注意 c6 改过 lib/install.mjs 的同一区域（去掉 `!o.project`），在 c6 之后 revert c2 会有冲突——撤钩子功能建议直接整分支回滚（`git revert -m 1 <merge-sha>`）或解完冲突再跑门禁；`claude-hook-merge` 行同时 `100x verify retire claude-hook-merge --why …`。
  - c3（技能/文档）：`git revert 2101bcd`（撤技能两句 + CONTEXT + OUT-OF-SCOPE + CHANGELOG 四条 + 插件副本重建；与 c6 的 contributing 改动不重叠）。
- **用户侧回滚**：装过 `--also claude` 的机器跑 `100x install --uninstall`（移除 hook 条目与 `~/.100x/session-start.mjs`，其余 settings 不动）；或手动删 settings.json 里 `command` 为 `node ".../.100x/session-start.mjs"` 的 SessionStart 条目并删脚本。

## 9. 上线注意

- **版本**：不 bump（package.json 0.2.3 不动；CHANGELOG 只在 `[Unreleased]` 累积 4 条，等下次发版改名）。
- **GitHub Actions 被禁**（既有，known-issues）：合并 push 后三条新 workflow **不会跑**。恢复后：`gitleaks.yml` 随 push main / PR 触发；`dependency-review.yml` 需要开 PR（public 仓 Dependency Graph 默认开启）；`actionlint` 随 ci.yml 的 ci run。首跑若 gitleaks 误报：改 `.gitleaks.toml` 的 allowlist（别放宽到目录）。
- **站点**：`docs/install.md` + `.en.md` 改了 → 站点 install 页来自 docs/*.md（构建期 sync-content）；当前 gh-pages 是手工快照 → Pages 重建（Actions 恢复后 workflow → 或手工推 gh-pages）后才显示新文案。不影响功能。
- **推送**：已由用户在 2027-01-01 指令后执行（merge `d4d2a05` → push origin/main；gh-pages `b5d3345`）。
- **数据**：无迁移；老 `install.json`（无 `hooks` 字段）向后兼容。

## 10. 已知限制

1. **UNVERIFIED — 真实 Claude Code 会话**：本机没开真会话确认 `~/.claude/settings.json` 的 SessionStart 钩子会被执行且 stdout 注入上下文（schema 依官方 hooks 文档与参考仓 hooks.json 同构写法）。验证：`100x install --also claude` 后新开 Claude Code 会话，首条消息前应读到路由说明；不生效 → 删该条目（`--uninstall` 或手删）。
2. `dependency-review-action` 无法本地验证（GitHub PR + Dependency Graph 环境），首开 PR 才有结果。
3. Actions 被禁 → 三条 workflow 休眠至恢复（R-02）。
4. settings.json 并发编辑不建模（两进程同时写作后写覆盖）；真发生 add/remove 时会把文件格式规范为 2 空格 JSON（present/kept 时字节不动）。
5. 钩子依赖 `node` 在 PATH（100x 本身要求 Node ≥22 + git）。
6. lifecycle 复跑在 WSL（node v22.23.2）；lifecycle.mjs 假设 POSIX 是仓库既有约定，不是本分支引入。
7. 全量 fast：1170 tests / 1117 pass / 53 skip / 0 fail（685 s）；`npm test` 的浏览器 lane 未跑（本分支不碰页面）；site 构建未跑（仅 docs 文案）。
8. 合并会撞一次 CHANGELOG.md（§7）；若 hexstrike 先合，还会撞 verify/history.tsv、verify/ledger.tsv。
9. `CONTEXT.md` 为中文单语、不上站点（跟随根文档惯例）；`docs/glossary.md`（面向所有者）未动。
10. 状态文件 `pstack参考的结果计划指南.md` 未入库（未跟踪，在主工作树根）；其「全量 fast 套件」数字已与本文档 §5.1 同步为 1170 / 1117 / 0 / 53。
11. 独立 Critic 的发现与处置见 §5.5。
12. 针对 main `efed4e2`（已含 hexstrike）的合并会撞 3 个文件（§7.6）；且两分支的 SKILL.md 增量叠加后曾越过 spec 5000-token 上限（c9 已缩短；合并后 validate 通过但余量不大——再给 SKILL.md 加字前先跑 validate）。

