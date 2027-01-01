# AGENTS.md

给自动加载本文件的编码智能体的入口。本仓库自己的 Agent 工作规则在 `.agent/rules.md`，先读它；最近更新与台账在 `.agent/memory/`。

## 先读

- `.agent/rules.md`：本仓库的 Agent 工作规则（改前读调用方、证据落 `evidence/`、并发共享工作树、审查零容忍）。
- `contributing.yaml`：智能体贡献契约，CONTRIBUTING.md 硬规则的机器可读镜像（工作种类、must、禁区）。
- `docs/contributing.md`：仓库结构，以及每项检查能证明什么。
- `docs/cli.md`：每个 `100x` 命令、退出码与文件位置。
- `docs/verification.md`：六类性质、台账与 `verify` 命令。

## 常用命令

- `npm run test:fast`：快速测试。
- `npm test`：全部测试。
- `npm run lint`：eslint。
- `node bin/100x.mjs validate`：技能与文档校验；`node bin/100x.mjs validate --prose` 另跑文案 lint。
- `npm run trust`：skill-lint、实时审计读取与 Scorecard 本地检查。

## 不要做

- 不 push、不 force push、不改写已发布历史，除非所有者明确要求。
- 工作树可能与并发会话共用：不覆盖、不回滚、不清理其他会话未提交的改动。
- 未实际运行的验证不写成通过；行为改了，同步改文档。

## 改完

- 提交信息用中文：主题一句话说清改了什么（`feat:`、`fix:`、`docs:` 等类型前缀保留英文）。
- 动了技能或文档：`node bin/100x.mjs validate --prose`。
- 动了站点：`cd site && npm run build && node scripts/verify-static.mjs`。
