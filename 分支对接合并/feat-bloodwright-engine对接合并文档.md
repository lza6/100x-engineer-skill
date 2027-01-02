# feat/bloodwright-engine 对接合并文档

> 分支：`feat/bloodwright-engine`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-bloodwright-engine`
> 基线：`main` @ `5516b50`（分支切出点）→ 已并入 main `d4ff32d`（merge `10b3bbb`）与 `b935e19`（merge `bc526b0`）→ 末次 merge-tree 实测见 §7
> 分支提交：`1771c38`（feat，实现）→ `10b3bbb`（merge main）→ `5d3bd9a`（headless shell）→ `934f639`（ledger）→ `bc526b0`（merge main）→ `2d17e57`（对接文档 + 重同步）→ 收尾提交（见附录）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `7e60fa6`，父 `5d4a003` + `a320d72`）；合并后修复 `b5e1853`（stamp）+ `4b9dc63`（defs summary）+ verify 重跑 `8b1d0db`；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 一两句话

**这份文档解决什么问题：** `feat/bloodwright-engine` 分支的交接 + 合并说明书。分支把 100x 的**浏览器启动层**从"只用 Playwright 启动"换成"**bloodwright-core 优先、Playwright 保底**"：`100x shots` 与站点 `verify-e2e` 改经 `bloodwright-core/compat` 的启动器（低内存 flags、自动发现 钉住的 Playwright Chromium / 系统 Chrome / Edge、剥离浏览器子进程的敏感环境变量），`100x browsers` 把 bloodwright-core 0.7.1 连同依赖一并钉版本 + SHA-512 完整性装进 `~/.100x`；没装 bloodwright-core 的机器行为不变（全回退原 Playwright 启动）。出处：Phase A 对标（`Bloodwright参考的结果计划指南.md`）的 RT-2 在 B0 被用户拍板升级为真实施。

**照它做完（合并 + 复跑门禁）能得到什么：** 装了 `~/.100x` 引擎树的机器上，`100x shots` 由 bloodwright 的启动器拉起 Chromium——更省内存的启动 flags（关 bfcache / 后台网络等）、浏览器进程环境剥离、同一二进制下可按需换系统 Chrome/Edge；站点 40 项 e2e 已在 bloodwright 引擎上跑通（40/40，`engine: bloodwright 0.7.1`）；`100x browsers --check` / doctor 多报告一项 `bloodwright`。对既有行为零破坏：不装 bloodwright-core → 引擎=Playwright，既有测试套件原样全过。

### 前后对比

| 维度 | 合并前（main） | 合并后（本分支） |
|---|---|---|
| `100x shots` 浏览器启动 | 只能 `playwright.chromium.launch`（Playwright 自带 Chromium + 默认 flags） | `lib/engine.mjs`：bloodwright-core/compat 启动器优先——尝试链：**chrome-headless-shell（钉住构建，headless 时）** → 完整 Chromium exe → channel `chrome` → channel `msedge` → PATH；**仅"浏览器不存在"类错误才换下一个**，崩溃/超时原样抛出；没装 bloodwright-core 回退原 Playwright 启动 |
| 浏览器来源 | 只有 Playwright 的 chromium 构建（没装就得下载 ~150MB） | 同一 Chromium 也可由 bloodwright 启动；亦可系统 Chrome / Edge / `BLOODWRIGHT_BROWSER_PATH`（后两者需不传 chromium exe 时生效） |
| 启动 flags / 环境 | Playwright 默认 | bloodwright `lowMemory` 默认开（`--disable-back-forward-cache` 等）+ 浏览器子进程剥离 `*_KEY/TOKEN/SECRET/PASSWORD/…` 环境变量 |
| `100x browsers` | 装 Playwright 1.65.1 + playwright-core + Chromium 构建 | 再加 bloodwright-core 0.7.1 + tldts + tldts-core + yaml（全部钉版本 + SHA-512，tarball 亲算）；`--legacy-peer-deps` 保持 playwright 1.65.1 的 pin；`--omit=optional` 跳过 Blood Browser；`--check` 逐项报缺（`Missing: …`） |
| `100x doctor` | `playwright`、`chromium` 两项 | + `bloodwright` 项（缺=warn + 安装提示）；`--deep` 的 browser launch 改走引擎并标注 `(bloodwright engine)` / `(playwright engine)` |
| site `verify-e2e` | `loadPlaywright()` 直接用 Playwright 启动 | `loadEngine()` 同一条引擎链（与 CLI 共用 `lib/engine.mjs`）；首行打印 `engine: bloodwright 0.7.1`；40/40 通过 |
| 技能 / 文档 | compatibility 句与文档写 "Browser checks use Playwright…" | 14 个 SKILL.md 的 compatibility 行（经 `lib/skill-meta.mjs` 重戳）、`skills/100x/references/trust.md`、`docs/cli/install/troubleshooting/judge-commands` 中英 4 对、README（spec 同步）、CHANGELOG 更新 |
| 100x 自身依赖形态 | 零 runtime 依赖 | 不变（bloodwright-core 是用户机器 `~/.100x` 里的可选安装；仓库 `package.json` 仍零依赖） |
| verify 台账 | 110 holds + 5 waived | 13 条 lifecycle 行因 `lib/doctor.mjs` 被覆盖而 stale → WSL 重跑全部 pass + sync；`mcp-envelope-per-call` 因 `lib/mcp.mjs` 一句描述 sync；`verify status` exit 0（stale 0） |
| 测试 | 95 个 `*.test.mjs` | +`test/engine.test.mjs`（8 例）；`test/browsers.test.mjs` 改写（7 例）；`test/pins.test.mjs` 1 例改写 |

### 优点

- **装上即生效、不装零变化**：`resolveEngine()` 优先 bloodwright；没有 bloodwright-core（或它的 playwright peer 缺失、compat 起不来）就完全回到原 Playwright 路径——`test:fast` 1160 pass / 0 fail 证明零回归。
- **省内存的启动器**：bloodwright `lowMemory` 默认开（关 bfcache、后台网络、组件更新等）并剥离浏览器进程的敏感环境变量（`launcher.js` 的 `browserEnvironment`）。
- **系统浏览器可用**：`BLOODWRIGHT_BROWSER_PATH` 直指任意 CDP 浏览器；缺 Chromium 时可用系统 Chrome / Edge（channel 路径按 Playwright 同款标准安装位找）。
- **尝试链只对"找不到浏览器"回退**：单测 `test/engine.test.mjs` 钉住——发现类错误逐级换下一个；崩溃/超时一律原样抛，不偷偷二次启动。
- **一套引擎逻辑三处复用**：`lib/engine.mjs` 被 `100x shots`（`lib/matrix.mjs`）、`doctor --deep`、站点 `verify-e2e` 共用，防漂移。
- **安装面延续 100x 的 pin 纪律**：bloodwright-core 及依赖全部进入 `lib/pins.mjs`（版本 + SHA-512，四个 tarball 亲手复算），`verifyPinned` 整棵可达树校验，哈希不符连同已装的一起删。
- **零行为歧义**：`--legacy-peer-deps` + `--omit=optional` 两个 flag 在上线文档（install.md）写明原因；doctor / --check / 报错文案都点名 bloodwright-core。

### 缺点

- **仍依赖 playwright 包**：compat 需要 playwright 作为 API 层（optional peer 声明 ^1.66.1）。100x 钉 1.65.1 **在 peer 声明范围之外**——实测可用（launch/context@2x/evaluate/fullPage 截图 + 40 项 e2e 全过；`test/engine.test.mjs` 与 e2e 都是证据），若上游 API 变异需升 pin（升 1.66.1 需重钉 integrity + 可能下 chromium-1260，见指南 §6.2）。
- **没有砍掉 Playwright 的 Chromium 下载**：`100x browsers` 仍装 Playwright 的 chromium 构建（40 项 e2e 的实测就是它）。要用系统 Chrome，得在不传 chromium exe 的场景/显式 `BLOODWRIGHT_BROWSER_PATH`。
- **本地对比数据有限**：n=3、单机（Windows 10 + Node 24.22.3 + 同一 chrome-headless-shell-1255 二进制）、单一 fixture（`test/fixtures/clean.html` 6 视口）；bloodwright 官方基准是 Linux + Chrome for Testing 的合成 workload，均**不可外推**。
- **Windows 上的台账重跑要在 WSL**：13 条 lifecycle 检查假设 POSIX 路径（在案限制），本分支在 WSL 里重跑 pass 并 sync；Windows 直接 `verify run` 240s 超时。
- **npmmirror 尚未同步 bloodwright-core 0.7.1**（查时 latest=0.6.1、版本表最高 0.7.0）：镜像源用户的 `100x browsers` 会装不到，需官方源（`npm_config_registry=https://registry.npmjs.org`）或等同步；其他镜像同步状态 UNVERIFIED。
- **Blood Browser 被跳过**（`--omit=optional`）：它是另一个浏览器引擎（Blood 语言），100x 传 `engine:'chromium'` 不使用它；想用 Blood Browser 不在本分支能力内。

---

## 0.5 下一步怎么做，以及从 P0 到全部完成的完整计划

**当前状态**（2027-01-01）：分支工作全部完成，本地验收全绿（§5），停在合并门。**无 P0/P1 未闭环**；B0 已由用户 4 项 AskUserQuestion 拍板（shots+e2e 全接入 / bloodwright 优先 PW 保底 / 扩 `100x browsers` / 保持 1.65.1 + `--legacy-peer-deps`）。从这扇门到「全部完成」是一条直线：

| # | 步骤 | 谁 | 命令 / 动作 | 完成标志 |
|---|---|---|---|---|
| 1 | （可选）看分支差异 | 用户 / 执行者 | `git -C "…/.worktrees/feat-bloodwright-engine" diff --shortstat main...HEAD` | 数字对得上 §3 |
| 2 | 用户回「合并」 | 用户 | 一句话 | 指令到达 |
| 3 | 合并预演 + merge | 执行者 | `git merge-tree --write-tree --name-only feat/bloodwright-engine main`（§7 实测）→ `git merge --no-ff feat/bloodwright-engine` → 按 §7 解冲突 → commit | merge commit 生成 |
| 4 | 合并后门禁（全部 exit 0） | 执行者 | `node bin/100x.mjs validate`；`node bin/100x.mjs validate --prose`；`npm run lint`；`npm run test:fast`（本机 `--test-concurrency=2`）；`node bin/100x.mjs verify status` | 全绿（§6 有完整命令） |
| 5 | 推送 | 执行者（用户指令后） | `git push origin main` | push 成功（Actions 被禁 → gh-pages 按现状手工，见 §9） |
| 6 | 清理 | 执行者 | `git worktree remove .worktrees/feat-bloodwright-engine`；`git branch -d feat/bloodwright-engine` | worktree / 分支移除 |
| 7 | 收尾记录 | 执行者 | 指南 `Bloodwright参考的结果计划指南.md` 标「已合并」+ merge commit；ICM 沉淀 | 状态文件更新 |
| 8 | **全部完成** | - | - | 步骤 4–7 完成；无未关闭 BLOCKER/MAJOR |

> **2027-01-02 执行**：步骤 1–7 全部完成——merge `7e60fa6`、合并后修复 `b5e1853`/`4b9dc63`/`8b1d0db`、gh-pages `4bf063f` 后 verify-online 59/59、worktree 与分支已清理。落点见 §6 合并记录。

规则：P0/P1 无未闭环项 → 无「先 P0 再 P1」的排序问题；本分支不含无关重构；版本 bump、发版、部署未获批准不做；若 main 再前进，合并前重跑 §7 的 merge-tree 预演并按结果处理。

---
## 1. 元信息

- 仓库：`100x-engineer-skill`（https://github.com/lza6/100x-engineer-skill）
- 分支：`feat/bloodwright-engine`，worktree `.worktrees/feat-bloodwright-engine`
- 基线（merge-base）：`main` @ `b935e19`（分支从 `5516b50` 切出；先后 merge 入 main `d4ff32d`（`10b3bbb`）与 `b935e19`（`bc526b0`，含 feat/write-denied-hint））
- 分支提交：`1771c38`（feat：引擎 + 安装 + doctor + 文档 + 测试）→ `10b3bbb` → `5d3bd9a` → `934f639` → `bc526b0` → `2d17e57` → 收尾提交（见附录：提交记录）
- 撰写日期：2027-01-01
- 状态：**已合并**（2027-01-02，merge commit `7e60fa6`；见 §6 合并记录）
- 关联：Phase A 指南 `Bloodwright参考的结果计划指南.md`（§6.4 / 文末「Phase B 记录」）；参考仓库 `raihankhan-rk/bloodwright` @ `1d662560`（v0.7.1，Apache-2.0）

## 2. 背景与验收范围

### 用户拍板原文要点（2027-01-01）

- 「我感觉肯定要用比较优秀的浏览器，这样会更好，改的更快、占用更低、执行效率更快等等的……我们来迭代肯定要知道肯定人家肯定有优秀的地方值得我们参考使用等等的」
- 「需要我拍板的问题请你先调用工具来提问我，提供给我选项，并且说明优缺点」
- 「这份报告没有给出清晰的『下一步怎么做』和『从 P0 到全部完成』的完整计划，请你完整补齐清楚」
- 「帮我们开出新分支……之后在该目录下出文档……文档名称命名就按照这个分支名称来命名+对接合并文档。这个文档越详细越好」
- 「请你在这个新分支当中解决你上文的所有问题……等我指令我会叫你合并进主分支的哈」

### AskUserQuestion 四项拍板（全选推荐项）

| 问题 | 选择 |
|---|---|
| 采纳范围 | **shots + e2e 全接入** |
| 引擎优先级 | **bloodwright 优先，Playwright 保底** |
| 安装方式 | **扩 `100x browsers`**（钉版本 + integrity 装 bloodwright-core 到 ~/.100x） |
| Playwright 版本 | **保持 1.65.1 + `--legacy-peer-deps`**（不让 npm 自动升 1.66.1） |

### 批次边界

**做**：`lib/bloodwright.mjs`（新）+ `lib/engine.mjs`（新）引擎层；`lib/matrix.mjs` 接入；`lib/playwright.mjs` 抽出 `playwrightAt()` + INSTALL_HINT 更新；`lib/commands/browsers.mjs` 安装面重写 + `lib/pins.mjs` +4 pin；`lib/doctor.mjs`/`lib/commands/doctor.mjs`/`lib/mcp.mjs` 描述；`site/scripts/playwright.mjs` +`loadEngine()`、`site/scripts/verify-e2e.mjs` 切引擎；`lib/skill-meta.mjs` compatibility 句重戳 14 个 SKILL.md；中英文档 4 对 + README（spec 同步）+ trust.md + CHANGELOG；`test/engine.test.mjs`（新）+ `test/browsers.test.mjs` / `test/pins.test.mjs` 改写。

**明确不含**：移除 Playwright API 层（compat 仍需 playwright 包）；Blood Browser 集成（`--omit=optional` 跳过）；版本 bump、发版、部署；`100x shots` 的输出 schema 变更（matrix.json/matrix.md 字段不动）；`site/scripts/lighthouse.mjs` 与 `verify-ui-deep.mjs` 切引擎（仍走 `loadPlaywright()`）；`100x shots` 的 --sound/--steps 等行为不变。

### 验收标准清单（§5 逐项对照）

1. 单测：`test/engine.test.mjs`（8 例）、`test/browsers.test.mjs`（7 例）、`test/pins.test.mjs` 全过。
2. 真 `100x shots`（bloodwright 引擎）：`test/fixtures/clean.html` 6 视口、0 findings、工件齐全（matrix.json/.seal/.md、contact-sheet.html/png、6 张 png、texts.txt）。
3. 行为证明：假 `BLOODWRIGHT_BROWSER_PATH` 触发 bloodwright 启动器专有报错（`Configured browser executable is not executable or was not found`）——证明引擎链路真的走 bloodwright（Playwright 不认识这个环境变量）。
4. e2e：`cd site && node scripts/verify-e2e.mjs` → 40/40，首行 `engine: bloodwright 0.7.1`。
5. 门禁：`validate`、`validate --prose`、eslint、`stamp-skills --check`、`build-claude-plugin --check`、`vendor-companions --check`、`validate-spec` 全绿。
6. `test:fast` 全量 0 fail（本机 `--test-concurrency=2`）。
7. `node bin/100x.mjs verify status` exit 0（0 stale）。
8. 性能对比：同一 fixture、同一 chromium-1255 二进制（bloodwright 启动器 vs 原 Playwright 启动），n=3 中位数（§5.6，仅参考不可外推）。

## 3. 改动总览

合入前最终实测（merge-base = main @ `b935e19`；`git diff --shortstat main...HEAD`，截至 `b3a1cc7`，其后仅本文件文字收尾）：**61 files changed, 888 insertions(+), 115 deletions(-)**（4 added / 57 modified）。其中实现提交 `1771c38` 单独为 58 files +463/−100；其后为 headless-shell 修复（`5d3bd9a`）、台账/CHANGELOG（`934f639`）、两次 merge main（`10b3bbb`、`bc526b0`）、对接文档 + 合并后重同步（`2d17e57`）、占位名修复（`b3a1cc7`，第 57 个 modified = main 带入的 feat-write-denied-hint 合并文档 4 处占位名 `x` → `<name>`）。4 个新增文件：`lib/bloodwright.mjs`、`lib/engine.mjs`、`test/engine.test.mjs`、本文件。

| 领域 | 文件 | 变化 |
|---|---|---|
| 引擎层（新） | `lib/bloodwright.mjs`（新增）、`lib/engine.mjs`（新增） | `resolveBloodwright()`/`bloodwrightAt()`（resolver，含 compat 能否加载的判定）+ `resolveEngine()`（bloodwright 优先 → Playwright 保底；启动尝试链 + 发现类错误才回退） |
| 引擎接入 | `lib/matrix.mjs`、`lib/playwright.mjs` | `runMatrix` 改走 `resolveEngine()`（launch 选项不变）；`playwright.mjs` 抽出 `playwrightAt(base)` 供安装面与引擎层复用，INSTALL_HINT 文案更新 |
| 安装面 | `lib/pins.mjs`、`lib/commands/browsers.mjs` | +4 pin（bloodwright-core 0.7.1 / tldts 7.6.10 / tldts-core 7.6.10 / yaml 2.9.1，tarball 亲算 SHA-512）+ `INSTALLS.bloodwright`；browsers 重写：--check 按 ~/.100x 三件套判缺并点名（`Missing: …`）、安装加 `--legacy-peer-deps --omit=optional`、逐项 verifyPinned |
| 体检 | `lib/doctor.mjs`、`lib/commands/doctor.mjs`、`lib/mcp.mjs` | +`bloodwright` 项（ok/warn）；`--deep` 的 browser launch 改走引擎并标 `(bloodwright engine)`/`(playwright engine)`；doctor 用法与 mcp 工具描述文案 |
| site | `site/scripts/playwright.mjs`、`site/scripts/verify-e2e.mjs` | +`loadEngine()`（与 CLI 共用 `lib/engine.mjs`）；verify-e2e 切 `loadEngine()` 并打印 `engine: <kind> <version>`；lighthouse / verify-ui-deep 不动 |
| 技能戳 | `lib/skill-meta.mjs` + `skills/*/SKILL.md`（14）+ `plugins/100x/skills/**`（15） | compatibility 句 → `…Browser checks use bloodwright-core; \`100x browsers\` installs it.`（≤500 字符 spec 上限内）；`skills/100x/references/trust.md` 的 browsers 行 |
| 文档 | `docs/cli{,.en}.md`、`docs/install{,.en}.md`、`docs/troubleshooting{,.en}.md`、`docs/judge-commands{,.en}.md`、`docs/readme/readme.spec.json`、`README.md`、`docs/i18n/README.en.md` | browsers 行、引擎查找与 pin 表段、故障排查行、容器评审行、README 截图句（spec 与 README 逐字同步）、en 归档手工同步 |
| 测试 | `test/engine.test.mjs`（新增，7 例）、`test/browsers.test.mjs`（改写，7 例）、`test/pins.test.mjs`（1 例改写） | 引擎解析/优先级/尝试链/回退；browsers 的 hermetic 假全局树（--check 三态）+ 双 npm 调用参数断言；pin 表闭包断言 |
| 台账 | `verify/ledger.tsv`、`verify/history.tsv` | 13 条 lifecycle 行（覆盖 `lib/doctor.mjs`）WSL 重跑 pass + sync；`mcp-envelope-per-call`（覆盖 `lib/mcp.mjs`）run + sync |
| 变更日志 | `CHANGELOG.md` | `[Unreleased] 新增` 第一条 |
| 对接文档 | 本文件 | — |

## 4. 行为变更面

### 用户可见变化

| 面 | 之前 | 之后 |
|---|---|---|
| `100x shots` | Playwright 的 `chromium.launch`（默认 flags） | 引擎链：bloodwright-core/compat 启动器（lowMemory 默认开 + 浏览器进程 env 剥离；尝试链 = Playwright 钉住的 Chromium exe → channel chrome → channel msedge → PATH）。输出/退出码/schema 不变 |
| 无引擎时的报错 | `Playwright is not installed anywhere 100x can see. …` | `No browser engine is installed anywhere 100x can see. …`（+ 新 INSTALL_HINT，点名 Playwright 1.65.1 与 bloodwright-core 0.7.1） |
| `100x browsers` | 缺 Playwright/Chromium 时安装；「available」= resolvePlaywright + 有 chromium 构建 | 「available」= **~/.100x 三件齐**（Playwright pin、bloodwright-core、Chromium 构建）；`--check` 输出 `not available. Missing: bloodwright-core`（逐项点名）；安装多一步 bloodwright-core（`--legacy-peer-deps --omit=optional`）；成功行 `installed Playwright, bloodwright-core and Chromium into …`；already 行 `already available. Playwright 1.65.1 and bloodwright-core 0.7.1 via <dir>, Chromium …` |
| `100x doctor` | `playwright` / `chromium` 项 | + `bloodwright` 项（`0.7.1 via <base>` 或 warn `not found` + INSTALL_HINT）；`--deep` 的 `browser launch` 走引擎，文案 `headless chromium rendered a page (bloodwright engine)` / `(playwright engine)` |
| `100x mcp` 的 doctor 工具描述 | `…skill links, Playwright and Chromium…` | `…skill links, Playwright, bloodwright-core and Chromium…` |
| 技能 compatibility 行 | `…Browser checks use Playwright, which \`100x browsers\` installs.` | `…Browser checks use bloodwright-core; \`100x browsers\` installs it.` |
| 文档 | — | cli/install/troubleshooting/judge-commands 中英 + README（`截图用 bloodwright-core（页面 API 是 Playwright）。`）+ en 归档 + CHANGELOG |

### 配置 / 接口

- **新环境变量**：`X100_BLOODWRIGHT_FROM`——指定解析 bloodwright-core 的基准目录（内部/测试 seam，与 `X100_PLAYWRIGHT_FROM` 同惯例，未写入公开文档）；`BLOODWRIGHT_BROWSER_PATH` 是 bloodwright 自己的覆盖变量：**设了就只试它一次**（launcher 内部读取，错即报 `Configured browser executable is not executable or was not found`）。
- 无新 CLI 命令（仍 30 个）、无新 flag、无新配置键、无数据格式变化（matrix.json / verify ledger schema / MCP 信封不变）。
- `~/.100x` 树新增 4 个包：bloodwright-core@0.7.1、tldts@7.6.10、tldts-core@7.6.10、yaml@2.9.1（全部有 pin，verifyPinned 校验）；仓库 `package.json` 零依赖不变。

### 兼容性与迁移

- **不跑 `100x browsers` 的机器**：无 bloodwright-core → `resolveEngine` 回退 Playwright 启动，行为与合并前一致（test:fast 全量与既有 e2e 原样通过）。
- **老用户**：升级后若 `~/.100x` 只有 Playwright+Chromium，`100x browsers --check` 输出 `not available. Missing: bloodwright-core`；跑一次 `100x browsers` 即补齐（doctor 的 bloodwright warn 指向同一动作）。
- **回退**（不改代码）：删 `~/.100x/node_modules/bloodwright-core` 后引擎即回 Playwright（`bloodwrightAt()` compat 加载失败返回 null）。
- **不要手工单独 `npm i bloodwright-core`**：其 optional peer 声明 playwright ^1.66.1，直接装会让 npm 把钉住的 1.65.1 升到 1.66.1（临时目录实测）；只走 `100x browsers` 的 `--legacy-peer-deps` 安装。
- 合并级回滚见 §8。

## 5. 验收证据（实际运行过的命令与结果）

### 5.1 单测

| 命令 | 结果 |
|---|---|
| `node --test test/engine.test.mjs` | **8 pass / 0 fail**：bloodwright 优先且向 launcher 传 `engine:'chromium'` + 钉住的 Playwright 构建；尝试链只对"浏览器不存在"类错误换下一个（chrome 缺 → msedge 接）；崩溃类错误只试 1 次就抛；设 `BLOODWRIGHT_BROWSER_PATH` 时只试 1 次且不注入其他尝试；**headless 首选 `chromium_headless_shell-1255`、headed 跳过 shell**；无 bloodwright → Playwright 引擎；compat 加载失败（无 playwright peer）→ Playwright 引擎；全无 → null |
| `node --test test/browsers.test.mjs test/pins.test.mjs` | browsers 7 pass；pins 12 pass，0 fail：`--check` 三态（缺/齐/点名 `Missing: bloodwright-core`）在 hermetic 假 ~/.100x 树上；两次 npm 调用的参数（bloodwright 次含 `--legacy-peer-deps` 与 `--omit=optional`）；坏 hash 拒绝且不下载 Chromium；失败输出截尾；pin 表闭包（根 + tldts/tldts-core/yaml 恰为 6 项） |
| `node --test --test-name-pattern="a clean page passes every viewport" test/matrix.test.mjs` | Playwright 保底引擎 1 pass（6.5s）；`X100_BLOODWRIGHT_FROM=~/.100x` bloodwright 引擎 1 pass（并发负载下 23.5s） |

### 5.2 真 `100x shots`（bloodwright 引擎，headless shell）

- 命令：`node bin/100x.mjs shots test/fixtures/clean.html --out test/.tmp/shots-shell --json`
- 结果：`exit 0`；`viewports 6`；`totals {"broken":0,"weak":0,"info":0}`；`durationMs 6876`；工件齐：`matrix.json` / `matrix.json.seal` / `matrix.md` / `contact-sheet.html` / `contact-sheet.png` / 6 张视口 png / `texts.txt`。
- （修复 headless shell 之前的同命令首跑：`durationMs 14534`——当时是完整 Chromium 二进制 + 机器并发负载，见 §5.6。）

### 5.3 行为级证明（引擎链路真的走 bloodwright）

`BLOODWRIGHT_BROWSER_PATH="C:/nope/chrome.exe" node bin/100x.mjs shots test/fixtures/clean.html --out test/.tmp/shots-bad --json`
→ `100x: Configured browser executable is not executable or was not found`（bloodwright 启动器的专有报错文案）。Playwright 根本不认识 `BLOODWRIGHT_BROWSER_PATH`——若走 Playwright 启动会照常成功；此失败 + 单测 'with BLOODWRIGHT_BROWSER_PATH set the launcher gets no other attempt' 共同钉住引擎链确实在 bloodwright。

### 5.4 安装面实测

- 装前：`node bin/100x.mjs browsers --check` → `not available. Missing: bloodwright-core`（exit 1）。
- 安装：`npm_config_registry=https://registry.npmjs.org node bin/100x.mjs browsers`（本机默认 npmmirror 未同步 0.7.1，临时用官方源）→ `Installing bloodwright-core 0.7.1 into C:\Users\<name>\.100x.` → `installed Playwright, bloodwright-core and Chromium into …`，exit 0；`verifyPinned` 通过（bloodwright-core + tldts + tldts-core + yaml 与既有 playwright/playwright-core 的整棵可达树；四个新 tarball 的 SHA-512 由本地下载亲算核对）。
- 装后：`browsers --check` → `already available. Playwright 1.65.1 and bloodwright-core 0.7.1 via C:\Users\<name>\.100x, Chromium chromium-1234, … chromium-1255 …`（exit 0）。
- `~/.100x` 落盘：`node_modules/` 出现 bloodwright-core、tldts、tldts-core、yaml；**无** `@context-dot-dev`（`--omit=optional` 生效）。
- `doctor --json`：`playwright ok 1.65.1 via …`、`bloodwright ok 0.7.1 via …`、`chromium ok chromium-…, chromium-1255, …`。
- 引擎解析：`resolveEngine()` → `bloodwright 0.7.1 C:\Users\<name>\.100x`。

### 5.5 e2e（40 项，bloodwright 引擎）

`cd site && npm ci && npm run build && node scripts/verify-static.mjs && node scripts/verify-e2e.mjs`

- build：`49 page(s) built`；verify-static：`ok: true`（anchorMissCount 0、failures []）。
- verify-e2e 首行：`engine: bloodwright 0.7.1`；结果：`{"total": 40, "passed": 40, "failed": []}`（headless shell 修复前后各跑过，均 40/40）。
- e2e 会改写已跟踪的 `evidence/screenshots/*.png`（11/21 张变：文档文案更新 + 引擎渲染差异的混合）——**未提交**，已 `git checkout -- evidence/screenshots` 还原；本文件记录结果数字代替截图入库。

### 5.6 性能对比（n=3 交错，中位；同一 chrome-headless-shell-1255 二进制）

条件：Windows 10；Node 24.22.3；`test/fixtures/clean.html`（6 视口 + contact sheet）；臂交错（playwright → bloodwright 轮流）抵消漂移；内存 = 每 250ms 采样"命令行走 playwright_chromiumdev_profile 的 chrome/chrome-headless-shell 进程"的 WorkingSetSize 之和峰值（**不是 PSS**，共享页重复计；机器上另有别人的 3 组 Chrome 进程，已按 profile 名过滤排除）。

| 引擎 | durationMs ×3 | 中位 | 峰值自有 chrome WS |
|---|---|---|---|
| playwright（保底） | 7364 / 7000 / 7005 | **7005** | 73.8 MB |
| bloodwright（headless shell 优先） | 6761 / 6644 / 7033 | **6761**（−3.5%） | 74.2 MB |
| bloodwright + 系统 Chrome（`BLOODWRIGHT_BROWSER_PATH`） | 9123 / 9107 | 9115 | 497 MB |

**修复前对照（尝试链只有完整 Chromium）**：bloodwright 中位 7.89s / 523.7MB vs playwright 6.77s / 0（采样口径未含 shell 进程名，内存 n/a）——观察到的 +17% 慢来自 **完整 Chromium vs chrome-headless-shell** 的二进制差，不是 launcher flags。修复 = headless 时首选 shell（`lib/engine.mjs` headlessShellOf）；修复后两者持平（−3.5% 在噪声内）。**没有观察到"更优秀"的大幅提速**——收益在 flags/环境剥离/浏览器发现，不在这组数字里。
（严格口径：n=3、单机、共享主机；不可外推；bloodwright 官方的 Linux+PSS 基准未复跑。）

### 5.7 门禁

| 命令 | 结果 |
|---|---|
| `node bin/100x.mjs validate` | `validate ok` |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `npx eslint .` | exit 0（无输出） |
| `node scripts/stamp-skills.mjs --check` | every skill already carries the stamp |
| `node scripts/build-claude-plugin.mjs --check` | plugins/100x is current |
| `node scripts/vendor-companions.mjs --check` | `ok   unslop-text 0.1.0 at 9755684` |
| `node scripts/validate-spec.mjs` | Valid skill ×14（14 skills valid） |
| `node scripts/release-check.mjs` | `release-check ok: 0.2.3 has a CHANGELOG entry.` |
| `node bin/100x.mjs verify status` | **exit 0**（0 stale；13 条 lifecycle 在 WSL 重跑 `pass · exit 0` 后 `verify sync`；mcp-envelope-per-call `run pass` + `sync`） |
| `npm run test:fast` 全量（1771c38+10b3bbb 树，engine shell 改动前） | **1213 tests / 1160 pass / 0 fail / 53 skipped**（53=浏览器用例；`--test-concurrency=2`，约 23 分钟） |
| `npm run test:fast` 全量（合并后树 `bc526b0`+`2d17e57`，即最终代码树） | **1225 tests / 1170 pass / 2 fail / 53 skipped**。2 个失败**不是本分支的改动**：main 在 `b935e19` 带入的 `分支对接合并/feat-write-denied-hint对接合并文档.md` 用了占位名 `x` 的用户路径（x 不在 no-personal-paths 白名单）→ `no-personal-paths` 红 + `test-select --run` 连坐红（main 自身此刻也是红的）。本分支已把它 2 行 4 处改成 `C:\Users\<name>\`（与既往文档惯例一致），重跑 `test/no-personal-paths.test.mjs` + `test/test-select.test.mjs` → **16/16 pass**；其余 1170 项全过 |

## 6. 合并步骤（等用户「合并」指令后执行）

```sh
# 0. 预检
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" status --short      # 并发会话的未提交改动/未跟踪指南不参与
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill/.worktrees/feat-bloodwright-engine" log --oneline -1

# 1. 冲突预演（main 可能又前进；§7 为 2027-01-01 末次实测：无冲突）
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge-tree --write-tree --name-only feat/bloodwright-engine main
#    期望 exit 0、无文件名；若列出 → 按 §7 逐文件指引

# 2. 合并（--no-ff 保留分支记录）
git -C "C:/Users/<name>/Desktop/100x/100x-engineer-skill" merge --no-ff feat/bloodwright-engine --no-edit

# 3. 合并后门禁（全部期望 exit 0）
node bin/100x.mjs validate
node bin/100x.mjs validate --prose
npm run lint
npm run test:fast          # 本机需 node --test --test-concurrency=2 或等价（已知 OOM 限制）
node bin/100x.mjs verify status   # 期望 exit 0（§7 有 stale 说明）

# 4. 推送（用户指令后）
git push origin main
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `5d4a003`，比 §7 预演点 `b935e19` 又前进多笔：brand/README 重写、compound-eval-isolation、startup-budget、pack-smoke、codex-security-gap-batch、hatchet-gap-batch、rules-sync、bloodbrowser-gap-batch）：`git merge-tree --write-tree --name-only feat/bloodwright-engine main` → 4 个冲突文件（`CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv`、`分支对接合并/feat-write-denied-hint对接合并文档.md`）。
- 冲突解决：
  - `CHANGELOG.md`（`### 新增` 节，1 块）：main 9 行在前 + 分支 1 行（`100x shots` 与 `verify-e2e` 换用 bloodwright 引擎）接后。
  - `分支对接合并/feat-write-denied-hint对接合并文档.md`（前后对比表两行）：main 已把占位 `x` 改为 `you`，分支 `b3a1cc7` 改为 `<name>` → 取 main 版（两侧都过守卫，main 是已发布的形态）。
  - `verify/ledger.tsv`（1 块）：取 main 全量 120 行（分支侧 76 行是公共前缀 + 其 resync 噪音）。
  - `verify/history.tsv`（1 块）：按时间戳归并（main 186 行 + 分支 54 行 = 240 行，零同刻冲突，各侧内部顺序保持）。
- `git merge --no-ff feat/bloodwright-engine` → merge commit **`7e60fa6`**（父 `5d4a003` + `a320d72`）。
- 合并后修复：
  - **`b5e1853`** `fix(skills)`：重跑 `stamp-skills` + `build-claude-plugin`——main 在 codex-security 合并新增的第 15 个技能 `100x-check-skill` 没经过分支的 restamp（compatibility 句 `Playwright, which \`100x browsers\` installs` → `bloodwright-core; \`100x browsers\` installs it`）；`test/mcp.test.mjs` 端到端（skill-stamp 规则）首跑抓到。
  - **`4b9dc63`** `fix(commands)`：`lib/commands/defs.mjs` 的 browsers summary 跟上模块新文案（`Install Playwright and Chromium…` → `Install Playwright, bloodwright-core and Chromium…`；defs 静态表在分支 base 之后才合入 main，自动合并没覆盖这行；`test/startup-modules.test.mjs` 抓到）。
  - **`8b1d0db`** `verify`：合并后 `verify status` 14 行 stale（`mcp-envelope-per-call`：`lib/mcp.mjs` 的 doctor 工具描述加入 bloodwright-core；13 条 install-lifecycle：covers 含 `lib/doctor.mjs`，doctor 加 bloodwright 探测 + resolveEngine 启动）→ mcp 行跑 `test/mcp.test.mjs` 19/19；WSL 满量重跑 **114/114 hold 行 pass，0 fail** → 14 行 `verify sync` → `verify status` exit 0（114 holds + 6 waived，0 stale）。
- 合并后门禁：定向 68 测（engine/browsers/pins/mcp/startup-modules/readme-spec/install-pin/help）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；site `npm ci --ignore-scripts` 重装后 `npm run build` + `verify-static` ok；全量 `npm run test:fast` **1284 tests / 1231 pass / 0 fail / 53 skipped**（199 s）。
- 推送：`git push origin main` → `5d4a003..4b9dc63`。
- 站点：gh-pages `21b0121`→**`4bf063f`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-bloodwright-engine` 已删；分支 `feat/bloodwright-engine` 已删（was `a320d72`）。
- 未发版（main 仍 0.2.3；CHANGELOG 条目留 `[Unreleased]`）。

## 7. 冲突预判（merge-tree 实测）

- **2027-01-01 末次实测**：main @ `b935e19`（已含 feat/write-denied-hint 合并 `d18146e`）——
  `git merge-tree --write-tree --name-only feat/bloodwright-engine main`（对本分支 HEAD `b3a1cc7`）→ tree `2069469fb2ad9f2139624a7df0d41c2648f52c4e`，**exit 0，无冲突文件名** → 可直接 `git merge --no-ff`。（早前对 `2d17e57` 的实测为 tree `0b041580…`，同样无冲突。）
- 本分支已两次自动并入 main：`10b3bbb`（main @ `d4ff32d`）与 `bc526b0`（main @ `b935e19`）。第一次 `verify/history.tsv` 有 append 冲突（两侧都追加历史行）→ 按时间序 union 解决；其余全部自动。
- **verify 台账说明（重要）**：
  - main 在 `b935e19` 自身 `verify status` 为 **exit 1**（12 条 lifecycle stale——feat/write-denied-hint 覆盖了 `lib/package-copy.mjs`、`lib/errors.mjs`，main 未在 WSL 重跑这些 POSIX 检查）。
  - 本分支（`bc526b0`，含 main `b935e19`）的 13 条 lifecycle 已在 WSL 全部重跑 `pass · exit 0` 并 `verify sync` → 本分支 `verify status` **exit 0**。合并若以 `b935e19` 为 main 端，合并后保持 exit 0。
  - 若合并时 main 又前进且动到 lifecycle covers 里的文件（`lib/package-copy.mjs`、`lib/install.mjs`、`lib/doctor.mjs`、`lib/links.mjs`、`lib/paths.mjs`、`lib/errors.mjs`、`lib/proc.mjs`、`lib/skill-hash.mjs`、`lib/companions.mjs`、`lib/install-record.mjs`、`lib/commands/install.mjs`、`bin/100x.mjs`、`verify/lifecycle.mjs`）→ 需在 WSL 再跑一轮（做法同 `test/.tmp/lifecycle-resync.sh`：循环 `node bin/100x.mjs verify run <id>` → `verify sync <id> --note "…"`，期望 13/13 pass）。
- **main 自带的红（本分支已修）**：main @ `b935e19` 的 `分支对接合并/feat-write-denied-hint对接合并文档.md` 有占位名 `x` 的用户路径（2 行 4 处，x 不在 no-personal-paths 白名单）→ `no-personal-paths` 测试红，并连坐 `test-select --run` 测试（它 spawn 该测试）——**main 自己此刻 test:fast 不绿**。本分支把它改成 `C:\Users\<name>\`（既往文档惯例），`node --test test/no-personal-paths.test.mjs test/test-select.test.mjs` → 16/16 pass。若 main 端也自行修同一处 → 改动同义（同两行），至多一条 trivia 冲突。
- 冲突高发文件与整合指引：
  - `CHANGELOG.md`：双方都在 `[Unreleased] 新增` 加条目 → **两条都保留**（各占一行）。
  - `verify/ledger.tsv` / `verify/history.tsv`：append-only → `history.tsv` 按时间序 union；`ledger.tsv` 同一行两侧都动时取"哈希与合并后代码一致"的那侧（或跑一轮 `verify run` + `sync` 让它自己对齐）。
  - `.agent/memory/*.md`、`workflow_status.md`：若 main 又动，两全（各自段保留）。
  - `skills/*/SKILL.md`：若 main 动了 compatibility 句/描述，重跑 `node scripts/stamp-skills.mjs`（+ `build-claude-plugin.mjs`）再提交。

## 8. 回滚

- **合并前**：无副作用，弃分支即可 —— `git worktree remove .worktrees/feat-bloodwright-engine && git branch -D feat/bloodwright-engine`；参考仓库临时目录 `%TEMP%\ref-repo-audit-bloodwright-20270101-163545` 可删。
- **合并后**：`git revert -m 1 <merge-commit>` 一笔回滚整支；或逐提交 revert（`1771c38`、`5d3bd9a`、`934f639`、`bc526b0` 视需要）。
- **用户机器回滚（`~/.100x`）**：删 `~/.100x/node_modules/bloodwright-core`（及其纯依赖 `tldts`、`tldts-core`、`yaml`）→ `resolveEngine` 立即回 Playwright 路径，无需改码；`~/.100x/package.json` 的 `bloodwright-core` 依赖行可留可删（npm 不据此自动装回，除非再次 `npm install --prefix ~/.100x`，届时会按该行装 0.7.1——无碍）。

## 9. 上线注意

- **版本号**：不 bump。0.2.3 仍是最新 release；本分支进 `[Unreleased]`（CHANGELOG 已有条目）。发版属维护者流程。
- **文档站**：docs 4 对 + README 文案变了 → 下次构建体现；本分支未提交 `site/dist` 与（e2e 改写过的）`evidence/screenshots`。线上站（gh-pages）要等推送后按现状手工更新（Actions 被禁，见指南 §9）。
- **推送**：按用户指令 `git push origin main`。Actions 被禁 → 无 CI run，本地复跑（§6 第 3 步）即证据；gh-pages 更新按既有手工流程。
- **老用户**：升级后 `100x browsers --check` 输出 `not available. Missing: bloodwright-core`（若已有 playwright+chromium）→ 跑 `100x browsers` 补齐；doctor 的 bloodwright warn 指同一动作。npmmirror 用户见 §10。
- **本机状态已变更**：`~/.100x` 已装 bloodwright-core 0.7.1 + tldts 7.6.10 + tldts-core 7.6.10 + yaml 2.9.1（本次実測的安装面验证）；`~/.100x/package.json` 记录 `"bloodwright-core": "0.7.1"`。

## 10. 已知限制

- **playwright 在 compat 的 peer 范围之外**（声明 ^1.66.1，钉 1.65.1）。实测通过（单测 + e2e 40 项 + bench）；若上游 API 变异需升 pin（重钉 integrity + 可能需 chromium-1260 —— decisions #9 的已知代价）。
- **npmmirror 未同步 bloodwright-core 0.7.1**（2027-01-01 查：dist-tags latest=0.6.1、versions 顶 0.7.0；官方 npmjs latest=0.7.1）。本机安装用 `npm_config_registry=https://registry.npmjs.org` 覆盖；其他镜像状态未验证。`100x browsers` 代码不硬编码 registry。
- **Windows 上 lifecycle verify 需 WSL**（在案限制，非本分支引入）：Windows `verify run survives-wipe` 240s 超时；WSL 全通过。本轮 WSL 共跑两轮（合 main 前/后各 13 条）全 pass + sync。
- **bench 有限**：n=3 交错、单机、共享主机（当时用户 Chrome + 两个会话的浏览器在途；内存按 profile 过滤只算自己的进程，口径为 WorkingSetSize 之和峰值、非 PSS）。第一次 bench 的内存数（4.5GB 级）是被别的 chrome 进程污染的废值，已弃用。
- **未跑**：lighthouse / verify-load / verify-ui-deep / verify-online（文档文字改动不触及其判定；`verify-static` 跑了 ok）。`npm test` 全量（含 53 个浏览器用例）未在本分支整跑——`test:fast` 1213/1160 与 matrix 浏览器用例双引擎 smoke（§5.1）为已跑证据。
- **Blood Browser 不接入**（`--omit=optional`；引擎固定传 `engine:'chromium'`）。`site/scripts/lighthouse.mjs`、`verify-ui-deep.mjs` 仍走 `loadPlaywright()`（有意不切）。
- **headless shell 推导**依赖 Playwright 1.65.1 的 chromium 与 chromium-headless-shell 同 revision（1255，browsers.json）；将来分家时 `existsSync` 检查使其自动落回完整 Chromium（单测覆盖了 shell 存在分支；不存在分支 = 原 default 逻辑）。
- **`X100_BLOODWRIGHT_FROM` 未入公开文档**（内部/测试 seam，与 `X100_PLAYWRIGHT_FROM` 同惯例）。

## 附录：提交记录

| # | commit | 内容 |
|---|---|---|
| 1 | `1771c38` | feat(browsers): bloodwright-core as the shots and e2e engine（实现 + 文档 + 测试；58 文件 +463/−100） |
| 2 | `10b3bbb` | Merge branch 'main' into feat/bloodwright-engine（main @ d4ff32d；verify/history.tsv 时间序 union 解冲突） |
| 3 | `5d3bd9a` | feat(engine): prefer chrome-headless-shell for headless launches（+ 新单测；修 bench 发现的 +17% 差） |
| 4 | `934f639` | docs(ledger): bloodwright engine changelog entry; lifecycle + mcp rows re-synced |
| 5 | `bc526b0` | Merge branch 'main' into feat/bloodwright-engine（main @ b935e19，feat/write-denied-hint；补 13 lifecycle WSL 重跑 + sync 在其后） |
| 6 | `2d17e57` | docs(handoff): 对接合并文档（本文件）+ 合并后 lifecycle 重同步（13 条 WSL 重跑 pass + sync） |
| 7 | `b3a1cc7` | fix(docs): feat-write-denied-hint 合并文档占位名 `x` → `<name>`（main 带入的红，4 处）+ 本文件 §5.7/§7 更新（fast 最终数字、main 红说明） |
| 8 | 本提交 | docs(handoff): §3/§7/附录 数字收口到 `b3a1cc7`（仅本文件） |
