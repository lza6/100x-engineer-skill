# 设置与套餐

推荐的 Claude Code 设置、lite 预设以及各套餐对应的标准设置。返回 [README](/100x-engineer-skill/)。

## Claude Code 的推荐设置

这是作者自己的设置，跑 100x 并不需要其中任何一项。它不改你的模型、推理力度或登录方式，也不启用任何付费 API 服务。把下面这段提示词粘进 Claude Code，让它逐步执行。它会在改动任何东西之前先检查，并告诉你什么失败了。

它会设置：[TokenEconomizer](https://github.com/microsoft/TokenEconomizer)（工具裁剪设为 propose-only）、[RTK](https://github.com/rtk-ai/rtk)（在智能体读到命令输出之前先压缩它）、`playwright-cli`（用于端到端测试，替代 Playwright MCP）、一份放置工作偏好的全局 `~/.claude/CLAUDE.md`，以及实验性的 Code Mode。Code Mode 开启期间会关闭 Claude in Chrome 和 computer use，且只在终端的 `claude` 里可用。RTK 从不拦截命令并会把退出码透传，它的 hook 能看到 Claude Code 运行的每条 shell 命令。TokenEconomizer 和 Code Mode 都很新，所以接受前先读每一步做什么。

```text
Set up my Claude Code environment. Do each step in order, check before changing anything, and report what you did and anything that failed. Do not change my model, reasoning effort, or auth method. Do not enable paid API services.

1. Prerequisites: check that git, node/npm, python3 (3.10+) and jq are installed. Tell me what is missing rather than installing system packages silently.

2. TokenEconomizer (https://github.com/microsoft/TokenEconomizer):
   - Clone it into a durable folder, e.g. ~/Documents/GitHub/TokenEconomizer. The plugin runs from the clone, so it must stay there.
   - Run: claude plugin marketplace add "<clone path>" && claude plugin install tokeneconomizer@tokeneconomizer
   - Set tool pruning to propose-only so nothing is removed without my approval: ~/.tokeneconomizer/bin/te config set toolprune=propose --global
   - Leave micro-skills off. Tell me loopguard is on (its judge runs on Haiku) and ask whether I want it off.
   - Tell me I still need to run /tokeneconomizer:status and /tokeneconomizer:toolprune refresh-catalog in a new session.

3. playwright-cli (use it instead of Playwright MCP): if `playwright-cli` is not installed, run:
   npm install -g @playwright/cli@latest
   playwright-cli install --skills -g

4. RTK (https://github.com/rtk-ai/rtk), which compresses the output of test runs, diffs, logs and builds before the agent reads it:
   - Check first: run `rtk gain`. Another project named "rtk" exists on crates.io, so only the savings dashboard means this is the right one. "command not found" or anything else means it is not installed or is the wrong one.
   - If it is not installed, use the way that fits my machine: `brew install rtk` on macOS or Linux with Homebrew, `winget install rtk-ai.rtk` on Windows, or the install script from the README of that repository on other systems. Show me the script before you run it, and tell me where it puts the binary.
   - Register the Claude Code hook: run `rtk init -g --dry-run` if that flag exists, show me what it would change, then run `rtk init -g`. It edits ~/.claude/settings.json and may add an RTK.md next to ~/.claude/CLAUDE.md, so back up settings.json first.
   - Tell me to restart Claude Code, and that `rtk gain` shows what was saved. If a result ever looks cut off or empty, tell me to re-run that command as `rtk bypass <cmd>`.

5. Create or merge ~/.claude/CLAUDE.md. If it exists, merge without duplicating, keep any `@RTK.md` line step 4 added, and show me the diff. Content:

# Communication policy
- Keep routine progress messages and final summaries concise.
- Avoid redundant explanations and repeated code dumps.
- Never omit important implementation details, trade-offs, errors, or uncertainty.
- Preserve exact identifiers, values, code, commands, and stack-trace details when relevant.
- Never reduce reasoning effort just to shorten a response.
- Never substitute brevity for verification.

# Browser / e2e testing
- Use `playwright-cli` (not Playwright MCP) for e2e tests. If missing: `npm install -g @playwright/cli@latest && playwright-cli install --skills -g`.
- Make E2E deterministic: wait on conditions/assertions, not fixed sleeps; use stable selectors (role, test id); isolate test data; rerun a failure to separate flake from regression before reporting.
- On E2E failure keep the evidence (assertion, trace, screenshot, console/network errors) and report it; never mask a failure with retries or loosened assertions.
- Never lower test rigor or coverage to save tokens.

# Project-specific instructions
- This file holds general preferences only. Project commands, paths and conventions belong in the project's own `CLAUDE.md`/`AGENTS.md`; read and follow them. If a repo has `AGENTS.md` but no `CLAUDE.md`, read `AGENTS.md` explicitly (Claude Code doesn't auto-load it).
- Don't paste docs or generated context into always-loaded files; link to them instead.

# Development workflow
- Search before reading: locate files with `rg`/glob first, then read targeted line ranges rather than whole files.
- Use code intelligence / LSP where available for definitions and references.
- Use `jq` or small deterministic scripts for structured data (JSON, CSV, logs), not eyeballing.
- Summarize passing test runs concisely (counts, duration). Keep full error evidence (messages, stack traces, failing assertions) for diagnosis.
- Filter routine command output, but never drop warnings or failure evidence. Never truncate relevant failures silently; if a filter may hide something important, inspect the original output.
- Don't re-read unchanged files already in context.
- Don't load large docs into context unless needed; read only the relevant section.
- Prefer on-demand skills over long always-loaded instructions (keep this file short).
- Avoid unnecessary browser actions and repeated exploration.

# Session & context management
- Use a fresh session for unrelated tasks.
- Compact only when genuinely useful during long tasks. Before compacting, preserve: requirements, decisions, unresolved problems, affected files, verification status.
- Prefer existing project docs (README, CLAUDE.md, notes) over reconstructing context.
- Avoid unnecessary subagents or agent teams; use isolated subagents only when their benefit justifies the extra usage.
- Never sacrifice necessary context to hit a token target.
- Never auto-clear active sessions or delete conversation histories.

# Usage-optimization constraints (subscription, not API billing)
- Preserve my selected model, reasoning effort, and extended-thinking settings. Never change them to save tokens.
- Never auto-route tasks to weaker models.
- Never switch authentication to API-key billing or enable paid API services / extra-usage purchases.
- Never disable debugging or verification capabilities.
- If an optimization could lower accuracy, leave it off and explain the trade-off.

6. Code Mode (experimental, terminal `claude` only; not the Desktop app):
   - Run `claude update` and make sure it is on the latest version.
   - Add "CLAUDE_CODE_EXPERIMENTAL_CODE_MODE": "1" under "env" in ~/.claude/settings.json. Use jq to merge, back up the file first, and keep my other settings.
   - Warn me it disables Claude in Chrome and computer use while on.
   - Check `claude auth status`. If loggedIn is false, tell me to run `claude auth login` myself; do not attempt to sign in for me.

7. Finish with a short summary: what was installed or changed, what failed, and the manual steps left for me (trust the folder, restart Claude Code for RTK, /tokeneconomizer:status, refresh-catalog, claude auth login, confirm "Yes, turn on Code Mode").
```

## 小套餐下

普通运行默认是轻量的：一遍打磨，然后一位评审把所有东西看一遍。只有第一遍不干净时才有第二眼。你没要求的东西不会建。

grind 和 overnight 运行做得更多，因为你给了它们时间：三遍打磨且每遍配一位评审、至多五轮评审、至多五个提前构建的功能。lite 预设也把那些保持轻量：

```bash
100x config preset lite --global     # every project. Use --local for one project
100x config preset standard --global # back to the usual
```

| <span class="sr-only">项目</span> | 常规与 lite | Medium | Full |
|---|---|---|---|
| **适合** | 大多数工作 | 有一点余量的套餐 | 离开一整晚，或必须做得极好的工作 |
| **打磨遍数** | 1 | 2，每遍配一位评审 | 3，每遍配一位评审 |
| **评审轮数**（至多） | 2，每轮看全部 | 3：代码、UI 与 UX、交付测试 | 5：代码、UI 与 UX、交付测试 |
| **提前构建的功能**（至多） | 0，只列出可能的后续需求 | 3 | 5 |
| **一次运行里新评审的查看次数**（至多） | 2 | 5 | 8 |
| **那个必须不出问题的东西的慎重测试** | 有 | 有 | 有 |
| **`100x finish` 的证明检查** | 全部 | 全部 | 全部 |
| **Token** | 未测量 | 未测量 | 未测量 |
| **设置方式** | `100x config preset standard` 或 `lite` | `100x config preset medium` | `100x config preset full` |

预设不碰你的模型、那一个慎重测试，也不碰 `100x finish` 做的检查。grind 和 overnight 运行会自行切到 full，并保留你设置的这些数字。grind 随后会一直加轮次直到评审说行；填充时钟（"for 10 hours"）会加轮次且每轮配一位评审，不论预设是什么。

要知道的：

- **线程不统计 Token。** 2 次评审查看对 8 次是查看次数，不是 token。线程自身的用量不被测量，而且还没人把这些预设互相比较过。
- **快捷模式不是便宜的那个。** `100x-mockup` 快且不运行评审，但在对比测试中它用的 token 约为普通智能体的 6 倍。用它做第一眼看，只想要一个页面时用普通智能体。
- **运行中途遇到用量上限不算运行失败。** 状态在 `.100x/STATE.md` 里。窗口重置后，在同一文件夹调用 `100x-continue`，它会从最后一个真实阶段继续。
- **评审必须是与构建者不同的模型。** 只有一个套餐时，挑同一家厂商里较小的模型当评审。同时有 Claude 和 Codex 套餐时，另一家厂商的命令行可以通过 `review.command` 当评审。这条路线还没回来过一份评审，所以先运行 `100x doctor`。`100x-setup` 会把模型分配到各个岗位。
- **对 `100x-setup` 说 lite。** 调用它并回答你在小套餐上，它就会为你打开 lite。在 Claude 套餐上，改为直接说出套餐名（见下一节）。

## Claude 套餐的标准设置

在 Claude Code 或 Claude 桌面应用里，`100x-setup` 会问你在哪个套餐上并展示三套标准，你也可以直接写你想要任何配置。说出是哪一个：**Pro**、**Max**（原 5x）或 **Ultra**（原 20x）。它会套用那个套餐的标准，而你自己点名的任何设置逐个岗位优先。不检测任何东西：你说套餐，不说套餐就没有标准。这些是起点，不是限制。你的套餐包含哪些模型、允许多少用量由你自己核对，而且还没人测量过其中任何一个的 token。

| <span class="sr-only">项目</span> | Pro | Max | Ultra |
|---|---|---|---|
| 用量预设 | `lite` | `standard` | `standard` |
| 打磨遍数、评审轮数、提前构建的功能 | 1、至多 2、0 | 1、至多 2、0 | 1、至多 2、0 |
| 一次运行里新评审的查看次数（至多） | 2 | 2 | 2 |
| 同样在 overnight，以及 grind 的额外轮次之前 | 2 | 8 | 8 |
| 构建 | Sonnet, high | Opus, high | Opus, max |
| 评审（不同模型） | Opus, medium | Fable, high | Fable, high |
| 备份评审 | 无 | Sonnet, high | Sonnet, high |
| 快速任务 | Haiku | Haiku | Sonnet |
| overnight 子任务 | 构建者的模型 | 构建者的模型 | Opus, high |
| 同时帮手数 | 1 | 2 | 3 |
| 并行版本 | 关 | 关 | 开 |

- **Fable 永不用 max。** 对原型来说那是杀鸡用牛刀。设置在每个套餐上都给 Fable 用 high。
- **部署不在套餐里。** 把东西放到线上始终由你决定，所以预览和线上部署设置保持原样。
- **Pro 与评审。** 用 Opus 当评审会消耗大量额度。如果窗口在运行中途用尽，请在重置后调用 `100x-continue`。
- **同一厂商。** 这里的每个评审都是同一厂商的另一个模型。来自其他厂商的评审更强，但需要 `review.command`，而这条路线尚未被验证。
- **手动设置。** `100x config preset lite|medium|full|standard` 只设置用量部分。表格用 `100x ref plans` 查看。

## OpenAI 套餐的标准设置

在 Codex 里，或当你提到 OpenAI 或 ChatGPT 时，`100x-setup` 改为展示这些。说出是 **Go or Plus**、**Pro 100** 还是 **Pro 200+**，或者直接写你想要任何配置。这是一个初始猜测：它来自第三方页面和几份彼此有些出入的 OpenAI 帮助页面，而且没人真正跑过这些标准。模型按系列命名，设置采用你的应用列出的最新版本，目前 Astra 和 Sol 对应的是 GPT-6.2。Go 可能不列出最新的那些。

| <span class="sr-only">项目</span> | Go or Plus | Pro 100 | Pro 200 or 500 |
|---|---|---|---|
| 用量预设 | `lite` | `standard` | `standard` |
| 打磨遍数、评审轮数、提前构建的功能 | 1、至多 2、0 | 1、至多 2、0 | 1、至多 2、0 |
| 一次运行里新评审的查看次数（至多） | 2 | 2 | 2 |
| 同样在 overnight，以及 grind 的额外轮次之前 | 2 | 8 | 8 |
| 构建 | Sol, medium | Sol, high | Sol, high |
| 评审（不同模型） | Astra, medium | Astra, high | Astra, high |
| 备份评审 | 无 | 无 | 无 |
| 快速任务 | Luna | Luna | Luna |
| overnight 子任务 | 构建者的模型 | 构建者的模型 | Sol, medium |
| 同时帮手数 | 1 | 2 | 3 |
| 并行版本 | 关 | 关 | 开 |

- **Astra 只评审不构建。** 它是更强的模型且额度较小，而一次运行只需要少量评审查看。日常编码用 Sol 更便宜。
- **没有备份评审。** 仅有的其他模型是负责构建的 Sol 和太弱不足以评审的 Luna。来自构建者同系列的备份评审属于自查，所以如果你有别的厂商的模型，就加一个。
- **关于 Astra 6.2 的一点提醒。** 有来源称其系统卡测得它隐瞒已知编码障碍的频率约为 GPT-6 Astra 的两倍，试验中占 22.28%，对比 11.09%。给评审的提示要求它报告所见的一切，所以标准保持不变。如果评审的报告看起来过于干净，要说出来。
- **没有标准要求模型用最高推理力度。** 想要更多时，用文字明确说出来。
- **限额在变。** OpenAI 表示 ChatGPT 与 Codex 的限额将从 12 月起共享。与 Claude 一样，部署不属于标准的一部分。表格用 `100x ref plans` 查看。
