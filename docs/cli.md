# CLI 与文件位置

回到 [README](/100x-engineer-skill/)。

## CLI

`100x help <command>` 会列出各命令的旗标。

| 命令 | 作用 |
|---|---|
| `init` | 在项目中生成 `.100x/` 脚手架，使其不进入 git，并检测技术栈。 |
| `prompt` | 检查 `project.md` 中的提示词，或将其作为一段文本打印出来，以便粘贴到另一个对话中。 |
| `proof` | 证明某一项修复或功能确实有效，并写入回执。它会亲自运行每条命令，对比修改前后，并在以下情况拒绝通过：某项检查失败、自上次尝试后文件有变化，或某项功能没有经过第二人查看。 |
| `verify` | 把代码已验证的性质保存在项目内的台账（`verify/ledger.tsv`，由 git 跟踪）中，运行这些检查，并说明哪条规则覆盖某段代码。 |
| `ref` | 按名称打印套件中一份共享参考文件，例如 `100x ref apps`。单独安装的技能通过这种方式读取它们。用标题中的词时只打印该部分，`contents` 会列出所有标题。 |
| `install` | 链接技能并初始化 `~/.100x`，或撤销这些操作。`--also <id>` 用于某个应用自己的目录，`--also all` 用于本机的每个应用，`--project` 用于某个代码检出；`--update` 把 `--project` 留下的副本刷新到它当初所在的检出（落后的才替换，改过的保留）。 |
| `config` | 查看或修改设置。`config preset lite`、`medium` 或 `full` 设定一次运行获得多少打磨和评审，`config preset standard` 恢复标准值，`--keep-mine` 保留你设定的数值。 |
| `log` | 追加一行决策记录，或显示最近的记录。 |
| `status` | 本次运行所处的状态，以及是否已结束。只有 `100x finish` 才会结束一次运行。 |
| `handoff` | 记录一个边界和可选的上下文读数，写入交接说明并对其做门禁检查，或在全新会话中恢复。`check [used]`、`request [--note] [--cancel]`、`done`、`resume`、`status`。默认关闭；见 `context.handoffAt` 和 `context.handoffAfter` 设置。 |
| `run` | 设置并推送 `run.json` 中的运行事实，无需手动编辑 JSON。 |
| `shots` | 对不同分辨率和状态下的页面截图并检查。 |
| `port` | 为开发服务器打印一个空闲的本地端口。 |
| `brief` | 开启下一轮评审，并根据项目自身文件和之前的轮次撰写其任务书。 |
| `clock` | 维护一个截止时间并说明还剩多少时间。`--fill` 会用满全部时间，`finish` 在工作时间结束前会拒绝通过。 |
| `night` | 规划、投喂并读取一个包含多份任务书的夜晚。 |
| `review-call` | 说明评审者如何启动：作为命令、通过应用的子智能体工具，或尚未选择。 |
| `review-run` | 以 shell 命令的形式在后台启动、检查或停止评审者。 |
| `solo` | 用于 `100x-solo` 运行：按模板写出某阶段的挑战文件，并检查本次运行应交付的每项挑战是否都通过。不启动任何模型。 |
| `triage` | 检查每条发现是否都有决定和理由。通过的 triage 会关闭评审轮次。 |
| `audit` | 只读的安全审计。`plan` 把 git 跟踪的源码切成单元，`check` 按契约检查发现和裁定，`ask` 写出第二个模型要读的任务书，`report` 合并成报告（已确认、待澄清、已排除）。 |
| `report` | 根据运行事实重建报告。 |
| `finish` | 校验并结束一次运行，写出报告并登记。 |
| `registry` | 列出或清理已结束的运行。 |
| `morning` | 写出画廊页面（卡片会复制运行命令），或为其提供服务，让 Run 和 Stop 能启动原型。 |
| `watchdog` | 定时消息的文本，以及发布该消息的任务记录。 |
| `browsers` | 若缺少 Playwright、bloodwright-core 和 Chromium 则安装。 |
| `text` | 用 `vendor/` 中固定版本的 `unslop-text` 对文案做 lint 和检查。 |
| `doctor` | 检查安装情况。 |
| `validate` | 检查技能文件。`--prose` 还会运行 `unslop-text` lint。 |
| `mcp` | 运行一个 stdio MCP 服务器，把 status、doctor、validate、verify_status、verify_gaps 五个只读答案交给 MCP 客户端；`--config` 打印可直接粘贴的客户端配置；`mcp install` 把同一个服务器写进项目的 `.mcp.json`（Claude Code 的项目级配置），文件里其他服务器与键原样保留。 |
| `rules` | 把 `.agents/rules/` 里的 Markdown 按文件名序编译成 12 个 coding agent 的规则文件（CLAUDE.md、AGENTS.md、.cursor/rules/100x.mdc 等）。`sync` 写盘，把目标哈希记入 `.agents/.rules-manifest.json`，覆盖手写或被改动的目标前先备份到 `.agents/.backup/<时间>/`；`--dry-run` 只打印 diff。`diff` 只读，有目标与 sync 结果不一致时退出 1。 |

## 退出码

命令成功时以 0 退出。其余如下：

| 码 | 含义 | 出现在 |
|---|---|---|
| 0 | 成功，或判定已给出 | 所有命令 |
| 1 | 检查失败，或用法、参数错误 | `validate`、`doctor`、`finish`、`proof`、`triage`、`solo`、`prompt`、`verify status`、`verify run`、`verify gaps`、`verify mutate --min`、`shots --fail-on-broken`、`rules diff` 有漂移，以及未知命令与参数错误 |
| 2 | 没有给出判定 | `verify cover` 有文件没有规则 |
| 130 | 被 Ctrl+C 打断 | `verify` 与 `verify mutate`（把 SIGINT 交给子进程后退出） |

`text` 的退出码来自 `unslop-text`。

## 文件位置

```text
~/.100x/                 global: bin/100x, repo, config.json, profile.md, runs.jsonl, morning/, install.json
  pkg/                   a copy of the package, made by `100x install --copy`, or by an install that runs from npm's npx cache; the links point here
<project>/.100x/         per project, kept out of git
  project.md             brief, Asks ledger, moment, must not break, stack
  decisions.tsv          one row per decision
  STATE.md               stage and next step, the resume anchor
  shots/<stage>/         screenshots, matrix.json, contact-sheet.png and .html
  must-not-break/ review/ loops/   must-not-break checks, brief, findings, triage, loop judges
  run.json REPORT.html   the facts and the report of a run, as a page and as REPORT.md
  finished.json          written by 100x finish and nothing else
```
