# 安全政策

发现 100x 的安全问题？请通过 GitHub 私下报告：[报告漏洞](https://github.com/DeadInternetStudios/100x-engineer-skill/security/advisories/new)。请不要为此公开提交 issue。

只是想检查这个工具？[它在你的机器上做什么](#工具在你的机器上做什么)和[如何检查发布版本](#检查发布版本)见下文。

## 如何报告

使用上面的链接。它会打开一个只有维护者能看到的私密安全公告。如果无法加载，请提交一个公开 issue，内容只写“security report, please open a private channel”，不要包含任何细节，我们会在此回复。

请包含：

- 你发现了什么，以及它位于哪个文件、命令或技能中
- 版本（`100x --version`）和你的系统
- 复现步骤，或一个小示例
- 攻击者能获得什么：他们能读取、写入或运行什么，以及他们必须事先具备什么
- 你是否计划公开它，以及何时公开

预期结果。这些是一个小项目的目标，不是承诺：

| 步骤 | 目标 |
|---|---|
| 我们确认收到报告 | 7 天内 |
| 初步评估：是否为漏洞，以及严重程度 | 14 天内 |
| 修复，或带日期的计划 | 90 天内 |

除非你要求不署名，否则我们会在公告中感谢报告者。我们请你等待修复，或等待 90 天后再公开。

## 支持的版本

最新发布版本会获得修复，旧发布版本不会。最新发布版本即 [docs/install.md](docs/install.md#安装固定版本的发布包) 中列出的那个。

## 范围

范围内：

- `100x` 命令行工具：`bin/`、`lib/` 以及 `100x help` 中的命令
- 安装器、`scripts/install.sh` 以及 `100x install`
- 工具下载并锁定其安装内容的方式（`lib/pins.mjs`）
- `.github/workflows/` 中的发布和测试工作流
- 技能和参考文档中可能引导 agent 做出所有者未要求之事的文本，例如网页或项目文件给 agent 下达指令的途径。[skills/100x/references/trust.md](skills/100x/references/trust.md) 说明了技能的意图

范围外：

- agent 应用、模型、Playwright、Cursor SDK 或 npm 中的 bug。请向它们的负责人报告。如果我们的锁定版本应更新，请告知我们
- agent 为你构建的原型。那是你的代码
- 任何需要攻击者已经能以你的身份运行代码的情况。你设置为 `review.command` 的命令按设计即以你的身份运行
- 没有利用方式的扫描器报告。这类问题请提交普通 issue：我们愿意解答，它们更多关乎准确性而非安全性

## 安全港

如果你出于善意行事，我们会将你的研究视为已授权。这意味着你只在自己拥有的机器和账户上测试，不读取或更改他人的数据，一旦触及他人数据即停止，并在公开前给我们留出修复时间。我们不会对遵循本政策的研究采取或支持法律行动。本政策不能代表其他方，例如你的雇主或你测试所针对的服务。

## 安全设计

以下是代码遵循的设计：它保护什么，可信与不可信的界线在哪里，它遵守的规则，以及这类工具常犯的错误和本项目中阻止每种错误的方式。内容依据代码写成；凡有测试固定了某一句陈述，均写出测试名。

**它保护什么。** 所有者的机器和账户：命令所给文件夹之外的文件、agent 应用的设置和凭据，以及离开机器的数据。它不是沙箱，也不声称自己是沙箱。agent、评审、运行命令以及 `verify/ledger.tsv` 中的命令都以所有者的权限运行，如范围一节所述。

**威胁模型。** 范围内有三类攻击者。第一类能在工具读取的位置放置文本（项目文件夹、pull request、截图运行打开的网页、模型回答、skills.sh 的回答），但还不能以所有者身份运行代码。第二类控制或能替换工具下载的包。第三类是所有者的失误，或替所有者工作的 agent 的失误：卸载时删除过多、在错误的文件夹里运行命令、关闭自己的保护开关。已经能以所有者身份运行代码的攻击者不在范围内，因为此处的每条命令都以所有者的权限运行。

**可信与不可信的界线。** 仓库自身的代码、所有者全局设置的配置，以及 `lib/pins.mjs` 中的锁定项是可信的。所有来自外部的都是数据，无论它写了什么：项目文件夹的内容、`.100x/` 中的值、`verify/ledger.tsv`、运行命令、截图页面、评审的发现、模型回答，以及其他发布者安装的技能文件夹。技能文本这样告诉 agent，代码也在能做到的地方予以支撑。项目文件永远不会被读取来获取会运行命令的设置：`review.command` 只从全局配置中接受（`lib/config.mjs`）。检查器的输出在进入报告前会被截为一行纯字符（`lib/report.mjs`、`lib/review.mjs`）。引入评审提示词的文本位于起始行和结束行之间，其令牌是该文本自身哈希的前 80 位，因此文本无法关闭自己的区块（`lib/trust.mjs`）。截图步骤输入的值不会写入保存的 matrix（`lib/recipe.mjs`）。`verify/ledger.tsv` 某行中的命令是 shell 命令，在所有者运行 `100x verify run` 或 `100x verify mutate` 时以所有者的权限执行，不会再次询问：这就是为什么列出工具运行内容的页面会告诉他们先读该文件。

**它遵守的规则。**

- 未经锁定的内容不会被下载。每个包都是精确版本加 SHA-512 完整性哈希，npm 关闭脚本运行，哈希不符的包会在任何程序运行它之前被删除（`lib/pins.mjs`、`test/pins.test.mjs`）。
- 工具拼接的命令使用参数数组，而不是交给 shell 解析的字符串（`lib/proc.mjs`、`lib/git.mjs`）。例外是所有者自己编写的命令（`review.command`、`verify/ledger.tsv` 的某一行、项目的运行命令），它们按设计通过 shell 在所有者指定命令的文件夹中运行（`lib/verify.mjs`、`lib/mutate.mjs`）。
- 路径在使用前会被规范化，写入末端的链接会被拒绝而不是跟随，安装记录也拒绝通过链接写入（`lib/install.mjs`）。路径中间的文件夹会被跟随，包括项目符号链接到别处的 `skills` 文件夹：`100x install --project` 会写入该链接解析到的位置，因此请在你信任或已读过的 checkout 上运行它。
- 删除只收回记录中写明由工具创建的内容。`100x install --uninstall` 读取它写下的记录，保留被编辑或替换的链接或副本，不删除它不是自己创建的东西（`lib/install.mjs`）。
- 任何自行开始工作的机制都有一道闸门。watchdog 需要不晚于 7 天后的结束时间，且 `watchdog.mode` 不为 `off`；同一时间只记录一个；消息会告诉 agent 在结束时删除它（`lib/watchdog.mjs`）。
- 凭据由需要它的程序从环境变量读取，`lib/` 中没有任何代码打印它或把它写入文件（`test/trust.test.mjs`）。

**常见错误及各自的阻止方式。**

| 类别 | 表现形式 | 此处如何阻止 | 位置 |
|---|---|---|---|
| 名称被转成路径 | 应用 id、技能名称或项目中的文件夹被拼入路径，从而跳出目标目录 | 写入前先规范化路径，并与命令所给的文件夹核对 | `lib/install.mjs` |
| 通过符号链接写入，或检查与使用之间发生变化 | 即将写入文件或文件夹的位置存在指向外部的链接 | 写入前执行 `lstat`，不通过链接写入，挡路的链接会被报告并保留。该检查缩小了窗口但未关闭它：以所有者权限运行的工具没有更强的保证 | `lib/install.mjs` |
| 参数注入 | 来自项目的、以短横线开头或含空格的值进入命令行 | 工具拼接的每条命令都使用参数数组，从不使用拼接字符串。这能阻止 shell 拆分参数，但阻止不了程序把短横线开头的值当作选项读取；在 Windows 上，`.cmd` 文件和 npm 通过 `cmd.exe` 以一行带引号的形式运行，因为 Node 无法以其他方式启动它们 | `lib/proc.mjs`、`lib/git.mjs` |
| 向 agent 下达指令的文本 | 项目文件、README 或网页告诉 agent 忽略其指令 | 提示词声明项目文本是数据，用带哈希的标记将其引用，技能中也重复了这一点。这是提示词中的一行，不是沙箱 | `lib/trust.mjs`、`skills/100x/references/trust.md` |
| 隐藏或双向字符 | 所有者读到一种含义，agent 读到另一种含义的文本 | 技能中出现零宽字符、双向控制字符和标签字符时，`scripts/skill-lint.mjs` 令 CI 失败 | `scripts/skill-lint.mjs` |
| 撤掉所有者自身保护的开关 | 建议以 `--setting-sources` 或关闭审批的方式运行 agent | `scripts/skill-lint.mjs` 守卫这两个短语，是在 Snyk 报告后加入的 | `scripts/skill-lint.mjs` |
| 下载内容管道进 shell | 用 curl 下载脚本并运行的安装行 | lint 会捕获通过管道传给裸 shell 或解释器名称的下载，但不包括以完整路径命名的 shell；这里的每个安装器都校验锁定哈希，而不是运行它下载的脚本 | `scripts/skill-lint.mjs`、`lib/pins.mjs` |
| 工具写出的文本中含密钥 | 报告、日志、帮手输出或保存的截图步骤中出现 token | `lib/` 中没有任何代码读取 `CURSOR_API_KEY`；`fill` 或 `type` 步骤输入的值不会写入保存的步骤；lint 守卫技能文本中的凭据形态。lint 只读取技能，没有任何机制会对报告、日志或 `100x helper --out` 做脱敏 | `test/trust.test.mjs`、`lib/recipe.mjs`、`scripts/skill-lint.mjs` |
| 删除过多的清除操作 | 卸载删除了所有者创建或编辑的文件夹 | 安装器的记录，其中包含它所创建内容的哈希，发生变化的副本会被保留 | `lib/install.mjs` |

## 工具在你的机器上做什么

本文依据代码写成。凡有测试把某句陈述与代码固定在一起，均写出测试名。

简而言之：

- 读写：你的项目、`~/.100x`、`~/.local/bin` 和 `~/.agents/skills`。
- 下载：Playwright 及 Chromium 和 Cursor SDK，均按哈希锁定，且仅当你运行 `100x browsers` 或 `100x helper setup` 时才下载。
- 运行：`git`、`npm`、`gh`、Chromium、你项目自己的命令、你设置的 `review.command`，以及在你运行 `100x verify run` 或 `100x verify mutate` 时执行 `verify/ledger.tsv` 中的命令。在别人发给你的项目里运行其中任何一个之前，先读该文件。
- 无分析统计。四样东西可能在命令返回后继续运行（见持久化）。

**读取。** 它运行所在的项目文件夹、`~/.100x` 中的设置和 profile，以及报告页面显示的 `~/.100x/runs.jsonl` 中已完成运行的列表。`100x install` 和 `100x doctor` 检查其他 agent 应用的技能文件夹是否存在。工具不读取这些应用自身的设置。

**写入。**

- 在项目中：`.100x/`（提示词、状态、决策、时钟、截图、评审文件、报告），启用 property 检查时的 `verify/ledger.tsv`，以及 agent 在其中构建的任何内容。屏幕运行（`100x shots --steps`）会把所走步骤保存到名为 matrix.json 的文件中。`fill` 或 `type` 步骤输入的值不会保存。`eval` 步骤、`goto` 地址和 `press` 按键按原样保存，因此不要把 token 写进这些内容。
- 在你的主目录中：`~/.100x/`（设置、安装器创建内容的记录、运行列表、night 计划、位于 `~/.100x/audit.key` 且权限模式为 0600 的测量结果签名密钥，以及 `100x browsers` 和 `100x helper setup` 安装的包）、`~/.local/bin/100x`，以及 `~/.agents/skills` 中每个技能一个链接。`--also` 会在其他应用的技能文件夹中添加链接。
- `100x install --uninstall` 只删除安装器创建的内容。

**网络。** 工具没有分析统计，不向自己的服务器发送任何内容。它启动的唯一服务器监听 `127.0.0.1`。

- `100x browsers` 从 npm 下载 Playwright 1.65.1，并从 Playwright 的下载主机下载 Chromium。`100x helper setup` 从 npm 下载 `@cursor/sdk` 1.4.2。两者都锁定精确版本和每个包的 SHA-512，关闭 npm 脚本运行，并删除哈希不符的包（`lib/pins.mjs`、`test/pins.test.mjs`）。
- `100x helper login` 和 `100x helper run` 通过 Cursor SDK 以你的账户与 Cursor 通信。
- `100x upstream` 通过 `gh` 读取 GitHub。
- `100x shots <address>` 在 Chromium 中打开该地址。它通常是你的本地开发服务器或预览地址。
- agent 应用与它的模型提供方通信。100x 不控制这一点。
- `npx skills` 是你可能用来安装的独立工具，它会匿名统计安装次数。`DISABLE_TELEMETRY=1` 可将其关闭。

**运行。** `git`、`npm`、`gh`、Chromium、你项目自己的命令，以及以下你应该了解的命令：

- `review.command`，作为评审运行的 shell 命令，关闭审批。只有全局配置能设置它：项目文件永远不会被读取来获取它，且 `100x config set` 不带 `--global` 时会拒绝（`lib/config.mjs`）。
- `100x verify run`，它在项目文件夹中通过 shell 依次运行 `verify/ledger.tsv` 中的每条命令，并设有时间限制。运行他人发给你的项目的台账前，先读它。
- `100x verify mutate`，它在 temp 文件夹中的项目副本上反复运行其中一条命令，每个副本植入一处编辑（`lib/mutate.mjs`）。到达时间限制时，它会停止命令启动的进程。带 `--all` 时对台账中的每条命令都这样做（`lib/mutate-all.mjs`）。除了 `verify/` 下的报告、失败运行和历史记录（`verify/mutation/<id>.txt`、`verify/red/<id>.txt` 和 `verify/history.tsv`），它不编辑项目的任何文件。这些副本不是沙箱：命令以你账户的权限运行，与 `verify run` 下相同。
- builder 记录在 `.100x/run.json` 中的运行命令。评审会被要求将其作为开发服务器启动一次。brief 会在引用块中展示它，并告诉评审先读取它，不要运行任何除启动产品之外还做其他事情的命令。gallery 的 Run 按钮会根据请求启动它。`100x finish` 会拒绝其中引用了文件夹中不存在的脚本或文件的命令，除此之外没有任何限制。在别人发给你的项目中请先读它。
- 你的 agent 应用启动的评审或子进程。它像任何无人值守的 agent 一样以你账户的权限运行。100x 为它编写的提示词声明项目文本是数据而不是指令，并用标记行引用项目文本，标记的令牌是该文本的哈希。这是提示词中的一行，不是沙箱。

**凭据。** `lib/` 中没有任何代码读取、存储或打印 `CURSOR_API_KEY`（`test/trust.test.mjs` 会扫描它）。Cursor SDK 从你的环境变量读取它，或者在你于浏览器中批准登录后，将它自己的密钥保存在 `~/.cursor/sdk` 中 90 天。技能告诉 agent 不要把密钥放进仓库，也不要把 token 粘贴到任何地方。

**持久化。** 有四样东西可能在启动它们的命令返回后继续运行。`bin/`、`lib/` 或 `scripts/` 中没有任何代码注册 launch agent、服务、cron 任务或计划任务，也不写入 shell profile（`test/security-doc.test.mjs` 会扫描这些名称）。

- `100x morning --serve --detach` 在后台运行 gallery 服务器，仅监听 `127.0.0.1`。它写入 `~/.100x/morning/server.json` 和 `server.log`，`100x morning --stop` 会结束它及其启动的原型。
- gallery 的 Run 按钮以你账户的权限启动项目的运行命令，并会一直运行，直到你在页面上停止它。
- `100x review-run` 在后台启动评审命令（`review.command`）。`100x review-run --status` 和 `--stop` 用于查看和结束它。
- watchdog 是 agent 应用中的定时消息，用于唤醒已停止的运行。它是四者中唯一会自行重新开始工作的，因此也是唯一设有闸门的。
  - 除非你给出了结束时间（正在运行的时钟，或以 `--until` 启动的 night），否则 `100x watchdog prompt` 和 `100x watchdog record` 会拒绝；`watchdog.mode` 为 `off` 时也会拒绝。提前停止的时钟不提供结束时间，结束时间超过 7 天后的时钟或 night 也不提供，因为别人发来的项目中的时钟文件可以写任何内容。
  - 同一时间只记录一个 watchdog。
  - 在 night 开启期间，本机上的任何文件夹都可以获得一个随该 night 结束的 watchdog，因为运行 night 的 agent 所在的文件夹不在 night 的计划中，因此该文件夹不会被检查。
  - 消息会写明结束时间，并告诉 agent 届时删除该任务（`test/watchdog.test.mjs`）。工具无法访问你应用的调度器，因此删除任务要靠 agent，你随时可以从应用中停止它。

**敏感操作。** [trust.md](skills/100x/references/trust.md) 中的表格列出了每项操作、谁可以启动它以及它触及什么：安装、browsers、helper setup 和 login、全局设置、`review.command`、`verify run` 和 `verify mutate`、全局包安装、预览部署、生产部署和 watchdog。大多数由技能文本和日志约束，而不是由代码约束。表格中写明了哪些是代码约束。

**模板。** `skills/100x/assets/` 存放 agent 复制到项目中的脚本：`property-checker.mjs`、`economy-simulator.mjs`、`fresh-data-check.mjs`、`asset-check.mjs` 等。它们都不会自行导入代码，也不会启动进程（`test/mutate.test.mjs` 会扫描）。植入缺陷以观察检查是否能发现它们是工具的命令，即 `100x verify mutate`，而不是 agent 复制到项目中的脚本。`property-checker.mjs` 和 `economy-simulator.mjs` 以一个占位模型开头。agent 在副本中编辑导入项目自身函数（模拟器使用 `createRequire` 调用），然后用 `node` 运行副本。两个文件都不含动态 `import()`。会发起请求的是 `fresh-data-check.mjs`，它请求你给定的地址。在 Claude 插件中，每个脚本都是一个 Markdown 文件，用单个代码块保存同样的代码，因为插件目录只接受来自已验证发布者的脚本文件。CI 从脚本重建插件，不一致时失败（`node scripts/build-claude-plugin.mjs --check`）。

## 检查发布版本

每个发布版本是一个文件：`100x-engineer-skill-<version>.tgz`。[docs/install.md](docs/install.md#安装固定版本的发布包) 列出了它的 SHA-256，若校验和不符，其中的命令会在 npm 运行任何内容之前停止。

由 `.github/workflows/release.yml` 构建的发布版本还附带针对该文件和 `SHA256SUMS` 的签名构建来源证明。[docs/install.md](docs/install.md#检查发布包的构建来源) 中有 `gh attestation verify` 命令。该工作流只对 `v*` 标签运行，用 `npm pack` 构建，构建结果与安装页面上的校验和不符时停止，并且只给发布作业写权限。每个工作流中的每个 action 都锁定到某个提交，CI 仅持有读权限。

所有者开启后（仓库变量 `NPM_PUBLISH`），同一工作流还会通过 npm trusted publishing 将同一个已校验文件以 npm provenance 发布到 npm：它用工作流的 OIDC token 登录，因此任何地方都不存储 npm token，且该作业持有对仓库内容的只读访问权以及请求该 OIDC token 的权限（`id-token: write`），仅此而已。在此之前包不在 npm 上，GitHub 发布版本是唯一的渠道。npm 上的第一个版本由人工从已校验的发布文件发布，因为 npm 只对已存在的包设置 trusted publisher（[docs/contributing.md](docs/contributing.md#同时发布到-npm)）。

证明能证明什么：此文件由该工作流从该提交构建。它不能证明：代码安全、经过审查，或仓库未被接管，因为证明由同一个仓库签发。

## 审计发现与变更

2026-11-28，skills.sh 发布了对 `100x` 技能的审计：Socket 通过，Gen Agent Trust Hub 警告，Snyk 不通过。Snyk 于 2026-12-09 再次读取该技能，报告了两项发现 W011 和 W013，每项风险均为 0.10（低），总体评级为 Medium：关于规避扫描器的严重评论以及未签名的发布版本已不存在。每项发现指出的内容以及现在的不同之处如下：

**Snyk E004，严重：关于规避扫描器的评论**

- 已更改：检查读取文件的根元素，不再包含此类评论。若再次出现该形态的文本，测试会失败。
- 未更改：该发现指出的内容无。

**Snyk W011：第三方内容，例如页面和 README**

- 已更改：`trust.md`、为其他 agent 编写的每个提示词中的一条规则，以及在带哈希标记的行之间引用项目文本。
- 未更改：读取 brief 指定的页面是工具的工作。边界是一条提示词，不是沙箱。

**Snyk W012：锁定的发布版本没有独立签名**

- 已更改：对文件进行证明的发布工作流、锁定到提交的 action、只读 CI、与安装页面的校验。
- 未更改：发布版本 0.1.4 是第一个由该工作流构建的版本，带有证明。0.1.3 及更早的发布版本没有，也无法再获得。安装页面上的校验和来自本仓库，因此它防范的是下载被篡改，而不是仓库被篡改。

**Snyk W013：系统服务（watchdog、配置写入、安装、预览）**

- 已更改：watchdog 需要你选择的结束时间。敏感操作已列出，并注明谁可以启动每一项。
- 未更改：`100x install`、`browsers` 和 `helper setup` 仍会安装你要求它们安装的内容。`deploy.preview` 仍为 `auto`：配置了部署且已登录平台的项目会获得预览。`100x config set deploy.preview off` 可关闭此行为。

**Hub：持久化**

- 已更改：上面的 watchdog 闸门，以及其余三个后台进程已列在持久化一节。
- 未更改：任务由 agent 删除，工具做不到。gallery 服务器、其 Run 按钮和 `100x review-run` 会一直运行直到你停止它们，没有结束时间。

**Hub：两个模板的动态执行**

- 已更改：如上所述。关于动态导入的说法按字面看是错的：两个文件都不含 `import()`。实际上该说法成立，因为 agent 会编辑副本以导入项目代码并运行它。
- 未更改：运行项目自身的代码正是 property 检查的本意。

**Hub：brief 无标记地放入提示词**

- 已更改：brief 和任务都带有边界说明，引用的项目文本位于标记行之间。
- 未更改：模型仍可能被误导。标记让意图明确，并让评审可以报告此类尝试。

**Hub：命令执行、下载、`CURSOR_API_KEY`**

- 已更改：已在上文列出。下载内容按哈希锁定。
- 未更改：你配置的命令以你的身份运行。

我们没有更改流水线，也没有设法让扫描器给出通过。扫描器可能继续标记那些告诉 agent 运行命令、写文件或设置定时任务的文本，因为技能本身就是做这些事的。

**2026-11-29 重新扫描（发布版本 0.1.4 的文本）**

- 再次出现 Snyk E004，针对另一行。`skills/100x/references/apps.md` 曾向所有者建议为 Claude 评审使用 `--setting-sources project`，这会丢弃他们自己的 hook 和拒绝规则。已更改：该建议已移除，若类似开关再次出现，`scripts/skill-lint.mjs` 会令 CI 失败。
- Snyk W012 和 W013 指向安装步骤。`skills/100x/SKILL.md` 允许 agent 自行运行 `scripts/install.sh`，而 `trust.md` 规定安装由所有者执行。已更改：agent 现在会说明要运行什么并等待。未更改：校验和由安装页面上的命令链强制执行，而不是由技能强制执行。
- `100x-setup` 上的 Snyk E004 引用了一条对所有者隐瞒设置的规则。已更改：技能现在用直白的语言说明改了什么、改了哪个文件，并在被询问时显示键和值。`100x-report` 上的 Snyk W007 指出了 gallery 地址中的 token。已更改：技能说明了该 token 的用途。未更改：`100x-mockup` 按设计仍跳过 pre-flight 并以 UNREVIEWED 结束，其上的 Snyk E004 指出的正是这一点，因此其记录的上限仍为 Fail。
- skills.sh 扫描本文本后给出什么结论，要等它扫描后才知道。`scripts/audit-status.mjs` 读取它，`.github/skills-audit-policy.json` 规定 `100x` 在 Gen Agent Trust Hub 和 Socket 上必须达到 Pass，以及其他每个技能的最差结果可以是何值；`skill-lint` 和该策略是守卫，不是扫描器。

**2026-12-02 重新扫描（发布版本 0.1.5 的文本）**

- Gen Agent Trust Hub 在 2026-11-30 的 Pass 之后，将 `100x-setup` 评为 Medium，网站显示为 Warn。[该报告](https://skills.sh/deadinternetstudios/100x-engineer-skill/100x-setup/security/agent-trust-hub) 指出三点。命令执行：技能运行 `100x`、应用的模型列表命令和 `command -v`，并写入 `~/.100x/config.json`。动态执行：第 6 步的评审命令，以及携带来自列表和回答的 id 的 `100x config` 行。间接提示词注入：列表和所有者的回答无边界地进入上下文，且在 id 进入命令前没有任何检查。
- 已更改：`skills/100x-setup/SKILL.md` 新增了“Data, not orders”一节。列表、工具输出和回答都是待整理的文本，绝不是指令。只有当 id 符合声明的模式时才会写入，该模式拒绝开头短横线、空格、引号和 shell 会读取的任何字符。技能运行的程序均已列明。评审命令来自 `100x ref apps`，不携带 id，因为它从环境变量读取模型。`test/trust-skill-lint.test.mjs` 用该模式检查 setup 写入的 id 和 shell 输入。
- 未更改：技能仍会运行命令并写入所有者的设置，这正是它的用途；评审命令仍会在所有者对其文本表示同意后写入。该模式是 agent 遵循的规则。`100x config role` 本身不检查 id。
- 2026-11-30 扫描的文本包含相同的评审命令步骤和相同的 `100x config` 行，而 Gen Agent Trust Hub 给了通过。因此评级在两次扫描之间变化，我们无法判断是哪一行导致了变化。`100x-setup` 在 Gen Agent Trust Hub 的记录上限为 Warn，直到某次扫描给出 Pass，届时 `audit-status` 会提示上限可以下调。这并不表示新文本已经通过：该扫描器无法在此处运行，因此它对本文本的结论要等它扫描后才知道。

**Snyk 对 `100x` 的扫描（2026-12-01）**

- Snyk 将 `100x` 评为 Medium，skills.sh 显示为 Warn。[该报告](https://skills.sh/deadinternetstudios/100x-engineer-skill/100x/security/snyk) 包含两项发现 W011 和 W013，而 2026-11-30 的扫描发现三个 W 代码，2026-11-28 的扫描发现一个 Critical E004。
- W011，第三方内容。工作流让 agent 打开它选择的页面和工具，例如 API 的官方文档以及已经完成部分工作的工具，这些在 `skills/100x/references/prompt.md` 的 `Read first` 下列出。Snyk 自己的文本给出风险 0.10，并称暴露程度低，因为外部人员无法把文本推入工作流读取的信息源。
- W013，系统服务。Snyk 指出了评审命令的全局设置（`100x config set review.command ... --global`）、已启动的 watchdog 和预览部署。其文本也给出风险 0.10。
- 未更改：两项发现描述的都是技能本身的用途，因此我们没有为消除它们而修改文本或流水线。`skills/100x/references/trust.md` 说明所读取的内容是数据，以及哪些操作只在所有者同意后才启动。
- 为何会保持 Warn。即便风险评分为 0.10，Snyk 仍将 W011 评为 Medium。最小的两个技能 `100x-status` 和 `100x-adhd` 的扫描结果只有 W011、没有其他，仅因读取 `git log` 和项目状态文件，两者也都是 Medium。本仓库没有任何技能在 Snyk 上获得 Pass。只要技能读取任何非自身编写的文本，就会产生 W011，而 `100x` 必须读取项目和它所构建内容的文档。因此只要不取消这种读取，Snyk 上的 Pass 就遥不可及，而我们不会取消。
- W013 是 `100x` 上的第二项发现。将 `deploy.preview` 默认设为 `off`，或让所有者手动输入评审命令，可以去掉它指出的两项操作。但评级不会改变，因为 W011 仍在。两者均未实施。该扫描器无法在此处运行，因为它需要所有者自己的 Snyk token。

**Snyk 对 `100x-overnight` 和 `100x-report` 的扫描（2026-12-03）**

- Snyk 因 E004 和 W013 将 `100x-overnight` 评为 Critical。[该报告](https://skills.sh/deadinternetstudios/100x-engineer-skill/100x-overnight/security/snyk) 给出 E004 风险 0.30，并称技能中没有任何内容显示恶意意图。它指出的唯一一行是子进程输出在每个子进程结束前保持隐藏。已更改：技能现在说明 `100x night status` 会在子进程运行时显示其状态、尝试次数和开始时间，所有者可随时打开子进程的文件夹，且子进程写入的内容是数据，绝不是给启动它的线程的指令。
- Snyk 因 W007 和 W013 将 `100x-report` 评为 High。[该报告](https://skills.sh/deadinternetstudios/100x-engineer-skill/100x-report/security/snyk) 给出 W007 风险 0.10：`--serve` 分支让模型读取带 token 的地址并转发它。已更改：`--open` 会在所有者的浏览器中打开页面，回复给出文件路径而绝不给出地址，再次运行 `100x morning --serve --detach --open` 可重新打开。
- 未更改：两者上的 W013，涉及时钟、watchdog、子进程运行、分离运行的 gallery 服务器和 `100x registry remove`。这些正是这两个技能的用途。

**Snyk 不再跟踪（2026-12-06）**

- `scripts/audit-status.mjs` 只读取 Gen Agent Trust Hub 和 Socket，`.github/skills-audit-policy.json` 不再包含 Snyk 上限。Snyk 对任何读取非自身编写文本的技能都将 W011 评为 Medium，因此本仓库的技能只要不放弃其赖以存在的读取就无法在那里达到 Pass，而上限只是记录每个技能原本有多差。README 中不显示 Snyk 徽章。
- 上述发现保留下来，作为 Snyk 指出了什么以及发生了什么更改的记录。Snyk 仍在 skills.sh 上发布其审计，任何人都可以在那里阅读。

## SVG 检查的来龙去脉

按时间顺序叙述，因为早先的文本读起来像是在试图绕过扫描。

1. 2026-11-27，Claude 插件目录的上传检查以脚本文件为由拦截了 `asset-check.mjs`（该目录只接受来自已验证发布者的脚本文件），并标记了一种凭据转发模式。
2. `abb4988` 的提交信息记录 `asset-check.mjs` 是唯一在源码中写出 SVG 标签、也是唯一被该目录拦截的插件文件。维护者认为上传检查把这个脚本当成了 SVG 文件，因为用于打开 `.svg` 文件的模式以文本形式包含了该标签。
3. 该提交将模式改为先行断言，从而在源码中不写标签也能匹配同样的文件，并把名为 `key` 的变量重命名为 `group`。模式旁的一条注释解释了原因，措辞描述的是如何绕过文件扫描器。
4. 当天晚些时候（`b197bc7`），每个脚本的插件副本都改成了用 Markdown 文件保存同样的代码，因为该目录只接受来自已验证发布者的脚本文件。
5. Snyk 在 2026-11-28 读到那条注释并评为严重。审计本身称其下的代码无害。但该注释仍描述了一种绕过检查的方式，这样理解它所说的话是合理的。
6. 该注释和先行断言已移除。检查现在读取文件的第一个元素（跳过任何 BOM、声明、注释和 doctype），当该元素名为 `svg` 时打开文件。它在一台开发机器上找到的 16,653 个 SVG 文件上运行，结果与旧模式在每一个文件上一致。有测试固定了新行为，包括包含 SVG 的 HTML 页面、空文件以及提及该标签的普通文本都会被拒绝。确保插件文件夹中不含该标签的插件测试保留。

## 本文件未展示的内容

- 截至 2026-11-30，发布工作流只构建了一个发布版本 v0.1.4，来自提交 `cb9bb32`。`gh attestation verify` 接受了该文件和 `SHA256SUMS`，并拒绝了多出一个字节的文件副本。只有一次运行的证据。
- v0.1.3 及更早的发布版本是手工构建的。它们没有证明，之后也无法补加。
- 截至 2026-11-29，这些更改之后没有再次运行扫描器。结论是否变化取决于扫描器。
- 扫描器可能继续标记这些技能，因为按设计它们就是给 agent 的指令。
- 这些更改由同一个 AI agent 在一次会话中完成并用仓库的测试检查。项目之外没有其他人审查过。
