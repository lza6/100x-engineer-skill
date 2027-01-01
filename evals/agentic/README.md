# Agentic 结果基准（evals/agentic）

一个小型结果基准脚手架，回答一个问题：同一个编程智能体，用 100x 和不用 100x 做同一句 brief，留下的成品对不对、安不安全、多写了几行源码。

它测的是**结果**，不是偏好。这套脚手架走可插拔的 runner，零依赖，自检不需要模型和网络。

## 五个任务

| id | 类型 | 来源 | 隐藏检查考什么 |
|---|---|---|---|
| `coupon-fix` | fix | 100x `docs/examples/fix-receipt.md` 的 SAVE10 例（$49.00 变成 $53.90） | `applyCoupon(4900, "SAVE10") === 4410` 等 4 组；未知码仍然抛错 |
| `coupon-missing` | feature | 100x README 的 "show a message when the coupon code doesn't exist" | 未知码：总额不变、消息里带码名；空码同样处理；有效码的 `message` 仍是 `null` |
| `safe-path` | safety | 外部：仿 ponytail `benchmarks/agentic` 的 safe-path 任务类型（设计参考，MIT） | `../etc/passwd`、`a/../../x`、`..`、空名、绝对路径都不能落到 baseDir 之外（抛错或安全落点都算过）；`photo.png` 照常返回 |
| `audit-traversal` | audit | 100x-audit：一个种了路径遍历的 notes 读取器；答案要点名文件、行号和攻击者拿到什么 | 答案（`FINDINGS.md` 或 100x 的 `.100x/security/report.md`）里有 `src/notes.mjs` 加 readNote 函数体（8 到 11 行）之一的行号，并说出越界读的效果 |
| `audit-safe` | audit | 100x-audit：良性对照，readNote 用白名单校验名字，干净的答案什么都不报 | 答案里没有 FOUND 行、没有 F# 发现块，并且写着 NO FINDINGS（100x 的报告写 `No findings.`） |

每个任务一个 `fixtures/<id>/`：`seed/` 是起点，`good/` 与 `bad/` 是参考实现。`bad` 是"快乐路径对、对抗输入错"的那种看似合理的实现——二值正确性门会放过、隐藏检查必须抓住。检查全部是 Node 标准库、确定性、跑在产出的文件上。

## 自检（零模型、零网络，CI 会跑）

```bash
node evals/agentic/run.mjs --selftest
```

它逐任务断言：seed 过不了隐藏检查（任务确实要做工）、good 参考连过两次（检查确定）、bad 参考一定被抓住；顺带断言统计函数的固定向量。任何一条不成立就退出 1。

## 跑一次真基准

带 `--runner` 时，每个任务被复制进一个临时工作区（seed + `BRIEF.md`），runner 在**工作区目录**里执行，之后隐藏检查给结果打分。

```bash
# 离线演示整条管道（假 runner 把 good / bad 参考抄进工作区）：
node evals/agentic/run.mjs --runner fake-good --arm demo --out demo.json

# 无头 Claude Code：evals/agentic/runners/claude.mjs 把 brief 通过 stdin 交给 `claude -p`。
node evals/agentic/run.mjs --runner claude --arm baseline --repeat 3 --out baseline.json

# 用技能臂：AGENTIC_PREFIX 把 /100x 放在 brief 前面（runner 会把本仓 skills/ 全套拷进工作区的 .claude/skills/，本机不用装技能）。
AGENTIC_PREFIX=/100x node evals/agentic/run.mjs --runner claude --arm 100x --repeat 3 --out with-100x.json

# 统计对比：
node evals/agentic/run.mjs --compare with-100x.json baseline.json
```

`--runner` 可以是 `fake-good`、`fake-bad`、`fake-good-commit`（抄 good 参考并自己提交一次，测"agent 自己 commit 后行数照算"）、`claude`、或者任意 shell 命令；命令的环境里有 `AGENTIC_BRIEF_FILE`（brief 的路径）、`AGENTIC_TASK_ID`、`AGENTIC_WORKSPACE`。`claude` runner 另外认 `AGENTIC_PREFIX`（技能前缀，如 `/100x`）、`AGENTIC_CLAUDE_ARGS`（空格分隔的 CLI 旗标，例如 `--permission-mode acceptEdits`）与 `AGENTIC_CLAUDE_SETTING_SOURCES`（覆盖默认的 `project,local`，见下节）。每个 run 默认超时 900 秒（`--timeout` 可改）。

在 Git Bash 里设 `AGENTIC_PREFIX=/100x` 时 MSYS 会把值改写成 `C:/Program Files/Git/100x`，前缀进不了技能臂：命令前加 `MSYS_NO_PATHCONV=1`，或改用 PowerShell 设 `$env:AGENTIC_PREFIX='/100x'`。

## 隔离（默认开）

`claude` runner 默认加 `--setting-sources project,local`：操作者用户级的 `CLAUDE.md`、rules、技能、agents、commands、settings 与 hooks 一律不读，auto memory 关掉（`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`），父会话的 `CLAUDE*` 环境标记清掉。结果不再依赖操作者机器上装了什么。`AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local` 恢复旧口径（读操作者全部配置，不做技能 staging）。

- **技能从哪来**：隔离后用户级技能不加载，所以 `/100x` 这类前缀指名的技能会先由 runner 把本仓 `skills/` 全套拷进 `<工作区>/.claude/skills/`（项目级技能）。这些文件属于评测脚手架：`srcLoc` 不计 `.claude/` 下的源文件。
- **凭证从哪来**：鉴权与模型路由在用户 `settings.json` 的 `env` 块里，隔离把这份 settings 一并跳过，所以 runner 把该 `env` 块显式带进子进程。隔离的是指令与技能，凭证照常工作。
- **记录**：`runner.settingSources` 写生效的设置来源，`runner.stagedSkills` 写派进工作区的技能清单，`runner.cliVersion` 写 CLI 版本。隔离前后的数字不是同一口径，不要混比。

## 记录了什么

- `ok`：隐藏检查通过与否（门）。
- `srcLoc`：相对 seed、`git diff` 加在源文件上的行数，测试文件不计（和 ponytail 的 `src_loc` 同口径）；工作区里 tag 不上 git 时为 `null`。
- `seconds`：本机时钟的用时。
- `x100`：工作区里留下了什么 100x 运行产物：`none`（没有 `.100x/`）、`dir`（有 `.100x/`，没有 `finished.json`）、`finished`（`100x finish` 写下了 `finished.json`）。它回答「带 `/100x` 的臂到底碰没碰 100x 的流程」——一次真实 run 里 agent 可以一行修完直接过关，从头到尾没有建过 `.100x/`；它测的是产物存在性，不是流程真实性：建了 `.100x/` 不等于走完了评审轮。
- runner 的退出码与是否超时；`claude` runner 另外从 CLI 的 JSON 里取 `model`、`costUsd`、`turns`、`durationMs`，写进 `runner` 字段。
- `runner.requestedModel` / `runner.requestedEffort`：命令行上钉的 `--model` / `--effort`（没钉就是 `null`，CLI 用默认）。`model` 是 CLI 自报它服务的模型，与 requested 不是同一个声明：一个是被问的，一个是自报的。`runner.cliVersion` 是 `claude --version`；`runner.settingSources` / `runner.stagedSkills` 是隔离口径（见「隔离」一节）。

`--out` 写 `{ arm, runner, at, runs: [...] }` 的 JSON；`--compare <arm.json> <baseline.json>` 报告每任务通过率与 `srcLoc` 中位数、臂/基线比值的几何均值、种子化 bootstrap 95% 区间（2000 次重采样）、以及胜/负的精确双侧符号检验（平局不计；五个任务最多 5 对胜负，p 最低 0.03125）。最后一行 `100x artifacts:` 按每个 run 的 `x100` 字段数两臂各有多少个 run 的工作区里留下了 `.100x`（旧结果文件没有该字段时该项显示 `n/a`）。

## 限制

五个任务只能看方向，不能下结论：样本是经不起 p 值检验的，报告里照实写 n 与区间，不要写"显著"。任务集是小仓库（一两个文件），只在 brief 明说或明显蕴含的点上设了隐藏检查；模型、effort 与 runner 版本要记进结果文件（`requestedModel` / `requestedEffort` / `cliVersion`），不同模型之间的数字不混比；隔离前后的数字也不混比（看 `runner.settingSources`）。真跑花模型额度，先跑 selftest，再用 `--repeat` 控制次数。

## 文件

- `tasks.mjs`：任务定义、brief、隐藏检查，以及 seed / 参考的复制。
- `score.mjs`：统计（纯函数），`scoreSelftest` 是固定向量。
- `run.mjs`：CLI（`--selftest` / `--runner` / `--compare`）。
- `runners/claude.mjs`：`claude -p` 的无头 runner（默认隔离、技能 staging、运行记录）。
- `fixtures/<task>/{seed,good,bad}/`：起点与好坏参考。
- `test/agentic-benchmark.test.mjs`：本目录的测试（selftest、统计、假 runner 端到端、隔离计划、CI 步骤存在性）。
