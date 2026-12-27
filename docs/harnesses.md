# 支持的应用

100x 就是技能文件夹加一个命令行工具，所以凡是能加载 `SKILL.md` 文件夹、能执行 shell 命令的应用都能运行它。
本页列出本仓库可安装的 72 个应用。它由 `lib/apps.mjs` 生成，所以不会出现某一行和表格说法不一致的情况。

这些应用全部通过 `100x install` 触达：23 个读取 `~/.agents/skills`，每次安装都会写这个文件夹；其余 49 个用自己的文件夹，用 `--also <id>` 或 `--also all` 建链接。

## 这里的兼容指什么

- **文件夹。** 技能就是一个含 `SKILL.md` 的文件夹。应用要么读取共享的 `~/.agents/skills` 文件夹，要么读取自己的文件夹，下面的表格写明是哪一种。
- **调用。** 技能用斜杠（`/100x`）、美元符（`$100x`）、@ 符（`@100x`）或 Pi 使用的 `/skill:` 前缀启动。调用一列链接到说明调用形式的那一页：应用自己的页面有写就用它，没写就用公开指南；没有任何来源说明时，行里直接这么写，不做猜测。
- **格式。** 这里每个技能都是纯 `SKILL.md`：front matter 里有 `name` 和 `description`，正文少于 500 行，description 的前 200 个字符里带着触发它的词。不用任何应用专属的键，也不用 `allowed-tools`（它的工具名各应用不同，还有的应用根本不读它）。
- **工具。** 技能调用 `100x`，它需要 Node 22 或更新版本以及 git，不依赖任何应用注入的东西。评审或帮手是独立进程，所以跑不了命令的应用也就跑不了 100x。

### 不能跨应用使用的前置字段

技能文件夹可以带一些只有部分应用才会读的键。这里的技能一个都不带，因为应用忽略的键等于一个被悄悄打破的承诺：

| 键 | 谁来读 | 为什么这里不用 |
|---|---|---|
| `allowed-tools` | 除 Kiro CLI 和 Zencoder 之外的所有应用 | 工具名各应用不同（Bash、run_shell_command、terminal），为某个应用写的列表换个应用就是错的。 |
| `model` | Claude Code，且仅限本地技能，MCP 服务器提供的技能不读；开放标准没有定义它 | 模型名是一个厂商的 id，为某个应用写的值在别的应用里什么也不是。100x 用 100x-setup 技能来选模型，不写在 front matter 里。 |
| `context: fork` | 仅 Claude Code | 需要独立上下文窗口的技能，就是只能在一种应用里跑的技能。 |
| `hooks` | 仅 Claude Code、Cline 和 Kiro CLI | hook 是技能依赖的行为，忽略它的应用照样会跑这个技能，只是没有 hook。 |

这些技能实际带的 front matter 是 `name`、`description`、`license`、`compatibility`、`metadata`，表格里的每个应用都读它们。

## 安装如何触达一个应用

| 途径 | 做什么 | 适用 |
|---|---|---|
| `100x install` | 把每个技能链接进 `~/.agents/skills` | 读取共享文件夹的应用 |
| `100x install --also <id>` | 同时链接进该应用自己的文件夹 | 读取自己文件夹的应用 |
| `100x install --also all` | 本机上存在其文件夹的每个应用 | 装了多个应用的机器 |
| `100x install --also-dir <folder>` | 按路径处理该应用读取的任意文件夹 | 本表未收录的应用 |
| `100x install --project [<dir>]` | 把它们复制到 `<dir>/.agents/skills` | 读取仓库的云端或沙箱智能体 |
| `100x install --project --project-apps <id,...>` | 复制到该应用在仓库内读取的文件夹，例如 `.claude/skills` | 打开在检出目录上、其仓库文件夹不是共享文件夹的应用 |

id 就是下面表格里的那些。`100x install --dry-run` 会打印它打算在哪里建什么链接；一台有三十个应用文件夹的机器，结尾只点名三个，其余给个数量。

## 有自己的技能文件夹的应用

| 应用 | 调用 | 技能文件夹 | 文件夹出处 |
|---|---|---|---|
| Adal (`adal`) | 没有出处说明 | `~/.adal/skills` | 共享表 |
| AiderDesk (`aider`) | 没有出处说明 | `~/.aider-desk/skills` | 共享表 |
| Amp, Replit and Universal (`amp`) | 没有出处说明 | `~/.config/agents/skills` | 共享表 |
| Antigravity (`antigravity`) | 没有出处说明 | `~/.gemini/config/skills` | 共享表 |
| AstrBot (`astrbot`) | 没有出处说明 | `~/.astrbot/data/skills` | 共享表 |
| Autohand Code (`autohand`) | 没有出处说明 | `~/.autohand/skills` | 共享表 |
| Bob (`bob`) | 没有出处说明 | `~/.bob/skills` | 共享表 |
| Claude Code (`claude`) | [`/100x`](https://code.claude.com/docs/en/skills) | `~/.claude/skills` | 其自身的文档 |
| Code Studio (`codestudio`) | 没有出处说明 | `~/.codestudio/skills` | 共享表 |
| CodeArts Agent (`codearts`) | 没有出处说明 | `~/.codeartsdoer/skills` | 共享表 |
| CodeBuddy (`codebuddy`) | 没有出处说明 | `~/.codebuddy/skills` | 共享表 |
| Codemaker (`codemaker`) | 没有出处说明 | `~/.codemaker/skills` | 共享表 |
| Command Code (`commandcode`) | 没有出处说明 | `~/.commandcode/skills` | 共享表 |
| Continue (`continue`) | 没有出处说明 | `~/.continue/skills` | 共享表 |
| Cortex (`cortex`) | 没有出处说明 | `~/.snowflake/cortex/skills` | 共享表 |
| Crush (`crush`) | 没有出处说明 | `~/.config/crush/skills` | 共享表 |
| Deep Agents (`deepagents`) | 没有出处说明 | `~/.deepagents/agent/skills` | 共享表 |
| Firebender (`firebender`) | 没有出处说明 | `~/.firebender/skills` | 共享表 |
| ForgeCode (`forge`) | 没有出处说明 | `~/.forge/skills` | 共享表 |
| Hermes Agent (`hermes`) | 没有出处说明 | `~/.hermes/skills` | 共享表 |
| iFlow CLI (`iflow`) | 没有出处说明 | `~/.iflow/skills` | 共享表 |
| inference.sh (`inferencesh`) | 没有出处说明 | `~/.inferencesh/skills` | 共享表 |
| Jazz (`jazz`) | 没有出处说明 | `~/.jazz/skills` | 共享表 |
| Junie (`junie`) | 没有出处说明 | `~/.junie/skills` | 共享表 |
| Kimchi (`kimchi`) | 没有出处说明 | `~/.config/kimchi/harness/skills` | 共享表 |
| Kode (`kode`) | 没有出处说明 | `~/.kode/skills` | 共享表 |
| Lingma (`lingma`) | 没有出处说明 | `~/.lingma/skills` | 共享表 |
| MCPJam (`mcpjam`) | 没有出处说明 | `~/.mcpjam/skills` | 共享表 |
| MiniMax Code (`minimax`) | 没有出处说明 | `~/.minimax/skills` | 共享表 |
| Mistral Vibe (`vibe`) | 没有出处说明 | `~/.vibe/skills` | 共享表 |
| Moxby (`moxby`) | 没有出处说明 | `~/.moxby/skills` | 共享表 |
| Mux (`mux`) | 没有出处说明 | `~/.mux/skills` | 共享表 |
| Neovate (`neovate`) | 没有出处说明 | `~/.neovate/skills` | 共享表 |
| Ona (`ona`) | 没有出处说明 | `~/.ona/skills` | 共享表 |
| OpenClaw (`openclaw`) | 没有出处说明 | `~/.openclaw/skills` | 共享表 |
| OpenHands (`openhands`) | 没有出处说明 | `~/.openhands/skills` | 共享表 |
| Pochi (`pochi`) | 没有出处说明 | `~/.pochi/skills` | 共享表 |
| Posit Assistant (`posit`) | 没有出处说明 | `~/.posit/assistant/skills` | 共享表 |
| Qoder (`qoder`) | 没有出处说明 | `~/.qoder/skills` | 共享表 |
| Qoder CN (`qodercn`) | 没有出处说明 | `~/.qoder-cn/skills` | 共享表 |
| Reasonix (`reasonix`) | 没有出处说明 | `~/.reasonix/skills` | 共享表 |
| Roo Code (`roo`) | 没有出处说明 | `~/.roo/skills` | 共享表 |
| Rovo CLI (`rovodev`) | 没有出处说明 | `~/.rovo/skills` | 其自身的文档 |
| Tabnine CLI (`tabnine`) | 没有出处说明 | `~/.tabnine/agent/skills` | 共享表 |
| Terramind (`terramind`) | 没有出处说明 | `~/.terramind/skills` | 共享表 |
| Tinycloud (`tinycloud`) | 没有出处说明 | `~/.tinycloud/skills` | 共享表 |
| Trae (`trae`) | 没有出处说明 | `~/.trae/skills` | 共享表 |
| Trae CN (`traecn`) | 没有出处说明 | `~/.trae-cn/skills` | 共享表 |
| ZCode (`zcode`) | 没有出处说明 | `~/.zcode/skills` | 共享表 |

## 读取 `~/.agents/skills` 的应用

这些不需要任何旗标：每次安装都会写那个文件夹，工具最后也会说它已经触达了它们。

| 应用 | 调用 | 技能文件夹 | 文件夹出处 |
|---|---|---|---|
| Augment (`augment`) | [`/skill:100x`](https://docs.augmentcode.com/cli/skills) | `~/.agents/skills` | 其自身的文档 |
| Cline (`cline`) | [`/100x`](https://docs.cline.bot/customization/skills) | `~/.agents/skills` | 共享表 |
| Codex (`codex`) | [`$100x`](https://learn.chatgpt.com/docs/build-skills) | `~/.agents/skills` | 其自身的文档 |
| Cursor (`cursor`) | [`/100x`](https://cubic.dev/blog/cursor-skills) | `~/.agents/skills` | 其自身的文档 |
| Devin Desktop and CLI (`devin`) | [`/100x`](https://docs.devin.ai/desktop/devin-local/customizations) | `~/.agents/skills` | 其自身的文档 |
| Dexto (`dexto`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| Droid (`droid`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| fx (`fx`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| Gemini CLI (`gemini`) | [`/100x`](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md) | `~/.agents/skills` | 其自身的文档 |
| GitHub Copilot (`copilot`) | [`/100x`](https://github.com/github/awesome-copilot/blob/main/website/src/content/docs/learning-hub/creating-effective-skills.md) | `~/.agents/skills` | 其自身的文档 |
| Goose (`goose`) | [`100x`](https://github.com/block/goose/blob/main/documentation/docs/guides/context-engineering/using-skills.md) | `~/.agents/skills` | 共享表 |
| Grok (`grok`) | [`/100x`](https://docs.grok.com/build/features/skills-plugins-marketplaces) | `~/.agents/skills` | 共享表 |
| Kilo Code (`kilo`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| Kimi Code CLI (`kimi`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| Kiro CLI (`kiro`) | [`/100x`](https://kiro.dev/docs/skills/) | `~/.agents/skills` | 共享表 |
| Loaf (`loaf`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| OpenCode (`opencode`) | [`@100x`](https://opencode.ai/docs/skills/) | `~/.agents/skills` | 其自身的文档 |
| Pi (`pi`) | [`/skill:100x`](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md) | `~/.agents/skills` | 共享表 |
| Qwen Code (`qwen`) | [`/100x`](https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/skills.md) | `~/.agents/skills` | 共享表 |
| Sarvam Code (`sarvam`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| Warp (`warp`) | 没有出处说明 | `~/.agents/skills` | 共享表 |
| Zed (`zed`) | [`/100x`](https://github.com/zed-industries/zed/blob/main/docs/src/ai/skills.md) | `~/.agents/skills` | 共享表 |
| Zencoder and Zenflow (`zencoder`) | 没有出处说明 | `~/.agents/skills` | 共享表 |

## 项目级与云端智能体

云端智能体、CI 任务或容器通常读仓库而不是主目录。`100x install --project [<dir>]` 把每个技能复制到 `<dir>/.agents/skills`，这是共享智能体标准指定的文件夹，并记录自己做的每一份复制。`100x install --uninstall` 会移除整个安装，包括这些副本，但留下你改过的副本和不是它创建的文件夹。之所以复制而不链接，是因为仓库会在别的机器上打开。

Eve 和 PromptScript 只支持项目级。它们在共享表里根本没有全局文件夹，所以项目副本是唯一的进入方式：PromptScript 读 `.agents/skills`，由 `--project` 写入；Eve 读 `agent/skills`，由 `--project --project-apps eve` 写入。

skills CLI 对其中一些应用的命名与本表不同。`--also` 两种拼法都接受，所以 `--also claude-code` 和 `--also claude` 链接的是同一个文件夹。你找到的页面用 skills CLI 的 id 称呼某个应用时，下面就是对应行：`claude-code` 对应 Claude Code、`gemini-cli` 对应 Gemini CLI、`github-copilot` 对应 GitHub Copilot、`qwen-code` 对应 Qwen Code、`kiro-cli` 对应 Kiro CLI、`mistral-vibe` 对应 Mistral Vibe、`aider-desk` 对应 AiderDesk、`tabnine-cli` 对应 Tabnine CLI、`minimax-code` 对应 MiniMax Code、`posit-assistant` 对应 Posit Assistant，其余的在 `lib/apps.mjs` 里。

其中 13 个的仓库文件夹就是共享文件夹。其余 53 个在检出里读取自己的文件夹，还有 8 个压根不写仓库文件夹。`--project` 写共享文件夹；`--project --project-apps <id,...>` 还会写那个应用读取的文件夹，`--project-apps all` 则写出共享文件夹以外的每一个。

## 这里不声称什么

- **在这里跑过。** 作者在 Cursor 和 Claude Code 里跑过完整的 100x 流程。本机上有某个文件夹只能证明安装器写对了路径，不能证明 100x 在那个应用里用过。文件夹出处来自文档的，最后一列会写明是哪份文档。
- **每个应用版本。** 文件夹会在版本之间搬家。本页于 2026 年 12 月 9 日对照下面的来源核对过。某一行看起来不对时，以该应用自己的页面为准。
- **Windows 和 Linux。** 这里所有路径都相对主目录，所以各系统上路径一致。只有链接本身是应用相关的部分，而它在 Windows 上本来就会变成 junction。

## 来源

标为「其自身的文档」的 9 行读自该应用自己的页面。其余来自共享表，有对应行时对照过兼容矩阵。它们全部在 2026 年 12 月 9 日读取：

- https://raw.githubusercontent.com/vercel-labs/skills/main/docs/agents.md：各应用的文件夹表，凡未标「其自身的文档」的行都出自这里
- https://agentskills.io/specification：每一行都依赖的 `SKILL.md` 约定
- https://codylindley.github.io/ai-harness-engineering-compatibility-matrix/：所列产品中哪些读取 `.agents/skills`、`.claude/skills`、`.cursor/skills` 和 `.codex/skills`
- https://raw.githubusercontent.com/google-gemini/gemini-cli/main/docs/cli/creating-skills.md：Gemini CLI 及其 `.agents/skills` 别名
- https://opencode.ai/docs/skills/：OpenCode 及其兼容文件夹
