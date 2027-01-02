# 100x 的设计

本文件是首次运行所遵循的构建规范（2026 年 11 月）。它属于历史记录，并非当前行为。技能当前所做的事在 `skills/100x/SKILL.md` 及其旁边的 `skills/100x-*` 文件夹中，所有者所运行的命令在 `README.md` 中，而它为何发生变化则在 `git log` 中。当本文件与上述内容冲突时，以后者为准。

继续构建的新一次运行会读取本文件，然后执行 `git log --oneline -20`，并从“构建状态”下的第一个未勾选项继续。

## 目标

所有者会用编码智能体构建许多项目，并因原型做得不好而放弃其中大部分。100x 是一个在单一会话线程中运行的技能，能把一份任务书变成值得保留的原型。它把精力花在所有者必然反复迭代的地方（视觉效果、功能、问题解决），测试每个应用唯一至关重要的那件事，从另一个模型获得一次评审，并留下一张晨报页面来比较多次夜间运行。

它保留了决策日志的纪律，并舍弃了子智能体机制、以 PR 收尾的惯例，以及什么都测的习惯。

## 完成判定

以下八条全部成立时，MVP 即完成，每条都针对真实产物进行核对。

1. P1 安装。`scripts/install.sh` 在空的临时 HOME 中为每个技能建立链接，初始化 `~/.100x`，具备幂等性，且 `--uninstall` 只移除它自己创建的内容。
2. P2 结构。`100x validate` 通过。名称与文件夹匹配，描述带有触发词且不超过 1024 个字符，两份描述的用词重叠（共享 ≥ 5 词且 Jaccard ≥ 0.45）即失败，链接可解析，无孤立引用，技能中提到的每个 `100x <command>` 和每个旗标都存在，正文中没有长破折号。
3. P3 脚本。`npm test` 通过，其中包括一个分辨率矩阵测试：它能捕获预先埋入的溢出、文本截断、过小的点击目标、模糊画布和控制台错误，并在干净页面上保持静默。
4. P4 流程。一项端到端测试在夹具项目上运行智能体的命令序列（init、shots、log、brief、finish、morning），并写出晨报画廊。
5. P5 正文。`100x validate --prose` 通过。它对每个面向智能体的文件运行 `100x text lint --profile docs`，在堆砌评分超过 8 时失败。
6. P6 评审。已运行一次 Muse Wonder max 评审，且每条发现都在决策日志中有一行接受或拒绝记录。
7. P7 实机。技能已链接到 `~/.agents/skills`，`100x doctor` 在真实机器上显示绿色，且评审者确认在全新会话中能看到 `100x`。
8. P8 证明。`100x finish` 所报告的内容由它自行计算。把文本文件当作主视觉、使用运行之前的矩阵、手工键入的不可破坏项计数，或没有证据就关闭的要求，都会被拒绝；而评审者自己的伪造运行会以五个错误失败。

## 形态

- 位于 `~/.100x/bin/100x` 的单一 CLI 负责机械性工作（配置、日志、截图、任务书、画廊、看门狗检查）。
- 一个技能 `100x` 是路由器与流水线。其余每个模式都是紧邻它的独立技能：`100x-cook`、`100x-mockup`、`100x-wrapup`、`100x-overnight`、`100x-report`、`100x-setup`、`100x-continue`、`100x-judge`、`100x-grind`、`100x-solo`、`100x-status`、`100x-adhd`、`100x-audit`、`100x-check-skill`。所有者通过调用某个模式来选择它，任务书中的任何词语都不会选定模式。每次运行共享的两个帮手，即 must-not-break 与看门狗，位于 `skills/100x/references/`，可运行的测试模板位于 `skills/100x/assets/`。（首次构建只有一个技能并读取触发词，一份提到状态页面的任务书可能启动错误的模式。见 `docs/decisions.tsv`。）
- 每个技能都是独立成体的文件夹，并遵循 Agent Skills 规范（agentskills.io）。`npx skills add --skill <name>` 可单独安装一个技能，因此一个技能从不指向自身文件夹之外的文件：它按名称引用另一个技能，并用 `100x ref <name>` 打印共享指南。`name`、`description`、`license`、`compatibility` 和 `metadata` 是仅有的 front matter。license、compatibility 和 metadata 通过 `node scripts/stamp-skills.mjs` 从 `package.json` 写入，`100x validate` 会检查所有这些内容。
- 一个配套技能 `unslop-text` 位于其自己的仓库中。固定版本的副本随 `vendor/` 发布（见 `vendor/companions.json`），安装时会为它建立链接，`100x text` 会调用它。不使用子模块。
- 状态保存在文件中。全局状态位于 `~/.100x`，每个项目的状态位于 `<project>/.100x`。
- 单一会话线程。默认不启用并行帮手。评审始终在第 6 阶段运行，且是唯一的另一个智能体。

## 流水线

| 阶段 | 名称 | 结束条件 | 产物 |
|---|---|---|---|
| 0 | 开启 | 已写出预检，已读取配置与画像，若为无人值守则已武装看门狗 | `.100x/project.md`、`start` 行 |
| 1 | 核心 | 给出可发布、没问题或需返工的结论，并附证据 | `.100x/shots/core`、`core` 行 |
| 2 | 构建 | 首个完整版本可运行，快速测试通过，打标签 `100x/build` | 提交 |
| 3 | 深化 | 列出后续要求，或当 `depth.max` 大于 0 时每项各自在一个接缝之后构建 | cut-hints、标签 `100x/depth` |
| 4 | 打磨 | 完成 `polish.passes`，每轮带有前后计数，且当 `polish.judge` 开启时已回答循环评审 | `.100x/shots/pass-N`、`.100x/loops/pass-N`、标签 |
| 5 | 不可破坏 | 那个必须不被破坏的点，经过严格测试 | `.100x/must-not-break/` |
| 6 | 评审 | 一次由其他模型进行的评审已分拣 | `.100x/review/` |
| 7 | 交付 | 若已配置则部署预览，绝不上生产 | 提交、URL |
| 8 | 收尾 | 已写出报告，已登记运行 | `.100x/REPORT.html` 与 `REPORT.md`、`run.json`、注册表行 |

消息中的数字短语（`3 versions`、`for 10 hours`、`5 rounds of judging`、`max 5 subagents`）在 `100x` 和 `100x-overnight` 中生效，具体以路由器列出的为准。任务书中没有其他内容会改变一次运行，因此提到状态页面的任务书照样会被构建。

## 文件

全局，`~/.100x`。

- `config.json` 全局设置。
- `profile.md` 所有者的工作方式以及他不喜欢什么。在第 0 阶段读取。
- `runs.jsonl` 注册表，每条已完成的运行占一行。
- `morning/index.html` 画廊。
- `bin/100x` 指向 CLI 的符号链接。`repo` 保存仓库路径。`install.json` 列出安装器创建的链接。

项目，`<project>/.100x`。

- `project.md`、`decisions.tsv`、`STATE.md`、`config.json`、`run.json`、`REPORT.html`、`REPORT.md`、`finished.json`
- `shots/<stage>/`、`loops/pass-N/`、`must-not-break/<kind>.txt`、`review/`

`run.json` 用 `100x run set|push|unset` 写入，从不手工编写。`finished.json` 只由 `100x finish` 写入，且 `100x status` 仅在其运行 id 与本次运行匹配时才信任它。

配置优先级：默认值，然后是全局，然后是项目。对象合并，数组替换。

决策列：`ts phase decision why evidence result`，以制表符分隔，只追加，每条决策一行。

## CLI

`100x init|install|config|clock|log|status|handoff|run|shots|port|prompt|proof|ref|verify|brief|review-call|review-run|solo|triage|report|finish|registry|morning|night|watchdog|browsers|text|doctor|validate|audit|mcp|rules`。运行 `100x help` 查看旗标。

## 护栏

- 除非所有者在任务书中明确说明，否则绝不部署到生产环境。
- 绝不推送，绝不强制推送，绝不重写已发布的历史。只在本地提交。
- 停留在项目文件夹和 `~/.100x` 之内。
- 除非项目已经拥有密钥，否则不接入新的付费外部服务。
- 至多一个第二智能体，且只能是评审者，除非项目配置另有说明。

## 上下文交接决策

- **边界是一条 `100x handoff check` 行，而不是 git 标签。** 评审轮次和补填轮次在关闭时不打标签，因此由技能声明边界，该行即为记录。一条检查行以提交、阶段以及检查时 `decisions.tsv` 的行数为键：在同一提交上记录了新行的轮次（无需修复的评审轮次、回到较早 `100x/best` 的补填轮次、没有收益的 grind 发版测试）仍计入，而没有新日志行的第二次检查属于同一边界。
- **所有者的请求只是触发条件；读数可有可无。** 大多数应用不向模型显示上下文计数。`100x handoff request` 不需要任何读数。损坏的请求文件仍会被当作一次请求读取，因此所有者的要求绝不会无声丢失。`context.handoffAt` 只在有真实读数时触发，而 `context.handoffAfter` 统计已声明的边界。
- **在无人值守、无人打开全新会话的运行中，阈值不会触发。** 当 `100x clock` 正在运行且当前并非夜间子进程时，此类触发会打印 `NO HANDOFF (unattended: no one would open a fresh session; carry on)` 并记入日志。所有者的请求仍会交接。夜间子进程不受影响：其父进程会打开全新会话，且同一个交接 id 的首次交出不消耗尝试次数。
- **待处理记录是数据，不是指令。** `readPending` 会校验其 id、提交和阶段；损坏的记录会被每个命令拒绝，看门狗滴答会解除武装，夜间父进程也绝不会将其交出。恢复输出带有与看门狗或夜间子进程相同的信任提示行。

## 构建状态

- [x] U0 骨架、许可证、声明、首次提交、看门狗金丝雀
- [x] U1 CLI 核心（config、log、init、doctor、validate）
- [x] U2 分辨率矩阵（`100x shots`）
- [x] U3 路由器技能、参考、画像
- [x] U4 setup 模式
- [x] U5 must-not-break
- [x] U6 评审模式
- [x] U7 报告模式、收尾、注册表、画廊
- [x] U8 看门狗
- [x] U9 安装脚本与真实安装
- [x] U10 正文门禁、README、声明
- [x] U11 单一子智能体评审与分拣。Muse Wonder max 写出 14 条发现，接受 13 条，拒绝 1 条，记录在作者的决策日志中
- [x] 吃狗粮运行。在 `~/.100x/dogfood/lighthouse-keeper` 的一个放置游戏上真实运行了一次路由器指令，状态在其 `.100x/STATE.md` 中，评审关闭，因为唯一的第二智能体已用掉。以 `wow` 收尾，注册表 id `8511ebaff7`，在 15 个视口和 90 个状态中 0 处损坏、0 处薄弱。它发现了游戏和测试套件检查器中的真实缺陷，记录在作者的决策日志中
- [x] 最终验证与报告。看门狗已删除，`npm test` 189/189 通过，`validate --prose` 通过，`doctor --deep` 通过，在空 home 中检查了安装与卸载，完成最终提交，未推送任何内容
