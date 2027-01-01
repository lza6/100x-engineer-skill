# CONTEXT — 100x 自己的词汇

给这个仓库的设计讨论与评审用的词。和面向所有者的[术语表](docs/glossary.md)不是一份：那一份解释所有者会遇到的词，这一份是维护者读代码、写计划、开评审时共用的那些概念。评审需要一个这里没有的词，把它补进来。

- **运行（run）** —— 一次会话在一个项目上把一份任务书带完：从 `100x init` 到 `100x finish`。项目状态在 `<project>/.100x/`（`STATE.md`、`run.json`、`decisions.tsv`、`shots/`），全局状态在 `~/.100x/`（`config.json`、`profile.md`、`runs.jsonl`）。
- **任务书（brief）** —— 所有者输入的那句话或那段话；100x 把它扩写进 `.100x/project.md` 的提示词。
- **模式（mode）** —— `skills/` 下的一个技能目录，`100x` 与 `100x-*` 共十三个。模式由所有者调用哪个技能选定，任务书里的词从不选模式（数字短语除外）。
- **阶段（stage）** —— `skills/100x/SKILL.md` 流水线表的一行：Core、Build、Depth、Polish、Must not break、Review、Ship、Finish；每阶段收尾打一条 `100x/<stage>` 标签、记一行日志。
- **那个绝不能出问题的部分（must-not-break）** —— 第 5 阶段的对象：一次运行里那件必须一直成立的事；指南在 `skills/100x/references/must-not-break.md`，产物在 `.100x/must-not-break/`。
- **评审（judge）** —— 第 6 阶段的第二个模型（`100x-judge` 技能）：它看成品、按轮（round）给发现；轮次多了镜头（lens）依次移到代码、UI/UX、ship test。
- **分诊（triage）** —— 把评审的每条发现过成接受、拒绝、推迟，每条带能被查的证据（`100x triage`）。
- **环评审（loop judge）** —— 填钟与打磨每轮末尾的新评审；ask 在 `.100x/loops/<name>/ask.md`，回答在 `answers.md`。
- **性质台账（verify ledger）** —— 随代码进 git 的 `verify/ledger.tsv` 与 `verify/history.tsv`：一行一条性质，带覆盖文件、检查命令、级别、red 与状态。六类性质在 `docs/verification.md`。
- **red** —— `verify/red/<id>.txt`：向被覆盖的代码植入缺陷时，这条检查必须失败的观测；`100x verify mutate` 生成，`verify sync` 只在当前代码上绿过之后才推进一行。
- **豁免（waive）** —— `100x verify waive` 记下没有可陈述性质的代码与理由。
- **生成物（generated copy）** —— 由生成器从唯一源头写出、CI 用 `--check` 校验、不手改的文件：`README.md`（`docs/readme/readme.spec.json` 守卫）、`docs/harnesses.md`（由 `lib/apps.mjs` 生成）、`plugins/100x/`（`scripts/build-claude-plugin.mjs`）、技能头部的 license/compatibility/metadata（`scripts/stamp-skills.mjs`）、README 的图（`scripts/readme-diagrams.mjs`）。改源，再重跑生成器。
- **技能（skill）** —— `skills/<name>/` 的自包含文件夹：`SKILL.md`、`references/`、`assets/`（模板）、`agents/openai.yaml`。技能不指向自己文件夹之外的文件：互引按名称，共享内容用 `100x ref <name>` 打印；`100x validate` 强制。
- **安装记录（install record）** —— `~/.100x/install.json`：安装器创建或改动过的 links、files、dirs、copies、hooks。`--uninstall` 只删记录里还在且未被改动的。
- **共享文件夹与自有文件夹** —— 每次安装都写共享的 `~/.agents/skills`（23 个应用读它）；其余应用各有自己的文件夹，由 `lib/apps.mjs` 的表驱动，`--also <id>` 触达，渲染在 `docs/harnesses.md`。
- **路由钩子（session hook）** —— `100x install --also claude` 写进 `~/.claude/settings.json` 的 `SessionStart` 钩子：会话开始时 `node ~/.100x/session-start.mjs` 打印一段路由说明。`--uninstall` 移除它；没链接 Claude 技能的安装不碰这个文件。
- **插件产物（plugins/100x）** —— 提交 Anthropic 插件目录的那个文件夹，由技能副本、清单、README、图标、许可证组成。插件目录的规矩（不收脚本，不收顶层 `bin/`、`hooks/`、`commands/`、`agents/`）与市场条目的规则在 `docs/contributing.md`。
- **医生（doctor）** —— `100x doctor` 的检查行：一行一个事实（ok、warn 或 fail），`--json` 给机读。
- **交接（handoff）** —— 上下文快满时的安全边界：`100x handoff check` 判定，`.100x/HANDOFF.md` 记录，新会话用 `100x-continue` 接续。
- **看门狗与填钟（watchdog, fill clock）** —— 无人值守时定时催促线程的计时器，与「把时间用完」的填钟；`skills/100x/references/watchdog.md`、`references/fill.md`。
