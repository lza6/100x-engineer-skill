# audit-history.md — 审计 / 审查历史

> 最近更新：2026-12-28。只记事实与证据，不记推理过程。

## 2026-12-28 · VIBE 文档站（site/）全流程

| 轮次 | 对象（commit） | 类型 | 结论 | 处理 |
|---|---|---|---|---|
| P0–P6 构建 | `3dd5b63` | 自建 + 自验 | 42 路由双语站上线 | 见计划书 §11–§17 |
| 独立审查 R1 | `3dd5b63` | 只读子代理 | Request Changes（7 项） | 修 `9b556b2`（built-with 截图 404、hreflang 对、heading 顺序、pages.yml 守卫、E2E 弱断言等） |
| 独立审查 R2 | `9b556b2` | 只读子代理 | **Approve** | evidence 文本残留 1236→1248 |
| CI 回归 | `76340f3` | scorecard | Vulnerabilities 0（astro 5.18.2 13 OSV） | 升 astro 7.5.3 + overrides，audit 0 |
| 处刑审查 | `2009bb8` | 对抗式审查 | ⚠️ 修了再上（D-01…D-14） | 修 `51b8a5b`（axe 全 42 路由/任务列表→☑、three 延迟、GROUPS 守卫、移动端 details 导航、stats 计算、playwright devDep、lighthouse、lock npmjs 等） |
| 独立审查 R3 | `51b8a5b` | 只读子代理 | Request Changes（1×P2 + 4×P3） | 修 `e9e103d`（hasH2 按整篇判定、heading 跳级门禁、移动端展开态 axe、`<=820`、README.en 行） |
| 独立审查 R3 复核 | `e9e103d` | 同一只读子代理 | **Approve** | 无新发现 |
| 收菜轮（阶段 6–7） | `5f8b34f` 之后 | 主控 | 补齐 `.agent/` 资产、HTML 变更报告、Agent 搜实践 backlog | 见 `reports/change-report-2026-12-28.html` |

## 并发会话（v0.2.1 台账/README 批次，同一工作树）

- `0d35061`、`dbdf108`、`6889fa0` 等：ledger 清零、README spec 对齐、`verify` 子命令（spawnShell / killTree）、verify-ui-deep 深审（7 页 149 个去重可见链接）。审计结论见其 `evidence/P1-*.json`、`evidence/ui-deep-review.md`。
- 处刑审查修复 `68f20a1`（D-01..D-04）：msg-copies 句子 amend、数字对齐（1278/1270、1225 fast、6、16）、readme-spec 顺序断言、runRow 超时杀树 + POSIX SIGINT 转发；独立复审 R1 Request Changes → 修 → R2 **Approve**（`evidence/REVIEW.md`、`evidence/D-FIX.json`）。
- UI 深审：`evidence/ui-deep-review.{json,md}`（e9e103d 7 页 149 个去重可见链接 0 失败，mobileNav 开合 ok）；`1dd627c` 记 CI 结果（macos runner 容量 → ci-green 红，其余全绿）。

## 2026-12-28 · 计划文档闭环审计与清理（提示词 §10）

- 扫描 `*.md` → 计划类候选 5 份（2 份指南 + 1 份收官报告 + 2 份 tasks 日志）；任务台账见 `reports/plan-doc-audit-2026-12-28.md`。
- 判定：VIBE 指南 25 项、下一步改进指南 12 项 → 已闭环 36、阻塞 1（P3-002 bakeoff）；另有 4 项限制/需用户决策（Q6 统计账号、Search Console、BASE 硬编码、astro check）；无伪闭环/未闭环。
- 用户 2026-12-28 AskUserQuestion 拍板「归档并删除全部」→ 5 份归档到 `docs/archive/plans/20261228/`（`archive-manifest.md`，cmp 一致），删除原文件与空目录（`计划书/`、`tasks/`、`docs/计划书/`）；活引用改 archive 路径。

## 2026-12-28 · 第四轮（v0.2.2 证据强度与 CI 治理）执行与审查

- 独立审查（只读子代理，审 `4929e8d..27b6f04`）：**Request Changes** —— P2-103 的 step 级 `if` 无效（被跳过的步骤仍要 macOS runner 起 job；run 52331493734 的 macos-latest 22 steps 为空、cancelled）；`evidence/P2-101.json` 数字错（14→11 条替换；trust-run-notes 0/30→0/4）；§17 与任务文件仍写「仅文档未改代码」。已修：matrix 级 `fromJSON`（PR 只有 ubuntu）、数字更正、§17 与任务文件改写。复验（`08bd35a`）：**Approve**（无 Critical / Required）；3 条 suggestion（workflow_status 计数 11、计划章节指 matrix 方案、守卫改 /^\s+if:/m）已在 `f17568a` 补齐。
- CI 27b6f04（run 52331493734）：ubuntu 22/24、windows 22、lint、skill-lint、scorecard、coderabbit success；macos-latest 22 cancelled、24 success → ci-green failure（fork 容量，环境）；pages / audit-status / scorecard workflow success。
