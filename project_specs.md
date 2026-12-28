# project_specs.md

> 任务追踪权威来源。最近更新：2026-12-28（全部执行完成）。
> 详细依据见 `docs/计划书/下一步改进指南.md`（§0.5 执行结果）与 `workflow_status.md`。

## 项目

- 名称：`100x-engineer-skill`（v0.2.0，MIT，Node ≥ 22）
- 仓库：`C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\100x-engineer-skill`
- 基线：`main` = `origin/main` = `3842333`（2026-12-28 01:02 +0800）；之后并入并发会话提交 `3dd5b63`（site）
- 数据库：无（`db_structure.md` 不适用）

## 当前目标

- v0.2.1 修补批次：**已完成**（台账清零 + README 源对齐 + 英文归档 + 静态守卫 + 收尾验证）。
- v0.3.0 证据批次：bakeoff + benchmark（未做，需 Cursor SDK 机时）。

## 任务清单

| ID | 优先级 | 目标 | 状态 | 依赖 | 验收 |
|---|---|---|---|---|---|
| P1-001a | P1 | `lib/report.mjs` + `verify/final-message.check.mjs` 相关 16 行台账转 holds | 完成 | - | ACC-001 |
| P1-001b | P1 | watchdog/review/trust/config/engine-drift/rounds/closing-line/decisions 相关行转 holds | 完成 | P1-001a | ACC-001 |
| P1-001c | P1 | 安装/生命周期链路 13 行转 holds | 完成 | P1-001b | ACC-001 |
| P1-001d | P1 | 其余 stale 行清零 | 完成 | P1-001c | ACC-001 |
| P1-001e | P1 | `verify retire readme-locales` | 完成 | P1-001d | ACC-002 |
| P1-002 | P1 | spec/claims/CONTRIBUTING 全量对齐中文 README（Q1） | 完成 | P1-001e | ACC-003/004/005 |
| P2-001 | P2 | 英文归档失效引用处理（Q2 持续同步） | 完成 | P1-002 | ACC-006 |
| P2-002 | P2 | 本机安装对齐检出（Q3） | 完成 | - | Doctor 27/27 ok |
| P2-003 | P2 | 新增 `test/readme-spec.test.mjs` 静态守卫 | 完成 | P1-002 | ACC-004 |
| P3-001 | P3 | 清理未跟踪 `graft/`（或加 .gitignore） | 完成（并发会话 .gitignore） | - | ACC-010 |
| P3-002 | P3 | bakeoff + README benchmark 节（v0.3.0） | 未做（可选项） | P3-001 | ACC-014 |
| P3-003 | P3 | 全量回归验收 | 完成 | 全部 | ACC-004..015（除 014） |
| WIN-FIX | P1 | Windows：`verify/mutate` 用 `shellInvocation`；watchdog check 用 `pathToFileURL` | 完成 | - | test/verify.test.mjs 14 pass |

## 执行结果（2026-12-28）

- `node bin/100x.mjs verify status` → **exit 0**，110 holds + 4 waived（88 stale 清零，1 行 retired）。
- `npm run test:fast` 1273 / 1220 pass / 0 fail / 53 skip；`npm test` 1273 / 1265 pass / 0 fail / 8 skip。
- `npm run lint` exit 0；`validate --prose` ok；9 项只读校验 exit 0；`validate:spec` 14 skills valid；readme-diagrams 无 diff。

## 现状约定

待执行 / 进行中 / 完成 / 阻塞 / 待确认。只有观察到验收证据才标「完成」。

## 最近一次事实基线（2026-12-28 执行后）

- 通过：全部（见上）。
- 未做：P3-002 bakeoff；tag/发行版；部署（不适用）。
