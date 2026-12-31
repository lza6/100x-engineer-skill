# Agent工具链参考的结果计划指南

> 本任务是《单仓库参考对标、差距审计与渐进改造工作流（最终优化版 v2）》的 Phase A 产物。
> 主项目：`100x-engineer-skill` v0.2.2 — `C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\100x-engineer-skill`
> 参考仓库：`https://github.com/rtk-ai/rtk` @ `develop` `71ee8894753c3069f1d7170af8018e20cae2e998`
> 阶段：Phase A（ANALYSIS_ONLY）· 2026-12-30 → Phase B 分支实施（branch `feat/remove-cursor-module`：B-P1-1 + B-P1-2 均 DONE，Critic R1 Request changes（仅文档/注释）→ `00cc7ba` 整改 → Evaluator 复验 PASS；**等用户合并指令**）· 2026-12-31 · 本文件不含密码、令牌、密钥、Cookie 或个人信息。

---

# Workflow Status

## Task Contract

- 原始目标：对主项目 `100x-engineer-skill` 与参考仓库 `rtk-ai/rtk` 完成 Phase A —— 项目识别、参考仓库全量扫描与模块筛选评分、主项目现状评估、亮点与差距分析、可迁移分级、P0→P2 路线图与全栈方案；只写本状态文件，不修改任何源码。
- 主项目识别依据：当前工作目录 = git 根 = `C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\100x-engineer-skill`；`package.json` name=`100x-engineer-skill` version=`0.2.2`；分支 `main`；HEAD `da77a36`（2026-12-30 06:53 +0800）；`git status --short` 空。
- 参考仓库 URL：`https://github.com/rtk-ai/rtk`
- 参考仓库分支/Commit：`develop`（`origin/HEAD -> origin/develop`）@ `71ee8894753c3069f1d7170af8018e20cae2e998`（2026-12-26 12:57:18 +0100，`Merge pull request #5609 from rtk-ai/fix/clippy-then-some`）
- 克隆时间：2026-12-30 14:08 (+0800)
- 临时克隆目录：`C:\Users\Administrator.DESKTOP-EGNE9ND\AppData\Local\Temp\ref-repo-audit-rtk`（Git Bash：`/tmp/ref-repo-audit-rtk`，不在主项目内）
- 是否浅克隆：**是**（`git clone --depth 50`；`git rev-parse --is-shallow-repository` = `true`；因 merge 图带入 2749 个可见 commit。**限制**：更早历史与早期 tag 不可见，结论全部基于 HEAD 树）
- 当前阶段：Phase A → B0 拍板 → B-P1-1 DONE → **B-P1-2 DONE（分支 `feat/remove-cursor-module`，工作树 `Desktop\100x\.worktrees\remove-cursor-module`；结果见 §6.3b）**；**停在「等用户合并指令」**（未合并 main、未 push；对接文档 `分支对接合并/feat-remove-cursor-module对接合并文档.md`）。
- B0 拍板记录（2026-12-30，AskUserQuestion 四问）：① **批准 B-P1-1**（测试隔离自检，L1，仅 `test/` 新增 1 个测试文件）；② **对标意图 = 借工程纪律**（不把 token 压缩/hook 改写当作 100x 要补的功能差距）；③ **Actions 不恢复**，门禁全部本地跑；④ **Cursor/bakeoff 模块移除、不再排期**（新批次 B-P1-2；原「bakeoff 阻塞（Cursor 登录）」与 B-P2-1 口径页随之作废）。
- 当前授权（2026-12-30 起）：Phase B 分支实施全量授权（B-P1-1 + B-P1-2 选项 1 彻底摘除；分支内可 commit）；**不 push、不合并 main、不发布、不部署**——用户原话「最后等我合并指令哈」。
- 成功标准：九部分报告 + 附录完整落盘于本文件；主要结论带证据（file:line / 命令输出）与置信度（DIRECT / INFERENCE / UNVERIFIED）；停在实施审批门（B0）。
- Phase B 成功标准（2026-12-31 达成）：B-P1-1 与 B-P1-2 的验收标准逐条有实跑证据（§Validation Matrix / §6.3b），Critic R1 Request changes（仅文档/注释）→ `00cc7ba` 整改 → Evaluator 复验 PASS，`分支对接合并/feat-remove-cursor-module对接合并文档.md` 写全（含 merge-tree 冲突预演）；合并本身等用户指令。
- 停止条件：Phase A 完成即停；Phase B 批次完成并出新分支对接文档后停在合并门。
- 动态状态文件名与领域关键词：`Agent工具链参考的结果计划指南.md` / 领域关键词 `Agent工具链`
- 已避让的其他 `*参考的结果计划指南.md`：**无**（`find Desktop/100x -maxdepth 2 -name '*参考的结果计划指南*'` 零命中；本目录此前不存在任何此类文件）

## State File Naming

- 本次领域关键词：`Agent工具链`（两个仓库同属 AI 编程代理的工具链：CLI + 多代理分发 + 文档 + 证据/统计）
- 本任务状态文件路径：分支工作树 `C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\.worktrees\remove-cursor-module\Agent工具链参考的结果计划指南.md`（合并后落在主项目根同名路径）
- 已发现的其他分析指南及避让说明：无。检查范围：`Desktop\100x\` 下一层（`100x-engineer-skill/`、`_scratch/`、`graft/`、`proofwall/`）与本项目根目录。
- 是否存在命名冲突及处理方式：无冲突，直接使用 `<领域关键词>参考的结果计划指南.md`，未加日期后缀。

## Task Graph

| ID | Agent/Owner | Goal | Dependencies | Deliverable | Validation | Status |
|---|---|---|---|---|---|---|
| A0 | 协调者 | 路径确认、避让检查、状态文件命名 | - | 本文件 §Task Contract / §State File Naming | `ls`/`find` 零冲突；`git status` 干净基线 | DONE |
| A1 | 协调者 | 工作区规则与 git 状态（读 project_specs / workflow_status / policy / .agent 规则） | A0 | 主项目规则与状态摘要 | `git status --short` 空 | DONE |
| A2 | 协调者 + 子 Agent（主项目盘点） | 主项目自动识别（CLI / 技能 / 插件 / 台账 / 站点 / 测试 / 文档） | A0 | §2 主项目现状；Project Inventory | 命令输出（`100x help`、`doctor --json`、awk 统计） | DONE |
| A3 | 协调者 | 参考仓库克隆 + 顶层/子目录/LOC/测试全量盘点 | A0 | Project Inventory（参考侧） | `find`/`wc`/`git log` 输出 | DONE |
| A4 | 子 Agent ×4 | 参考仓库四个子系统深读取证（hooks/init、filters+tests、engine/proxy/analytics、工程/CI/docs） | A3 | 证据条目（file:line） | 每条结论带路径+行号 | DONE |
| A5 | 协调者 | 模块评分与筛选 | A4 | §Module Inventory and Score | 评分带证据列 | DONE |
| A6 | 协调者 | 差距分析与迁移分级 | A5 | §4 / §5 | 每条差距先核对主项目等价实现 | DONE |
| A7 | 协调者 | 路线图与全栈方案 | A6 | §6 / §7 | 批次可回滚、可验证 | DONE |
| A8 | 协调者 | 九部分报告与附录落盘，停审批门 | A7 | 本文件（Phase A 全文） | `rg '__PART'` 零残留；`wc -l` 记录 | DONE |
| B0 | 用户 | 批准/否决实施批次 | A8 | 批准范围 | 用户明确答复（2026-12-30 四问 + 边界选项 1） | DONE |
| B-P1-1 | Builder | 测试隔离自检静态守卫 | B0 | `test/isolation-law.test.mjs`（205 行） | 见 Validation Matrix | DONE（Critic R3 Approve；Evaluator PASS） |
| B-P1-2 | Builder | 移除 Cursor helper 栈 / bakeoff / eval（彻底摘除） | 选项 1 拍板 + 分支指令 | 分支 `feat/remove-cursor-module`（132 文件 +1242 −8133；见 §6.3b） | 见 Validation Matrix / §6.3b | DONE（Critic + Evaluator 见 §Review Findings；停在合并门） |
| B-P2-* | - | 仅记录项（B-P2-1 已 CANCELLED；B-P3-1 产品向） | B0 | - | - | CANCELLED / 记录 |

## End-to-End Plan

| 阶段/批次 | 优先级 | 目标 | 依赖 | 涉及模块 | 验收标准 | 回滚方式 | 状态 |
|---|---|---|---|---|---|---|---|
| Phase A | P0（流程） | 分析、对标、差距、路线图 | - | 全仓库 | 九部分报告 + 状态文件（本文件） | 不修改源码；删除本文件即完全回滚 | DONE |
| B0 | 审批 | 用户确认实施范围 | Phase A | - | 用户明确批准 | 不进入 Phase B | DONE |
| B-P1-1 | P1 | 测试隔离自检（sandbox 自扫描守卫） | B0 | `test/isolation-law.test.mjs` | 新测试单文件通过 + 负例失败 + 既有测试不受影响 | 删除新增文件 / `git revert` | DONE（e13f102） |
| B-P1-2 | P1 | 彻底摘除 Cursor helper 栈 / bakeoff / eval + 引用方重写 | 选项 1 拍板 | 132 文件（41 D / 89 M / 2 A） | 见 §6.3b、§5 | `git revert` / 不合并即回滚 | DONE（分支 `feat/remove-cursor-module`，等用户合并指令） |
| B-P2-1 | P2 | 文档口径页——**CANCELLED**（依赖 bakeoff 数字；用户裁定移除 Cursor/bakeoff） | — | `docs/` | - | - | CANCELLED |
| B-P3-1 | P3 | 产品向参考（editions 分层 / learn / discover）——仅记录 | — | — | — | — | PENDING（记录） |

> 规则：P0 未闭环不得跳过先做 P2。本表 P0 无实施项（见 §6：参考仓库未暴露主项目 P0 级缺陷），B0 批准后可直接进入 B-P1-1。

## Project Inventory

### 主项目（100x-engineer-skill）识别摘要

- 形态：**技能套件 + 单个 Node CLI**。`skills/` 14 个技能目录（`100x`、`100x-cook`、`100x-judge`、`100x-grind`、`100x-solo`、`100x-overnight`、`100x-mockup`、`100x-wrapup`、`100x-report`、`100x-setup`、`100x-continue`、`100x-status`、`100x-adhd`、`100x-bakeoff`；54 文件 / 2,965 行 md，`skills/100x/references/` 34 篇 + `assets/` 6 脚本）+ `bin/100x.mjs`（9 行）→ `lib/cli.mjs` → `lib/commands/*`（**33 个命令**：init/install/config/clock/log/status/handoff/run/shots/port/prompt/proof/ref/verify/brief/review-call/review-run/review-verify/helper/solo/triage/report/finish/registry/morning/night/watchdog/upstream/browsers/text/eval/doctor/validate）。
- 技术栈：Node ≥22（ESM；无第三方运行时依赖，devDeps 仅 eslint + @eslint/js）；站点 `site/` 独立（Astro 7.5.3 + React 岛 + three 延迟加载）。
- 规模：跟踪文件 1,027；`lib/` 16,783 行（111 个 .mjs，含 `lib/commands/`）；`test/` 98 个 `*.test.mjs` / 23,701 行；`verify/` 4,621 行（ledger.tsv 114 数据行 + `red/` 110 + `mutation/` 111）；`scripts/` 2,624 行；`site/src` 60 文件（42 路由 / 43 页）；`docs/` 15 中文 + 15 英文 成对；`evidence/` 41 文件；`.agent/`（rules.md + 9 skills + 7 memory）；commit 469 个。
- 多代理分发：`lib/apps.mjs` `APPS` 74 键、`installable()` **72**（23 个读 `~/.agents/skills`，49 个自有目录）；`docs/harnesses.md` 由 `lib/harness-docs.mjs` 生成（`--check` 通过）；安装方式 = 符号链接/复制技能文件夹（`install` 有 `--also/--also-dir/--project/--dry-run/--uninstall/--force/--copy`，`~/.100x/install.json` 记录创建物，冲突保护）。
- 插件清单：`.claude-plugin/plugin.json`（`skills: ./skills` + marketplace.json 指向 `plugins/100x`）、`.codex-plugin/`、`.cursor-plugin/`、`.grok-plugin/`、`.plugin/`、根 `plugin.json`、`dsh/`（DSH bundle）。
- 无 hook 机制：全库唯一 hook 引用是 Cursor `subagentStart` 空操作（`lib/provenance.mjs:9` 的 `HOOK_SNIPPET`，`lib/commands/review-verify.mjs:33`），只为让 Cursor 记录 helper 实际模型；`docs/harnesses.md`「格式」节明示技能不用 `allowed-tools`/`model`/`context: fork`/`hooks` 等 app 专属键。
- 验证体系（本项目核心差异化）：`verify/ledger.tsv` 12 列（id, kind, property, covers, covers_hash, command, level, red, status, checked_at, commit, ran_hash）；状态 holds 110 / waived 4；kind：invariant 61 / postcondition 23 / precondition 18 / waived 4 / state 3 / transition 3 / liveness 2；level：sampled 76 / exhaustive 21 / bounded 13 / 空 4；`verify mutate` 以固定变异集植入缺陷计分并产出 `verify/red/*.txt`（110/110 工具生成）；`verify status` 上次记录 exit 0（2026-12-29，本轮未复跑，属记录）。
- doctor：实测 `node bin/100x.mjs doctor --json` → **27 项**（node、100x、home、cli link、on PATH、profile、config、judge、14 个 skill、app links、unslop-text、playwright、chromium 等）。
- 花费/统计：`lib/spend.mjs` 只记 helper 的 tokens/seconds（`.100x/helpers.jsonl`），无美元字段；无 SQLite、无 telemetry、无第三方依赖（`package.json` dependencies 为空；`rg telemetry|analytics|sqlite lib bin scripts package.json` 0 命中）。
- CI：`.github/workflows` 6 个（ci / release / pages / fuzz / scorecard / audit-status）；`.github/` 另有 CODEOWNERS、dependabot.yml、ISSUE_TEMPLATE、pull_request_template(.en).md、scorecard-policy.json、skills-audit-policy.json。**已知环境阻塞**：lza6 fork 的 GitHub Actions 被禁用（文档记录：dispatch 422、push 不建 run，`.agent/memory/known-issues.md`「GitHub Actions 被禁」节；本轮未复核 gh 实时状态）→ 站点临时用 gh-pages legacy 分支部署。
- 文档/站点：`docs/*.md`（15 对 zh/en）+ `docs/i18n/`；`site/` Astro 双语 42 路由；校验链 verify-static（1970 内链）/ verify-e2e（40 项含全路由 axe）/ verify-load（p95≤100ms）/ lighthouse / verify-online（59）/ verify-ui-deep（149 链接）。
- 其他：`policy.md`、`project_specs.md`、`workflow_status.md`、`test_ledger.md`、`docs/archive/plans/`、`evals/`（PROTOCOL + briefs + triggers）、`vendor/`（unslop-text 固定版本）、`site/scripts/`。

### 参考仓库（rtk-ai/rtk）类型与结构摘要

- 类型：**单一产品仓库 + 多 crate workspace**（`[workspace] members = [".", "text", "engine", "plugin"]`；`proxy/` 刻意不是成员以隔离 tokio/axum 依赖图并分开许可证），另有 TS 插件 `openclaw/`、多 agent hook 模板 `hooks/`、`docs/` 用户指南、`.claude/` 自家开发配置、`examples/pipelines/`。
- 产品定位：**Rust Token Killer** —— 站在 AI 编程代理与 shell 之间：改写命令（`git status` → `rtk git status`）并过滤/压缩命令输出；`rtk gain` 统计节省；`rtk init` 把 hook 装进 18 个 agent（文档口径）；可选 `rtk-proxy` 守护进程压缩 provider API 流量；`rtk-engine` 提供 `pipeline.toml` 规则引擎；商业化产品 RTK Pro（网关/花销/策略/审计）。
- 技术栈：Rust edition 2024 / rust-version 1.91；clap、anyhow、rusqlite(bundled)、regex、toml/toml_edit、ureq、ratatui+crossterm（`gain --watch` TUI）；`[lints.rust] unsafe_code = "deny" warnings = "deny"`（`Cargo.toml`）；CLI 路径无 async（<10ms 启动预算）。
- 版本：`0.49.0`（`Cargo.toml:27`、`.release-please-manifest.json`）；CHANGELOG 1,697 行（release-please 自动生成）。
- 规模（HEAD 树，wc -l 实测）：`src/` 188 个 .rs / **195,528** 行（含同文件内联测试）；`tests/` 415 文件（84 顶层 .rs + common + **330** fixtures）/ 27,042 行；`engine/src` 13,450 行；`proxy/src` 16,725 行；`plugin/` 133 行；`text/` 139 行；`#[test]` 全仓 grep 合计 **6,548**（src 5,305 + tests 741 + engine/proxy/plugin/text 502）；`src/filters/*.toml` **62** 个（151 条内联 `[[tests.*]]`）；`docs/` 35 篇 8,522 行（`guide/` 27 页）；`.claude/` 44 文件 10,093 行（3 rules / 6 agents / 12 skills / 17 commands / 3 hooks）；`scripts/` 20 文件 4,664 行；`.github/workflows/` 7 文件 26 job（ci.yml 12 job / 533 行）；跟踪文件 1,030。
- 子模块 LOC：`src/cmds` 79,124（96 文件，12 生态目录）；`src/hooks` 38,536（35 文件，其中 `init/` 19 文件 22,341 行）；`src/discover` 16,979（9 文件；registry.rs 9,966、lexer.rs 2,375）；`src/core` 46,886（48 文件；tracking.rs 6,446、db.rs 2,363、telemetry.rs 2,489）；`src/analytics` 5,444（gain.rs 2,342）；`src/learn` 970；`src/filters` 2,518。
- 数据库：3 个 SQLite 库、12 张表（tracking 6：commands/parse_failures/hook_decisions/classifier_cache/engine_attribution/recall_events；recall 3：recall/tee_reads/recall_stats；proxy 3：usage_records/ccr_decisions/app_settings）。
- 功能口味：`rtk gain`（summary/graph/history/daily/weekly/monthly/format json|csv/--quota/--failures/--recalls/--reset/--watch TUI/--by-method/…）、`rtk discover`（missed savings）、`rtk session`（adoption%）、`rtk learn`（fail→correct 对 → 生成 `.claude/rules/cli-corrections.md`）、`rtk recall`（可逆省略缓存）、`rtk trust`/`rtk verify`（hook 完整性与 TOML filter 内联测试）、`rtk init`（17 个 guided target、PatchMode Ask/Auto/Skip、`--dry-run`）、`rtk telemetry`（默认关、opt-in）。

### 参考仓库模块/包清单（逐一）

| # | 模块 | 路径 | 一句话 |
|---|---|---|---|
| M1 | Rust 命令过滤器 | `src/cmds/`（96 文件） | 各生态命令的 run+filter；4 种 FilterMode；退出码透传（含 128+signal） |
| M2 | TOML 声明式过滤器 | `src/filters/`（62 toml） | 行级 strip/keep/truncate + 内联测试；build.rs 合并校验、查重名 |
| M3 | 重写与历史分析 | `src/discover/`（9 文件） | hook 热路径 `rtk rewrite` 判定；`rtk discover` 找漏省 |
| M4 | CLI 纠正挖掘 | `src/learn/`（4 文件） | 从会话提取 fail→correct 对 → 生成 rules 文件 |
| M5 | 统计与仪表盘 | `src/analytics/`（7 文件）+ `core/tracking.rs` | `rtk gain`/`session`/`cc-economics`；只读投影 |
| M6 | 核心基础设施 | `src/core/`（48 文件） | runner / guard(never_worse) / tee+recall / config / db / telemetry |
| M7 | Hook 决策与多 agent init | `src/hooks/`（35 文件） | 权限优先级、完整性哈希、trust、18 agent 安装、decision 单入口 |
| M8 | Hook 部署模板 | `hooks/`（28 文件） | claude/cursor sh 模板、opencode/pi ts 插件、hermes py、awareness 三档 |
| M9 | 管线引擎（BUSL-1.1） | `engine/`（68 文件） | pipeline.toml 规则→method/chain/task/directive；6 内置；19 方法 |
| M10 | LLM 代理守护进程（BUSL-1.1） | `proxy/`（50 文件） | 压缩 API 流量（ansi/progress/dedup/ccr/cache_align）+ 记账 |
| M11 | 示例插件 crate（BUSL-1.1） | `plugin/` | rtk-plugin 宏与 trait 重导出（`rtk plugins new/build`） |
| M12 | 文本原语 crate（Apache-2.0） | `text/` | truncate/strip_ansi 等共享原语 |
| M13 | OpenClaw 插件 | `openclaw/`（4 文件） | before_tool_call 薄委派到 `rtk rewrite` |
| M14 | 开发配置（自家） | `.claude/`（44 文件） | rules/agents/skills/commands/hooks 自动加载开发工具 |
| M15 | 用户文档与站点内容 | `docs/`（35 篇）+ README ×7 语言 | guide/contributing/usage + agent-coverage/editions/telemetry |
| M16 | CI/CD 与发布 | `.github/`（7 workflows）+ `scripts/` + `install.sh` + `Formula/` + `build.rs` | 26 job；test-presence、oss 纯度、checksums 安装、release-please |
| M17 | 测试与 fixtures | `tests/`（415 文件） | 330 真实输出 fixture、差分/等价、never-worse 对拍、test_isolation |
| M18 | 示例 pipelines | `examples/pipelines/`（7 toml）+ `.rtk/filters.toml` | worked examples |

### 被排除的目录及原因

- 参考侧：`.git`（版本库元数据）；`.github/assets`（banner/图片二进制）；`CHANGELOG.md` 全文（仅读 head，自动生成）；`Cargo.lock`（仅版本核对）；`README_{es,fr,ja,ko,pt}.md`（他语种 README 仅抽样）；`docs/usage/*` 3 篇仅抽样读。
- 主项目侧：`node_modules/`、`site/node_modules/`、`site/dist/`、`site/.astro/`、`graft/`（生成图谱）、`vendor/`（第三方固定副本，未读内容）、`docs/archive/`（已归档计划，仅引用不重读）、`evidence/` 逐文件未全读（按需引用文件名）。

### 高价值参考模块（最终选中）

1. **M15 文档与口径体系** — savings-explained 口径页、agent-coverage 能力矩阵、docs-pipeline-contract、docs 示例被测试编译（`engine/tests/guide_examples.rs`，249 行）。
2. **M17 测试体系** — `test_isolation` 自扫描（强制所有 spawn 用例走隔离工厂，`src/core/test_isolation/mod.rs:291-340`）、差分/等价对拍（`tests/exec_equivalence_test.rs`）、never-worse 对拍（`tests/ls_never_worse_test.rs`）、330 真实 fixture。
3. **M16 CI/发布/安装工程** — `check-test-presence.sh`（69 行，带 `--self-test`）、`build.rs` 结构不变量（未在 mod.rs 声明的 `.rs` 直接编译失败）、oss 依赖纯度门禁（`ci.yml:106` `cargo tree | grep -qx rtk-engine`）、checksum-first 安装器（`install.sh:117-157`，缺失 checksums 即拒装 + 路径穿越防护 `:175-180`）。

选择原因：与 100x 的"证据优先"文化同构，迁移的是**纪律与写法**而非代码；100x 侧可对照的落点明确（见 §4/§5）。

### 看似不相关但保留为扩展参考的模块及理由

- **M9 engine + M10 proxy + editions 双许可 + RTK Pro 控制层**：100x 自身无网关/引擎形态，但「Apache OSS + BUSL 商业件 + Pro 控制层」是成熟的开源商业化分层样本，保留为 100x 未来产品化（v0.3+）方向参考。
- **M4 learn**：从真实会话提取"错误→纠正"模式固化为规则文件；与 100x `.agent/memory`（手工维护）同题，保留为"从 runs/decisions 自动沉淀"的产品向参考。
- **M3 discover 的历史分析半边**：从已发生会话找"本可用而未用"的机会，可映射为"哪些运行错过了 proof/finish"的统计，保留。

### 参考仓库许可证与复用限制

- `rtk` CLI（`src/`、`text/`）：**Apache-2.0**（复制/衍生需保留 LICENSE 与改动声明）。
- `engine/`、`proxy/`、`plugin/`：**BUSL-1.1**（source-available；Additional Use Grant 仅覆盖作为 rtk 二进制/守护进程组成部分的生产使用；**不得**作为独立产品或服务提供；`engine/README.md:30` 记 2030-09-09 转 Apache-2.0）。→ **只可借思想，禁止抄代码/衍生**。
- 主项目 100x 为 **MIT**；二者许可不冲突（只迁思想/规范，不复制代码）。
- 结论：所有「可迁移」项均限定为**设计思想 / 工程规范 / 文档范式**，不含代码复用。

## Module Inventory and Score

评分 0–5（六维）；「综合」= 六维均值（未加权，仅供排序参考；解读以「可迁移性 × 阶段匹配」为主导）。维度：相似度=业务相似度；架构=架构参考价值；成熟=工程成熟度；迁移=对主项目可迁移性；产品=产品/UX/扩展价值；阶段=与主项目当前阶段匹配度。

| 模块 | 相似度 | 架构 | 成熟 | 迁移 | 产品 | 阶段 | 综合 | 分类 | 代表证据 | 置信度 |
|---|---|---|---|---|---|---|---|---|---|---|
| M15 文档与口径体系 | 4 | 4 | 5 | 4 | 4 | 4 | 4.2 | **高价值参考** | `docs/guide/resources/savings-explained.md`；`agent-coverage.md`（20 行 7 列能力矩阵 + 8 条脚注）；`engine/tests/guide_examples.rs:16-60` 把 docs 示例 TOML include_str! 进测试 | DIRECT |
| M16 CI/发布/安装 | 4 | 4 | 5 | 4 | 3 | 4 | 4.0 | **高价值参考** | `scripts/check-test-presence.sh:48-52`（+`--self-test` `:11-29`）；`build.rs` 未登记 `.rs` 即 panic；`ci.yml:106` oss 纯度；`install.sh:117-157,175-180` checksum-first + 路径穿越防护 | DIRECT |
| M17 测试体系 | 4 | 4 | 5 | 3 | 2 | 4 | 3.7 | **高价值参考** | `src/core/test_isolation/mod.rs:291-340`（`tests_that_spawn_rtk_isolate_their_data`）；`tests/exec_equivalence_test.rs:1-29`；`tests/ls_never_worse_test.rs:1-40`；330 fixtures；6,548 `#[test]` | DIRECT |
| M14 .claude 开发配置 | 4 | 4 | 4 | 4 | 3 | 4 | 3.8 | 局部参考 | 3 rules（`rust-patterns.md` 257 行、`cli-testing.md` 591 行）/ 6 agents / 12 skills / 17 commands / 3 hooks，10,093 行 | DIRECT |
| M7+ M8 hooks/init | 3 | 5 | 5 | 2 | 3 | 2 | 3.3 | 局部参考（**大部分不建议迁移**） | `permissions.rs:22-45`（Deny>Defer>Ask>Allow>Default）；`decision.rs:36-49`（4 决定 ↔ 退出码 0/3/1/2）；`integrity.rs:25-40`（5 状态 + SHA-256 sidecar）；`init/mod.rs:599-798`（幂等 `write_if_changed` + 原子写）；`init/guided.rs:35` 17 target | DIRECT |
| M5 analytics/tracking | 2 | 4 | 5 | 2 | 3 | 2 | 3.0 | 局部参考 | `tracking.rs` 6 表（`:613-735`）；`bytes/4` 估算（`tracking.rs:4019`）；`gain.rs:494`；measured vs estimated（`discover/mod.rs:117-125`）；`pricing.rs:1-14` 不内置价格 | DIRECT |
| M1 cmds Rust 过滤器 | 2 | 4 | 5 | 2 | 2 | 2 | 2.8 | 局部参考 | `guard.rs:27-34` never_worse；`runner.rs:277-283`；4 种 FilterMode（`cmds/README.md:63-99`）；退出码透传（`:116`） | DIRECT |
| M6 core 基础设施 | 2 | 4 | 5 | 2 | 2 | 2 | 2.8 | 局部参考 | `db.rs`（user_version 迁移引擎 + application_id 防串库）；`telemetry.rs:671` opt-in 门控；`tee/recall` 可逆省略 | DIRECT |
| M2 TOML 过滤器 DSL | 1 | 4 | 5 | 3 | 1 | 1 | 2.5 | 局部参考 | `core/toml_filter.rs:87-115`（`TomlFilterDef` 字段）、`:41-44` 8 阶段管线、`:70-73` 内联 `[[tests.*]]`；62/62 带内联测试，共 151 条 | DIRECT |
| M9 engine（BUSL） | 1 | 5 | 4 | 0 | 3 | 1 | 2.3 | 不建议迁移（扩展参考） | `engine/README.md:30` BUSL；6 builtin（`engine/builtin/*.toml`）；19 方法（`registry.rs`）；`chain.rs:20-27` never_worse | DIRECT |
| M3 discover | 1 | 4 | 4 | 1 | 2 | 1 | 2.2 | 不建议迁移（历史分析半边保留） | `discover/README.md`（三层 segmenter 故意不同：permission 最保守）；registry 9,966 行 | DIRECT |
| M4 learn | 1 | 3 | 4 | 1 | 2 | 1 | 2.0 | 低价值参考（保留扩展） | `learn/README.md`（fail→correct → rules 文件）；`detector.rs:40-50` | DIRECT |
| M10 proxy（BUSL） | 0 | 3 | 4 | 0 | 3 | 0 | 1.7 | 不建议迁移 | `proxy/src/store.rs:91-155` 3 表；`relayed_auth.rs:1-19` 仅内存；`pipeline/mod.rs:16-25` ccr/cache_align | DIRECT |
| M12 text crate | 1 | 2 | 3 | 1 | 1 | 1 | 1.5 | 低价值参考 | 139 行文本原语 | DIRECT |
| M11/M13/M18 小件 | 1 | 2 | 3 | 0-1 | 1 | 1 | 1.3 | 低价值参考 | plugin 133 行 / openclaw 208 行 TS / 7 条示例 pipeline | DIRECT |

**筛选结论**：高价值参考 = M15 / M16 / M17（纪律类，只借思想）；局部参考 = M14 / M7+M8 / M5 / M1 / M6 / M2；不建议迁移 = M9 / M10 / M3 / M4 / 小件；扩展参考保留 = M9/M10 商业化层、M4、M3 历史分析。

## Evidence Ledger

| # | Claim | Evidence | Type | Confidence |
|---|---|---|---|---|
| E01 | 主项目为 Node ≥22 CLI + 14 skills，v0.2.2，MIT | `package.json:2-10`；`skills/` 14 目录；`LICENSE` | DIRECT | 高 |
| E02 | 主项目工作树干净，HEAD `da77a36`，main 分支，469 commits | `git status --short` 空；`git log --oneline | wc -l` = 469 | DIRECT | 高 |
| E03 | 主项目 CLI 有 33 个命令，helpGroups 有"缺命令即测试失败"的守卫 | `lib/commands/index.mjs:37-40`；`100x help` 输出 | DIRECT | 高 |
| E04 | 主项目测试面：98 个 `test/*.test.mjs`，23,701 行 | `ls test/*.test.mjs | wc -l`；`wc -l` 汇总 | DIRECT | 高 |
| E05 | 台账 114 数据行 = holds 110 + waived 4；kind/level 分布见 §2 | `awk -F'\t'` 对 `verify/ledger.tsv` 统计 | DIRECT | 高 |
| E06 | `verify/red` 110 个文件、`verify/mutation` 111 个文件 | `ls ... | wc -l` | DIRECT | 高 |
| E07 | 主项目注册 74 个 app、可安装 72（23 shared + 49 own） | `node -e` 输出 APPS 74 / installable 72；`docs/harnesses.md:4-6`；`harness-docs.mjs --check` exit 0 | DIRECT | 高 |
| E08 | `100x doctor --json` 实测 27 项 | 本轮运行 `node bin/100x.mjs doctor --json` | DIRECT | 高 |
| E09 | 100x 无 hook 机制；唯一 hook 为 Cursor `subagentStart` 空操作 | `lib/provenance.mjs:9`；`lib/commands/review-verify.mjs:33`；`docs/harnesses.md:30`（不用 hooks/allowed-tools front matter） | DIRECT | 高 |
| E10 | 100x 无 SQLite、无 telemetry、无运行时依赖 | `package.json` dependencies 为空；`rg telemetry|analytics|sqlite lib bin scripts package.json` 0 命中 | DIRECT | 高 |
| E11 | 100x 的 spend 只记 tokens/seconds，无美元字段 | `lib/spend.mjs`；`grep cost|usd|price|dollar` 无命中 | DIRECT | 高 |
| E12 | 100x 的 Actions 被 GitHub 禁用（文档记录，未复核实时） | `.agent/memory/known-issues.md`「GitHub Actions 被禁」节；`project_specs.md:103` | DIRECT（文档） | 中 |
| E13 | 参考仓库 HEAD `71ee8894…`，`develop`，2026-12-26 | `git log -1`；`git branch -a`（origin/HEAD→develop） | DIRECT | 高 |
| E14 | 参考仓库为浅克隆（depth 50；2749 可见 commit） | `git rev-parse --is-shallow-repository` = true | DIRECT | 高 |
| E15 | rtk 版本 0.49.0 | `Cargo.toml:27`；`.release-please-manifest.json` | DIRECT | 高 |
| E16 | rtk 规模：src 195,528 行 / tests 27,042 行 / `#[test]` 6,548 / 62 TOML filters / 330 fixtures / 跟踪文件 1,030 | `wc -l`、`grep -rc '#\[test\]'` 汇总、`ls` 计数 | DIRECT | 高 |
| E17 | rtk hooks/init：19 文件 22,341 行；guided 17 target；`--agent` 13；docs 18 agent / coverage 20 行；hook 探针 17 | 子 Agent A 报告（`guided.rs:35`、`lib.rs:42-69`、`supported-agents.md`、`agent-coverage.md`、`hook_check.rs:26-52`） | DIRECT | 高 |
| E18 | 权限模型 Deny > Defer > Ask > Allow > Default(ask)；决定 ↔ 退出码 0/3/1/2 | `permissions.rs:22-45`；`decision.rs:36-49` | DIRECT | 高 |
| E19 | hook 完整性：SHA-256 sidecar + 5 状态；native 模式显式标 not applicable | `integrity.rs:25-40,218-235` | DIRECT | 高 |
| E20 | 项目本地 TOML filter 默认不受信，`rtk trust` 后按内容哈希失效 | `trust.rs:1-45,105-150` | DIRECT | 高 |
| E21 | never_worse 守卫：过滤后 token 更多则回退原文 | `guard.rs:27-34`；`runner.rs:277-283`；`ls_never_worse_test.rs:1-40` | DIRECT | 高 |
| E22 | `check-test-presence.sh`：仅查 `*_cmd.rs` 是否含 `#[cfg(test)]`（不度量 20% 节省） | 脚本 `:48-52`；`ci.yml:17-27` | DIRECT | 高 |
| E23 | 20% 节省是规则层要求（`cli-testing.md:77,124-130` / CONTRIBUTING:38-42,77），实际断言分散在各 filter 单测 | `cargo_cmd.rs:2749,2842` 等 | DIRECT | 中（"无全局脚本"为 INFERENCE） |
| E24 | CI：7 workflows 26 job；ci.yml 12 job；oss 纯度门禁 `cargo tree | grep -qx rtk-engine` | `.github/workflows/ci.yml:106` 等；子 Agent D 报告 | DIRECT | 高 |
| E25 | engine/proxy/plugin 为 BUSL-1.1；2030-09-09 engine 转 Apache-2.0 | `engine/README.md:30`；`proxy/README.md:65`；`engine/LICENSE` | DIRECT | 高 |
| E26 | engine：6 builtin、19 注册方法；docs 示例被 `guide_examples.rs` include_str! 进测试 | `engine/builtin/*.toml`；`engine/tests/guide_examples.rs:16-60` | DIRECT | 高 |
| E27 | tracking/recall/proxy 共 3 个 SQLite 库 12 表；token 估算 `bytes/4` 显式标注 | `tracking.rs:613-735,4019`；`analytics/README.md:16`；`proxy/src/store.rs:91-155` | DIRECT | 高 |
| E28 | telemetry 默认关、opt-in、白名单、GDPR 删除；无 URL 则死代码 | `telemetry.rs:671`；`docs/TELEMETRY.md:3,143-157,166` | DIRECT | 高 |
| E29 | install.sh：checksum-first（缺失拒装）、路径穿越防护、`RTK_EDITION=oss`、装后 `--version` 冒烟 | `install.sh:117-157,175-180` | DIRECT | 高 |
| E30 | release-please 自动 CHANGELOG；CONTRIBUTING 说 never edit CHANGELOG manually | `CONTRIBUTING.md:126`；`.release-please-manifest.json` | DIRECT | 高 |
| E31 | rtk 无 mutation testing 机制 | `rg -l mutation` 命中均为业务词（hook 文件改写等），无变异测试实现 | INFERENCE | 中 |
| E32 | 100x `lib/` 111 个文件中 26 个无按名测试引用（度量，非缺陷） | 逐文件 `rg -l <basename> test/` 循环 | DIRECT | 高（口径为"按名引用"） |
| E33 | 100x 无"测试必须 sandbox"自检（sandbox() 存在于 helpers.mjs，65 个测试文件引用） | `test/helpers.mjs:23-34`；`rg -n "isolat|..." test/` 无强制自检 | INFERENCE | 中 |
| E34 | 100x `docs/examples/fix-receipt.md` 是历史快照（文档自述"按保存时的样子呈现"），不应绑定当前生成器 | `docs/examples/fix-receipt.md:16-18` | DIRECT | 高 |
| E35 | 100x 已有与 rtk "文档示例即测试" 等价的检查面：readme-spec 6 条 + `validate` 校验 `100x <command>` 存在性（docs/design.md P2） | `test/readme-spec.test.mjs`；`docs/design.md` P2 条 | DIRECT | 中 |
| E36 | rtk `update-readme-metrics.sh` 为占位实现（并不真的更新数字） | 脚本 `:21` 注释 "placeholder" | DIRECT | 中 |

## Decisions and Assumptions

**已确认事实**

- 主项目 v0.2.2 是成熟的「技能 + CLI + 验证台账」套件：33 命令、98 测试文件、110 holds、72 可安装 harness、27 项 doctor、零第三方运行依赖、零 telemetry。
- 参考仓库 rtk v0.49.0 是另一物种：Rust CLI 代理 + 18 agent hook 安装 + 100+ 命令过滤器 + pipeline 引擎（BUSL）+ proxy（BUSL）+ SQLite 统计；工程强度高（6,548 测试、26 CI job、checksums 安装器、release-please）。
- 两者都是"给 AI 编程代理用的工具链"，但产品目标正交：rtk 省 token（压缩代理读到的输出），100x 让代理"干完并证明"。**不存在可直接对标的同类功能差距**。
- rtk 的 `engine/`、`proxy/`、`plugin/` 为 BUSL-1.1，不可抄代码；`src/`、`text/` 为 Apache-2.0。
- 100x 的 GitHub Actions 在 lza6 fork 被禁用（文档记录，2026-12-29）→ 任何依赖 CI 运行的新门禁当前都不会自动执行。
- 100x 刻意不使用 app 专属 front matter（含 `hooks`）以保 72-app 便携性（`docs/harnesses.md`）。

**B0 裁决（2026-12-30，用户经 AskUserQuestion 拍板）**

- 批准 B-P1-1（测试隔离自检，L1）；对标意图 = 借 rtk 的工程纪律/写法；Actions 不恢复（门禁本地跑）；Cursor/bakeoff 模块移除、不再排期（新增 B-P1-2）。用户原话要点：「我们根本不想用到什么 cursor 模块…希望你去掉…不要再排这个什么 cursor 了」。
- 连带结论：B-P2-1（bakeoff 口径页）取消；「bakeoff 阻塞」风险作废；§9 的 4 个待补问题均已获答复（见 §9 标注）。
- 追加拍板（同日，第二次 AskUserQuestion）：B-P1-2 边界 = **选项 1「彻底摘除」**（删 helper/cursor-sdk/helper-lock/provenance/review-verify/delegate/receipt/eval 整套/100x-bakeoff 技能 + 重写引用方）；已授权执行。

**当前假设（低风险，沿用即可翻案）**

- 本次"对标"的意图是：识别 rtk 有哪些**工程做法/设计思想**值得 100x 借鉴，而不是把 token 压缩当作 100x 要补的产品功能。若用户本意相反，§9 第 1 条可翻案，本报告的迁移分级（§5）随之改写。
- rtk 的 `develop` 分支（origin/HEAD）即最新开发线；README 的 install 链接指 `master`，两者差异不追（不改变本报告任何结论）。
- 子 Agent 的静态直读结论可信（均带 file:line）；本报告未运行 cargo/构建，运行态行为均标 UNVERIFIED。

**架构决策**

- 状态文件名 `Agent工具链参考的结果计划指南.md`（关键词 `Agent工具链`，无冲突）。
- 评分用六维 0–5 均值，不做花式加权；排序解释以"可迁移性 × 阶段匹配"主导。
- 迁移分级严格区分「思想/规范」与「代码」：所有 BUSL 模块只记为"仅思想"。
- 所有差距结论先在主项目找到或否定等价实现后才写入（例：check-test-presence 先核对了 100x 的 helpGroups 守卫 / readme-spec / validate 等）。

**被否决的方案及原因**

- **把 hooks/init 整套引入 100x**：与 100x 跨 72 app 的纯 SKILL.md 便携设计直接冲突（`docs/harnesses.md` 明示），成本 38k 行量级，收益为零。否决。
- **照搬 check-test-presence 门禁**：100x 无 PR 流程（main 单线、Actions 被禁）；26/111 lib 文件无按名测试引用，直接落地即误报，需要 baseline 白名单 → 维护成本 > 收益。否决（仅记为半可迁移）。
- **引入 SQLite / telemetry / 依赖 / TOML filter DSL / pipeline engine / proxy**：与 100x 的零依赖、零遥测、无网关形态冲突，且量级不匹配。否决。
- **给 `docs/examples/fix-receipt.md` 加"与生成器一致"的测试**：该文档明确是历史快照（`fix-receipt.md:16-18`），绑死反而错。否决。

## Risks and Blockers

| 风险/阻塞 | 等级 | 触发条件 | 影响范围 | 缓解方式 | 是否需用户确认 |
|---|---|---|---|---|---|
| 浅克隆限制（depth 50） | 低 | 需引用 2026-12 之前的历史/早期 tag 证据时 | 历史性结论 | 本报告只基于 HEAD 树；如需历史另做完整 clone | 否 |
| 未跑任何构建/测试（静态阅读） | 中 | 引用"rtk 的 CI 会通过"类断言时 | 运行态结论 | 全报告运行态判据标 UNVERIFIED；不引用"测试通过"为事实 | 否 |
| 子 Agent 转述数字的 ±1 偏差 | 低 | 个别行数/计数不一致（如 SECURITY.md 行数 191 vs 194） | 数字精度 | 关键数字已用本人命令复核或注明来源；不用于结论性判断 | 否 |
| Actions 被 GitHub 禁用 | 中 | 任何依赖 CI 的候选改进 | §6 批次设计 | 用户 2026-12-30 裁定：不恢复，门禁全部本地跑；候选批次不依赖 CI | 否（已裁定） |
| bakeoff 阻塞（Cursor 登录） | — | 已作废 | — | 用户 2026-12-30 裁定：移除 Cursor/bakeoff 模块（B-P1-2）、不再排期；B-P2-1 取消 | 否（已裁定） |
| 对标意图与用户本意不一致 | 低（已消除） | — | — | 用户 2026-12-30 确认：借工程纪律（§B0 裁决） | 否 |

## Implementation Batches

| 批次 | 目标 | 优先级 | 涉及文件 | 依赖 | 风险 | 回滚 | 当前状态 |
|---|---|---|---|---|---|---|---|
| B-P1-1 | 测试隔离自检（sandbox 自扫描守卫）：`test/*.test.mjs` 里每个 `cli()` 调用必须带 env（sandbox）；只读命令（help/version/ref/--help）豁免；直接 `spawn(...BIN...)` 必须带 env；扫描器自带正反例自测；扫描器把自身文件跳过；词法掩码（注释/引号/模板/正则） | P1 | `test/isolation-law.test.mjs`（新文件，205 行）；不改 lib/ 与既有测试 | B0 批准（2026-12-30） | L1 | 删除新增文件 / `git revert` | **DONE**：Critic R1 Approve→R2 Request Changes（正则掩码 BLOCKER）→修复→R3 Approve；Evaluator PASS |
| B-P1-2 | 移除 Cursor helper 栈 / bakeoff / eval 整套（彻底摘除）并重写引用方 | P1 | 分支 `feat/remove-cursor-module`：41 文件删除（lib 10 + commands 3 + eval/9 + skills/evals/scripts + 测试 13 + red 1）、89 文件修改、2 文件新增；结果与数字见 §6.3b | 用户选项 1 拍板 + 分支指令（2026-12-30/31） | L3 | `git revert`（见对接文档 §8）/ 不合并 | **DONE**：分支上所有门禁通过（§6.3b、Validation Matrix）；Critic + Evaluator 见 §Review Findings；**等用户合并指令** |
| B-P2-1 | ~~v0.3.0 benchmark 口径页~~ **CANCELLED**（依赖 bakeoff 数字；用户裁定移除 Cursor/bakeoff） | — | — | — | — | — | CANCELLED |
| B-P3-1 | 产品向参考（editions 分层 / learn / discover）仅记录，不排期 | P3 | — | — | — | — | PENDING（记录） |

## Validation Matrix

| Requirement | Validation Method | Actual Command/Action | Result | Evidence |
|---|---|---|---|---|
| 主项目识别 | git / package.json | `git status --short`（空）；`git log -1` = `da77a36`；`package.json` 0.2.2 | 通过 | §Task Contract |
| 参考仓库克隆与版本 | git | `git clone --depth 50`；`git log -1` = `71ee8894…`；`--is-shallow-repository` = true | 通过 | §Task Contract |
| 参考仓库全量盘点 | 目录/计数 | `find`/`wc -l`/`grep -c '#\[test\]'` 各模块（见 §2 数字） | 完成 | §Project Inventory |
| 主项目盘点 | 命令输出 | `node bin/100x.mjs help`；`doctor --json`（27 项）；awk 统计 ledger（110/4）；`node -e` APPS 74/72 | 完成 | §2；Evidence E03-E08 |
| 模块评分与筛选 | 评分表 | §Module Inventory and Score（18 行，六维） | 完成 | 本文件 |
| 九部分报告落盘 | 结构检查 | `rg -c '^## [1-9]\.' 本文件` = 9；`rg '__PART' 本文件` 零命中；`wc -l` 记录 | 通过 | 本轮输出 |
| 源码零改动 | git | 主项目：仅本文件（untracked）；`git -C /tmp/ref-repo-audit-rtk status --short` 空 | 通过 | 本轮输出 |
| 避让检查 | find | `find Desktop/100x -maxdepth 2 -name '*参考的结果计划指南*'` 仅命中本文件自身 | 通过 | 本轮输出 |
| B-P1-1 守卫单文件 | node:test | `node --test test/isolation-law.test.mjs` | 2 pass / 0 fail（含扫描器正反例自测） | 本轮输出（2026-12-30） |
| B-P1-1 负例探针 | 临时文件 | 临时创建 `test/zz-negative-probe.test.mjs`（未隔离 `cli(['verify','run'])`）→ 守卫 fail 点名 `zz-negative-probe.test.mjs:3  cli(['verify', 'run'])` → 删除 → 复绿 2 pass | 通过 | 本轮输出（2026-12-30） |
| B-P1-1 lint | eslint | `node_modules/.bin/eslint test/isolation-law.test.mjs` | exit 0 | 本轮输出（2026-12-30） |
| B-P1-1 修复轮复跑 | node:test | 3 轮修复后各复跑 `node --test test/isolation-law.test.mjs` | 每轮 2 pass / 0 fail | 本轮输出（2026-12-30） |
| B-P1-1 掩码失明量化 | node -e | `codeOnly` 统计 98 文件：702 `cli(`，masked 0（修复前 253/702）；codeOnly 长度 1:1 | 通过 | 本轮输出（2026-12-30） |
| B-P1-1 Critic | 独立子 Agent | R1 Approve；R2 Request Changes（BLOCKER 已修）；R3 Approve | 通过（3 轮闭环） | §Review Findings |
| B-P1-1 启发式探针 | node -e | `return /x/`、`a / b`、`x => /re/`、`) / 2`、regex+--help 5 例 | ok 5/5 | 本轮输出（2026-12-30） |
| B-P1-2 全量 fast 测试 | node:test | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | tests 1124 / pass 1073 / fail 0 / skip 51，exit 0（~16 min） | 本轮输出（2026-12-31） |
| B-P1-2 lint / validate | eslint / validate | `npx eslint .` exit 0；`node bin/100x.mjs validate` ok；`validate --prose` ok | 通过 | 本轮输出（2026-12-31） |
| B-P1-2 定向测试 | node:test | `test/apps.test.mjs` 7/7；`dsh-plugin+trust+security-doc+trust-audit-status` 48/48 | 通过 | 本轮输出（2026-12-31） |
| B-P1-2 closing-line 检查器 | check 脚本 | `node verify/closing-line.check.mjs`：light/shape/words/pure 各 66360 例、solo 22120 例，全 pass | 通过 | 本轮输出（2026-12-31） |
| B-P1-2 台账处置 | verify | 40 stale：26 本地 run+sync；13 WSL lifecycle run+sync（完整搜索 1482 states）；closing-helpers retire + red 删除；fuzz-targets-hold amend covers；closing-shape/solo/words amend property；二次 8 行 run+sync；终态 `verify status` exit 0（109 holds / 4 waived / 0 stale） | 通过 | §6.3b；对接文档 §5.3 / 附录 A |
| B-P1-2 只读静态门 | scripts | build-claude-plugin --check（current）、vendor-companions --check、harnesses-docs --check、readme-message --check、trust-badges --check、validate-spec 均 exit 0；`trust.mjs` skill-lint pass（audit-status 需联网 unverified、scorecard 未装 skipped） | 通过（2 项环境限制） | 本轮输出（2026-12-31） |
| B-P1-2 文档站 | build + verify | `cd site && npm run build`（43 pages）；`verify-static` ok（42 routes / 1970 links / 0 anchor miss）；`verify-e2e` 40/40 | 通过 | 本轮输出（2026-12-31） |
| B-P1-2 冲突预演 | merge-tree | 对 main=`0aaa773`（2026-12-31 最终核对；此前 `640285e`/`658fcdb` 结果相同）：11 个冲突文件 + 逐文件整合指引 | 记录 | 对接文档 §7 |
| B-P1-2 Critic / Evaluator | 子 Agent | 见 §Review Findings | 见下 | §Review Findings |

## Review Findings

- 本 Phase A 为只读分析，未启动 Critic 环节（无代码改动可审）。
- 覆盖披露：5 个子 Agent 全部回收，无丢失；其结论全部带 file:line；本人对关键数字（LOC、测试数、APPS 74/72、doctor 27、ledger 分布、shallow 状态、`harnesses-docs --check`）做了独立命令复核。
- 未验证（UNVERIFIED）：rtk 的构建/测试未运行（无 cargo 执行）；100x 的 `npm test` 未重跑（沿用文档记录 1279/1271/0/8）；Actions 实时状态未查（引用文档记录）。
- 残余 MINOR：子 Agent 报告的个别行数/计数存在 ±1 级出入（SECURITY.md 191 vs 194 行；.claude skills 12 vs 13），不影响任何结论。

**B-P1-1（2026-12-30，独立 Critic ×3 轮 + Evaluator）**

- Critic R1 **Approve**（2 MINOR）：① `callsTo` 扫原始源码，注释/字符串里的 `cli(` 会误报；② env 判定子串匹配，`{ ...box.env }` / `{ cwd: box.env }` / `env: undefined` 被误判为已传 env；NOTE：成员调用漏扫、自测偏薄。
- 修复 1：加 `codeOnly` 掩码 + 收紧 `[{,]\s*env\s*[:,}]` + `ENV_UNDEFINED` + 自测 +9 例。
- Critic R2 **Request Changes**（BLOCKER）：`codeOnly` 不识别正则字面量（`/it's/` 的撇号/反引号跨行掩码），702 个 `cli(` 里 253 个（36%）失明；NOTE：模板 `${}` 内调用被掩。
- 修复 2：`codeOnly` 重写为词法状态机（注释、单双引号、模板 `${}` 递归、正则字面量含字符类与转义；regexOk 按前一显著记号 + 关键字判定）；自测 +4 例；量化 702 → masked 0。
- Critic R3 **Approve**（NOTE：`a++ / 2` 后缀自增后除号、语句位正则 `if (x) /re/` 两处启发式边界，当前树 0 命中）。
- Evaluator **PASS**（见 §6.2）。
- 残余 NOTE：上述两条启发式边界；全量 `npm test` 未跑（L1 范围）。

**B-P1-2（2026-12-31，分支 `feat/remove-cursor-module`）**

- **Critic R1 — Request changes**（只读子 Agent，审 `da77a36..1f48552`；无 BLOCKER/MAJOR，仅文档与注释）：
  - MINOR：`docs/dsh*.md`（L3/27/54）与 `docs/install*.md:9` 仍写 14 技能，`dsh*:54` 仍称测试含 “Cursor 日志隔离”；`docs/using*.md:31` 与 `skills/100x/references/finish.md:53` 仍写 finish 拒绝“日志中出现任何帮手”；`docs/settings*.md:14` 仍指“在 Cursor 上使用 SDK 命令行”；`docs/pipeline.md:33` 中文仍写“帮手模型”。
  - NIT：4 处注释提已删功能（`lib/cli.mjs:5`、`lib/closing-line.mjs:32,59`、`lib/config.mjs:195`、`dsh/index.mjs:12`）。
  - 证据归属披露（不违规）：`verify/history.tsv` 18:07–18:51Z 的 30 余条 run/sync 的 commit 列是 `e13f102`（脏工作树上跑 verify 时 HEAD 未变），note 描述的是 `f7da82b` 的改动；按 `ledger-stale-by-bytes` 以字节判 stale，状态为真；13 条 lifecycle 行确实在 `f7da82b` 下重跑。
  - 已核通过：无断链 import；help 30 命令 / 13 技能；validate + prose ok；verify status exit 0（109/4）；113 行 covers_hash 重算 0 不匹配；closing-line.check 66360 例 pass；台账 43 个变动行均有 history 记录；`closing-helpers` 以 retire 退役且 red 同删。
- **修复 `00cc7ba`**：MINOR/NIT 全改；重建 `plugins/100x`（wrote 1）；重跑并 sync 6 行台账（config-shell-commands、closing-×5）；定向测试复跑 51/52 与 105/110 pass、0 fail；validate + validate --prose ok；最终树 fast 全量复跑（fast4）1124 / 1073 pass / 0 fail / 51 skip / exit 0。
- **Evaluator — 首判 CONDITIONAL PASS → 复验 PASS**：条件 = ①刷新文档 main 引用（`640285e`，5 个 commit：+`186e946`、`536556c` Release 0.2.3、`640285e` install 页 pin 0.2.3）；②如实记录 Critic/Evaluator 链条；③修正 §9 版本/校验和说明（0.2.3 发布包不含本分支，合并后发版须 bump 0.2.4）。三条件已落实，复查后 **PASS**。残差：未重跑全量 fast/eslint/site（沿用记录 + 抽跑 56 项定向全过）；合并后需复跑 §6 第 4 步门禁。

## Next Gate

- 已完成：B0（2026-12-30）；B-P1-1 DONE；**B-P1-2 DONE**（分支 `feat/remove-cursor-module`：`f7da82b` 主体、`1f48552` 台账、`dbaea4f` 截图还原、docs commit；全部门禁通过，见 §6.3b 与 Validation Matrix）。
- 下一步动作：**等用户合并指令**。合并步骤、11 个冲突文件预演与逐文件整合办法、回滚、上线注意都在 `分支对接合并/feat-remove-cursor-module对接合并文档.md`（§6 合并步骤、§7 冲突预判）。
- 停点：用户明确说「合并」后，按对接文档 §6 在 main 上 merge、解冲突、复跑门禁；**在此之前不合并、不 push**。
- 合并后口径提醒：main 的 `abf17ad` 已删 `upstream` 命令（`658fcdb` 完成 de-brand；`186e946/536556c/640285e/0aaa773` 是审计与 0.2.3 发版记录，不动命令面），合并后 CLI 为 **29 个命令**（本文件 §6.3b 的「30」是分支口径）。

---

# Phase A 报告（九部分全文）

## 1. 项目识别结果

- **主项目识别结论**：`100x-engineer-skill` v0.2.2 —— 面向 AI 编程代理的技能套件（14 个 `skills/100x*`）+ 单个 Node CLI（`100x`，33 命令，零运行依赖）+ 多代理插件清单（Claude/Codex/Cursor/Grok/`.plugin`/dsh）+ 证据体系（verify 台账 110 holds、mutation 110 red、evidence 41 文件）+ Astro 双语文档站（42 路由）。判断依据：`package.json`、`lib/commands/index.mjs`、`skills/`、`git log -1`；见 §2。
- **参考仓库基本信息**：URL `https://github.com/rtk-ai/rtk`；分支 `develop`；Commit `71ee8894753c3069f1d7170af8018e20cae2e998`（2026-12-26）；临时目录 `C:\Users\Administrator.DESKTOP-EGNE9ND\AppData\Local\Temp\ref-repo-audit-rtk`；**浅克隆是**（depth 50，merge 图致 2749 可见 commit；早期历史不可见）。
- **参考仓库类型与顶层结构**：单一产品仓库 + 多 crate workspace（`.` / `text` / `engine` / `plugin`，`proxy/` 非成员）；顶层另有 `hooks/`、`docs/`、`.claude/`、`scripts/`、`examples/`、`openclaw/`、`Formula/`、`install.sh`、`build.rs`、`.github/`（7 workflows）。
- **参考仓库模块/包清单**：§Project Inventory 的 M1–M18（18 个模块，逐一：路径+一句话+LOC）。
- **被排除的目录及原因**：§Project Inventory「被排除的目录及原因」（.git、assets、CHANGELOG 全文、锁文件、他语种 README、主项目 node_modules/dist/archive 等）。
- **候选模块评分**：§Module Inventory and Score（18 行 × 六维 + 综合 + 分类 + 证据）。
- **最终选中的高价值参考模块**：M15 文档与口径体系、M17 测试体系、M16 CI/发布/安装工程。**选择原因**：与 100x 的证据文化同构、只迁纪律不迁代码、主项目侧落点明确。
- **看似不相关但保留为扩展参考的模块及理由**：M9/M10 + editions/Pro 商业化分层、M4 learn、M3 discover 历史分析半边（见 §Project Inventory 末节）。
- **参考仓库许可证与复用限制**：CLI `src/`+`text/` Apache-2.0；`engine/`+`proxy/`+`plugin/` BUSL-1.1（source-available；禁独立产品化；2030-09-09 engine 转 Apache-2.0）；100x 为 MIT；所有迁移项限于"思想/规范/范式"。
- **判断置信度**：静读直证（DIRECT）为主；运行态（构建/测试通过性）UNVERIFIED；浅克隆为已知限制。
- **本任务动态状态文件路径及已避让的其他分析指南**：`Agent工具链参考的结果计划指南.md`（本文件）；其他 `*参考的结果计划指南.md` **无**。

## 2. 主项目现状总结

**当前架构特点**

- 「技能文本 + 薄 CLI」双轨：智能体读 `skills/100x*/SKILL.md` 走流程，`100x` CLI 负责机械活（时钟、截图、评审启动、证明、报告、台账）。状态落文件（`~/.100x` 全局、`<project>/.100x` 每次运行；`verify/ledger.tsv` 由 git 跟踪）。
- 分发面极宽：74 app 注册 / 72 可安装（共享 `~/.agents/skills` 或 app 自有目录 symlink/copy；`--also/--also-dir/--project`）。
- 证据闭环是核心资产：`verify` 台账（六类性质、sampled/exhaustive/bounded 级别、`verify mutate` 变异计分 + 工具生成 red）、`proof` 回执、`finish` 强制校验、`report`/`REPORT.html`。
- 文档站与文档本身也走门禁：Astro 双语 42 路由 + verify-static/e2e/load/lighthouse/online/ui-deep。

**当前优点**

- 验证深度超出同类：110 holds、mutation 111 报告、`final-message.check.mjs` engine2（9223 states / 149780 transitions）、closing-line 200 字符约束、4 轮独立审查+处刑审查历史。
- 克制的基础面：零运行依赖、零遥测、零 SQLite；lint（eslint 0）、validate --prose、9 项只读校验（stamp/plugin/vendor/skill-lint/harnesses/message/badges/tidy/social）。
- 多代理分发诚实性：harnesses.md 由 `lib/apps.mjs` 生成并 `--check`；call form 无出处就写"没有出处说明"不猜；不用 app 专属 front key。
- 安装可逆：`install.json` 记录创建物、`--uninstall` 只删自己建的、`--force` 记录 replaced 以便还原、目录锁、`--dry-run`。

**当前主要问题（按影响，均为项目文档已记录或本轮静态确认）**

- 环境级：lza6 fork 的 GitHub Actions 被 GitHub 禁用 → push 不建 run，v0.2.2 手工发版（无 attestation），站点临时走 gh-pages legacy 分支（恢复后必须切回 `build_type: workflow` 再 dispatch pages.yml）。
- 阻塞：v0.3.0 bakeoff 阻塞于 Cursor 登录（`100x helper login` 未批准 / 无 `CURSOR_API_KEY`）→ README benchmark 节仍是占位。
- 本机环境：`npm run test:fast` 默认并发 OOM，需 `--test-concurrency=2`；Windows 下 `runRow` 超时 taskkill 杀不净 MSYS 子 shell。
- 站点：首屏 JS 137.4KB 超 120KB 预算（React DOM 所致，已记为取舍）；LCP 负载波动；Search Console/Plausible 未接；无人工读屏；BASE 硬编码 7 处（P3）；无 `astro check`。
- 覆盖度量：无覆盖率仪表（不宣称覆盖率）；mutation survivor 84 个测量未 triage（低分来自单编辑采样落在属性不涉及的代码）；26/111 lib 文件无"按名"测试引用（度量口径，非缺陷——多为经 `cli()`/间接覆盖）。
- 过程面：`workflow_status.md` 已 32KB 多会话语义叠加；`.agent/memory` 手工维护；docs/计划书 归档纪律靠人工执行。

**风险点**

- Actions 被禁期间：push main 不触发 CI/Pages；任何"靠 CI 兜底"的新门禁都是空转 → 候选改进必须本地可执行。
- 单 main 线 + 无 PR 流程：差分型门禁（只查本 PR 改动）无处挂。
- `finish` 校验假定"智能体与工具同机"（文档自述），造假仍只能靠人看报告 → 已有"报告给所有者看"兜底，属设计取舍。

**技术债**

- 无覆盖率/无 static type（纯 ESM）；文档与行为同步靠 9 项 `--check` + prose lint + 独立审查。
- 26/111 lib 未按名引用（同上，度量）；无"测试隔离"的强制机制（sandbox() 约定已被 65 个测试文件采用，但无自检守卫）；`update` 类自动化缺失受 Actions 限制。

**产品与用户体验现状**

- 面向"用户一句话、智能体自己干完并证明"：README/站点走小白路径（图、对比表、回执示例、在线站）；`/100x-cook` 一轮到可发布评审；报告/回执可读；模式（cook/grind/overnight/mockup/solo/adhd/status…）齐全；`eval`（triggers/bakeoff）已有框架但 bakeoff 数字未产出。
- 已有真实产物背书（dollarflow.com 等）与外部测评引用（Plain Reckoner 的 92 缺陷植入实验，文档已披露 85/92 与 7 个漏网成因）。

**已确认事实与推断的区分**

- 事实（DIRECT）：§2 各计数（命令 33、测试 98、ledger 110/4、apps 74/72、doctor 27、red 110、mutation 111）均为本轮命令实测/文档直读。
- 推断（INFERENCE）：26/111 是"按名引用"口径，不等于未覆盖；"无测试隔离自检"基于全库 rg 未命中强制性自检。
- 记录（未复核）：Actions 被禁、上次 npm test 数字（1279/1271/0/8）来自项目文档。

## 3. 参考仓库亮点提炼

**按模块（只列对 100x 有意义的）**

- **M15 文档与口径体系**：`savings-explained.md` 四段式把"我测的是什么/不是账单"讲透（`bytes/4` 估算、比值可靠绝对值近似）；`agent-coverage.md` 20 行 capability 矩阵 + 8 条脚注直写宿主缺陷（Cursor 无 ask、Antigravity deny-only、Gemini 改写要付回几 token）；`docs-pipeline-contract.md` 给文档站定契约（frontmatter、链接不逃逸、措辞禁令）；`engine/tests/guide_examples.rs` 把 docs 里的示例 TOML 全部 `include_str!` 进测试断言可解析。
- **M17 测试体系**：`test_isolation` 自扫描（`tests_that_spawn_rtk_isolate_their_data` 强制所有 spawn rtk 的测试走隔离工厂，防污染真实用户目录）；差分/等价对拍（PATH 上放 recording stubs 让 bash 当裁判）；never-worse 对拍（`ls` 过滤后 token ≤ 原生 ls 且退出码一致）；330 个真实抓取 fixture；`help_passthrough_fuzz_test`（`--help` 必须原样透传）。
- **M16 CI/发布/安装**：`check-test-presence.sh`（69 行，改动 `*_cmd.rs` 必须含 `#[cfg(test)]`，带 `--self-test` 自检）；`build.rs` 三条结构不变量（未在 mod.rs 声明的 `.rs` 直接编译失败；TOML 合并校验+查重名；Windows 栈大小）；oss 依赖纯度门禁（`cargo tree | grep -qx rtk-engine`）；`install.sh` checksum-first（缺 checksums 拒装，`RTK_SKIP_CHECKSUM=1` 显式跳过）+ 路径穿越防护 + 装后 `--version` 冒烟；release-please 单一发版入口（release.yml 同时被 cd.yml 复用，checksums→Homebrew tap/winget/Discord 同一份资产）。
- **M7+M8 hooks/init**（产品路线不同，作为范本）：单一决策内核 + 薄协议适配（`decision.rs` 4 决定 ↔ 退出码 0/1/2/3；每 agent 只做 JSON 形状转换）；宿主规则优先（读宿主 deny/ask/allow；重定向/heredoc/不可证明的 shell wrapper 一律不改写；`Default` 永不 `AllowRewrite`）；幂等安装原语（内容相同不写、同目录 temp+fsync+rename、保留权限、有限编号备份、同内容复用备份槽）；完整性 SHA-256 sidecar 5 状态且 native 模式显式 `not applicable` 不假 PASS；项目本地 filter 默认不受信、trust 后按内容哈希失效；诊断（`rtk hook check`）复用同一决策路径不另写判断。
- **M5 analytics/tracking**：SQLite 迁移引擎（user_version + application_id 防串库）；`bytes/4` 的诚实口径；**measured vs estimated 分离**（discover 把 hook 实测与估算分字段展示）；`pricing.rs` 未配置价格就返回 `None` 不臆造 USD；`gain --watch` TUI 的即时反馈。
- **M2 TOML filter DSL**：规则与它的 `input/expected` 内联测试同文件；`build.rs` 编译期合并校验；`rtk verify --require-all` 缺内联测试即失败；`TOML vs Rust` 判据表（CONTRIBUTING:106-116）。
- **M9 engine / M10 proxy**（BUSL，仅思想）：rule→method→chain 解耦、纯函数=缓存稳定、CCR 可逆省略（省略可回查、elisions vs recalls 记账）、`never_worse` 在 chain 层的兜底。
- **M4 learn / M3 discover**：从真实会话挖掘"失败→纠正"规则并写回 `.claude/rules/`；从会话找 missed savings。

**共性工程优点**

- 口径诚实（百分比是 bash 输出字节比，不是账单；估算是估算）；
- 单一入口（decision 一处、release 一处、db 迁移一处）；
- 幂等 + 原子 + 可逆（install/init/trust/backup）；
- 机器化门禁分层（结构不变量在编译期 → 存在性在 CI 最前置 → 数值断言在单测 → 语义在 reviewer）；
- fail-open 边界（hook 任何异常不阻塞用户；`catch_unwind` 兜底且刻意不用 `panic=abort`）；
- 测试隔离是一等公民。

**对主项目最有价值的部分**

1. `test_isolation` 的"自扫描强制"写法（100x 有 sandbox 约定但没有守卫）。
2. 文档口径页四段式（bakeoff 数字落地时直接套）。
3. 门禁分层思想：能放编译/构造期的不放 CI，能放静态自检的不放 reviewer（100x 大部分已如此，缺一条"测试隔离"）。
4. 能力矩阵 + 脚注的"承认缺陷"写法（100x harnesses.md 已有 source 分级，形式已具备）。

**产品/用户体验/扩展性亮点**

- `rtk gain` 即反馈循环（每条命令后可见省了多少；`--watch` 全屏）；`rtk discover` 把"你还没用上的容量"变成可执行清单；`rtk init` 交互菜单一次勾选多 agent；`--dry-run` 先看后写。
- editions 三档（Apache-only / 混合 / BUSL 守护进程）+ RTK Pro 控制层：开源核心 → 商业控制层的清晰阶梯。
- `.claude/` 6 agents / 12 skills / 17 commands：把"自家仓库怎么开发"也做成 agent 可自动加载的知识（100x 的 `.agent/` 同型但更轻）。

**适用前提**

- 上述亮点的适用前提是 rtk 的"命令代理 + hook 改写"产品形态与 Rust 工具链；100x 只借其**纪律与写法**，不借形态。

**不应照搬的内容**

- hooks/init 整套（38.5k 行，与 100x 便携设计冲突）；filter DSL / cmds 过滤器 / rewrite registry（无此需求）；pipeline engine / proxy（BUSL + 无形态）；SQLite tracking / telemetry（零依赖零遥测原则）；release-please（Actions 被禁）。

**许可证与复用注意事项**

- `src/`、`text/` Apache-2.0：可读可借思想；若真复制代码需带 LICENSE/改动声明（本报告无复制建议）。
- `engine/`、`proxy/`、`plugin/` BUSL-1.1：**禁止**抄代码或做衍生；仅思想与行为观察。
- 100x MIT：迁移不产生许可冲突。

## 4. 差距分析

> 方法：先分维度列出 rtk 的做法，再在 100x 中找等价实现；有等价 = 非差距，无等价 = 差距候选，并标注是否值得补（详见 §5）。

**功能层**

- 产品域正交：rtk = 压缩代理读到的输出（100+ 过滤 + hook 改写 + proxy）；100x = 让代理干完并证明（flow + verify + proof + report）。**无同类功能差距**（DIRECT）。
- 多代理接入：rtk 18 agent（hook 为主，14 个装得上）；100x 74 注册 / 72 可安装（纯 SKILL.md 文件夹）。数量与机制不可比；100x 覆盖更广且无 app 专属键（`docs/harnesses.md`）；rtk 有 **capability 矩阵 + 脚注承认宿主缺陷**，100x 的 harnesses.md 有 folder/call/source 三维但没有"能力/限制"维——这是文档形态差异，不是功能缺失（100x 的能力面只有一个：能跑 shell 的 app 都能用 100x，文档已明示）。
- 100x 没有 hook 集成：**设计决定**（跨 app 便携），非差距（`docs/harnesses.md:30`）。
- rtk 有 `gain/discover/session/learn/recall` 等反馈与学习回路；100x 的对应物是回执/报告/registry/final-message，"证明"回路已闭环，无"节省"回路（不需要）。

**架构层**

- 100x：单命令注册表（`lib/commands/index.mjs`）+ helpGroups 完整性测试（"缺命令或重复即测试失败"）+ 9 项 `--check` 生成物 + verify 台账。架构自洽、层级清晰。
- rtk：单一决策内核 + 薄适配、单一 release 入口、单一 db 迁移入口。等价思想在 100x 存在（命令注册守卫、install 单入口、verify 单入口）。
- 无架构级差距。

**工程层**

| 检查项 | rtk | 100x 现状 | 判定 |
|---|---|---|---|
| "新代码必须有测试"门禁 | `check-test-presence.sh`（CI 首 job，diff-scoped） | 无；但有 helpGroups 守卫、9 项 `--check`、verify 台账 + mutation | 半差距（照搬不适配：无 PR/Actions 被禁/26-111 口径） |
| 结构不变量进编译期 | `build.rs` 未登记 `.rs` 即失败 | `helpGroups` 缺命令即测试失败（等价） | 已具备 |
| 文档示例进测试 | `guide_examples.rs` include_str! | readme-spec 6 条 + `validate` 命令存在性校验；fix-receipt 是历史快照不该绑 | 已具备（口径不同） |
| 测试隔离强制 | `tests_that_spawn_rtk_isolate_their_data` 自扫描 | `sandbox()` 存在（65 个测试文件用），**无自检强制** | **差距候选（B-P1-1）** |
| never-worse 守恒 | `guard.rs` 结构级兜底 | closing-line <200 字符、final-message 穷举检查等项目级约束 | 已具备（形式不同） |
| 差分/对拍测试 | exec_equivalence / ls_never_worse / help fuzz | E2E 40、axe 42 路由、lighthouse、ui-deep 149、online 59 | 语境不同，无差距 |
| 依赖/许可证边界机器化 | oss 纯度 job（cargo tree 断言） | 无类似需求（零依赖；单一 MIT） | N/A |
| 发版自动化 | release-please + checksums + tap/winget | 手工发版（Actions 被禁）；pin 页 + install-pin 8/9 断言 | 环境阻塞，非代码差距 |
| 安装器安全 | checksum-first + 路径穿越防护 + 冒烟 | tgz pin SHA-256 + `install-pin` 断言；本地 install.sh 仅链接 | 基本等价 |

**性能层**

- 无同口径可比项。rtk 有 <10ms 预算（`CONTRIBUTING.md` Zero Overhead）；100x 有站点 load 门禁（p95≤100ms）、首屏 JS 预算（137.4KB 超 120KB 已记为取舍）。**无差距项**。

**安全层**

- 100x：SECURITY.md 32KB（如何报告/范围/安全设计/工具在你的机器上做什么/检查发布版本/审计发现）、dependabot、scorecard、audit-status、CODEOWNERS、skills-audit-policy、no-evasion-text/no-unslop-design 等自研静态守卫。
- rtk：SECURITY.md 194 行（Critical Files 三级、dangerous patterns、90 天 embargo）、semgrep 10 条自定义规则（7 ERROR / 3 WARNING，baseline 比对）、security job 只警告不阻断。
- 判定：100x 安全面不弱；rtk 的 semgrep 自定义规则是可选补充（非必需，且 100x 已有静态守卫形态）。

**运维层**

- rtk：26 job CI、release 6 目标 × 3 产物、checksums、Homebrew tap、winget、Discord；install.sh 多平台。
- 100x：6 workflows（ci/release/pages/fuzz/scorecard/audit-status），但 **Actions 被禁**（dispatch 422）→ 实际运行面为零；站点 gh-pages legacy 临时部署。
- 判定：差距成因是环境（owner 设置），非代码。恢复 Actions 后 100x 已有 workflow 可跑。

**测试与真实用户体验差距**

- 100x 强于"真实用户体验"：浏览器 E2E 40 项（含全 42 路由 axe、移动端展开态、三次加载时序断言）、lighthouse a11y/SEO 100、ui-deep 149 链接点击、online 59、处刑审查 D-01…D-14 历史。
- rtk 强于"静态回归面"：6,548 测试、330 真实 fixture、差分对拍、测试隔离自闪。
- 判定：两侧各自在自己语境下充分；无"用户体验验证"差距。

**产品定位、小白易用性、可解释性、扩展能力差距**

- 100x：定位"做完并证明"；README/站点走小白路径；回执/报告可解释；模式覆盖长时任务（overnight/grind/solo/adhd）。
- rtk：`gain` 即时反馈、discover 清单、init 交互菜单、editions 分层、Pro 控制层。
- 可借的只有两点：① 口径页写法（待 bakeoff）；② 「editions 分层 + 商业控制层」作为产品化方向参考（仅记录）。无近期差距。

---

## 5. 可迁移 / 半可迁移 / 不建议迁移

| 分类 | 项 | 原因 | 证据 | 预期收益 | 实施成本 | 风险 | 主项目适配方式 | 最小实验 | 许可证/复用建议 |
|---|---|---|---|---|---|---|---|---|---|
| **可迁移** | K1 测试隔离自检（sandbox 自扫描守卫） | 100x 有约定无守卫；新测试忘 sandbox 会读写真实 `~/.100x` | rtk `test_isolation/mod.rs:291-340`；100x `test/helpers.mjs:23-34`、65 测试文件引用 | 把"测试不污染真实安装"变机器门禁 | ~40 行 + 一次只读盘点 | 规则误报（需收窄到会写 HOME 的调用） | 新增 `test/<guard>.test.mjs` 静态自检，允许清单收口既有例外 | 是：先盘点 spawn 方式与是否触 HOME | 思想（Apache-2.0 侧，无需抄代码） |
| **可迁移（有时点）** | K2 口径页四段式（bakeoff 数字落地时） | v0.3.0 benchmark 要数字；rtk 的写法把"不是账单"讲透 | `savings-explained.md` 全文 | 避免数字夸大；可信度 | 1 页文档 | 无 | 写 `docs/` 一节 + README benchmark 引用；**前置：bakeoff 解锁** | 否（文档） | 范式 |
| **可迁移** | K3 "诊断复用被测路径"与"不适用直说"的写法 | 防诊断漂移、防假 PASS | `hook_check` 复用 `decision::decide`；`integrity.rs:218-235` | 100x 已大体如此（doctor 复用 lib），可在新检查中保持此纪律 | 0（已具备） | — | 写入 `.agent/rules.md` 或 review checklist 一句 | 否 | 范式 |
| **半可迁移** | K4 check-test-presence 式存在性门禁 | 概念好，但 100x 无 PR/Actions 被禁；26-111 按名口径直接落地会误报 | rtk 脚本 `:48-52`；100x 26/111 度量 | 低 | 中（需 baseline） | 维护基线 | 只在未来恢复 PR 流程时做 diff-scoped 版 | — | — |
| **半可迁移** | K5 capability 矩阵脚注（agent-coverage 风格） | 100x harnesses.md 已有 folder/call/source；"shell 能力"列需 72 app 调研且部分不可验证 | `agent-coverage.md`；`docs/harnesses.md:4-30` | 中低 | 高（72 app 调研） | 违反 100x "无出处不猜"写法 | 不做 | — | — |
| **半可迁移** | K6 `.claude/` 式开发工具化（agents/skills/commands） | 100x `.agent/` 同型更轻；仅可选补视角 | 44 文件 10,093 行 vs `.agent/` 9 skills + 7 memory | 低 | 中 | 文档膨胀 | 仅记录，不排期 | — | — |
| **半可迁移** | K7 never-worse 守恒写进可检查不变量 | 100x 已用项目级约束实现等价 | `guard.rs:27-34` vs closing-line/final-message 检查 | 低（已具备） | — | — | 不需要动作 | — | — |
| **不建议迁移** | N1 hooks/init/权限/完整性/trust 整套 | 与 100x 72-app 便携设计正面冲突；38.5k 行 | `docs/harnesses.md:30`；§3 M7 | — | 极高 | 高 | 不迁 | — | BUSL 部分禁抄；整体仅作范本 |
| **不建议迁移** | N2 cmds 过滤器 + TOML filter DSL | 产品域不同（100x 不压缩输出） | §4 功能层 | — | — | — | 不迁 | — | — |
| **不建议迁移** | N3 discover/rewrite registry | 同上 | 同上 | — | — | — | 不迁（历史分析半边保留扩展参考） | — | — |
| **不建议迁移** | N4 engine（pipeline 引擎） | BUSL-1.1；100x 无规则引擎需求 | `engine/README.md:30` | — | — | — | 仅产品思路 | — | 禁抄 |
| **不建议迁移** | N5 proxy 守护进程 | BUSL-1.1；100x 无网关形态 | `proxy/README.md` | — | — | — | 仅产品思路 | — | 禁抄 |
| **不建议迁移** | N6 SQLite tracking / analytics | 100x 零依赖零遥测；jsonl/TSV 已够 | `package.json` 无依赖；`lib/spend.mjs` | — | — | — | 不迁 | — | — |
| **不建议迁移** | N7 telemetry | 100x 有意零遥测 | `docs/harnesses.md`/仓库无 telemetry | — | — | — | 不迁 | — | — |

> 保留为扩展参考（仅记录、不排期）：editions 双许可分层 + RTK Pro 控制层（商业化）；learn（从历史运行沉淀规则）；discover（漏用分析）；M1-M18 其余见 §Project Inventory。

## 6. 优先级优化路线图与从 P0 到全部完成的完整计划

### 6.0 全景（一张表看完从 Phase A 到"全部完成"）

| 序 | 批次 | 优先级 | 内容 | 依赖 | 风险 | 状态 |
|---|---|---|---|---|---|---|
| 0 | Phase A | 流程 | 分析/对标/差距/路线图（本文件 §1–§9） | — | — | **DONE** |
| 1 | B0 | 审批门 | 2026-12-30 AskUserQuestion 四问拍板：批准 B-P1-1；意图=借工程纪律；Actions 不恢复；Cursor/bakeoff 移除 | Phase A | — | **DONE** |
| 2 | B-P1-1 | P1 | 测试隔离自检静态守卫（`test/isolation-law.test.mjs`） | B0 | L1 | **DONE**（Critic R3 Approve；Evaluator PASS） |
| 3 | B-P1-2 | P1 | 移除 Cursor helper 栈 / bakeoff / eval（彻底摘除 + 引用方重写） | 用户选项 1 拍板 + 分支指令 | L3 | **DONE**（分支 `feat/remove-cursor-module`；§6.3b；等合并指令） |
| 4 | 收尾 | — | 最终验收（§6.6）+ 交付摘要写入本文件 + 对接文档 `分支对接合并/` | 所有被批准批次 DONE | — | **DONE**（2026-12-31；停在合并门） |
| — | B-P2-1 口径页 | P2 | **CANCELLED**（依赖 bakeoff 数字；用户裁定移除 Cursor/bakeoff） | — | — | CANCELLED |
| — | B-P3-1 | P3 | editions/learn/discover 等——仅记录，不排期 | — | — | 记录 |

**推进规则**：P0 未闭环不得跳过先做 P2（§6.1：P0 为空，以 B0 审批闭环）；每批按 §6.5 生命周期走；不混入无关重构；每批独立验证与回滚；每批完成即回填本文件（Validation Matrix / Review Findings / Next Gate）。

### 6.1 P0 —— 无（空批次，已由 B0 闭环）

- 判定：参考仓库视角的深读 + 主项目现状核查（§2/§4）未发现安全/稳定性/数据正确性/核心用户路径层面的 P0 缺陷。
- 闭环方式：B0 审批已完成（go/no-go 已过）。若后续批次发现 P0 问题：立即中断当前批次，转 P0 止血后再回原批次。

### 6.2 P1 —— B-P1-1 测试隔离自检（已批准，DONE）

- **做什么**：`test/isolation-law.test.mjs`（90 行）——静态法则守卫：`test/*.test.mjs` 里每个 `cli(...)` 调用必须带 env（`sandbox()` 的 `box.env` 或等价）；只读命令（`help`/`version`/`ref`/`--version`/`-v`）与含 `--help`/`-h` 的调用豁免；`spawn*()` 调用若出现 `BIN` 必须带 env；豁免表 `EXEMPT` 带理由（当前仅 `doctor.test.mjs: nonsense`，因未知命令在读写前即被拒绝）；扫描器把自身文件跳过；自带正反例自测。
- **为什么**：对标 rtk `src/core/test_isolation/mod.rs:291-340`（`tests_that_spawn_rtk_isolate_their_data` 自扫描）；100x 有 `sandbox()` 约定（65 个测试文件在用）但无强制机制。
- **涉及文件**：新增 `test/isolation-law.test.mjs`（90 行）。**不改** `lib/`、既有测试、docs、配置、CI。
- **前置依赖**：无（不依赖 Actions/网络）。只读盘点已做（2026-12-30）：702 个 `cli(` 调用 / 61 文件，19 行无 env 全为只读命令 + 1 个 `nonsense`；1 处直接 spawn `BIN`（`test/mutate.test.mjs:937`，已有 env）。
- **已完成验证（2026-12-30 本轮）**：
  - `node --test test/isolation-law.test.mjs` → 2 pass / 0 fail（最终 205 行版本）；
  - 负例探针：临时创建 `test/zz-negative-probe.test.mjs`（含未隔离 `cli(['verify', 'run'])`）→ 守卫 fail 并点名 `zz-negative-probe.test.mjs:3  cli(['verify', 'run'])`；删除探针 → 复绿；
  - `node_modules/.bin/eslint test/isolation-law.test.mjs` → exit 0；
  - 掩码失明量化：702 个 `cli(` 全部在代码态（masked 0；修复前 253/702 被掩）；`codeOnly` 长度与源码 1:1。
- **Critic 独立审查（3 轮，同一只读子 Agent）**：R1 Approve（2 MINOR：注释/字符串误报、env 子串误判）→ 修复（codeOnly 掩码 + 收紧 env）→ R2 **Request Changes**（BLOCKER：codeOnly 不认正则字面量，253/702 调用失明）→ 重写 codeOnly 为词法状态机（注释/引号/模板 `${}`/正则字面量）→ R3 **Approve**（NOTE：`a++ / 2`、语句位正则两个启发式边界，当前树 0 命中）。
- **Evaluator 判定（对照验收标准，2026-12-30）**：**PASS** —— AC1 守卫存在（205 行）；AC2 规则生效（负例探针红 + 豁免显式）；AC3 自测覆盖正反例（20+ 断言）；AC4 既有 98 测试零误报（702 `cli(` 全代码态）；AC5 只新增 test/ 1 文件（`git status`）。未跑：全量 `npm test`（L1 单文件范围，按项目验证纪律从小范围起步）。
- **回滚**：删除新增文件 / `git revert`。**风险等级**：L1。

**其他 P1 候选（落选，记录原因）**：check-test-presence 照搬 → 否决（无 PR、Actions 已裁定不恢复、26/111 按名口径）；文档示例即测试 → 已具备（readme-spec + validate；fix-receipt 是历史快照）；capability 矩阵 shell 列 → 否决（72 app 调研成本高、不可验证措辞违背仓库纪律）。

### 6.3 P1 —— B-P1-2 移除 Cursor SDK 相关模块（用户裁定：选项 1 彻底摘除；**DONE**，结果见 §6.3b）

- **做什么**（依据用户 2026-12-30 裁定）：把 Cursor 相关模块从项目移除、不再排期。
- **只读盘点（2026-12-30，DIRECT）**：
  - 纯 Cursor 文件：`lib/cursor-sdk.mjs`(187 行) / `lib/commands/helper.mjs`(179) / `lib/helper-lock.mjs`(119) / `lib/provenance.mjs`(102) / `lib/commands/review-verify.mjs`(61) / `lib/eval/*`(10 文件 ~1.4k 行) / `lib/commands/eval.mjs` / `skills/100x-bakeoff/SKILL.md`(51) / `evals/`(5 文件，含 `runners/cursor-sdk.mjs` 与 `runners/ollama.mjs`) / `scripts/eval-mutations.mjs`
  - 引用方（改到才干净，牵连重）：`lib/config.mjs`（`parseOnly`）、`lib/doctor.mjs`（helper-lock + provenance 的检查）、`lib/delegate.mjs`（MAX/window 检查）、`lib/receipt.mjs`（helper-lock）、`lib/review.mjs` / `lib/review-run.mjs`（`helperTarget`/`checkCommand`）、`lib/spend.mjs` 的消费方（closing-line / solo-check / status）、`skills/100x{,-setup,-judge,-solo,-overnight}` 与 `skills/100x/references/{apps,finish}.md`、`docs/`（cli/install/settings/using/judge-commands/plans-and-setup/pipeline/dsh ×zh/en）、`README*`、`plugins/100x/`（构建产物，需 `scripts/build-claude-plugin.mjs` 重建）、`site/`（content sync 重跑）、测试约 9 文件（helper / eval-×6 / provenance / …）、`test/fuzz/fuzz_helper_starts.js`（在 ledger `fuzz-targets-hold` 的 covers 里 → 需 amend/sync）、`verify/ledger.tsv` 1 行 covers 受影响
  - 影响面：CLI 命令 33 → 32（删 eval）/ → 30（再删 helper、review-verify）；skills 14 → 13（删 100x-bakeoff）；doctor 检查项减少；`100x-setup`/`100x-judge`/`100x` 技能文本重写。
- **边界选项（待用户拍板，AskUserQuestion）**：
  - 选项 1「彻底摘除」：删 helper 命令 + cursor-sdk + helper-lock + provenance + review-verify + eval 整套 + 100x-bakeoff 技能，重写 config/doctor/delegate/receipt/review 引用方。L2→L3；验证=受影响测试单文件 + eslint + `validate --prose` + `verify status` + plugins/site 重建；回滚=git revert。
  - 选项 2「只摘评估面」：删 eval 命令 + lib/eval + evals/ + 100x-bakeoff 技能 + 相关测试/文档；保留 helper/provenance。L2。
  - 选项 3「只停排期」：不动代码，仅在计划/文档标记移除。L0。
- **拍板（2026-12-30）**：用户选 **选项 1「彻底摘除」** → 在分支 `feat/remove-cursor-module` 实施，**DONE**（实绩见 §6.3b）。

### 6.3a B-P1-2 实施前输出（B2，2026-12-30；计划留存，实绩见 §6.3b）

**目标**：把 Cursor SDK 相关模块从项目彻底摘除并重写引用方，让 `node --test`、`validate --prose`、`verify status` 复绿。

**计划删除**（DIRECT 清点）：
- `lib/`：`cursor-sdk.mjs`(187)、`commands/helper.mjs`(179)、`helper-lock.mjs`(119)、`provenance.mjs`(102)、`commands/review-verify.mjs`(61)、`delegate.mjs`(63)、`receipt.mjs`(86)、`eval/`(10 文件 ~1.45k)、`commands/eval.mjs`
- `skills/100x-bakeoff/`；`evals/`（5 文件：PROTOCOL×2、briefs.json、triggers.json、runners/{cursor-sdk,ollama}.mjs）；`scripts/eval-mutations.mjs`
- 测试：`helper.test.mjs`、`eval-bakeoff.test.mjs`、`eval-bakeoff-grid.test.mjs`、`eval-bakeoff-guards.test.mjs`、`eval-plan.test.mjs`、`eval-routing.test.mjs`、`eval-screens.test.mjs`、`provenance.test.mjs`、`bakeoff-helpers.mjs`、`routing-runner.test.mjs`、`delegate.test.mjs`、`fuzz/fuzz_helper_starts.js`

**计划修改（引用方，每文件目的）**：
- `lib/commands/index.mjs` —— 去掉 helper / review-verify / eval 三个命令及 helpGroups 条目（CLI 33→30）。
- `lib/config.mjs` —— 去掉 `helper.only` / `helper.ceiling` 配置键（schema、parseOnly 校验、GLOBAL_ONLY、helper 段合并与 ceiling 警告）；旧配置含 helper 键的处置须在实现中写明。
- `lib/doctor.mjs` —— 去掉 helper-lock 13 个符号与 provenance 的引用及 judge window / lock / helper limits / judge ran 类检查（doctor 项数下降，测试同步）。
- `lib/review.mjs` / `lib/review-run.mjs` / `lib/night.mjs` / `lib/commands/config.mjs` —— `helperTarget(...)` → `targetFor(...)`；删 `checkCommand`、`cursorRoute`、`startInCursor`。
- `lib/commands/review-call.mjs` —— 删 `startInCursor` 拼接输出。
- `lib/closing-line.mjs` / `lib/solo-check.mjs` / `lib/status.mjs` / `lib/spend.mjs` —— helper 来源的助手计数/花费（`helperModelsSince` / `helperRunsSince` / `spendLine`）删掉或简化；`lib/spend.mjs` 只被这些与 helper 使用，可整删；`closing-helpers` 台账行属性要相应 amend/retire。
- `lib/pins.mjs` —— 删 `@cursor/sdk` 系 6 条 pin 与其后 `sdk` 组。
- `skills/`：`100x/SKILL.md`（:137 Cursor SDK 段等 8 处 + description 里的 `100x-bakeoff`）、`100x/references/apps.md`（Cursor helper 段 ~14 处）、`100x-setup`（9 处）、`100x-judge`（4 处）、`100x-solo`（4 处）、`100x-overnight`（3 处）。
- `docs/`（zh+en 成对）：`cli`（3 行命令表 + eval 提及）、`install`（helper setup 段）、`settings`（helper.only 等）、`using`、`judge-commands`、`plans-and-setup`、`pipeline`、`dsh`、`i18n/README.en.md`、`README*`（若提及）；`docs/design*.md` 为历史记录，原则不动（除非测试引用）。
- `package.json` —— `files` 去掉 `evals`；`plugins/100x/` 重建（`node scripts/build-claude-plugin.mjs`）；`site/` 重建（`cd site && npm run sync && npm run build` + verify-static）。
- `scripts/`：`audit-status.mjs` 等若提 bakeoff/eval 则清理（待查）。

**兼容性影响**：CLI 33→30；skills 14→13；doctor 项数下降；config 键面收缩；`.100x/helpers.jsonl` 旧文件忽略。**数据迁移**：无。

**台账处置（重大发现，2026-12-30）**：以本批改动集与 114 行 ledger 求交集 = **31 行**：
- 13 行 lifecycle（survives-wipe … uninstall-twice-changes-nothing）的 covers 含 `lib/doctor.mjs` → 需 **WSL** 重跑 `verify run <id>` + `verify sync`（Windows 直跑会 FAIL，lifecycle.mjs 自述 assumption）。
- 18 行本地可跑：watchdog×5 + brief-boundary / brief-markers / brief-forged-mark / finding-detail-own / triage-id-case（cover `lib/review.mjs`/`lib/night.mjs`）、closing×6（`lib/closing-line.mjs`/`lib/spend.mjs`）、config-shell-commands（`lib/config.mjs`）、waived-lib-status-mjs（`lib/status.mjs`）。
- `fuzz-targets-hold` 的 covers 含 `test/fuzz/fuzz_helper_starts.js` → 删种子后需 amend covers。
- 受影响行的 `verify/red/*.txt`：若缺陷编辑不再适用（代码改动/删除）→ 需 `verify mutate <id> --replace-red` 重生成；`verify status` 收尾必须 exit 0。

**执行顺序（Stage）**：
1. 删文件（lib/skills/evals/scripts/tests）+ `commands/index.mjs`；
2. 改 lib 引用方（config → doctor → review/review-run/night/commands → closing/solo-check/status/spend → pins）；
3. 改 skills 6 文件 + docs 双语 + package.json；
4. 重建 plugins/100x、site sync/build；
5. 修测试（92 个命中里按跑挂逐个修）＋ 台账 31 行（含 WSL 13 行）＋ red 重生成；
6. 收尾验证：`node --test` 全量（test:fast）→ eslint → `validate --prose` → `validate` → 9 项只读校验 → `verify status` exit 0 → Critic → Evaluator → 更新本文件。

**验证方式 / 回滚**：见上；回滚 `git checkout -- . && git clean -fd`（或逐文件 restore）。**风险等级 L3**。**需额外审批**：否（选项 1 已批）。

### 6.3b B-P1-2 结果（2026-12-31，分支 `feat/remove-cursor-module`）

- **分支与提交**：worktree `Desktop\100x\.worktrees\remove-cursor-module`（基线 `da77a36`，仓库外 worktree，主工作树未动）；commit 链：`e76b805`（状态指南到 B-P1-1）→ `e13f102`（B-P1-1 isolation-law）→ `f7da82b`（B-P1-2 主体）→ `1f48552`（lifecycle 台账刷新）→ `dbaea4f`（还原 site e2e 改写的 6 张 evidence 截图）→ `00cc7ba`（Critic 整改：14→13 文档/注释对齐 + plugins 重建 + 6 行台账）→ docs commit（本文件 + `分支对接合并/`）。**未合并 main、未 push**。
- **实际改动**：`git diff --shortstat da77a36..dbaea4f` = **132 files, +1242 −8133**（41 D / 89 M / 2 A）；另有 `分支对接合并/README.md` + 对接文档 + 本文件更新。删除 41 文件（比 §6.3a 盘点多出：eval 测试 ×6、插件内 bakeoff SKILL、`verify/red/closing-helpers.txt`、fuzz 种子、spend/receipt/delegate 等）；`test/*.test.mjs` 89 个（原 98 + isolation-law）；doctor 实测 25 项（原 27）。
- **行为结论**：CLI 33→30（合并 main 后 **29**，main 已删 `upstream`）；skills 14→13；settings 删 `helper.only`/`helper.ceiling`/`budget.tokens`（旧配置 `helper` 段 → `config validate` 输出 `warn helper unknown setting, ignored`，不生效不崩溃；`config set helper.*` 被拒）；`review-call` 不再有 `startInCursor` 行、接受 `contextWindow=1m`；closing line 无 helper 计数（普通运行恒 `no helpers`，只记 judge）；`status` 无 spend 行；`solo-check` 不读 `helpers.jsonl`；pins 仅 Playwright；dsh 无 `X100_CURSOR_LOGS`。
- **台账（实测 40 行 stale，超过 §6.3a 预估 31 行——test/ 文件也在多行 covers 里）**：26 行本地 `verify run`+`sync`；13 行 lifecycle 在 WSL Ubuntu（Node v22.23.2，分支 clone）`run`+`sync`（首个属性跑完整搜索 1482 states，其余 12 项命中 `verify/.cache` 缓存；13/13 pass）；`closing-helpers` retire（`verify/red/closing-helpers.txt` 同删）；`fuzz-targets-hold` amend covers；`closing-shape/solo/words` amend property；`verify/closing-line.check.mjs` 重写为 helper-free（网格 73080→66360 例，5 组全过）；最后文案改动后二次 8 行（trust-×5、audit-×3）`run`+`sync`。终态 `node bin/100x.mjs verify status` → **exit 0：109 holds / 4 waived / 0 stale / 0 broken**。
- **验证（实跑）**：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → tests 1124 / pass 1073 / fail 0 / skip 51 / exit 0；`npx eslint .` exit 0；`validate` 与 `validate --prose` ok；定向 `apps` 7/7、`dsh-plugin+trust+security-doc+trust-audit-status` 48/48；静态门 6 项 exit 0（plugin current / vendor-companions / harnesses-docs / readme-message / trust-badges / validate-spec）+ `trust.mjs` skill-lint pass（audit-status 需联网 unverified、scorecard 未装 skipped）；site：build 43 pages、verify-static ok（42 routes / 1970 links / 0 anchor miss）、verify-e2e 40/40。
- **文档**：`分支对接合并/README.md`（命名规则 + 10 章规范）+ `分支对接合并/feat-remove-cursor-module对接合并文档.md`（10 章 + 附录；含 `merge-tree` 对 main=`0aaa773` 的 **11 个冲突文件**预演与逐文件整合指引、合并步骤、回滚、上线注意、已知限制）。
- **故意保留**：`lib/apps.mjs` 的 `cursor` 安装目标行；`100x` 永不读 `CURSOR_API_KEY` 的承诺 + trust.test 扫描；SECURITY 历史审计标题；历史日志/归档/审计快照 fixtures 中的 `100x-bakeoff` 字样（详见对接文档 §10）。
- **未做 / 限制**：分支不 bump 版本号（合并时 main 已发 0.2.3，**不含本分支**；合并后发版须 bump 0.2.4，见对接文档 §9）、不发布、不部署、不 push（等用户合并指令）；非 fast 全量 `npm test` 未跑；`trust.mjs` 两项环境限制；CRLF/编码等基线约定未动。
- **回滚**：不合并即回滚；`git revert -m 1 <merge commit>`（对接文档 §8）。

### 6.4 P2 / P3

- **B-P2-1 口径页：CANCELLED**（原依赖 v0.3.0 bakeoff 数字；用户裁定移除 Cursor/bakeoff，不再排期）。
- **P3 记录**（不占交付时间）：editions 双许可分层 + Pro 控制层（商业化参考）；learn / discover（产品向）；`.agent/skills` 增补视角（不推荐）。

### 6.5 每批固定生命周期（已批准批次一律照此走）

```
影响分析（只读）→ 实施前输出（写本文件）→ Builder 实施 → 定向验证 → Critic 独立审查 → 修复 → 回归复验 → Evaluator 判定 → 更新本文件（Validation Matrix / Review Findings / Next Gate）→ 下一批或停止
```

### 6.6 "全部完成"的判定与最终交付

**全部完成的判定**（同时满足，缺一不算）：
1. 所有被批准的批次（当前为 B-P1-1；B-P1-2 待边界拍板后计入）状态 = DONE；
2. 每批的验收标准都有实际证据（命令 + 输出）写入本文件 Validation Matrix；
3. 无未关闭的 BLOCKER / MAJOR（Review Findings）；
4. Critic 已独立审查并复验关键修复；
5. Evaluator 对照原始目标确认；
6. 本文件已更新，Next Gate 写「无待批批次」；
7. 剩余 MINOR / NOTE / 未验证限制已披露。

**全量完成后的最终交付摘要**（写入本文件末尾，模板）：
- 完成了什么（逐批 + 证据指针）
- 未完成什么（取消项及原因，如 B-P2-1 / 未选的 B-P1-2 选项）
- 验证证据（逐条命令 + 结果）
- 剩余风险与未验证限制
- 回滚点（逐批）
- 后续建议（P3 记录项）

## 7. 全栈实施方案（实绩，2026-12-31 回填）

- **前端 / 文档站**：`site/` 源码未改；docs/README 改动经 `sync-content` 重建并验证（build 43 pages、verify-static ok 42 routes/1970 links、verify-e2e 40/40）；未部署。
- **后端 / CLI**：B-P1-1 新增 `test/isolation-law.test.mjs`（205 行）；B-P1-2 改 `lib/` 14 文件 + `dsh/` 2 文件 + `scripts/audit-status.mjs`，删 41 文件（明细：对接文档 §3）。
- **数据层**：`verify/ledger.tsv` 114→113 行（`closing-helpers` 退休），受影响行全部 run+sync 回 holds；`verify/history.tsv` 追加记录；`evidence/` 无净改动（e2e 截图已还原 `dbaea4f`）。
- **接口层**：CLI 33→30（合并 main 后 29）；`review-call` 输出不再有 `startInCursor`；`status` 不再有 `spend`；`closing line` 文案按无 helper 语义（对接文档 §4）。
- **配置管理**：删 `helper.only` / `helper.ceiling` / `budget.tokens`；旧配置 `helper` 段仅告警忽略。
- **日志与监控**：零 telemetry 不变；dsh 无 `X100_CURSOR_LOGS`。
- **测试策略**：fast 全量 `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → 1124 / 1073 pass / 0 fail / 51 skip；定向 + site e2e 40/40（§Validation Matrix）。
- **部署与运维**：不新增 CI 依赖（Actions 被禁，门禁本地跑）；不发布、不部署、不 push。
- **产品与用户体验**：用户可见变化 = CLI 命令少 3 个、技能少 1 个、配置键少 3 个、评审/收尾输出更短（对接文档 §4）。
- **实施顺序（已完成）**：B0 → B-P1-1 → B-P1-2（分支）→ 收尾；下一门 = 用户合并指令（对接文档 §6/§7）。

## 8. 实施授权状态

- **已拍板（2026-12-30）**：B0 四问 + B-P1-2 边界选项 1「彻底摘除」；用户随后指令开新分支实施（其他会话工作稍后合并），**「最后等我合并指令哈」**。
- **已执行范围**：分支 `feat/remove-cursor-module` 上 B-P1-1 + B-P1-2 + 台账刷新 + 截图还原 + 状态指南/对接文档；分支内已 commit。**未 push、未合并 main、未发布、未部署**。
- **待批准范围**：无待批批次；唯一待办 = 用户明确「合并」指令后按对接文档 §6 合并。
- 验证方式：见 §Validation Matrix / §6.3b（全部实跑）。
- 需单独审批的事项：合并与推送（等用户指令）；版本 bump / 发版另属维护者流程。

## 9. 需要用户补充的信息

> 2026-12-30 B0 拍板后，原 4 问均已获答复；第 5 条也已拍板并已执行（2026-12-31）。**当前无开放问题**。

1. ~~对标意图确认~~ → **已确认**：借工程纪律（不把 token 压缩/hook 改写当作 100x 要补的功能差距）。
2. ~~B-P1-1 是否批准~~ → **已批准**（Phase B 已执行，见 Validation Matrix）。
3. ~~Actions 是否计划恢复~~ → **不恢复**，门禁本地跑。
4. ~~bakeoff 是否解锁~~ → **已作废**：用户裁定移除 Cursor/bakeoff 模块、不再排期（B-P1-2）。
5. ~~B-P1-2 的移除边界~~ → **已拍板：选项 1「彻底摘除」**（2026-12-30）；已在分支 `feat/remove-cursor-module` 实施并验收（§6.3b）。

## 下一步怎么做

> 2026-12-31 状态：**B-P1-1 DONE；B-P1-2 DONE**（分支 `feat/remove-cursor-module`，全部验收通过，见 §6.3b）；**停在合并门，等用户合并指令**。

1. **当前状态**：分支工作完成；未合并、未 push。用户一声「合并」→ 按 `分支对接合并/feat-remove-cursor-module对接合并文档.md` §6 在 main 合并。
2. **合并入口**：对接文档 §6（合并步骤）+ §7（`merge-tree` 对 main=`0aaa773` 的 11 个冲突文件与逐文件整合指引；合并时按 §6 第 1 步重跑）。**合并后 CLI = 29 命令**（main 的 `abf17ad` 已删 `upstream`，与本分支删的 3 个叠加）。**版本注意**：main 已发 0.2.3（不含本分支）；合并后发版须 bump 0.2.4 并更新 install 页校验和（对接文档 §9）。
3. **合并后必须复跑**：fast 全量测试、eslint、validate + prose、`verify status`（exit 0）、6 项静态门、site build + verify-static；重跑 E2E 后记得还原 `evidence/screenshots`。
4. **回滚**：不合并即回滚；合并后 `git revert -m 1 <merge commit>`（对接文档 §8）。
5. **需用户拍板**：只剩合并（及是否 push / 发版 bump 0.3.0，属发布流程，不在本分支）。
6. **可选后续（记录，不占时间）**：发版；站点部署；给 `verify gaps` 的 NO RULE 文件另立规则（基线既有）。
7. **若暂不合并**：分支保持原样即可（工作树可删，分支保留在工作树上直到 `git worktree remove`）。






