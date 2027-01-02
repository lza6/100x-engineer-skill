# 更新日志

本文件记录 100x-engineer-skill 的显著变更。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

`## [Unreleased]` 一节积累尚未发布的条目。发布时把它改名为 `## [<版本>] - <日期>`，并在文件顶部补一个新的空 `## [Unreleased]`，再跑 `node scripts/release-check.mjs --tag v<版本>`，核对版本、标签和本文件一致。

## [Unreleased]

### 新增

- `skills/*/agents/openai.yaml` 补齐 15/15：`100x-audit` 与 `100x-check-skill` 补上与其他 13 个技能同款的 3 行 Codex 接口元数据（`interface.display_name` / `short_description`），`plugins/100x` 随之重新生成；新增 `test/agents-openai.test.mjs` 断言每个技能都带这份三行块，漏配即失败（`skills/100x-audit/agents/openai.yaml`、`skills/100x-check-skill/agents/openai.yaml`、`test/agents-openai.test.mjs`）。
- `ci.yml` 新增 `pr-title` job 并接入 `ci-green`（第 8 项）：pull request 标题按提交信息同一套规则检查——job 把 `github.event.pull_request.title` 作为 `PR_TITLE` 传给 `node scripts/commit-lint.mjs --stdin`，squash 合并后标题就是 main 上的提交主题，而本地 commit-msg 钩子看不到在网页上写的标题；非 pull request 事件（push main）没有标题可读，job 自己打印说明并退出 0，不进入 skipped（分支保护把 skipped 计为通过）。`test/workflows.test.mjs` 钉住三件事——job 读 `github.event.pull_request.title`、跑 `commit-lint --stdin`、带非 PR 守卫（说明 + `exit 0` 在 lint 之前，无 job 级 `if:`）；`test/trust-ci-scripts.test.mjs` 的 ci-green 名单同步；`docs/contributing`（中英）检查表、「七项」计数与本地复跑说明加 `pr-title`（改标题不触发新 run，重跑复用旧载荷——推 commit 或 reopen 才重新检查）；CONTRIBUTING（中英）提交信息节与 PR 模板（中英）checklist 各加一句。
- `.github/dependabot.yml` 根 npm 的 `commit-message.prefix` 由 `lint` 改为 `chore`：`lint` 不是 commit-lint 的类型，`pr-title` 门会把依赖升级 PR 的标题每周判红；`test/workflows.test.mjs` 的 dependabot 测试现在要求每个 prefix 都是 commit-lint 的 `TYPES` 之一。

### 变更

- `.agent/memory/optimization-log.md` 追加「研究 backlog 第 7 轮」：`bilalgursen/liquid-glass` 对标 Phase A 的 S×7 仅参考设计（基线预算、噪声地板判定式、冻结时钟与外部注入、自证式对比器、静默失败构建门、分发约束做进构建器、动词化选型表）逐条带触发回看条件入册；零批次，产品代码零改动。

### 修复

- 文档里的仓库路径提及守卫扩到十个仓库前缀与技能/根文档页：`test/lib-mentions.test.mjs` 的 MENTION 从只认 `lib/*.mjs` 扩到 docs、scripts、verify、skills、test、plugins、vendor、dsh、bin、lib 的 md/mjs/json/sh/tsv/txt/js/yml/yaml/astro/css/html 文件（含 `./` 与 `../` 相对写法，`./` 按仓库根、`../` 按页目录解析），扫描面加 `skills/**/*.md`、`CONTRIBUTING.md`、`AGENTS.md`、`CONTEXT.md`；例示与按其他目录相对的 5 个路径进 `NOT_REPO_PATHS`（`verify/check.mjs`、`verify/mutation/_all.txt`、`docs/releases/vX.Y.Z.md`、`scripts/verify-static.mjs`、`scripts/double-tap.mjs`）。据此删掉 `docs/design.md:29` 与 `docs/design.en.md:29` 的悬挂指针（指向从未存在的 `docs/decisions.tsv`），保留历史注脚句。

## [0.2.4] - 2027-01-03

### 新增

- `100x validate` 新增 `description-overlap` 门：把每份技能描述拆成小写词集（去掉停用词），两份共享 5 个词以上且 Jaccard ≥ 0.45 时失败并列出共享词（`lib/description-overlap.mjs`，阈值与参考 skill 聚合器的 `--check-overlaps` 相同；`test/description-overlap.test.mjs`、`test/validate.test.mjs`）。
- `100x install --update`：把 `--project` / `--project-apps` 留下的副本刷新到它当初所在的检出——落后于检出的副本被替换，被编辑过的副本原样保留并列出变动文件，`--dry-run` 只打印计划。doctor 新增 `copy <project>/<area>/<name>` 行报告每个副本的状态（ok / outdated / edited / conflict / removed-upstream / gone / not-a-folder / unreadable），状态读 `install.json` 里记录的 hash（新 `lib/copy-state.mjs`，`copyHash` 移入其中并由 `lib/install.mjs` 重新导出；`test/copy-update.test.mjs`）。
- `scripts/skill-lint.mjs` 两条新规则，6 条变 8 条：`shell-preprocessing`（行内 `!` 紧跟单反引号片段，应用会在模型读技能前执行其中的命令；代码围栏内的例子与双反引号引用的写法不算）与 `html-comment-instruction`（HTML 注释里读起来像给 agent 的指令）；`test/trust-skill-lint.test.mjs` 加植入用例与反例。
- `100x validate` 增加入口文档守卫：根 `AGENTS.md`、`.agent/rules.md`、`CONTEXT.md` 各有字节预算（8192 / 12288 / 12288，`lib/validate.mjs` 的 `ENTRY_BUDGET`），相对 Markdown 链接必须可达，代码块与行内 code 里的示例链接不计；违者报 `entry-budget` / `entry-link-missing`（`lib/validate.mjs`、`test/validate.test.mjs`）。
- `ci.yml` 新增 `zizmor` job 并接入 `ci-green`：zizmor 1.34.0 的 regular 档对 `.github/workflows/` 做安全审计（模板注入、缓存投毒、过度权限），二进制从 GitHub release 下载并按 SHA-256 钉死（与 actionlint、scorecard 两个 job 同一形态）。`release.yml` 的 build 与 npm 两个 job 的 `actions/setup-node` 显式加 `package-manager-cache: false`：该输入默认 true（缓存只在 package.json 有 `packageManager` 字段时启用，本仓没有、缓存未实际开过），zizmor 仍对未显式关闭的发布工作流报 `cache-poisoning`（high）。`test/workflows.test.mjs` 固定两条新规则并带植入用例：发布工作流里每个 `setup-node` 必须关缓存，`zizmor` job 缺少 SHA-256 核对即失败；`docs/contributing`（中英）的检查表与本地复跑说明同步加 `zizmor`。
- `scripts/check.mjs` + `npm run check`：CI 的本地镜像一条命令。按 `.github/workflows/ci.yml` 的 test、lint、skill-lint 三个作业逐步跑同一批命令（test:fast、evals --selftest、validate --prose、vendor-companions --check、stamp-skills --check、build-claude-plugin --check、readme-diagrams + `git diff --exit-code docs/img/diagrams`、eslint、skill-lint），一步一行摘要（test-fast 给 tests/pass/fail/skipped 数字），失败给最后一行原因；`--only <步>` 单跑并打印全部输出；退出码 0/1/3。`test/check.test.mjs` 把步骤表与 ci.yml 的 `run:` 行对账（CI 加门而脚本没跟上就红），并用假 spawn 覆盖失败分支。CONTRIBUTING（中英）「开 pull request 之前」改指 `npm run check`，CI 矩阵描述更正为 Ubuntu 22/24 + Windows 22（macOS 2026-12-29 已移出），PR 模板与 docs/contributing（中英）同步。
- `scripts/commit-lint.mjs`：提交信息的本地检查。主题须以类型前缀开头（`feat`、`fix`、`docs`、`refactor`、`test`、`chore`、`perf`、`ci`、`merge`、`verify`，可带小写 scope，如 `fix(cli):`、`fix(verify,docs):`），主题不以句号结尾，有正文时空一行；git 自动消息（`Merge …`、`Revert "…"`、`fixup!`/`squash!`/`amend!`）豁免；注释行与剪刀线之后忽略；不判语言。拷成 commit-msg 钩子即随每次提交运行（`cp scripts/commit-lint.mjs "$(git rev-parse --git-path hooks/commit-msg)"`，worktree 里也有效；`--no-verify` 可跳），`--stdin` 或 `<消息文件>` 单独跑，退出码 0/1/3。只用 node: 内置模块（零相对 import）；规则写入后的提交 0 误报（基线 aac4738 时 22 条，至文档提交 25 条）；基线近 300 条中 44 条命中，全部是规则写入前的旧风格。`test/commit-lint.test.mjs` 表驱动正反例 + CLI 用法错；CONTRIBUTING（中英）新增「提交信息」节与钩子安装一行（`package.json` 加 `commit-lint` script）。
- 命令表有 claims 测试：`docs/cli.md` 与 `docs/cli.en.md` 的命令表首列（`` | `name` | ``）必须恰好列出 `lib/commands/defs.mjs` 的 COMMANDS，行序无关——命令增删或改名时任一语言的表格漏改即失败：断言消息点名文档，deepEqual diff 列出缺/多的命令（`test/cli-docs-claims.test.mjs`）。
- `evals/agentic` 的 `claude` runner 默认隔离：加 `--setting-sources project,local`、设 `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`、清父会话 `CLAUDE*` 环境标记，操作者用户级的 `CLAUDE.md`、rules、技能、settings 与 hooks 不再进入被测运行；`AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local` 恢复旧口径。隔离后用户级技能不加载，`/100x` 前缀先把本仓 `skills/` 全套派进 `<工作区>/.claude/skills/`（`srcLoc` 不计 `.claude/` 下的源文件）；操作者 `settings.json` 的 `env` 块（凭证与模型路由）显式带进子进程。runner 记录新增 `requestedModel`、`requestedEffort`、`cliVersion`、`settingSources`、`stagedSkills`（`evals/agentic/runners/claude.mjs`、`evals/agentic/run.mjs`、`test/agentic-benchmark.test.mjs`）。
- `evals/skill`：行为级技能评测骨架——场景模块（确定性检查 + rubric）、盲评包（anon id、arm 与工作区路径打码，`mapping.json` 分开存）、`--apply-grades` 按 arm 聚合 `report.json`、`--selftest` 零模型自检；首个场景 `lonely-word`（一个词的消息应当只问一个短问题）。`claude` runner 复用 `evals/agentic/runners/claude.mjs`，隔离与技能 staging 同口径（`evals/skill/run.mjs`、`test/skill-eval.test.mjs`）。
- `docs/skills/`：每技能一页用户指南（13 页 + 索引），由 `node scripts/skill-guides.mjs` 从各 `SKILL.md` frontmatter 生成，`--check` 报过期，`npm run guides` / `npm run guides:check`；`test/skill-guides.test.mjs` 断言在同步与过期能被抓住。
- 根目录 `contributing.yaml`：机器可读的智能体贡献契约（CONTRIBUTING.md 硬规则的镜像：工作种类、must、`not_listed`、rules），`AGENTS.md` 先读清单已指向它。
- `.agent/rules.md` §1 第 6 条「沉淀的最小形式」：先写成测试或 lint 规则，其次规范，最后才写 `.agent/memory/` 条目；过反事实（没有这条记录，未来的人还会重复这个错吗），不会就不写。
- `scripts/pack-smoke.mjs`：发版包冒烟。`npm pack --ignore-scripts` 后在临时目录 `npm install` 该 tgz，跑装好包的 bin 的 `--version`（须等于 package.json 版本）、`help`、`validate`；`--keep` 保留临时目录；退出码 0/1/2。`verify/lifecycle.mjs` 用仓库自己的文件模拟 npx 缓存、不经过 npm pack 产物，`files` 白名单漏项由它抓（`test/pack-smoke.test.mjs` 用假 run 覆盖正负例；`docs/contributing.md` 发布步骤第 2 步要求在 WSL 跑一遍）。
- `100x mcp install [--project <dir>]`：把 `100x mcp --config` 打印的同一个 MCP 服务器写进项目的 `.mcp.json`（Claude Code 的项目级 MCP 配置）——文件里已有的其他服务器与键原样保留，`100x` 条目就地更新，第二次运行不写文件；文件不是合法 JSON、不是对象或 `mcpServers` 不是对象时拒绝并原样留下文件（`lib/commands/mcp.mjs`、`test/mcp.test.mjs`）。
- 文档站的机器可读副本：`npm run build` 的最后一步 `site/scripts/generate-llms.mjs` 在 `dist/` 里写出 `llms.txt`（按分组列出中英全部文档的链接与描述）与逐页 Markdown（`dist/docs/<slug>.md`、`dist/en/docs/<slug>.md`，页首是文档标题）；正文取自同步后的内容集合、去掉 frontmatter，两次构建字节一致（`site/scripts/generate-llms.mjs`、`test/llms.test.mjs`）。
- 新增 `100x rules`：把项目里 `.agents/rules/` 的 Markdown 按文件名序编译成 12 个 coding agent 的规则文件（CLAUDE.md、AGENTS.md、.cursor/rules/100x.mdc、.windsurfrules、.clinerules、.github/copilot-instructions.md、.agent/rules/100x.md、CONVENTIONS.md、.roo/rules/100x.md、.continue/rules/100x.md、.rules、.amazonq/rules/100x.md）。`rules sync [--dry-run]` 写盘并把每个目标的哈希记入 `.agents/.rules-manifest.json`，覆盖手写或被外部改动的目标前先备份到 `.agents/.backup/<时间>/`；`rules diff` 只读，任一目标与 sync 结果不一致时退出 1；符号链接与只读目标拒写报错（`lib/rules.mjs`、`lib/commands/rules.mjs`、`test/rules.test.mjs`）。
- `100x shots` 与站点 `verify-e2e` 换用 bloodwright 引擎：装了 `bloodwright-core` 时由它的启动器起浏览器（低内存 flags、自动找系统 Chrome/Edge 或钉住的 Playwright Chromium、剥离浏览器进程的敏感环境变量），没装时回到原 Playwright 启动（`lib/engine.mjs`、`lib/bloodwright.mjs`、`lib/matrix.mjs`、`site/scripts/playwright.mjs`）。`100x browsers` 一并安装 bloodwright-core 0.7.1（`--legacy-peer-deps` 保持 Playwright 1.65.1 的 pin，`--omit=optional` 跳过 Blood Browser；新增 pins：bloodwright-core、tldts、tldts-core、yaml），doctor 新增 `bloodwright` 项，deep 检查改走引擎（`test/engine.test.mjs`、`test/browsers.test.mjs`）。
- `evals/agentic` 记录 `x100` 产物字段：每次 run 结束时看工作区里 100x 的运行产物——`none`（无 `.100x/`）、`dir`（有目录无 `finished.json`）、`finished`（走到 `100x finish`），回答「带 `/100x` 的臂到底跑没跑 100x 的流程」；`--compare` 末尾多一行 `100x artifacts:` 数两臂产物，`--selftest` 覆盖三态（`evals/agentic/run.mjs`、`evals/agentic/score.mjs`）。
- 新增 `100x mcp`：stdio MCP 服务器，把 status、doctor、validate、verify_status、verify_gaps 五个只读答案交给 MCP 客户端。每个调用在项目目录里跑对应的 100x 命令并返回它的 JSON 或文本；不监听端口，stdout 只走 JSON-RPC 协议行；`--config` 打印可直接粘贴的客户端配置。`100x` 与 `100x-cook` 技能各加一条 MCP 注记：装了 MCP 工具的应用里两者等价，缺了就用命令（`lib/mcp.mjs`、`lib/commands/mcp.mjs`、`test/mcp.test.mjs`）。
- 三条 CI 安全门：`.github/workflows/gitleaks.yml`（gitleaks 8.30.1 全史扫描，下载按 SHA-256 钉住；根目录 `.gitleaks.toml` 用默认规则集，只放行 `test/trust-skill-lint.test.mjs` 里那个假 AWS key）、`.github/workflows/dependency-review.yml`（`actions/dependency-review-action` v5.0.1：PR 新增低危以上漏洞或 GPL/AGPL/LGPL 依赖直接失败）、`ci.yml` 新增 `actionlint` job（actionlint 1.7.12，SHA-256 校验下载），`ci-green` 同步等待它。`test/workflows.test.mjs` 固定每条规则并带植入用例。
- `100x install --also claude`（或 `--also all` 找到 `~/.claude`）在链接 Claude Code 技能文件夹时，还会把一条 `SessionStart` 钩子合并进 `~/.claude/settings.json`：会话开始运行 `node ~/.100x/session-start.mjs`，打印一段路由说明让模型先调用 `100x` 技能（新 `lib/claude-hook.mjs`；`install.json` 新增 `hooks` 记录）。幂等、保留用户其它设置与钩子；`settings.json` 是符号链接、不是 JSON 或形状不符时原样保留并打 `hook kept`；`--uninstall` 只移除这一条（文件是这个安装创建且已空时连文件一起删）。技能文件夹没链成时不加钩子。插件产物不含 hooks（claude.ai 与 Cowork 拒绝）。
- 两条形式纪律：`skills/100x/references/principles.md` 要求「本次读过条目才引用原则」；`skills/100x/SKILL.md` 流水线段要求跳过的步骤留痕带理由（日志行或 `skipped` 状态），不许悄悄跳过。
- 根目录新增 `CONTEXT.md`：维护者域术语表（运行、阶段、评审、性质台账、red、生成物、安装记录、路由钩子等）；`OUT-OF-SCOPE.md` 的 GLOSSARY/ADR 未决项随之更新为「术语表已落地，ADR 仍未决」。
- 评审 brief 增加两条轴：Spec（是否按任务书做到，多做了也算）与 Standards（是否守仓库自己的书面规则）。每条发现标注所属的轴；仓库书面规则始终压过气味基线，工具已经管的跳过（`lib/review.mjs`）。
- `references/fix.md` 要求先给修复回路过四道检查：对这一处 bug 变红并断言用户遇到的症状、每次运行结论一致、秒级跑完、无人值守可跑；并列出测试的常见假红（期望值按代码重算、失真 mock、测私有实现）。没有可落回归测试的 seam 本身就是发现。
- 新增维护者参考 `references/writing.md`：给智能体写文档的六个做法（上下文指针、两份负载、信息层级、引导词、正面陈述、修剪）。
- 新增 `OUT-OF-SCOPE.md`：已否决的想法与理由（技能调用开关、issue tracker 工作流、bash 向导、changesets 工具链）。
- `docs/verification` 与 `docs/using` 两页增加「常见问题」与「怎么知道它生效了」两节（中英双语）。
- 每个技能携带 `agents/openai.yaml`：技能选择器的显示名与一句简介。
- 根目录 `CHANGELOG.md` 与 `node scripts/release-check.mjs`：版本、tag 与日志不一致时检查失败；发布清单多一行必跑。
- `test/no-personal-paths.test.mjs`：受跟踪文本里出现 `C:\Users\<name>`、`C:/Users/<name>` 或 `/Users/<name>` 形式的真实用户目录时报红；`you`、`me`、`owner` 等占位名放行。
- `test/lib-mentions.test.mjs`：README、`OUT-OF-SCOPE.md` 与 `docs/` 里点名的 `lib/*.mjs` 路径不存在时测试失败（含负例）。
- `docs/contributing`（中英）新增「用智能体改这个仓库」一节：先读 `AGENTS.md` 与 `.agent/rules.md`、不手改生成物、修 bug 先证明旧失败、交 PR 前跑完检查并照模板填写。
- `OUT-OF-SCOPE.md` 增「多语言 README 翻译目录」否决记录：`README.md` 由 `readme.spec.json` 守卫，英文归档手工同步，再加语言就要一直跟着改。
- 每版本发布说明：模板 `docs/release-notes-template.md`，首份 `docs/releases/v0.2.3.md`；`release.yml` 在 `docs/releases/<tag>.md` 存在时用它作 GitHub Release 正文，缺省仍 `--generate-notes`。
- `vendor/README.md`：第三方副本 `unslop-text` 的来源与许可证记录（上游仓库与许可证待补）。
- `test/dsh-cordis.test.mjs`：在真实 `@deepseek-ai/cordis` 与 `@deepseek-ai/dsh-skill` 注册表上挂载 bundle（devDependencies 增加这两个 rc 包，在 `engines.dsh` 范围内）。
- `npm run test:changed`（`scripts/test-select.mjs`）：按改动文件选测试。改 `lib/`、`bin/`、`dsh/`、`scripts/`、`package.json`、`package-lock.json`、`eslint.config.mjs`、`test/` 下非测试文件或仓库外路径时跑全量；内容文件跑源码里点名它（或它所在目录）的测试，加上读 `git ls-files` 的全仓扫描测试；没有测试点名的文件只跑后者。`--from <ref>` 另算自 ref 以来的分支提交；ref 解析不了时 exit 2。
- 评审 findings 新增可选的 `Quote:` 行：评审者抄下发现的依据原文（Spec 抄任务书原句，Standards 抄规则或代码段）；`100x triage` 对在 project.md、brief 和受跟踪文件里都找不到的引文打一行 `warn`，不改变退出码。
- 上下文预算门禁：`skills/` 下每个 `.md` 有字节 cap、六个主流程有加载合计上限（`lib/context-budget.json`，现字节 +10% 取整 100 B）；`100x validate` 在未登记、超限、stale、use 超限时报错（`lib/context-budget.mjs`）。

### 变更

- CLI 启动懒加载：`--version` 与 `100x help` 只读静态命令表 `lib/commands/defs.mjs`（name、一行 summary、loader），不加载任何命令实现；`100x <name>` 与 `100x <name> --help` 只加载该命令自己的模块。help/usage 输出逐字不变；Windows 实测 `help` 169 → 74 ms、`ref apps` 168 → 69 ms、`--version` 270 → 172 ms。`test/startup-modules.test.mjs` 用 `--import` 钩子记录每次调用 resolve 到的模块并钉住预算；`lib/commands/defs.mjs` waive 进 verify 台账（`lib/cli.mjs`、`lib/commands/index.mjs`）。
- `100x mcp` 的工具在 `tools/list` 里带 MCP annotations（`readOnlyHint: true`、`destructiveHint: false`、`idempotentHint: true`、`openWorldHint: false`）；`initialize` 新增回显协议版本 `2025-11-25`，不认识的版本回退到它（`lib/mcp.mjs`、`test/mcp.test.mjs`）。
- Pages 部署进门禁：`pages.yml` 的 build job 在 `verify:static` 之后 `npx playwright install --with-deps chromium` 再跑 `verify:e2e`（40 项），任一失败就不上传不部署；`test/workflows.test.mjs` 钉住这两步并带植入用例（`site/README.md` 同步）。
- `release.yml` 的标签构建先跑 `node scripts/release-check.mjs --tag "$GITHUB_REF_NAME"`：`CHANGELOG.md` 没有该版本的日期条目或丢了 `## [Unreleased]` 段时发布失败；`test/workflows.test.mjs` 钉住该步并带植入用例（`docs/contributing.md` 同步）。
- 重复纠正的写回口径：`skills/100x/references/rules.md` 加一句——属于 owner 所有项目（不只本项目）的规则，在 owner 明说时写进 `~/.100x/profile.md` 的 `## Repeat corrections` 小节一行（只说一次还不算；同一纠正第二次才是信号），加完说一声；`docs/settings`（中英）profile 段补准入与修剪口径：同一条纠正出现两次以上才写，不再成立的删掉。
- 移除 Cursor helper 栈：`lib/cursor-sdk.mjs`（helper 锁、provenance、delegate、receipt、spend）、`review-verify` 与 `eval` 命令、`100x-bakeoff` 技能、`evals/` 及其测试，共 41 个文件；命令数 29。
- 技能写作口径 5 条写入 `.agent/rules.md`，`.agent/memory/index.md` 作为记忆索引入口；文档站新增 cookbook 与 glossary 两页（中英双语，路由 40 → 44），文档计数从构建期 manifest 推导。
- PR 模板（中英）「在请求评审之前」加一条：verify 覆盖的代码或测试改动跑 `100x verify run` + `verify sync --note`；生成物（`plugins/100x`、`docs/harnesses.md`）改动时对应的 `--check` 通过。
- `.agent/rules.md` 写入记忆冲突裁决顺序：人工改写 > 显式更正 > 更新 > 更高置信度，分不出就并存；`dsh/cordis.patch.yml` 增加语义注释，`dsh/skills.mjs` 的过期注释 14 改为 13。

### 修复

- `.cursor-plugin/plugin.json` 的 `author` 去掉 Cursor 官方 plugin schema 不接受的 `url` 键：该 schema 的 author 只允许 `name` 与 `email`，多余键校验失败，Cursor 渠道的插件清单此前不合规；`test/manifest-versions.test.mjs` 新增断言，把该清单的 author 形状（对象、非空 `name`、键只在允许集内）钉住（`.cursor-plugin/plugin.json`）。
- 写不进去的报错会指路：目标在 100x 自己的目录（`~/.100x` / `X100_HOME`）时提示把该目录设为可写或设 `X100_HOME`；在 Codex 沙箱里（`CODEX_SANDBOX` 置位）或 Claude Code 的沙箱里（`CLAUDECODE` / `CLAUDE_CODE_SANDBOXED` 置位）提示在自己的终端重跑一次。覆盖 `100x finish` 的 run 记录与 `100x install` 写 home 配置目录两类失败，其他路径与其余文案不变（`lib/errors.mjs`）。
- `100x morning --serve` 并发启动时，`server.json` 的认领改为在 `server.json.lock` 锁内一步完成：两个 `--serve` 都通过预检时，后认领的那个关掉自己的服务器并报 already running，不再互相覆盖记录。
- `100x morning --stop` 等进程真正退出后才删记录，且只删仍记录该 pid 的记录；3 秒内没停住时报错并保留记录，可以再停一次。
- gallery 服务器退出时只删仍记录自己 pid 的 `server.json`，不再连带删掉新服务器发布的记录。
- 文档与台账里残留的本机用户路径改为占位表述（`project_specs.md`、`tasks/riper5_20261228_203811.md`、`docs/archive/plans/20261228/` 两篇）；`verify/red/msg-copies.txt` 与 `verify/red/svg-window-edge.txt` 由 `100x verify mutate <id> --replace-red --edits` 重新生成，失败跑里的临时路径不再含本机用户名。

## [0.2.3] - 2026-12-31

去原作者化与更新指南批次：文档与技能去掉原作者痕迹，补上更新方式。

### 新增

- `docs/install`（中英）新增「更新 100x」一节：先认出自己的安装方式，再给出每种安装方式的更新命令，以及可直接粘给智能体的更新提示词。

### 变更

- 全仓库文档、技能与插件去掉原作者的署名与链接，仓库指向 `lza6/100x-engineer-skill`；版本戳与插件副本同步更新。
- `verify` 的手写 red 输出全部改为工具生成：13 条 lifecycle 条目经 `verify mutate --replace-red`，其余 7 条经 `--edits`。最弱的 mutation survivor 抽样 triage（P2-1、P2-2）。
- Actions 被 GitHub 禁用期间，文档站临时经 `gh-pages` 分支发布。

### 修复

- 安装页的发布包下载地址与 attestation 校验改回实际发布仓库 `lza6/100x-engineer-skill`：此前指向 `DeadInternetStudios`，v0.2.2 的下载链接会 404。`test/install-pin.test.mjs` 补上对应断言。
- 安装页注明 v0.2.2 由手工构建，没有 attestation。

## [0.2.2] - 2026-12-29

证据强度与 CI 治理批次：收口 verify 台账与 CI 门禁。

### 新增

- verify 台账的 71 条手写 red 换成 `verify mutate --replace-red` 工具生成的失败输出（剩 20 条，带边界处理）。
- 404 页并入 `verify-static` 的 heading 跳级门禁。

### 变更

- `verify/final-message.check.mjs` 升到 engine 2，13 条 `msg-*` 台账行随之重跑。
- CI 测试矩阵移除 macOS runner（托管 runner 容量不足）：保留 Ubuntu 的 Node 22 与 24，以及 Windows 的 Node 22。
- 删除孤儿 red 文件 `readme-locales`。

### 移除

- 无。
