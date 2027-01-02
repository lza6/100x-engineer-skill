# 100x-check-skill

返回 [技能指南](README.md)。

Use for /100x-check-skill, or when the owner wants one agent skill bundle checked before installing or using it: 'check this skill', 'is this skill safe to install', 'review this skill bundle', 'what does this skill tell my agent to do'. Read-only: the bundle's files are read and nothing in it runs. The reply carries one verdict for the bundle (PASS, REVIEW, BLOCK or INCOMPLETE), the file and line behind every finding, and what was not read.

- 调用：`/100x-check-skill`（Claude Code、Cursor），`$100x-check-skill`（Codex），`/skill:100x-check-skill`（Pi）；作为 Claude 插件安装时是 `/100x-engineer:100x-check-skill`。
- 源文件：[skills/100x-check-skill/SKILL.md](../../skills/100x-check-skill/SKILL.md)
