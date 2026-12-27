# 声明

100x 在 MIT 许可证下复用了 pstack 的想法、结构和部分措辞。本文件列出各部分来自何处，并附带上游许可证文本。

## pstack

- 来源：https://github.com/cursor/plugins/tree/main/pstack
- 固定提交：`bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7`（版本 0.15.42）
- 版权 (c) 2026 Lauren Tan

改编自 pstack。

- 决策日志的列和写作规则，来自 `show-me-your-work` 技能。见 `skills/100x/references/decisions.md` 和 `lib/decisions.mjs`。
- 无人值守运行的骨架（退出谓词在前，每次迭代一行），来自 `autonomous-run` 手册。见 `skills/100x/references/unattended.md`。
- 路由器中的工作规则（重述目标、标注声明、绝不阻塞等待人类、去运行而不是去问），来自 `poteto-mode`。见 `skills/100x/SKILL.md`。
- `skills/100x/references/principles.md` 中的原则摘要，浓缩自各原则技能。

未取自 pstack 的部分：委托实现、swarm 与 arena 面板、按角色设置子智能体模型、pull request 结尾。

### pstack 许可证

```
MIT License

Copyright (c) 2026 Lauren Tan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## unslop-text

它是所有者自己的项目（MIT），位于其自己的仓库中。它作为技能发布的那份文件夹的固定副本原样随 `vendor/` 分发，`vendor/companions.json` 记录了该提交。固定文件夹只包含技能，因此它本身不带许可证文件。该项目的 MIT 许可证涵盖它在这里的文件夹，正如本仓库的 MIT 许可证涵盖其余部分。请在它自己的仓库中修改，然后运行 `node scripts/vendor-companions.mjs`。
