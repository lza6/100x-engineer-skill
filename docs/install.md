# 完整安装

简明版见 [README](/100x-engineer-skill/)。如果要安装一个可以先核对校验和的文件，请前往[安装固定版本的发布包](#安装固定版本的发布包)。本页列出了所有选项以及安装器会触碰的每一个文件。更新已有的安装，见[更新](#更新)。

100x 由两部分组成。技能是智能体读取的文件夹。它们调用一个命令行工具 `100x`，来完成提示词做不到的事：时钟、截图、评审、检查以及报告。两部分都在本仓库中。你需要 Node 22 或更高版本。截图引擎（bloodwright-core 与 Playwright）会在项目里或 `~/.100x` 中查找。如果两处都没有，`100x browsers` 会把它们安装到 `~/.100x`。

有三种安装方式。第一种会给你全部内容，也是本仓库测试所依据的方式。

**使用 DeepSeek Harness？** 不要运行这个安装器。请改为把 100x 作为 [DSH bundle](/100x-engineer-skill/docs/dsh/) 安装：DSH 会加载全部 15 个技能的适配副本，并为其工具把自带的 `100x` 命令放到 PATH 上。

## 安装

### 从克隆安装

克隆或下载本仓库，`cd` 进入其中，然后运行安装器：

```bash
./scripts/install.sh --dry-run   # preview
./scripts/install.sh
```

安装器只创建符号链接、几个小文件以及容纳它们的文件夹，别的什么都不做。它绝不会沿着途中遇到的符号链接写入。唯一的例外是 `--also claude`：它还会在 `~/.claude/settings.json` 里加一条 SessionStart 钩子（见下）。

- `~/.100x/`，其中 `bin/` 里是 CLI 链接，还有 `repo`（本检出所处的位置）、`config.json`、`profile.md`、`session-start.mjs`（`--also claude` 写入的路由脚本），以及一份记录它创建了什么的文件（`install.json`）。
- `~/.local/bin/100x`，这样只要某个 shell 的 PATH 里有该目录，`100x` 就能用。
- 在 `~/.agents/skills` 中为每个技能创建一个链接：`100x` 及其模式 `100x-cook`、`100x-mockup`、`100x-wrapup`、`100x-overnight`、`100x-report`、`100x-setup`、`100x-continue`、`100x-judge`、`100x-grind`、`100x-solo`、`100x-status`、`100x-adhd`、`100x-audit`、`100x-check-skill`。有 23 个应用会读取该文件夹。其余 49 个各有自己的文件夹，`--also <id>` 会为其建立链接，比如 `--also claude` 或 `--also devin`。`--also all` 会为本机上拥有文件夹的每个应用建立链接，当你使用不止一个应用时，这是捷径。安装器会列出它找到的应用，并打印能触达它们的命令。每个应用、其文件夹及调用形式见 [harnesses.md](/100x-engineer-skill/docs/harnesses/)。其他任何应用则使用它读取的文件夹：`--also-dir <folder>`。对于只打开仓库、从不打开你主目录的智能体，`100x install --project` 会把技能复制到 `<dir>/.agents/skills`，而 `--project --project-apps claude` 还会把它们复制到该应用在那里读取的文件夹。副本落后于检出时，`100x install --update` 把它刷新回当初复制时的检出（你改过的副本保留，并列出不同的文件）；`100x doctor` 为每份副本打一行 `copy <项目>/<文件夹>/<技能>`，说明它是当前、落后、被改过，还是两样都是。
- 还有一个链接，给帮手技能 `unslop-text`。它指向 `vendor/` 中固定版本的那份副本，运行时会以 `100x text` 的形式使用它。你自行创建、指向自己副本的链接会保留，除非传入 `--force`。传入 `--unslop-text <dir>` 可链接一个检出，`--no-unslop` 则跳过它。较旧的安装如果链接了 `unslop-design`，在你下次运行安装器时会失去该链接，并恢复你之前自己做过的那个链接。
- 用 `--also claude`（或 `--also all` 找到了 `~/.claude`）链接 Claude Code 自己的技能文件夹时，安装器还会在 `~/.claude/settings.json` 的 `hooks.SessionStart` 下加一条钩子：每个新会话开始时运行 `node ~/.100x/session-start.mjs`，打印一段说明，让模型在给任务时先调用 `100x` 技能。你已有的设置与钩子原样保留，再跑一次不会重复添加；`100x install --uninstall` 只移除这一条，文件是这个安装创建且已空时连文件一起删。`settings.json` 是符号链接、不是 JSON 或形状不符时，安装器原样保留它，并在输出里打一行 `hook kept` 说明原因。技能文件夹没能链接成功（被文件挡住或链接冲突）时不加钩子。

可以随时再次运行。对已经正确的项，它会报告 `unchanged`。它从不替换真实的文件夹或文件，只有在传入 `--force` 时才会替换指向别处的链接。在本仓库中执行 `git pull` 即可更新安装，因为一切都是链接。

### 安装固定版本的发布包

每个发布包只有一个文件，`100x-engineer-skill-<version>.tgz`。本页列出了当前发布包的 SHA-256，你可以在 npm 运行其中任何东西之前先核对它。无需克隆。

- Version: `0.2.3`
- SHA-256: `567309bcb02166c62bab5b97bd7f0bfa9609b6a85ff14469e535b9638b90743c`

在 macOS 和 Linux 上：

```bash
curl -fsSLO https://github.com/lza6/100x-engineer-skill/releases/download/v0.2.3/100x-engineer-skill-0.2.3.tgz &&
echo "567309bcb02166c62bab5b97bd7f0bfa9609b6a85ff14469e535b9638b90743c  100x-engineer-skill-0.2.3.tgz" | shasum -a 256 -c - &&
npm install -g ./100x-engineer-skill-0.2.3.tgz &&
100x install
```

校验会打印 `100x-engineer-skill-0.2.3.tgz: OK`。每一行只有在前一行成功时才会运行，因此校验和不正确会中断整条链，什么都不会安装。如果校验失败，无论在哪一个系统上，都请删除该文件并重新下载。如果再次失败，就不要运行它，并提交一个 issue。

在 Windows 上，在 PowerShell 中：

```powershell
curl.exe -fsSLO https://github.com/lza6/100x-engineer-skill/releases/download/v0.2.3/100x-engineer-skill-0.2.3.tgz
if ((Get-FileHash .\100x-engineer-skill-0.2.3.tgz -Algorithm SHA256).Hash -eq '567309bcb02166c62bab5b97bd7f0bfa9609b6a85ff14469e535b9638b90743c') { npm install -g .\100x-engineer-skill-0.2.3.tgz; if ($LASTEXITCODE -eq 0) { 100x install } } else { Write-Error 'The checksum does not match. Nothing was installed.' }
```

安装那一行会把工具放到 PATH 上，技能则来自包内。`100x install` 从那里执行上面安装器所做的事。若要更新，用同样的方式安装更新的发布包，并使用本页为其列出的校验和，然后再次运行 `100x install`。`npm update -g` 不会查找发布包，因为该包来自一个文件。

发布工作流也可以在所有者开启后，将同一个文件连带溯源信息发布到 npm。在包上 npm 之前，上面的命令就是安装方式。上架之后，`npm view 100x-engineer-skill dist.integrity` 会显示 npm 持有的哈希，npmjs.com 上的包页面会把溯源信息链接到构建它所用的工作流运行和提交。若要自行检查签名，可以把它安装到一个空文件夹（`npm install 100x-engineer-skill`），并在那里运行 `npm audit signatures`；该命令不检查全局安装。

100x 之后下载的内容同样被固定版本。`100x browsers` 安装 Playwright 1.65.1 和 bloodwright-core 0.7.1（截图引擎）。该工具为 Playwright、playwright-core、bloodwright-core 及其依赖 tldts、tldts-core、yaml 各持有一个精确版本和 npm 完整性哈希（SHA-512），并按精确名称向 npm 请求。安装时关闭包脚本（`--ignore-scripts`），所以安装期间不会运行包中的任何东西，并在之后立即校验每个哈希。只有到那时，它才会运行浏览器下载。若出现不匹配，它会从 `node_modules`、前缀的 `package.json` 以及两个锁文件中删除该包，使后续安装无法把它带回来，然后停止。浏览器构建正是该 Playwright 版本所指名的那个。bloodwright-core 的 peer 声明要 Playwright ^1.66.1，安装用 `--legacy-peer-deps` 让钉住的 1.65.1 保持不变；`--omit=optional` 跳过它自带的 Blood Browser（100x 不用它截图）。

### 检查发布包的构建来源

校验和说明该文件就是本页列出的那个。它并不说明是谁构建的。由[发布工作流](https://github.com/lza6/100x-engineer-skill/blob/main/.github/workflows/release.yml)构建的发布包还带有一份签名的构建溯源证明，由 GitHub 的 `actions/attest-build-provenance` 为该文件和 `SHA256SUMS` 生成。它记录了是哪个仓库中的哪个工作流、从哪个提交构建了该文件。使用 GitHub CLI：

```bash
gh attestation verify 100x-engineer-skill-<version>.tgz \
  --repo lza6/100x-engineer-skill \
  --signer-workflow lza6/100x-engineer-skill/.github/workflows/release.yml
```

它会报告文件来自何处，在没有匹配的证明时以错误退出。被你改动过的文件，或者由其他仓库或工作流构建的文件，都不会匹配。提交记录就在证明中：加上 `--format json` 可以读取完整的已验证结果。

自 0.1.4 起，发布包还以文件形式附带该证明，即 `100x-engineer-skill-<version>.intoto.jsonl`。把它下载到 tarball 旁边，下面的命令便会根据它校验该文件，并且仍然要求它是由发布工作流生成的。

```bash
gh attestation verify 100x-engineer-skill-<version>.tgz \
  --repo lza6/100x-engineer-skill \
  --signer-workflow lza6/100x-engineer-skill/.github/workflows/release.yml \
  --bundle 100x-engineer-skill-<version>.intoto.jsonl
```

0.1.4 的文件是在该发布包发布之后补加上去的。它就是工作流在构建该发布包时生成的证明，通过 `gh attestation download` 取得。

它证明的是：这个文件由该工作流从那个提交构建而来。它不证明的是：那个提交处的代码是否安全或经过审查。这与其他任何发布包所作的溯源声明相同，而代码是公开的，你可以自己阅读。手动构建的发布包没有这类证明：0.1.3 及更早的所有发布包如此，本页钉住的 0.2.3 也如此（该仓库的 Actions 被禁用，发布工作流没能运行）。对它们运行该命令会失败，通常报 HTTP 404 错误。请使用上面的校验和。

该工作流使用 `npm pack` 构建，并拒绝发布 SHA-256 与本页所列不一致的文件。[SECURITY.md](https://github.com/lza6/100x-engineer-skill/blob/main/SECURITY.md) 说明了哪些内容会被检查、哪些不会。

### 从包的副本建立链接

安装器把技能和 `100x` 命令链接到它运行时所在的文件夹。从克隆安装，或在 `npm install -g` 之后，那个文件夹会一直存在。启动器的缓存则不会。`npx` 会为了单次运行把包解压到 npm 的缓存中（`<npm cache>/_npx/<hash>/node_modules/<package>`），而 `rm -rf ~/.npm` 或清理应用会清空它，于是指向其中的链接就会失去目标。当安装器发现自己是运行在那里时，它会把包复制到 `~/.100x/pkg`（如果你设置了 `X100_HOME`，则在其中），并从那里建立链接。技能、`100x` 命令和 `100x doctor` 都读取那份副本，即使 npm 的缓存被清掉，它们也能继续工作。

安装器会自行检测 `npx`。`pnpm dlx` 从 pnpm 自己的存储运行代码，其路径并不表明它是缓存（实测如此），因此它需要 `--copy`，`bunx` 和 `yarn dlx` 也一样。`--copy` 从克隆安装时也做同样的事，它把技能链接到包的副本，而不是链接到克隆。本页并不建议你通过启动器安装：上面那个发布包才是对照校验和检查过的。

该副本只包含 npm 会发布的内容（`package.json`、README、LICENSE 以及 `files` 中列出的文件夹），别无其他。它是整体替换的，因此 `pkg` 要么是旧包，要么是新包，绝不会是两者的一半。如果复制失败，原有的安装保持不变，并会说明原因。两个同时进行的安装会轮流执行。

若要更新，从较新的发布包运行 `100x install --copy`。副本会被就地替换，而指向 `~/.100x/pkg` 的链接不会改变。用同一个包再次运行，所有项都会报告 `unchanged`。你在 `~/.100x/pkg` 内编辑过的文件在下一次更新后会消失。把你自己的改动保存在 `~/.100x/config.json` 和 `~/.100x/profile.md` 中，更新会保留它们；或者从克隆安装，那样你可以自行编辑并 `git pull`。

若要移除，运行 `100x install --uninstall`。它会删除副本，如果 `~/.100x` 是该安装创建的，也会删掉该文件夹。不是由该安装创建的 `pkg` 会被保留。安装器加进 `~/.claude/settings.json` 的 SessionStart 钩子与 `~/.100x/session-start.mjs` 也会在 `--uninstall` 时移除，设置文件里的其它内容原样不动。

由较早的 `npx` 运行所做的安装会链接到 npm 的缓存本身。`100x doctor` 会指出这一点（`npx cache`，一个警告），而 `100x install --copy --force` 会把它迁移到副本。如果不带 `--force`，安装器会保留这些链接，就像对待任何指向别处的链接一样，并会显示 `Not finished`。`100x install --uninstall` 不会把指向缓存的链接还回来。

尚未实测的部分：Windows、`bunx` 和 `yarn dlx` 没有运行过，`npx` 只针对离线 tarball 运行过，而非针对注册表。

### 在 Windows 上

相同的方式在 PowerShell、cmd 和 Git Bash 中都能用。有三处不同。

- **POSIX shell。** 你为评审或原型设置的命令，例如 `review.command`，是为带 `$VARIABLES` 的 `sh` 编写的。100x 会用 Git for Windows 安装的 `sh.exe` 来运行它们。它会在 PATH 和常见的 Git 文件夹中查找，`X100_SH` 可指定另一个。Claude Code 同样需要 Git for Windows，所以你大概已经有了。
- **链接。** Windows 只允许管理员或处于开发者模式的机器创建符号链接。安装器会尝试创建，当 Windows 拒绝时，就为每个技能文件夹创建一个 junction，智能体应用以同样的方式读取它。`100x` 程序是两个小型启动器，用于在本检出上运行 `node`：`100x.cmd` 用于 cmd 和 PowerShell，`100x` 用于 Git Bash。安装器会说明它创建的是哪一种。`100x doctor` 会把这三者都算作已安装，`--uninstall` 会移除它们。`X100_NO_SYMLINK=1` 即使在符号链接可用的情况下也会要求走 junction 和启动器路径。
- **文件夹。** 启动器会放到 `%USERPROFILE%\.local\bin`，在你到 Windows 设置中添加（搜索“环境变量”）之前，它不在 PATH 上。`npm install -g` 会自行把 `100x` 放到 PATH 上。Playwright 把浏览器保存在 `%LOCALAPPDATA%\ms-playwright`。

在本仓库中执行 `git pull` 即可更新安装，因为 junction 和启动器指向该检出。

### 使用 skills.sh

[skills.sh](https://skills.sh) 是一个技能目录，也是一个命令行工具 `skills`，它会把技能复制到你使用的应用中。无需提交任何东西：一旦有人用该工具安装某个仓库，它就会被列出。

```bash
npx skills add lza6/100x-engineer-skill --skill '*' -g   # all 15 skills, copied into your global skills folder (-g, or `100x install` does not see them)
npx skills add lza6/100x-engineer-skill --list         # what is in the repo, installing nothing
npx skills update -g                                                  # bring the copies up to date
```

`skills` 工具只安装技能，不装别的，因此 `100x` 工具仍需通过上面两种方式之一获得。之后运行 `100x install`：它能看到这些副本，报告 `present`，并且不去动它们。`100x doctor` 会说明每个副本所含文件是否与工具所运行的检出一致，因为为较新工具编写的技能可能会调用较旧工具没有的命令。

每个技能在各自的文件夹中都是完整的，所以单独安装一个也不会坏。它按名称引用其他技能，并通过 `100x ref <name>` 打印它们共享的指南；而 `100x validate` 会让任何指向自身文件夹之外文件的技能失败。`skills` 工具以匿名方式统计安装量。`DISABLE_TELEMETRY=1` 会关闭该统计。

### 通过插件市场安装

仓库给各平台的插件系统备好了清单：`.claude-plugin/`、`.codex-plugin/`、`.cursor-plugin/`、`.grok-plugin/` 和 `.agents/plugins/marketplace.json`。插件只分发技能，`100x` 工具仍需按上面任一方式安装一次。

**Claude Code**

```text
/plugin marketplace add lza6/100x-engineer-skill
/plugin install 100x-engineer --marketplace lza6/100x-engineer-skill
```

**OpenAI Codex**

```bash
codex plugin marketplace add https://github.com/lza6/100x-engineer-skill
codex plugin add 100x-engineer-skill@100x-engineer-skill
```

**Cursor**

```text
/add-plugin lza6/100x-engineer-skill
```

**Antigravity**

```bash
agy plugin install https://github.com/lza6/100x-engineer-skill
```

**Context7 skills CLI**

```bash
npx ctx7 skills install /lza6/100x-engineer-skill   # 交互式挑选；模式技能按名称互相引用，需全部选中
```

各平台的命令写法以它自己当版的文档为准。

### 更新

100x 一直在迭代。更新方式取决于当初的安装方式：怎么装的，就怎么更新。开始前先跑一次 `100x doctor` 记下现状，更新完再跑一次，确认 `cli link`、`skill …` 这些和链接有关的行都是 `ok`（`playwright`、`judge` 之类与更新无关的行可能是 `warn`，本来就可能如此）。

#### 先认出自己的安装方式

`~/.100x/repo` 里存着一行路径：安装时链接指向的那个文件夹。看它在哪里：

- 带 `.git` 的克隆 → 按[从克隆更新](#从克隆更新)。
- `~/.100x/pkg` → 包的副本，按[更新包副本](#更新包副本)。
- npm 的全局 `node_modules` 里（`npm ls -g 100x-engineer-skill` 能查到）→ 按[从固定版本的发布包更新](#从固定版本的发布包更新)。
- npm 的 `_npx` 缓存里 → 老式 npx 安装。`100x doctor` 会报一行 `npx cache`，按它说的运行 `100x install --copy --force` 迁到副本，之后按[更新包副本](#更新包副本)。

`100x doctor` 还会说出剩下两种情形：`~/.agents/skills` 下的技能如果报 `is a copy`，说明它们是 skills.sh 复制过来的，按[更新 skills.sh 副本](#更新-skillssh-副本)；缺链接或链接有冲突时，它会在那一行直接给出要运行的命令。

#### 从克隆更新

```bash
cd <你的 100x 克隆目录>
git pull
100x doctor
```

技能和 `100x` 命令都是指向这份克隆的链接（Windows 上是 junction 和启动器），`git pull` 拉下来的新文件立即生效。当初是从 ZIP 解压安装的（目录里没有 `.git`）就把新版本的 ZIP 解压覆盖到同一目录；或者改成克隆：`git clone` 后运行 `./scripts/install.sh --force`。

#### 从固定版本的发布包更新

到[发布页](https://github.com/lza6/100x-engineer-skill/releases)看新版本的版本号，按[安装固定版本的发布包](#安装固定版本的发布包)里的命令下载、核对 SHA-256、`npm install -g`，然后：

```bash
100x install
100x doctor
```

`npm update -g` 找不到新版本：这个包来自文件，不来自注册表。

#### 更新 skills.sh 副本

```bash
npx skills update -g
100x doctor
```

`skills` 只更新它复制到 `~/.agents/skills` 的那 15 个技能文件夹，不更新 `100x` 命令本身。工具本身按「从克隆」或「从固定版本的发布包」更新，更新之后再跑一次 `100x install`，让它看到新版本。

#### 更新包副本

包副本要由**新发布包里那份 `100x`** 来跑 `install --copy`：PATH 上的 `100x` 多半还是旧副本的启动器，直接敲它什么也不会换（每一项都报 `unchanged`）；而 npm 全局刚装好的那份如果直接跑 `install`，会报 `Not finished.`（链接还指着 `~/.100x/pkg`）。

先按[安装固定版本的发布包](#安装固定版本的发布包)里的命令下载新发布包、核对 SHA-256 并 `npm install -g`（`&&` 链里末尾的 `100x install` 对副本安装会报 `Not finished.`，跳过它，只做到 `npm install -g` 为止），再用刚装好的全局命令跑 `install --copy`：

```bash
"$(npm prefix -g)/bin/100x" install --copy
```

Windows PowerShell 里：

```powershell
& "$(npm prefix -g)\100x.cmd" install --copy
```

`~/.100x/pkg` 会被就地替换：要么旧包，要么新包。你在 `~/.100x/pkg` 里改过的文件会消失；自己的设置放 `~/.100x/config.json` 和 `~/.100x/profile.md`，更新会保留它们。

检查请用副本自己的命令（`~/.local/bin/100x doctor`；Windows 是 `%USERPROFILE%\.local\bin\100x.cmd doctor`）：从 npm 全局那份 `100x` 跑 `doctor`，它拿自己所在的包去比链接，会把副本的链接报成 fail。

#### 让智能体替你更新

把下面这段粘贴给你的智能体：

```text
更新 100x 到最新版本。按 https://github.com/lza6/100x-engineer-skill/blob/main/docs/install.md 里「更新」一节做：
先判断这台机器上的 100x 是怎么装的（克隆、固定版本的发布包、skills.sh 副本，还是 ~/.100x/pkg 副本），
再运行对应那一组的命令。下载到的发布包在安装前必须先核对 SHA-256，对不上就停下来告诉我。
最后运行 100x doctor，把结果原样告诉我。
```

英文版，给用英文的智能体：

```text
Update 100x to the latest release. Follow the "Updating" section of
https://github.com/lza6/100x-engineer-skill/blob/main/docs/install.md : work out how 100x is installed
on this machine (a clone, a pinned release, copies from skills.sh, or the package copy in ~/.100x/pkg),
run that case's commands, check the SHA-256 of any downloaded tarball before installing it and stop if it
does not match, then run `100x doctor` and show me the result.
```
