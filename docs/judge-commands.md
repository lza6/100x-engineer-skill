# 作为命令的评审（作者笔记）

本页不会随插件或技能发布。它记录了作者尝试过的命令。仅在开发检出的代码上运行。

## 作为命令的评审

设置了 `review.command` 后，`100x review-run` 会在后台启动它。它只能在全局配置里设置，因为项目文件里的 shell 命令会对任何打开该项目的人执行。该命令从环境变量读取设置：`X100_MODEL`、`X100_EFFORT`、`X100_TASK`，以及每个其他选项对应的 `X100_OPT_<ID>`。空值会通过下面的 `${VAR:+...}` 形式略去。评审在无人值守下运行，因此没有任何东西能回答审批提示。没有哪个模板会关闭审批来启动应用。每个模板都用一条允许规则列出评审可以运行的命令，并且当所有者自己的设置没有添加更宽的允许规则时，应用会拒绝其他一切。评审读取项目，把发现和截图写到 `.100x/` 下，运行 `100x shots` 和 `100x text lint`，并用项目自己的运行命令启动项目。这条规则只覆盖测试、构建和 lint 脚本，所以要把项目的运行命令加进去，并写全：`npm run dev` 对应 `Bash(npm run dev *)`。评审仍然以所有者的权限、在所有者的机器上运行所有者的项目代码。只对所有者自己写的项目使用它。对于所有者克隆或被人发来的项目，改用应用自带的子智能体工具来评审，因为那个项目的文件本身就是评审要读取的内容的一部分。

命令和模型要一起设置。`100x config set review.command '<command>' --global` 以及 `100x config role review --model <id> [--option effort=<level>] --global`。命令优先于应用自带的子智能体工具，所以同时用两个应用的人要在其中一个里用 `100x config unset review.command --global` 把它清掉。

### claude

标志来自 `claude --help`，并在 `claude` 2.1.332 上测试运行，只加载项目设置。它成功在 `.100x/` 下写了一个文件，并拒绝了该目录之外的一个文件。它运行了规则列出的 8 条命令（`git status`、`git diff`、`git log`、`npm test`、`npm run build`、`100x text lint`、`100x shots`），拒绝了规则未列出的 8 条（`git push`、`git commit`、`100x doctor`、`100x install`、`100x browsers`、`npm run deploy`、`npm run build-and-ship`、`rm -rf`）。所有者自己设置里某个会改写 shell 命令的 hook 可能让命令匹配不上规则，进而让评审被拒绝执行它。目前还没有完成过任何一次评审。任务要放在 `--allowedTools` 之前，因为该参数会把其后每个词都当作工具。`Edit(path)` 规则限制文件工具的写入位置。规则只列出评审任务提供的两个 `100x` 工具 `shots` 和 `text lint`，其他 `100x` 一概不给：`install`、`browsers`、`helper` 和 `upstream` 会写到项目外或用网络，因此被拒绝。它只允许对 `build` 和 `lint` 使用 `npm run`，因为其他项目脚本都可能做部署。规则允许的 Bash 命令并不限于 `.100x/`。`git diff --output=<file>` 会写到指定位置，而 `npm test` 和那两个脚本以所有者的权限运行项目自己的代码，能写到所有者能写的任何地方。

这些规则是在所有者自己设置已有的审批之上追加，不会撤掉任何一条，这里也没有哪个模板要求应用忽略所有者的设置：所有者自己的 hook 和拒绝规则对评审依然有效。所有者用户级设置或项目自己的 `.claude/settings.json` 里若有比所列命令更宽的允许规则，也会放宽评审的权限，所以只有在两者都没有添加时才守住这些限制。进一步收窄评审是所有者自己的选择，要在他们自己的设置里做，而不是这些模板添加的标志。

```sh
claude -p "$X100_TASK" ${X100_MODEL:+--model "$X100_MODEL"} ${X100_EFFORT:+--effort "$X100_EFFORT"} --allowedTools "Read,Glob,Grep,Edit(.100x/**),Bash(100x shots *),Bash(100x text lint *),Bash(git status *),Bash(git diff *),Bash(git log *),Bash(npm test *),Bash(npm run build *),Bash(npm run lint *)"
```

### cursor

Cursor SDK，通过 `100x helper run` 调用。在作者账号上用 `muse-wonder-1.0`、最大 effort 和 300k 上下文端到端跑过。帮手写了一个文件并作答，结果里标注了 `muse-wonder-1.0` 和那些参数。同一个提示词在 `composer-2.5` 上回答 "Composer"，报告没有推理 token；在 Muse 上回答 "Muse Wonder" 并带推理 token，所以请求的模型就是实际运行的模型。本地帮手对被给定的文件夹和整台机器都有完全访问权，信任级别和任何命令式评审一样。

```sh
100x helper run ${X100_MODEL:+--model "$X100_MODEL"} ${X100_EFFORT:+--effort "$X100_EFFORT"} ${X100_OPT_CONTEXTWINDOW:+--context "$X100_OPT_CONTEXTWINDOW"} --task "$X100_TASK" --stream
```

用 `100x config set review.command '<the line above>' --global` 和 `100x config role review --model muse-wonder-1.0 --option effort=max --option contextWindow=300k --global` 来设置它。

在 Cursor 里，Task 工具不是启动帮手的途径，`cursor-agent` 也不是。除非为 `subagentStart` 设置了某个 hook，否则 Cursor 不会记录 Task 帮手的启动日志，而 `100x review-verify` 读取的就是那份日志，因此它只能检查旧的 Task 帮手，别的都不行。

### codex

凭对其文档的记忆。先查 `codex exec --help`。

```sh
codex exec ${X100_MODEL:+-m "$X100_MODEL"} ${X100_EFFORT:+-c model_reasoning_effort="$X100_EFFORT"} --sandbox workspace-write "$X100_TASK"
```

沙箱允许它在项目内写入，同时把它挡在机器其余部分之外。如果项目的运行命令需要更多权限，依据应用自己的文档逐条放宽，绝不要开到完全访问。

### gemini

凭对其文档的记忆。先查 `gemini --help`。

```sh
gemini ${X100_MODEL:+-m "$X100_MODEL"} -p "$X100_TASK"
```

以这种方式运行，它会读取并作答，并在任何需要审批的工具处停下。把评审需要的命令加进应用自己的允许列表（`gemini --help` 会列出），绝不要用关闭审批的模式。

### agy

Antigravity CLI。当账号的 Gemini CLI 登录被拒（"This client is no longer supported for Gemini Code Assist for individuals"）时，可以在这里用到 Gemini。标志来自 1.4.5 的 `agy --help`，并在 macOS 上用该版本运行过。它响应了 `-p`，并在允许 `write_file(*)` 时在项目里写了一个文件。在本页的命令式评审选项里它排在最后，100x 里没有任何东西会替所有者选它。

**完全把它当作没有沙箱。** 只在所有者自己写的项目上运行它，放在可以随时丢弃的检出里；如果项目是别人写的，就放在容器里或不存任何凭据的机器上运行。1.4.5 里能写入文件的那些规则写在了 [docs/judge-agy.md](https://github.com/DeadInternetStudios/100x-engineer-skill/blob/main/docs/judge-agy.md)，连同测量它们的那些运行记录。它们没有印在这里，也没有随技能发布：起作用的写规则是 `write_file(*)`，而一个智能体会读的页面不该随手给出一行能授予该账号可写全部文件的规则。`agy` 仍然是 Antigravity 里运行这个技能的应用。只有命令式评审被排除在技能之外。

同时设置 effort 时，把模型写成它的 family id：`100x config role review --model gemini-4-neon --option effort=high --global`。像 `agy models` 列出的那种自带等级的 id 与 `--effort` 同用时，应用会拒绝：`--model gemini-4-hydrogen-high conflicts with --effort=low`。即使列表里只显示带后缀的 id，单用 family id 也能跑。

运行暴露出三件事，没有一件是收窄权限：

- **没有哪条限定路径的写规则被遵守。** 应用文档里为其自身访问授权给出的形式 `write_file(<absolute path>)`，对一个文件、一个文件夹、带尾部斜杠的文件夹以及其下的 `**` 都被拒绝，`.100x/**` 和 `**` 也一样。只有 `write_file(*)` 能写，而那就是所有者可写的每一个文件。
- **命令规则没有收窄 shell。** 即使只允许 `command(git diff)`，评审还是运行了 `git log`、`git status` 和 `ls /`。`deny` 规则确实生效：被拒绝的文件在允许 `write_file(*)` 时仍保持原样。
- **`--mode plan` 会拒绝写入**，所以需要写发现文件的评审用不了它；在检查过的运行里 `--sandbox` 也没能阻止写入。

所以经由 `agy` 的评审以所有者的权限运行，能运行允许列表上没有的命令。不要把这份列表当成沙箱，账号上能用 `claude`、`codex` 或 `gemini` 之一时，就用它们做评审。**这一段是所有者在说 yes 之前必须读的部分**，`setup` 也没法替所有者写这条命令，因为它需要的规则被排除在技能之外：`setup` 里关于命令式评审运行在 "under an allow rule that names the commands it may run" 之下的说法对 `claude` 成立，在这里不成立。还没有人通过它跑过完整评审。

每周额度是同一账号上的备用评审救不了运行的另一个原因。额度用完后，`agy` 在读取任务之前就以 3 退出，而 `100x review-run --fallback` 会在同一账号上用备用模型重跑同一条命令，所以备用也一样失败。要撑过额度耗尽的备用方案得是另一个应用自己的命令，在运行前设为 `review.command`，而不是由这条命令提供。

### opencode

凭对其文档的记忆。先查 `opencode run --help`。模型写成 `provider/model`，像 OpenCode Go 这样的订阅制 provider 会加自己的前缀：`opencode-go/kimi-k3.1-pro`。

```sh
opencode run ${X100_MODEL:+-m "$X100_MODEL"} "$X100_TASK"
```

### pi

这里没有模板。Pi 在调用工具前不请求审批，也不接受命令的允许规则，所以经由它启动的评审会以所有者的权限运行，能运行任何命令。那违反了上面的规则。改用本页之前的某个命令、应用自带的子智能体工具，或者用 `100x-solo`（它的第 6 阶段就是由该模型发起的一次书面挑战）来做评审。Pi 自己的 `containerization.md` 记录了在容器里运行 Pi；那里的评审还需要镜像里有 `100x` 和 Playwright，本套件并未准备这些。原版 Pi 也没有子智能体工具，所以想要子进程的运行只能没有它们。
