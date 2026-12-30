# 更新日志

本文件记录 100x-engineer-skill 的显著变更。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

`## [Unreleased]` 一节积累尚未发布的条目。发布时把它改名为 `## [<版本>] - <日期>`，并在文件顶部补一个新的空 `## [Unreleased]`，再跑 `node scripts/release-check.mjs --tag v<版本>`，核对版本、标签和本文件一致。

## [Unreleased]

### 变更

- `verify` 的手写 red 输出全部改为工具生成：13 条 lifecycle 条目经 `verify mutate --replace-red`，其余 7 条经 `--edits`。最弱的 mutation survivor 抽样 triage（P2-1、P2-2）。
- Actions 被 GitHub 禁用期间，文档站临时经 `gh-pages` 分支发布。

### 修复

- 安装页的发布包下载地址与 attestation 校验改回实际发布仓库 `lza6/100x-engineer-skill`：此前指向 `DeadInternetStudios`，v0.2.2 的下载链接会 404。`test/install-pin.test.mjs` 补上对应断言。
- 安装页注明 v0.2.2 由手工构建，没有 attestation。
- `100x morning --serve` 并发启动时，`server.json` 的认领改为在 `server.json.lock` 锁内一步完成：两个 `--serve` 都通过预检时，后认领的那个关掉自己的服务器并报 already running，不再互相覆盖记录。
- `100x morning --stop` 等进程真正退出后才删记录，且只删仍记录该 pid 的记录；3 秒内没停住时报错并保留记录，可以再停一次。
- gallery 服务器退出时只删仍记录自己 pid 的 `server.json`，不再连带删掉新服务器发布的记录。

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
