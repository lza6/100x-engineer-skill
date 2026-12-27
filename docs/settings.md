# 设置

层级、键和默认值。回到 [README](../README.md)。

## 设置

层级从低到高依次为：内置默认值、`~/.100x/config.json`、`<project>/.100x/config.json`。用 `100x config set <path> <value> --global` 或 `--local` 修改，或调用 `100x-setup` 并回答一个问题。模型及其选项通过 `100x config role builder|review|fallback|quick|overnight --model <id> --option effort=max` 一并写入，同时会关闭新模型不接受的选项键。

| 键 | 默认值 | 含义 |
|---|---|---|
| `review.enabled` | `true` | 运行第二模型评审。 |
| `review.provider`, `review.model` | 无，无 | 由谁评审。100x 不硬编码任何厂商。`100x-setup` 会从你应用自身的模型列表中推荐一个。模型会变，所以这是配置项，绝不硬编码在技能里。 |
| `review.options` | 无 | 原样传给评审者。可以是模型接受的任意键。 |
| `review.command` | 无 | 评审者作为 shell 命令的写法，适用于任何带命令行的应用。仅限全局配置。Claude Code、Cursor CLI、Codex、Gemini CLI 和 opencode 的命令模板在[评审命令页面](judge-commands.md)中，该页面不随插件发布。在 Cursor 上使用该页面中的 SDK 命令行，而不是 Cursor CLI 那一行。Antigravity 的命令行在 [agy 页面](judge-agy.md)中，同样不放进技能内。 |
| `review.fallbackModel`, `review.fallbackOptions` | 无，无 | 当第一个评审者无法启动时尝试使用，带自己的选项。 |
| `review.rounds` | `2` | 评审轮数上限。为 1 或 2 时，每轮查看所有内容，且第一轮无问题就会结束评审。为 3 或以上时，审查视角先覆盖代码，再覆盖 UI 和 UX，最后一轮始终是发布测试。某一轮无问题会跳过该视角剩余的轮次。只要还有计划中的轮次未运行，`100x finish` 就会拒绝，除非时间已经不够。 |
| `review.grind` | `false` | 为 `true` 时，只要还没有评审者表示已可发布且没有阻塞项和重大发现，就会在常规轮次之后继续规划一次发布测试。`100x-grind` 技能会为项目设置它。连续三次发布测试都没有带来比目前最好的结果更好的改动时停止，或在 15 轮时停止。只要还有计划中的轮次，`100x finish` 就会拒绝，除非时间已经不够。 |
| `review.timeoutMinutes` | `90` | 智能体在取消评审者之前等待它多久。时钟运行时，临近截止时间等待会更短，剩余不足 15 分钟时不做评审。 |
| `builder.provider`, `builder.model`, `builder.options` | 无 | 你希望当前线程运行的模型和推理强度。100x 不能切换线程的模型，所以阶段 0 只做对比，不一致时用一行说明。 |
| `variants.parallel` | `false` | 为 `true` 时让 `variants` 作为并行子智能体运行。不影响评审者，评审始终运行。按项目本地选择。 |
| `quick` | 跟随线程 | 用于 `100x-mockup` 和 `100x-wrapup` 的模型。它们在线程内运行，只把线程模型与此模型对比。 |
| `overnight` | 跟随线程 | 用于 `100x-overnight` 的子智能体和并行变体的提供方、模型与选项。为空表示子智能体使用线程自身的模型，除非设置了 `helper.only`，此时子智能体使用锁定的选择。 |
| `core.enabled` | `true` | 阶段 1。 |
| `polish.passes`, `polish.dudPasses` | `1`, `1` | 普通运行的打磨遍数，以及经过两次转向后仍需工作的运行的打磨遍数。 |
| `polish.judge` | `false` | 为 `true` 时由另一个模型评审每一遍打磨，没有评审者的打磨遍次会被 `100x finish` 拒绝。medium 和 full 预设会开启它。 |
| `depth.predictedFollowups`, `depth.max` | `true`, `0` | 构建可能出现的下一步需求，最多构建这么多。为 0 时只列出而不构建。 |
| `variants.count` | `1` | 变体的默认数量。 |
| `subagents.atOnce` | `1` | 同时运行的子智能体数量上限，适用于夜晚运行、并行版本和路由运行器。由 `max N subagents` 短语设置。评审同一时间只运行一个，所以这不会阻塞评审，且该上限不计入评审者或线程本身。 |
| `helper.only` | 无 | 仅限全局配置。`"<model id> <parameter>=<value> ..."`，例如 `claude-opus-5-5 reasoning_effort=max context=300k`。将本机每个帮手锁定在这一选择上：`100x helper run` 拒绝其他任何选择，`review-call`、`review-run` 和 `night next` 拒绝不是该选择的 Cursor 目标。项目文件不能设置它。 |
| `helper.ceiling` | 无 | 仅限全局配置。无论项目或任务书要求多少，都把 `subagents.atOnce`、`night --parallel` 和路由运行器限制在该数值或以下。它限制的是请求的数量，而不是活跃会话的计数。 |
| `test.budget` | `after-polish` | 也可为 `quick-only`，或 `full`。 |
| `deploy.preview`, `deploy.prod` | `auto`, `on-say-so` | 预览版遵循项目自身的设置。生产环境需要你在任务书中明确说明。 |
| `watchdog.mode`, `watchdog.intervalMinutes` | `schedule`, `20` | 也可为 `off`。 |
| `morning.windowHours` | `18` | 画廊回溯多长时间。 |
| `budget.tokens` | 无 | 一次运行中帮手可使用的 token 上限。`100x helper run` 会把每个帮手的 token 写入 `.100x/helpers.jsonl`，`100x status` 汇总它们，总数达到上限后不再启动任何帮手。 |
| `context.handoffAt` | 无 | 上下文交接所用的绝对 token 数，例如 `300000`。在阶段边界，线程把应用报告的自身上下文用量传给 `100x handoff check <used>`；它从不估算。该读数由应用负责：在大多数应用中线程看不到它（见 `skills/100x/references/apps.md` 的上下文用量章节），所以此设置在那些应用中不会触发；触发条件是 `context.handoffAfter` 或 `100x handoff request`。默认关闭。 |
| `context.handoffAfter` | 无 | 自上次交接以来已完成的阶段边界整数，从最后一次 `done` 或 `resume` 之后的 `100x handoff check` 行开始计算。不需要应用读数。当 `100x clock` 在运行且没有夜晚父任务时，阈值不会触发（因为没有人来开启新会话）；所有者的请求仍然会触发。默认关闭。 |

`~/.100x/profile.md` 记录你的工作方式和你不接受的内容。阶段 0 在每次运行时都会读取它。可自由编辑。安装程序从不覆盖它。
