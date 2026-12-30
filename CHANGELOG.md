# 更新日志

本文件记录 100x-engineer-skill 的显著变更。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

`## [Unreleased]` 一节积累尚未发布的条目。发布时把它改名为 `## [<版本>] - <日期>`，并在文件顶部补一个新的空 `## [Unreleased]`，再跑 `node scripts/release-check.mjs --tag v<版本>`，核对版本、标签和本文件一致。

## [Unreleased]

### 新增

- 评审 brief 增加两条轴：Spec（是否按任务书做到，多做了也算）与 Standards（是否守仓库自己的书面规则）。每条发现标注所属的轴；仓库书面规则始终压过气味基线，工具已经管的跳过（`lib/review.mjs`）。
- `references/fix.md` 要求先给修复回路过四道检查：对这一处 bug 变红并断言用户遇到的症状、每次运行结论一致、秒级跑完、无人值守可跑；并列出测试的常见假红（期望值按代码重算、失真 mock、测私有实现）。没有可落回归测试的 seam 本身就是发现。
- 新增维护者参考 `references/writing.md`：给智能体写文档的六个做法（上下文指针、两份负载、信息层级、引导词、正面陈述、修剪）。
- 新增 `OUT-OF-SCOPE.md`：已否决的想法与理由（技能调用开关、issue tracker 工作流、bash 向导、changesets 工具链）。
- `docs/verification` 与 `docs/using` 两页增加「常见问题」与「怎么知道它生效了」两节（中英双语）。
- 每个技能携带 `agents/openai.yaml`：技能选择器的显示名与一句简介。

### 变更

- `verify` 的手写 red 输出全部改为工具生成：13 条 lifecycle 条目经 `verify mutate --replace-red`，其余 7 条经 `--edits`。最弱的 mutation survivor 抽样 triage（P2-1、P2-2）。
- Actions 被 GitHub 禁用期间，文档站临时经 `gh-pages` 分支发布。

### 修复

- 安装页的发布包下载地址与 attestation 校验改回实际发布仓库 `lza6/100x-engineer-skill`：此前指向 `DeadInternetStudios`，v0.2.2 的下载链接会 404。`test/install-pin.test.mjs` 补上对应断言。
- 安装页注明 v0.2.2 由手工构建，没有 attestation。

## [0.2.2] - 2026-12-29

证据强度与 CI 治理批次：收口 verify 台账与 CI 门禁。

### 新增

- verify 台账的 71 条手写 red 换成 `verify mutate --replace-red` 工具生成的失败输出（剩 20 条，带边界处理）。
- 404 页并入 `verify-static` 的 heading 跳级门禁。

### 变更

- `verify/final-message.check.mjs` 升到 engine 2，13 条 `msg-*` 台账行随之重跑。
- CI 测试矩阵移除 macOS runner（托管 runner 容量不足）：保留 Ubuntu 的 Node 22 与 24，以及 Windows 的 Node 22。
- 删除孤儿 red 文件 `readme-locales`。

### 移除

- 无。
