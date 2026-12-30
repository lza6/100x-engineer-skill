# 更新日志

本文件记录每个版本面向使用者的变化。新条目先写在「未发布」下，发版时改成版本号与日期。格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)；版本号遵循语义化版本。

## 未发布

### 新增

- 评审 brief 增加两条轴：Spec（是否按任务书做到，多做了也算）与 Standards（是否守仓库自己的书面规则）。每条发现标注所属的轴；仓库书面规则始终压过气味基线，工具已经管的跳过（`lib/review.mjs`）。
- `references/fix.md` 的修复流程要求先给回路过四道检查：对这一处 bug 变红并断言用户遇到的症状、每次运行结论一致、秒级跑完、无人值守可跑。并列出测试的常见假红：期望值按代码重算、失真 mock、测私有实现；没有可落回归测试的 seam 本身就是发现。
- 新增维护者参考 `references/writing.md`：给智能体写文档的六个做法（上下文指针、两份负载、信息层级、引导词、正面陈述、修剪）。
- 新增 `OUT-OF-SCOPE.md`：已否决的想法与理由（技能调用开关、issue tracker 工作流、bash 向导、changesets 工具链）。
- `docs/verification` 与 `docs/using` 两页增加「常见问题」与「怎么知道它生效了」两节（中英双语）。

### 变更

- 每个技能携带 `agents/openai.yaml`：技能选择器的显示名与一句简介。
- 新增本更新日志。

## v0.2.2 — 2026-12-29

### 新增

- `100x verify mutate --replace-red` 工具生成 red：71 条手写 red 换成工具生成，110 条 red 全部改由工具生成。
- `verify/final-message.check.mjs` 升到 engine 2，重跑 13 条 msg-* 行。

### 变更

- CI：macOS 移出 PR 门禁（push 到 main 仍保留）；`404.html` 并入 heading 跳级门禁。
- 发布 v0.2.2：tgz 与 SHA256SUMS，安装页钉住版本与 SHA-256。
