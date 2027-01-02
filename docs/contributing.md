# 技能内部与仓库验证

返回 [README](/100x-engineer-skill/)。

## 技能内部

`skills/100x/` 放着路由器与流水线。`SKILL.md` 是路由器，`references/` 存放各阶段指南以及每次运行共享的两个帮手 `must-not-break.md` 与 `watchdog.md`，`assets/` 存放可运行的测试模板。其余每个模式都是紧邻它的文件夹，各自带有 `SKILL.md`：`100x-cook`、`100x-mockup`、`100x-wrapup`、`100x-overnight`、`100x-report`、`100x-setup`、`100x-continue`、`100x-judge`、`100x-grind`、`100x-solo`、`100x-status`、`100x-adhd`、`100x-audit`、`100x-check-skill`。它们通过 `100x ref <name>` 读取共享内容。你从不打开这些，智能体才会。

每个技能都遵循 [Agent Skills 规范](https://agentskills.io/specification)，即 Claude Code、Codex、Cursor、Pi 和 `skills` 工具加载的 `SKILL.md` 格式：一个包含 `name` 和 `description` 的 `SKILL.md`，之后是 `license`、`compatibility` 和 `metadata`，长指南放在 `references/`，可运行文件放在 `assets/`。license、compatibility 语句和 metadata 来自 `package.json`：`node scripts/stamp-skills.mjs` 把它们写入十五个文件，当有一个不一致时 `100x validate` 会失败。

### 写一个技能的口径

1. **一个技能只做一件事。** 能用一句话说清「什么时候用它」就够了；要用两句话才说得清，就该拆成两个。
2. **`description` 写「什么时候调用它」，不是「它是做什么的」。** 一行纯文本、最多 1024 个字符，要有 `Use when` 或 `Use for` 触发词；把触发它的词放在前 200 个字符里（`docs/harnesses.md` 的口径）。`100x validate` 会检查这一行，也会拒掉用词撞车的一对描述：把描述拆成小写词集（去掉常见词），共享 5 个词以上且 Jaccard ≥ 0.45 即报 `description-overlap`（`lib/description-overlap.mjs`，阈值取参考 skill 聚合器的 `--check-overlaps`）。
3. **正文是写给第一天上岗的聪明同事的 prompt。** 写过程与判断，不只写规则；写到规则时，把理由一起写上。
4. **长指南放 `references/`，可运行模板放 `assets/`，并在 `SKILL.md` 里点名。** 正文有行数预算（`lib/validate.mjs`：普通技能 130 行，路由器 170 行；Agent Skills 规范要求正文在 500 行以内）；`skills/` 下每个 `.md` 有字节上限，七个主流程各有一条加载合计上限，数字在 `lib/context-budget.json`，超上限或新文件没登记 `100x validate` 都会失败；`100x validate` 会拒掉没人点名的参考文件。仓库入口文档（`AGENTS.md`、`.agent/rules.md`、`CONTEXT.md`）各有字节预算（`lib/validate.mjs` 的 `ENTRY_BUDGET`），其相对链接必须可达；代码块与行内 code 里的示例链接不计。
5. **从你重复做的事里长出来。** 先手工用上一阵，等知道缺什么了，再把它写成技能。

## 用智能体改这个仓库

- 开工前先把 `AGENTS.md`、`.agent/rules.md` 和 `.agent/memory/` 交给智能体读，再让它读要改的文件、调用方和测试（`.agent/rules.md` §2）。
- 生成物不手改：技能头部的 license / compatibility / metadata 来自 `package.json`（`npm run stamp`），`plugins/100x/` 是技能副本（`npm run plugin`），`docs/harnesses.md` 由 `lib/apps.mjs` 生成（`npm run harnesses`），站点内容由 `site/scripts/sync-content.mjs` 在构建期生成。改源文件，再重跑生成器。
- 修 bug 先证明旧失败：在 `verify` 台账加一条会在旧代码上变红的 red，或写一条先红的回归测试，再动修复（`docs/verification.md`）。
- 交 PR 前由智能体把检查跑完并照 PR 模板填：`npm run check`（CI 的本地镜像：test:fast、验证器、lint、skill-lint 与 `--check` 脚本，一步一行；`node scripts/check.mjs --only <步>` 单跑）；描述里写实际跑过的命令与结果，并如实说明智能体参与了哪些部分。
- 提交信息用中文：主题一句话说清改了什么（`feat:`、`fix:`、`docs:` 等类型前缀保留英文）；显著变更同步记进 `CHANGELOG.md`。
- 一个 PR 只做一件事，不顺手重构。

## Claude 插件

Anthropic 的插件目录只读取仓库中的一个文件夹，即包含 `.claude-plugin/plugin.json` 的那个，并且只安装该文件夹。本仓库还包含 CLI、测试和基准测试，因此插件是 `plugins/100x/`：十五个技能、一个清单、一个 README、一个图标以及许可证。该目录不接受符号链接，所以技能是真实副本，由 `node scripts/build-claude-plugin.mjs` 写入。在你改动技能、版本或 `LICENSE` 之后运行它。`--check` 会说明该文件夹是否为最新，CI 也会运行它。README 和图标是唯一手工编写的文件。README 是列表文案，当某个技能提到会离开本机的内容而 README 没有提到时，`test/claude-plugin.test.mjs` 会失败。

插件携带技能而不携带工具。插件安装只复制一个文件夹，而技能会调用 PATH 上的 `100x`，因此 README 告知人们还要从 npm 安装该工具。该目录的检查清单位于 <https://claude.com/docs/plugins/pre-submission-checklist>。`claude plugin validate ./plugins/100x` 运行其中 Claude Code 能做到的部分。

### 插件市场只列出 plugins/100x，别无他物

`.claude-plugin/marketplace.json` 是人们在 claude.ai 和 Claude Code 中添加的内容。它唯一的一条目必须保持 `"name": "100x-engineer"`、`"source": "./plugins/100x"`。

- **绝不要把它指向仓库根目录（`"source": "./"`）。** 根目录的 `bin/` 中放着 CLI。claude.ai 和 Cowork 会拒绝带有顶层 `bin/`、`hooks/`、`commands/` 或 `agents/` 的插件，此时添加市场只会提示 "1 plugin failed validation"。这种情况一直持续到 0.1.8。
- **`claude plugin validate .` 抓不到这一点。** 对于 `bin/`，它会打印一条提示，却仍然显示 `✔ Validation passed`。根目录仍会打印那条提示，因为根目录的 `.claude-plugin/plugin.json`（名称为 `100x-engineer-skill`）让根目录看起来像一个插件。这条提示是预料之中的。根清单未被任何地方列出，也不是 claude.ai 安装的内容。
- **条目名称等于 `plugins/100x/.claude-plugin/plugin.json` 中的 `name`。** 条目名称是安装 id（`100x-engineer@100x-engineer-skill`），也是每次调用的前缀（`/100x-engineer:100x`），技能和两份 README 都使用它。旧条目的名称是 `100x-engineer-skill`，因此 Claude Code 给出 `/100x-engineer-skill:`，与文档中记录的命令不匹配。凡安装过该条目的人都要在新 id 下重新安装。
- **名称一旦被该目录列出即为永久。** 它不叫 `100x`，因为该目录拒绝与另一个名称相似的名字（`lib/claude-plugin.mjs` 说明了原因）。插件于 2026-12-16 从 `plugins/100x` 提交到该目录。该目录只采用首次提交时的图标。

`test/manifest-versions.test.mjs` 强制执行第一条和第三条规则：每个条目都是自己的文件夹，含有同名清单，且没有 `bin/`、`hooks/`、`commands/` 或 `agents/`。如果你改动了市场、插件文件夹或插件名称：

1. 运行 `npm test` 和 `node scripts/build-claude-plugin.mjs --check`。
2. 运行 `claude plugin validate --profile directory --strict plugins/100x`。它应当没有任何可报告的问题。
3. 在干净配置下（`CLAUDE_CONFIG_DIR=$(mktemp -d)`），运行 `claude plugin marketplace add <clone path>`，然后运行 `claude plugin install 100x-engineer@100x-engineer-skill`。它应当从 `plugins/100x` 安装。
4. 合并之后，在 claude.ai 上（插件页面）添加市场 `lza6/100x-engineer-skill`。只有 claude.ai 会运行它自己的校验器，因此这是它能安装到那里的唯一真实检验。

## 验证仓库

```bash
npm test                      # every test, including the ones that drive a real browser and seeded defects the matrix must catch
npm run test:fast             # the same without the browser tests: run it after every change, and npm test before you commit
npm run test:changed          # only the tests the changed files can move (scripts/test-select.mjs): the quick loop while you work
100x validate --prose         # skill structure, the Agent Skills spec rules, links, command names, prose lint
npm run validate:spec         # the same fifteen skills through `skills-ref`, the specification's own validator
100x doctor --deep            # the install on this machine, including a real browser launch
```

`npm run test:changed` 只跑这次改动可能影响的测试（规则在 `scripts/test-select.mjs`）：改 `lib/`、`bin/`、`dsh/`、`scripts/`、`package.json`、`package-lock.json`、`eslint.config.mjs`、`test/` 下非测试文件或仓库外路径时是全量；改一个内容文件时，是源码里点名它（或它所在目录）的测试，加上读 `git ls-files` 的全仓扫描测试；没有测试点名的文件只跑后者。不带参数比的是工作树与 HEAD；在分支上跑用 `npm run test:changed -- --from main`。提交前仍以 `test:fast` 为准。

当本仓库的链接被展开时 GitHub 显示的卡片是 `docs/img/brand/social-preview.png`，由 `node scripts/social-card.mjs` 绘制。GitHub 要求 1280 乘 640 且不超过 1 MB，并且没有对应 API，因此在 Settings 中手工上传；`test/social-card.test.mjs` 把该文件约束在这个尺寸以及其上的文字上，所以发生偏移的重新构建会在 `npm test` 中失败。

本文件顶部的报告页图片带有其所绘制自页面的戳记。当页面变化而图片未变时，`npm test` 会失败。`node scripts/readme-picture.mjs <page.html>` 会根据上表 `morning` 行中的命令写出的页面重绘它，并打上戳记。

## 信任检查

`.github/workflows/ci.yml` 中的 `ci-green` 是分支保护中唯一需要要求的检查，`main` 上的 `shield` 规则集要求它，以及一次批准评审。维护者只有一人，他可以绕过该规则集并且确实会绕过，因此批准规则只是记录一次合并绕过了评审，而非第二双眼睛。`ci-green` 等待 `test`、`lint`、`skill-lint`、`pr-title`、`actionlint`、`zizmor`、`scorecard` 和 `coderabbit`，当其中一个失败、被取消或被跳过时即失败（`scripts/ci-green.mjs`）。每个检查证明什么、不证明什么：

| 检查 | 证明 | 不证明 |
|---|---|---|
| `lint` | JavaScript 遵守 `eslint.config.mjs` 中的规则，包括为行为编写的测试永远不会触达的未使用名称和无用赋值 | 规则集是否正确，或规则接受的代码是否正确。它是 linter，不是评审 |
| `skill-lint` | 技能不包含此前扫描器点名的一份简短发现清单中的任何一条：丢弃所有者设置的开关、关闭审批的开关、把下载内容通过管道送入 shell、隐藏字符、注入短语、凭据、shell 预处理（应用会在模型读技能前运行的一行 !`命令`）、藏在 HTML 注释里的指令 | Snyk、Socket 或 Gen Agent Trust Hub 通过。它是守卫，不是扫描器 |
| `actionlint` | `.github/workflows/` 下的每个 workflow 通过 actionlint 1.7.12 的语法、表达式与 shell 检查（版本与 SHA-256 钉在 job 里） | 工作流引用的第三方 action 是否安全或必要，或 GitHub 是否会接受这个 workflow。它是 linter，不是运行 |
| `zizmor` | `.github/workflows/` 下的每个 workflow 通过 zizmor 1.34.0 的安全审计：模板注入、缓存投毒、过度权限与凭据类问题（版本与 SHA-256 钉在 job 里） | 工作流逻辑是否符合项目意图，或一次运行会做什么。它是静态审计，不是运行 |
| `scorecard` | 在提交的干净导出上以本地模式运行的 OpenSSF Scorecard 达到 `.github/scorecard-policy.json` 中的下限 | 需要 GitHub API 的检查（分支保护、代码评审、SAST）。已发布的结果由 `audit-status` 判定 |
| `coderabbit` | CodeRabbit 应用已完成对 head 提交的评审，且没有未关闭的 "changes requested" 评审 | 其评论已被阅读或修复。`.coderabbit.yaml` 设置了 `fail_commit_status`，因此错误会使检查失败。唯一的例外是只改动依赖文件的 dependabot pull request，检查会在采用该例外时说明 |
| `pr-title` | pull request 标题符合提交信息规范：英文类型前缀、一句话主题、不以句号结尾，规则就是 `scripts/commit-lint.mjs` 的那一套（`--stdin` 读标题）。squash 合并后标题就是 main 上的提交主题，而 commit-msg 钩子看不到在网页上写的标题 | 标题的内容是否说清了改动。它是写法检查，不是评审 |

`fuzz` 工作流（`.github/workflows/fuzz.yml`）故意不属于那八项之一：它的构建镜像来自 `gcr.io` 且会变动，因此一次红色运行只是请求有人查看，并不阻止合并。它用 [ClusterFuzzLite](https://google.github.io/clusterfuzzlite/) 运行 `test/fuzz/` 中的目标：每个目标喂给一个解析器，该解析器读取本仓库之外的文本（`SKILL.md`、评审者的发现、skills.sh 的答复、所有者键入的期限），输入是模糊测试器生成的任意字节。目标在抛出异常，或返回破坏工具所依赖内容的答案时失败。触及 `lib/`、`scripts/` 或 `test/fuzz/` 的 pull request 获得两分钟，每周一获得十分钟。构建镜像只包含目标所加载的文件，这些文件在 `.clusterfuzzlite/Dockerfile` 中逐个列出，`npm ci --ignore-scripts` 从其锁文件安装 Jazzer.js；`test/fuzz-targets.test.mjs` 恰好用这些文件运行每个目标，因此某个目标一旦开始读取更多文件，就会先在 `npm test` 中失败。在该工作流合并之前，一个一次性 pull request 把 front matter 缺陷重新引入，任务随即变红，并带上了输入，大约在运行 14 秒时。它证明那些解析器能在其尝试过的输入下存活。它不证明它们对每个输入都正确，而且目标运行在构建镜像的 Node 上，而非工具所要求的 Node 上。在工作流存在之前手工运行目标发现了三个缺陷，如今都在代码所在处修复并测试：名为 `constructor` 的 front matter 键被判定为重复，`99999999999999999999 days` 的期限返回了一个并非日期的日期，以及把 `f2` 写成小写的分拣行没有计入发现 `F2`。

当某个检查变红时，先打开这里：

- `lint`：在你的检出上运行 `npm run lint`（在 `npm install` 把 ESLint 放入 `node_modules` 之后）。每行是 `file:line  message  rule`。
- `skill-lint`：运行 `node scripts/skill-lint.mjs`。每行是 `file:line rule: message`，`why` 说明该规则守卫哪条扫描器发现。
- `actionlint`：运行 `actionlint`（1.7.12；本机没有就下载它的 release 并核对 checksum）。不带文件参数时它会找出 `.github/workflows` 下的全部 workflow，每行是 `file:line:column: message`。
- `zizmor`：运行 `zizmor --persona=regular .github/workflows`（1.34.0；本机没有就下载它的 release 并核对 checksum）。每段是一条发现，带审计名与置信度；没有发现时最后一行以 `No findings to report.` 开头。
- `scorecard`：运行 `node scripts/trust.mjs --only scorecard`。第一行说明错过了哪个下限。
- `coderabbit`：打开该 pull request 上的 CodeRabbit 评审。检查在存在未关闭的 "changes requested" 评审、评审出错，或 25 分钟内没有评审时以红色结束。当应用宕机或被限流时，没有已完成的评审，门禁会如实说明并失败：那不算通过。在该 pull request 上评论 `@coderabbitai review` 再次请求，评审完成后重新运行该任务。不要为了绕过宕机而把该任务从 `ci-green` 中移除。说机器人没有席位的失败见下一段。
- `test`：打开矩阵中失败的那条分支，并在你的检出上运行 `npm run test:fast`。
- `pr-title`：在本地运行 `printf '%s\n' "<标题>" | node scripts/commit-lint.mjs --stdin`。每行是 `commit-lint: <问题>`，规则与提交信息相同。改标题本身不触发新的 run（`edited` 不在 `pull_request` 的事件类型里），重跑的也是旧事件载荷：推一个 commit，或关掉再重新打开 PR，标题才会被重新检查。
- `ci-green`：它变红是因为上述八项之一未变绿。它的前几行列出每个任务及其结果。
- `fuzz`（独立的工作流）：崩溃会连同触发它的输入一起报告。要手工运行某个目标，请在副本上操作，因为 Jazzer.js 无法加载以 `#!` 开头的文件，而构建会在其副本中从 `scripts/*.mjs` 删除该行：

  ```bash
  copy="$(mktemp -d)" && cp -R . "$copy" && cd "$copy"
  sed -i '1{/^#!/d;}' scripts/*.mjs   # on macOS: sed -i '' '1{/^#!/d;}' scripts/*.mjs
  (cd .clusterfuzzlite && npm ci --ignore-scripts)
  node .clusterfuzzlite/node_modules/@jazzer.js/core/dist/cli.js test/fuzz/fuzz_deadline.js --sync -- -max_total_time=30
  ```

  把装有失败输入的文件作为最后一个参数加入，即可只运行该输入。`npm test` 还会在每个目标的种子以及曾破坏过某个目标的输入上调用它（`test/fuzz-targets.test.mjs`）。
- `audit-status`（独立的工作流）：运行 `node scripts/audit-status.mjs`。第一行显示 PASS、NOT VERIFIED 或 FAIL，表格显示每个技能和合作方。
  当失败是远端结果中的 Scorecard 下限时，先看 `SAST`。SonarCloud 是 SAST 工具，它不属于 `ci-green`，而没有任何东西会在 `SonarCloud Code Analysis` 检查变红时阻止合并。2026-12-01，一个 pull request 在该检查变红的情况下被合并，Scorecard 未计入其提交（`SAST` 9，"30 个提交中的 29 个"），该工作流在 `main` 上保持红色。Scorecard 查看最近 30 个提交，因此只有当该提交比 `main` 上最新的 30 个更旧、窗口中的每个提交都有成功的 SonarCloud 检查，并且 Scorecard 已发布新结果时，分数才会恢复。在合并前修复 SonarCloud 的发现，或在 SonarCloud 中带着理由接受它。从未出现的检查与红色检查同等对待：2026-12-03，SonarCloud 跳过了两个 pull request 的 head 提交，`SAST` 降到 8（"30 个提交中的 25 个"）。因此在合并前检查 pull request 上是否有 `SonarCloud Code Analysis`。当已合并的 pull request 缺少它时，从相同的 head 提交向位于其父提交的临时分支开一个 draft pull request。SonarCloud 随后会分析该提交，一旦 `scorecard` 工作流在 `main` 上再次运行（`gh workflow run scorecard.yml`），分数便回到 10，正如当天几分钟内那样。关闭该 draft 且不合并，并删除临时分支。`.sonarcloud.properties` 包含唯一的例外：仅用于 CI 的 fuzz 构建镜像 `.clusterfuzzlite/Dockerfile` 带有 docker:S6471（"might run with root"），该文件内没有修复方法，因此这一个文件被排除在 SonarCloud 范围之外，原因写在该属性文件中。
  `CI-Tests` 以相同方式、相同原因失败，只是窗口再往后一档。Scorecard 只有在某个已合并 pull request 的 head 提交上的检查运行在 CI 应用下成功完成时，才将其计为已测试，因此从未让 `test` 分支变绿的 head 会计入下限缺口：2026-12-07，两个贡献者的 pull request 从 head 被合并，其矩阵任务因 macOS runner 容量被取消，`CI-Tests` 降到 7（"8 个已合并 PR 中 6 个经过 CI 测试"），`audit-status` 在 `main` 上保持红色。同样的 draft pull request 技巧能把 CI 找回来：把裸 head 提交作为独立分支推送，向其父提交所在的临时分支开一个 draft pull request，并让矩阵运行。一旦 `gh workflow run scorecard.yml --ref main` 运行过，分数便恢复。因此在合并 pull request 之前，要查看其 head 提交上是否有绿色的 `test` 分支，而不仅是同一 pull request 较早提交上的：在 `gh api -X PUT .../pulls/<n>/update-branch` 之后，新 head 会开始各自的运行，而来自 fork 的 pull request 会停留在 `action_required`，直到维护者批准该运行。

这些脚本每一个都响应 `--help`。

draft pull request 不会被评审（`.coderabbit.yaml` 中的 `drafts: false`），因此 `coderabbit` 对它打印 SKIPPED，说明这不算通过，并以绿色结束。draft 无法合并，而将其标记为准备评审会重新启动 `ci`，后者随后会等待评审。对 pull request 的较新推送会取消较旧提交的 `ci` 运行。

推送到 `main` 时没有 pull request 可读，因此 `coderabbit` 打印 SKIPPED，说明这不算通过，并以绿色结束。改动的评审发生在其 pull request 上。

CodeRabbit 只有在编写 pull request 的账号拥有评审席位时才会评审该 pull request，并且会说明这一点：检查以 `skipped` 结束，标题为 `Review skipped: bot user not eligible for review`。CodeRabbit 设置页说明，本仓库所用套餐不提供席位分配，因此维护者无法给机器人一个席位，dependabot 的 pull request 也永远无法被评审，而一个对每次跳过都失败的关卡会让它们全部失败。因此 `scripts/coderabbit-gate.mjs` 只在一种情况下接受跳过：作者是 `dependabot[bot]`，且每个改动的文件都是依赖文件：`package.json`、`package-lock.json`、`.github/dependabot.yml`、`.github/workflows` 中的一个工作流，或 `.clusterfuzzlite/Dockerfile`。它用过的两种措辞都提到了席位：`bot user not eligible for review` 和 `without an assigned CodeRabbit review seat`。随后它打印 `PASS (not reviewed)`，在该行说明没有发生评审，并列出文件，因此运行本身记录了没有人阅读该改动。分支保护仍然要求一次批准评审，所以会有人先看 diff 再合并。任何其他作者、任何其他跳过（限流、暂停、错误）以及任何其他文件仍然失败。pull request 在其自身 head 提交上运行关卡，因此在此改动之前开启的 dependabot pull request 会保留较旧的关卡，直到其分支移动：`gh pr update-branch <number>`。

GitHub 在仓库 60 天无活动后停止定时工作流，而向 `main` 的推送或手工运行会重新启动 `audit-status`。

`.github/workflows/audit-status.yml` 是独立的，从不在 pull request 上运行，因此 skills.sh 欠下的扫描不会导致推送失败。每天以及每次推送到 main 时，它读取 skills.sh 为 Gen Agent Trust Hub 和 Socket 发布的审计，按 `.github/skills-audit-policy.json` 判定它们（`100x` 必须通过 Gen Agent Trust Hub 和 Socket，其余每个技能必须不差于其记录的上限），读取为 main 发布的 Scorecard 结果，并把两项 skills.sh 结论作为徽章文件写入 `badges` 分支。读不到审计的运行什么也不发布，分支保持已有的徽章，因为发布时会用给定的文件替换整个文件夹。早于其技能最后一次改动的审计为 "pending"，7 天内为警告，之后为失败。Socket 按告警计数判定，因为其 `risk` 字段与页面不一致。Socket Fail 只能在页面上看到。工作流 `.github/workflows/scorecard.yml` 发布 Scorecard 结果，并遵循 Scorecard 为此设定的规则。

`npm run trust` 在你的检出上运行 `skill-lint`、实时审计读取和 Scorecard 本地检查，每个都用 CI 运行的脚本（`scripts/trust.mjs`）。Scorecard 需要 PATH 上有其 `scorecard` 命令，或设置 `SCORECARD_BIN`。无法运行的检查，或显示 NOT VERIFIED 的审计读取，会被报告为未确认，此时标题显示 NOT COMPLETE，绝不会显示 PASS。`npm run trust -- --only audit-status` 会完整打印单个检查。CodeRabbit 不在其中，因为它评审 pull request。退出码仅在有检查失败时为 1，所以要读第一行：NOT COMPLETE 故意以 0 退出，因为你刚改动的技能在 skills.sh 再次扫描前会显示 NOT VERIFIED，那不是你的失败。

`README.md` 与英文归档 `docs/i18n/README.en.md` 顶部都只有三枚本地徽章：版本、Node 和许可证（`docs/img/badges/` 下的三张 SVG 图片）。[翻译说明](https://github.com/lza6/100x-engineer-skill/blob/main/CONTRIBUTING.md#翻译-readme) 说明了如何同步这两份文件。

## 发布版本

一次发布是一个文件 `100x-engineer-skill-<version>.tgz`，在推送标签 `v<version>` 时由 `.github/workflows/release.yml` 构建。

1. 改动 `package.json` 和 README 徽章中的 `version`，把 `CHANGELOG.md` 的 `## [Unreleased]` 改名为 `## [<version>] - <日期>` 并在顶部补一个新的空 `## [Unreleased]`，然后运行 `npm run stamp` 和 `npm run plugin`。根 README 位于发布文件内部，因此它必须在第 2 步之前定稿。
2. 取得工作流将构建的文件的校验和。从 Actions 标签页在发布分支上手工运行工作流（`gh workflow run release.yml --ref <branch>`）：手工启动的运行会构建文件、打印校验和，但不发布任何内容。从那次运行中取得校验和。你自己机器上的 `npm pack --ignore-scripts` 打包相同的文件，但可能压缩成不同的字节，因为压缩库随 Node 提供。对于 0.1.4，Node 26 下的本地打包与 Node 22 下的工作流给出相同的文件，却得到两个不同的 SHA-256 值。对于 0.1.3，在标签的干净导出上打包得到的 SHA-256 与发布文件相同。在钉校验和之前，先在 WSL 里跑一遍 `node scripts/pack-smoke.mjs`。它把 `npm pack --ignore-scripts` 的产物装进临时目录，跑 `--version`、`help` 和 `validate`；发布包缺文件或装上跑不起来会当场失败。
3. 在 `docs/install.md` 中写明版本和校验和。二者都不在发布文件内部。`test/install-pin.test.mjs` 列出了每一处。插件 README 指向该页面，自身不包含下载命令、npm install 或校验和：插件文件夹会被该目录读取，而其政策不允许任何获取代码的步骤。
4. 合并到 `main`，然后推送标签。标签触发的构建先跑 `node scripts/release-check.mjs --tag "$GITHUB_REF_NAME"` 核对版本、标签与更新日志一致（`CHANGELOG.md` 要有 `## [<version>] - <日期>` 条目并保留 `## [Unreleased]` 段），再构建文件，将其 SHA-256 与安装页面上的值比对，不同则停止，为文件和 `SHA256SUMS` 做证明，并把二者连同证明一起发布到 release，证明文件名为 `100x-engineer-skill-<version>.intoto.jsonl`。
5. 按 [docs/install.md](/100x-engineer-skill/docs/install/#检查发布包的构建来源) 所述，用 `gh attestation verify` 检查结果。

### 同时发布到 npm

同一工作流中的 `npm` 任务在仓库变量 `NPM_PUBLISH` 为 `true` 时，把已检查的文件带来源发布到 npm。带连字符的标签（`v0.2.0-beta.1`）发到 npm 上的 `next` 标签，其他标签都发到 `latest`。npm 只能在已存在的包上设置受信任发布者，因此首个版本要手工上传一次：

1. 在一次发布之后，从 GitHub release 下载其 `.tgz`，并对照 `docs/install.md` 检查其 SHA-256。
2. 开启双因素认证登录 npm，运行 `npm publish ./100x-engineer-skill-<version>.tgz --access public`。对于预发布版本（带连字符的），像工作流那样加上 `--tag next`；npm 拒绝没有标签的预发布版本。那一个版本没有来源证明。
3. 在 npmjs.com 上打开该包的设置并添加受信任发布者：GitHub Actions，所有者 `lza6`，仓库 `100x-engineer-skill`，工作流 `release.yml`。然后把发布访问权限设置为要求双因素认证并禁止令牌。这会阻止用令牌发布；维护者仍可经双因素认证手工发布，但这样的版本会跳过校验和检查且没有来源证明，所以不要这样做。
4. 将仓库变量 `NPM_PUBLISH` 设为 `true`（`gh variable set NPM_PUBLISH --body true`）。从下一个标签起，工作流会自行发布到 npm。

工作流只在负责发布的任务中请求写权限。它使用的每个 action 都固定到一个提交，Dependabot 每周最多开一个 pull request 来更新它们。
