# 基准测试部分

README 在 "Let it cook" 下方有一个隐藏标记，用于所有者进行对比：三个应用，每个都用同一句提示词构建两次，一次使用 100x，一次使用同一个 agent 但不使用 100x。

要填写它：

1. 把图片放入 `docs/readme/pictures/`，宽度不超过 800 px，格式为 WebP 或 JPEG，每张约 20 KB。页面及其链接的所有内容总大小可以为 600 KB。
2. 将下面的小节粘贴到 `docs/readme/readme.spec.json` 中名为 `benchmark` 的块的 `markdown` 里，替换掉该标记，并填入真实的文字和数字。
3. 构建 README，并在英文归档 `docs/i18n/README.en.md` 里同步这一节。

说明哪些条件相同（模型、effort、提示词、应用）、每次运行花费多少，以及 100x 在哪些方面并不更好。一张坦诚列出一处失利的表格，比一边倒的全胜更可信。

## 要粘贴的小节

```markdown
## Same prompt, with and without

Three apps, each built twice by <agent and model> from the same sentence. The only difference is 100x.

| The prompt | Without 100x | With 100x |
|---|---|---|
| \`<prompt 1>\` | <img src="docs/readme/pictures/bench-1-without.webp" width="260" alt="<what it shows>"><br><what a user hits first> | <img src="docs/readme/pictures/bench-1-with.webp" width="260" alt="<what it shows>"><br><what a user hits first> |
| \`<prompt 2>\` | | |
| \`<prompt 3>\` | | |

| | Without 100x | With 100x |
|---|---|---|
| Time | | |
| Share of the plan used | | |
| Things that broke when we tried to break them | | |

[Both versions of all three apps, and every prompt](<link>)
```
