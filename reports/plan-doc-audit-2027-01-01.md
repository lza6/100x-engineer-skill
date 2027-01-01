# 计划文档闭环审计（2027-01-01）

> 依据：主控代理终极提示词 §10（计划文档闭环审计与清理）；SOP `.agent/skills/plan-doc-audit.md`。
> 前序：`reports/plan-doc-audit-2026-12-28.md`（归档 5 份）、`2026-12-29.md` + 12-30 用户拍板（归档删除 `docs/计划书/下一步改进指南.md`）、`2026-12-31.md`（无文档可删）。

## 1. 扫描范围与方法

- 已跟踪 md：`git -c core.quotepath=false ls-files '*.md'` 排除 `docs/archive/`、`docs/i18n/`、`site/`、`vendor/`、`plugins/`、`graft/` → **164** 个（计数须关 quotepath，否则中文文件名被引号包裹、前缀排除失效）。候选分类沿用 12-31 审计：`tasks/riper5_20261228_203811.md`、`tasks/weekly.md`（计划/过程日志）；`docs/archive/plans/2026{1228,1230}/`（已归档，抽查）；`docs/plans-and-setup(.en).md`、`skills/100x/references/plans.md`（产品文档，不属计划）；`workflow_status.md`、`test_ledger.md`、`policy.md`、`project_specs.md`、`.agent/memory/*`、`.agent/skills/*`（长期台账 / SOP，保留例外）；`reports/*`（报告类，不清理）。
- 本日新增的已跟踪文档（4 波合并 + 收尾 + 变更报告）均为交接/报告/台账类，无新增计划文档。
- 根目录 `*参考的结果计划指南.md`：删除前 **17 份**（12-31 审计时 7 份）= 1 份 tracked（`Agent工具链参考的结果计划指南.md`，7fa6122 隐私清洗轮已入库）+ 16 份 untracked。其中 2 份 untracked 为本会话任务状态文件（设计品味 / 结构化输出），其余属外会话。

## 2. 任务台账与判定

### 2.1 已闭环 → 归档 + 删除（本会话两份）

| 文档 | 任务 | 判定（2027-01-01 复核） | 证据 |
|---|---|---|---|
| `设计品味参考的结果计划指南.md`（impeccable 对标，550 行） | Task Graph 14 项：A0–A8（Phase A）、B0、B-P1-1、B-P2-1、B-P2-2、Critic、合并 | **14/14 DONE**（残留处均为已标注「Phase A 原文（历史）」的原文块：§6 计划表、§8/§9 引文） | merge `f8549f3`；gh-pages `89e72e7`；verify-online 59/59；`evidence/V23-merge-closeout.json` |
| `结构化输出参考的结果计划指南.md`（instructor 对标，552 行） | B0、B-P3-1（test:changed）、B-P3-2（Quote 警告）、B-P3-3（验收/文档）、合并、全部完成判定（另 5 处 SKIPPED = P0/P1/P2 无立项、R3 无宿主跳过等） | **全部 DONE，0 未闭环** | merge `df57daf`；verify resync `03da7d2`；gh-pages `c212a9f`；`evidence/V23-merge-closeout.json` |

处置：归档副本 → `docs/archive/plans/20270101/`（本机用户名 scrub 成 `<name>`：设计品味 3 处、结构化输出 2 处；`diff <(sed 原件) 副本` 仅 scrub 差异）→ `archive-manifest.md` → 根目录原件删除。

### 2.2 保留（未闭环）

- `tasks/riper5_20261228_203811.md`、`tasks/weekly.md`：仍含未闭环项——P3-101 bakeoff（阻塞：无 CURSOR_API_KEY）、P3-103 研究 backlog（未排期；本日第 5 轮收菜仍在增）、P3-104 站点遗留（未排期）、P3-105 账号类（待拍板 Q4）、ACC-110（attestation 部分缺，Actions 被禁）→ 按 §10.4 不可删除，保留；权威追踪仍在 `project_specs.md:89-94`。

### 2.3 保留（外会话产物，不读不改不删）

12-31 审计定界：外会话根目录指南不读不改不删。本会话两份删除后余 15 份：1 份 tracked（`Agent工具链参考的结果计划指南.md`）+ 14 份 untracked——AgencyAgents、Agent技能-20261230、Agent技能、GBrain、Graphify、HexStrike、Karpathy、nanoMuse、pstack、安全审计、技能编排、智能体技能、极简编码、深度研究。其中 5 份（AgencyAgents / HexStrike / pstack / 安全审计 / 深度研究）对应正在运行的并发会话，其余属已完成任务的外会话状态文件。

### 2.4 已归档抽查（不动）

- `docs/archive/plans/20261228/`（5 份 + manifest）、`docs/archive/plans/20261230/`（下一步改进指南 + manifest）：抽查在位、无改动。

## 3. 引用修复

- `git grep` 两份指南名：命中 `分支对接合并/` 两份合并文档（历史合并记录）、`evidence/V23-merge-closeout.json`（历史字段）、`reports/change-report-2027-01-01-closeout.html`（历史报告）——均属历史记录，按 SOP 留原样。`project_specs.md` / `.agent/` / `workflow_status.md` 无指向两份指南的活引用（01-01 收尾记述里提到状态文件名字属记述，非指针）。无需改活引用。

## 4. 验证（本轮实跑）

- 守卫测试（no-personal-paths + 命名守卫；命令不回显后者文件名——把文件名写进文本本身会踩该守卫，报告初稿即因此 5/6，已改写）：**6/6 pass**（归档副本 scrub 后）。
- `node bin/100x.mjs validate --prose` → **validate ok. prose lint ok**（docs/archive 豁免成立）。
- `npm run test:changed` → **312 tests / 307 pass / 0 fail / 5 skip**（docs/证据/台账改动选中的集合；含文档契约类测试），exit 0。
- `node bin/100x.mjs verify status` → **exit 0**（109 holds + 4 waived，0 stale）。

## 5. 清理结论

- 归档 + 删除 **2** 份（本会话已全部闭环的两份指南）；保留 `tasks/*`（未闭环）与外会话 15 份；已归档 20261228 / 20261230 无改动；无其它可删文档。
- 提交：`docs(plans): archive and remove the two closed 2027-01-01 guides`（归档副本 + manifest + 本报告 + 台账）。
- 回滚：`git revert <commit>` 撤掉归档副本变为 tracked 的改动；根目录原件为 untracked 删除——从 archive 副本把 `<name>` 反向换回原用户名（3+2 处）并复制回根目录即可复原（sha256 见 manifest 校验节）。
