# agy 评审命令

本仓库中唯一一条被刻意排除在技能之外的命令行，以及原因。回到 [README](/100x-engineer-skill/)。

## 为何不放在技能里

`docs/judge-commands.md` 记录了为评审尝试过的命令。Antigravity CLI 是例外。其版本 1.4.5 唯一生效的写入规则是 `write_file(*)`，也就是该账号可写的所有文件，而且它的命令规则没有收窄 shell。技能是智能体会阅读并可能据此行动的一页内容，所以技能只指出风险并指向这里，而不是打印一行授予所有文件权限的命令。

## 实测结果

在 macOS 上针对 `agy` 1.4.5 运行，旗标读自 `agy --help`。

- 没有任何按路径限定的写入规则生效。`write_file(<absolute path>)` 是该应用为自身访问授权记录的形式，但对一个文件、一个文件夹、一个带尾部斜杠的文件夹及其下的 `**` 都被拒绝，`.100x/**` 和 `**` 也一样被拒绝。
- 命令规则没有收窄 shell。只允许 `command(git diff)` 时，评审仍运行了 `git log`、`git status` 和 `ls /`。`deny` 规则确实生效：在允许 `write_file(*)` 的同时，被拒绝的文件保持不变。
- `--mode plan` 会拒绝写入，因此必须写发现文件的评审无法使用它；在检查的运行中，`--sandbox` 没有阻止写入。

所以以这种方式启动的评审会带着所有者的权限运行，并能执行允许列表未列出的命令。当 `claude`、`codex` 或 `gemini` 中有能在该账号上使用时，请用它们作为评审。

## 命令行

只在所有者自己写的项目上运行它，且位于可随时丢弃的代码检出中；如果项目由他人编写，则在容器或没有凭据的机器上运行。它不是沙箱。

```sh
agy -p "$X100_TASK" ${X100_MODEL:+--model "$X100_MODEL"} ${X100_EFFORT:+--effort "$X100_EFFORT"} --mode accept-edits --settings "{\"permissions\":{\"allow\":[\"write_file(*)\",\"command(git status)\",\"command(git diff)\",\"command(git log)\",\"command(npm test)\",\"command(npm run build)\",\"command(npm run lint)\",\"command(100x shots)\",\"command(100x text lint)\"]}}"
```

手动写一次：

```sh
100x config set review.command '<the line above>' --global
100x config role review --model gemini-4-neon --option effort=high --global
```

同时设置推理强度时，模型要写其家族 id。若 id 已带级别（`agy models` 列出的形式），且同一次运行还带 `--effort`，应用会拒绝：`--model gemini-4-hydrogen-high conflicts with --effort=low`。

每周额度是同一账号上的备用评审无法挽救一次运行的又一个原因。额度用完后，`agy` 在读取任务前就以 3 退出，而 `100x review-run --fallback` 会在同一账号上用备用模型重跑同一条命令，所以备用也会以同样方式失败。要在额度用完后仍能撑住的备用，必须是另一个应用的命令，并在运行前设为 `review.command`。

目前尚无人通过这条命令跑完一次完整评审。
