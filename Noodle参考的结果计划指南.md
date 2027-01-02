# Noodle 参考的结果计划指南

> 《单仓库参考对标、差距审计与渐进改造工作流（最终优化版 v2）》Phase A 唯一状态源 + Phase B 实施记录。
> 主项目：`100x-engineer-skill` v0.2.3（MIT，Node ≥22；Phase A 时 `main` @ `aac4738`，分支基线 `main` @ `5a4fc9f`）— `C:\Users\<name>\Desktop\100x\100x-engineer-skill`
> 参考仓库：`https://github.com/poteto/noodle` @ `main` `82d2921c52370f23f29086de81ccfb600939c037`（2026-03-19 00:41:03 -0700，「feat(skills): Add make-interfaces-feel-better skill」，`v0.1.5`，MIT，© 2026 Lauren Tan）
> 临时克隆目录：`C:\Users\<name>\AppData\Local\Temp\ref-repo-audit-noodle-20270102-014758`（**完整克隆**，`git rev-parse --is-shallow-repository` = `false`；克隆时间 2027-01-02 01:47:58 +0800；1412 个提交全史在盘）
> 阶段：Phase A DONE → B0 已裁决（2027-01-02）→ **Phase B DONE：分支 `feat/noodle-skill-trigger-eval`（worktree `.worktrees/feat-noodle-skill-trigger-eval`）→ 已合并（2027-01-02，merge `58a89bc`，父 `262f0a4` + `35586bf`；gh-pages 不重建；worktree 与分支已清理）** · 本文件不含密码、令牌、密钥、Cookie 或个人信息 · main 工作树源码零改动，Phase B 改动全部在分支上

---

# Workflow Status

## Task Contract

- 原始目标：以参考仓库 `https://github.com/poteto/noodle` 对标主项目 `100x-engineer-skill`，完成 Phase A（主项目自动识别、参考仓库全量扫描与模块评分、亮点提炼、差距审计、Red Team、P0→P2 路线图与端到端计划）；只分析不编码，得到用户明确批准前不进入 Phase B。
- 主项目路径：`C:\Users\<name>\Desktop\100x\100x-engineer-skill`
  - 判断依据：当前工作目录 = `git rev-parse --show-toplevel` = 该路径；`package.json` `name=100x-engineer-skill` `version=0.2.3` `bin.100x=bin/100x.mjs` `engines.node>=22` `license=MIT`；分支 `main` @ `aac4738`（`merge: 合入 feat/pack-smoke`）。
- 参考仓库 URL：`https://github.com/poteto/noodle`
- 参考仓库分支/Commit：`main` @ `82d2921c52370f23f29086de81ccfb600939c037`
- 临时克隆目录：`C:\Users\<name>\AppData\Local\Temp\ref-repo-audit-noodle-20270102-014758`
- 克隆方式：完整克隆（无 `--depth`；SHALLOW=false），HEAD 快照 + 1412 提交全史；无浅克隆限制。
- 当前阶段：`A8 DONE` → `B0 已裁决（2027-01-02）` → **Phase B DONE**（分支 `feat/noodle-skill-trigger-eval`）→ **已合并**（2027-01-02，merge `58a89bc`）。
- B0 裁决（2027-01-02，AskUserQuestion 三问）：① B-P1-1（S-1 技能触发评测场景族）**批准全量**；② S-2（记忆整理指南）+ S-3（fixture 对照备忘）**都做**；③ 触发评测**允许真跑完整迭代闭环**（eval→改→再测，花模型额度）。
- 当前授权：Phase B —— 在分支 `feat/noodle-skill-trigger-eval`（worktree `.worktrees/feat-noodle-skill-trigger-eval`，基线 `main` @ `5a4fc9f`）上实施已批准的 B-P1-1 / B-P2-1 / B-P2-2、本地验收、提交到该分支并写对接合并文档；不 push、不合并回 main（等用户明确指令）；不触碰其他会话的未提交文件。
- 成功标准：S-1/S-2/S-3 落地并有实际运行证据（selftest + test + 真跑迭代）；分支提交干净（只含本分支改动）；`分支对接合并/feat-noodle-skill-trigger-eval对接合并文档.md` 10 章齐全（含 merge-tree 预演）。
- 停止条件：已合并闭环（merge `58a89bc`，父 `262f0a4` + `35586bf`；verify 0 stale；test:fast 1328/1273/0；gh-pages 不重建；worktree 与分支已清理）；无阻塞项。

## State File Naming

- 本次领域关键词：`Noodle`（参考仓库名，唯一可辨识的仓库级关键词；既有 35 份指南已占用 Agent技能/Agent工具链/Agent技能-20261230/智能体技能/技能编排/工作流引擎/极简编码/深度研究/设计品味/安全审计/Codex安全/AI科研技能/AgencyAgents/GBrain/Graphify/Karpathy/nanoMuse/HexStrike/pstack/3Skills2027/BloodBrowser/Bloodwright/Brainmaxxing/CFComputer/Compound/CowAgent/DemoLab/dot-agents/Kitesurf/Ladybird/Monty/NocoBase/OpenSpec/ReactBits/Shrooms 等）。
- 本任务状态文件路径：`<主项目>/Noodle参考的结果计划指南.md`
- 已发现的其他分析指南（35 份，只读避让，未覆盖/未追加/未重命名/未删除/未合并）：
  `3Skills2027参考的结果计划指南.md`、`安全审计参考的结果计划指南.md`、`工作流引擎参考的结果计划指南.md`、`极简编码参考的结果计划指南.md`、`技能编排参考的结果计划指南.md`、`设计品味参考的结果计划指南.md`、`深度研究参考的结果计划指南.md`、`智能体技能参考的结果计划指南.md`、`AgencyAgents参考的结果计划指南.md`、`Agent工具链参考的结果计划指南.md`、`Agent技能-20261230参考的结果计划指南.md`、`Agent技能参考的结果计划指南.md`、`AI科研技能参考的结果计划指南.md`、`BloodBrowser参考的结果计划指南.md`、`Bloodwright参考的结果计划指南.md`、`Brainmaxxing参考的结果计划指南.md`、`CFComputer参考的结果计划指南.md`、`Codex安全参考的结果计划指南.md`、`Compound参考的结果计划指南.md`、`CowAgent参考的结果计划指南.md`、`DemoLab参考的结果计划指南.md`、`dot-agents参考的结果计划指南.md`、`GBrain参考的结果计划指南.md`、`Graphify参考的结果计划指南.md`、`HexStrike参考的结果计划指南.md`、`Karpathy参考的结果计划指南.md`、`Kitesurf参考的结果计划指南.md`、`Ladybird参考的结果计划指南.md`、`Monty参考的结果计划指南.md`、`nanoMuse参考的结果计划指南.md`、`NocoBase参考的结果计划指南.md`、`OpenSpec参考的结果计划指南.md`、`pstack参考的结果计划指南.md`、`ReactBits参考的结果计划指南.md`、`Shrooms参考的结果计划指南.md`。
- 命名冲突：无（`Noodle…` 此前不存在；参考仓库此前未被对标）。
- 未创建通用 `参考的结果计划指南.md`。

## Task Graph

| ID | Agent/Owner | Goal | Dependencies | Deliverable | Validation | Status |
|---|---|---|---|---|---|---|
| A0 | 协调者 | 初始化：主项目确认、已有指南避让、文件名 | - | 命名与避让清单 | `ls` + `git status` | DONE |
| A1 | 协调者 | 仓库规则与工作区检查（AGENTS.md、`.agent/rules.md`、`.agent/memory/`、diff 避让） | A0 | 规则摘要 | 读文件 | DONE |
| A2 | 协调者 | 主项目自动识别（技能/lib/测试/评测/CI/站点/台账） | A1 | §2 现状 | 目录计数与读文件 | DONE |
| A3 | 协调者 | 参考仓库克隆与全量发现（1367 文件全量盘点；docs+概念 / loop+dispatcher+skill 源码 / .agents/skills 29 技能 / skill-creator + 测试基建 + brain 四条线深读） | A0 | §1 识别结果 | `git ls-files`=1367、分类计数一致 | DONE |
| A4 | 协调者 | 参考模块评分（15 个模块 × 六维） | A3 | Module Inventory 表 | 表 | DONE |
| A5 | 协调者 | 主项目现状评估 | A2 | §2 | 证据 | DONE |
| A6 | 协调者 | 亮点提炼与差距分析 | A4+A5 | §3+§4 | 证据 | DONE |
| A7 | 协调者 | Red Team（对 S-1 触发评测与「无 P0」结论反证） | A6 | §5 末尾 Red Team 段 | 逐项找等价/否定 | DONE |
| A8 | 协调者 | 九部分报告与附录落盘 | A7 | 本文件 | 段标记复扫 | DONE |
| B0 | 用户 | 审批门：批准 B-P1-1 / 指认其他批次 / 放弃实施 | A8 | 用户裁决 | AskUserQuestion 三问全答 | DONE（全批 + 真跑） |
| B-P1-1 | 协调者 | S-1：`evals/skill` 触发评测场景族（triggers.mjs + `--triggers` + 引文审计 + fakes + README + test）+ 真跑迭代闭环 | B0 | 见 §Phase B | `--selftest`、`node --test test/skill-eval.test.mjs`、真跑 r1/r2 | DONE |
| B-P2-1 | 协调者 | S-2：`.agent/skills/memory-audit.md`（meditate 式记忆整理指南） | B0 | `.agent/skills/memory-audit.md` | `validate --prose` | DONE |
| B-P2-2 | 协调者 | S-3：fixture 金样目录协议对照备忘（结论：不实施） | B0 | 本文件 §Phase B S-3 | 书面结论 | DONE |
| B-HANDOFF | 协调者 | 对接合并文档（10 章 + merge-tree 预演） | B-P1-1/B-P2-* | `分支对接合并/feat-noodle-skill-trigger-eval对接合并文档.md` | 按 §5 验收 | DONE |
| MERGE | 用户 | 合并指令 → merge 回 main | Phase B | - | - | DONE（2027-01-02，merge `58a89bc`） |

## End-to-End Plan

| 阶段/批次 | 优先级 | 目标 | 依赖 | 涉及模块 | 验收标准 | 回滚方式 | 状态 |
|---|---|---|---|---|---|---|---|
| Phase A | - | 分析、对标、差距、路线图 | - | 全仓库只读 | 九部分+附录全文落盘 | 只新增 1 个文件 | DONE |
| B0 | 审批 | 用户裁决实施范围 | Phase A | - | 用户明确答复 | - | DONE（三问全答，全批 + 真跑） |
| B-P1-1 | P1 | evals/skill 增加「技能触发分类」评测场景族（S-1） | B0 | `evals/skill/`（triggers.mjs、run.mjs `--triggers`、README、test/skill-eval.test.mjs） | 离线 `--selftest` 绿；`npm test` 不回归；真跑出准确率并有迭代记录 | `git revert` 分支提交 | DONE（见 Phase B 记录） |
| B-P2-1 | P2 | `.agent/skills/` 增「记忆整理（meditate 式）」指南（S-2） | B0 | `.agent/skills/memory-audit.md` | `node bin/100x.mjs validate --prose` 绿 | 删文件/`git revert` | DONE |
| B-P2-2 | P2 | fixture 金样目录模式评估（S-3） | B0 | 无代码（本文件备忘） | 书面结论 | - | DONE（不实施） |
| 最终验收 | - | 结论与文件核对 | B-P1-1/B-P2-* | - | 见 §Phase B 验收矩阵 | 逐批 revert | DONE（合并待用户指令） |

## Project Inventory

- 主项目识别摘要：`100x-engineer-skill` v0.2.3 —— 给编程智能体用的「流程型」技能包（14 个技能目录：`100x` 路由器 + 13 个模式：adhd/audit/continue/cook/grind/judge/mockup/overnight/report/setup/solo/status/wrapup），Node ≥22 CLI（`bin/100x.mjs`，`lib/` 75 个 mjs + `lib/commands/` 33 个命令模块），101 个测试文件（`node --test`），`verify/ledger.tsv` 118 行属性台账，MIT，Astro 双语静态站（`site/` 36 文件），Claude 插件目录（`plugins/100x/` 74 文件），DSH 插件（`dsh/` 4 文件），stdio MCP 服务器（`lib/mcp.mjs`），两套评测：`evals/agentic/`（结果基准，5 任务、隐藏检查、good/bad 参考、`--selftest`）与 `evals/skill/`（行为级技能评测骨架，**2026-12-31 前后新建**：cell 场景 + 确定性检查 + 盲评包 + rubric 回填，目前仅 `lonely-word` 1 个场景），`contributing.yaml` 贡献契约（机器可读），`.agent/` 8 个 memory 文件 + `rules.md` + 10 个本地 checklist 技能，`docs/` 75 个 md（含 18+ `.en.md` 双语对）。工作树有并发会话未提交改动（`M docs/settings*.md`、`M skills/100x/references/rules.md` 等 5 个文件 + 35 份未跟踪指南），本轮全部只读避让。
- 参考仓库类型与结构摘要：**单仓库 Go 应用 + pnpm workspace（ui / e2e/ui / docs）**。定位「Skill-based agent orchestration. Built in Go.」——技能驱动的常驻 agent 编排框架：调度 agent 读 `.noodle/mise.json` 写 orders → 循环在独立 git worktree 里 spawn Claude/Codex 会话 → 串行合并。全仓 1367 文件：Go 323 文件 62,432 行（125 测试 + 198 非测试）、md 678（其中 `brain/` Obsidian 记忆库 470）、ts/tsx 70 文件 8,312 行（`ui/` React + TanStack Router + Vite + Vitest）、`docs/` VitePress 32、`.agents/skills` 29 个技能（29 个 SKILL.md）、`skills/skill-creator/` 18 文件、63 个 fixture case（`expected.md`）、129 个 loop testdata 文件。git：1412 提交，活跃期 2026-02-21 → 2026-03-19（约 26 天，高强度），5 个 tag（v0.1.1–v0.1.5），VERSION=v0.1.5；克隆时（2027-01-02）距最后提交约 9.5 个月无新提交（只陈述事实，不断言弃更）。MIT（© 2026 Lauren Tan）。
- 参考仓库模块清单（见 Module Inventory 表）：`brain/` 470（archive 351 / plans 64 / codebase 34 / principles 16 / 顶层 5）、`loop/` 207（129 testdata + 45 go + 其余）、`internal/` 156（22 个包：reducer/state/ingest/snapshot/orderx/schemadoc/…）、`.agents/` 114（29 技能 + 3 hooks + references）、`ui/` 76、`dispatcher/` 38、`parse/` 33、`docs/` 32、`event/` 28、`monitor/` 25、`skills/` 18（skill-creator）、`worktree/` 14、`examples/` 14、`adapter/`+`adapters/` 13、`stamp/` 9、`server/` 9、`scripts/` 9、`prototype/` 9、`e2e/` 7、`skill/` 6、`.github/` 6、`runtime/` 5、`mise/` 4、`defaults/` 4、`config/` 4、`.claude/` 4、`startup/` 3、`generate/` 3、根 44 文件（`main.go`、`cmd_*.go`、`root.go`、`embed.go` 等）。
- 排除目录及原因：`.git/`（版本库元数据，只取统计）；`go.sum`/`pnpm-lock.yaml`（锁定文件，仅确认存在）；`brain/archive/`（351 个历史归档，抽样确认已归档）；`loop/testdata` 129 文件（fixture 协议证据，抽样 read）；无 node_modules/dist/target 等未入库生成物。
- 高价值参考模块：**1 个** —— `skills/skill-creator/`（技能触发率评测 + 描述优化闭环 + 方差基准，均分 3.83，见 §5 S-1）。
- 局部参考模块：`.agents/skills/`（技能设计模式库，3.67）、`brain/`（原则库 + 自学习三技能形态，3.33）、测试基建（fixturedir 金样目录协议 + hash 防漂移，3.00）、`docs/`（concepts/cookbook/thinking 写法，2.67）、`config/`+`mise/`+`schemadoc`+`generate/`（schema 事实源 + 快照 CI 防漂移，2.67）、`parse/`+`stamp/`（2.67）、发布工程（2.33）、hooks 接线（2.33）、`dispatcher/`（对照，2.33）。
- 不建议参考模块：`loop/` 调度内核、`event/`+`internal/*` 事件溯源、`server/`+`ui/` dashboard、`adapters/` backlog 桥（均为「常驻多会话编排产品」面，与 100x「会话内单智能体流程技能包」物种不同）。
- 看似无关但保留为扩展参考的模块及理由：① `worktree/`（worktree create/exec/merge/cleanup/list/prune，patch 等价性 prune 用 `git cherry`，lock + merge_conflict 迭代）——若 100x 未来把「并发会话/多分支协作」做进支持面，这是现成参考；② `server/`+`ui/` 的 dashboard 信息架构（实时 feed、StageRail、reviews 批准流、topology、onboarding 路由）——若 100x 未来做「overnight 值守面板/证据看板」可参考；③ `parse/`+`stamp/`（Claude/Codex NDJSON 事件规范化与容错清单：rate_limit、error-object、nonjson-line 等 case）——若 100x 评审管道要接流式会话输出可参考；④ `brain/archive` + `brain/plans` 的编号 plan 目录 + archive 归档形态——记忆库长期维护策略。

## Module Inventory and Score

评分 0–5 六维等权取均分（业务相似度/架构参考价值/工程成熟度/可迁移性/产品扩展价值/阶段匹配度）。证据列指克隆内路径；置信度统一 DIRECT 除非另注。

| 模块 | 路径 | 类型 | 技术栈 | 功能定位 | 相似度 | 架构价值 | 成熟度 | 可迁移 | 扩展价值 | 阶段匹配 | 均分 | 分类 | 证据 | 置信度 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| skill-creator（触发评测+描述优化） | `skills/skill-creator/`（18 文件） | 评测工具链 | Python + anthropic SDK | 技能创建、触发率评测（should_trigger）、描述自动迭代（train/test 分割）、方差基准、eval-viewer、打包校验 | 4 | 4 | 4 | 4 | 4 | 3 | **3.83** | **高价值参考**（S-1） | `scripts/run_eval.py`；`scripts/run_loop.py:25-47`（split_eval_set 分层 holdout）；`scripts/improve_description.py`；`scripts/aggregate_benchmark.py`；`eval-viewer/generate_review.py` | DIRECT |
| `.agents/skills/` 技能设计模式库 | `.agents/skills/`（29 技能） | 技能包 | Markdown+YAML | 编排技能写法：schedule 一次一计划、execute 分阶段、quality 5 步门禁、adversarial-review lens 分档、meditate 审计早退、reflect 路由、plan 原则引用 | 4 | 4 | 4 | 3 | 4 | 3 | **3.67** | 局部参考（设计模式对照） | `schedule/SKILL.md`（「One Plan at a Time」）；`execute/SKILL.md`；`quality/SKILL.md`；`adversarial-review/SKILL.md`（Skeptic/Architect/Minimalist，按 diff 大小 1/2/3 人）；`plan/SKILL.md`（Step 0 triage）；`meditate/SKILL.md`（early-exit gate）；`reflect/SKILL.md`（structural enforcement check） | DIRECT |
| brain 原则库/记忆形态 | `brain/`（470 文件） | 知识库 | Markdown + [[wikilink]] | 16 条命名原则（Principle/Why/Pattern 三段）、架构文档、codebase 笔记、plans、archive；skill 强制加载并逐条核对 | 3 | 4 | 4 | 3 | 4 | 2 | **3.33** | 局部参考 | `brain/principles.md`；`brain/principles/*.md`（16 个）；`brain/architecture.md`（14KB）；`brain/vision.md`；`brain/codebase/*.md`（34 个 gotcha 笔记） | DIRECT |
| 测试基建（fixture 金样目录） | `internal/testutil/fixturedir/` 12 + 63 cases + `scripts/fixturehash` + `scripts/lint-arch.sh` + `e2e/` | 测试 | Go + Playwright | `testdata/<case>/state-01/input.* → expected.md` 多状态金样；record/check 双模式；fixturehash 钉死防漂移；架构 lint；e2e 双通道（Go build-tag + UI Playwright） | 3 | 4 | 4 | 2 | 3 | 2 | **3.00** | 局部参考（S-3 观察） | `internal/testutil/fixturedir/{assertions,record,sync}.go`；`package.json` scripts `fixtures:loop*`/`fixtures:hash*`；`e2e/smoke_test.go`（build tag e2e）；`e2e/ui/smoke.spec.ts` | DIRECT |
| docs（概念文档体系） | `docs/`（32 文件，VitePress） | 文档 | VitePress | concepts 7（skills/scheduling/brain/events/adapters/runtimes/modes）+ cookbook 5 + reference 5 + `thinking-in-noodle.md`/introduction | 3 | 3 | 3 | 3 | 2 | 2 | **2.67** | 局部参考 | `docs/concepts/scheduling.md`（6 步循环）；`docs/thinking-in-noodle.md`（观念型长文）；`docs/cookbook/self-learning.md` | DIRECT |
| schema 事实源链路 | `config/`+`mise/`+`internal/schemadoc`+`generate/` | 契约 | Go | `noodle schema mise|orders` 输出字段级 schema（reflect+FieldDoc+Constraints）；gen-skill 快照 + CI diff 检查防漂移；TOML 配置 | 2 | 4 | 4 | 2 | 2 | 2 | **2.67** | 局部参考 | `internal/schemadoc/specs.go`；`generate/skill_noodle.go`（"CI can verify the checked-in snapshot matches this source of truth"）；`.github/workflows/test.yml`（Check skill snapshot）；`mise/types.go` | DIRECT |
| parse + stamp（流协议解析） | `parse/` 33 + `stamp/` 9 | 协议解析 | Go | Claude/Codex NDJSON 事件解析规范化（错误对象、rate_limit、非 JSON 行、tool 输出）；打戳 + 规范化 sidecar 事件 | 2 | 4 | 4 | 2 | 3 | 1 | **2.67** | 局部参考（扩展） | `parse/claude.go`、`parse/codex_events.go`、`parse/testdata/*`（11 case）；`stamp/processor.go` | DIRECT |
| loop 调度内核 | `loop/`（207 文件） | 运行内核 | Go | 调度循环、cook 生命周期（spawn/steer/completion/merge/failure）、reconcile（pid/branch）、orders 生命周期、merge_cycle、schedule 订单 | 1 | 5 | 4 | 1 | 3 | 1 | **2.50** | 不建议迁移（架构范本） | `loop/loop.go`；`loop/schedule.go:17-19`（schedule 订单 ID 常量）；`loop/cook_*.go`；`loop/reconcile.go`；`loop/testdata`（129） | DIRECT |
| dispatcher + runtime | `dispatcher/` 38 + `runtime/` 5 | 运行内核 | Go | 会话启动（process/sprites）、preamble、skill bundle、Claude/Codex 控制器、平台进程组（unix/windows） | 2 | 4 | 4 | 1 | 2 | 1 | **2.33** | 不建议迁移 | `dispatcher/preamble.go`；`dispatcher/process_dispatcher.go`；`dispatcher/sprites_dispatcher.go`；`dispatcher/skill_bundle.go` | DIRECT |
| worktree + monitor | `worktree/` 14 + `monitor/` 25 | 隔离/监控 | Go | worktree create/exec/merge/cleanup/list/prune（patch 等价性）、lock、enforcement；pid/heartbeat observer、claims、tickets | 1 | 4 | 4 | 1 | 3 | 1 | **2.33** | 扩展参考 | `worktree/commands_cleanup.go`（git cherry）；`worktree/enforcement.go`；`monitor/monitor.go`；`monitor/pid_observer*.go` | DIRECT |
| 发布工程 | CHANGELOG + `.github/workflows` 3 + `.goreleaser.yml` + `.githooks/commit-msg` + `scripts/release.mjs` | 发布 | YAML/Node | conventional-changelog 自动生成 6 版 changelog；goreleaser 多平台二进制；brew tap；CI（test/vet/lint-arch/skill 快照） | 2 | 3 | 4 | 2 | 1 | 2 | **2.33** | 局部参考（对照） | `CHANGELOG.md`（6 个 `## ` 版本段）；`.github/workflows/test.yml`；`.goreleaser.yml`；`scripts/release.mjs` | DIRECT |
| hooks 与宿主接线 | `.agents/hooks/` 3 + `.claude/` 4 + `.codex/config.toml` | 集成 | sh/JSON/TOML | SessionStart 注入 brain index；PostToolUse 自动重建 index（无 LLM）；block-sleep 拦截；codex 沙箱 + GOCACHE 重定向 | 2 | 3 | 3 | 2 | 2 | 2 | **2.33** | 局部参考 | `.agents/hooks/{inject-brain,auto-index-brain,block-sleep}.sh`；`.claude/settings.json`；`.codex/config.toml` | DIRECT |
| 事件溯源内核 | `event/` 28 + `internal/{ingest,reducer,state,statever,projection,snapshot,statusfile}` | 状态机 | Go | append-only NDJSON 事件 → reducer（reduceHandlers map）→ state.State + Effects → snapshot → WS 推送；statever 版本化 | 1 | 5 | 4 | 0 | 2 | 0 | **2.00** | 不建议参考（架构范本） | `event/types.go`（EventType 常量 18+）；`internal/reducer/reducer.go:19-33`；`internal/state/state.go`；`internal/statever/statever.go` | DIRECT |
| 本地 Web dashboard | `server/` 9 + `ui/` 76 | Web | Go + React 19/TanStack Router/Vite/Vitest | 本地 3000 端口 dashboard：实时 feed、orders、StageRail、reviews 批准/拒绝流、topology、onboarding、actor 详情；WS hub + session broker；tygo Go→TS 类型生成 | 0 | 3 | 4 | 0 | 2 | 0 | **1.50** | 扩展参考（IA） | `ui/src/routes/`（7 路由）；`ui/src/components/`（37 组件）；`server/ws_hub.go`；`tygo.yaml` | DIRECT |
| backlog 适配器 | `adapter/` + `adapters/` 13 + `defaults/adapters` 4 | 集成 | Go+sh | sync/done NDJSON 协议（id/title 必需，其余透传）；坏行跳过 + warning 进 mise/UI/scheduler | 1 | 2 | 3 | 1 | 1 | 0 | **1.33** | 不建议参考 | `adapter/sync.go`；`docs/concepts/adapters.md`（校验规则）；`defaults/adapters/*` | DIRECT |

权重说明：按 v2 默认等权。最高分 3.83（skill-creator）是唯一「高价值参考」；3.0–3.7 区间为局部参考（思想可借鉴，不整搬）。参考仓库约 55% 体量（loop/dispatcher/event/internal 内核、server+ui、adapters、monitor）属于「100x 没有且物种上不需要的常驻编排运行时」面。

## Evidence Ledger

| # | Claim | Evidence | Type | Confidence |
|---|---|---|---|---|
| E1 | 参考仓库 MIT，© 2026 Lauren Tan，版本 v0.1.5 | `LICENSE:1-3`；`VERSION`=v0.1.5；`go.mod` module `github.com/poteto/noodle` | DIRECT | 高 |
| E2 | 定位「Skill-based agent orchestration. Built in Go.」 | `README.md:3`；`CLAUDE.md:3`（"kitchen brigade model"）；`docs/introduction.md` | DIRECT | 高 |
| E3 | 核心循环 6 步（Brief→Schedule→Validate→Dispatch→Execute→Merge），mise 快照驱动 | `docs/concepts/scheduling.md`（"The Noodle Loop" 节）；`mise/types.go`（Mise struct 8 段） | DIRECT | 高 |
| E4 | 技能 frontmatter 仅 4 字段（name/description/model/schedule）；`schedule != ""` 即 task type | `skill/frontmatter.go`（Frontmatter struct + `IsTaskType()`） | DIRECT | 高 |
| E5 | 技能解析按 paths 顺序 first-match-wins，可覆盖内置技能 | `skill/resolver.go`；`docs/concepts/skills.md`「Resolution Order」 | DIRECT | 高 |
| E6 | 调度 agent 写 `orders-next.json`，loop 原子 promote 为 `orders.json` | `.agents/skills/schedule/SKILL.md`（"The loop atomically promotes orders-next.json into orders.json — never write orders.json directly"）；`loop/schedule.go` | DIRECT | 高 |
| E7 | schedule 硬规则「One Plan at a Time」，不做多计划并行扩散 | `.agents/skills/schedule/SKILL.md`「One Plan at a Time」节 | DIRECT | 高 |
| E8 | 三种模式 auto/supervised/manual = 同一循环的「信任拨盘」，门控点在 Schedule/Dispatch/Merge | `docs/concepts/modes.md`（"Trust as a Dial"） | DIRECT | 高 |
| E9 | 并行 agent 各在独立 git worktree；merge 串行化；冲突标 failed 可重试 | `docs/concepts/scheduling.md`「Agent Concurrency」；`worktree/` 命令族 | DIRECT | 高 |
| E10 | worktree prune 用 patch 等价（git cherry）而非提交祖先判定 | `brain/principles/make-operations-idempotent.md`（"Content-based cleanup" 条）；`worktree/commands_cleanup.go` | DIRECT | 高 |
| E11 | 事件溯源：EventType→reducer→state.State+Effects；append-only NDJSON；session 事件含 stage_message/stage_yield/ticket_* | `internal/reducer/reducer.go:19-33`；`event/types.go` | DIRECT | 高 |
| E12 | schema 是事实源：`noodle schema mise|orders` 供 agent 消费；gen-skill 快照由 CI diff 防漂移 | `internal/schemadoc/specs.go`；`generate/skill_noodle.go`；`.github/workflows/test.yml`「Check skill snapshot」step | DIRECT | 高 |
| E13 | 63 个 fixture 目录 case（state-NN 输入 → expected.md golden），record/check 双模式 + fixturehash 防漂移 | `loop/testdata`、`parse/testdata`、`event/testdata` 等 `expected.md` 计数 63；`package.json` scripts `fixtures:loop:record`/`fixtures:hash` | DIRECT | 高 |
| E14 | 测试规模：125 Go 测试文件 / 198 非测试；Go 62,432 行；e2e 双通道（`//go:build e2e` + Playwright `e2e/ui/smoke.spec.ts`） | `git ls-files "*.go"` 计数；`e2e/smoke_test.go:1`；`e2e/ui/playwright.config.ts` | DIRECT | 高 |
| E15 | skill-creator 触发评测：should_trigger 分类、run_loop 分层 holdout（seed=42）、improve_description 迭代、aggregate_benchmark 方差 | `skills/skill-creator/scripts/run_loop.py:25-47`（split_eval_set）；`run_eval.py`；`improve_description.py`；`aggregate_benchmark.py` | DIRECT | 高 |
| E16 | 16 条命名 principles（Principle/Why/Pattern 三段式），被 plan/quality/adversarial-review 强制「read + follow every wikilink」 | `brain/principles.md`（4 组 16 链接）；`brain/principles/*.md`；`quality/SKILL.md`「Step 0 — Load Principles」；`plan/SKILL.md` Step 1 | DIRECT | 高 |
| E17 | reflect 的「structural enforcement check」：能变 lint/script/metadata 就不写 brain | `.agents/skills/reflect/SKILL.md`「Structural enforcement check」；`brain/principles/encode-lessons-in-structure.md` | DIRECT | 高 |
| E18 | meditate 双 subagent（Auditor→Reviewer）+ early-exit gate（<3 actionable items 跳 Reviewer） | `.agents/skills/meditate/SKILL.md`（"Early-exit gate"） | DIRECT | 高 |
| E19 | ruminate 挖掘 Claude/Codex 历史会话（`~/.claude/projects/…` + `~/.codex/sessions`），extract-conversations.py 批量 | `.agents/skills/ruminate/SKILL.md` + `scripts/extract-conversations.py` | DIRECT | 高 |
| E20 | adversarial-review 强制对侧模型 CLI（codex↔claude），按改动规模 1/2/3 reviewer（Skeptic/Architect/Minimalist），只产 verdict 不改代码 | `.agents/skills/adversarial-review/SKILL.md`（"Hard constraint" + "Assess change size" 表） | DIRECT | 高 |
| E21 | brain hooks：SessionStart 注入 index、PostToolUse 自动重建 index（无 LLM 描述）、block-sleep 拒 bare sleep | `.agents/hooks/inject-brain.sh`；`.agents/hooks/auto-index-brain.sh`；`.agents/hooks/block-sleep.sh`；`.claude/settings.json` 接线 | DIRECT | 高 |
| E22 | 发布工程：conventional-changelog 6 版 changelog、goreleaser、brew tap、VERSION 文件 + version 命令 | `CHANGELOG.md`（6 个 `## ` 段，最新 0.1.5 2026-03-03）；`.goreleaser.yml`；`docs/getting-started.md`（brew tap） | DIRECT | 高 |
| E23 | git 史：1412 提交，2026-02-21（最早）→ 2026-03-19（最后），单月高密度开发 | `git log --oneline | wc -l`=1412；`git log --format=%ad --date=short` 首尾 | DIRECT | 高 |
| E24 | UI 技术栈：React + TanStack Router 7 路由 + WS + tygo 生成类型 + Vitest；37 个组件含 VirtualizedFeed/StageRail/ReviewList/SchedulerFeed | `ui/src/routes/`；`ui/src/components/`；`tygo.yaml`；`ui/src/client/generated-types.ts` | DIRECT | 高 |
| E25 | 主项目 evals/skill 为刚建的行为评测骨架：1 个场景（lonely-word）、确定性检查 + 盲评包 + rubric 回填、单轮单宿主、不调评分模型 | `evals/skill/README.md`（「现有场景」「限制」节）；`evals/skill/run.mjs` | DIRECT | 高 |
| E26 | 主项目 evals/agentic：5 任务结果基准（coupon-fix / coupon-missing / safe-path / audit-traversal / audit-safe），隐藏检查 + good/bad 参考 + `--selftest` | `evals/agentic/README.md` | DIRECT | 高 |
| E27 | 主项目 judge 已成熟：review-call 跨模型（claude/codex/gemini/agy 命令式评审）、review.rounds 轮次、lens 分轮、selfReview 检测、100x-grind 无限轮 | `skills/100x-judge/SKILL.md`；`docs/judge-commands.md`；`lib/commands/review-call.mjs`（LENSES/selfReviewLine） | DIRECT | 高 |
| E28 | 主项目已有「最便宜持久形式」规则（能变测试/lint 先结构化，其次规范，最后 memory） | `.agent/rules.md` §1 第 6 条 | DIRECT | 高 |
| E29 | 主项目 .agent/memory 8 文件（index/audit-history/verified-scope/known-issues/decisions/change-index/optimization-log/tested-scope） | `ls .agent/memory/` | DIRECT | 高 |
| E30 | 主项目规模：1135 跟踪文件；14 skill 目录；101 测试；lib 75 mjs + 33 命令；docs 75 md；evals 39 文件；verify/ledger.tsv 118 行；contributing.yaml 存在 | `git ls-files` 计数；`ls` | DIRECT | 高 |
| E31 | 参考仓库克隆为完整克隆（非浅） | `git rev-parse --is-shallow-repository`=false | DIRECT | 高 |

## Decisions and Assumptions

- 已确认事实：参考仓库是 Go 常驻编排器（loop + dispatcher + worktree + UI），与主项目「会话内流程技能包」不是同物种；可对照面集中在**技能评测方法学**（skill-creator）、**技能设计模式**（.agents/skills）、**知识/原则库形态**（brain）、**测试基建**（fixture 目录协议）。
- 已确认事实：主项目已有成熟 judge（跨模型、轮次、lens）与两套评测（agentic 结果基准 + skill 行为骨架），故「跨模型评审」「评测存在性」均不算差距；真差距是 evals/skill 的**触发维度缺失**（无 should_trigger 口径的场景，无触发率/混淆指标）。
- 当前假设：100x 的技能 description 是触发面（AI 依 description 决定 load 哪个技能），与 noodle skill-creator 的 should_trigger 口径同构 → S-1 有真实命中面。（置信度：合理推断，可先做最小静态实验验证）
- 架构决策：不迁移任何 Go 运行时组件（loop/dispatcher/server/ui/事件溯源）；只提炼三件可迁移物：S-1 触发评测、S-2 记忆整理指南（可选）、S-3 fixture 模式评估（观察）。
- 被否决的方案及原因：① 把 adversarial-review 的 lens 分档搬进 100x —— 100x judge 已有 lens 分轮与轮次模型（E27），重复建设；② 把 noodle「scheduler 是技能」概念移植为 100x 常驻循环 —— 超出 100x 当前物种边界（会话内技能包），属产品向改型，非渐进改造；③ 引入 fixturedir 协议重写 100x 测试 —— 100x 已有 verify 台账 + node:test + 两套评测的等价证据体系，重写成本大于收益。

## Risks and Blockers

| 风险/阻塞 | 等级 | 触发条件 | 影响范围 | 缓解方式 | 是否需用户确认 |
|---|---|---|---|---|---|
| S-1 触发评测的真跑烧模型额度 | 中 | 真跑 `--runner claude` 臂 | 费用 | 与 evals/skill 现状一致：selftest 离线进 CI；真跑需批准（默认不跑）；场景集先写小（20-30 条） | 是（B0 时说明） |
| 触发场景集质量不足（争议样本） | 中 | 场景文本与技能 description 边界模糊导致「正确答案」本身有争议 | 评测信度 | 每条场景固定「期望技能 + 理由」；模糊样本单列不计分；先做一次静态重叠词检查 | 否 |
| 「Noodle 已停更 9.5 个月」影响参考价值判断 | 低 | 无 | 无 | 只影响「跟随上游」类建议；本报告只取方法学（不跟随代码），无影响 | 否 |
| 并发会话改动干扰 | 低 | 工作树 5 个 `M` 文件 + 35 个未跟踪指南由其他会话维护 | 无 | 本轮零源码改动，只新增本文件 | 否 |
| 主项目数字随后续提交漂移 | 低 | 101 测试 → 变动 | 报告基准 | 报告标注采集时点（@aac4738，2027-01-02） | 否 |

无 P0 阻塞。参考仓库 URL 可用、完整克隆成功，无 BLOCKED 节点。

## Implementation Batches

- **B-P1-1（S-1，建议优先批准）**
  - 目标：给 `evals/skill/` 增加「触发分类」评测场景族——should_trigger / should_not_trigger 场景 + 触发准确率与混淆对指标 + 离线 selftest。
  - 优先级：P1。涉及文件：`evals/skill/` 下新增（scenarios 触发器类、run.mjs 扩展或子命令、README 更新），可能 `test/` 新增一个离线测试。不触碰 `skills/`、`lib/`、`bin/`。
  - 依赖：B0 批准。风险等级：**L2**（评测语义 + 测试基建；纯新增为主，不改运行时代码）。
  - 回滚方式：`git revert` 该批提交（纯新增文件删掉即回滚）。
- **B-P2-1（S-2，可选）**
  - 目标：`.agent/skills/` 新增「记忆整理（meditate 式）」检查单——auditor→reviewer 视角、early-exit、structural-first（与 `.agent/rules.md` §1.6 同向）。
  - 优先级：P2。涉及文件：`.agent/skills/` 新 md（+ 可选 `.agent/rules.md` 一行指针）。风险等级：**L1**。
  - 回滚方式：删文件。
- **B-P2-2（S-3，观察，倾向不做）**
  - 目标：输出一份「fixture 金样目录协议 vs 100x verify 台账」对照备忘，判断是否值得为某命令（如 `validate --prose` 或 `evals` 的隐藏检查）引入目录式金样。优先级：P2。风险等级：L1（无代码）。
- **不做（N 项）**：N-1 loop 调度器 / N-2 dispatcher+runtime / N-3 server+ui / N-4 事件溯源 / N-5 parse+stamp / N-6 adapters / N-7 monitor+tickets / N-8 hooks 迁移 / N-9 发布工程 / N-10 worktree 命令族（扩展参考，若未来 100x 涉及并发会话再说）。

## Validation Matrix

| Requirement | Validation Method | Actual Command/Action | Result | Evidence |
|---|---|---|---|---|
| 参考仓库完整克隆 | `git rev-parse --is-shallow-repository` | 同左 | false（完整） | E31 |
| 参考仓库全量盘点 | `git ls-files` + 分类计数 | `git ls-files | wc -l` = 1367 | 一致 | §1 |
| 既有指南避让 | `Get-ChildItem *参考的结果计划指南.md` | 35 份，无 Noodle | 无冲突 | State File Naming |
| 主项目事实基准 | `git log -3`、`git ls-files` 计数 | HEAD `aac4738`，1135 文件 | 已记录 | E30 |
| B-P1-1 实施后 | `node evals/skill/run.mjs --selftest` | `--selftest` → selftest ok（含 6 条 trigger 检查：34 场景校验 / 20+14 双类 / 0 碰撞 / 引文 20/20 / trigger-good 全对 / trigger-bad 全抓） | 通过 | Phase B §S-1 / §5 |
| B-P1-1 实施后 | `node --test test/skill-eval.test.mjs` | 4 tests / 4 pass | 通过 | Phase B §5 |
| B-P1-1 实施后 | `npm run test:fast` | 1241 tests / 1188 pass / 0 fail / 53 skipped（262.6s，exit 0） | 通过 | Phase B §5 |
| B-P1-1 实施后 | 真跑 `--triggers --runner claude` | r1 0.9118（17 hit / 14 correct-hold / 3 miss）→ 迭代 → r2 1.0（20 hit / 14 correct-hold / 0 miss） | 通过 | `evidence/skill-trigger-eval-r1.json`、`-r2.json` |
| B-P1-1 实施后 | `npx eslint . --ignore-pattern '.worktrees/**'` | exit 0 | 通过 | Phase B §5 |
| B-P2-1 实施后 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` | 通过 | Phase B §5 |

## Review Findings

- Phase A 为只读分析阶段，无 Builder 实施，未启独立 Critic。自查结论：九部分均带证据与置信度；Red Team 对 S-1 与「无 P0」结论做了反证（见 §5 末尾）。剩余风险见上表。

## Next Gate

- 下一步动作：**已合并闭环**（2027-01-02，merge `58a89bc`，父 `262f0a4` + `35586bf`；verify 0 stale；test:fast 1328/1273/0；gh-pages 不重建；worktree 与分支已清理）。
- 需要批准的准确范围：`evals/skill/` 目录内新增场景与指标 + README 更新（可能 +1 个离线 `test/` 文件）；不触碰 `skills/`、`lib/`、`bin/`、`site/`、`docs/settings*` 等在改文件。
- 若阻塞：缺少「B0 批准」。未批准前可继续做的只读/零成本动作：用 14 个技能 description 写静态重叠词分析（不落盘）；继续其他参考仓库对标。

---

# Phase A 报告（九部分）

## 1. 项目识别结果

### 1.1 主项目识别结论与依据

- 主项目 = `100x-engineer-skill` v0.2.3（当前工作目录 = git 根 = `C:\Users\<name>\Desktop\100x\100x-engineer-skill`; `package.json`: `name=100x-engineer-skill` `version=0.2.3` `bin.100x=bin/100x.mjs` `engines.node>=22` `license=MIT`）。分支 `main` @ `aac4738`（`merge: 合入 feat/pack-smoke`）。置信度：DIRECT。
- 形态：给编程智能体用的「流程型」技能包 —— 14 个技能目录（`100x` 路由器 + 13 模式），Node ≥22 CLI（`lib/` 75 mjs + `lib/commands/` 33 命令），101 个 node:test 测试，两套评测（`evals/agentic` 结果基准 + `evals/skill` 行为骨架），`verify/ledger.tsv` 118 行属性台账，Astro 静态站（site/ 36 文件），Claude 插件（plugins/100x/ 74 文件）、DSH 插件、stdio MCP。

### 1.2 参考仓库基本信息

- URL：`https://github.com/poteto/noodle`
- 分支/Commit：`main` @ `82d2921c52370f23f29086de81ccfb600939c037`；commit 时间 2026-03-19 00:41:03 -0700；主题「feat(skills): Add make-interfaces-feel-better skill」。
- 临时克隆目录：`C:\Users\<name>\AppData\Local\Temp\ref-repo-audit-noodle-20270102-014758`
- 克隆：**完整克隆**（非浅克隆，SHALLOW=false），克隆时间 2027-01-02 01:47:58 +0800；1412 提交全史在盘，无浅克隆限制。
- 许可证：MIT（© 2026 Lauren Tan）。第三方依赖：Go 模块（cobra、charmbracelet/log、fsnotify、gorilla/websocket、superfly/sprites-go、yaml.v3、BurntSushi/toml）+ pnpm workspace（ui/docs/e2e，含 VitePress、React、TanStack、Vite、Vitest、Playwright 等）。复用限制：MIT 兼容，但本报告仍只取设计思想不搬代码。

### 1.3 参考仓库类型与顶层结构

- **类型**：单仓库 Go 应用（CLI + 本地 Web server）+ pnpm workspace（`ui` / `e2e/ui` / `docs`）+ 技能包（`.agents/skills` 29 个 + `skills/skill-creator`）+ Obsidian 风格知识库（`brain/` 470 文件）+ examples。
- **规模**：1367 文件；Go 323 文件 62,432 行（125 测试/198 非测试）；md 678；ts/tsx 70 文件 8,312 行；63 个 fixture case；1412 commits、v0.1.1–v0.1.5 五个 tag；活跃期 2026-02-21 → 2026-03-19（26 天）。
- **顶层**：`loop/`（调度内核 207）| `brain/`（记忆库 470）| `internal/`（22 个内部包：reducer/state/ingest/snapshot/orderx/schemadoc/taskreg/rtcap/statever/…）| `.agents/`（29 技能 + 3 hooks + references 114）| `ui/` 76 | `dispatcher/` 38 | `parse/` 33 | `docs/` 32（VitePress）| `event/` 28 | `monitor/` 25 | `skills/skill-creator/` 18 | `worktree/` 14 | `examples/` 14 | `adapter/`+`adapters/` 13 | `stamp/` 9 | `server/` 9 | `scripts/` 9 | `prototype/` 9 | `e2e/` 7 | `skill/` 6 | `.github/` 6 | `runtime/` 5 | `mise/` 4 | `defaults/` 4 | `config/` 4 | `.claude/` 4 | `startup/` 3 | `generate/` 3 | 根 44 文件（`main.go`、`cmd_*.go`、`root.go`、`embed.go`、`.noodle.toml`、`package.json`、`tygo.yaml` 等）。
- **核心概念**（docs/concepts/*）：技能 `schedule:` 字段（自然语言「何时触发」）→ 调度 agent 读 mise 快照写 orders → loop 校验提升 → 在独立 git worktree 里 spawn cook 会话（Claude/Codex）→ 串行 merge；三种模式（auto/supervised/manual）是「信任拨盘」；事件（NDJSON）喂给调度 agent 作判断上下文；brain + reflect/meditate/ruminate 构成自学习闭环。

### 1.4 参考仓库模块/包/示例清单

- 已列于 Module Inventory 表（15 行）。示例：`examples/minimal`（最小 loop：schedule+execute 两技能）、`examples/multi-skill`（+deploy/test）。

### 1.5 被排除的目录及原因

- `.git/`（版本库，仅取统计：1412 commits、5 tags）
- `go.sum` / `pnpm-lock.yaml`（锁定文件）
- `brain/archive/`（351 个归档文件，抽样确认）+ `loop/testdata/`（129，fixture 协议证据，抽样）
- `docs/public`（字体/图标资源）、`ui/public`（favicon）

### 1.6 候选模块评分与最终选中

- 最终选中：**`skills/skill-creator/`（唯一高价值，均分 3.83）**；局部参考四项：`.agents/skills/`（3.67）、`brain/`（3.33）、测试基建（3.00）、`docs/`+schema 链路+parse（2.67）。其余为「不建议迁移（架构范本）」或「扩展参考」。
- 选择原因：skill-creator 的触发评测/描述优化/方差基准恰好补上主项目 `evals/skill` 骨架当前唯一的维度缺口（行为有、触发无），且 100x 技能 description 即触发面（同类问题），可迁移性最高。
- 看似不相关但保留为扩展参考：`worktree/`（并发会话隔离与本仓「并发会话共用工作树」的现实痛点同源）、`server/`+`ui/` dashboard IA、`parse/`+`stamp/` 的 Claude/Codex 事件容错清单、`brain/archive`+`plans` 的归档形态。
- 许可证与复用限制：MIT，兼容；仍只取思想。
- 置信度：模块级判断全部 DIRECT（读源码/文档直接证实）。

### 1.7 本任务状态文件路径及避让

- `Noodle参考的结果计划指南.md`（本文件）。同目录 35 份既有指南只读避让（清单见 State File Naming），无命名冲突。

## 2. 主项目现状总结

**当前架构特点**（静态确认 + 已验证）：
- 「路由器 + 模式」式技能架构：`skills/100x/SKILL.md` 是路由器（按 brief 选模式），13 个 `100x-*` 模式各自独立执行；每个技能是「流程 + 证据要求」的 prose 包；
- CLI 是执行底座：`bin/100x.mjs` + `lib/` 75 模块 + `lib/commands/` 33 命令（run/finish/verify/proof/review-call/review-run/validate/report/triage/status/watchdog/clock/log/…），把「证据落盘」做成命令原语（`.100x/` 状态文件 + verify/ledger.tsv + evidence/）；
- 评测双轨：`evals/agentic`（结果基准，5 任务隐藏检查 + good/bad 参考 + 离线 selftest）与 `evals/skill`（行为骨架：cell=场景×臂，确定性检查 + 盲评包 + rubric 回填；目前 1 个场景 `lonely-word`；单轮单宿主；不调评分模型）；
- 评审：`100x-judge` 跨模型轮次评审（`review-call` 支持 claude/codex/gemini/agy 命令式评审 + 轮次 lens + selfReview 检测 + grind 无限轮）；
- 形式化验证：`skills/100x/assets/property-checker.mjs`（六类性质 + BOUNDED 报告 + shortest-path 失败路径）；
- 记忆：`.agent/memory/` 8 文件（一屏 index + audit-history/verified-scope/known-issues/decisions/change-index/optimization-log/tested-scope）+ `.agent/rules.md`（五节工作规则）+ `.agent/skills/` 10 个本地 checklist（code-review-checklist、verification-matrix、release-checklist 等）；
- 贡献契约：`contributing.yaml`（机器可读的 work kinds + must + rules，v2 口径派）；
- 站点与分发：Astro 双语静态站（site/ 36）、Claude plugin（plugins/100x/ 74）、dsh 插件、MCP stdio server。

**当前优点**：证据纪律（verify 台账 + evidence/ + 反假闭环规则）、评测分层（结果/行为）、评审跨模型、多条工作规则彼此引用闭环（rules §1「先记忆后动手」→ memory → 台账）、文案与代码校验（validate --prose）。

**当前主要问题 / 技术债**（静态确认）：
- `evals/skill` 是刚建的骨架：1 个场景不能下结论（README 自述「一个场景不能下结论」）；没有「触发面」评测（技能是否被正确选中/误选）；
- 测试文件 101 个、verify 台账 118 行——数量健康，但（与本题相关）技能 description 与触发词之间的关系没有可执行检查（全靠 prose）；
- `.agent/memory` 是台账集合，没有「定期整理/蒸馏」的组织动作（对比 noodle 的 meditate）；已有「最便宜持久形式」规则但无配套 checklist。

**风险点**：无 P0 级风险。未验证怀疑（低置信）：14 个技能 description 之间可能存在触发重叠（如 `100x` vs `100x-cook` 的 "Use when the owner gives one simple idea…"），需 S-1 的静态实验确认（不在本阶段下结论）。

**产品与 UX 现状**：面向 Claude Code/Codex 等宿主的开发者；无 GUI（站点是文档）；UX 通过技能 prose 与 CLI 报错承载。noodle 的 dashboard IA 属未来可能方向，不构成当前差距。

## 3. 参考仓库亮点提炼

按模块：

**skill-creator（高价值）**
- should_trigger 二值口径的场景集 → 跑 claude 分类 → 触发准确率；
- `run_loop.py` 的分层 train/test 分割（按 should_trigger 分层抽样，seed=42）防止对场景集过拟合，holdout 评估；
- `improve_description.py`：根据失败样本自动改写技能 description 再测，循环至全过或达迭代上限，返回历史最佳；
- `aggregate_benchmark.py`：多轮运行做方差分析（技能性能波动而不是单次点值）；
- `eval-viewer`：生成 HTML 人工复核；`package_skill.py`/`quick_validate.py`：打包与结构校验。

**.agents/skills 设计模式**
- `schedule`：**One Plan at a Time**（选最高优先计划并全部排完；被阻塞就空转而不是切计划）——编排意图收束纪律；
- `execute`：Scope → Decompose → Implement（**Worktree First 不可协商**，「绝不 cd 进 worktree」）→ Verify → Commit，每个拆解 = 一个可编译单元 + 一个 conventional commit；
- `quality`：5 步评估管线（范围 → 代码质量 → **逐原则合规** → 测试证据 → 运行时验证），**高严重度发现即刻早退**，输出 stage_message 事件；
- `adversarial-review`：**强制对侧模型 CLI**（Claude↔Codex；「不许用 subagent 替代」），按改动规模 1/2/3 个评审者（Skeptic/Architect/Minimalist lens），只产 verdict 不改代码；
- `plan`：Step 0 复杂度分流（1-2 文件不写 plan）；**强制读 principles 并按名引用**；自检步骤核对引用存在；
- `meditate`：Auditor→Reviewer 双 subagent + **early-exit gate**（<3 个 actionable 项跳过 Reviewer）；质量三高条（high-signal/high-frequency/high-impact）；
- `reflect`：学习路由表（**structural enforcement check**：能变 lint/script/metadata 就结构化，不进 brain）；
- `ruminate`：从 `~/.claude/projects` 与 `~/.codex/sessions` 挖历史会话，补充 reflect/meditate 覆盖不到的知识。

**brain**
- 16 条命名原则，全部三段式（Principle / Why / Pattern），Principle 一句话可背；分类只四组（Core/Architecture/Verification/Delegation/Meta）；
- `[[wikilink]]` 索引 vs 内容分离（index 只放链接不放正文）；一主题一文件；
- hooks 三件：SessionStart 注入 index（先看见有什么知识）、PostToolUse 自动重建 index（无 LLM）、block-sleep 拦无意义 sleep。

**测试基建**
- fixture 目录协议：`<case>/state-01/input.*` → `expected.md`（人读 golden）；多状态（state-01→state-02）建模状态机演进；
- `record` 模式重录 + `check` 模式断言双轨（`NOODLE_LOOP_FIXTURE_MODE`）；`fixturehash` 把全量 fixture 的 hash 钉死，防未审漂移；
- `lint-arch.sh` 架构 lint；e2e 双通道（Go build tag 集成 + Playwright UI）。

**其他（对照）**
- 事件溯源（ingest→reducer→state+effects→snapshot）与 `statever` 版本化——架构范本；
- schema 事实源：`noodle schema mise|orders` 给 agent 读；`generate` 快照 + CI diff 防漂移；
- modes 三档即「信任拨盘」（同一循环、只变更谁批准哪一步）；
- 发布工程：自动 changelog（6 版）、goreleaser、`VERSION` 文件 + version 命令。

**共性工程优点**：文档极简但概念完整（thinking-in-noodle 是「如何思考」型文档）；原则可寻址（每条有名字、被引用、被核对）；对「agent 会被文档骗」有防护（schema 输出为事实源）。

**不应照搬的内容**：`.agents/skills` 的 prose 原文（100x 已有自己的文风与更严格的语气规范）；Go 运行时全部；`git commit` 伴有个人色彩的工作流细节。

**许可证注意**：MIT 兼容；skill-creator 上游为 Anthropic skills（MIT），noodle 扩展了脚本；即便 MIT 也只借方法与指标口径，不复制代码文本。

## 4. 差距分析

- **功能层（针对主项目）**：无功能缺失告警。`evals/skill` 已有行为评测，缺「触发/选择」维度（noodle skill-creator 有完整闭环）；`.agent/memory` 有台账，缺「定期整理/蒸馏」动作（noodle meditate）；两处均可选补齐。
- **架构层**：无差距（物种不同：100x 是会话内技能包，无运行时架构诉求）。
- **工程层**：100x 的规则/台账/校验（validate --prose、contributing.yaml）与 noodle 的 schema 事实源（CI 快照 diff）各有所长；100x 缺「文档快照由生成器 + CI diff 防漂移」的等价机制（当前 validate 是否覆盖待确认）。属可借鉴但非缺口。
- **性能层**：无相关差距（100x 无服务端）。
- **安全层**：无差距。noodle 的 `.codex/config.toml` 沙箱 profile（read-only 默认 + edit profile 显式启 danger-full-access）与 100x judge 的最小权限规则是同一思想的两种表述。
- **运维层**：无差距（100x 无部署面；noodle 的发布工程仅作对照）。
- **测试与真实用户体验差距**：evals/skill 仅 1 场景 + 无触发评测（**唯一实质差距**）；noodle 的 fixture 目录协议/方差基准是可选补充。
- **产品定位/易用性/可解释性/扩展**：无差距结论。noodle 的 dashboard/onboarding/信任拨盘是「常驻编排器」的产品面，100x 当前物种不适用。

## 5. 可迁移 / 半可迁移 / 不建议迁移

| 项 | 分类 | 原因 | 证据 | 预期收益 | 实施成本 | 风险 | 主项目适配方式 | 最小实验 | 许可证/复用 |
|---|---|---|---|---|---|---|---|---|---|
| S-1 技能触发评测场景族 | **可迁移（推荐 P1）** | evals/skill 骨架缺触发维度；noodle skill-creator 给出完整口径（should_trigger / 分层 holdout / 描述迭代 / 方差） | E15、E25 | 技能 description 的触发正确率可量化；改写 prose 有回归护栏 | 中（写 20-30 条场景 + 指标 + 离线 selftest；不改运行时） | 场景本身的主观性；真跑花模型额度 | 新增 `evals/skill` 的触发器类场景与指标；真跑沿用 claude runner；离线自检进 CI | 先做静态重叠词分析（不落盘） | MIT 方法学参考，Node 重写，不复制 py 代码 |
| S-2 记忆整理（meditate 式）指南 | 可迁移（可选 P2） | 100x .agent/memory 无整理循环；noodle meditate 的 auditor→reviewer→early-exit 结构清晰 | E18、E29、E28 | 记忆库防膨胀、防 stale | 低（纯 md） | 与 rules §1.6 重复的边界 | `.agent/skills/` 增一份 checklist | 无 | 仅参考设计 |
| S-3 fixture 金样目录模式 | 半可迁移（观察） | 100x 已有等价证据体系（verify 台账 + 两套评测）；场地不明 | E13、E26 | 若将来某命令需多状态 golden 可用 | 低-中 | 重复建设 | 先评估不实现（B-P2-2） | 无 | 仅参考设计 |
| 技能设计模式（one plan at a time / 早退门禁 / 按规模分档等） | 半可迁移（设计参考） | 100x judge 已有 lens 分轮与轮次模型（E27），技能文风已成熟 | E7、E20、E27 | 微调 prose 措辞可对照 | 极低 | 空话化 | 对照 checklist，按需引用 | 无 | 仅参考设计 |
| N-1 loop 调度内核 | 不建议迁移 | 100x 无常驻运行时诉求；物种不同 | E3、E6 | — | — | 引入异构复杂度 | 架构范本 | — | — |
| N-2 dispatcher/runtime | 不建议 | 同上；100x 不 spawn 多会话 | E4–E9 | — | — | 同上 | — | — | — |
| N-3 server + ui | 不建议 | 100x 无 dashboard；静态站足够 | E24 | — | — | — | IA 仅扩展参考 | — | — |
| N-4 事件溯源 | 不建议 | 复杂度远超需求 | E11 | — | — | — | 架构范本 | — | — |
| N-5 parse+stamp | 不建议（扩展） | 100x 无流式会话解析管线 | E14 | — | — | — | 扩展参考 | — | — |
| N-6 adapters | 不建议 | 100x 无 backlog 桥需求 | E9 附近 | — | — | — | — | — | — |
| N-7 monitor/tickets | 不建议 | 无运行时 | — | — | — | — | — | — | — |
| N-8 hooks 迁移 | 不建议 | 100x 已有自己的 hook 体系（plugins/100x/） | E21 | — | — | — | 对照 | — | — |
| N-9 发布工程 | 不建议 | 100x 已有 pack-smoke 等发版流程 | E22 | — | — | — | 对照 | — | — |
| N-10 worktree 命令族 | 不建议（扩展参考） | 100x 不拥有运行时 | E10 | — | — | — | 扩展参考 | — | — |

**Red Team（A7）——对主要结论的事前反证**

1. 针对 S-1「触发评测有真实命中面」：
   - 未经验证的假设：100x 技能由 AI「按 description 自动选择」的比例足够高，触发准确率值得测。若 100x 用户全部显式打 `/100x`，触发评测价值骤降。
   - 漏掉的失败场景：场景集过小、过拟合（run_loop 的 holdout 正是为此）；场景答案有争议导致指标失真。
   - 过度乐观点：以为「写完场景就有结论」——README 自己写了「一个场景不能下结论，n 与区间照实写」。
   - 更简单的路径：先不写场景、只做静态检查（14 个 description 的重叠触发词矩阵），确认重叠存在再上动态评测。**最小证伪实验**：静态扫 description 的「user 原话」引文（如 "let it cook" / "one simple idea" / "blank page" 等短引），若跨技能重叠多且边界模糊 → 触发评测有真实价值；若每个引文清晰互斥且描述规范 → S-1 降级为 P2。决策：重叠显著则按 B-P1-1 实施；否则缩小场景集或放弃。
   - 最终建议：**先做最小实验（静态），通过后按缩小范围实施（B-P1-1，从 20 条量级场景起步）**。
2. 针对「无 P0」：检查三处可能的 P0 候选——a) evals/skill 只有 1 场景，会不会掩盖「技能行为错误」？不构成 P0：README 明示是骨架、不是门禁；b) 两个评测 arm 的隔离（compound-eval-isolation 刚合入，与本次参考无关）；c) `.agent/memory` 台账 8 文件——无 stale 阻塞证据。维持无 P0。
3. 针对「不迁移 loop 等」：六个月后失败最可能由「100x 想长大成为常驻编排器」导致——若用户决定 100x 往该方向走，本报告的 N 项可重估为高价值参考。当前不做，此为产品决策点（见 §9）。
4. 针对 S-2：与 `.agent/rules.md` §1.6「最便宜持久形式」重叠，「再加一份 checklist」可能是 procedure 膨胀。反证：如果没有 S-2，未来人还会重复「memory 不整理」的问题吗？无从证明。**结论：降级为可选，只有用户认为记忆整理是真痛点时才做**。

## 6. 优先级优化路线图与从 P0 到全部完成的计划

- **P0**：无。（参考仓库没有暴露主项目安全/稳定/数据正确性/核心路径的 P0 缺口。）
- **P1**：`S-1` 技能触发评测场景族（B-P1-1，L2）。做什么：`evals/skill/` 增加「触发」场景类型——每条场景 = 输入文本 + 预期（should_trigger 期望技能 或 should_not_trigger）；指标 = 触发准确率 + 混淆对（误选/漏选）；离线部分纯确定性（场景 schema 校验 + 自检），真跑复用 claude runner。为什么：补上 evals/skill 唯一的维度缺口；技能 description 是 100x 的第一道触发门。前置：先做 Red Team 的静态重叠词实验。验证：`--selftest` + `npm test`（不回归）；真跑（可选、需批准）。回滚：新文件删除。
- **P2**：`S-2` 记忆整理指南（可选、L1）；`S-3` fixture 模式评估（观察）。
- **P3/扩展**：worktree 命令族（若未来并发会话入支持面）、dashboard IA（若未来有面板需求）、事件溯源（若未来 100x 做运行时，重读本文件 N-1/N-4 的评分）。

**端到端批次计划**：
1. Phase A（本文件，DONE）→ 2. B0 审批（PENDING）→ 3. B-P1-1 实施 + 验证 + Critic 复查 → 4. B-P2-1/B-P2-2（若被批准，可选）→ 5. 最终验收与交付摘要。

规则：P0 未闭环不得跳到 P2——本任务无 P0，P1 优先但 B-P2-* 可与 B-P1-1 并行批准（互相不依赖）；每批独立可验证、可回滚；不混无关重构。

## 7. 全栈实施方案（若批次获批准）

- **前端**：无（不涉及）。
- **后端/CLI**：无运行时代码改动（S-1 不改 lib/bin）。
- **数据层**：无。
- **接口层**：无。
- **评测层（S-1）**：`evals/skill/` 内新增触发场景数据 + 触发指标统计函数（纯 Node、零依赖，与现骨架同构）；README 更新「现有场景」与「限制」两节；沿用 evals/agentic 的 claude runner 做真跑臂（默认不跑）。
- **文档层（S-2）**：`.agent/skills/` 增一份「memory-audit」式 checklist（auditor 视角：stale/重复/低价值/孤儿四条筛查 → reviewer 视角 → early-exit <3 条则只记录；输出改哪几个 memory 文件或 `rules.md` 的候选补丁；永久性判断走「测试/lint → 规则 → memory」三闸）。
- **配置/日志/监控/部署**：无。
- **实施批次和依赖顺序**：B0 → B-P1-1（独立）→ B-P2-1（独立）→ 最终验收。

## 8. 实施授权状态

- 当前**未授权**修改主项目源码。本节只说明建议：
  - 建议优先批准：**B-P1-1（S-1）**，影响范围 `evals/skill/`（+可选 `test/` 一个离线测试文件），风险 **L2**，验证 `node evals/skill/run.mjs --selftest` + `npm run test:fast`，回滚 `git revert`。
  - 可一并批准：B-P2-1（`.agent/skills/` 一份 md，L1）；B-P2-2（无代码备忘，L1）。
  - 需单独审批的事项：任何 `evals/skill` 真跑（`--runner claude` 烧模型额度）；任何触碰 `skills/` prose 的调整；任何 `lib/`、`bin/` 修改。
  - 本阶段未实施任何代码改动，仅新增本状态文件。

## 9. 需要用户补充的信息

1. **是否批准 B-P1-1（S-1）**：不批准则停在 B0 或转其他批次。默认建议：批准。可先用「静态重叠词实验」替代（零成本）。
2. **S-2/S-3 是否要做**：默认建议：S-2 可选做、S-3 只做备忘。不提供也能继续（都不阻塞 P1）。
3. **100x 的产品走向**（是否需要面向「多会话/常驻编排」的长远规划）：影响 N-1/N-4 等被搁置的高分模块是否翻案。默认假设：当前物种不变（会话内技能包）→ 不迁移。若产品路线变化，重开评估。
4. **真跑触发评测的额度许可**（若批准 S-1）：默认不跑（与 evals/skill 现状一致：真跑需批准）。

---

# Phase B 实施记录（2027-01-02，分支 `feat/noodle-skill-trigger-eval`）

## B0 裁决与分支

- 用户 2027-01-02 经 AskUserQuestion 三问拍板：① S-1（B-P1-1）**批准全量**；② S-2 + S-3 **都做**；③ 触发评测**允许真跑完整迭代闭环**。
- 分支 `feat/noodle-skill-trigger-eval`，worktree `.worktrees/feat-noodle-skill-trigger-eval`，基线 `main` @ `5a4fc9f`（沿本仓并发会话惯例：各会话在 `.worktrees/feat-*` 独立 worktree 上干活；主工作树不动）。
- 对接合并文档：`分支对接合并/feat-noodle-skill-trigger-eval对接合并文档.md`（10 章 + 三十秒看懂）。

## S-1：技能触发评测场景族（B-P1-1，DONE）

### 从 noodle `skills/skill-creator` 借了什么、没借什么

- 借：should_trigger 二值口径（→ 本仓 `expect.skill`：技能名或 `null`）；场景集作为评测数据；分类准确率口径。
- 没借：`run_loop` 的分层 holdout、`improve_description` 自动改写循环（本仓用「手动一轮」：r1 失败 3 条 → 修场景 → r2 复测；描述本身无需改）。
- 评测单元 = 一条用户消息，在全新临时工作区、**全 14 个技能 staged、无 `/` prefix** 下跑一次 `claude -p`。

### 关键机制（三个实验事实）

1. **判定信号**：`claude -p --output-format stream-json --verbose` 的 events 里 `Skill` tool_use 的 `input.skill` 是机器可读的触发证据（expr2 实验：'let it cook: build me a habit tracker app' → `Skill:{"skill":"100x-cook"}`，51s）。
2. **CLI 兼容坑**：本机 claude CLI 2.1.358 上 `--output-format json` 挂起（90s、120s 两次 Terminated），`stream-json --verbose` 正常 → 触发真跑用后者（`runClaudeTrigger` 注释）。**既有 `evals/agentic` 的 claude runner 固定用 json 格式，在 2.1.358 上会挂**——不改共享 runner（不在本批范围），记为已知限制。
3. **staging 门**：`claude.mjs` 的 `planInvocation` 只在 prefix 是 `/name` 时才 stage 技能 → 触发评测自调 `stageSkills(全部技能)` + `planInvocation` 的 childEnv（清 `CLAUDE*`/`ANTHROPIC*`、operatorEnv 回填、`--setting-sources project,local`）。

### 文件

| 文件 | 变化 |
|---|---|
| `evals/skill/triggers.mjs` | 新增。34 场景 = 20 should-trigger（覆盖全部 14 技能；20/20 带 own description 引文）+ 14 should-not-trigger（普通任务）。 |
| `evals/skill/run.mjs` | 新增 `--triggers` 模式（`--max-turns` 默认 3）：`skillCallsFromEvents` / `resultMeta` / `judgeTrigger` / `TRIGGER_FAKES`(trigger-good, trigger-bad) / `runClaudeTrigger` / `runTriggerCells`（写 `trigger-report.json`）/ `validateTriggerScenarios` / `descriptionQuotes` / `quoteAudit`；`--selftest` 增 6 行触发检查；usage 更新。 |
| `evals/skill/README.md` | 新增「触发评测（--triggers）」节（outcome 表、跑法、selftest 说明、CLI 2.1.358 注）；限制节 +1 条。 |
| `test/skill-eval.test.mjs` | +2 tests：`--triggers` fake 管线（trigger-good=1 / trigger-bad=0 + 单场景过滤）；`--selftest` 的 trigger 行。 |
| `evidence/skill-trigger-eval-r1.json` | r1 真跑证据（汇总 + 34 cell outcomes）。 |
| `evidence/skill-trigger-eval-r2.json` | r2 真跑证据。 |

### 判定口径（5 outcome，accuracy = (hit + correct-hold) / total）

| outcome | 含义 |
|---|---|
| `hit` | should-trigger 场景，调用了期望的 `100x-*` 技能 |
| `miss` | should-trigger 场景，没调用任何 `100x-*` 技能 |
| `wrong-skill` | should-trigger 场景，调用了 100x 技能但名字不对 |
| `correct-hold` | should-not-trigger 场景，没调用任何 100x 技能 |
| `false-trigger` | should-not-trigger 场景，误调用 100x 技能 |

### 真跑 r1（迭代前，`--max-turns 2` 默认）

- 命令：`node evals/skill/run.mjs --triggers --runner claude --out <tmp>/skill-eval-triggers-r1 --timeout 240`
- 结果：**17 hit / 14 correct-hold / 3 miss / 0 wrong-skill / 0 false-trigger；accuracy 0.9118（31/34）**；总花 $3.85；证据 `evidence/skill-trigger-eval-r1.json`。
- 3 条 miss：`cook-build-the-whole-thing`、`judge-ready-to-ship`、`solo-never-delegate`。
- 根因（读 events）：三条都是「无对象的祈使短语」；模型先 Bash 探索（ls 工作区/技能目录）3 turns 用尽被截断，还没走到 Skill 决策。hit 场景全部第一步就 `Skill` 调用。不是 description 缺陷（引文正确），是场景与预算问题。

### 迭代（2027-01-02）

- 3 条 prompt 补对象/上下文（保留原引文）：
  - `cook-build-the-whole-thing` → "build the whole thing until it is ready to ship: a habit tracker web app"
  - `judge-ready-to-ship` → "the build just finished: judge it, is this ready to ship?"
  - `solo-never-delegate` → "solo mode: do it all yourself, never delegate, build me a landing page for a coffee shop"
- `--max-turns` 默认 2→3（给探索留一步预算）。
- README 同步（max-turns 3、r1 成本标注）。

### 真跑 r2（迭代后复测）

- 第一次尝试（max-turns 3）在 `audit-pen-test` cell 的清理上撞了 Windows **EPERM**：`fs.rmSync` 的 5×50ms 重试窗口不够，异常从 finally 冒出把整轮带崩（已写完 8 个 cell，无 report）。修复：`removeDir` → 40×250ms 重试 + `runTriggerCells` 的 finally 加 try/catch（清理失败记 stderr 不废轮）。
- 期间的观察：`audit-find-vulnerability` 这一次 miss（r1 是 hit）——同样 prompt 前后翻转，max-turns 3 仍被探索耗光；佐证「模型非确定性 + 探索预算」，支持把 `--max-turns` 提到 4。
- r2 重跑（max-turns 4）：**20 hit / 14 correct-hold / 0 miss / 0 wrong-skill / 0 false-trigger；accuracy 1.0（34/34）**；总花 $7.49；证据 `evidence/skill-trigger-eval-r2.json`。
- 口径补记：`plain-review-changes` 的 calls 里出现过 `code-review`（非 100x 技能，宿主内置）——不算 100x 系触发，outcome 仍 correct-hold。
- 已知噪声：单次运行 n=1，r1→r2 有场景翻转（见上）；数字当回归信号，不当统计结论。

## S-2：记忆整理指南（B-P2-1，DONE）

- 新增 `.agent/skills/memory-audit.md`（40 行）：auditor→reviewer 两视角、四条筛（stale/重复/低价值/孤儿）、**早退闸**（可动手项 <3 条即停）、structural-first（与 `.agent/rules.md` §1.6「最便宜持久形式」同向）、三高质量条（high-signal/high-frequency/high-impact）、验收/证据/回滚/常见坑。
- 来源：noodle `meditate` 技能（E18）+ `reflect` 的 structural enforcement check（E17）+ `brain/principles` 三高条。只借鉴流程，不搬文字。
- 不改 `.agent/rules.md`（§1.3 的清单是场景举例，不枚举文件名；避免为一份可选指南扩规则面）。

## S-3：fixture 金样目录协议对照（B-P2-2，DONE——结论：不实施）

- noodle 的做法（E13）：`testdata/<case>/state-01/input.*` → `expected.md` 金样；`record`/`check` 双模式；`fixturehash` 钉死防漂移；CI 跑 `fixtures:loop` + `fixtures:hash`。
- 100x 现状等价物：`verify/ledger.tsv`（118 行属性台账）+ `node --test` 101 文件 + `evals/agentic` 隐藏检查 + `evals/skill` 骨架 + `property-checker.mjs`。两边形态不同（属性断言台账 vs 多状态输入→金样目录）。
- 判断：100x 的测试对象（CLI 行为、技能 prose、文档规范）大多不需要多状态目录金样；若将来确有「多步状态命令输出」要钉，`node --test` 的 golden-file 断言已可表达，noodle 的「record/check + hash 钉死」可届时再借。
- 决策：**不实施**（无代码改动，仅此备忘）。依据：范围约束「不要为不会发生的情况加框架」。

## 从 P0 到全部完成的完整计划（补齐版）

### 总览

| 序 | 批次 | 状态 | 内容 | 依赖 | 风险 | 验收（实际命令/证据） | 回滚 |
|---|---|---|---|---|---|---|---|
| 0 | Phase A | DONE | 九部分报告（本文件） | - | - | 本文件落盘 | - |
| 1 | B0 | DONE | 用户裁决：三问全批（2027-01-02） | Phase A | - | AskUserQuestion 答复 | - |
| 2 | B-P1-1 (S-1) | DONE | 触发评测场景族 + 真跑迭代闭环 | B0 | L2 | `--selftest` ok；`node --test test/skill-eval.test.mjs` 4/4；`test:fast` 1241/1188/0 fail；r1 0.9118 → r2 1.0；eslint 0 | `git revert` 分支提交 |
| 3 | B-P2-1 (S-2) | DONE | `.agent/skills/memory-audit.md` | B0 | L1 | `node bin/100x.mjs validate --prose` 绿 | 删文件 / revert |
| 4 | B-P2-2 (S-3) | DONE | fixture 对照备忘（不实施） | B0 | L1 | 本节书面结论 | - |
| 5 | B-HANDOFF | DONE | 对接合并文档（10 章 + merge-tree 预演） | 2/3/4 | L1 | `分支对接合并/feat-noodle-skill-trigger-eval对接合并文档.md` | - |
| 6 | MERGE | **DONE**（2027-01-02，merge `58a89bc`） | 已 merge 回 main + 删 worktree/分支 | 5 | - | 对接文档 §6 合并记录 | `git revert -m 1 58a89bc` |
| 7 | 复测/观察（可选） | 不阻塞 | 以后要复跑：`node evals/skill/run.mjs --triggers --runner claude --out <dir>`（约 $4-6/34 场景，需额度批准） | 6 | - | - | - |

### 下一步怎么做（逐步）

1. **你（用户）现在**：读 `分支对接合并/feat-noodle-skill-trigger-eval对接合并文档.md` §0（三十秒看懂）→ §2（验收范围）→ §5（验收证据）。
2. **合并（你说「合并」后执行，步骤见对接文档 §6）**：`git merge --no-ff feat/noodle-skill-trigger-eval` → 复跑门禁（`node evals/skill/run.mjs --selftest`；`node --test test/skill-eval.test.mjs`；`node bin/100x.mjs validate --prose`）→ `git worktree remove .worktrees/feat-noodle-skill-trigger-eval && git branch -d feat/noodle-skill-trigger-eval`。
3. **合并后（可选）**：把 `evidence/skill-trigger-eval-r1.json`/`r2.json` 数字对齐本文件；若以后要再测触发，直接 `--runner claude` 复跑（记得它烧额度）。
4. **停止**：无剩余 P0/P1；不进入新批次。剩余观察项（不占交付时间）：若 r2 仍有 miss → 视结果再修场景或接受为已知噪声；noodle 的 run_loop 分层 holdout 与描述自动优化留在「未来可选」。

---

# 附录 A：克隆与版本信息

- clone 命令：`git clone https://github.com/poteto/noodle <%TEMP%\ref-repo-audit-noodle-20270102-014758>`（无 `--depth`，完整克隆）
- 远端：`https://github.com/poteto/noodle`
- HEAD：`82d2921c52370f23f29086de81ccfb600939c037`（main），2026-03-19 00:41:03 -0700
- 克隆时间：2027-01-02 01:47:58 +0800；分析完成：2027-01-02
- `git rev-parse --is-shallow-repository` = false
- 提交数 1412；tag：v0.1.1 v0.1.2 v0.1.3 v0.1.4 v0.1.5；VERSION 文件 v0.1.5
- 无构建/安装/运行参考仓库任何脚本（只读分析；未执行 `pnpm build`/`go test`）

# 附录 B：证据索引（主证据文件）

- 概念：`docs/introduction.md`、`docs/thinking-in-noodle.md`、`docs/concepts/{skills,scheduling,brain,events,adapters,runtimes,modes}.md`、`docs/reference/{configuration,cli,glossary,faq}.md`、`docs/getting-started.md`、`INSTALL.md`
- 技能：`.agents/skills/{schedule,execute,quality,adversarial-review,plan,todo,brain,meditate,reflect,ruminate}/SKILL.md`
- 评测：`skills/skill-creator/SKILL.md`、`skills/skill-creator/scripts/{run_eval,run_loop,improve_description,aggregate_benchmark,generate_report,package_skill,quick_validate}.py`、`skills/skill-creator/eval-viewer/generate_review.py`
- 内核：`loop/loop.go`、`loop/schedule.go`、`dispatcher/preamble.go`、`skill/frontmatter.go`、`skill/resolver.go`、`event/types.go`、`internal/reducer/reducer.go`、`internal/state/state.go`、`mise/types.go`、`internal/schemadoc/specs.go`、`generate/skill_noodle.go`
- 原则：`brain/principles.md`、`brain/principles/*.md`（16）、`brain/vision.md`、`brain/architecture.md`
- 测试/CI：`internal/testutil/fixturedir/*.go`、`scripts/fixturehash/main.go`、`scripts/lint-arch.sh`、`e2e/smoke_test.go`、`e2e/ui/smoke.spec.ts`、`.github/workflows/test.yml`
- 配置：`.noodle.toml`、`.claude/settings.json`、`.codex/config.toml`、`.agents/hooks/*.sh`、`tygo.yaml`
- 主项目：`package.json`、`.agent/rules.md`、`.agent/memory/*`、`evals/skill/README.md`、`evals/skill/run.mjs`、`evals/agentic/README.md`、`skills/100x-judge/SKILL.md`、`docs/judge-commands.md`、`contributing.yaml`、`docs/verification.md`
