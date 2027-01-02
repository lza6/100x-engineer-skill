# audit-history.md — 审计 / 审查历史

> 最近更新：2026-12-28。只记事实与证据，不记推理过程。

## 2026-12-28 · VIBE 文档站（site/）全流程

| 轮次 | 对象（commit） | 类型 | 结论 | 处理 |
|---|---|---|---|---|
| P0–P6 构建 | `3dd5b63` | 自建 + 自验 | 42 路由双语站上线 | 见计划书 §11–§17 |
| 独立审查 R1 | `3dd5b63` | 只读子代理 | Request Changes（7 项） | 修 `9b556b2`（built-with 截图 404、hreflang 对、heading 顺序、pages.yml 守卫、E2E 弱断言等） |
| 独立审查 R2 | `9b556b2` | 只读子代理 | **Approve** | evidence 文本残留 1236→1248 |
| CI 回归 | `76340f3` | scorecard | Vulnerabilities 0（astro 5.18.2 13 OSV） | 升 astro 7.5.3 + overrides，audit 0 |
| 处刑审查 | `2009bb8` | 对抗式审查 | ⚠️ 修了再上（D-01…D-14） | 修 `51b8a5b`（axe 全 42 路由/任务列表→☑、three 延迟、GROUPS 守卫、移动端 details 导航、stats 计算、playwright devDep、lighthouse、lock npmjs 等） |
| 独立审查 R3 | `51b8a5b` | 只读子代理 | Request Changes（1×P2 + 4×P3） | 修 `e9e103d`（hasH2 按整篇判定、heading 跳级门禁、移动端展开态 axe、`<=820`、README.en 行） |
| 独立审查 R3 复核 | `e9e103d` | 同一只读子代理 | **Approve** | 无新发现 |
| 收菜轮（阶段 6–7） | `5f8b34f` 之后 | 主控 | 补齐 `.agent/` 资产、HTML 变更报告、Agent 搜实践 backlog | 见 `reports/change-report-2026-12-28.html` |

## 并发会话（v0.2.1 台账/README 批次，同一工作树）

- `0d35061`、`dbdf108`、`6889fa0` 等：ledger 清零、README spec 对齐、`verify` 子命令（spawnShell / killTree）、verify-ui-deep 深审（7 页 149 个去重可见链接）。审计结论见其 `evidence/P1-*.json`、`evidence/ui-deep-review.md`。
- 处刑审查修复 `68f20a1`（D-01..D-04）：msg-copies 句子 amend、数字对齐（1278/1270、1225 fast、6、16）、readme-spec 顺序断言、runRow 超时杀树 + POSIX SIGINT 转发；独立复审 R1 Request Changes → 修 → R2 **Approve**（`evidence/REVIEW.md`、`evidence/D-FIX.json`）。
- UI 深审：`evidence/ui-deep-review.{json,md}`（e9e103d 7 页 149 个去重可见链接 0 失败，mobileNav 开合 ok）；`1dd627c` 记 CI 结果（macos runner 容量 → ci-green 红，其余全绿）。

## 2026-12-28 · 计划文档闭环审计与清理（提示词 §10）

- 扫描 `*.md` → 计划类候选 5 份（2 份指南 + 1 份收官报告 + 2 份 tasks 日志）；任务台账见 `reports/plan-doc-audit-2026-12-28.md`。
- 判定：VIBE 指南 25 项、下一步改进指南 12 项 → 已闭环 36、阻塞 1（P3-002 bakeoff）；另有 4 项限制/需用户决策（Q6 统计账号、Search Console、BASE 硬编码、astro check）；无伪闭环/未闭环。
- 用户 2026-12-28 AskUserQuestion 拍板「归档并删除全部」→ 5 份归档到 `docs/archive/plans/20261228/`（`archive-manifest.md`，cmp 一致），删除原文件与空目录（`计划书/`、`tasks/`、`docs/计划书/`）；活引用改 archive 路径。

## 2026-12-28 · 第四轮（v0.2.2 证据强度与 CI 治理）执行与审查

- 独立审查（只读子代理，审 `4929e8d..27b6f04`）：**Request Changes** —— P2-103 的 step 级 `if` 无效（被跳过的步骤仍要 macOS runner 起 job；run 52331493734 的 macos-latest 22 steps 为空、cancelled）；`evidence/P2-101.json` 数字错（14→11 条替换；trust-run-notes 0/30→0/4）；§17 与任务文件仍写「仅文档未改代码」。已修：matrix 级 `fromJSON`（PR 只有 ubuntu）、数字更正、§17 与任务文件改写。复验（`08bd35a`）：**Approve**（无 Critical / Required）；3 条 suggestion（workflow_status 计数 11、计划章节指 matrix 方案、守卫改 /^\s+if:/m）已在 `f17568a` 补齐。
- CI 27b6f04（run 52331493734）：ubuntu 22/24、windows 22、lint、skill-lint、scorecard、coderabbit success；macos-latest 22 cancelled、24 success → ci-green failure（fork 容量，环境）；pages / audit-status / scorecard workflow success。

## 2026-12-29 · v0.2.2 后处刑审查修复 + gh-pages 部署 + 复审（终局审计）

- 处刑审查（模式 A）裁定「修了再上」：D-01(P0) install 页 v0.2.2 URL 404、D-02(P1) Actions 被禁、D-03(P1) 08bd35a 后无复审、D-04..D-07(P2)。
- 修复：`49c0cdc`（lza6 host + install-pin 9 测试 + evidence 计数 + 过期文字）；`d2d73a3`（gh-pages legacy 部署 → live 0.2.2；verify-online 59/59；ui-deep 149/149）；`457f0e1`（复审 R1 的 4 条）；`1786c48`（R2 Approve 回填 + 指南 §0.8）。
- 复审：只读 reviewer 审 `08bd35a..HEAD`：R1 Request Changes → R2 Approve（`evidence/REVIEW-postrelease.md`）。
- 终局审计：陌生人走查（v0.2.2 tarball → 沙箱 HOME：install ok 24 events，doctor 26 项 22 ok / 4 warn 沙箱预期）；变更报告 `reports/change-report-2026-12-29.html`（8 题自测 8/8）；`.agent/skills/release-checklist.md` 更新。
- 阻塞：Actions 被 GitHub 禁用（dispatch 422）→ CI/attestation 仍缺；v0.3.0 bakeoff 需 Cursor 登录。

## 2026-12-29 终局 · 计划文档闭环审计（§10）

- 扫描 127 个 *.md；计划/指南类：指南 `docs/计划书/下一步改进指南.md`、`tasks/riper5_20261228_203811.md`、`tasks/weekly.md`、`reports/plan-doc-audit-2026-12-28.md`（报告）、`docs/archive/plans/20261228/`（已归档）。
- 指南台账：已闭环 P2-101..105 / D-01..07（D-02 部分）/ Q1..Q6 / ACC-101..108；未闭环 P3-101（阻塞）、P3-103/104（未排期）、P3-105（待用户）、ACC-109（阻塞）、ACC-110（部分，attestation 缺）。
- 结论：不可归档删除，保留；无删除动作。报告 `reports/plan-doc-audit-2026-12-29.md`；指南 §0.4 / §0.5 stale 订正。

## 2026-12-30 · 用户拍板：指南归档 + 删除

- `docs/计划书/下一步改进指南.md` → `docs/archive/plans/20261230/下一步改进指南.md`（cmp 一致，sha256 16aeec40…）+ `archive-manifest.md`；删除原文件与空的 `docs/计划书/`。
- 未闭环 4 条 P3（P3-101 阻塞、P3-103/P3-104 未排期、P3-105 待用户）继续由 `project_specs.md:89-94` 追踪；`project_specs.md` 两处引用改指归档路径；历史记录保持原样。

## 2026-12-31 · 去原作者化（abf17ad）与主控终局审计轮（658fcdb）

- 背景：用户 2026-12-30 要求「MD 文档去掉原作者信息（MIT，已迭代成自己的）+ 写清用户更新技能的命令与给 AI 的提示词」。上一轮产出 `abf17ad`（135 文件）；本轮按主控提示词做全量审计。
- 独立审查（只读子代理，审 abf17ad + 工作树)：Round 1 **Request Changes**——Critical：更新包副本的更新流程（PATH 上的旧副本 `install --copy` 静默 unchanged；npm 全局 `install` 报 Not finished. 且 doctor 全 fail）；claude-plugin `AUTHOR_NAME` 仍是原作者；Required：CONTRIBUTING 残留 `scripts/trust-badges.mjs --check`；`scripts/sponsors-status.mjs` + audit-status 工作流仍抓原作者 sponsors。→ 修复 → Round 2 **Approve**（3 条 Suggestion 中 2 条已采纳）。
- 本轮自查找出并修复：site `verify-static` heading-jump（docs/install 新增 `## 更新` 触发 normalizeHeadingLevels 失效 → 全节标题降一级 `###/####`）；site e2e 写死 `19 docs`（→ 动态取 manifest，18）；verify-online 写死 sitemap 42/84（→ 40/80）；CONTRIBUTING 与 docs/contributing 的 NOTICE.md 提及；`docs/judge-commands` upstream 残留；plugin README 锚点 `#install-a-pinned-release`（zh 页不存在 → 改中文锚点）；13→14 技能计数；ZIP 安装说明。
- 收敛：`npm run trust` 现状 FAIL（audit-status：skills.sh 无 lza6 审计 26 problems；scorecard remote：CI-Tests -1 / SAST 0）——policy source/repo 改 lza6 后的诚实状态，记 known-issues。
- 部署：gh-pages `9ed0193` → `c6f68ca`（site/dist 重建，40 路由/41 html/1800 内链）；verify-online 59/59。

## 2026-12-31 第二轮 · 终极提示词：v0.2.3 发版 + 计划文档审计（536556c, 640285e, tag v0.2.3）

- 用户投喂《主控代理终极提示词》（§10 计划文档清理 + §13 发版）。按事实基线→计划审计→发版→验证→部署→报告→记忆推进。
- 计划文档审计 `reports/plan-doc-audit-2026-12-31.md`：135 已跟踪 md 扫描；候选仅 `tasks/riper5_20261228_203811.md`、`tasks/weekly.md`（仍含 P3-101 阻塞 / P3-103 / P3-104 未排期 / P3-105 待用户 / ACC-109 / ACC-110 部分）→ 不可删，保留；archive 未动；未跟踪的外会话 `*参考的结果计划指南.md` 不处理。无归档/删除动作。
- v0.2.3 发版：bump 0.2.2→0.2.3（43 文件：package/lock/7 manifest/release.svg/README+en badge/install(.en)；stamp 14 skills；plugin 重建）=536556c；WSL Ubuntu Node 22.23.2 npm 10.9.8 `git archive HEAD | tar -x` + `npm pack --ignore-scripts` → tgz 685631 B sha256 567309bcb02166c62bab5b97bd7f0bfa9609b6a85ff14469e535b9638b90743c；install(.en) 3 处换 sha = 640285e；tag v0.2.3 @640285e；gh release create（tgz + SHA256SUMS + notes，无 attestation：Actions 禁）。
- 独立 reviewer（只读，审 186e946..640285e）→ **Approve**（无 Critical/Required；建议的 tag/release/gh-pages 随后完成）。
- gh-pages c6f68ca→c44ba4b（site/dist 重建，41 html/40 routes）；verify-online 59/59；线上 install 页 0.2.3 + 新 sha。
- 环境事件：site/node_modules 与根 node_modules 被清空（并发会话？）→ `npm ci` 重装（root `npm ci --ignore-scripts`）。
- 回归：全量 fast 首跑 1255/1201/1 fail——`naming-guard` 守卫抓到上轮 `.agent/memory/change-index.md` 里写了该 legacy 名字 → 改写该行 → 守卫 3/3 → 全量重跑（见 tested-scope）。

## 2026-12-31 第三轮 · 合并 feat/remove-cursor-module（870bc4c）

- 用户指令「把这个分支合并清楚」→ 以 main `0aaa773` 为底 `git merge --no-ff feat/remove-cursor-module`；合并前把未跟踪 `分支对接合并/`（旧 README + 3 份其他分支文档）备份移出（合并会写 README.md），合并后放回 3 份未跟踪文档。
- 11 冲突按对接文档 §7 解决：`index.mjs` 保留双方删除（29 命令）；`test/package.test.mjs` need 取两边删（无 evals、无 docs/upstream.md）；bakeoff 两个 SKILL `git rm`；README(.en)/`readme.spec.json`（modes 块取分支）/design(.en)/SECURITY(.en) 以 main 为底重放分支删除或改写（SECURITY 网络段取分支版 browsers 行，无 helper/upstream 行）。
- 门禁：fast **1099 tests / 1048 pass / 0 fail / 51 skip**（876 s）；eslint 0；validate --prose ok；verify status exit 0；plugin/harnesses/readme-message/vendor/validate-spec ok；site build 41 html/40 routes；verify-static ok；verify-e2e 40/40（截图已还原）；gh-pages `c44ba4b`→`cc9597a`，verify-online 59/59；main `0aaa773`→`870bc4c` 已 push。
- 收尾：worktree `Desktop/100x/.worktrees/remove-cursor-module` 移除、本地分支 `feat/remove-cursor-module` 删除（已合并，可用 merge commit 回溯）。未发版（合并树仍 0.2.3；要发须 bump 0.2.4）。

## 2026-12-31 第四轮 · 合并 feat/skill-writing-guide（fddb6b8）

- 用户指令「把这个分支合并清楚并且清理清楚」→ 以 main `e1db3a1` 为底 `git merge --no-ff feat/skill-writing-guide`（6 commits `d1a7a7e..df516fa`：5 条写作口径、`.agent/memory/index.md`、cookbook + glossary 双语页（路由 40→44）、install 标题跳级修复、站点门禁计数按 manifest 动态化）。
- 4 冲突解决：`docs/install.md` / `docs/install.en.md` 取 main 侧（保留 PowerShell 安装块与 doctor 注记，分支侧该 hunk 为空）；`site/scripts/verify-e2e.mjs` 两处取分支的 `EXPECTED_DOCS`（manifest 推导）并删 main 的 `DOC_COUNT`；`site/scripts/verify-online.mjs` 取分支的动态 `EXPECTED_ROUTES`。
- 门禁：fast **1099 tests / 1048 pass / 0 fail / 51 skip**；eslint 0；validate/--prose ok；validate-spec 13 skills ok；stamp-skills/harnesses-docs/readme-message/vendor-companions/build-claude-plugin ok；verify status exit 0；site build 45 pages；verify-static 44 routes/45 html/2174 links ok；verify-e2e 40/40（截图已还原）；main `e1db3a1`→`fddb6b8` 已 push；gh-pages `cc9597a`→`6421032`，verify-online 59/59（44 locs / 88 alternates）。
- 收尾：worktree `Desktop/100x/.worktrees/skill-writing-guide` 移除、本地分支 `feat/skill-writing-guide` 删除；未发版（合并树仍 0.2.3）。

## 2026-12-31 第五轮 · 六分支收拢（终极主控提示词多分支轮）

- 用户投喂《终极主控代理提示词》→ 把 6 个本地 worktree 分支逐个 `--no-ff` 并入 main（起点 `50e97f0`）：
  - `feat/agentic-benchmark` → `87183dd`（0 冲突；evals/agentic、shortcut-debt、ci selftest）
  - `feat/benchmark-mattpocock` → `b136ffb`（3 冲突：verify/ledger.tsv 取 main；verify/history.tsv 时间序 union；分支对接合并/README.md 取 main 的 10 章版；删掉随分支带回来的 2 个 bakeoff agents/openai.yaml）
  - verify 10 条 stale 行逐条 `verify run` + `sync` → `f7b8fb0`（5 条 review.mjs 行来自本次合并；5 条继承自 remove-cursor-module 轮的 audit-*×3、badge-*、skill-frontmatter-keys-own —— 上一轮的 `verify status | tail` 吞了退出码，误报 exit 0）
  - `feat/qmd-benchmark` → `444ecb1`（CHANGELOG add/add：合并双方 Unreleased；补 `## [0.2.3] - 2026-12-31` 段让 release-check 通过）
  - `feat/karpathy-benchmark` → `fa7126f`（sync-content 两行合成：core + anti-patterns、reference 取 main 无 upstream；bakeoff 双 SKILL 保持删除）
  - `feat/gbrain-doc-contracts` → `d47e348`（sync-content reference 加 troubleshooting）→ `0d23e0e` 修语义漂移（`helper run` / `eval bakeoff` / `review-verify` 已随 remove-cursor-module 删掉，退出码表与排障页改成现状：2 = `verify cover`，无 3）
  - verify page-matches-table run+sync → `f01888d`
  - `ecc-audit` → `2a669eb`（CHANGELOG 并入 ecc 本轮 2 条；project_specs 取 main 行 + ecc 清理后的仓库行；history 时间序 union）→ `7fa6122` 隐私清洗（no-personal-paths 守卫在合并树拦红：5 份 tracked 交接文档 + Agent工具链指南含本机用户名 → `<name>` 占位）
- 门禁（合并后全绿）：fast **1123 tests / 1070 pass / 0 fail / 53 skip**（691 s）；eslint 0；validate / --prose ok；validate-spec 13 skills ok；verify status **109 holds, 0 stale, exit 0**；release-check ok（0.2.3 条目）；site build 49 pages / **48 routes** / 49 html / 2590 内链 ok；verify-e2e 40/40（22 docs，截图已还原）；gh-pages `6421032`→`73541c2`，verify-online 59/59（48 locs / 96 alternates）。
- 收尾：6 个 worktree 与本地分支删除；3 份未跟踪对接文档纳入 main（已清洗本机用户名）；新技能 `.agent/skills/git-branch-consolidation.md`。未发版（合并树仍 0.2.3）。
- 追补（gbrain 分支复核时发现）：`site/scripts/sync-content.mjs` 的 troubleshooting 站点描述仍写「命令以 2、3 退出时」——exit 3 已随 `helper run` 删除 → `18fe191` 改成「以 2 退出」/「exits 2.」；site 重建 49 pages / 48 routes ok，gh-pages `73541c2`→`223563a`，verify-online 59/59，线上描述抽查为新文本。

## 2027-01-01 · 01-01 四波合并收尾（graphify-gap-batch / nanomuse-audit / context-budget-gate / instructor-gap-batch）+ E2E 收口

- `feat/graphify-gap-batch` → merge `fb2a6e2`（8 文件 +280，无冲突）；对接文档 `10fc713`；新测试 2/2、validate --prose ok、eslint 0、site verify-static 48 routes / 49 html / 2590 links ok、verify status exit 0；worktree 与分支已删。
- `feat/nanomuse-audit` → merge `05cd2c6`（14 文件 +425/−3）；合并后 site build 挂 sync-content 守卫（新增单语 `docs/release-notes-template.md` 未登记 GROUPS）→ `32d6e0d`（NOT_SITE_DOCS 豁免）→ 49 页 + verify-static ok；对接文档 `8b21bc5` 标已合并、`5e4d5c8` 记修复；worktree 与分支已删。两波合并后站点合并重建一次：gh-pages `e82fa10`（main `5e4d5c8`）。
- `feat/context-budget-gate` → merge `f8549f3`（22 文件 +1044/−18，无冲突；`docs/contributing(.en).md` 自动合并，两侧改动都留）；合并后门禁 test:fast **1133 tests / 1080 pass / 0 fail / 53 skip**、eslint 0、validate + --prose ok、readme-message / harnesses-docs / evals selftest ok、no-personal-paths 3/3；gh-pages `89e72e7`，verify-online 59/59；对接文档 `fa80e22`、gh-pages 记录 `cfdb8f2`；worktree 与分支已删。
- `feat/instructor-gap-batch` → merge `df57daf`（11 文件 +826/−9；唯一冲突 `CHANGELOG.md` 两全：main 6 条在前 + 分支 2 条接后）；合并后 verify status 见 1 行 stale `release-dispatch`（nanomuse 波 `d9546e9` 改 `.github/workflows/release.yml`）→ `verify run` + `sync`（`03da7d2`）→ exit 0；门禁 定向 51/51、test:fast **1154 tests / 1101 pass / 0 fail / 53 skip**、eslint 0、validate --prose ok、skill-lint ok、readme-message / harnesses-docs / evals selftest ok；gh-pages `c212a9f`，verify-online 59/59；对接文档 `8d8299f`、gh-pages 记录 `b98ec31`；worktree 与分支已删。
- 收尾（终极主控提示词轮，2027-01-01）：CHANGELOG `[Unreleased]` 补上下文预算门禁条目（context-budget-gate 合并文档 §9 建议，合并时未落）；`npm run test:changed` 实跑 15/15（CHANGELOG 改动 → 3 个全仓扫描测试）；site build 49 页 + verify-static ok、**verify-e2e 40/40**（截图已还原）、**verify-load 1992 QPS / p95 17.15 ms / 0 errors**（本地 127.0.0.1，并发 20 × 5 s；同日复跑 1855–2015 QPS，随并行负载浮动）；release-check ok、validate --prose ok、verify status exit 0；只读 reviewer 子代理 **R1 Request Changes**（1 BLOCKER：本行曾写 APPROVE 而引用的 evidence 仍是占位；SUGGESTION：设计品味 §6 历史表缺标注；NOTE：verify-*.txt 日志过期等）→ 逐条修复（review 记录回填 `evidence/V23-merge-closeout.json`、§6 加历史标注、verify-static/e2e/load 日志刷新、tested-scope 不再点名命名守卫测试文件后 51/51）→ **R2 Approve**（`evidence/V23-merge-closeout.json` review 字段）。
- 环境（不变）：Actions 被 GitHub 禁用（push 不建 run，最后 run 停 2026-12-28T17:21Z）→ 站点四波均由 gh-pages 分支手动重建 + verify-online；CI 恢复由 owner 在 Settings 操作。未发版（main 仍 0.2.3；`[Unreleased]` 累积四波条目，随下一个版本走）。

## 2027-01-01 · 计划文档闭环审计与清理（终极提示词 §10）

- 报告 `reports/plan-doc-audit-2027-01-01.md`；扫描 164 个已跟踪 md（排除 archive/i18n/site/vendor/plugins/graft；计数须 `core.quotepath=false`）+ 根目录 17 份指南（1 tracked `Agent工具链…` + 16 untracked）。
- 归档 + 删除：本会话两份已全部闭环的任务指南 `设计品味参考的结果计划指南.md`（Task Graph 14/14 DONE，merge `f8549f3`）、`结构化输出参考的结果计划指南.md`（全部 DONE，merge `df57daf`）→ `docs/archive/plans/20270101/`（副本，本机用户名 scrub 成 `<name>` 3+2 处，diff 仅 scrub）+ `archive-manifest.md`；根目录原件已删（untracked）。
- 保留：`tasks/riper5_20261228_203811.md` / `tasks/weekly.md`（未闭环：P3-101 阻塞、P3-103/P3-104 未排期、P3-105 待用户、ACC-110 部分）；外会话余 15 份根目录指南（1 tracked + 14 untracked）不读不改不删；已归档 20261228/20261230 抽查无改动；无活引用需改（命中的都是历史记录）。
- 门禁：validate --prose ok；守卫 6/6；`npm run test:changed` 312 tests / 307 pass / 0 fail / 5 skip；verify status exit 0。reviewer 三轮：R1 Request Changes（报告正文点名命名守卫测试文件自踩守卫；tracked md 计数 169→164 为 quotepath 假象；review 字段引用先于存在；`Agent工具链` 实为 tracked 误记 untracked；manifest 回写用户名）→ 逐条修复 → R2 Request Changes（报告/evidence 还写 305 pass，应为 307）→ 修 → **R3 Approve**（`evidence/V24-plan-doc-audit.json` review 字段）。
- 提交 `docs(plans): archive and remove the two closed 2027-01-01 guides`。

## 2027-01-01 · 合并 feat/eval-artifact-metrics（x100 产物字段）

- merge `df7aad6`（父 `916463f` + `05ad27d`；9 文件 +493/−3；预演对 main `916463f` 树 `c661ec6f` exit 0 零冲突；`CHANGELOG.md` 自动合并，x100 条目落在 `[Unreleased] → ### 新增` 首位）。分支 4 提交：`54e3d7c`（x100 字段：run.mjs/score.mjs/test/README/CHANGELOG）→ `8c1b0ad`（P2A 探针 evidence + P3A install 边界自查）→ `c668f8f`/`05ad27d`（对接文档）。探针实证：1 次真实 100x 臂 run pass 隐藏检查但工作区无 `.100x/`——「带 /100x ≠ 走了 100x 流程」。
- 合并后门禁：selftest ok；`test/agentic-benchmark.test.mjs` 6/6；eslint 0；validate --prose ok；`npm run test:fast` **1155 tests / 1102 pass / 0 fail / 53 skipped**（293.6 s，exit 0）。
- 清理：worktree `.worktrees/feat-eval-artifact-metrics` 已删（node_modules junction 先拆）；分支已删（was `05ad27d`）；gh-pages 仍 `c212a9f`（无站点同步内容变化，不重建）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `深度研究参考的结果计划指南.md` 批次表/Next Gate 补「已合并」。

## 2027-01-01 · 合并 feat/hexstrike-mcp（100x mcp stdio 服务器）

- merge `f61f82a`（父 `8f80c35` + `365ee98`；20 文件 +838/−4；唯一冲突 `CHANGELOG.md` 按 §7 两全：main 的 evals/agentic 行在前 + 本分支 100x mcp 行接后；预演树 `c7872b2b` exit 1）。分支 8 提交 `d82f291`→`365ee98`：`100x mcp` stdio MCP 服务器（5 只读工具 status/doctor/validate/verify_status/verify_gaps + --config + 技能注记）、官方 @modelcontextprotocol/sdk 1.32.3 客户端 e2e 证据（`evidence/mcp-sdk-e2e.{json,txt}`）、verify 台账 2 行（mcp-envelope-per-call）。
- 合并后门禁：validate + --prose ok；定向 mcp/help/validate/claude-plugin/no-personal-paths **64/64**；eslint 0；test:fast **1169 tests / 1116 pass / 0 fail / 53 skipped**（234.2 s，exit 0）；verify status exit 0（110 holds + 5 waived，0 stale）。
- 站点：docs/cli(.en).md 改动 → site build 49 页 + verify-static ok → gh-pages `c212a9f`→`f363c58`（首页 commands 29→30、test files 94→95、docs/cli 两页）→ verify-online **59/59**。
- 清理：worktree `Desktop/100x/.worktrees/hexstrike-mcp` 已删（junction 先拆）；分支已删（was `365ee98`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `HexStrike参考的结果计划指南.md` 批次表/Next Gate 补「已合并」。

## 2027-01-01 · 合并 feat/pstack-gap-batch（CI 安全门 + SessionStart 钩子 + 术语表）

- merge `d4d2a05`（父 `efed4e2` + `e3716db`；28 文件 +1587/−42；3 冲突按 §7.6 两边行都留：CHANGELOG.md（main 2 条 + 分支 4 条）、verify/ledger.tsv、verify/history.tsv；预演树 `7c9652f2` exit 1）。分支 10 提交 `917323f`→`e3716db`：CI 安全三门（gitleaks 8.30.1 全史扫 / dependency-review v5.0.1 / actionlint 1.7.12 进 ci.yml + ci-green）、`100x install --also claude` 的 SessionStart 路由钩子（lib/claude-hook.mjs 合并 ~/.claude/settings.json、幂等、uninstall 精确摘除）、两条形式纪律（principles 引用纪律 + SKILL 跳过留痕）、CONTEXT.md 维护者术语表；verify 台账 claude-hook-merge 行 + red/mutation。
- 合并后门禁：定向 78/78；validate + --prose ok；eslint 0；verify status exit 0（111 holds + 5 waived，0 stale）；全量 test:fast **1186/1133/0/53**（459.5 s）。首跑撞内存压力 OOM（9 例 134/空输出）→ 隔离复跑 104/0 → 干净重跑 0 fail。
- 站点：docs/contributing + docs/install 改动 → build 49 页 ok → gh-pages `f363c58`→`b5d3345`（首页 test files 95→96）→ verify-online 59/59。
- 清理：worktree `.worktrees/feat-pstack-gap-batch` 已删（junction 先拆）；分支已删（was `e3716db`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `pstack参考的结果计划指南.md` 已补「已合并」。

## 2027-01-01 · 合并 feat/security-audit-mode（100x-audit 安全审计模式）

- merge `317ad35`（父 `63f4745` + `1835213`；59 文件 +2333/−90；5 冲突按 §7 合成：docs/design{,.en}.md、evals/agentic/README.md、lib/commands/index.mjs（→ …, validate, audit, mcp）、test/agentic-benchmark.test.mjs（三条断言共存）；预演树 `e44d2976` exit 1）。分支 10 提交 `5da3a4a`→`1835213`：判官安全判据边界+影响契约 + `Ruled out` 段、`100x-audit` 模式（`100x audit plan|check|ask|report` + `review-call/--audit` + skills/100x-audit + cook 第 8 步、14 技能）、evals 第三轮 5 任务×3 臂×3 次 30 run（$26.24）、README 成本实测标定。
- 合并后才现形：`skills/100x/SKILL.md` body ≈ 5040 tokens 超 5000（分支 audit 行 + hexstrike MCP bullet + pstack skipped 行叠加）→ `5516b50` 裁三行 + 重建 plugins → validate ok；另 6 行台账（review 波）因分支改 lib/review.mjs/voice.test 而 stale → 逐行 run+sync → `d07ecbb`。
- 合并后门禁：validate + --prose ok；validate:spec 14 技能 ok；plugin --check current；eslint 0；定向 95 pass/0 fail/1 skip；test:fast **1205/1152/0/53**（382.3 s）；verify status exit 0（111 holds + 5 waived，0 stale）。
- 站点：README + docs 改动 → build 49 页 ok → gh-pages `b5d3345`→`fd8ba29`（skills 13→14、commands 30→31、test files 96→97）→ verify-online 59/59。
- 清理：worktree `Desktop/100x/.worktrees/security-audit-mode` 已删（junction 先拆）；分支已删（was `1835213`）；`~/.claude/skills/100x-audit` 改链主仓；%TEMP% 残留（x100-audit-bin、audit-e2e*、agentic-*）已清；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `安全审计参考的结果计划指南.md` 已补「已合并」。

## 2027-01-01 · 合并 feat/write-denied-hint（不可写报错指路 + Claude Code 沙箱适配）

- merge `d18146e`（父 `d4ff32d` + `d017cbe`；5 文件 +356/−3；预演对 main `d4ff32d` 树 `6bfcf0e3` exit 0 零冲突）。分支 5 提交 `33d7d13`→`d017cbe`：`lib/errors.mjs` 报错分流（own 目录 → `X100_HOME` 逃生口；`CODEX_SANDBOX` → 沙箱归因 + 终端重跑；其余不变）+ `package-copy.mjs:193` `{ wayOut: false }` + errors 测试 4→12 例 + CHANGELOG；Critic 2 轮（Request Changes → Approve）。
- 合并后追加（用户要求适配 Claude Code CLI）：`b935e19`——`sandboxHost()`：`CODEX_SANDBOX` → Codex；`CLAUDECODE` / `CLAUDE_CODE_SANDBOXED` → Claude Code；双置位 Codex 胜。errors 测试 12→15 例（+3；withEnv 默认剥 CLAUDECODE/CLAUDE_CODE_SANDBOXED 防会话串味）；CHANGELOG 同步。
- 合并后门禁：validate + --prose ok；eslint 0；errors 15/15；readme-message --check ok；test:fast 首轮 1216/1161/2 fail/53——2 fail 同根因 = 对接文档示例路径的占位用户名写作单个 `x`（`C:\Users\<x>\…`，不在 no-personal-paths 白名单 `example/me/user/you/…` 里）+ test-select `--run` 用例下游→ 占位用户名 4 处改 `x`→`you`（`C:\Users\<x>\` → `C:\Users\you\`）→ 两文件 16/16 → 全量复跑 **1216 tests / 1163 pass / 0 fail / 53 skip**（404.8 s，exit 0）。
- 台账 resync：合并后首跑 `verify status` exit 1 → `lib/package-copy.mjs:193` 让 13 行 install-lifecycle 台账 stale；`verify/lifecycle.mjs` 自述 POSIX 检查（Windows 上 sh launcher 结构性 fail）→ WSL（Ubuntu / node 22.23.2）满量搜索 **1884 步 78.4 s，0 失败**（1482 状态 / 108 次 doctor）→ 13 行 `verify run` + `verify sync --note` → `b29f93f` → `verify status` exit 0（111 holds + 5 waived，0 stale）。
- 清理：worktree `.worktrees/feat-write-denied-hint` 已删（junction 先拆）；分支已删（was `d017cbe`）；gh-pages 不重建（无站点同步内容变化）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `设计品味参考的结果计划指南.md` 已补「已合并」。

## 2027-01-02 · 合并 feat/compound-eval-isolation（评测隔离 + 技能评测骨架 + 技能指南 + 贡献契约）

- merge `75d4390`（父 `01c9aed` + `277422c`；35 文件 +2398/−40；预演对 main `01c9aed` 树 `288d59e7` exit 0 零冲突；`skills/`、`plugins/` 零 diff）。分支 11 提交 `1c520b2`→`277422c`：claude runner 隔离（`--setting-sources project,local`、`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`、清父会话标记、settings env 透传、技能 staging、srcLoc 不计 `.claude/`；`AGENTIC_CLAUDE_SETTING_SOURCES` 回旧口径）+ 记录字段（requestedModel/requestedEffort/cliVersion/settingSources/stagedSkills）+ `evals/skill` 行为级评测骨架（lonely-word 场景、selftest）+ `docs/skills/` 14 技能指南页（`scripts/skill-guides.mjs`，`guides:check`）+ `contributing.yaml` 贡献契约 + `.agent/rules.md` §1 第 6 条 durable bar；隔离口径真跑 18 run 全过（≈$12.01，预算 $16.7）。
- 合并后门禁：agentic/skill selftest ok；guides:check 14 技能 ok；validate + --prose ok；定向 25/25；eslint（--ignore-pattern `.worktrees/**`）0（`npm run lint` 的 2 个错仅来自别会话 worktree 临时文件 `.worktrees/feat-bloodwright-engine/test/.tmp/flags-probe.mjs`）；test:fast **1223 / 1170 pass / 0 fail / 53 skip**（335.6 s，exit 0）；verify status exit 0（111 holds + 5 waived，0 stale）。
- 清理：worktree `.worktrees/feat-compound-eval-isolation` 已删；分支已删（was `277422c`）；gh-pages 不重建（未动 site/、README，维持 `302e49e`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Compound参考的结果计划指南.md` 已补「已合并」。

## 2027-01-02 · 合并 feat/startup-budget 与 feat/pack-smoke（OpenSpec 对标两批：CLI 懒加载 + 发版包冒烟）

- merge **`defaab2`**（startup-budget；父 `442a24a` + `628c11a`；11 文件 +300/−18；预演树 `c263c11e` exit 1，冲突 `verify/ledger.tsv` + `verify/history.tsv` 追加型 → main 版 `claude-hook-merge` 行 + 分支 `waived-lib-commands-defs-mjs` 行；history 分支 waive 行按时间序在 main 125 行前）→ merge **`aac4738`**（pack-smoke；父 `defaab2` + `b21fddb`；6 文件 +314/−2；预演树 `87b8edd6` exit 1，冲突 `CHANGELOG.md` → main 5 行在前 + 分支 1 行接后）。startup-budget：`lib/commands/defs.mjs` 静态命令表 + `lib/cli.mjs` 按名懒加载 + `test/startup-modules.test.mjs` 模块预算（help 169→74ms 等）+ waive 行；pack-smoke：`scripts/pack-smoke.mjs`（npm pack → 临装 → bin --version/help/validate）+ 10 测试 + contributing 发布步骤一句。
- 合并后门禁：startup 定向 13/13；pack-smoke 10/10 + 真跑 ok（`pack-smoke ok: 100x-engineer-skill-0.2.3.tgz installs and its bin answers --version (0.2.3), help and validate`）；validate + --prose ok；verify status exit 0（111 holds + 5 waived，0 stale）；eslint（--ignore-pattern `.worktrees/**`）0（`npm run lint` 2 错仍只来自别会话 worktree 临时文件）；全量 test:fast **1239 / 1186 pass / 0 fail / 53 skip**（199.3 s，exit 0；首跑撞系统 OOM `Zone Allocation failed` exit 134 → 隔离复跑 agentic-benchmark 9/9 → 重跑全绿）。
- 并发插曲：合并期间 main checkout 有并发会话未提交改动（「重复纠正的写回口径」5 文件含 CHANGELOG）→ 临时 stash CHANGELOG 后合并、完成后 stash pop 恢复；随后该会话把改动挪到 `feat/brainmaxxing-profile-writeback` 并还原工作树；未提交他人改动。
- 清理：worktree `.worktrees/feat-startup-budget`、`.worktrees/feat-pack-smoke` 已删；分支已删（was `628c11a`、`b21fddb`）；gh-pages 不重建（未动 site/）；未发版（0.2.3）。
- 留痕：两份对接文档标已合并 + §6 合并记录；状态文件 `OpenSpec参考的结果计划指南.md` 已补「已合并」。

## 2027-01-02 · 合并 feat/codex-security-gap-batch（100x-check-skill 第三方技能包审查 + check-skill QA 靶子）

- merge `8f6f3d6`（父 `5a4fc9f` + `f72b2f6`；48 文件 +1358/−38；预演对 main `5a4fc9f` 树 `497d41f6` exit 1，仅 `.agent/rules.md` 头部「最近更新」一行冲突 → 合成一条注记（codex-security 批次 + compound 轮 + §4 提交中文条）；正文自动合并——分支 §2 第 4/5 条与 main §1 第 6 条、§4 第 4 条共存）。分支内容：`100x-check-skill` 新技能（第 15 个；四判定 PASS/REVIEW/BLOCK/INCOMPLETE、五要素 finding、只读不执行）+ 全套登记（路由器表、context-budget、skills-audit-policy、README/spec/en、名单 14→15、4 测试硬编码、plugins 副本）+ `evals/check-skill/` 5 合成靶子 + selftest 11 项 + `evals/routing` 路由评测 + `.agent/rules.md` §2 两条（公共 CLI 面=公共 API、不做投机性防御）。
- 合并后补笔：`162665d` 重生成 docs/skills 指南页（新增 100x-check-skill.md，索引 14→15，compound 合并的指南机制所致）；`bfd0891` verify resync msg-locale（test/voice.test.mjs 技能数硬编码 14→15，verify run pass + sync）。
- 合并后门禁：三套 eval selftest ok；skill-lint / stamp --check / plugin --check ok；validate + --prose ok；定向 133/133（17 文件）；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1239 / 1186 pass / 0 fail / 53 skip**（194.9 s，exit 0）；verify status exit 0（111 holds + 6 waived，0 stale）。
- 站点：build 49 页 + verify-static ok（48 路由 / 2639 内链）→ gh-pages `302e49e`→`f7a5ead` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-codex-security-gap-batch` 已删（junction 先拆）；分支已删（was `f72b2f6`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Codex安全参考的结果计划指南.md` 已补「已合并」。

## 2027-01-02 · 合并 feat/hatchet-gap-batch（100x mcp install + 文档站 llms.txt 与逐页 markdown）

- merge `6667a50`（父 `597e6c3` + `7b43550`；16 文件 +1196/−9；预演对 main `597e6c3` 树 `14130042` exit 1，3 处追加型冲突：`CHANGELOG.md` = main 6 行 + 分支 2 行（`100x mcp install`、llms 副本）；`verify/ledger.tsv` = main 块 + 分支 resync 的 `mcp-envelope-per-call` + 2 新行 `mcp-install-merge`/`llms-covers-docs`；`verify/history.tsv` = main 128 + 分支 28 按时间戳归并 156）。分支 9 提交 `5959d80`→`7b43550`：`100x mcp install [--project]`（写/合并项目 `.mcp.json`，幂等、坏文件不动）、`site/scripts/generate-llms.mjs`（build 产出 `llms.txt` 8 组 44 链接 + 44 篇逐页 md）、`test/mcp.test.mjs` 19 例 + `test/llms.test.mjs` 8 例、台账 2 新行与 red/mutation 文件、docs/cli(.en).md、site/README、CHANGELOG；Critic 两轮（Request Changes → Approve）。
- 合并后补丁 `c16f082`：`lib/commands/defs.mjs:36` 的 mcp summary 跟上 `mcp install` 新文案（startup-budget 合入的静态表 vs 分支改过的模块 summary → startup-modules 守卫 drift；修后 startup-modules + help + mcp 30/30）。
- 合并后门禁：mcp+llms 27/27；validate + --prose ok；plugin --check current；eslint（--ignore-pattern `.worktrees/**`）0（`npm run lint` 2 错仍只来自别会话 worktree 临时文件）；verify status exit 0（113 holds + 6 waived，0 stale）；site build 49 页 + `generate-llms: llms.txt + 44 markdown pages` + verify-static ok（48 路由 / 2639 内链）；全量 test:fast **1252 / 1199 pass / 0 fail / 53 skip**（251.0 s，exit 0；首跑 1 fail = defs drift，修后重跑全绿）。
- 站点：gh-pages `f7a5ead`→`d03de97` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-hatchet-gap-batch` 已删（junction 先拆）；分支已删（was `7b43550`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `工作流引擎参考的结果计划指南.md` 已补「已合并」。

## 2027-01-02 · 合并 feat/rules-sync（100x rules：.agents/rules 编译到 12 个 agent 规则文件）

- merge `78080c8`（父 `6b6789a` + `d7bdeb5`；15 文件 +1015/−7；预演对 main `6b6789a` 树 `80297fd9` exit 1，**8 处冲突**已解：CHANGELOG = main 8 行 + 分支 1 行；docs/cli(.en) = main 的 mcp 行 + 分支 rules 行；docs/design(.en) 命令串 = `…|validate|audit|mcp|rules`；lib/commands/index.mjs = main 新形状 + rules 进 commands；verify/history.tsv = main 168 + 分支 14 按时间戳归并 182；verify/ledger.tsv = main 49 行换 waived-lib-commands-index-mjs amend 版 + 追 rules-sync-manifest 行）。分支 3 提交 `c26f6e4`→`d7bdeb5`：`lib/rules.mjs` + `lib/commands/rules.mjs`（`.agents/rules/*.md` → 12 目标：CLAUDE.md、AGENTS.md、.cursor/rules/100x.mdc 等；manifest `.agents/.rules-manifest.json`；覆盖前备份 `.agents/.backup/<UTC>/`；`rules diff` 漂移 exit 1；拒 symlink/只读/非常规文件；写失败回滚；零依赖）+ `test/rules.test.mjs` 22 例 + 台账行 `rules-sync-manifest`（含 red/mutation）+ docs/cli、docs/design、CHANGELOG；Critic 两轮 Approve。
- 适应 main 新静态表（startup-budget 合并的 defs.mjs）：`lib/commands/defs.mjs` COMMANDS 末尾加 `['rules', 'Compile .agents/rules/ into the rule files of 12 coding agents.', () => import('./rules.mjs')]` + 'Setup and health' 组加 rules（commandNames 31→32）。
- 合并后门禁：rules+help+validate+isolation-law+startup-modules 64/64；validate + --prose ok；plugin --check current；eslint（--ignore-pattern `.worktrees/**`）0（`npm run lint` 2 错仍只来自别会话 worktree 临时文件）；verify status exit 0（114 holds + 6 waived，0 stale）；site build 49 页 + generate-llms 44 篇 + verify-static ok（48 路由 / 2639 内链）；全量 test:fast **1274 / 1221 pass / 0 fail / 53 skip**（157.0 s，exit 0）。
- 站点：gh-pages `d03de97`→`6c89c10` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-rules-sync` 已删（junction 先拆）；分支已删（was `d7bdeb5`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `dot-agents参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/bloodbrowser-gap-batch（MCP 只读注解与 2025-11-25 协议 + Pages e2e 门禁 + 发布一致性）

- merge `bd6ffa2`（父 `b7b63ee` + `198c5d2`；11 文件 +430/−8，含 360 行对接文档；预演对 main `b7b63ee` 树 exit 1，**5 处冲突**已解：`CHANGELOG.md` = main 1 行 + 分支 3 行；`docs/contributing(.en).md` = 步骤 1 取分支版（CHANGELOG 改名句）+ 步骤 2 取 main 版（pack-smoke 句）；`verify/ledger.tsv` 2 块取 main 120 行，分支改的 3 行在合并树重跑；`verify/history.tsv` 按时间戳归并 182+10=192 行）
- 合并后 verify 重跑 4 行 stale（`mcp-envelope-per-call`、`mcp-install-merge`、`release-pin`、`release-dispatch`）→ run + sync → `b94ae4b` → verify status exit 0（114 holds + 6 waived，0 stale）。
- 合并后门禁：mcp+workflows+release-check+startup-modules 46/46；validate + --prose ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1275 / 1222 pass / 0 fail / 53 skip**（首轮 2 fail 来自对接文档 7 处真实用户目录被 `no-personal-paths` 守卫抓到，连带 `test-select --run` → 改 `C:\Users\<name>` 占位后守卫 16/16 + 全量复跑全绿）。
- 站点：gh-pages `6c89c10`→`21b0121` → verify-online 59/59。
- 清理：worktree `Desktop\100x\.worktrees\bloodbrowser-gap-batch` 已删（junction 先拆）；分支已删（was `198c5d2`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `BloodBrowser参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/bloodwright-engine（浏览器引擎层 bloodwright-core 优先 + Playwright 保底；100x browsers 装 bloodwright-core 0.7.1）

- merge `7e60fa6`（父 `5d4a003` + `a320d72`；预演对 main `5d4a003` exit 1，**4 处冲突**已解：`CHANGELOG.md` = main 9 行 + 分支 1 行；`分支对接合并/feat-write-denied-hint对接合并文档.md` = 取 main 的 `you` 占位（分支 b3a1cc7 改成 `<name>`）；`verify/ledger.tsv` 取 main 120 行；`verify/history.tsv` 时间戳归并 186+54=240 行）
- 合并后修复：`b5e1853` 重跑 stamp + build-claude-plugin（codex-security 合入的第 15 个技能 `100x-check-skill` 的 compatibility 句跟上 `bloodwright-core; 100x browsers installs it`）；`4b9dc63` `lib/commands/defs.mjs` 的 browsers summary 跟上模块文案（startup-modules 守卫）；`8b1d0db` verify 重跑 14 行（`mcp-envelope-per-call` + 13 lifecycle；WSL 满量 114/114 hold pass，0 fail）→ 0 stale（114 holds + 6 waived）
- 合并后门禁：定向 68 测；validate + --prose ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site `npm ci --ignore-scripts` 重装后 build + verify-static ok；test:fast **1284 / 1231 pass / 0 fail / 53 skip**
- 站点：gh-pages `21b0121`→`4bf063f` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-bloodwright-engine` 已删；分支已删（was `a320d72`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Bloodwright参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/demolab-p2-batches（安装文档 4 渠道补全 + AGY 市场清单 + judge Template tells 12 项 + 100x shots 像素对比度 weak 检查）

- merge `42e8881`（父 `7cf901b` + `7277171`；20 文件 +1589/−11；预演对 main `7cf901b` exit 1，**3 处冲突**已解：`lib/matrix.mjs` import 块 = 分支的 `collectContrastBoxes` + `pixel-contrast` imports 与 main 的 `INSTALL_HINT`（去 `resolvePlaywright`）+ `resolveEngine` import 合并；`verify/ledger.tsv` 取 main 120 行 + 分支新行 `contrast-on-pixels`；`verify/history.tsv` 时间戳归并 248+20=268 行）
- 合并后 verify 重跑 5 行 stale（`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`；covers 含 `lib/review.mjs`）→ run + sync → `a060506` → verify status exit 0（115 holds + 6 waived，0 stale，含 `contrast-on-pixels`）。
- 合并后门禁：定向 150 测（matrix 31 真浏览器）；validate + --prose ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1305 / 1250 pass / 0 fail / 55 skip**。
- 站点：gh-pages `4bf063f`→`620a71c` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-demolab-p2-batches` 已删（junction 随 worktree 移除，主 checkout node_modules 完好）；分支已删（was `7277171`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `DemoLab参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/brainmaxxing-profile-writeback（重复纠正写回 profile 口径 + settings 准入与修剪）

- merge `bdfb94b`（父 `7894bb1` + `88a8cd9`；6 文件 +189，含 180 行对接文档；预演对 main `7894bb1` exit 1，**1 处冲突**已解：`CHANGELOG.md` = main 3 行 + 分支 1 行）
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale；改的 5 个文本文件不在 covers）。
- 合并后门禁：定向 24 测（context-budget / no-personal-paths / 命名守卫 / startup-modules / help）；validate + --prose ok；harnesses --check ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1305 / 1250 pass / 0 fail / 55 skip**。
- 环境修复：主树 node_modules 被 demolab worktree 移除穿过 junction 清空 → `npm ci` + `site npm ci --ignore-scripts` 重装；本轮 junction 用 `fs.rmdirSync` 先拆再删 worktree（主树 node_modules 66 项 / site 234 项完好）。
- 站点：gh-pages `620a71c`→`23c9a8f` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-brainmaxxing-profile-writeback` 已删；分支已删（was `88a8cd9`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Brainmaxxing参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/entry-docs-guard（100x validate 入口文档守卫：AGENTS.md / .agent/rules.md / CONTEXT.md 体量预算 + 死链检查）

- merge `9ac48ae`（父 `aaa7d34` + `fec400a`；7 文件 +212/−2，含 134 行对接文档；预演对 main `aaa7d34` **exit 0 零冲突**，直接 `--no-ff`）
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale；无 covers `lib/validate.mjs` 的行）。
- 守卫修正：对接文档第 31 行真实用户目录 → `C:\Users\<name>` 占位（`no-personal-paths` 首轮 2 fail + `test-select --run` 连带 → 修后 16/16）。
- 合并后门禁：定向 48 测（validate / context-budget / startup-modules / help）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；site build + verify-static ok；test:fast **1306 / 1251 pass / 0 fail / 55 skip**（208 s 空闲机干净绿，闭环分支 flaky 遗留）。
- 站点：gh-pages `23c9a8f`→`b0f2d23` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-entry-docs-guard` 已删（node_modules junction 先拆，主树 node_modules 66 项完好）；分支已删（was `fec400a`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `NocoBase参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/release-cache-zizmor（release.yml 关 setup-node 包管理器缓存 + ci.yml zizmor 1.34.0 workflow-lint 门）

- merge `f8acd55`（父 `994624d` + `6464b9d`；10 文件 +257/−14，含 195 行对接文档；预演对 main `994624d` exit 1，**4 处冲突**已解：`CHANGELOG.md` = main 1 行 + 分支 1 行；`test/workflows.test.mjs` = 两侧在 release.yml 规则处各追加（main release-check 行 + 分支 setup-node 缓存循环）两边都留、其余自动并合；`verify/ledger.tsv` 两块取 main 121 行；`verify/history.tsv` 时间戳归并 256+8=264 行）
- 合并后 verify 重跑 2 行 stale（`release-pin`、`release-dispatch`；covers 含 `test/workflows.test.mjs` 并集）→ run + sync → `fb7fe5b` → verify status exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 27 测（workflows.test.mjs + trust-ci-scripts.test.mjs）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；site build + verify-static ok；test:fast **1306 / 1251 pass / 0 fail / 55 skip**。
- 站点：gh-pages `b0f2d23`→`aa631dc` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-release-cache-zizmor` 已删（两个 junction 先拆，主树 node_modules 66 项完好）；分支已删（was `6464b9d`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `DSPy参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/cursor-plugins-gap-batch（.cursor-plugin 清单 author 只留官方 schema 允许的键 + manifest 断言 + CHANGELOG）

- merge `c4ed58f`（父 `f9425f5` + `bcefd6d`；4 文件 +153/−2，含 138 行对接文档；预演对 main `f9425f5` **exit 0 零冲突**，直接 `--no-ff`）
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：manifest-versions 4/4；邻接 35 测；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；test:fast **1307 / 1252 pass / 0 fail / 55 skip**。
- 站点：无站点内容变化 → gh-pages 不重建（保持 `aa631dc`）。
- 清理：worktree `.worktrees/feat-cursor-plugins-gap-batch` 已删（node_modules junction 先拆，主树 node_modules 66 项完好）；分支已删（was `bcefd6d`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `CursorPlugins参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/ladybird-gap-batch（commit-lint 提交信息检查 + npm run check 本地门禁镜像 CI + CONTRIBUTING 对齐）

- merge `9ab055c`（父 `795f30b` + `8e2fd31`；13 文件 +761/−12，含 251 行对接文档；预演对 main `795f30b` exit 1，**1 处冲突**已解：`CHANGELOG.md` `### 新增` = main 2 行 + 分支 2 行都留）
- 合并后修复 `daffdba`：check.test.mjs 步骤对账抓到 `scripts/check.mjs` STEPS 缺 main 新增的两条 eval selftest（evals/routing、evals/check-skill）→ 补 routing-eval / check-skill-eval + `--help` 名单断言 11 步；两条 selftest selftest ok；定向 19/19。
- 合并后 verify 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 19 测；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；site build + verify-static ok；test:fast **1326 / 1271 pass / 0 fail / 55 skip**。
- 站点：gh-pages `aa631dc`→`141244e` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-ladybird-gap-batch` 已删（node_modules junction 先拆，主树 node_modules 66 项完好）；分支已删（was `8e2fd31`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Ladybird参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/noodle-skill-trigger-eval（evals/skill 触发评测 34 场景 + memory-audit 记忆整理指南）

- merge `58a89bc`（父 `262f0a4` + `35586bf`；9 文件 +1103/−1，含 129 行对接文档；预演对 main `262f0a4` **exit 0 零冲突**；首轮 merge 被 ort 拒：分支把 `Noodle参考的结果计划指南.md` 从不跟踪带成 tracked，主 checkout 有同名 405 行旧版未跟踪 → 备份到临时目录并删除后重跑成功，状态文件自此入库）
- 守卫修正：入库的状态文件含 6 处真实用户目录（`no-personal-paths` 首轮 2 fail 同因 + `test-select --run` 连带）→ 改 `C:\Users\<name>` 占位；修后 16/16。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：`evals/skill/run.mjs --selftest` selftest ok；`test/skill-eval.test.mjs` 4/4；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；test:fast **1328 / 1273 pass / 0 fail / 55 skip**。
- 站点：改动文件不进站点源 → gh-pages 不重建（保持 `141244e`）。
- 清理：worktree `.worktrees/feat-noodle-skill-trigger-eval` 已删（junction 先拆）；分支已删（was `35586bf`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Noodle参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/bombadil-gap-batch（docs/cli 命令表 claims 测试：钉 COMMANDS 与中英表格）

- merge `273d62d`（父 `ce36467` + `8ae3c35`；3 文件 +250，含 229 行对接文档；预演对 main `ce36467` exit 1，**1 处冲突**已解：`CHANGELOG.md` `### 新增` = main 4 行 + 分支 1 行都留）
- 守卫修正：对接文档 3 处真实用户目录 → `C:\Users\<name>` 占位（`no-personal-paths` 首轮 2 fail 同因 + `test-select --run` 连带 → 修后 16/16）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 37 测；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；test:fast 首轮 3 fail（2 = 文档路径同因；1 = `test/mutate.test.mjs` 负载 flake，隔离重跑 32/31/0）→ 修后 **1329 / 1274 pass / 0 fail / 55 skip**。
- 站点：改动文件不进站点源 → gh-pages 不重建（保持 `141244e`）。
- 清理：worktree `.worktrees/feat-bombadil-gap-batch` 已删（两个 junction 先拆，主树 node_modules 66 项完好）；分支已删（was `8ae3c35`）；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Bombadil参考的结果计划指南.md` 已补「已合并」。


## 2027-01-02 · 合并 feat/agent-skills-aggregator-gap-batch（description-overlap 门 + skill-lint 两条规则 + 副本五态与 install --update）

- merge `5fd41bb`（父 `85879ab` + `6611d4c`；28 文件 +1569/−164，含 281 行对接文档；预演对 main `85879ab` **exit 0 零冲突**，直接 `--no-ff`；CHANGELOG 自动合并）
- 分支 10 提交（294d2e2 描述重叠门 → 005ec95 skill-lint 两规则 → 7f33a10 副本五态 + --update → 7d91cd5 docs → 65de446 verify → b55e229 Critic R1 修复 → 02d7131 verify → 7661d26 Critic R2 小修（area 字段）→ 3f5de2f verify → 6611d4c 文档）；作者会话 22:37 收工后由合并执行者接手合并。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 171 测 166 pass / 0 fail；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint 0；site build + verify-static ok；test:fast **1348 / 1293 pass / 0 fail / 55 skip**。
- 独立复审：合并执行者只读 Critic（Explore）审 `c4ed58f..02d7131` → Approve（无阻塞）。
- 站点：gh-pages `141244e`→`d3efcca` → verify-online 59/59。
- 清理：worktree `.worktrees/feat-agent-skills-aggregator-gap-batch` 已删（junction 先拆，主树 node_modules 66 项完好）；分支已删（was `6611d4c`）；孤儿 worktree `.worktrees/base-5516b50`、`%TEMP%/rehearse-hatchet-gap` 已删；未发版（0.2.3）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Agent技能聚合参考的结果计划指南.md` 已补「已合并」。

## 2027-01-02 · 计划文档闭环审计（终极提示词 §10）

- 报告 `reports/plan-doc-audit-2027-01-02.md`；扫描 233 个已跟踪 md（排除 archive/i18n/site/vendor/plugins/graft）+ 根目录 47 份指南（3 tracked：Agent工具链 / Compound / Noodle + 44 untracked）+ tasks/ 2 份；归档 3 目录抽查在位。
- 结论：**0 归档 0 删除**。tasks/* 仍含未闭环（P3-101/103/104/105、ACC-110）；根目录指南为外会话产物（12-31 定界不读不改不删；本日 17 波合并的收尾只把已并分支的状态标「已合并」）；`设计品味` 复核轮版（01-01 19:26）状态文本过时（其分支 d18146e 已并入），按定界不改；今日无新增计划类文档。
- 门禁：validate --prose ok；守卫 6/6；verify status exit 0（115 holds + 6 waived）；test:changed 结果见下。

## 2027-01-02 · Git 分支收拢审计 + 远端已合并分支清理（终极提示词 v4 §6/§11）

- 分支审计：本地分支仅 main（worktree 仅 main；无本地 feat/*）；`git fetch --all --prune` 后远端 = 15 条已并入 main 的历史分支 + 4 条未并入（origin/badges 徽章工作流产物、origin/dependabot/docker/…-920e0a… ahead 2、origin/feat/dsh-plugin ahead 7（2026-12-25）、origin/gh-pages 站点分支）。
- 删除 15 条已合并远端分支（每条 `git merge-base --is-ancestor <b> origin/main` 确认；头 SHA：100x/build-badge-community 3acff01、100x/harness-adaptation 1cc6e7f、100x/lean-default eb48be6、codex/100x-deepblue fc0c94b、codex/100x-translations ffba9a5、dependabot/docker…41161b7e 44e7295、dependabot upload-artifact-7.0.2 ed73fb5、dependabot eslint-10.17.0 00c24c5、feat/context-handoff 9424812、feat/trendshift-badge-devin-desktop 285370b、fix/directory-policy-0.1.9 ab2387f、fix/readme-stamp-script-regex 81516b3、fix/report-cell-backslash 96257a5、readme-mobile e0f693d、root-layout bd404d6）。
- 保留未合并 4 条（按 §11.1 未确认合并不删）：origin/badges、origin/dependabot/docker…920e0a…、origin/feat/dsh-plugin、origin/gh-pages。
- 复核：`git fetch --all --prune` → local=1（main）、remote=5（含 HEAD->main）；工作树无 tracked 改动；HEAD = origin/main = 6e02a63（+ 本提交）。回滚：从各分支头 SHA 重建远端 ref 即可（均为 main 祖先，对象仍在仓库）。

## 2027-01-03 · v0.2.4 发版（dc4d03d、b1658a5，tag v0.2.4）

- v0.2.4 发版：bump 0.2.3→0.2.4（47 文件：package/lock/9 manifest/release.svg/README+en badge/install(.en) 版本与 URL/CHANGELOG `[Unreleased]`→`[0.2.4] - 2027-01-03` + 新空 `[Unreleased]`；stamp 15 skills；plugin 重写 15）= dc4d03d；WSL Ubuntu Node 22.23.2 npm 10.9.8 `git archive HEAD (dc4d03d) | tar -x` + `node scripts/pack-smoke.mjs` ok + `npm pack --ignore-scripts` ×2 字节一致 → tgz 635705 B sha256 81d53b28c61c044ffa0e3d5d7e591e4e52e09f340e1fc6f0e142777fd679c312；install(.en) 3 处换 sha + `docs/releases/v0.2.4.md` = b1658a5；tag v0.2.4 @b1658a5；gh release create（tgz + SHA256SUMS 96 B + notes，无 attestation：Actions 禁）；下载复验 `sha256sum -c` OK = pin。
- 首个走 CHANGELOG/release-check 流程的版本：`node scripts/release-check.mjs --tag v0.2.4` ok；release-pin（zh+en）ok；install-pin 9/9。
- gh-pages d3efcca→dc6eb8b（site/dist 重建，9 文件：install(.en) md+html / 4 index / release.svg；49 pages / 48 routes / 2639 links）；verify-online 59/59；线上 install 页 0.2.4 + 新 sha 3 处。
- 门禁：定向 71/71；eslint 0；validate + --prose ok；verify status exit 0（115 holds + 6 waived，0 stale）；test:fast **1348 / 1293 pass / 0 fail / 55 skip**（218.7 s）。

## 2027-01-03 · 合并 feat/cloudy-gap-batch（文档路径提及守卫扩到十个仓库前缀 + 删 design 的悬挂指针）

- merge `72dd1ba`（父 `59d006a` + `abe2a33`；5 文件 +347/−16，含 277 行对接文档；预演对 main `59d006a` **exit 0 零冲突**，树 `947a1ce3…`，直接 `--no-ff`；CHANGELOG 条目落 `[Unreleased]` 的 `### 修复`）
- 分支 8 提交（`6892477` 扩守卫 + 删指针 → `7d86b33` Critic 轮修复 → `158f08b` 并入 0.2.4 → `c62aa26` CHANGELOG 挪回 Unreleased → `40697df`/`417d335`/`07b7b54`/`abe2a33` 对接文档与预演复演）；净改动 `test/lib-mentions.test.mjs`（36→86 行）、`docs/design.md:29`、`docs/design.en.md:29`、`CHANGELOG.md` +1。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）；`grep -c lib-mentions verify/*.tsv` = 0。
- 合并后门禁：定向 9 测（lib-mentions 4 / readme-links 4 / skill-lists 1）9/9；validate + --prose ok；eslint 0；site build + verify-static ok（49 pages / 48 routes / 2639 links）；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（222.9 s）。
- 站点：gh-pages `dc6eb8b`→`6d6e83c`（8 文件：design 中英 md+html、4 个 index）→ verify-online 59/59。
- 清理：worktree `.worktrees/feat-cloudy-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 完好）；分支已删（was `abe2a33`）；未发版（CHANGELOG 条目在 `[Unreleased]`）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Cloudy参考的结果计划指南.md` 已补「已合并」（未跟踪）。

## 2027-01-03 · 合并 feat/electron-liquid-glass-closeout（ElectronLiquidGlass 对标收尾文档）

- merge `71b780f`（父 `066a8d4` + `36c8177`；1 文件 +230，仅对接文档；预演对 main `066a8d4` **exit 0 零冲突**，树 `53c53151…`，直接 `--no-ff`）
- 分支 4 提交（`3beef6a` 对接文档 → `7fa5307` §7 预演补记 → `777ac7d` §3 行数口径回填 → `36c8177` 行数校准 230）；零代码 / 配置 / 依赖 / CHANGELOG 改动，未发版。
- 守卫修正：对接文档 §6 的 `cd` 一行含真实用户目录（`no-personal-paths` 首轮 1 fail）→ 改 `C:/Users/<name>/` 占位；修后守卫 9/9。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：validate + --prose ok；eslint 0；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（220.1 s）。
- 站点：站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`）。
- 清理：worktree `.worktrees/feat-electron-liquid-glass-closeout` 已删（无 junction）；分支已删（was `36c8177`）。
- 留痕：对接文档标已合并 + §6 合并记录（附录 A 步骤 7–11 DONE）；状态文件 `ElectronLiquidGlass参考的结果计划指南.md` 已补「已合并」（未跟踪）。

## 2027-01-03 · 合并 feat/liquidglassui-gap-batch（LiquidGlassUI 对标 S×7 backlog 入册）

- merge `da88134`（父 `3273c48` + `db02f9f`；3 文件 +247，含 227 行对接文档；预演对 main `3273c48` **exit 0 零冲突**，树 `e22db2e8…`，直接 `--no-ff`；CHANGELOG `[Unreleased]` 两节并存：`### 变更` 在前、`### 修复` 在后）
- 分支 5 提交（`b8106c3` backlog 第 7 轮 + CHANGELOG → `2bd6c3c` 并入 main@72dd1ba（CHANGELOG 追加型冲突手工合并）→ `6abdfc4` Critic 行号校正 → `3471f3b` 对接文档 → `db02f9f` §7 预演更新）；净改动 `.agent/memory/optimization-log.md` +16（137→153 行）、`CHANGELOG.md` +4、对接文档 227 行；零产品/代码改动。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：validate + --prose ok；release-check --tag v0.2.4 ok；eslint 0；守卫 9/9；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（177.8 s）。
- 站点：站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`）。
- 清理：worktree `.worktrees/feat-liquidglassui-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 66/234 完好）；分支已删（was `db02f9f`）；未发版（CHANGELOG 条目在 `[Unreleased]`）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `LiquidGlassUI参考的结果计划指南.md` 已补「已合并」（未跟踪）。

## 2027-01-03 · 合并 feat/glisse-gap-batch（补齐 agents/openai.yaml 到 15/15 + 覆盖率守卫）

- merge `94ae79c`（父 `99811bd` + `fda9719`；9 文件 +273，含 167 行对接文档；预演对 main `99811bd` **exit 1 唯一冲突 `CHANGELOG.md`**（追加型：main 的 `### 变更` vs 分支的 `### 新增`）→ 手工解：`### 新增`（分支）→ `### 变更`（lgui）→ `### 修复`（cloudy）三节并存，Keep a Changelog 节序）
- 分支 6 提交（`9c03d71` 实施：2 个 `agents/openai.yaml`（skills + plugins 镜像）+ `test/agents-openai.test.mjs` 守卫 + CHANGELOG → `4258875` merge main@72dd1ba → `a030e78` 对接文档 + `evidence/agents-openai-guard.{json,txt}` → `a382bc3` merge main@066a8d4 → `69537ec`/`fda9719` 预演补记）；净改动 skills 15/15 覆盖 + 守卫测试。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：validate + --prose ok；build-claude-plugin --check current；eslint 0；定向 18 测（agents-openai / claude-plugin / lib-mentions）18/18；守卫 10/10；test:fast **1351 / 1296 pass / 0 fail / 55 skip**（224.8 s）。
- 站点：站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`）。
- 清理：worktree `.worktrees/feat-glisse-gap-batch` 已删（无 junction，主树 node_modules 66/234 完好）；分支已删（was `fda9719`）；未发版（CHANGELOG 条目在 `[Unreleased]`）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `Glisse参考的结果计划指南.md` 已补「已合并」（未跟踪）。

## 2027-01-03 · 合并 feat/flutter-liquid-glass-gap-batch（PR 标题门：pr-title job 接入 ci-green）

- merge `dbdd283`（父 `ffb031b` + `7eeb77d`；14 文件 +342/−15，含 256 行对接文档；预演对 main `ffb031b` **exit 1 唯一冲突 `CHANGELOG.md`**（追加型）→ 手工解：分支两条 bullet（`ci.yml` pr-title job、dependabot prefix `chore`）追加到 main 已有 `### 新增` 节尾（glisse 条目之后、`### 变更` 之前），`[Unreleased]` 节序 新增（3 条）→ 变更 → 修复）
- 分支 5 提交（`3edc4a8` PR 标题门 → `2488412` Critic 修复（dependabot prefix `lint`→`chore`、守卫 exit 0、edited 文档）→ `ad79b0d` NOTE 守卫顺序断言 → `8f784bd` 对接文档 → `7eeb77d` §7 复演）；改动面：`ci.yml`（`pr-title` job 第 8 项）、dependabot、PR 模板（中英）、CONTRIBUTING / docs/contributing（中英）、`test/workflows.test.mjs`、`test/trust-ci-scripts.test.mjs`、verify 台账 2 行 run+sync、CHANGELOG。
- 守卫修正：对接文档 4 处真实用户目录 → `C:\Users\<name>` / `C:/Users/<name>/` 占位；修后守卫 9/9。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：validate + --prose ok；定向 36 测（workflows / trust-ci-scripts / commit-lint）36/36；eslint 0；守卫 9/9；test:fast **1352 / 1297 pass / 0 fail / 55 skip**（184.5 s）。
- 站点：`docs/contributing(.en).md` 属站点源 → gh-pages `6d6e83c`→`29a7340`（8 文件）→ verify-online 59/59。
- 清理：worktree `.worktrees/feat-flutter-liquid-glass-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 66/234 完好）；分支已删（was `7eeb77d`）；未发版（CHANGELOG 条目在 `[Unreleased]`）。
- 留痕：对接文档标已合并 + §6 合并记录；状态文件 `FlutterLiquidGlass参考的结果计划指南.md` 已补「已合并」（未跟踪）。
