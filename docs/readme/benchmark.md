# 基准测试部分

README 在 "Let it cook" 下方有 benchmark 段，用于所有者进行对比：三个应用，每个都用同一句提示词构建两次，一次使用 100x，一次使用同一个 agent 但不使用 100x。2027-01-01 起该段由 evals/agentic 的一轮真实运行填入（当前一轮见 `evals/agentic/results/2027-01-01-claude-r2.md`）；改数字时按下面的方法重跑并替换。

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

## 用脚手架跑（evals/agentic）

上面说的是手工填的对比。`evals/agentic/` 另有一个离线可自检的结果基准脚手架：五个小任务（两个取自上面的例子，一个外部安全任务，两个 100x-audit 的检出与良性对照任务），每个都带确定性隐藏检查与 good/bad 参考。

- 自检（零模型、零网络，CI 每次都跑）：`node evals/agentic/run.mjs --selftest`
- 真跑（用已登录的无头 CLI）：`node evals/agentic/run.mjs --runner claude --arm baseline --out baseline.json`；用技能的那一臂在命令前加 `AGENTIC_PREFIX=/100x`，`--arm` 换个名字
- 对比：`node evals/agentic/run.mjs --compare with-100x.json baseline.json`

它记录每个 run 过没过隐藏检查、相对 seed 加了几行源码、用了多久；`--compare` 给出每任务中位数、臂/基线比值的几何均值、bootstrap 95% 区间与符号检验。方法与限制见 `evals/agentic/README.md`。README 的 benchmark 段当前是 2027-01-01 第三轮（5 任务，含两个 audit 任务）的数字；重跑后按同样格式替换（`docs/readme/readme.spec.json` 的 benchmark 块、README.md 与英文归档三处同改）。
