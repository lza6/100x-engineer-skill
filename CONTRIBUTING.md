# 为 100x 做贡献

感谢你的帮助。问题报告、修复、新检查、更清晰的文档和翻译修正都欢迎。发送小修复前，你不需要先问。

## 报告问题

安全问题不是问题报告。不要为此开公开 issue。[SECURITY.md](SECURITY.md) 说明了如何私下报告。

[开一个 issue](https://github.com/DeadInternetStudios/100x-engineer-skill/issues/new/choose) 并包含：

- 你输入的这行内容，例如 `/100x Let me compare any stock with the S&P 500`
- 你的智能体和模型（Claude Code、Cursor、Codex、Pi、OpenCode、Grok 或 [docs/harnesses.md](docs/harnesses.md) 中的任何其他应用）
- `100x doctor` 的输出
- 你期望什么，以及实际发生了什么
- 对于出了问题的运行：项目中的最终消息和 `.100x/STATE.md`

先删掉任何私密内容，例如密钥、客户名称或你不想公开的路径。

## 建议修改

对于比修复更大的任何改动，比如新模式、新阶段或改变评审方式，先开一个 issue。说明它解决什么问题。这样在你在代码上花时间之前，我们先就想法达成一致。已经否决过的想法和理由记在 [OUT-OF-SCOPE.md](OUT-OF-SCOPE.md)，提建议前先读它。

## 做出修改

```bash
git clone https://github.com/DeadInternetStudios/100x-engineer-skill
cd 100x-engineer-skill
./scripts/install.sh               # links your clone, so your edits are live in your agent
100x browsers                      # once, for the screenshot and browser tests
```

在你工作期间：

```bash
npm run test:fast                  # after every change
npm run lint                       # after every change, once npm install has put the linter in node_modules
```

linter 仅用于开发：100x 在任何时候运行都不需要它，安装页面上的命令在没有 `node_modules` 的克隆上也能工作。

在你开 pull request 之前：

```bash
npm test                           # every test, including the browser ones
npm run lint                       # the JavaScript against eslint.config.mjs
node bin/100x.mjs validate --prose # skill structure, links, command names, prose
```

然后开一个 pull request。保持只改一件事，并说明你如何检查的。CI 在 Ubuntu 和 macOS 上用 Node 22 和 24 运行快速测试和验证器，并在 Ubuntu 上用 Node 22 运行 linter。影响使用者行为的改动写进 `CHANGELOG.md` 的 `[Unreleased]` 一节。

## 各部分的位置

| 文件夹 | 里面有什么 |
|---|---|
| `skills/` | 智能体读取的内容。每个模式一个文件夹，每个都有一个 `SKILL.md`。大多数影响运行行为的改动都在这里。 |
| `lib/`、`bin/100x.mjs` | `100x` 命令行工具：时钟、截图、评审、证明检查、报告。 |
| `test/` | 测试，用 `node --test` 运行。新行为需要测试。 |
| `docs/` | README 链接到的较长文档。 |
| `plugins/100x/` | Claude 插件，按 Anthropic 插件目录所列。是 `skills/` 的副本加一个清单，由 `npm run plugin` 写出。只有它的 `README.md` 和图标是手工编辑的。 |
| `vendor/` | `unslop-text` 的固定副本。不要在这里编辑它。 |

更多细节：[技能内部与验证仓库](docs/contributing.md)、[CLI 与文件布局](docs/cli.md)、[设计说明](docs/design.md)。

## 测试替你检查的内容

- README 的模式表和数字短语与技能一致。添加或重命名模式后，测试会告诉你还需要更新什么。
- README 中显示的最终消息就是代码打印的那一条。
- 每个技能的许可证和元数据来自 `package.json`。改动它们之后，运行 `npm run stamp`。
- `plugins/100x/` 与 `skills/`、`package.json`、`LICENSE` 和 `NOTICE.md` 一致，并遵守插件目录的限制。改动其中任何一个之后，运行 `npm run plugin`。
- README 中的报告图片取自当前报告页面。如果你改了报告，测试失败会告诉你如何重绘它。

- `skill-lint`、Scorecard 下限、CodeRabbit 门禁和 `ci-green` 任务各自都有带预埋失败的测试。每项检查证明什么，见[技能内部与验证仓库](docs/contributing.md#信任检查)。在分支保护中只要求 `ci-green`，不要要求其他任何东西。

两条没有测试检查的规则：

- **方角。** 在 100x 报告、画廊和图表中使用方角。README 的图稿遵循共享工作室主题。
- **平实措辞。** 短句，不炒作。写给一个用智能体写代码、懂一些东西的人。

## 友善行事

善良、专注于工作、假设对方善意。[行为准则](CODE_OF_CONDUCT.md) 说明了这意味着什么，以及如何私下报告问题。维护者可能会关闭不遵守它的 issue 或 pull request。

## 许可证

通过做贡献，你同意你的工作按 [MIT 许可证](LICENSE) 发布，与项目其余部分一样。

## 修改 README

编辑 [readme.spec.json](docs/readme/readme.spec.json)。`README.md`（中文正文）、三个本地回退徽章、Trendshift 奖图片 `docs/img/badges/trendshift.webp` 和 `docs/img/readme` 中的 SVG 都是生成的。两个按钮的三种尺寸和八个图块都来自 deadinternet.com。没有图片支持的读者会看到检入的发布、Node 和许可证徽章。在本仓库旁边使用该工作室 `github-readmes-system` 项目的单独本地检出。生成器不通过包注册表分发。英文归档 `docs/i18n/README.en.md` 不由构建器生成，按下面的「翻译 README」手工同步。

```sh
node ../github-readmes-system/scripts/studio-build.mjs .
node scripts/readme-tidy.mjs
node ../github-readmes-system/bin/github-readmes.mjs claims docs/readme/readme.spec.json
node --test test/readme*.test.mjs
```

检查小尺寸和宽幅图片，包括减少动效模式。显示行末尾不要加句号。证据、命令和直接引语逐字保留。赞助横幅与语言链接放在一起。赞助咨询请发至 [numbers@deadinternet.com](mailto:numbers@deadinternet.com)，该地址在 `test/sponsors.test.mjs` 中检查。

## 翻译 README

`README.md` 是中文正文，英文原版归档在 [docs/i18n/README.en.md](docs/i18n/README.en.md)。改文案时两份一起改：中文页用 `docs/img/readme/zh/` 和 `docs/img/banners/zh/` 的图，英文归档用 `docs/img/readme/` 和 `docs/img/banners/` 的图；两份的链接目标各按所在文件夹的相对路径写，锚点指向该文件里真实的标题。

    node scripts/trust-badges.mjs --check
    node --test test/readme*.test.mjs

检查两种横幅尺寸下的渲染文字。把改动的 README、英文归档和匹配的图稿一起提交。
