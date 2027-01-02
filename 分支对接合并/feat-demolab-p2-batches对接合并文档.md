# feat/demolab-p2-batches 对接合并文档

## 0. 一两句话总结

**本文档解决什么问题**：把 `feat/demolab-p2-batches` 分支的 6 个 commit 安全交给主分支——合并后：100x 的安装文档补齐 Codex / Cursor / Antigravity / Context7 四个插件市场的安装命令，仓库补上 AGY 插件市场清单 `.agents/plugins/marketplace.json`（带版本守卫），judge 的 UI 评审 rubric 多一条可枚举的「模板味」禁则（12 项），`100x shots` 的机械检查多一条「渲染后像素对比度」weak finding（截图解码后按 WCAG 线采样文字框的真实背景）。

**按这份文档改完之后能得到什么**：

1. 用户第一次能从 `docs/install.md`（中英双语）看到每个平台的插件安装入口——此前 `.codex-plugin/`、`.cursor-plugin/` 的 manifest 早已备好（2026-11-28 起），但安装文档 0 行对应命令，属断头路；
2. judge 评审网页交付物时逐条报出 eyebrow 眉题、装饰徽章、50-50 分割 hero、假 LIVE/SCROLL 提示、stat strip、em-dash、`transition: all`、3+ 字号档、首屏 <13px 字等 12 类模板味（每条是一个 minor finding），评审不再只有第 2 条里一句泛泛的 "the look"；
3. 下次发版时 `test/manifest-versions.test.mjs` 会拦住「package.json 版本变了但 AGY 清单版本/名称/来源路径漏改」这类漂移（此前 6 处 plugin manifest 有守卫，新增的 .agents 清单在守卫网之外）；
4. `100x shots` 每张截图多跑一个确定性对比度检查：进程内解码 PNG → 采样文字框真实背景像素 → 低于 WCAG 线（body 4.5:1 / large 3.0:1，最差十分位 0.85 容差）的文本框报 weak finding `contrast`——「CSS 颜色看着合规、压在照片上实际看不清」这类事故第一次有机械检查能抓到。只报告不阻断（weak 级，不影响 `--fail-on-broken` 退出码）。

**优缺点**：

- 优点：只增不改——既有 CLI 命令 / 配置键 / 数据格式、退出码不变；shots 新增的 `contrast` 只是 weak finding（不参与 `--fail-on-broken`；`--no-checks` 照旧可关全部检查）；6 个 commit 职责分明，整支可一次 revert；全部本地验证过（test:fast 1217 tests ×2、matrix.test 真浏览器 30/30、verify 0 stale、Critic 独立审查两轮后 Approve）。
- 代价与风险：4 条渠道命令原文来自 demolab README（本机无对应 CLI，未实机复核，文档内已加「各平台的命令写法以它自己当版的文档为准」兜底句）；AGY marketplace schema 无官方文档（结构照 demolab 同构，`source.path` 按仓库规则改指 `./plugins/100x`，发版前建议 `agy --help` 核对）；judge 会多报一类 minor finding（可预期噪音，按需在 triage 里忽略）；shots 每 state 多一次整屏 PNG 解码（几十到几百 ms）且多一类 weak finding（每 state 最多量 16 个文本框，误报主因是 busy 照片背景——只报 weak 不阻断）。

**前后对比**：

| 面 | 合并前（main @ 8095ef8） | 合并后 |
|---|---|---|
| docs/install 安装渠道 | 克隆 / 固定版本包 / 包副本 / skills.sh（4 条；Claude 插件市场只写在 plugins/100x/README） | 多了「通过插件市场安装」一节：Claude Code、Codex、Cursor、Antigravity、Context7 五平台命令（中英双语） |
| `.agents/plugins/marketplace.json` | 不存在（仓库无 `.agents/` 目录） | 存在：AGY 市场清单（`name`=100x-engineer、`version`=0.2.3、`source`=`./plugins/100x`、`policy` AVAILABLE/ON_INSTALL、`category` Developer Tools） |
| judge UI rubric（`lib/review.mjs` 的 `RUBRICS.product`） | 8 条 | 9 条（+ `9. Template tells.`，12 个 tells，每条 minor finding） |
| manifest 版本守卫（`test/manifest-versions.test.mjs`） | 6 处 plugin manifest + claude marketplace | + AGY marketplace（name / version / source.path 三个断言，该文件 2→3 个测试） |
| shots 的 weak 检查 | tap 目标 / 小字体 / overlap / viewport meta 等 | + `contrast`：截图解码后像素采样的文字对比度（weak，不阻断） |
| verify 台账 | 111 holds + 5 waived，0 stale | 照旧 0 stale + 新行 `contrast-on-pixels`（invariant, sampled，covers lib/pixel-contrast.mjs；ledger 已 run + mutate + sync） |
| 测试总数 | 1216 tests（1163 pass / 53 skip）+ matrix 30 | 1217（+AGY 守卫 1）+ test/pixel-contrast.test.mjs 18 例 + matrix 31 |

## 1. 元信息

- 仓库：100x-engineer-skill（主工作区 `Desktop/100x/100x-engineer-skill`）
- 分支：`feat/demolab-p2-batches`（worktree `.worktrees/feat-demolab-p2-batches`，从 main @ `8095ef8` 开出）
- 基线（merge-base）：main @ `8095ef892fdac14b63b2a2ebb8a2c98538da2921`（`docs(memory): record the feat/write-denied-hint merge in the ledgers`）。**合并时的 main 已前进**（2027-01-02 @ `defaab22`，并发合入 feat/compound-eval-isolation 与 feat/startup-budget 等 83 文件，与本分支零文件重叠；唯一冲突 verify/ledger.tsv 双追加，整合指引见 §7）。
- 分支 commit（按序）：
  1. `7494ac6` feat(install): name the plugin marketplace channels beside skills.sh（B-P2-1）
  2. `d741c85` feat(review): the UI rubric names the template tells（B-P2-2）
  3. `b2248b9` fix: critic round 1 on the demolab batches（Critic 修复轮：AGY manifest 指 plugins/100x 并改 name、ctx7 交互式全装、`small`→`minor` 及 rubric 措辞、清单补 `.grok-plugin/`、verify 5 行 run+sync）
  4. `8fc8aa7` docs(handoff): feat/demolab-p2-batches merge document（本对接文档首版）
  5. `8232c0a` docs(handoff): expand the merge document（扩写：§0 摘要 + 完整计划 §2.1 + 前后对比）
  6. `5ccd18c` feat(shots): a weak contrast finding read from the screenshot's pixels（B-P2-3：用户拍板 L2 代码批）
  7. 本次更新本文件的 commit（见 `git log`；只改本文件）
- 撰写日期：2027-01-01（B-P2-3 批与最终版更新：2027-01-02）
- 状态：**已合并**（2027-01-02，merge commit `42e8881`，父 `7cf901b` + `7277171`）；verify 重跑 `a060506`；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

## 2. 背景与验收范围

- 背景：Phase A 对标参考仓库 `google-gemini/demolab`（main @ `19edd06`，22 文件 / 12 commits / Apache-2.0，4 个创意研究技能 + 5 套平台 manifest）。完整分析见状态文件 `DemoLab参考的结果计划指南.md`（仓库根，513 行，九部分 + 附录）。Phase A 结论：无 P0/P1，3 个 P2 候选。
- 用户 B0 拍板（2027-01-01，AskUserQuestion）：
  1. 实施范围 = 三批全批（B-P2-1 + B-P2-2 + B-P2-3 先最小实验）；
  2. B-P2-1 一并新增 `.agents/plugins/marketplace.json`；
  3. B-P2-2 落在 judge 维度（`lib/review.mjs` 的 `RUBRICS.product`），不落 skills 文本；
  4. B-P2-3 先做最小实验，由实验数据决定是否立项 L2 代码批。
- 批次边界：
  - B-P2-1：`docs/install.md` + `docs/install.en.md` 新增「通过插件市场安装 / Install from a plugin marketplace」小节（Codex / Cursor / Antigravity / Context7 四条渠道命令，Claude Code 两条一并列出）；新增 `.agents/plugins/marketplace.json`；`test/manifest-versions.test.mjs` 加 name/version/source.path 守卫。
  - B-P2-2：`lib/review.mjs` 的 `RUBRICS.product` 加第 9 条 `Template tells`（demolab 禁则中模型无关的 12 项 tells）。
  - B-P2-3：最小实验在 `%TEMP%\demolab-contrast-exp\`（不入仓），实验通过后用户（2027-01-02）拍板「立项 L2 代码批」→ 实现为 shots 的像素对比度 weak 检查（`5ccd18c`：lib/pixel-contrast.mjs + page-checks 采集 + matrix 接线 + 文案 + 测试 + verify 行），见 §3/§5。
- 明确不含（范围外勿混入）：README.md（由仓外 spec 生成，未动）、`docs/harnesses.md` / `lib/apps.mjs`（harnesses 页由生成器管，未动；Antigravity 行的「没有出处说明」是 call 列语义，`agy plugin install` 是插件安装不是技能调用形式，刻意不改）、`.claude-plugin/marketplace.json`（未动）、无无关重构。

### 2.1 从 P0 到全部完成的完整计划与当前状态

| 序 | 阶段 | 目标与内容 | 状态 | 证据 |
|---|---|---|---|---|
| 1 | Phase A 分析 | 全量识别 demolab、模块评分、差距审计、路线图（P0/P1/P2 分级） | **DONE** | 状态文件 `DemoLab参考的结果计划指南.md`（513 行） |
| 2 | B0 拍板 | 用户经 AskUserQuestion 选：三批全批 + 加 manifest + judge 维度 + B-P2-3 最小实验 | **DONE**（2027-01-01） | 状态文件 Task Contract |
| 3 | P0 | 无（Phase A 结论：demolab 无可动摇 100x 核心路径的东西） | **N/A** | 状态文件 §6.1 |
| 4 | P1 | 无（100x 在 QA/校验/台账面优势全面） | **N/A** | 状态文件 §6.1 |
| 5 | B-P2-1 安装渠道补全 | docs/install 双语插件市场小节 + .agents/plugins/marketplace.json + manifest-versions 守卫 | **DONE** | `7494ac6` + 修复 `b2248b9` |
| 6 | B-P2-2 judge rubric 模板味 | lib/review.mjs `RUBRICS.product` 第 9 条（12 项 tells，每条 minor finding） | **DONE** | `d741c85` + 修复 `b2248b9` |
| 7 | B-P2-3 像素对比度最小实验 | Playwright 截图 + 像素采样实验（不入仓） | **DONE**（真阳性 2/2、真页 14/14 零误报）；随后用户拍板立项 L2 | §5 实验节；`%TEMP%\demolab-contrast-exp\` |
| 8 | Critic 独立审查 | 只读子代理第 1 轮 Request Changes（1 MAJOR + 3 MINOR + 5 NOTE）→ 修复 → 复验 **Approve** | **DONE** | §5 Critic 节 |
| 9 | 收尾回归 | 定向测试 + test:fast 全量 ×2 + validate --prose + verify status + eslint | **DONE**（1217 / 1164 pass / 0 fail / 53 skip 两次） | §5 |
| 10 | 对接合并文档 | 10 章 + §0 摘要（本文件，含完整计划） | **DONE** | 本文件 |
| 11 | **合并进 main** | `git merge --no-ff feat/demolab-p2-batches`（用户下指令后执行） | **DONE**（2027-01-02，`42e8881`；3 冲突：matrix imports + 两台账） | §6 步骤 + 合并记录 |
| 12 | 合并后门禁复跑 | validate --prose / 定向测试 / verify status / plugin --check / harnesses --check | **DONE**（定向 150 测、validate --prose、eslint、plugin --check、verify status 0 stale、test:fast 1305/1250/0） | §6 步骤 3 + 合并记录 |
| 13 | 合并后留痕 | workflow_status.md 合并记录 + 状态文件标已合并 + 删 worktree/分支 | **DONE**（workflow_status + audit-history + 状态文件已标；worktree 与分支已删） | §6 步骤 4–5 + 合并记录 |
| 14 | 站点重建（如需要） | docs/install 是站点内容源 → `cd site && npm ci && npm run build && node scripts/verify-static.mjs` + gh-pages | **DONE**（site build + verify-static ok；gh-pages `620a71c`，verify-online 59/59） | §9 + 合并记录 |
| 15 | 发版前复核 | 用各平台 CLI `--help` 复核 4 条渠道命令 + AGY schema（下次发版时，不在本分支） | **PENDING（发版时）** | §10 |
| 16 | B-P2-3 L2 代码批 | shots 像素对比度 weak 检查：lib/pixel-contrast.mjs（PNG 解码 + WCAG 采样）+ page-checks.collectContrastBoxes + matrix 接线 + 文案 + 测试 + verify 行 | **DONE**（`5ccd18c`；Critic 第 2 轮见 §5） | §5 B-P2-3 节 |

**明确规则**：P0 未闭环不跳级（本任务无 P0/P1）；剩余 PENDING 项全部卡在「等用户指令/拍板」，不阻塞本分支合并。

## 3. 改动总览

`git diff --shortstat 8095ef8..b2248b9`（实测）：`7 files changed, 128 insertions(+), 5 deletions(-)`

| 文件 | 增/删 | 改动内容 |
|---|---|---|
| `docs/install.md` | 约 +42 | 新增「### 通过插件市场安装」小节（在「使用 skills.sh」之后、「更新」之前）：引言一句（列 `.claude-plugin/`、`.codex-plugin/`、`.cursor-plugin/`、`.grok-plugin/`、`.agents/plugins/marketplace.json`，并说明插件只分发技能、工具仍要装）+ 五平台命令块（Claude Code 2 条 / Codex 2 条 / Cursor 1 条 / Antigravity 1 条 / Context7 1 条，ctx7 带交互式注释）+ 末句「各平台的命令写法以它自己当版的文档为准」 |
| `docs/install.en.md` | 约 +42 | 英文对照小节「### Install from a plugin marketplace」，与中文逐句对应（同顺序、同命令、同注释语义） |
| `.agents/plugins/marketplace.json` | 新增 22 行 | AGY/Antigravity 插件市场清单：`name`=100x-engineer-skill（外层，仓库名） / `interface.displayName`=100x Engineer Skill / `plugins[0].name`=100x-engineer（= `plugins/100x/.claude-plugin/plugin.json` 的 name）/ `version`=0.2.3 / `description` 与 .claude marketplace 同文 / `source`={source:local, path:./plugins/100x} / `policy`={installation:AVAILABLE, authentication:ON_INSTALL} / `category`=Developer Tools |
| `lib/review.mjs` | +1 行 | `RUBRICS.product` 加第 9 条 `9. Template tells.`（12 项：eyebrow 眉题 / 装饰 chips 徽章 / 01-02 编号前缀（除非真实步骤序列）/ 假 LIVE·SCROLL·rotated edge text / 50-50 分割 hero / hero 底部 stat strip / 每节 >1 主按钮 / 卡片套卡片 / 正文 >3 字号档 / 首屏 <13px 文字 / transition: all / em-dash；句末 `Each one is a minor finding on its own.`） |
| `test/manifest-versions.test.mjs` | +12 行 | 新测试 `the Antigravity plugin marketplace lists the installable plugin at the version of package.json`：断言 AGY 清单 `plugins[].name` == plugins/100x manifest name、`version` == package.json version、`source.path` == `./plugins/100x`（防指回仓库根）；带 3 行注释说明为何在第一个测试的收集规则之外 |
| `verify/ledger.tsv` + `verify/history.tsv` | 5 行重同步 + 10 行 history | `lib/review.mjs` 修改导致 covering 的 5 行（brief-boundary / brief-markers / finding-detail-own / brief-forged-mark / triage-id-case）stale；`verify run` ×5 全绿后 `verify sync --note` ×5（工具链写入，不手改 hash） |

**B-P2-3（`5ccd18c`）**：`git diff --shortstat 8095ef8..5ccd18c` 全支（含前两批与两份文档）→ `19 files changed, 1300 insertions(+), 11 deletions(-)`。本批文件：

| 文件 | 增/删 | 改动内容 |
|---|---|---|
| `lib/pixel-contrast.mjs` | 新 131 行 | `decodePng`（zlib.inflate + 5 种 scanline filter 逆运算；8-bit colorType 2/6 = RGB/RGBA，灰度/16-bit/隔行直接拒）、`luma` / `wcagRatio`（导出供测试）、`contrastFindings(image, boxes, {scale})`：逐 box 采样（Manhattan<90 判 glyph 剔除；ground<20% 回退全像素；alpha<1 半透明墨色逐像素混合；median + P15 最差 15%；large=fontSize≥24 或 ≥18.66 且 weight≥700 → 3.0 否则 4.5；`median ≥ need && worst ≥ need×0.85` 过，否则 `{check:'contrast', severity:'weak', sel, text, detail}`） |
| `lib/page-checks.mjs` | +75 行 | 新 in-page 函数 `collectContrastBoxes({fullPage})` 返回 `{boxes, width, skipped}`：文本元素选择器表、有直接文本子节点、可见（含祖先 opacity 0 链）、≥12×10、视口内（fullPage 用文档坐标 + scroll）、颜色解析（rgb 快路径 + 1×1 canvas 兜底 oklch 等任意 CSS 色，#010203 哨兵辨别拒绝）、按字号降序取 16 个；`width` = 截图覆盖的 CSS 宽 |
| `lib/matrix.mjs` | +27/−2 | snap() 在 `options.checks && measure` 时采 `{boxes, width, skipped}`；screenshotTo 之后 `decodePng(fs.readFileSync(shotPath))` + `contrastFindings(..., {scale: png.width / width})`；decode/finding 异常 → 一条 info finding `the contrast check could not run. ...`；skipped>0 → 一条 info finding；findings 并入排序 |
| `lib/commands/shots.mjs` | 1 行 | usage 的 Weak 枚举加 "low text contrast on the rendered ground" |
| `skills/100x/references/shots.md` | 1 行 | Weak 行加 "text contrast under the WCAG line (4.5:1 body, 3:1 large) on the ground the screenshot shows" |
| `plugins/100x/skills/100x/references/shots.md` | 1 行 | `build-claude-plugin.mjs` 重建副本（`--check` current） |
| `test/pixel-contrast.test.mjs` | 新 18 例 | decode 往返、4 种 filter + mixed、junk 拒绝、黑白/灰灰、large 3:1 vs body 4.5、skip 条件、glyph 剔除、worst-decile 分支、gamma 中点、彩色通道、scale≠1、全 glyph 回退、0.85 容差、bold 14px 仍 body、median 方向、半透明墨色、灰度 PNG 拒绝 |
| `test/fixtures/low-contrast.html` + `test/fixtures/overflow-wide.html` | 新 fixture ×2 | low-contrast：#b0b0b0 16px 段落在 #fff 上（2.17:1）+ #111 28px 标题（通过）+ `.ghost` 透明祖先下白字（必须不量）；overflow-wide：390 视口 + left:420/600px 的 #444 暗块（fullPage 溢出映射） |
| `test/matrix.test.mjs` | +25 行 | browser 测试 ×2：low-contrast.html @390x844@3 恰 1 条 contrast weak finding（text 前缀/`body text needs 4.5:1`）、clean.html 0 条；overflow-wide.html fullPage@3 0 条 contrast（scale 正确才成立） |
| `verify/ledger.tsv` + `verify/history.tsv` + `verify/red/contrast-on-pixels.txt` + `verify/mutation/contrast-on-pixels.txt` | 新行 + add/run/mutate/sync 记录 | 新行 `contrast-on-pixels`（invariant, sampled, command `node --test test/pixel-contrast.test.mjs`, covers lib/pixel-contrast.mjs）；mutate 207/285 = 72.6% killed，red 文件由 mutate 生成 |

- 不含本对接文档 commit；不含任何其它文件。
- 删除：0（纯增量）。

## 4. 行为变更面

**用户可见变化**：

- 安装文档（中英）多一节插件市场安装指引；`docs/install.md` 是站点内容源，站点重建后 install 页多这一节（其余页面、信息架构、导航不变）。
- 仓库根新增 `.agents/plugins/marketplace.json`（对外：AGY 平台可读的插件市场清单）。
- judge 的评审 prompt 文本变化（`lib/review.mjs` `RUBRICS.product` 第 9 条）：此后每次 judge 评审 UI/UX 时多一个检查维度——12 类模板味各按 minor finding 报。judge 的 findings 解析器只认 `blocker|major|minor|nit` 四词，`minor` 为词表内词，解析不受影响。
- 测试面：`test/manifest-versions.test.mjs` 测试数 2→3；test:fast 总测试数 1216→1217。
- **`100x shots` 行为变化（B-P2-3）**：每张截图后新增 `contrast` 类 **weak** finding（只报告不阻断：不进 `--fail-on-broken` 退出码；`--no-checks` 仍关全部检查；navigation 失败 / measure=false 的 snap 不测；无 boxes 时不 decode）。每 state 最多量 16 个文本框（按字号降序取视口内文本）；matrix.json / matrix.md 的 weak 计数可能比旧版多出 contrast 条目；decode 异常只出一条 info finding `the contrast check could not run. ...`，不让 run 崩。
- **测试与台账面（B-P2-3）**：+ `test/pixel-contrast.test.mjs` 9 例 + `test/matrix.test.mjs` 1 个浏览器测试 + fixture `low-contrast.html`；verify 台账 +1 行 `contrast-on-pixels`。

**兼容性与迁移**：

- 无 CLI 命令增删、无技能文件变化、无配置键变化、无数据格式变化、无迁移。
- 版本号不 bump：两批均为 P2 增强，`0.2.3` 的「未发版」状态不变；本分支不改 manifest 版本值（新 manifest 直接写 0.2.3 与 package.json 对齐，由新守卫保证后续发版同步）。

**前后对比（与本分支合并前 main 对照）**：见 §0 表。

## 5. 验收证据

全部在 worktree `feat-demolab-p2-batches` 中实跑（2027-01-01）。

**定向测试（修复轮后复跑）**：

- `node --test test/manifest-versions.test.mjs` → 3 pass / 0 fail
- `node --test test/review.test.mjs test/review-run.test.mjs` → 48 pass / 0 fail
- `node --test test/rounds.test.mjs` → 30 pass / 0 fail（`RUBRICS` 的另一处消费者）
- 合并跑 `review.test + review-run.test + rounds.test` → 78 pass / 0 fail
- `node --test test/readme-spec.test.mjs test/lib-mentions.test.mjs test/harness-adaptation.test.mjs test/claude-plugin.test.mjs` → 47 pass / 1 skip / 0 fail（文档守卫四件套）

**文档与静态门（修复轮后复跑）**：

- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`
- `node scripts/harnesses-docs.mjs --check` → `The harness page and the README section match the table.`
- `node scripts/build-claude-plugin.mjs --check` → `plugins/100x is current`
- `npm run lint`（eslint）→ exit 0

**台账**：

- `node bin/100x.mjs verify status` → **exit 0**（修复轮后，0 stale）。
  - 过程记录：初轮改 `lib/review.mjs` 后此命令实际 exit 1、5 行 stale（brief-boundary / brief-markers / finding-detail-own / brief-forged-mark / triage-id-case——它们的 covers 含 `lib/review.mjs`，hashCovers 按整文件字节哈希）；Critic F1 抓出（Builder 曾拿改动前的一次 exit 0 误报）；修复轮对 5 行 `verify run`（全 green）+ `verify sync <id> --note "review.mjs UI rubric gains the Template tells item (demolab P2-2); check green"` ×5，落 `b2248b9`。

**全量回归**：

- `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（修复轮前）→ **1217 tests / 1164 pass / 0 fail / 53 skip**（635.99s）
- 修复轮后复跑 → 同数（622.82s，exit 0）。对照 main 基线（1216/1163/53）：+1 test = 本分支新增的 AGY manifest 测试。

**独立 Critic（只读子代理，两轮）**：

第 1 轮 Verdict **Request Changes**（1 MAJOR + 3 MINOR + 5 NOTE），全部处置于 `b2248b9`：

| # | 级 | 发现 | 处置 |
|---|---|---|---|
| F1 | MAJOR | verify status 实跑 exit 1（5 行 stale）；Builder 曾声明过期事实 exit 0 | 5 行 verify run + sync → exit 0 |
| F2 | MINOR | ctx7 命令只装 1 个技能（`100x`），模式技能互相引用会缺 | 改交互式全装 `npx ctx7 skills install /lza6/100x-engineer-skill` + 注释「模式技能按名称互相引用，需全部选中」 |
| F3 | MINOR | 清单句只列 4 个目录，漏 `.grok-plugin/`（与 commit 自述矛盾） | 补 `.grok-plugin/`（Grok 安装命令不补，超批准范围） |
| F4 | MINOR | AGY `source.path: "./"` 指整仓库，与「只分发技能」冲突（contributing.md:37 先例：根目录有 bin/） | 改 `./plugins/100x`；plugins[].name 改 `100x-engineer` 对齐该目录 manifest |
| F5 | NOTE | `codex plugin add 100x-engineer-skill@...` 的 plugin 名有两种可能（.codex-plugin 名 vs claude 市场条名） | §10 记录备用写法 `100x-engineer@100x-engineer-skill`，发版前 `codex plugin --help` 核对 |
| F6 | NOTE | rubric 第 9 条相对 demolab 收窄（删 genuine-sequence 例外、把 stat strip 并入 50/50、漏 rotated edge text 与 nested cards） | 全部补回 |
| F7 | NOTE | 「small finding」不是 SEVERITIES 词（回复也误称「与 4/7 条一致」） | 改 `minor finding` |
| F8 | NOTE | 新测试只守 version，不守 name（与 claude 市场测试不对称） | 加 name + source.path 断言 |
| F9 | NOTE | `category: "Developer Tools"` 与同仓其它清单（Productivity/workflow）不一致 | 保留 demolab 原值并 §10 记录（AGY 枚举 UNVERIFIED） |
| F10 | NOTE | 对接文档数字与实测不符（21 行/+106、verify exit 0 声明、small 措辞） | 随本版更正 |

第 2 轮复验（原 Critic 代理，head=`b2248b9`）：**Approve**。逐项确认 F1（exit 0、0 stale、ledger/history 哈希与 review.mjs 终文本一致）、F6/F7（新文本逐项）、F4/F8（name/path/断言 3/3 pass）、F2/F3（中英等价 + .grok-plugin/）、F5/F9（§10 记录）、F10（shortstat 一致）；确认未越界（新增仅修复轮允许的 2 个台账文件）。**残留 UNVERIFIED（不阻塞）**：`plugins/100x` 没有根 `plugin.json`（只有 `.claude-plugin/plugin.json`），AGY 是否认这个插件目录位置待发版前核实。

**B-P2-3 最小实验（不入仓）**：`%TEMP%\demolab-contrast-exp\exp.mjs`（Playwright 截图 → 进程内 PNG 解码（zlib+5 种 filter，无 sharp）→ 文字框内剔除近 fg 色像素 → 采样背景算 WCAG 对比度；分档 3.0/4.5、median + P15，参数照 demolab `checkPixelContrast`；bg luma std 在实验里只打印、不参与判定——实现同样未采用，见 §10.6）：

- `good.html`（#111 on #FFF）：2/2 PASS（h1 med=18.88、p med=6.85，bgStd=0）
- `bad.html`（中灰字压渐变）：2/2 FAIL（h1 med=1.78<3、p med=1.6<4.5）——真阳性
- 100x 站点真页 `site/dist/index.html`：14/14 PASS，0 误报（med=21，bgStd=0；1 个带背景链接框 bgStd=0.126 仍 med=21 过）
- 结论：机制在 100x 纯色底页零误报、能抓低对比度合成页；误报风险集中于 busy 照片背景。**用户 2027-01-02 拍板「立项 L2 代码批」** → 见下节。

**B-P2-3 L2 代码批（`5ccd18c`）验收**：

- `node --test test/pixel-contrast.test.mjs` → **18 pass / 0 fail**（decode 往返 / 4 种 filter + mixed / junk 拒绝 / 黑白·灰灰 / large 3:1 vs body 4.5 / skip / glyph 剔除 / worst-decile 分支 / gamma 中点 / 彩色通道 / scale≠1 / 全 glyph 回退 / 0.85 容差 / bold 14px 仍 body / median 方向 / 半透明墨色 / 灰度 PNG 拒绝——后 9 例为 Critic 第 2 轮补）
- `node --test test/matrix.test.mjs`（**真浏览器全量**）→ **31 pass / 0 fail**（含 2 条 contrast browser 测试：low-contrast.html @390x844@3 恰 1 条 weak finding（透明祖先下文字不量）、overflow-wide.html fullPage@3 溢出页 0 条误报；其余 30 条既有 shots 测试同绿）
- `node bin/100x.mjs verify add/run/mutate/sync contrast-on-pixels` → 行状态 **holds**（invariant, sampled, covers lib/pixel-contrast.mjs, command `node --test test/pixel-contrast.test.mjs`）；`verify mutate` 207/285 = **72.6% killed**（Critic 第 2 轮前 172/273 = 63%）；`verify status` → exit 0
- `node bin/100x.mjs validate --prose` → ok；`npx eslint` 改动文件 → 0；`node scripts/build-claude-plugin.mjs --check` → current（plugins/100x 副本已重建）
- `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`（B-P2-3 修复后全量，head=`7e75c85`）→ **1237 tests / 1182 pass / 0 fail / 55 skip**（731s，exit 0）。途中一次全量 1227/1171/**2 fail** 同根因（对接文档写了真实用户路径）已修（见 §5 前文与状态文件）。
- 实验归档：`%TEMP%\demolab-contrast-exp\`（exp.mjs + good.html + bad.html，不入仓）
- **Critic 第 2 轮**（只读子代理，2027-01-02）：**Request Changes**（2 MAJOR + 4 MINOR + 3 NOTE）→ 全部处置：
  - G1 MAJOR：`scale = png.width / viewportSize().width` 在两种真实形态错——fullPage + 横向溢出（PNG 宽 = 内容宽×dpr）与缺 viewport meta 的手机（布局宽 980）。修：`collectContrastBoxes` 回传 `width`（fullPage：`max(scrollWidth, innerWidth)`；否则 `innerWidth`），scale = `png.width / width`；faded 测试改 @3 dpr、新增 overflow-wide fullPage 测试、单测补 scale≠1。
  - G2 MAJOR（范围）：批准口径提到的 bg luma std / busy 背景未实现。处置：**有意裁剪并留痕**——实验里 std 只打印不参与 pass/fail，实现与判定一致（median + P15 + 0.85）；见本节与 §10.6。
  - G3 MINOR：decodePng 收 colorType 0/4 却按 RGB 读 → CHANNELS 只留 `{2:3, 6:4}`（灰度 PNG 直接拒），补测试。
  - G4 MINOR：只查自身 opacity（祖先 opacity:0 下隐形字出 1:1 假 finding）→ 向上走祖先查 opacity 0；fixture 加 `.ghost` 元素钉子。
  - G5 MINOR：oklch 静默丢弃 + alpha 忽略 → 页内 1×1 canvas 解析任意 CSS 颜色（#010203 哨兵辨别拒绝，实测 oklch→[50,117,180]）；alpha<1 按墨色在该像素上的混合逐像素算；解析不了的 box 计入 skipped 并发一条 info finding。
  - G6 MINOR：mutate survivors 里的真 gap → 补 9 条单测（上列）；mutate 63%→72.6%。
  - G7 NOTE：「weakest decile」→「weakest 15%」。
  - G8 NOTE：worktree dirty 的文档已随 `3878ab8` 提交；G9 NOTE：ledger covers 仍只 lib/pixel-contrast.mjs（接缝在 matrix/page-checks，已由 2 条 browser 测试覆盖；matrix.mjs 本有 waived 行）。
  - 复验（原 Critic 代理，head=`7e75c85`）：**Approve** —— 逐项实跑确认 G1（溢出页 scale 3 / 无 meta 手机 1.194 均对，误报消失）、G2（实验只打印 std、文档留痕）、G3（灰度拒收）、G4（祖先 opacity 复测通过）、G5（oklch→[50,117,180]、rgba 0.3 → 2.1:1 finding、skipped info）、G6（9 新单测过、mutate 72.6%、点名 survivor 全灭）、G7-G9（文案/提交/ledger 不变）；worktree 干净。**残留 NOTE（不阻塞，记 §10.6）**：元素/祖先 opacity∈(0,1) 未折算进墨色 alpha（G5 残余假阴性）；`rgb(1,2,3)` 与哨兵 #010203 相撞极小概率被计 skipped；b 通道索引 mutant 仍存活（蓝底用例只断言条数）。

## 6. 合并步骤

### 6.1 合并前检查（主工作区执行）

1. `git -C C:\Users\you\Desktop\100x\100x-engineer-skill status --short`（把 `you` 换成本机用户名）——确认本分支触到的路径在主工作区干净（全部文件见 §3：`docs/install*.md`、`lib/review.mjs`、`lib/pixel-contrast.mjs`、`lib/page-checks.mjs`、`lib/matrix.mjs`、`lib/commands/shots.mjs`、`skills/100x/references/shots.md`、`plugins/100x/…`、`test/…`、`verify/…`、`.agents/…`）。其它会话的未提交改动（若有）不属本分支，保留即可，不清理。
2. `git log --oneline main -1`——若 main 已前进（并发合并），重跑 §7 的 merge-tree 预演，零冲突才继续；有冲突按 §7 的整合指引处理（两边追加均保留）。
3. `git rev-parse feat/demolab-p2-batches` 应为 `8fc8aa7` 或其后（本扩写 commit）；`git log --oneline main..feat/demolab-p2-batches` 应列出 4–5 个 commit。

### 6.2 合并

```bash
cd C:\Users\you\Desktop\100x\100x-engineer-skill   # 把 you 换成本机用户名
git merge --no-ff feat/demolab-p2-batches -m "Merge feat/demolab-p2-batches: plugin marketplace channels, .agents manifest, template-tells rubric, pixel-contrast check"
```

（已预演零冲突，见 §7。）

### 6.3 合并后门禁复跑（必须实跑，输出 OK 才算合并成功）

```bash
node bin/100x.mjs validate --prose                    # 期望 validate ok. prose lint ok
node scripts/harnesses-docs.mjs --check               # 期望 The harness page and the README section match the table.
node scripts/build-claude-plugin.mjs --check          # 期望 plugins/100x is current
node --test test/manifest-versions.test.mjs           # 期望 3 pass
node --test test/pixel-contrast.test.mjs              # 期望 18 pass
node --test test/review.test.mjs test/review-run.test.mjs test/rounds.test.mjs   # 期望 78 pass
node bin/100x.mjs verify status                       # 期望 exit 0（0 stale）
```

注意：`verify status` 必须放在所有编辑（含任何合并冲突解决）之后——`lib/review.mjs` 的字节一变，5 行 covers 立刻 stale（§10 第 4 条）。若合并冲突解决动了 `lib/review.mjs`，重跑映射的 verify run + sync。

### 6.4 合并后留痕

1. `workflow_status.md` 追加一节「合并 feat/demolab-p2-batches」记录（照既有格式：预演 + 合并 commit + 门禁结果 + 清理 + 站点）。
2. 状态文件 `DemoLab参考的结果计划指南.md` 的 End-to-End Plan 行改 DONE 并标已合并。
3. （可选）`.agent/memory/audit-history.md` 同轮一节。

### 6.5 清理

```bash
# 先拆 junction（PowerShell），再删 worktree 与分支
# cmd 或 PowerShell：删除 .worktrees\feat-demolab-p2-batches\node_modules 与 site\node_modules 两个 junction
git worktree remove .worktrees/feat-demolab-p2-batches
git branch -d feat/demolab-p2-batches
git worktree list   # 确认已删
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `7cf901b`，比 §7 预演点 `defaab22` 又前进多笔：codex-security-gap-batch、hatchet-gap-batch、rules-sync、bloodbrowser-gap-batch、bloodwright-engine 各合并与收尾）：`git merge-tree --write-tree --name-only feat/demolab-p2-batches main` → 3 个冲突文件（`lib/matrix.mjs`、`verify/history.tsv`、`verify/ledger.tsv`）。
- 冲突解决：
  - `lib/matrix.mjs` import 块（唯一代码冲突）：main 的 bloodwright 合并把 `import { INSTALL_HINT, resolvePlaywright } from './playwright.mjs'` 改成 `import { INSTALL_HINT } from './playwright.mjs'` + `import { resolveEngine } from './engine.mjs'`（runMatrix 走 resolveEngine）；分支把 page-checks import 加上 `collectContrastBoxes` 并新增 `./pixel-contrast.mjs` 的 `contrastFindings, decodePng` → 合并为四条 import（`collectChecks, collectContrastBoxes, collectStrings` / `contrastFindings, decodePng` / `INSTALL_HINT` / `resolveEngine`，无 `resolvePlaywright` 残留）。其余 hunk 自动合并（分支 shootViewport 的 contrast 接线 + main runMatrix 的 resolveEngine 并存）。
  - `verify/ledger.tsv`（1 块）：取 main 全量 120 行 + 追加分支新行 `contrast-on-pixels` → 121 行。
  - `verify/history.tsv`（1 块）：按时间戳归并（main 248 行 + 分支 20 行 = 268 行，零同刻冲突，各侧内部顺序保持）。
- `git merge --no-ff feat/demolab-p2-batches` → merge commit **`42e8881`**（父 `7cf901b` + `7277171`；20 文件 +1589/−11）。
- verify 重跑（合并树 5 行 stale）：`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`（covers 含 `lib/review.mjs`：rubric 新增第 9 条 Template tells 12 项）→ 5 行 `verify run` pass + `verify sync` → commit **`a060506`** → `verify status` exit 0（115 holds + 6 waived，0 stale，含新行 `contrast-on-pixels`）。
- 合并后门禁：定向 150 测（pixel-contrast / manifest-versions / matrix 31 真浏览器 / review / trust / rounds / startup-modules / help / context-budget）全绿；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；site `npm run build` + `verify-static` ok；全量 `npm run test:fast` **1305 tests / 1250 pass / 0 fail / 55 skipped**（167 s）。
- 推送：`git push origin main` → `7cf901b..a060506`。
- 站点：gh-pages `4bf063f`→**`620a71c`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-demolab-p2-batches` 已删（两个 junction 随 worktree 移除，主 checkout 的 node_modules / site/node_modules 完好）；分支 `feat/demolab-p2-batches` 已删（was `7277171`）。
- 未发版（main 仍 0.2.3；本分支未改 CHANGELOG）。

## 7. 冲突预判

**最新实测（2027-01-02，main @ `defaab227b3549e30a121256108e1a8369d7c082`）**：`git merge-tree --write-tree --name-only feat/demolab-p2-batches main` → **exit 1**，仅一个冲突：

```
CONFLICT (content): Merge conflict in verify/ledger.tsv
Auto-merging verify/history.tsv        # 自动合并成功，无需手工
```

- 冲突成因：main 侧并发合入 feat/startup-budget 在 `verify/ledger.tsv` 文件尾追加了 `waived-lib-commands-defs-mjs` 行；本分支在同一位置追加了 `contrast-on-pixels` 行（双追加）。
- **整合指引（唯一需要手工的一步）**：`git merge --no-ff feat/demolab-p2-batches` 报 ledger 冲突后，**两行都保留**——main 的 `waived-lib-commands-defs-mjs …` 行 + 分支的 `contrast-on-pixels …` 行（都在 118 行附近，tab 分隔单行，行序无关）。解决后 `git add verify/ledger.tsv` 再 `git commit` 完成合并。
- 合并后立即 `node bin/100x.mjs verify status`：期望 **exit 0**（`contrast-on-pixels` 的 covers_hash 对 `lib/pixel-contrast.mjs` 现字节成立——已在 `7e75c85` 验过；`waived-lib-commands-defs-mjs` 的 covers `lib/commands/defs.mjs` 本分支未动）。若报 stale 再按 `verify run <id>` + `verify sync <id> --note` 修。
- main 新进（8095ef8→defaab22，83 文件 +2794/−174：feat/compound-eval-isolation、feat/startup-budget、README 首页重写、品牌图等）**与本分支零文件重叠**（`git diff 8095ef8..main --stat -- <本分支全部文件>` 为空）——除 ledger 外全部自动合并。

**前次实测（main @ `8095ef8`，2027-01-01）**：merge-tree exit 0 零冲突（首轮 `44b15bd7`、4 commits 时 `7d1ab60b`）——历史记录，仅供对照。

main 若在合并前再次前进，冲突面只会是同类追加型文件：

- `docs/install.md` / `docs/install.en.md`：若别的分支也改「使用 skills.sh」与「更新」之间——两边追加都留（本分支是小节级插入，位置独立）。
- `test/manifest-versions.test.mjs`：若别的分支在文件尾追加测试——两边都留。
- `verify/ledger.tsv` / `verify/history.tsv`：任何触到 `lib/review.mjs` 或相邻 covers 行的分支都会动这两本账——追加型，两边行都留，然后 `verify status`，必要时重跑 `verify run` + `sync`。
- `workflow_status.md` / `CHANGELOG.md`（若别的分支也写合并记录）：追加型，两边都留。

以上以「合并前重跑 merge-tree」为准；不得靠猜。

## 8. 回滚

- 合并前：丢弃分支即可（`git worktree remove` + `git branch -D`），无任何副作用（主工作区未被本分支动过）。
- 合并后：`git revert -m 1 <merge sha>` 一次还原全部（推荐）。若只想撤其中一批：单 revert `d741c85` 只撤 rubric（`b2248b9` 对 review.mjs 的措辞修复会残留，属无害的英文文本）；单 revert `7494ac6` 会与 `b2248b9` 的 AGY manifest/测试改动冲突（同文件两边改过，需手工解）——`b2248b9` 是混合修复轮，不建议单独 revert（会回到 Critic 前状态）。
- 无数据库、无迁移、无发布动作需要回滚；`verify` 台账随 revert 一起还原。

## 9. 上线注意

- **版本号不 bump**：0.2.3 未发版；下次发版时 `manifest-versions.test.mjs` 会要求 `.agents/plugins/marketplace.json` 的 version 随 package.json 一起改（本分支已加守卫，漏改即红）。
- **站点**：`docs/install.md`/`install.en.md` 是站点内容源 → 合并后若重建站点：`cd site && npm ci && npm run build && node scripts/verify-static.mjs`，然后按既有流程更新 gh-pages。**注意主工作区 `site/node_modules` 当前为空目录（0 项）**，不 `npm ci` 直接 build 会失败；本次文档改动不影响站点信息架构，不重建也不影响功能。
- **Actions 仍禁**：CI 不会自动跑，全部验证靠本地（§6.3 已列）。
- **发版前复核（下次发版顺手做）**：4 条渠道命令（Codex/Cursor/AGY/ctx7）原文来自 demolab README（2026-12-24），本机无对应 CLI 未实机验证——用各家 CLI `--help` 或当版本文档核对一次；AGY marketplace schema 无官方文档，核对 `source.path: "./plugins/100x"` 与 `plugins[0].name: 100x-engineer` 是否被 `agy` 接受。
- **push**：本分支不 push；合并后的 push 由用户/合并流程决定（gh-pages 重建同前例）。

## 10. 已知限制

1. **渠道命令未实机复核**：Codex / Cursor / Antigravity / Context7 的命令写法来自 demolab README（Google Gemini 团队，main @ `19edd06`）；本机无对应 CLI。文档内已加「各平台的命令写法以它自己当版的文档为准」兜底句。Claude Code 两条与 `plugins/100x/README.md` 一致（仓库内既有先例）。
2. **Codex 插件名歧义（Critic F5）**：仓库内插件名有两种（`.codex-plugin/plugin.json` 与根 `plugin.json` 为 `100x-engineer-skill`；`.claude-plugin/marketplace.json` 条名为 `100x-engineer`）。文档按「codex 读 `.codex-plugin/plugin.json`」的假设写 `codex plugin add 100x-engineer-skill@100x-engineer-skill`；若实机不认，备用写法 `100x-engineer@100x-engineer-skill`（发版前 `codex plugin --help` 核对）。
3. **AGY marketplace schema 无官方文档**：结构照 demolab 同名文件；`category: "Developer Tools"` 是 demolab 原值（同仓其它清单用 Productivity/workflow，AGY 是否枚举未验证）；`source.path` 已按仓库规则改指 `./plugins/100x`（demolab 因根目录只有 skills 才写 `./`；100x 根目录有 `bin/`，`docs/contributing.md:37` 明文点过「绝不要把 claude.ai 市场条目的 source 指向仓库根」的坑）；`plugins/100x` 没有根 `plugin.json`（只有 `.claude-plugin/plugin.json`），AGY 是否认这个位置待发版前核实（Critic 复验确认的残留 UNVERIFIED）。
4. **verify 台账联动**：本次改 `lib/review.mjs` 一行触发 covering 的 5 行 stale，已 run+sync（`b2248b9`，ledger 5 行 + history +10）。**合并后任何再动 `lib/review.mjs`（或解决冲突时重排其字节）的改动都要在最后重跑 `verify status`，必要时再 run+sync**——sync 后再动 covered 文件会重新 stale。
5. **judge rubric 第 9 条为 prompt 文本变更**：judge 此后会多报「template tells」类 minor finding（12 项 tells，`minor` 是 SEVERITIES 词表内词）；对既有 judge 流程属可预期增量噪音，triage 按需忽略。
6. **B-P2-3 已实现（L2 批）与其边界**：像素对比度检查为 weak 级只报告（不进 `--fail-on-broken`）；每 state 最多量 16 个文本框（字号降序；视口盒按当前视口坐标，full-page 用文档坐标）；**scale 从截图本身读**（`png.width / 该截图覆盖的 CSS 宽`，fullPage 取 `max(scrollWidth, innerWidth)`），zoom-out 手机与 fullPage 横向溢出都映射正确（Critic G1 修复）；glyph 剔除阈值 Manhattan 90、ground<20% 回退全像素、0.85 最差 15%（P15）容差为 demolab 参数（照参数设计、代码重写）；**bg luma std 未进实现**（实验里它只打印不参与 pass/fail；busy 照片背景的误报照旧出 weak，忽略即可）；半透明墨色按「墨色在该像素上的混合」逐像素算，oklch 等新色彩经页内 canvas 解析，读不了颜色的 box 计入 skipped 并发一条 info；`decodePng` 只收 8-bit 非隔行 RGB/RGBA（灰度/16-bit/隔行直接拒 → info finding）；每 state 多一次整屏 PNG 解码（几十~几百 ms；`--no-checks` 零开销）；`verify mutate contrast-on-pixels` 72.6% killed（207/285），survivors 是常量 ±1 类等价编辑。Critic 复验残留 NOTE（不阻塞）：元素或祖先 opacity∈(0,1) 未折算进墨色 alpha（假阴性方向）；`rgb(1,2,3)` 与哨兵 #010203 相撞会被计入 skipped（极小概率）；b 通道索引 mutant 仍存活（蓝底用例只断言条数，未钉具体比值）。
7. **`docs/harnesses.md:48` Antigravity 行「没有出处说明」本次未动**：该列语义是「技能调用形式」（slash/dollar/…），`agy plugin install` 是插件安装不是调用形式，故未改 `lib/apps.mjs`（改了会破坏 callDoc 的语义）。Grok 安装命令未列（不在 B0 批准范围；清单句已含 `.grok-plugin/`）。
8. **本分支没做**：README.md 的安装节未动（README 由仓外 spec 生成，spec 改动超本分支范围）；`plugins/100x/README.md` 未动（Claude 插件安装说明已在那）；站点未重建（§9）。


