# Compound参考对标 Phase A 报告与状态文件

> 任务：单仓库参考对标、差距审计与渐进改造工作流（v2）· Phase A（ANALYSIS_ONLY）已交付 → **Phase B 完工并已合并**（2027-01-02，merge `75d4390`）
> 主项目：`100x-engineer-skill`（`<主项目>`）
> 参考仓库：`https://github.com/EveryInc/compound-engineering-plugin`
> 编制：2027-01-01 · 本文件是本任务唯一状态源。
>
> 状态（2027-01-01 Phase B 完成后）：用户经 AskUserQuestion 批准 B0——范围 = P1-1、P1-2、P2-1、P2-2、P2-3、P2-4 全部；真跑 = 完整一轮（≈$16.7）；分支 `feat/compound-eval-isolation`（worktree `.worktrees/feat-compound-eval-isolation`，分支基线 main @ `efed4e2`，已同步到 main@`d4ff32d`）。分支提交、验收与真跑结果见 §0、附录 D、附录 E。对接文档：`分支对接合并/feat-compound-eval-isolation对接合并文档.md`。Phase A 期间未修改任何源码（当时只写本文件）；Phase B 的改动全部在分支上，未合 main、未 push。**2027-01-02 用户明示「合并」：预演对 main `01c9aed` 树 `288d59e7` exit 0 零冲突 → merge `75d4390`（父 `01c9aed` + `277422c`）→ 合并后门禁全绿 → push origin/main → worktree 与分支已删。**

## Task Contract

- 原始目标：以 EveryInc/compound-engineering-plugin 为参考，完成主项目识别、参考仓库全量只读扫描、模块评分、差距分析、可迁移分级与 P0→P2 路线图；停在实施审批门，等用户明确批准后才进入 Phase B。
- 参考仓库 URL / 版本：`https://github.com/EveryInc/compound-engineering-plugin` · 分支 `main` · Commit `8a3dd33352e844d03bb2059e27fa23cf552313f6`（2027-01-01 03:34:08 +0100）· 浅克隆 `--depth 1`（限制：无历史；文件盘点以该提交的工作树为准）· 克隆于 2027-01-01。
- 临时克隆目录：`<TEMP>/ref-repo-audit-compound-engineering-plugin-20270101/repo`（不在主项目目录内，未污染工作区）。
- 当前阶段：Phase A（ANALYSIS_ONLY）。当前授权：只读分析两个仓库 + 写本状态文件。未授权任何代码修改。
- 成功标准：九部分报告 + 附录全部落盘本文件；关键判断带证据与置信度；停在审批门。
- 停止条件：用户批准具体批次前不进入 Phase B。
- 动态状态文件名与领域关键词：`Compound参考的结果计划指南.md`（领域关键词 `Compound`）。

## State File Naming

- 本次领域关键词：`Compound`（参考仓库名 compound-engineering-plugin 的专有词，非泛词）。
- 本任务状态文件：`<主项目>/Compound参考的结果计划指南.md`（本次唯一新建文件）。
- 已避让的其他分析指南（同目录 15 个，只读，未触碰、未追加、未改名）：`AgencyAgents`、`Agent工具链`、`Agent技能-20261230`、`Agent技能`、`GBrain`、`Graphify`、`HexStrike`、`Karpathy`、`nanoMuse`、`pstack`、`安全审计`、`技能编排`、`智能体技能`、`极简编码`、`深度研究`（均为 `<名>参考的结果计划指南.md`）。另有归档 2 个：`docs/archive/plans/20270101/结构化输出参考的结果计划指南.md`、`docs/archive/plans/20270101/设计品味参考的结果计划指南.md`（不同目录，未触碰）。
- 命名冲突：无——目录中不存在 `Compound*` 文件。`git status` 中 14 个其他指南呈未跟踪状态（第 15 个 `Agent工具链…` 在盘但未出现在 status 输出，未深究），全程未修改。
- 通用 `参考的结果计划指南.md`：不存在，未创建。

---

## 0. 下一步怎么做与从 P0 到全部完成的完整计划（2027-01-01 补齐）

### 0.1 现在在哪

- Phase A（本文件 §1–§9）已交付；用户拍板（AskUserQuestion）：范围 = **P1-1、P1-2、P2-1、P2-2、P2-3、P2-4 全部**；真跑 = **完整一轮**（3 任务 × 2 臂 × 3 次，约 $16.7，已获批准）；分支 `feat/compound-eval-isolation`、worktree `.worktrees/feat-compound-eval-isolation`（基线 main @ `efed4e2`）。
- 分支提交：`1c520b2`（evals 隔离 + skill eval 骨架）、`933d972`（技能指南页 + 贡献契约 + durable bar 口径）、`b2328ff`/`9c7d6de`/`1789fa2`（同步 main@317ad35 + 当时自修 token 红）、`2fa429b`（再同步 main@d4ff32d，取 main 版 router 修）；本状态文件与隔离口径结果/对接文档的提交见附录 D 与对接文档 §1。
- 本地验收：见附录 E（分支自测：定向测试、全量 `test:fast` 1176 / 1123 pass / 0 fail / 53 skip、eslint、`validate`、`validate --prose`、隔离口径真跑；同步 main@317ad35 后复验：55/55、`validate ok`、14 技能、`test:fast` 1212 / 1159 / 0 / 53）。
- **已合并并推送（全部完成，2027-01-02）**：用户明示「合并」→ merge `75d4390` → 门禁全绿（`test:fast` 1223 / 1170 pass / 0 fail / 53 skip）→ push → 清理。见附录 G 与对接文档 §6 合并记录。

### 0.2 从 P0 到全部完成（总表）

| 步骤 | 内容 | 状态 | 依据 |
|---|---|---|---|
| Phase A | 对标 EveryInc/compound-engineering-plugin（@ `8a3dd333`）：九部分报告 + 本状态文件 | DONE（2027-01-01） | §1–§9 + 附录 |
| B0 拍板 | AskUserQuestion 4 项：范围 P1 + 全部 P2；真跑完整一轮（≈$16.7）；分支 `feat/compound-eval-isolation`；工作区 仓库内 `.worktrees/` | DONE（2027-01-01） | Decisions |
| B-P1-1 | 评测宿主隔离：`--setting-sources project,local` + 清父会话 `CLAUDE*`/`ANTHROPIC*` 标记 + `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` + settings env 透传（凭证仍通）+ 技能 staging + `srcLoc` 不计 `.claude/` | DONE（`1c520b2`） | §6.3、附录 E |
| B-P1-2 | 记录口径：`requestedModel` / `requestedEffort` / `cliVersion` / `settingSources` / `stagedSkills` | DONE（`1c520b2`） | §6.3、附录 E |
| B-P2-1 | durable bar 口径入 `.agent/rules.md` §1 第 6 条 | DONE（`933d972`） | §6.4 |
| B-P2-2 | `evals/skill` 行为级评测骨架（场景 + 确定性检查 + 盲评包 + apply-grades + selftest） | DONE（`1c520b2`） | §6.4、附录 E |
| B-P2-3 | `contributing.yaml` 机器可读贡献契约 + `AGENTS.md` 指针 | DONE（`933d972`） | §6.4 |
| B-P2-4 | `docs/skills/` 每技能指南页 13 页 + 索引（生成器 `scripts/skill-guides.mjs`，`--check` 报过期） | DONE（`933d972`） | §6.4、附录 E |
| 验证 | 定向测试、全量 `test:fast`、eslint、validate、validate --prose | DONE（附录 E） | 实跑输出 |
| 真跑（隔离口径） | 完整一轮 3 任务 × 2 臂 × 3 重复 = 18 run，结果 `evals/agentic/results/2027-01-01-claude-isolated-*` | DONE（数字见附录 E / 结果 md） | 结果 json + `2027-01-01-claude-isolated.md` |
| 对接合并文档 | `分支对接合并/feat-compound-eval-isolation对接合并文档.md`（10 章 + §0/§0.5 + 附录） | DONE（`f4cabd6`；后随同步更新） | 文件本身 |
| 同步 main | 撰写期间 main 多次前进（`63f4745` pstack → `317ad35` security-audit → `5516b50`+`d07ecbb`+`d4ff32d` 其自修）：`b2328ff` 合入 `317ad35`（解 `evals/agentic/README.md` 冲突、重生成 `docs/skills` 14 技能、当时自修 SKILL.md token 红 5040→4987）；`2fa429b` 合入 `d4ff32d`（两个 SKILL.md 冲突取 main 版——main 自己已修 → `skills/`、`plugins/` 零 diff） | DONE（`b2328ff`、`9c7d6de`、`1789fa2`、`2fa429b`） | 附录 E、对接文档 §7 |
| 合并 | 用户说「合并」→ main checkout `git merge --no-ff feat/compound-eval-isolation` → 复跑门禁 → push | DONE（2027-01-02：预演对 main `01c9aed` 树 `288d59e7` exit 0 零冲突 → merge `75d4390`；门禁全绿后 push） | 附录 G、对接文档 §6/§7 |
| 上线/收尾 | 本分支未动 site/、未 bump 版本；push 后 Pages 照常重建，无额外产物；合并后清理 worktree/分支 | DONE（未动 site/，gh-pages 维持 `302e49e` 不重建；worktree 与分支已删；台账与对接文档同轮更新） | 对接文档 §6、§9 |

**P0 为空**：Phase A 判定主项目无 P0（§6.2），本轮实施也未产生新 P0；规则「P0 未闭环不得跳过做 P2」以「无 P0 ⇒ 直入 P1」满足。

### 0.3 下一步怎么做（按顺序照做即可）

1. 看分支差异：`git -C .worktrees/feat-compound-eval-isolation diff main..HEAD --stat`（main = `d4ff32d`，净改动 35 files / +2398 / −40；`skills/`、`plugins/` 零 diff）与 `分支对接合并/feat-compound-eval-isolation对接合并文档.md`（§0/§0.5 已写清这份文档解决什么、改完得到什么、优缺点与前后对比）。
2. 回一句「合并」。
3. 在 main checkout 上：`git merge --no-ff feat/compound-eval-isolation -m "Merge feat/compound-eval-isolation: isolated evals, skill eval skeleton, guides, contribution contract"`（冲突预演以对接文档 §7 的 merge-tree 实测为准；main 前进后先重跑一次预演）。
4. 合并后复跑门禁：`node evals/agentic/run.mjs --selftest`、`node evals/skill/run.mjs --selftest`、`node --test test/agentic-benchmark.test.mjs test/skill-eval.test.mjs test/skill-guides.test.mjs test/no-personal-paths.test.mjs`、`npm run lint`、`node bin/100x.mjs validate --prose`。
5. `git push origin main`（不改版本、不进 release；Pages 重建属常态）。
6. 清理：`git worktree remove .worktrees/feat-compound-eval-isolation`；`git branch -d feat/compound-eval-isolation` 可留可删。

---

## 1. 项目识别结果

### 1.1 主项目识别

| 项 | 值 | 证据 | 置信度 |
|---|---|---|---|
| 路径 | `<主项目>`（git 根；分支 `main`；HEAD `8f80c35`） | `git branch --show-current`、`git log --oneline -3` | DIRECT |
| 类型 | 面向编程智能体的技能包 + Node CLI（`bin/100x.mjs`）+ Astro 静态文档站（`site/`） | `package.json`（`bin`、`engines.node >= 22`） | DIRECT |
| 版本 / 许可 | `100x-engineer-skill` v0.2.3 · MIT · Node ≥ 22 | `package.json`、`project_specs.md` 头部 | DIRECT |
| 技能 | `skills/` 13 个目录：`100x`（路由器，43 文件：`SKILL.md` + `agents/` + `assets/` + `references/`）+ 12 个模式技能（各 2 文件：`SKILL.md` + `agents/openai.yaml`：`100x-adhd/continue/cook/grind/judge/mockup/overnight/report/setup/solo/status/wrapup`） | `ls skills/*`、`find skills -type f` | DIRECT |
| 核心实现 | `lib/` 106 文件（含 `lib/commands/` 31 个）；`verify/ledger.tsv` 115 条数据行 + 6 个 `*.check.mjs` + `mutation/` + `red/` + `history.tsv`；`test/` 95 个 `*.test.mjs`（加 helpers/fixtures 共 100 项） | 目录计数 | DIRECT |
| 评测 | `evals/agentic`：3 任务结果基准（coupon-fix / coupon-missing / safe-path）+ `runners/claude.mjs` + `score.mjs`；已有 2026-12-31、2027-01-01 两轮真跑结果（每轮 3 任务 × 2 臂 × 3 次 = 18 run） | `evals/agentic/README.md`、`results/` | DIRECT |
| 发布面 | `.claude-plugin` / `.codex-plugin` / `.cursor-plugin` / `.grok-plugin` / `.plugin` 五处 manifest；`plugins/100x/`（`npm run plugin` 构建的 Claude 插件副本）；`100x install` 覆盖 72 个应用（`docs/harnesses.md`，由 `lib/apps.mjs` 生成） | manifest 文件、`docs/harnesses.md` | DIRECT |
| CI | `.github/workflows/`：`ci.yml`（jobs：test / lint / skill-lint / scorecard / coderabbit / ci-green）、`pages.yml`、`release.yml`（tag → npm pack + SHA-256 + attestation）、`scorecard.yml`、`fuzz.yml`、`audit-status.yml` | workflow 文件 | DIRECT |
| 仓库规则 | `AGENTS.md` → `.agent/rules.md`；`.agent/memory/` 8 个记忆文件（index、audit-history、decisions、known-issues、tested-scope、verified-scope、change-index、optimization-log）；`.agent/skills/` 10 个自用技能（含 code-review-checklist、verification-matrix、release-checklist 等） | 文件在盘 | DIRECT |
| 既有台账基线 | 2026-12-28 记录：`test:fast` 1278 / 1225 pass / 0 fail；`npm test` 1278 / 1270 pass / 0 fail / 8 skip；`verify status` exit 0（110 holds + 4 waived）；`validate --prose` ok；`validate:spec` 14 skills valid | `project_specs.md`「执行结果」节（记录值，本轮未重跑） | DIRECT（记录） |
| 未提交改动 | 仅 15 个其他 `*参考的结果计划指南.md`（14 个在 git status 未跟踪）；与本任务无关，全程避让 | `git status --short` | DIRECT |

### 1.2 参考仓库基本信息

| 项 | 值 | 置信度 |
|---|---|---|
| URL | `https://github.com/EveryInc/compound-engineering-plugin` | DIRECT |
| 分支 / Commit | `main` / `8a3dd33352e844d03bb2059e27fa23cf552313f6`（2027-01-01 03:34:08 +0100；`fix(afg): report all conflicting local policy settings at once (#2300)`） | DIRECT |
| 克隆方式 | `git clone --depth 1` 浅克隆（限制：无 git 历史、无旧版本对比；数量统计为该提交工作树单次快照） | DIRECT |
| 临时目录 | `<TEMP>/ref-repo-audit-compound-engineering-plugin-20270101/repo` | DIRECT |
| 版本 / 许可 | `compound-engineering` v3.43.0 · MIT（`Copyright (c) 2025 Every`） | DIRECT |
| 仓库类型 | 单仓多宿主**技能插件**：Bun + TypeScript 工具链 + Markdown 技能 + Jekyll 站点（非 npm workspace，`private: true`） | DIRECT |
| 规模 | 2480 文件（不含 .git）：md 1177 / js 368 / ts 338 / json 265 / yaml 68 / py 47 / sh 27 / tsx 24 / diff 19 / yml 15 / txt 13 / html 12 / patch 8 / jsonl 8 / mjs 7 / rb 6 | DIRECT |
| 依赖 | 运行依赖仅 `citty ^0.1.6`、`js-yaml ^4.1.0`；devDeps `typescript ^5.9`、`bun-types`、`@types/js-yaml` | DIRECT（`package.json`） |
| 技能 | `skills/` 34 个技能（README 自述 34 skills；目录实测 34）；34 份 SKILL.md 正文合计 2119 行；`references/` 33 个目录、365 个 md 文件；技能内可执行脚本 62 个（py/sh/js/ts/mjs）；最大技能 `ce-plan` 37 文件 / 4534 md 行，`ce-code-review` 41 文件 / 3215 行，`ce-compound` 40 文件 / 2313 行；`afg` 带 7 个 Python 脚本 | DIRECT |
| 测试 | `tests/` 186 个 `*.test.ts`（含 `tests/skill-eval-cell/` 下 20+ 与 `tests/skills/afg-*.test.ts` 11 个）+ helpers/fixtures；tests 下总文件 1532 | DIRECT |
| 宿主分发 | 自述 14 个 agent host；仓内适配资产：`.claude-plugin/`（marketplace 1.0.3 + plugin 3.43.0）、`.codex-plugin/`、`.cursor-plugin/`（marketplace 1.0.2）、`.kimi-plugin/`、`.grok-plugin/`、`.omp-plugin/`、`.devin-plugin/`、`.antigravity-plugin/`、`.agents/`（marketplace.json + 自用技能 `ce-skill-work`）、`.opencode/plugins/compound-engineering.js`（146 行 JS 插件）、`.pi/extensions/compound-engineering.ts`（12 行 TS 扩展）、`.cline/`；`docs/specs/` 10 份宿主规格（agent-plugins / antigravity / cline / copilot / cursor / devin / kimi / minimax-code / omp / opencode） | DIRECT |
| 文档 | `AGENTS.md` 40.5KB（`CLAUDE.md` 为指向它的符号链接）、`CONCEPTS.md` 41.6KB、`STRATEGY.md`、`CHANGELOG.md` 60KB、`CODING_STANDARDS.md` 8.6KB、`REVIEW.md`、`PRIVACY.md`、`compound.yaml`（2.5KB）；`docs/` 含 dated `brainstorms/`（约 29 篇需求）、`plans/`、`guides/` 37 页（34 技能各一页 + ci/configuration/packs）、`solutions/` 86 篇（`skill-design` 54 篇）、`specs/` 10、`dogfood-reports/`、`ideation/` | DIRECT |
| CI/CD | 6 个 workflow：`ci.yml`（jobs：scope / pr-title / docs-audit / validate / linux-tests / test / acpx-contract / windows-native）、`pages.yml`、`release-pr.yml`（release-please）、`release-preview.yml`、`acpx-canary.yml`、`bun-bump.yml`；`.github/release-please-config.json` 多组件（主包 + claude marketplace + cursor marketplace） | DIRECT |
| 站点 | `site/` Jekyll（Gemfile、Rakefile、3 个 `_plugins/*.rb`、3 个 Ruby 测试、`_guides`/`_includes`）；GitHub Pages | DIRECT |

### 1.3 模块清单与评分（0–5，六维等权）

六维：业务相似度 / 架构参考价值 / 工程成熟度 / 可迁移性 / 产品·UX·扩展价值 / 阶段匹配度。等权原因：本参考仓与主项目同品类（Agent 技能插件），没有哪一维可忽略；总分用于排序，分类以证据为准。

| 模块 | 路径 | 类型 / 技术栈 | 六维分 | 合计 | 分类 | 证据 | 置信度 |
|---|---|---|---|---|---|---|---|
| M1 技能核心环（ce-ideate / brainstorm / plan / work / compound 等 34 技能） | `skills/` | 技能资产（Markdown prompt + 伴生脚本） | 5/4/5/3/4/3 | 24 | 高价值参考（设计思想） | `skills/*/SKILL.md`、`docs/guides/README.md` core loop 图 | DIRECT |
| M2 ce-compound + `docs/solutions/` 学习沉淀环 | `skills/ce-compound/`、`docs/solutions/`（86 篇 / 8 类 / skill-design 54） | 技能 + 知识库 | 4/4/4/4/3/4 | 23 | 高价值参考 | `skills/ce-compound/SKILL.md`「durable bar」块；`ls docs/solutions/*/` | DIRECT |
| M3 `tests/skill-eval-cell` 行为评测矩阵 | `tests/skill-eval-cell/`（pack / judge / converse / grade / hosts / models / provenance / reproducibility） | TS 评测 harness（调真实宿主 CLI） | 5/5/5/3/4/4 | 26 | 高价值参考（局部机制） | `tests/skill-eval-cell/README.md` | DIRECT |
| M4 技能约定静态测试族 | `tests/skill-conventions.test.ts`、`codex-skill-prompt-budget.test.ts`、`frontmatter*.test.ts` + `AGENTS.md` 规则 | Bun 测试 | 5/3/5/2/2/3 | 20 | 局部参考（与主项目 `validate` 多已等价） | 测试文件头注释列 4 组规则；`lib/validate.mjs` 对照 | DIRECT |
| M5 多宿主 manifest + marketplace 元数据 + 运行时插件 | `.claude-plugin/` 等 10+ 目录、`.opencode/plugins/*.js`(146 行)、`.pi/extensions/*.ts` | 宿主适配层 | 4/4/4/3/4/3 | 22 | 局部参考 | 各 plugin.json / marketplace.json；opencode 插件源码 | DIRECT |
| M6 `compound.yaml` 智能体贡献契约 | `compound.yaml`（contract 1，2459 字节） | 机器可读 YAML 契约 | 3/4/3/4/3/3 | 20 | 高价值参考（低成本） | 文件全文（welcome.start_here / work / must / checked_by / open_to / rules） | DIRECT |
| M7 release-please 多组件发布 | `.github/release-please-config.json`、`scripts/release/{preview,sync-metadata,validate}.ts` | CI/发布 | 3/3/4/3/2/3 | 18 | 局部参考 | 配置文件 components；主项目 `release.yml` 已很强 | DIRECT |
| M8 CI 范围选择 | `scripts/ci-scope.ts`、`scripts/test-scope.ts` | TS | 3/3/4/3/1/3 | 17 | 局部参考（主项目 `test-select.mjs` 等价） | ci-scope.ts 头注释与 selectScope | DIRECT |
| M9 docs 体系（guides 37 页 / dated brainstorms・plans / specs / CONCEPTS 41.6KB） | `docs/`、`CONCEPTS.md` | 文档 | 4/3/4/3/3/3 | 20 | 局部参考 | `docs/guides/README.md`、目录清单 | DIRECT |
| M10 Jekyll 文档站 | `site/` | Ruby/Jekyll | 2/1/2/1/1/1 | 8 | 不建议参考（主项目 Astro 站 + E2E 40 + axe + Lighthouse 更强） | `site/_plugins/`、`site/test/` | DIRECT |
| M11 `scripts/run-tests.ts` flaky 重跑口径 | `scripts/run-tests.ts` | TS 测试 runner | 3/2/3/2/1/2 | 13 | 局部参考 | 文件头注释：仅 TimeoutError-only 失败做一次串行重跑（bun 已知缺陷） | DIRECT |
| M12 `.agents/skills/ce-skill-work` 自用元技能 | `.agents/skills/ce-skill-work/` | 技能 | 4/3/3/2/2/3 | 17 | 局部参考（主项目 `.agent/skills/` 10 份已有等价物） | SKILL.md + references | DIRECT |
| M13 CI `docs-audit`（compound audit 扫 docs/solutions 漂移） | `.github/workflows/ci.yml` `docs-audit` job | CI | 3/3/4/2/1/2 | 15 | 局部参考 | ci.yml 63 行起；`AGENTS.md`「CI and Quality Gates」段 | DIRECT |
| M14 acpx 合约与版本 pin（floor/ceiling/canary） | `scripts/test-acpx-contract.ts`、`scripts/bump-acpx-pin.ts`、`.github/workflows/acpx-canary.yml` | TS/CI | 2/3/4/1/1/1 | 12 | 不建议迁移（主项目无 acpx 依赖） | 文件头注释与 ci-scope 的 ACPX_CONTRACT_INPUTS | DIRECT |

### 1.4 筛选结论

- 最终选中的高价值参考模块：**M3（行为评测矩阵）**、**M1（技能核心环的设计思想）**、**M2（学习沉淀环 + durable bar 口径）**、**M6（agent 贡献契约）**。
- 选择原因：M3 对上了主项目 v0.3.0 的 bakeoff/benchmark 方向且主项目现有 `evals/agentic` 缺隔离与行为层评测；M2 对上了主项目的记忆体系（`.agent/memory/`）但主项目没有「最便宜的持久形式」这条判定；M1 提供 34 技能全流程编排的成熟结构可作思想参照；M6 是主项目当前没有、成本极低的扩展参考。
- 看似不相关但保留为扩展参考：M6（若未来向外部智能体开放贡献）、M13（对记忆/学习条目做漂移审计的思路，未来可映射到 `.agent/memory` 的过期检测）。
- 不建议参考：M10（主项目站点验证强度已超过参考）、M14（外部依赖不同）。
- 许可证与复用限制：参考仓库 MIT，`Copyright (c) 2025 Every`。数据库里 365 篇 skill references 与 86 篇 solutions 是 Every 的文本资产，**只作分析材料，不照抄**；任何迁移只提取设计思想并按主项目中文风格重写。
- 判断置信度：模块盘点为 DIRECT（目录/计数实测）；评分为 INFERENCE（基于证据的分级判断）。

---

## 2. 主项目现状总结（100x-engineer-skill）

### 2.1 当前架构特点

- **一个产品技能 + 路由器**：`skills/100x/SKILL.md` 是路由器，`references/` 存阶段指南（35 个文件），`assets/` 存可运行模板（含无依赖 property checker）；12 个模式技能各带 `SKILL.md` + `agents/openai.yaml`，通过 `100x ref <name>` 读共享内容（`docs/contributing.md`「技能内部」节）。DIRECT
- **CLI 是骨架**：`bin/100x.mjs` → `lib/` 106 文件、`lib/commands/` 31 个命令模块（validate / verify / doctor / install / run / finish / review / night / report 等）。DIRECT
- **形式化验证体系**：`docs/verification.md` 定义六类性质（状态 / 迁移 / 前置 / 后置 / 不变量 / 活性），`skills/100x/assets/property-checker.mjs` 是显式状态检查器（可达状态遍历、guard 校验、BOUNDED 报告、最短失败路径）；`verify/ledger.tsv` 115 条 holding property + `red/` 先失败证据 + `mutation/` 变异检查。这是主项目相对参考仓最强的差异面。DIRECT
- **技能质量门禁**：`lib/validate.mjs` 校验 frontmatter、行数预算（router 170 / skill 130）、`references`/`assets` 引用必须存在（`reference-missing`）、markdown 链接可解析（`link-missing`）、未被点名的参考文件（`reference-orphan`）、二跳引用（`reference-depth`）、`../` 出技能目录（`spec-escape`）、上下文加载预算（`lib/context-budget.json` + `context-budget.mjs`）。DIRECT（读 `lib/validate.mjs` 头部与校验分支）
- **多应用安装**：`100x install` 以 `~/.agents/skills` 为主，`--also <id>` / `--also all` 链接到 72 个应用自己的技能文件夹（`docs/harnesses.md`，由 `lib/apps.mjs` 生成）；技能只带通用 frontmatter（name / description / license / compatibility / metadata），不用宿主专属键（同上文档「不能跨应用使用的前置字段」表）。DIRECT
- **双语文档 + 站点**：docs 每篇 `.md` + `.en.md`；`site/` Astro，42 路由，E2E 40/40、axe、Lighthouse（`workflow_status.md` A-01..A-12 记录）。DIRECT（记录）

### 2.2 当前优点

1. 验证台账是独特资产：115 条 holding property 挂在 ledger 上，stale 检测、mutation、red 证据三件套（`verify/ledger.tsv`、`verify/*.check.mjs`）。参考仓的「parity tests」在覆盖广度上强，但主项目的「性质 + 台账 + 变异」深度更高。DIRECT
2. 技能静态校验覆盖面与参考仓 `skill-conventions.test.ts` 对齐甚至更严（行数预算、上下文预算、孤儿引用、二跳限制，参考仓无行数/预算等价物）。DIRECT
3. 安装面 72 应用 > 参考仓 14 宿主（`docs/harnesses.md` 生成式、不会漂移）。DIRECT
4. 发布链路有供应链强度：tag → `npm pack` → SHA-256 → attestation（`release.yml`），以及 scorecard / fuzz / coderabbit / ci-green 等门禁。DIRECT
5. 有真实结果基准（evals/agentic）：3 任务 × 2 臂 × 3 重复两轮真跑，含 bootstrap 区间与符号检验、`--selftest` 零模型自检、good/bad 参考对拍。DIRECT（`evals/agentic/results/2027-01-01-claude.md`）

### 2.3 当前主要问题与缺口（已确认事实）

1. **评测隔离缺失**：`evals/agentic/runners/claude.mjs` 用 `spawnSync('claude', ['-p', '--output-format', 'json', ...extra])` 运行，没有 `--setting-sources project,local` 之类的隔离参数；操作者全局 `~/.claude/CLAUDE.md`、全局技能、插件、hooks 都会进入被测运行。主项目自己的结果文档明写「环境：同机、同 CLI、同操作者全局 CLAUDE.md」——两臂对称所以对比公平，但绝对数字依赖操作者机器状态，换人复跑结果会漂移。证据：`evals/agentic/runners/claude.mjs:17-22`、`evals/agentic/results/2027-01-01-claude.md` 第 5 条。DIRECT
2. **评测 effort 未钉住**：结果文档写「effort：未显式钉，两臂同为 CLI 默认」；模型来自 CLI init 事件自报（`model: init?.model`），未区分「请求的模型」与「实际服务的模型」。证据：`results/2027-01-01-claude.md`、`runners/claude.mjs:34-41`。DIRECT
3. **无行为级技能评测**：`evals/agentic` 测的是产物结果（隐藏检查跑在产出文件上），不测技能 prose 的路由判断/交互行为；`project_specs.md` 的 v0.3.0 bakeoff 项标「阻塞（Cursor SDK 登录未批准）」。参考仓 `tests/skill-eval-cell` 正是这一层。DIRECT
4. **学习沉淀无「最便宜持久形式」口径**：`.agent/memory/` 8 个文件 + `docs/archive/plans` 存档 + `decisions.mjs` 已有沉淀机制，但没有参考仓 `ce-compound` 的 durable bar 反事实（「没有这条记录，未来的人会不会重复这个错」）与「先写成 test/lint rule/规范，写不了才写成学习文档」的判定。证据：`.agent/memory/index.md`（存在）、`skills/ce-compound/SKILL.md`（判定块）。INFERENCE（缺口的判定）
5. **无机器可读贡献契约**：仓库用 `AGENTS.md` + `CONTRIBUTING.md` 指导智能体贡献，没有 `compound.yaml` 式「work 类别 / must / checked_by / open_to / off_limits」的可执行契约。DIRECT（文件不存在）
6. **未验证的疑点（不构成结论）**：actions 是否按 commit SHA pin（参考仓 pin 到 SHA）、宿主 marketplace 上架面（参考仓 3 个 marketplace 组件）——本轮未逐条核对主项目 workflow 引用与 marketplace 状态，标 UNVERIFIED。

### 2.4 风险点与技术债

- 评测都依赖真实 `claude -p` 付费调用，成本可见（2027-01-01 一轮 18 run 合计约 $16.7）；无隔离时跨机器不可比，属于「证据质量」债而非功能债。DIRECT（成本来自结果文档表格）
- 参考仓自身也在 2027-01-01 当天有提交，数字快照会持续漂移；本文件所有计数以 2027-01-01 克隆为准。DIRECT

### 2.5 产品与用户体验现状

中文优先、双语文档与站点齐（42 路由 + 可访问性验收），产品叙事清晰（「一句话进去，成品出来」）；安装面 72 应用；技能自带 `/100x-*` 12 模式。参考仓走「34 技能全集 + 14 宿主 + 多 marketplace」的广度路线，主项目走深度与证明路线——两者是产品形态差异，不是缺陷。INFERENCE

### 2.6 已确认事实与推断的区分

- 已确认（DIRECT）：2.1 全部条目、2.3 第 1/2/3/5 条、2.2 全部条目。
- 推断（INFERENCE）：2.3 第 4 条缺口判定、2.5 产品形态对照。
- 未验证（UNVERIFIED）：2.3 第 6 条、主项目 workflow 的 action pin 细节、marketplace 上架现状。

---

## 3. 参考仓库亮点提炼

### 3.1 按模块的亮点

**M1 技能核心环（34 技能）**
- 一条闭环：`ce-ideate → ce-brainstorm → ce-plan → ce-work → ce-compound`，其余 29 个技能是锚点/维护器/按需工具（`docs/guides/README.md`「The compound-engineering core loop」图与两张分类表）。DIRECT
- 每个 SKILL.md 有「Outcome / Done」完成契约段与显式输出合同（如 `ce-plan` 的 Direct / Chat brief / Durable 三档输出合同，`skills/ce-plan/SKILL.md`）。DIRECT
- 交互法明确：一次只问一个问题、用宿主阻塞式提问工具、没有工具就渲染编号选项（`skills/ce-plan/SKILL.md`「Interaction Method」）。DIRECT

**M2 ce-compound + docs/solutions**
- 「最便宜的持久形式」：一个教训先写成 test 或 lint 规则，其次编码规范，最后才是 `docs/solutions/` 学习文档；带 durable bar 反事实判定块（`skills/ce-compound/SKILL.md` 第 1–50 行；`<!-- ce-durable-bar:start -->` 标记块，且被 `tests/durable-bar-parity.test.ts` 做跨文件一致性测试）。DIRECT
- 知识库有 8 个分类、86 篇，skill-design 54 篇（`docs/solutions/skill-design/*` 文件名即结论，如 `size-driven-skill-restructure.md`、`requested-vs-verified-model-identity.md`、`codex-login-shell-bypasses-path-shimmed-eval-fakes.md`）。DIRECT
- Refresh 模式会审计已有学习条目的过期/重叠并开 PR（`skills/ce-compound/SKILL.md`「Choosing the job」）。DIRECT

**M3 skill-eval-cell（行为评测矩阵）**
- 用 PATH 上已有宿主 CLI 跑同一 prompt（claude / codex / agy 或 grok / opencode），不接额外 API key（`tests/skill-eval-cell/README.md` 首段）。DIRECT
- **宿主隔离语义**：Claude 加 `--setting-sources project,local` 且设 `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`；Codex 用私有 `CODEX_HOME`（`auth.json` 用符号链接写透、不复制密钥），通过私有 config 逐个禁用 `~/.agents/skills` 的 SKILL.md；`--read-only` 是真边界（Codex 去掉 `--dangerously-bypass-approvals-and-sandbox`，Claude 用 allowedTools + disallowedTools 组合）——逐条写进 README。DIRECT
- pack / judge / converse（persona 多轮）/ grade / regrade：盲评、匿名 id、cell 路径脱敏；`--model` 按宿主钉模型、`--tier frontier|floor` 按 `models.ts` 钉档；**记录的是 requested model，服务端实际模型不捕获**——这一区别被写成一篇 solution（`requested-vs-verified-model-identity.md`）。DIRECT
- 可复现性：每次调用要求新 `--out` 目录，记录输入与证据指纹；pack 冻结场景标准与 grader 哈希；regrade 默认用当前标准重评并保留原评。DIRECT
- 边界清晰：确定性检查进 `bun test`/CI，行为评测只做 PR 证据，不冒充 CI（README「Judged conversation evals」—「Results are PR evidence... Not part of bun test or CI」）。DIRECT

**M4 技能约定静态测试**
- `tests/skill-conventions.test.ts` 把 AGENTS.md 的两条规则（自包含、引用完整性）编码成测试：技能不得引用自身目录树之外的文件；技能 markdown 提到的每个本技能路径必须在盘。DIRECT（文件头注释 4 组规则）
- `codex-skill-prompt-budget.test.ts` 给 Codex 宿主一个 prompt 预算。DIRECT（文件名与 package.json 的 `test:skill-guards`）

**M5 多宿主分发**
- 每宿主有独立 spec 文档（`docs/specs/*.md`），Claude/Cursor 有 marketplace.json，版本 3.43.0 在 package.json + 各 plugin.json 同步，由 release-please `extra-files` 维护。DIRECT
- OpenCode 是真插件代码（`.opencode/plugins/compound-engineering.js` 146 行），Pi 是扩展（`.pi/extensions/compound-engineering.ts`），根 `index.js` 重导出。DIRECT

**M6 compound.yaml 智能体贡献契约**
- 机器可读的「欢迎什么工作」：`welcome.start_here` 七步、`work` 四类（bugs/docs/speed/dependencies）各自 `must`（tests pass / issue linked / proof / measure）、`checked_by: repository`、`open_to: team 3 天 / anyone 7 天`、`not_listed: refused`、`rules`（off_limits 不含新技能/版本/CHANGELOG/CI 权限/密钥；security 永不进 PR；strangers 不自动合并；evidence 仓库查；silence 永不是 yes；conflicts 从严；counts 只认 main）。DIRECT

**M7–M14（局部）**
- release-please 多组件（主插件 + claude marketplace + cursor marketplace）各带 CHANGELOG；`release:preview/validate/sync-metadata` 脚本。DIRECT
- `ci-scope.ts`：按变更文件选专门 job；未知路径或证据不可得 → 全量（`scripts/ci-scope.ts:15-25`）。DIRECT
- `run-tests.ts`：只对「全是 TimeoutError」的失败做一次全新进程串行重跑，理由写死为 bun 的已知缺陷（oven-sh/bun#34069），断言失败绝不重跑（文件头注释）。DIRECT
- `docs-audit` job 用 `compound audit` 扫 `docs/solutions/` 漂移，刻意留在 `bun test` 之外（`AGENTS.md`「CI and Quality Gates」）。DIRECT
- `AGENTS.md` 的「Validating Agent and Skill Changes」把「插件技能在会话开始缓存，改完 prose 要在新 agent 里注入当前磁盘内容来测」写成规则——这是技能作者最常踩的坑。DIRECT

### 3.2 共性工程优点

- 规则写进测试，不靠人记：AGENTS.md 的每条约定几乎都有对应测试文件（约定 → 测试 → CI 的闭环）。DIRECT
- 每个「为什么」都落成 `docs/solutions/` 的一篇：flaky 重跑、模型身份、eval 隔离、技能尺寸重构都有出处。DIRECT
- 确定性与非确定性分层：机械检查进 CI，行为评测只作 PR 证据。DIRECT
- 版本与元数据单一来源：release-please 同步 package.json / 各 plugin.json / marketplace。

### 3.3 对主项目最有价值的部分

1. M3 的隔离与记录口径（可直接映射到 `evals/agentic/runners/claude.mjs` 与结果文档）。DIRECT
2. M2 的 durable bar 反事实与「最便宜持久形式」判定（可 3 行写进主项目 `.agent/memory` 的写入规范）。DIRECT
3. M6 的机器可读贡献契约（作为 P2 可选项）。DIRECT

### 3.4 适用前提与不应照搬的内容

- 适用前提：宿主 CLI 已在本机 PATH 且允许计费调用；主项目 `evals/agentic` 已具备 runner 抽象与 selftest，改造成本低。
- 不应照搬：34 篇技能 prose 与 365 篇 references（Every 的文本资产，且是英文、面向他们自己的产品叙事）；Jekyll 站（主项目站点更强）；acpx 合约（无该依赖）；release-please 整套（主项目 release.yml 已强，换装收益低）。
- 许可证注意：MIT 允许复用，但纯文本资产照抄无意义且有风格错位风险；只提取机制。

---

## 4. 差距分析（主项目 vs 参考仓库）

| 层 | 差距 | 主项目现状（证据） | 参考仓做法（证据） | 差距性质 | 置信度 |
|---|---|---|---|---|---|
| 功能 | 行为级技能评测缺失 | 只有结果基准 3 任务（`evals/agentic`）；bakeoff 阻塞（`project_specs.md` P3-002） | skill-eval-cell：pack/judge/converse/regrade，多宿主（`tests/skill-eval-cell/README.md`） | 真差距 | DIRECT |
| 功能 | 评测环境不隔离操作者配置 | `runners/claude.mjs` 无隔离参数；结果文档自认「同操作者全局 CLAUDE.md」 | Claude `--setting-sources project,local` + `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`；Codex 私有 CODEX_HOME（README） | 真差距（证据质量） | DIRECT |
| 功能 | 评测未记录 requested model / effort | effort 未钉；model 来自 CLI 自报（`runner.mjs:34-41`、结果文档） | `--model` 按宿主钉、`--tier` 按档；requested vs served 区别成文（`requested-vs-verified-model-identity.md`） | 真差距 | DIRECT |
| 功能 | 学习沉淀无 durable bar 口径 | `.agent/memory/` 8 文件 + 归档计划 + decisions.mjs，但无「最便宜持久形式」与反事实 | `ce-compound` durable bar 块 + refresh 审计 | 半差距 | INFERENCE |
| 功能 | 无机器可读贡献契约 | AGENTS.md + CONTRIBUTING.md（人读） | `compound.yaml`（agent 读，含 refused 语义） | 可选增强 | DIRECT |
| 架构 | 宿主分发形态不同 | 72 应用安装器（symlink）+ 5 manifest + plugins/100x 构建副本 | 14 宿主、10 份宿主 spec、多 marketplace + 运行时插件代码 | 各有取舍（主项目安装面更广，参考仓上架面更宽） | DIRECT |
| 架构 | 技能正文的完成契约 | 主项目 SKILL.md 有严格 router/预算/引用校验 | 参考仓每技能有 Outcome/Done 段 + 输出合同（ce-plan） | 思想可借（主项目部分有） | INFERENCE |
| 工程 | 约定→测试闭环 | 主项目 `validate` 静态校验更严（行数/预算/孤儿/二跳） | 参考仓 `skill-conventions.test.ts` 自包含/引用完整性；prompt 预算 | 大体等价，互有胜负 | DIRECT |
| 工程 | 测试 runner 抗 flake 口径 | `scripts/test-fast.mjs`、`test-select.mjs`（主项目有选择器） | `run-tests.ts` 仅 TimeoutError-only 重跑，理由成文 | 参考口径可借（小） | DIRECT |
| 性能 | CI 成本选择 | 主项目有 `test-select.mjs`（test:changed） | `ci-scope.ts` + `test-scope.ts`（未知→全量） | 已等价 | DIRECT |
| 安全 | 供应链 | 主项目 release.yml 有 SHA-256 + attestation；scorecard/fuzz 门禁；action pin 状态 UNVERIFIED | actions pin 到 commit SHA（如 checkout `3d3c42e5`）；claude-code 版本 pin；acpx floor/ceiling | 需一项只读核对（未验证，不下结论） | UNVERIFIED |
| 运维 | 版本发布自动化 | 手工 CHANGELOG + release-check/pin 脚本 | release-please 多组件自动 PR + 三份 CHANGELOG | 形态差异，收益低 | DIRECT |
| 测试/UX | 真实用户路径验证 | 站点 E2E 40/40 + axe + Lighthouse（`workflow_status.md`） | Jekyll 站 + 3 个 Ruby 测试 | 主项目更强 | DIRECT |
| 文档 | 每技能一页用户指南 | 主项目文档以产品为单位（cookbook/examples/recipes）；无 per-skill guide 页 | `docs/guides/<skill>.md` 37 页 | 形态差异（技能数 13 vs 34） | DIRECT |
| 产品 | 产品覆盖广度 | 1 产品 + 12 模式 | 34 技能全生命周期 + 14 宿主 + marketplace | 定位差异，不是缺陷 | INFERENCE |

---

## 5. 可迁移 / 半可迁移 / 不建议迁移

| 项 | 分类 | 原因 | 证据 | 预期收益 | 实施成本 | 风险 | 主项目适配方式 | 最小实验 | 复用方式 |
|---|---|---|---|---|---|---|---|---|---|
| 评测宿主隔离参数 | 可迁移 | 主项目 runner 缺隔离，结果依赖操作者配置 | `runners/claude.mjs:17-22` vs eval-cell README | 评测证据跨机器可比、可复现 | 低（runner 加 env/flags + 结果文档记录） | L1；改变被测环境可能使旧数字不可直接续比 | `claude.mjs` 用 `--setting-sources project,local`、清 `CLAUDECODE`、设 `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`（参照 eval-cell 清单），由环境变量可关闭 | `--selftest` + 1 次小规模真跑（付费，需批准） | 仅参考设计，重写为主项目风格 |
| requested model / effort 记录 | 可迁移 | 结果文档自认 effort 未钉、模型只有自报 | `results/2027-01-01-claude.md` | 结果可解释、可复跑 | 低（记录字段 + 文档口径） | L1 | 结果 json 记录 requested model/effort/CLI 版本；沿用 CLI init 自报并标注「自报≠verified」 | 一次 dry 解析自检（零模型） | 仅参考设计 |
| durable bar 反事实 + 最便宜持久形式 | 半可迁移 | 主项目有记忆体系但无此判定 | `.agent/memory/`、`skills/ce-compound/SKILL.md` | 记忆条目更少更值钱、少写重复学习 | 低（在 `.agent/rules.md` 或记忆写入规范加 3–5 行口径） | L1 | 写进 `.agent/rules.md` §1 或 `.agent/memory/index.md` 头部；不搬 ce-compound 全文 | 无（文档口径） | 仅参考设计 |
| 行为级技能评测骨架（pack/judge/converse） | 半可迁移 | 主项目已有 runner 抽象与 selftest，但行为层要新建场景与人设 rubrics | `tests/skill-eval-cell/`、`evals/agentic/` | v0.3.0 bakeoff 可落地 | 中（场景 + rubric + 盲评流程） | L2；依赖付费 CLI 调用（需单独批准预算） | 先在 `evals/agentic` 加「conversation 模式」或独立 `evals/skill/`，不做多宿主矩阵，先单宿主 | 用 fake runner 跑通打包/评分/脱敏管线（零模型） | 仅参考设计 |
| compound.yaml 式贡献契约 | 半可迁移 | 仓库目前未对外招募智能体贡献；契约有明确收益才值得写 | `compound.yaml` | 外部 agent 贡献可裁决（refused 语义） | 低 | L1 | 未来把 `CONTRIBUTING.md` 的硬规则镜像为机器可读 YAML 并在 AGENTS.md 指向 | 无 | 仅参考设计 |
| run-tests 的 TimeoutError-only 重跑口径 | 半可迁移 | 主项目用 node --test，非 bun；只借「重跑判据」 | `scripts/run-tests.ts` 头注释 | 抗 flake 且不掩盖真失败 | 低 | L1 | 只在 `test-fast.mjs` 需要时套用「仅超时类失败重跑一次、断言失败永不重跑」 | 无 | 仅参考设计 |
| 每技能用户指南页 | 半可迁移 | 主项目 13 技能、文档以产品为单位；扩到 34 技能才有规模收益 | `docs/guides/` | 用户可按技能查 | 中 | L1 | 暂不做；如做由生成器产出，避免手写漂移 | — | 仅参考设计 |
| 技能核心环输出合同（Direct/Chat/Durable 三档） | 半可迁移 | 主项目 100x 已有成型的流水线与评审轮 | `skills/ce-plan/SKILL.md` | 小任务不重流程 | 中 | L2（动 SKILL.md 即动产品行为） | 仅作思想：检查主项目路由是否已有等价「小活别走全流程」分支 | 核对现有 SKILL.md 是否有等价分流 | 仅参考设计 |
| 34 技能 prose / 365 references / docs/solutions 文本 | 不建议迁移 | 他方文本资产，英文产品叙事不同；照抄违反风格与去品牌方向 | `skills/`、`docs/solutions/` | — | — | — | — | — | 只作分析材料 |
| Jekyll 站 | 不建议迁移 | 主项目 Astro 站 + 42 路由 + E2E 40 + axe + Lighthouse 更强 | `site/`、`workflow_status.md` | — | — | — | — | — | — |
| acpx 合约/pin | 不建议迁移 | 主项目无 acpx 依赖 | `scripts/test-acpx-contract.ts` | — | — | — | — | — | — |
| release-please 多组件 | 不建议迁移（当前） | 主项目 release.yml 已带 attestation；换装收益低于迁移成本 | `release-please-config.json`、`release.yml` | — | — | — | 若未来 marketplace 多组件要求同步，再单独评估 | — | — |

---

## 6. 优先级优化路线图与从 P0 到全部完成的计划

### 6.1 分级原则

- P0：影响安全、稳定性、数据正确性或核心用户路径。
- P1：明显提升质量、性能、可维护性、扩展性或用户体验。
- P2：非当前阶段必须的增强。

### 6.2 结论先行

- **未发现 P0**：主项目 2026-12-28 台账为 110 holds + 4 waived、`verify status` exit 0（`project_specs.md` 记录）；20261230 指南确认「没有 P0，也没有 P1」。本轮没有找到推翻该结论的新证据。
- **P1 两项**（都是评测证据质量，不动产品行为）：P1-1 评测宿主隔离；P1-2 评测 requested model / effort 记录。
- **P2 四项**（可选增强，默认不做）：P2-1 durable bar 口径入册；P2-2 行为级技能评测骨架；P2-3 compound.yaml 式贡献契约；P2-4 每技能指南页（仅在技能扩容时）。

### 6.3 P1 明细

| ID | 做什么 | 为什么做 | 涉及模块 | 前置依赖 | 预期收益 | 风险 | 数据迁移 | 兼容性影响 | 验证方式 | 回滚方向 |
|---|---|---|---|---|---|---|---|---|---|---|
| P1-1 | `evals/agentic/runners/claude.mjs` 加隔离：默认传 `--setting-sources project,local`（或等价参数）、`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`、清 `CLAUDECODE`；提供环境变量开关以便对旧口径做对照 | 当前 `claude -p` 会加载操作者全局 `~/.claude/CLAUDE.md`、全局技能/settings（结果文档自认）；参考仓 skill-eval-cell 的隔离清单证明这是可解且必须解的口径 | `evals/agentic/runners/claude.mjs`、`evals/agentic/README.md`、`evals/agentic/results/*.md` 的「环境」段 | 无 | 评测结果不再依赖操作者机器状态；可跨机器复跑对比 | L1（局部、可逆） | 无 | 改后新旧数字不是同一口径，结果文档要标「隔离后」；旧结果保留不复写 | `node evals/agentic/run.mjs --selftest`（零模型）；`node --test test/agentic-benchmark.test.mjs`；一次小规模真跑仅在用户批准预算后 | revert 单文件改动即可 |
| P1-2 | 结果记录补 requested model / effort / CLI 版本字段；README 限制段写「CLI 自报的 model 不是服务端验证过的」；不钉模型时显式写「默认」 | 2027-01-01 结果文档写「effort 未显式钉」「模型来自 runner 摘要」；无法区分请求与实得模型会让跨模型对比失真 | `runners/claude.mjs`（透传 `--model`/effort 形参或读 `AGENTIC_CLAUDE_ARGS`）、`README.md`、`score.mjs`（如入 json 汇总） | 无 | 结果可解释、可复跑、跨模型可比 | L1 | 无 | 旧结果文件没有新字段时显示 n/a（沿用 `x100` 字段先例） | 同上 selftest + agentic-benchmark 测试；解析逻辑用 fixture JSON 断言 | 单文件 revert |

### 6.4 P2 明细（默认不立项，等用户点名）

| ID | 做什么 | 为什么 | 涉及模块 | 风险 | 备注 |
|---|---|---|---|---|---|
| P2-1 | 把 durable bar 反事实与「最便宜持久形式」写进 `.agent/rules.md` §1（3–5 行） | 让 `.agent/memory/` 的条目更少更值钱；参考 `ce-compound` 判定块 | `.agent/rules.md`、`.agent/memory/index.md` | L1 | 纯文档口径，可在任何 P1 批里附带；不抄原文，按主项目口吻写 |
| P2-2 | 行为级技能评测骨架（先单宿主，fake runner 打通 pack/评分/脱敏）；对应 v0.3.0 bakeoff | 主项目只有结果基准；行为层是参考仓最成熟的评测形态 | 新建 `evals/skill/`（或扩展 `evals/agentic`）、相关测试 | L2；真跑付费需单独批准 | 先零模型管线+yaml rubric 盲评流程；多宿主矩阵不做 |
| P2-3 | `compound.yaml` 式贡献契约镜像 `CONTRIBUTING.md` 硬规则 | 对外招募智能体贡献时才有判定价值 | 根目录新 YAML + `AGENTS.md` 指针 | L1 | 约 30 行 YAML；`refused`/`silence never yes` 语义照搬设计 |
| P2-4 | 每技能用户指南页生成器 | 只在技能数显著扩容（例如 20+）时才值 | `docs/guides/` 或站点页 | L1 | 默认不做 |

### 6.5 端到端批次计划（Phase A → 全部完成）· Phase B 完成后更新

| 阶段/批次 | 优先级 | 目标 | 依赖 | 涉及模块 | 验收标准 | 回滚方式 | 状态 |
|---|---|---|---|---|---|---|---|
| Phase A | P0 | 分析、对标、差距、路线图（本文件） | — | 只读两个仓库 | 九部分 + 附录落盘；停审批门 | 不修改源码 | DONE（2027-01-01） |
| B0 | 审批 | 用户确认实施范围 | Phase A | — | AskUserQuestion 4 项答案 | 不进入 B | DONE：P1 + 全部 P2；真跑完整一轮（≈$16.7）；分支 `feat/compound-eval-isolation`；工作区 仓库内 `.worktrees/` |
| B-P1-1 | P1 | 评测宿主隔离 | B0 | `evals/agentic/runners/claude.mjs`、`evals/agentic/run.mjs`、README、`test/agentic-benchmark.test.mjs` | `planInvocation`/staging/srcLoc-skip 测试 + smoke | 单文件 revert | DONE（`1c520b2`） |
| B-P1-2 | P1 | requested model / effort / CLI 版本 / settingSources / stagedSkills 记录 | B0 | 同上 | runner 字段实测（smoke + 18 run） | 单文件 revert | DONE（`1c520b2`） |
| B-P1-close | P1 | 收尾回归：agentic 9/9、守护 51/51、lint、validate、validate --prose、test:fast 1176/1123/0/53 | B-P1-1、B-P1-2 | — | 全绿（附录 E） | — | DONE（未跑独立 Critic，披露在附录 F/对接文档 §10） |
| B-P2-1 | P2 | durable bar 口径入 `.agent/rules.md` §1 第 6 条 | B0 | `.agent/rules.md` | 文档口径（validate --prose ok） | revert | DONE（`933d972`） |
| B-P2-2 | P2 | 行为级技能评测骨架 `evals/skill` | B0 | `evals/skill/`、`test/skill-eval.test.mjs` | `--selftest` + 2 tests | 删除目录 | DONE（`1c520b2`） |
| B-P2-3 | P2 | `contributing.yaml` 贡献契约 + AGENTS.md 指针 | B0 | 根 YAML、`AGENTS.md` | 文件在盘（无防漂移测试，披露） | revert | DONE（`933d972`） |
| B-P2-4 | P2 | 每技能指南页 `docs/skills/`（13+1） | B0 | `scripts/skill-guides.mjs`、`docs/skills/`、`package.json`、`test/skill-guides.test.mjs` | `--check` + 2 tests | revert | DONE（`933d972`） |
| 真跑 | — | 隔离口径完整一轮 18 run + 2 smoke | B-P1-1/2 | `evals/agentic/results/2027-01-01-claude-isolated*` | 18 run 全部出数；compare 输出；花费 ≤ 预算 | — | DONE（数字见附录 E） |
| 对接合并文档 | — | `分支对接合并/feat-compound-eval-isolation对接合并文档.md` | 全部 | 本文件 | 10 章 + §0/§0.5 + 附录 | — | DONE（`f4cabd6`，后更新） |
| 同步 main 两次（`b2328ff`、`2fa429b`） | — | 第一次合入 317ad35：解 README 冲突、重生成 docs/skills（14 技能）、当时自修 token 红、重建 plugins；第二次合入 d4ff32d：两个 SKILL.md 冲突取 main 版（main 自修 5516b50）→ skills/plugins 零 diff | 撰写期间 main 多次前进 | `evals/agentic/README.md`、`docs/skills/` | validate ok + 14 skills + 68/68 + test:fast 1212/1159/0/53 | revert `2fa429b` | DONE |
| 合并 | — | 用户说「合并」→ merge --no-ff → 复跑门禁 → push | 用户指令 | main | 门禁全绿 + push | `git revert -m 1 75d4390` | DONE（2027-01-02：预演对 main `01c9aed` 树 `288d59e7` exit 0 → merge `75d4390` → 门禁全绿 → push；worktree 与分支已删） |

规则：P0 未闭环不得跳过做 P2（本项目无 P0，直接以 B0 为门）；任何批次不混无关重构；每批可独立验证与回滚。

---

## 7. 全栈实施方案

（本仓库无服务端运行时；按代码域映射。）

- **前端/站点**：本路线图不动站点。结论：参考仓 Jekyll 站不迁移，主项目 Astro 站验证面已更强（`workflow_status.md` A-01..A-12）。
- **后端/CLI**：本路线图不动 `lib/` 与 `bin/`（P1 只触及 `evals/agentic/`）。
- **数据层**：不变更 `verify/ledger.tsv`、`.agent/memory/`（P2-1 若获批只是文档追加）。
- **接口层**：若 P1-2 加 `--model` 透传，接口是环境变量 `AGENTIC_CLAUDE_ARGS` 与 runner CLI 参数，不新增命令。
- **配置管理**：P1-1 的隔离开关沿用环境变量（与 `AGENTIC_PREFIX`/`AGENTIC_CLAUDE_ARGS` 同风格），不引入 config 文件。
- **日志与监控**：结果 json 增加字段（requested model / effort / cliVersion），沿用 `runner` 字段结构；不进 CI 门禁。
- **测试策略**：`--selftest` 零模型自检 + `test/agentic-benchmark.test.mjs`（假 runner 端到端）为主验证；真跑只作方向性证据并标付费与 n。参考仓的分层口径：确定性检查进 CI，行为评测不进 CI。
- **部署与运维**：不动 workflows；`release.yml` 保持现状。
- **产品与用户体验**：本路线图对终端用户不可见（只改评测证据质量）。
- **实施批次与依赖顺序**：B0 → B-P1-1 → B-P1-2 → B-P1-close →（可选）B-P2-* → 最终验收。

---

## 8. 实施授权状态

- Phase A 时点：`ANALYSIS_ONLY`，未授权修改任何文件。
- **Phase B 授权（2027-01-01，AskUserQuestion）**：范围 = P1-1、P1-2、P2-1、P2-2、P2-3、P2-4 全部；真跑 = 完整一轮（≈$16.7）；分支 `feat/compound-eval-isolation`；工作区 仓库内 `.worktrees/`。
- **执行结果**：以上全部在分支上完成并本地验收（提交 `1c520b2`、`933d972`、结果/状态文件 commit、对接文档 commit；见 §0 / 附录 D）。**2027-01-02 用户明示「合并」后已合并（merge `75d4390`）并 push origin/main，worktree 与分支已删。**
- 未授权且未做的事项：`skills/` 产品文本修改、`lib/`/`bin/` CLI 修改、站点修改、verify 台账修改、版本 bump、任何 push/部署/发布。旧结果文件未改。
- 需用户单独批准才执行的事项（本分支已获批的除外）：任何新的付费评测运行（本轮额度已用完：18 run + 2 smoke）、任何合并/推送动作、任何涉及产品行为的修改。

---

## 9. 需要用户补充的信息

| # | 问题 | 为什么需要 | 不提供会影响什么 | 可否用临时假设继续 | 建议默认 |
|---|---|---|---|---|---|
| Q1 | 是否批准 B-P1-1 / B-P1-2 实施范围（含或不含 P2-1） | Phase B 的前提是用户明确批准具体批次 | 不批准则停在审批门，Phase A 结论已可用 | 可以：默认假设「先不批，仅保留报告」 | 批准 B-P1-1 + B-P1-2（L1，可逆） |
| Q2 | 若批准，是否同时批准一次隔离后的小规模真跑（约 3 任务 × 2 臂 × 1 次 ≈ $3–6；或保持 0 预算只做 selftest） | 真跑是付费外部调用，红线要求单独批准 | 不批则只交付代码与零模型验证，新口径数字留待用户自跑 | 可以：默认 0 预算 | 0 预算，只做 selftest + 单测 |
| Q3 | 是否要把「行为级技能评测（P2-2）」排进 v0.3.0 bakeoff 方向 | 决定 P2 是否立项 | 不影响 P1；P2 保持 backlog | 可以 | 暂不立项，等 v0.3.0 排期 |

---

## 附录 A：Evidence Ledger

| Claim | Evidence | Type | Confidence |
|---|---|---|---|
| 主项目 = 100x-engineer-skill v0.2.3，Node ≥22，MIT，main @ 8f80c35 | `package.json`；`git branch --show-current`；`git log --oneline -3` | DIRECT | 高 |
| 主项目 skills 13 目录；100x 43 文件；模式技能各 2 文件（SKILL.md + agents/openai.yaml） | `ls skills/*`、`find skills -type f`、`find skills/100x-cook -type f` | DIRECT | 高 |
| 主项目 lib 106 文件、lib/commands 31 个、test 95 个 `*.test.mjs`、verify/ledger.tsv 115 数据行 | `find lib -type f \| wc -l` 等计数 | DIRECT | 高 |
| 主项目 validate 已检查 reference-missing / link-missing / reference-orphan / reference-depth / 行数预算 / 上下文预算 / spec-escape | `lib/validate.mjs:15,89,96,101,104-112`、`lib/context-budget.mjs` 引用 | DIRECT | 高 |
| 主项目 evals/agentic 3 任务、claude runner 无隔离参数、结果自认「同操作者全局 CLAUDE.md」、effort 未钉 | `evals/agentic/README.md`；`evals/agentic/runners/claude.mjs:17-41`；`evals/agentic/results/2027-01-01-claude.md` | DIRECT | 高 |
| 主项目评测成本：2027-01-01 一轮 18 run 合计 baseline $8.39 + 100x $8.30 | `results/2027-01-01-claude.md` 表格 | DIRECT | 高 |
| 主项目安装面 72 个应用，生成自 lib/apps.mjs | `docs/harnesses.md` 头部 | DIRECT | 高 |
| 主项目既有台账：110 holds + 4 waived；1278 tests（2026-12-28 记录） | `project_specs.md`「执行结果（2026-12-28）」节 | DIRECT（记录值，未重跑） | 中（时效） |
| 主项目 release.yml = tag→npm pack→SHA-256→attestation | `.github/workflows/release.yml` 头部注释与步骤 | DIRECT | 高 |
| 参考仓 commit 8a3dd333…（main，2027-01-01），浅克隆 depth 1，MIT | `git log -1`；`LICENSE` | DIRECT | 高 |
| 参考仓 2480 文件（md 1177 / js 368 / ts 338 / json 265 / yaml 68 / py 47 / sh 27 …） | `find . -type f -not -path "./.git/*"` 计数与扩展名统计 | DIRECT | 高 |
| 参考仓 34 技能；SKILL.md 合计 2119 行；references 365 个 md；技能内脚本 62 个 | 目录计数命令输出 | DIRECT | 高 |
| 参考仓 tests 186 个 `*.test.ts`；tests 下总文件 1532 | `find tests -name "*.test.ts" \| wc -l` 等 | DIRECT | 高 |
| 参考仓 docs/solutions 86 篇、skill-design 54 篇、8 分类 | 分类计数输出 | DIRECT | 高 |
| 参考仓 docs/guides 37 页、docs/specs 10 份 | `ls` 输出 | DIRECT | 高 |
| 参考仓 ci.yml 8 个 job；release-please 多组件配置；6 个 workflow | `grep -n "^  [a-z-]*:" ci.yml`；`release-please-config.json` | DIRECT | 高 |
| 参考仓隔离清单（Claude `--setting-sources project,local` + auto memory 关；Codex 私有 CODEX_HOME；read-only 边界；requested vs served model） | `tests/skill-eval-cell/README.md`；`docs/solutions/skill-design/requested-vs-verified-model-identity.md`（文件名） | DIRECT | 高 |
| 参考仓 ce-compound durable bar 块与「最便宜持久形式」 | `skills/ce-compound/SKILL.md:1-50`；`durable-bar-parity` 测试文件名 | DIRECT | 高 |
| 参考仓 compound.yaml 契约结构（start_here 7 步 / work 4 类 / must / checked_by / open_to / rules） | `compound.yaml` 全文 | DIRECT | 高 |
| 参考仓 opencode 插件 146 行、pi 扩展 12 行、index.js 重导出 | `wc -l`；`index.js` | DIRECT | 高 |
| 参考仓 run-tests.ts 仅 TimeoutError-only 重跑（bun#34069） | `scripts/run-tests.ts` 头注释 | DIRECT | 高 |
| 参考仓 acpx 合约输入集合与 ci-scope 逻辑 | `scripts/ci-scope.ts:4-25` | DIRECT | 高 |
| 主项目「无行为级技能评测」 | `evals/agentic/README.md` 全文仅结果基准；`project_specs.md` v0.3.0 阻塞记录 | DIRECT（对现有文件的观察）/ 缺口判定 INFERENCE | 中 |
| 主项目「学习沉淀无 durable bar 口径」 | `.agent/memory/` 8 文件在盘、`skills/` 无对应段 | INFERENCE | 中 |
| 主项目 actions 是否按 SHA pin | 未核对 workflow 引用 | UNVERIFIED | — |

## 附录 B：Decisions and Assumptions

- 已确认事实：主项目与参考仓同属 Agent 技能插件品类；主项目静态校验与验证台账更强，参考仓行为评测与知识沉淀环更成熟；主项目评测 runner 缺隔离是当前最实的差距。
- 当前假设：
  1. 主项目「v0.3.0 bakeoff+benchmark」仍是下一步方向（`project_specs.md` 记录）。
  2. 参考仓数字快照以 2027-01-01 克隆为准；此后上游变化不在本文件范围。
  3. 评测隔离改动不改变产品行为，只改变证据口径。
- 架构决策（本轮 Phase A 内）：领域关键词取 `Compound`；评分六维等权；不启动子 Agent，由协调者直接 file:line 取证（披露见附录 F）；不动其他 15 个指南文件。
- 被否决的方案及原因：
  - 早已存在主项目的「下一步改进指南」体系（20261228/20261230/20270101）——本报告不与它们合并，也不重复它们已闭环的项（它们闭环的是台账/README/CI/站点，与本次评测证据面不重叠）。
  - 把 34 技能全文对比逐技能展开——超出 Phase A 需要，且文本资产只作分析材料。
  - 迁移 Jekyll 站 / release-please / acpx 合约——收益低于成本或依赖不存在。

## 附录 C：Risks and Blockers

| 风险 | 等级 | 触发条件 | 影响范围 | 缓解方式 | 需用户确认 |
|---|---|---|---|---|---|
| 浅克隆遗漏历史决策 | 低 | 需要版本演化/回退对比时 | 参考仓凡「为什么引入」的判断 | 需要时再深克隆；本轮结论均基于当前树的事实 | 否 |
| 参考仓当天仍有提交，数字漂移 | 低 | 上游 main 前进 | 文件/技能计数 | 本文件已锁定 commit 哈希；复核时重跑计数命令 | 否 |
| 主项目评测旧结果与新口径不可续比 | 低 | P1-1 实施后 | `evals/agentic/results/*` | 结果文档标「隔离前/后」；旧 json 保留不动 | 否（P1 实施时说明） |
| 真跑评测产生付费调用 | 中 | P1 实施后执行真实 `claude -p` | 费用（历史一轮 ≈$16.7） | 默认 0 预算：只跑 selftest；真跑需单独批准 | 是（Q2） |
| 未验证项被误读为结论（actions pin 等） | 低 | 读者引用 §4 安全行 | 结论可信度 | 已标 UNVERIFIED；不做推论 | 否 |

无阻塞项（BLOCKED）：无。参考仓库可达、克隆成功、主项目可读。

## 附录 D：Implementation Batches（Phase B 完成后）

| 批次 | 优先级 | 文件范围 | 风险 | 回滚 | 状态 |
|---|---|---|---|---|---|
| B-P1-1 评测宿主隔离 | P1 | `evals/agentic/runners/claude.mjs`、`evals/agentic/run.mjs`、`evals/agentic/README.md` | L1 | 单文件 revert | DONE（`1c520b2`） |
| B-P1-2 记录口径 | P1 | 同上 + `test/agentic-benchmark.test.mjs` | L1 | 单文件 revert | DONE（`1c520b2`） |
| B-P1-close 回归（未跑 Critic） | P1 | — | — | — | DONE（附录 E；Critic 未跑，附录 F 披露） |
| B-P2-1 durable bar 口径入册 | P2 | `.agent/rules.md`（§1 第 6 条） | L1 | revert | DONE（`933d972`） |
| B-P2-2 行为级技能评测骨架 | P2 | `evals/skill/`（run.mjs、scenarios/lonely-word.mjs、README）、`test/skill-eval.test.mjs` | L2→实做 L1（零模型自检） | 删除新目录 | DONE（`1c520b2`）；真评分管线未跑（需外部模型产出 grades） |
| B-P2-3 贡献契约 YAML | P2 | `contributing.yaml` + `AGENTS.md` | L1 | revert | DONE（`933d972`） |
| B-P2-4 每技能指南页 | P2 | `scripts/skill-guides.mjs`、`docs/skills/`（14 文件）、`package.json` scripts、`test/skill-guides.test.mjs` | L1 | revert | DONE（`933d972`） |
| 真跑（隔离口径） | — | `evals/agentic/results/2027-01-01-claude-isolated-{baseline,100x}.json` + `-claude-isolated.md` | — | 删结果文件 | DONE（附录 E） |
| 状态文件 + 对接文档 | — | `Compound参考的结果计划指南.md`、`分支对接合并/feat-compound-eval-isolation对接合并文档.md` | — | revert | DONE（`aa98887`、`f4cabd6`，同步后更新） |
| 同步 main（`b2328ff`、`2fa429b`） | — | 两次：合入 317ad35（解 README 冲突、docs/skills 14 技能、当时自修 token 红、plugins 重建）＋合入 d4ff32d（SKILL.md 冲突取 main 版 → skills/plugins 零 diff） | — | revert `2fa429b` | DONE |

## 附录 E：Validation Matrix

本轮为只读分析；「验证」= 证据采集命令。全部在 2027-01-01 于本机执行。

| Requirement | Validation Method | Actual Command/Action | Result | Evidence |
|---|---|---|---|---|
| 主项目路径/分支确认 | git 命令 | `git branch --show-current`、`git log --oneline -3` | main、8f80c35 | 本文件 §1.1 |
| 主项目清单计数 | 目录计数 | `find lib -type f \| wc -l` 等 | lib 106 / commands 31 / test 95 / ledger 115 行 / skills 13 | §1.1、附录 A |
| 已有指南避让 | ls / git status | `ls \| grep 参考的结果计划指南`、`git status --short` | 15 文件在盘（14 未跟踪），无 Compound* | State File Naming |
| 参考仓克隆与版本 | git | `git clone --depth 1 …`、`git log -1` | 8a3dd333…，main，2027-01-01 | §1.2 |
| 参考仓全量盘点 | 计数 | `find … -type f \| wc -l`、扩展名统计 | 2480 文件；md 1177 / js 368 / ts 338 | §1.2 |
| 参考仓技能/测试/文档盘点 | 计数 | `for d in skills/*/`；`find tests -name "*.test.ts" \| wc -l`；`ls docs/solutions/*/` | 34 技能；186 测试；86 方案（skill-design 54） | §1.2、§3 |
| 关键机制取证 | 读文件 | `head/sed/cat` 读 `ce-compound/SKILL.md`、`skill-eval-cell/README.md`、`compound.yaml`、`ci-scope.ts`、`run-tests.ts`、`AGENTS.md` | 已在 §3 引用 | §3、附录 A |
| 主项目差距取证 | 读文件 | `cat evals/agentic/runners/claude.mjs`、`head results/2027-01-01-claude.md`、`sed -n` 读 `lib/validate.mjs` | 隔离缺失/effort 未钉/校验覆盖确认 | §2.3、§4 |
| 状态文件完整性（Phase A） | 行数 + 九部分标题 | `wc -l` + `grep -n "^## "` 于本文件 | 九部分 + 附录 A–G 标题齐全；无残留占位标记 | 本文件 |
| Phase A 只读取证 | git status | 结束时 `git -c core.quotepath=false status --short` | 当时仅 15 个其他指南未跟踪；tracked 零改动 | 2027-01-01 |
| B-P1-1/2 隔离计划、staging、srcLoc-skip | 测试 | `node --test test/agentic-benchmark.test.mjs` | 9 tests / 9 pass（原 6 + 新 3：隔离计划 5 组断言、staging 拷贝、`.claude/` 不计 srcLoc） | 实跑 2027-01-01 |
| B-P2-2 skill eval 骨架 | 自检 + 测试 | `node evals/skill/run.mjs --selftest`；`node --test test/skill-eval.test.mjs` | selftest 11 行 ok + `selftest ok`；2/2 pass | 实跑 2027-01-01 |
| B-P2-4 指南页 | 生成检查 + 测试 | `npm run guides:check`；`node --test test/skill-guides.test.mjs` | `skill guides ok (13 skills)`；2/2 pass | 实跑 2027-01-01 |
| 守护测试（新 tracked 文件后） | 测试 | `node --test test/no-personal-paths.test.mjs test/lib-mentions.test.mjs test/package.test.mjs test/claude-plugin.test.mjs test/skill-lists.test.mjs test/validate.test.mjs` | 51/51 pass | 实跑 2027-01-01 |
| lint / validate | 命令 | `npx eslint <8 个改动 JS 文件>`；`node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose` | exit 0；`validate ok`；`validate ok. prose lint ok` | 实跑 2027-01-01 |
| 全量 fast 套件 | 命令 | `npm run test:fast`（后台，~386 s） | 1176 tests / 1123 pass / 0 fail / 53 skipped / exit 0 | 实跑 2027-01-01 |
| 隔离口径 smoke ×2（付费，已批） | `--tasks coupon-fix --keep`（1 次伪前缀 + 1 次 `/100x` 臂） | 实跑 | smoke1：前缀被 MSYS 改写未进技能臂（$0.606、6 turns、`settingSources: project,local` 已生效、`stagedSkills: []`）；smoke2：`stagedSkills` 13 项、工作区 `.claude/skills/` 在盘、$0.536、14 turns、pass | 2027-01-01（/tmp 结果 json） |
| 隔离口径完整一轮（付费，已批） | `--repeat 3`，两臂并行 | `node evals/agentic/run.mjs --compare …` | 18/18 run pass；baseline $3.98 / 100x $6.89；compare：geomean 1.03（95% CI 1.00..1.09），wins 0 / losses 1 / p=1.0000；artifacts 0/9 对 0/9；两臂 `settingSources` 全 `project,local`、`cliVersion` 全 `2.1.358 (Claude Code)`、`model` 全 `claude-opus-5`；`stagedSkills` 100x 臂 13×9、baseline 0×9 | `evals/agentic/results/2027-01-01-claude-isolated*.{json,md}` |
| merge-tree 预演 | 命令 | `git merge-tree --write-tree --name-only feat/compound-eval-isolation main` | exit 0、无文件名（零冲突）；OID 与复演见对接文档 §7 | 对接文档 §7 |
| 同步 main（`b2328ff`） | `git merge main`（main = `317ad35`，security-audit 合入） | 冲突 1 处：`evals/agentic/README.md`（已解：main 版五个任务 + 本分支隔离/记录句）；`CHANGELOG.md`、`test/agentic-benchmark.test.mjs` 自动合并 | 完成 | `b2328ff`、对接文档 §7 |
| 同步后修复 | `node scripts/skill-guides.mjs`（14 技能重生成）；`skills/100x/SKILL.md` 4 行瘦身（5040→4987 tokens）；`npm run plugin` | `skill guides ok (14 skills)`；`validate ok`（main@317ad35 自身红已修）；`test/claude-plugin` 13/13 | 通过 | 实跑 2027-01-01 |
| 同步后复验 | 7 文件定向测试；`validate --prose`；`validate-spec`；`agentic --selftest`；全量 `test:fast` | 55/55 pass；`validate ok. prose lint ok`；14 skills Valid；`selftest ok`（5 任务）；`test:fast` 1212 / 1159 pass / 0 fail / 53 skip / 305 s / exit 0（首跑 1 fail = plugins 副本未重建，`npm run plugin` 后复跑全绿） | 通过 | 实跑 2027-01-01 |
| 第二次同步（`2fa429b`）与终态复验 | `git merge main`（main = `d4ff32d`，含 `5516b50` main 自修 router）；两个 SKILL.md 冲突取 main 版 | `git diff main -- skills plugins` 空（skills/plugins 零 diff）；`validate ok`；`skill guides ok (14 skills)`；8 文件定向 68/68 pass；全量 `test:fast` 1212 / 1159 pass / 0 fail / 53 skip / 289642 ms / exit 0 | 通过 | 实跑 2027-01-01 |
| 分支收尾自检 | `git log --oneline`、`git status --short`、`wc -l` | 结束时 | 分支提交见对接文档 §1；`git status` 干净；本文件 496 行 | 2027-01-01 |

Phase B 收尾自检结果：本文件 `wc -l` = 496；`git status` 干净（分支全部改动已提交）；分支提交列表见对接文档 §1。

## 附录 F：Review Findings

- 覆盖限制披露：本轮未启动独立子 Agent；全部深读由协调者直接执行，证据均为 file:line 或命令输出（附录 A 逐条列明）。参考仓单仓 2480 文件已做全量计数盘点，深读聚焦 M1–M6 与 M13 文件；M7/M9/M10/M11 为入口级读取（README/配置/注释），未逐篇读 86 篇 solutions 与 365 篇 references——文本资产不迁移，故不影响结论。
- 未验证项：主项目 workflow 的 action pin 细节、marketplace 上架现状（标 UNVERIFIED，未写入任何结论）。
- Critic/Evaluator：Phase A 无代码修改，无 Critic 轮次；状态文件收尾自检（九部分标题齐全、行数、git status）见上。
- Phase B：未跑独立 Critic 子代理（改动以 L1 为主 + 一次数据回收；如需要可补）。新文件均经定向测试 + 守护测试 + 全量 `test:fast` + validate/--prose + eslint；隔离口径真跑 18 run 全 pass 且 runner 字段自证 `settingSources`/`stagedSkills`。唯一操作坑（Git Bash MSYS 改写 `AGENTIC_PREFIX`）已写进 `evals/agentic/README.md`，并按实记录 smoke1 花销。`evals/skill` 真实评分流程与站点构建未跑（原因见附录 E「未运行的验证」）。同步 main 时发现 main 自带一处红（`skills/100x/SKILL.md` 正文 ≈5040 > 5000 tokens，security-audit 合并引入），第一次同步（`b2328ff`）曾自行瘦身；随后 main 自己修了同一处（`5516b50`，4986 tokens），第二次同步（`2fa429b`）两个 SKILL.md 冲突取 main 版——本分支最终对 `skills/`、`plugins/` 零 diff（过程见对接文档 §7/§10）。
- 剩余风险：见附录 C。

## 附录 G：Next Gate（2027-01-02 已合并收尾）

- 状态：**已合并并推送（全部完成）**——2027-01-02 用户明示「合并」→ 预演对 main `01c9aed` 树 `288d59e7` exit 0 零冲突 → merge `75d4390`（35 文件 +2398/−40）→ 合并后门禁全绿（`test:fast` 1223 / 1170 pass / 0 fail / 53 skip）→ push origin/main → worktree 与分支已删。见 `分支对接合并/feat-compound-eval-isolation对接合并文档.md` §6 合并记录。
- 已授权的都已完成：P1-1、P1-2、P2-1、P2-2、P2-3、P2-4、隔离口径真跑 18 run + 2 smoke、合并与推送、状态文件与台账收尾。
- 后续可选（只读，不产生付费调用）：核对主项目 workflow action pin（消掉 §4 安全行 UNVERIFIED）、深读 `docs/solutions/skill-design` 54 篇、给 `evals/skill` 加更多场景。
- 若阻塞，缺少什么：无阻塞。




