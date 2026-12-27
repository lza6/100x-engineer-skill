# DeepSeek Harness

100x 是面向 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的 DSH 插件包。它把全部 14 个技能和 `100x` 命令带入 DSH。它把技能适配到 DSH 自己的子智能体和模型工具，而不是让模型使用 Cursor 的工具。

该插件包面向 DSH `>=0.3.0-rc.4 <0.4.0`。已在 desktop 配置下的 DSH `0.3.0-rc.4` 上测试。

## 安装

在 DSH 中打开 **Plugins** 并添加 `100x-engineer-skill`（待市场列出后），或从终端安装：

```bash
dsh plugin --profile desktop add github:DeadInternetStudios/100x-engineer-skill
```

如果你在其他配置下运行 DSH，请用你自己的配置名替换 `desktop`。重启 DSH，然后在对话中开始一份 100x 任务书。例如输入 `100x`，为该项目建设一个小型状态页。

在 DSH 中不要运行 `100x install`。插件包会把自己的 `100x` 命令放到 DSH 工具使用的 PATH 上，并自行加载技能。再运行安装程序会在 `~/.agents/skills` 下增加第二份副本。插件包的副本在那里仍然优先，但没有理由制造重复。

卸载方法：

```bash
dsh plugin --profile desktop remove 100x-engineer-skill
```

## DSH 获得的内容

- **14 个技能，加载时适配。** 插件包注册一个只读的 `100x-dsh` 技能提供方，排名 350。磁盘上已签入的 `SKILL.md` 文件不会被改动。加载时，提供方会在每个技能正文之前放入 DeepSeek Harness 适配器。它把 100x 的 `delegateTask` 映射到 DSH 的 `subagent` 工具，映射所请求的提供方、模型和推理强度，并告诉 `100x-setup` 用 DSH 的 `list_subagent_models` 工具列出模型。DSH 的子智能体只接受提供方/模型对和推理强度；当 100x 要求的路线或选项无法被 DSH 精确复现时，适配器会遵循 100x 的回退规则，而不是悄悄用 DSH 的默认值启动。项目自身的技能和自定义技能目录中的技能仍然优先。
- **`100x` 命令。** 启动时，插件包会创建一个小的临时 bin 目录，并将其前置到插件进程的 PATH。它的 `100x` 启动器使用 DSH 的 Node 运行时运行内置 CLI，因此不需要全局 `npm install`。启动器还会把 `X100_CURSOR_LOGS` 指向该目录内的一个空文件夹，使 `100x review-verify` 无法读取本地 Cursor 日志并把它报告为 DSH 帮手的来源。插件停止时该目录会被删除。
- **没有安装器副作用。** 安装插件包不会写入 `.100x` 项目文件、`~/.100x` 设置文件，也不会在 `~/.agents`、`~/.dsh` 或应用目录下创建链接。这些都由 100x 自身在你首次配置或运行项目时创建。

## 在 DSH 中使用 100x

- 用 `100x` 加你的任务启动一次运行。各模式按名称调用，例如 `100x-setup`、`100x-judge` 和 `100x-status`。
- `100x-setup` 用 `list_subagent_models` 读取 DSH 可用的子智能体路线。对每个角色，它通过常规的 `100x config role` 命令保存提供方 id、模型 id，以及（若提供）推理强度。fallback 角色与 review 角色共用提供方，因此保存时不带 `--provider`。
- 当 100x 技能要求子智能体时，由 DSH 的 `subagent` 工具启动它。它返回的名称就是子智能体在 `100x night record` 中的任务 id。子智能体完成时 DSH 会唤醒父对话，因此运行可以等待该通知而不是轮询。
- 子智能体的凭据和工具权限归 DSH 管理。模型提供方来自 DSH 中已配置并授权的路线；插件包不添加任何凭据，也不自行发起网络请求。

## 限制

DSH 不暴露其他应用的子智能体日志格式，因此 `100x review-verify` 无法判断 DSH 实际运行了哪个模型。插件包将该检查与本地 Cursor 日志隔离，所以得到 unknown。评审记录会记下所请求的路线，以及应用未验证它。一次运行不应为 DSH 子智能体报告已核实的模型。

上下文窗口锁定不是 DSH 子智能体路线能接受的选项之一。适配器会拒绝它，而不是以更弱的锁启动。随后 100x 走正常的回退路径；没有兼容的评审者时，运行会把自己记录为未评审。

技能适配器使用的是 `0.3.0-rc.4` 时的 DSH 公共工具和技能提供方接口。这些接口可能在后续 DSH 版本中变化。该包只声明支持 `0.3.x` 系列。

## 维护者须知

插件入口是 `dsh/index.mjs`，在 `package.json` 的 `dsh.bundle.patch` 下声明。其测试位于 `test/dsh-plugin.test.mjs`，运行方式：

```bash
node --test test/dsh-plugin.test.mjs
```

它们检查清单和补丁、精确的 14 技能目录、DSH 适配器、格式错误的技能失败情况、临时 `100x` 启动器（包括其脚本转义）、Cursor 日志隔离、PATH 清理和 PATH 未设置的情况，以及通过模拟 DSH 上下文的注册。更改技能的发布版本需要运行 `npm run stamp` 和 `npm run plugin`，与其他插件清单一样。
