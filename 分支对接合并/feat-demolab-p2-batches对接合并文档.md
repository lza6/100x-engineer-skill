# feat/demolab-p2-batches 对接合并文档

## 1. 元信息

- 仓库：100x-engineer-skill（主工作区 `Desktop/100x/100x-engineer-skill`）
- 分支：`feat/demolab-p2-batches`（worktree `.worktrees/feat-demolab-p2-batches`）
- 基线（merge-base = main HEAD）：main @ `8095ef8`（`docs(memory): record the feat/write-denied-hint merge in the ledgers`）
- 分支 commit：
  - `7494ac6` feat(install): name the plugin marketplace channels beside skills.sh（B-P2-1）
  - `d741c85` feat(review): the UI rubric names the template tells（B-P2-2）
  - `b2248b9` fix: critic round 1 on the demolab batches（Critic 修复轮：AGY manifest 指 plugins/100x、ctx7 交互式、rubric 措辞、verify 5 行 run+sync）
  - 本对接文档 commit（见 `git log`）
- 撰写日期：2027-01-01
- 状态：等待合并指令

## 2. 背景与验收范围

- 背景：Phase A 对标参考仓库 `google-gemini/demolab`（main @ `19edd06`，22 文件，Apache-2.0）。状态文件：仓库根 `DemoLab参考的结果计划指南.md`。结论无 P0/P1，3 个 P2 候选。
- 用户 B0 拍板（2027-01-01，AskUserQuestion）：
  1. 实施范围 = 三批全批（B-P2-1 + B-P2-2 + B-P2-3 先最小实验）；
  2. B-P2-1 一并新增 `.agents/plugins/marketplace.json`；
  3. B-P2-2 落在 judge 维度（`lib/review.mjs`）；
  4. B-P2-3 先做最小实验，由实验决定是否立项 L2 代码批。
- 批次边界：
  - B-P2-1：`docs/install.md` + `docs/install.en.md` 新增「通过插件市场安装 / Install from a plugin marketplace」小节（Codex / Cursor / Antigravity / Context7 四条渠道命令，Claude Code 两条一并列出）；新增 `.agents/plugins/marketplace.json`；`test/manifest-versions.test.mjs` 加版本守卫测试。
  - B-P2-2：`lib/review.mjs` 的 `RUBRICS.product` 加第 9 条 `Template tells`（demolab 禁则中模型无关的条目，12 项）。
  - B-P2-3：最小实验在 `%TEMP%\demolab-contrast-exp\`（不入仓），结论见 §5。
- 明确不含：README.md、docs/harnesses.md、lib/apps.mjs 未动；无无关重构。

## 3. 改动总览

`git diff --shortstat 8095ef8..b2248b9`（实测）：`7 files changed, 128 insertions(+), 5 deletions(-)`

- 修改 6 文件：`docs/install.md`、`docs/install.en.md`、`lib/review.mjs`、`test/manifest-versions.test.mjs`、`verify/ledger.tsv`、`verify/history.tsv`（后两者为 verify run+sync 的工具链写入）
- 新增 1 文件：`.agents/plugins/marketplace.json`
- 不含本对接文档 commit

## 4. 行为变更面

- `docs/install.md` / `docs/install.en.md`：安装文档多一节「通过插件市场安装 / Install from a plugin marketplace」——列 Claude Code、OpenAI Codex、Cursor、Antigravity、Context7 skills CLI 五个平台的命令，末句「各平台的命令写法以它自己当版的文档为准」。
- `.agents/plugins/marketplace.json`：新文件。AGY/Antigravity 插件市场清单（`name` / `interface.displayName` / `plugins[].{name,version,description,source,policy,category}`），结构与 demolab 的同名文件同构；`version` 0.2.3 与 package.json 对齐；`plugins[0].name` = `100x-engineer`（与 `plugins/100x/.claude-plugin/plugin.json` 的 name 一致）；`source.path` = `./plugins/100x`（只含技能的插件目录，不是含 CLI 的仓库根）。
- `lib/review.mjs`：judge 的 UI rubric（`RUBRICS.product`）从 8 条变 9 条，新增 `9. Template tells.`（12 个 model 无关 tells，每条为 minor finding）。judge 收到的 prompt 文本随之变化。
- `test/manifest-versions.test.mjs`：新增 1 个测试 `the Antigravity plugin marketplace lists the installable plugin at the version of package.json`（守 name/version/source.path 三样；该文件测试数 2→3）。
- 兼容性：无 CLI 命令变化、无技能文件变化、无配置键变化、无数据格式变化。版本未 bump（两批都是 P2 增强；`0.2.3` 未发版状态不变）。

## 5. 验收证据

- `node --test test/manifest-versions.test.mjs` → 3 pass / 0 fail（修复轮后复跑）
- `node --test test/review.test.mjs test/review-run.test.mjs test/rounds.test.mjs` → 78 pass / 0 fail（修复轮后复跑；48 + 30）
- `node --test test/readme-spec.test.mjs test/lib-mentions.test.mjs test/harness-adaptation.test.mjs test/claude-plugin.test.mjs` → 47 pass / 1 skip / 0 fail
- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`（修复轮后复跑）
- `node scripts/harnesses-docs.mjs --check` → match；`node scripts/build-claude-plugin.mjs --check` → current
- `node bin/100x.mjs verify status` → **exit 0**（修复轮后；5 行 covering `lib/review.mjs` 的 stale — brief-boundary / brief-markers / finding-detail-own / brief-forged-mark / triage-id-case — 已按工具链 `verify run` + `verify sync --note` 修复，见 `b2248b9`。初轮曾误报 exit 0，Critic F1 抓出）
- `npm run lint`（eslint）→ exit 0
- `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → **1217 tests / 1164 pass / 0 fail / 53 skip**（修复轮后复跑 622.8s；修复轮前 635.99s 同数）。对照 main 基线（1216/1163/53，`workflow_status.md`）：+1 test = 本分支新增的 AGY manifest 测试
- **Critic 独立审查**（只读子代理，2027-01-01）→ 第 1 轮 Verdict: **Request Changes**（1 MAJOR + 3 MINOR + 5 NOTE）→ 全部处置（`b2248b9`）→ 原 Critic 复验 **Approve**：
  - F1 MAJOR（verify status 实为 exit 1，5 行 stale）→ 已 `verify run` + `verify sync` 5 行，status exit 0
  - F2 MINOR（ctx7 只装 1 个技能）→ 改交互式全装 + 注释说明（模式技能互相引用）
  - F3 MINOR（清单句漏 `.grok-plugin/`）→ 补入
  - F4 MINOR（AGY `source.path: "./"` 指向整仓库）→ 改 `./plugins/100x`（只含技能），name 改 `100x-engineer` 并加进测试断言
  - F6 NOTE（rubric 收窄）→ 补回「除非真实步骤序列」例外、拆开 50/50 hero 与 stat strip、加 rotated edge text 与 nested cards
  - F7 NOTE（「small finding」非定义严重度词）→ 改 `minor finding`
  - F8 NOTE（测试不守 name）→ 加 name/source.path 断言
  - F5/F9 NOTE（codex 名字歧义 / category 值）→ 记入 §10 已知限制
  - F10 NOTE（对接文档数字）→ 已随本版更正
  - 残留 UNVERIFIED（不阻塞，Critic 复验确认）：`plugins/100x` 没有根 `plugin.json`（只有 `.claude-plugin/plugin.json`），AGY 是否认这个插件目录位置待发版前核实

**B-P2-3 最小实验（不入仓）**：`%TEMP%\demolab-contrast-exp\exp.mjs`（Playwright 截图 + 进程内 PNG 解码 + 文字框背景像素采样，WCAG 3.0/4.5 分档 + P15 + bg luma std，参数照 demolab `checkPixelContrast`）：

- `good.html`（#111 on #FFF）：2/2 PASS（h1 med=18.88、p med=6.85，bgStd=0）
- `bad.html`（中灰字压渐变）：2/2 FAIL（h1 med=1.78<3、p med=1.6<4.5）——真阳性
- 100x 站点真页 `site/dist/index.html`：14/14 PASS，0 误报（med=21，bgStd=0；1 个带背景链接框 bgStd=0.126 仍 med=21 过）
- 结论：机制在 100x 纯色底页零误报、能抓低对比度合成页。L2 代码批是否立项待用户拍板（误报风险集中于 busy 照片背景）。

## 6. 合并步骤

1. 主工作区 `git status --short`，确认没有会与本次合并冲突的未提交改动（`docs/install.md`、`lib/review.mjs`、`test/manifest-versions.test.mjs` 需干净）。
2. `git merge --no-ff feat/demolab-p2-batches`（已预演零冲突，见 §7）。
3. 复跑门禁：`node bin/100x.mjs validate --prose`、`node scripts/build-claude-plugin.mjs --check`、`node scripts/harnesses-docs.mjs --check`、定向 `node --test test/manifest-versions.test.mjs test/review.test.mjs test/review-run.test.mjs test/rounds.test.mjs`、`node bin/100x.mjs verify status`。
4. 更新台账（`workflow_status.md` 合并记录、状态文件 `DemoLab参考的结果计划指南.md` 标已合并）。
5. 删除 worktree（先拆 junction）与分支。

## 7. 冲突预判

`git merge-tree --write-tree --name-only feat/demolab-p2-batches main`（main @ `8095ef8`，2027-01-01 实测）：

```
44b15bd7243e46645c3e0db6e143fafa3351625b
merge-tree exit=0
```

零冲突。main 若在合并前前进：可能冲突面只在共享追加型文件（若别的分支也动 `docs/install.md` 同一小节或 `test/manifest-versions.test.mjs` 尾部）。届时重新预演并以重新预演结果为准；两边都是追加时保留双方。

## 8. 回滚

- 合并前：丢弃分支即可（无副作用）。
- 合并后：`git revert -m 1 <merge sha>` 一次还原两批；或分别 revert `7494ac6`（B-P2-1）、`d741c85`（B-P2-2）与 `b2248b9`（修复轮；单独 revert 修复轮会回到 Critic 前的状态，不建议）。单批回滚互不依赖。
- 无数据、无迁移、无发布面动作需要回滚。

## 9. 上线注意

- 版本号不 bump（0.2.3 未发版）；下次发版时 `manifest-versions.test.mjs` 会要求 `.agents/plugins/marketplace.json` 的 version 随 package.json 一起改（本分支已加守卫）。
- 站点：docs 正文（install.md/en）是站点内容源 → 合并后按需 `cd site && npm run build && node scripts/verify-static.mjs` 与 gh-pages 重建（视觉/信息架构无变化，属内容更新）。注意：主工作区 `site/node_modules` 当前为空目录（0 项），重建前需先 `cd site && npm ci`。
- Actions 仍禁：无 CI 实跑，全部验证本地完成。
- 4 条渠道命令原文取 demolab README（2026-12-24）——若要给外部用户当权威指引，建议发版前用对应 CLI `--help` 复核（见 §10）。

## 10. 已知限制

- Codex / Cursor / Antigravity / Context7 的命令写法来自 demolab README（Google Gemini 团队，main @ `19edd06`），本机无对应 CLI，未实机复验；文档内已加「以各平台当版文档为准」兜底句。Claude Code 两条与 `plugins/100x/README.md` 一致（仓库内既有）。
- **Codex 插件名歧义（Critic F5）**：仓库内插件名有两种（`.codex-plugin/plugin.json` 与根 `plugin.json` 为 `100x-engineer-skill`；`.claude-plugin/marketplace.json` 条名为 `100x-engineer`）。文档按 codex 读 `.codex-plugin/plugin.json` 的假设写 `codex plugin add 100x-engineer-skill@100x-engineer-skill`；若实机不认，备用写法 `100x-engineer@100x-engineer-skill`。发版前用 `codex plugin --help` 核对一次。
- `.agents/plugins/marketplace.json` 的 schema 无官方文档可查，结构照 demolab 同名文件（`policy.installation: AVAILABLE`、`policy.authentication: ON_INSTALL`、`category: "Developer Tools"`——category 是 demolab 原值，同仓其它清单用 Productivity/workflow，AGY 是否枚举未验证）；`source.path` 已按仓库规则改指 `./plugins/100x`（demolab 因根目录只有 skills 才写 `./`，100x 根目录有 `bin/`，contributing.md 明文点过这个坑）。
- `lib/review.mjs` 第 9 条为 judge prompt 文本变更：judge 输出会开始报「template tells」类 minor finding，对既有 judge 流程属增量噪音容忍项（严重度词 `minor` 与 SEVERITIES 词表一致）。
- B-P2-3 未进代码：像素对比度检查仍为仅参考设计 + 实验脚本（`%TEMP%` 易失）。
- `docs/harnesses.md:48` Antigravity 行「没有出处说明」本次**未动**（call 列指技能调用形式，`agy plugin install` 是插件安装，不是调用形式，故未改 apps.mjs）。Grok 安装命令未列（不在 B0 批准范围；清单句已含 `.grok-plugin/`）。
