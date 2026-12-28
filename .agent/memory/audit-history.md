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

- `0d35061`、`dbdf108`、`6889fa0` 等：ledger 清零、README spec 对齐、`verify` 子命令（spawnShell / killTree）、verify-ui-deep 深审（7 页 149 交互元素）。审计结论见其 `evidence/P1-*.json`、`evidence/ui-deep-review.md`。
