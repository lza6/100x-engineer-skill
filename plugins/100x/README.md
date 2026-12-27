# 100x Engineer

交给你的编码 agent 一份简报，就能拿回一个值得留下的原型。100x 会写出你如果有富余一小时就会写出的提示词。随后它把东西造出来，并把外观打磨好。它会检查那个绝不能出问题的部分，再由第二个模型分轮评审。你会得到一份报告，包含截图、测试结果以及所有仍然待定的事项。

这个插件就是技能本身。它们调用 `100x` 命令行工具，由该工具负责计时、截图、执行检查并撰写报告。请一并安装这个工具，否则技能就没有可调用的东西。工具和技能位于同一个开源仓库：[DeadInternetStudios/100x-engineer-skill](https://github.com/DeadInternetStudios/100x-engineer-skill)。

## 安装

你需要 Claude Code、Node.js 22 或更高版本，以及 git。这些技能也能加载到 Claude 的其他应用中。一次运行需要一个已安装该工具的 shell，因此实际使用和测试它的是 Claude Code。

1. 添加这个插件。在 claude.ai 上打开插件页面，添加市场 `DeadInternetStudios/100x-engineer-skill` 并安装 **100x Engineer**。在 Claude Code 中运行：

   ```text
   /plugin install 100x-engineer --marketplace DeadInternetStudios/100x-engineer-skill
   ```
2. 按照工具自己的安装说明安装一次该工具：[安装 100x](https://github.com/DeadInternetStudios/100x-engineer-skill/blob/main/docs/install.md#install-a-pinned-release)。
3. 在 Claude Code 中运行 `/100x-engineer:100x-setup`。它会询问你用的是哪个套餐，并选择由哪个模型构建、由哪个模型评审。
4. 给它一个任务：

   ```text
   /100x-engineer:100x Let me compare any stock with the S&P 500 in my stock market research app
   ```

`100x install` 会创建 `~/.100x`，在 `~/.local/bin` 中放一个指向 `100x` 的链接，并把技能链接进 `~/.agents/skills`，供读取该文件夹的 agent 使用。它不会向 `~/.claude` 写入任何内容，因此插件自带的技能是 Claude Code 能看到的唯一副本。`100x doctor` 用于检查结果。

## 模式

每个模式都是一个独立的技能。你简报里的某个词绝不会决定模式，因此 `/100x-engineer:100x an overnight oats app` 会构建一个燕麦应用。

| 技能 | 作用 |
|---|---|
| `100x` | 一个修复、一个功能或一个应用。它会判断任务规模，并在最后给出证明。 |
| `100x-cook` | 输入一句话，输出一个成品。持续修复，直到一位全新的评审表示可以发布。 |
| `100x-mockup` | 大约 15 分钟内给出第一版样子。没有评审，并且它会明确说明这一点。 |
| `100x-overnight` | 适用于你准备离开时。在设定时间内运行一份或多份简报。 |
| `100x-wrapup` | 适用于有截止期限时。让主路径可用，其余部分先隐藏。 |
| `100x-solo` | 全程在一个对话中完成，没有助手，也没有第二个模型。 |
| `100x-judge`, `100x-grind` | 对已有成果进行多轮评审。Grind 会持续修复，直到评审表示可以。 |
| `100x-continue`, `100x-status`, `100x-report` | 接续未完成的运行，说明当前进展，或列出已完成的运行。 |
| `100x-setup`, `100x-adhd`, `100x-bakeoff` | 选择模型，把想法聊成简报，或拿技能与不使用技能做对比测试。 |

## 它运行、发送和获取什么

这个插件没有 hooks，没有 commands，没有 agents，也没有 MCP servers。它自身不发送任何内容。它是 Markdown 指南，加上 `skills/100x/assets/` 里的六个小型测试模板。该目录不接受脚本文件，因此每个模板都是内含代码的 Markdown 文件。Claude 会把代码保存为你项目中的脚本，并在那里运行它。

技能会让 Claude 做以下事情，全部在你的计算机上完成：

- 运行 `100x` 命令、你项目自己的构建和测试，以及本地开发服务器。
- 用 Playwright 对它构建的页面截图，浏览器处于静音状态。
- 在你项目中写入一个不纳入 git 的 `.100x/` 文件夹。写入一个由 git 跟踪的 `verify/` 文件夹，其中包含已检查属性的记录。在你的仓库中提交。它从不推送到远端（remote），也不会打开 pull request。
- 使用 Claude 自己的 subagent 工具，为评审和隔夜子任务启动助手。助手在你的权限下读写你的项目。

只有以下这些会访问网络，而且只有你要求时才会发生：

- 你的模型服务商能看到简报和 Claude 读取的文件，与任何 Claude 会话一样。
- `100x browsers` 会从 npm 和 Playwright 的下载服务器，把 Playwright 1.65.1 及其指定的 Chromium 构建下载到 `~/.100x`。版本固定在工具中，每个包的 npm 完整性哈希（SHA-512）也固定在其中。工具安装时关闭了 package scripts，因此安装期间不会运行包中的任何内容。安装完成后立即校验哈希，并在执行浏览器下载前再校验一次。如果哈希不一致，工具会删除该包，包括它在前缀的 manifest 和 lockfiles 中的条目，然后停止。
- 实时数据模板 `fresh-data-check.mjs` 会向你提供的 URL 发起一次 GET 请求以读取时间戳。它不发送你的任何 headers 或 body，不读取凭据，并且只针对简报中指定的来源运行。
- 当你的项目已经有部署配置（Vercel、Netlify、Cloudflare Pages、Firebase 或 Fly）时，一次运行会部署一个 **preview**（预览）。它使用你机器上已经登录的账号，并且绝不使用生产标志，除非你的简报明确写了 "deploy to production"。它不会创建账号，也不会粘贴令牌。
- 仅在 Cursor 上，`100x helper setup`、`login` 和 `run` 会从 npm 安装 `@cursor/sdk` 1.4.2，它需要的每个包都以同样的方式固定版本，并在你自己的 Cursor 账号上启动助手。你在浏览器中登录一次，或自行设置 `CURSOR_API_KEY`。100x 从不打印密钥。助手的任务及其读取的内容会发送给 Cursor。Claude Code 用户永远不需要这些。

`100x` 工具没有分析统计，也没有自己的服务器。

## 数据

- `~/.100x/` 存放你的设置（`config.json`）、一个你可以编辑的配置文件（`profile.md`），以及已完成运行的列表。`<project>/.100x/` 存放单个项目的简报、决策、截图和报告。两者都留在你的计算机上，直到你删除它们。
- `100x install --uninstall` 会移除安装器创建的内容。

## 更多

- 文档与源码：[github.com/DeadInternetStudios/100x-engineer-skill](https://github.com/DeadInternetStudios/100x-engineer-skill)
- 缺陷与问题：[提交 issue](https://github.com/DeadInternetStudios/100x-engineer-skill/issues/new)
- 安全：[如何报告问题，以及工具会接触你机器上的哪些内容](https://github.com/DeadInternetStudios/100x-engineer-skill/blob/main/SECURITY.md)
- 许可证：MIT。部分内容改编自 [pstack](https://github.com/cursor/plugins/tree/main/pstack)，同样为 MIT。见 `NOTICE.md`。
