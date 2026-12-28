# plan-doc-audit.md — 计划文档闭环审计与清理 SOP

## 适用场景
- 仓库里散落着 `计划书/`、`docs/计划书/`、`tasks/`、各类 `*指南*`/`*清单*`/`*路线图*.md`，需要判断哪些已闭环可归档删除、哪些还含未闭环任务必须保留。
- 大版本收尾或交接前清账。

## 前置读取
- `.agent/rules.md`、`.agent/memory/{audit-history,verified-scope,known-issues,decisions}.md`
- `project_specs.md`、`workflow_status.md`、`test_ledger.md`、`evidence/` 最新 JSON
- 候选文档本身（全文，不只看摘要）

## 步骤
1. **扫描**：`find . -maxdepth 4 -name "*.md"` + 文件名/内容含「下一步 / 改进 / 优化 / 计划 / 指南 / 清单 / 待办 / 路线图 / roadmap / plan / 验收」的 md；排除 `node_modules/`、`dist/`、`vendor/`、第三方文档；纯历史归档标「已归档」的也要抽查。
2. **分类**：计划/指南/验收清单 vs 长期台账（`project_specs.md`、`workflow_status.md`、`test_ledger.md`、`policy.md`）vs SOP/规范（`.agent/**`、README、CONTRIBUTING、SECURITY）vs 产品文档（`docs/plans-and-setup.md` 等，不属计划文档）。后三类是保留例外。
3. **抽任务台账**：对每份计划文档逐条抽出任务：ID、原文位置（§）、优先级、验收标准、状态。状态从文档自己的状态表 + 证据（`evidence/`、`workflow_status.md`、`project_specs.md`）交叉验证，**不采信「文档写了已完成」**。
4. **闭环判定**：只有「真实现 + 真链路 + 真实验证 + 证据记录 + 文档一致」才算已闭环；状态分为 已闭环 / 部分闭环 / 伪闭环 / 未闭环 / 需用户决策 / 已过时 / 不适用。
5. **验证抽查**：对已闭环的关键任务抽 1–2 条命令复跑（如 `node bin/100x.mjs verify status`、`cd site && node scripts/verify-static.mjs`）。
6. **删除条件**（同时满足才可删）：文档内所有任务 ∈ {已闭环, 已过时, 不适用}，或有「需用户决策」且**用户已决定归档**；无未闭环/部分闭环/伪闭环残留；已生成审计报告；已备份到归档目录；已列删除清单。
7. **归档流程**：`docs/archive/plans/YYYYMMDD/` 复制原文件（保留原名）；写 `archive-manifest.md`（原路径、归档路径、任务总数、已闭环/已过时/不适用/用户决策数、审计报告链接、删除时间、回滚方式）；确认完整后再删原文件。
8. **引用修复**：`grep -rn "<原文件名>"` 找全部引用（`project_specs.md`、`.agent/memory/*`、`.agent/skills/*`、`workflow_status.md`、evidence JSON 的历史字段可留原样），把指向改成 archive 路径。
9. **留痕**：审计报告写 `reports/plan-doc-audit-<date>.md`（扫描清单、台账、判定、删除清单、回滚）；更新 `.agent/memory/audit-history.md`。

## 常见坑（本仓实例）
- 并发会话的文档（`docs/archive/plans/20261228/下一步改进指南.md`、`docs/archive/plans/20261228/riper5_20261228_093730.md`——2026-12-28 已归档）也在候选里：改/删它们前先看 `git log` 归属与最新状态，用户决策后再动。
- 文档里「P3 可选项 / 阻塞（缺账号、缺 Cursor 登录）/ 未提交 Search Console」都算**未闭环或需用户决策**，按规则不能擅自删。
- 证据文件（`evidence/*.json`）的历史 `files_changed` 字段记的是当时的路径，归档后不要改历史证据，改「活引用」即可。
- 删前必做：`git status` 干净（除自己的改动）；归档目录在 git 里可回滚（`git revert` / 或从 archive 复制回来）。
- 不要因为「文件名像计划文档」就删：`docs/plans-and-setup.md` 是 100x 产品文档，`skills/100x/references/plans.md` 是技能参考，都不是计划文档。

## 验收标准
- 每份候选文档有明确归类与结论；删除清单每行有「是否可删除」及理由；可删除的已归档并删除；不可删除的写明阻塞项。
- 审计报告存在；`archive-manifest.md`（如有归档）存在；残留引用为 0（或已改为 archive 路径）。
- 无未验证删除、无删除含未闭环任务的文档。

## 证据要求
- 审计报告 + `archive-manifest.md` + 删除 commit SHA + `git show --stat` 输出；抽查命令输出。

## 回滚方式
- 已删除文档从 `docs/archive/plans/YYYYMMDD/<原名>` 复制回原位；或 `git revert <删除 commit>`。
