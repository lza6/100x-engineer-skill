# workflow_status.md — VIBE UI/UX 文档站任务

更新：2026-12-28

## 任务契约

- 目标：`100x-engineer-skill` 的 README + docs 展示面（Q1 已确认）→ Astro + React 岛、中英双语、多区域 3D、GitHub Pages 子路径、轻量统计（Plausible 类）；按 P1–P6 推进，完成部署、发版与独立审查。
- 用户 2026-12-28 授权：全部阶段自主执行；可提交推送 `main`（禁 force push）；可建 tag / release；可启用 Pages。

## 验收标准

| ID | 标准 | 状态 | 证据 |
|---|---|---|---|
| A-01 | 42 条路由构建；title / description / canonical / hreflang / OG / JSON-LD 全过 | 通过 | `evidence/verify-static.txt` |
| A-02 | 站内链接 1970 条（含移动端导航复制）0 失效；锚点 0 缺失 | 通过 | `evidence/verify-static.txt` |
| A-03 | E2E 40/40：双语、three 延迟、CTA/TOC 点击、3D、reduced-motion、移动端导航+无 canvas+展开态 axe、深色、键盘、全 42 路由 axe | 通过 | `evidence/verify-e2e.txt`、`evidence/screenshots/`（11 张） |
| A-04 | 本地压测 errors=0、p95 ≤ 100ms | 通过 | `evidence/verify-load.txt` |
| A-05 | 仓库门禁：validate / validate --prose / skill-lint / eslint / workflows.test | 通过 | 见 `test_ledger.md` T-06..T-09 |
| A-06 | GitHub Pages workflow 已加；Pages 已启用（build_type=workflow）；push 后部署成功 | 通过（pages success 49s） | `evidence/V10-push.json` |
| A-07 | 线上 URL 200 验证（zh / en / 文档触发） | 通过（59/59） | `evidence/verify-online.txt` |
| A-08 | tag + release | 通过（`site-v1.0.0`） | `evidence/V12-release.json` |
| A-09 | 独立审查 Approve | 第 2 轮 Approve；处刑审查 D-01…D-14 已修（§20）→ 第 3 轮 **Request Changes**（1×P2：normalizeHeadingLevels 回归）→ 修 `e9e103d` → 第 3 轮复核 **Approve**（§21） | 计划书 §18/§19/§20/§21 |
| A-10 | 全量 fast 套件（test:fast 等价） | 通过（1278 tests / 1225 pass / 0 fail / 53 skip） | `test_ledger.md` T-10 |
| A-11 | Lighthouse 4 targets：a11y 100 / SEO 100 | 通过（perf 90–100，LCP 0.76–1.33s，CLS 0） | `evidence/lighthouse.json` |
| A-12 | 处刑审查 D-01…D-14 闭环 | 通过（§20 表） | 计划书 §20 |

## 任务表

| ID | 任务 | 依赖 | 状态 | 证据 |
|---|---|---|---|---|
| V0 | 基线复核（git / gh / node / pages 状态） | — | 完成 | `workflow_status.md` |
| V1 | P1 IA 与 SEO（站点地图、页面清单、关键词表、元数据模板） | V0 | 完成 | 计划书 §11 |
| V2 | P2 视觉系统（方向选择、tokens、对比度核验） | V1 | 完成 | 计划书 §12 |
| V3 | P3 动效与 3D 规范 | V2 | 完成 | 计划书 §13 |
| V4 | 站点骨架 `site/` + 内容同步脚本 | V3 | 完成 | `evidence/V4-site-build.json` |
| V5 | 页面 / 组件 / 3D / 动效实现 | V4 | 完成 | site/src |
| V6 | SEO 技术项（sitemap / robots / canonical / hreflang / OG / JSON-LD / 404） | V4 | 完成 | `evidence/V7-verify-static.json` |
| V7 | 本地验证（build + static + E2E + axe + 压测） | V5,V6 | 完成 | `evidence/V7-*.json` |
| V8 | 独立审查 + 修复 | V7 | 完成：第 1 轮 Request Changes → 修 `9b556b2` → 第 2 轮 **Approve** → 处刑审查 D-01…D-14 → v2.1 修复（`51b8a5b`）→ 第 3 轮 Request Changes（P2 heading 回归）→ 修 `e9e103d` → 复核 **Approve** | 计划书 §18/§19/§20/§21 |
| V9 | GitHub Pages workflow + 启用 Pages | V6 | 完成（enable）/ workflow 已写 | `pages` API build_type=workflow |
| V10 | 提交推送 + CI 观察 | V7,V9 | 完成 | `evidence/V10-push.json` |
| V11 | 线上验证 | V10 | 完成（59/59） | `evidence/V11-online.json` |
| V12 | tag + release | V10 | 完成 | `evidence/V12-release.json` |
| V13 | 文档收尾（计划书 v2.0、workflow_status、evidence） | 全部 | 完成 | 计划书 §11–§17 |
| V14 | 处刑审查闭环（D-01…D-14）+ 四类验收补全 | V8 | 完成（v2.1） | 计划书 §20、`evidence/lighthouse.json` |

## 技能检查记录

- 本仓自带技能：`skills/100x*`（14 目录）与 `skills/100x/references/*`（34 份）；本任务直接使用其 `looks.md`（视觉世界与对比度口径）与验证脚本（`node bin/100x.mjs validate`、`scripts/skill-lint.mjs`）。
- 本机全局技能可用（`~/.100x/node_modules/playwright` 1.65.1 + `%LOCALAPPDATA%/ms-playwright` 浏览器）→ E2E 直接复用，未联网安装新技能。
- 未发现适配 Astro 的既有技能；不适用，按项目现有框架（Node ≥22、Astro 5）与通用工具执行。

## 验证日志

- 2026-12-28 11:00–12:30：构建 43 页 → verify-static ok（42 路由 / 1236 内链 / 0 锚点缺失）→ verify-e2e 32/32 → verify-load 20 并发 5s 无错（QPS 3193, p95 11.31ms）。
- 2026-12-28 12:20：validate ok、validate --prose ok、skill-lint ok、eslint clean、workflows.test 13/13。
- 2026-12-28 12:15：`npm run test:fast` 首轮因机器内存不足（spawn UNKNOWN / Zone Allocation failed，环境问题）大面积报错 → 改用 `--test-concurrency=2` 重跑 → D 修复后复跑 1278 tests / 1225 pass / 0 fail / 53 skip（412s）。
- 2026-12-28 12:37：push `3dd5b63` → pages success 49s、scorecard success、audit-status success；ci queued。
- 2026-12-28 12:45：线上 `verify-online.mjs` 56/56；12:50 tag `site-v1.0.0` + release；12:51 加 CSP meta + 统计环境变量开关后重跑 static ok / e2e 32/32。
- 2026-12-28 12:55：`npm audit --omit=dev`（npmjs registry）9 条告警（astro 5.18.2 等；修复需 astro 7 破坏性升级）→ 记 §17 限制。
- 2026-12-28 13:15：独立审查第 1 轮 → **Request Changes**（built-with 截图 404、hreflang 不一致、tsconfig 空转、heading 顺序、pages.yml 守卫、E2E 弱断言等）。
- 2026-12-28 13:18–13:26：逐条修复 → build 43 页；verify-static ok（1248 内链）；verify-e2e 32/32（axe 全级别 0 违例）；verify-load ok（p95 51.1ms）；workflows.test 13/13；eslint clean。push `9b556b2` → pages success 43s。
- 2026-12-28 13:35：线上 `verify-online.mjs` 57/57（含 built-with 截图 200）；第 2 轮审查子代理已启动。
- 2026-12-28 14:10：处刑审查（mode B）→ 「⚠️ 修了再上」，D-01…D-14（design 页 14×2 无 label 复选框；首屏加载 three；无发现路径；Lighthouse 未测；统计未接；playwright 依赖 ~/.100x；移动端无导航；统计漂移 97→98；lockfile npmmirror；GROUPS 无守卫 等）。
- 2026-12-28 15:00–15:50（v2.1）：D-01 任务列表→☑ 符号 + axe 全 42 路由；D-02 hero three 延后到 load+idle + <820px 不建 3D + e2e 断言 threeAt>loadAt；D-03 README 站链接 + repo homepage；D-05 playwright@1.65.1 devDep + scripts/playwright.mjs；D-06 移动端 `<details>` 导航；D-07 stats 由 sync 计算（14/33/98）；D-08 Lighthouse 4 targets；D-09 lock 全 npmjs 重装（399 条）+ audit 0；D-12 GROUPS 守卫；D-14 链接 title 保留；install 页 heading-order 修复（a11y 98→100）。
- 2026-12-28 15:50：verify-static ok（1970 内链）；verify-e2e **39/39**；Lighthouse a11y 100/SEO 100/perf 90–100；verify-online 待部署后复跑（59 项）。
- 2026-12-28 16:20：push `51b8a5b` + `10a4a39` → pages success；verify-online 59/59；ci run 52255062462：ubuntu/windows/lint/skill-lint/coderabbit/scorecard success，两个 macos-latest 被取消（runner 容量）→ ci-green 红（环境）。
- 2026-12-28 16:40–17:00：第 3 轮复审（只读子代理，审 `51b8a5b`）→ **Request Changes**：D-01…D-14 逐条核实已修；新回归 P2 —— `normalizeHeadingLevels` 的 hasH2 判定在 mapOutsideCode 的 chunk 回调内（按代码块分段），`docs/judge-commands`（zh/en）代码块之间的 `### cursor…pi` 被误上提为 `##`，已上线。
- 2026-12-28 17:00–17:10：修 `e9e103d` —— hasH2 按整篇（去代码块）判定 + 捕获组替换（消双空格）；verify-static 加 heading 跳级门禁（43 页 0 跳级）；verify-e2e 加移动端展开态 axe（**40/40**）；Scene3D 门 `<= 820` 对齐 CSS；README.en 加在线站点行。
- 2026-12-28 17:15：push `e9e103d` → pages success；线上 verify-online **59/59**；线上 judge-commands zh/en `h1,h2,3×7`、install `h1,2×6`（0 跳级）；第 3 轮复核 **Approve**。

## 审查发现

- 第 1 轮（审查 `3dd5b63`）：Verdict **Request Changes**。阻塞：`docs/built-with` 10 张截图 404 + verify-static 相对路径漏检；另有 hreflang/sitemap 不一致、根 tsconfig 空转、侧栏 h2 在 h1 前、pages.yml 任意 ref 可部署且不跑静态门禁、E2E 弱断言等 → 全部修复于 `9b556b2`（详见计划书 §18）。
- 第 2 轮（审查 `9b556b2`）：**Approve**。7 条发现全部核实修复，无新阻塞；唯一遗留：evidence 里 1236 文本残留 → 已改 1248。
- CI 回归：`scorecard` job `Vulnerabilities scores 0`（astro 5.18.2 的 13 条 OSV 漏洞 + 6 条传递依赖）→ 升 `astro 7.5.3` + `@astrojs/react 7.1.11` + overrides（css-what 8.1.0 / domutils 4.1.2）→ `npm audit --omit=dev` **0 vulnerabilities**，build/static/e2e 复验全过（计划书 §19）。
- CI 复跑（76340f3）：scorecard success、ubuntu/windows/lint/skill-lint/coderabbit success；macos-latest 两个 job 因 runner 容量未领取被取消（环境）→ ci-green 失败，非本次改动。
- 线上复跑（76340f3 部署后）：verify-online **57/57**。
- 处刑审查（2026-12-28 14:10）：**⚠️ 修了再上** D-01…D-14 → v2.1 全部修复（计划书 §20）。
- 第 3 轮复审（审 `51b8a5b`）：**Request Changes**。D-01…D-14 + install heading-order 全部核实；新回归 P2：`normalizeHeadingLevels` 分段判定致 `docs/judge-commands`（zh/en）`### cursor…pi` 误上提 `##`（已上线）；P3：Scene3D `< 820` 与 CSS `max-width: 820px` 差 1px、README.en 缺站链接、eslint 引用并发的 verify-ui-deep.mjs（未提交）；复核建议 axe 加 best-practice/移动端。→ 修 `e9e103d`（计划书 §21）→ 第 3 轮复核 **Approve**：五点修复逐一核实（judge-commands/install 标题层级、heading 门禁、移动端 axe、820 门、README.en 行），无新发现。

## 阻塞项

- `ci` workflow 仍红（macOS runner 容量）——`scorecard` 已 success，ubuntu/windows/lint/skill-lint/coderabbit 全 success；两个 `test (macos-latest, *)` 被取消 → `ci-green` 失败（环境，非本次改动）。
- `npm audit` 0 vulnerabilities。
- Search Console 未提交（需域名验证）。

## 下一步

2026-12-28 17:20 收尾：v2.1（`51b8a5b` + `10a4a39`）已部署、线上 59/59；第 3 轮 Request Changes → 修 `e9e103d` 并推送 → pages success → verify-online 59/59 → 第 3 轮复核 **Approve**。全部验收通过。

---

# workflow_status.md — v0.2.1 台账/README 源批次（另会话，2026-12-28）

## 任务契约

- 目标：执行 `docs/archive/plans/20261228/下一步改进指南.md` §8 的 P0→全部完成：P1-001 验证台账清零、P1-002 README 源全量对齐中文 README、P2-001 / P2-003、P3-001、§8.6 收尾验收；真实运行测试与验收。
- 授权：用户 2026-12-28 全量授权（含提交并推送 `main`）。
- 约束：不删测试、不放宽断言、不改 `verify/red/*`；ledger 只经 `verify` 子命令写入；不把 `verify status` 挂进 CI 红线；不触碰并发会话的未提交文件。

## 验收标准表

| 编号 | 标准 | 状态 | 证据 |
|---|---|---|---|
| P1-001 | `node bin/100x.mjs verify status` 退出 0；stale = 0；broken = 0 | 通过 | 110 holds + 4 waived，exit 0（证据 evidence/P1-001.json） |
| P1-002 | `readme.spec.json` 29 文本块对齐中文 README；`claims.json` 无死引用；`CONTRIBUTING.md` 措辞同步 | 通过 | `test/readme-spec.test.mjs` 6 项通过；`trust-badges --check` 通过 |
| P2-001 | `CONTRIBUTING.en.md` / `docs/readme/benchmark.en.md` 无 `readme-locales` 引用 | 通过 | `rg` 无输出 |
| P2-002 | 本机安装指向本检出 | 已通过（上一轮 Q3） | `~/.100x/repo` = 本检出；Doctor 27/27 ok |
| P2-003 | 新增 `test/readme-spec.test.mjs` 静态守卫 | 通过 | 6 tests pass |
| P3-001 | `graft/` 不再显示为未跟踪 | 通过（本会话 .gitignore 已加） | `git status` 无 `?? graft/` |
| P3-002 | bakeoff + benchmark（v0.3.0，可选） | 未做（非本轮范围） | 见「边界」 |
| P3-003 | 收尾：test:fast、npm test 全量、lint、validate --prose、9 项只读校验、readme-diagrams、validate:spec、git status | 通过 | 见验证日志 |

## 验证日志（本批次）

| 时间 (UTC+8) | 命令 | 结果 |
|---|---|---|
| 11:53–12:18 | `node verify/lifecycle.mjs`（Windows 直跑） | 1480 s 后 FAIL（Windows launcher 非 JS；检查自述假设 no Windows） |
| 12:0x–12:2x | 88 条 stale：`verify run <id>` → `verify sync <id> --note …`（含 5 条 watchdog 重跑、13 条 lifecycle 在 WSL） | 全 pass |
| 12:2x | `node bin/100x.mjs verify retire readme-locales --why …` | retired |
| 12:3x | `node bin/100x.mjs verify status` | **exit 0**：110 holds + 4 waived |
| 12:3x | `npm run lint` | exit 0 |
| D 修复后复跑 | `npm run test:fast` | 1278 tests / 1225 pass / 0 fail / 53 skip / 412 s |
| D 修复后复跑 | `npm test`（全量含浏览器） | 1278 / 1270 pass / 0 fail / 8 skip / 462 s |
| 12:5x | `node bin/100x.mjs validate --prose`；9 项只读校验 | 全 exit 0 |
| 12:5x | `node scripts/readme-diagrams.mjs && git diff --exit-code docs/img/diagrams` | exit 0，无 diff |
| 12:5x | `node scripts/validate-spec.mjs`（npx skills-ref） | exit 0，14 skills valid |
| 12:5x | WSL `node verify/lifecycle.mjs --property survives-wipe` | 1884 步 104.9 s，green；13 行同批 sync |
| 复审修复后 | 9 项只读校验（stamp / plugin / vendor / skill-lint / harnesses / message / badges / tidy / social 的 `--check`） | 9/9 exit 0（审查者复跑，本轮补记） |

## 修掉的 Windows 缺陷

- `lib/verify.mjs` `runRow` 与 `lib/mutate.mjs` `runCommand`：`shell: true` 在 Windows 走 cmd.exe，跑不了 `X100_FAST=1 node …`；改 `lib/proc.mjs` 的 `shellInvocation`（Git sh）；`test/verify.test.mjs` 加 1 条测试。
- `verify/watchdog-gate.check.mjs`：`import(path.join(...))` 在 Windows 报 `ERR_UNSUPPORTED_ESM_URL_SCHEME`；改 `pathToFileURL(...).href`。
- 13 条 lifecycle 行：`verify/lifecycle.mjs` ASSUMES 写明「macOS or Linux paths, no Windows」；改在 WSL(Ubuntu, Node 22.23.2) 里 `verify run` + `verify sync`。

## 独立审查（本批次）

- Round 1：Request Changes（无 Blocking）— 2 条 Required：① `shellInvocation` 未带 `withToolsOnPath`（Windows PowerShell 下 Git 工具不在 PATH，`| tee` 类命令 exit 127）② spec 的 5 个 component/row block 仍英文、`dir` 非 zh。已修：`lib/proc.mjs` 导出 `shellEnv`（`spawnShell` / `runRow` / `runCommand` 共用）+ `windowsHide`；component/row 文案中译 + `dir=docs/img/readme/zh`；`test/readme-spec.test.mjs` +2、`test/verify.test.mjs` 加 shellEnv 测试与 skip；29 条覆盖行重跑 + sync。
- Round 2：**Approve**（无 Critical / Required）。记录：`evidence/REVIEW.md`。
- 未处理（不阻塞）：无 sh 的 Windows 上 `runRow` 仍静默回退 cmd.exe（建议 requireSh / NO_SH 提示）；块匹配为子串级。

## CI 观察（fork lza6，commit 0d35061 的 ci run 52228220552）

- 绿：`test (ubuntu-latest, 22/24)`、`test (windows-latest, 22)`、`lint`、`skill-lint`、`coderabbit`。
- 红（fork 环境）：`scorecard` → `Vulnerabilities scores 0, below the floor 10`（fork 的 Dependabot/OSV 数据不适用）；`test (macos-latest, 22/24)` → `The job was not acquired by Runner of type hosted even after multiple attempts`（macOS runner capacity）。→ `ci-green` 随之红。
- 结论：非代码回归；上游 `DeadInternetStudios/100x-engineer-skill` 上应正常。最新 push（dbdf108）的 ci 仍 queued。

## 边界

- P3-002 bakeoff：`100x helper setup` 已装 `@cursor/sdk@1.4.2`；`100x helper login` 未获批准（无 `CURSOR_API_KEY`）→ 阻塞。
- tag / 发行版：需按 `docs/contributing.md` 的 release 流程（CI 构建 tgz → 校验和钉 `docs/install.md` → push tag），属维护者流程，未做。
- 部署热更新：本项目无服务器/线上环境，不适用。

---

# workflow_status.md — 处刑审查修复（D-01..D-04）与 UI 深审（2026-12-28）

| 编号 | 项 | 状态 | 证据 |
|---|---|---|---|
| D-01 | ledger `msg-copies` 句子改为 README.md + docs/i18n/README.en.md + docs/pipeline.md；`verify amend → run → sync`；`readme-message.mjs` 头注释同步 | 通过 | `verify/ledger.tsv:18`；`evidence/D-FIX.json` |
| D-02 | 数字对齐：test_ledger T-10 / L-01..L-04、workflow_status、指南 20 处未完成标记改为完成、P1-002 / P2-003 / P1-001 计数 | 通过 | 全量 1278 tests / 1270 pass；readme-spec 6；verify 16；旧计数三个数字 grep 均无命中 |
| D-03 | `test/readme-spec.test.mjs` 游标式顺序断言 `firstOutOfOrder` + 对调负例 | 通过 | 6 tests；对调 spec 两块 → 失败，恢复 → 通过 |
| D-04 | `lib/verify.mjs` `runRow` 改 `spawnShell` + `killTree`（POSIX 进程组 / Windows taskkill /T /F），POSIX 下 SIGINT/SIGTERM 转发给子进程组 + 2 s 后 SIGKILL 兜底；`lib/commands/verify.mjs` await | 通过 | `test/verify.test.mjs` 16 pass（新测试先红后绿）；覆盖行重跑 sync；`verify status` exit 0；限制：Windows 下 MSYS sh 的 `&` 子 shell 不在 taskkill /T 的树里 |
| D-05 | 9 项只读校验复跑补记 | 通过 | 验证日志表 |
| D-06 / D-07 | sync 备注组模板 / lifecycle 行无平台列 → 已知限制 | 记录 | — |
| UI 深审 | `site/scripts/verify-ui-deep.mjs`：线上 e9e103d，7 页 149 个去重可见链接逐一点击，hash 21/21、站内 108/108 到 200、外链 5/5 200、失败 0；移动端 `details.mobile-nav` 开合正常 | 通过 | `evidence/ui-deep-review.json` / `.md`、`evidence/screenshots/ui-deep-*.png` |
| P3-002 bakeoff | @cursor/sdk 已装；`100x helper login` 未批准 → 阻塞 | 阻塞 | `helper models` 报 no valid login |
| CI 68f20a1 | ci：lint / ubuntu-22 / ubuntu-24 / windows-22 / coderabbit / skill-lint / scorecard success；`test (macos-latest, 22)` 与 `(macos-latest, 24)` 被取消（runner 容量，fork 环境）→ ci-green 失败；pages success、audit-status success、scorecard success | 记录（环境） | `gh run list` 52273229857 |

---

# workflow_status.md — 收菜轮：阶段 6–7 资产落盘（2026-12-28，VIBE 文档站）

| 项 | 状态 | 证据 |
|---|---|---|
| `.agent/rules.md` + `.agent/skills/` ×8（add-new-api / add-new-feature / release-checklist / incident-rollback / verification-matrix / code-review-checklist / project-audit-sop / high-concurrency-checklist） | 完成 | `.agent/` |
| `.agent/memory/` ×7（audit-history / verified-scope / known-issues / optimization-log / change-index / decisions / tested-scope） | 完成 | `.agent/memory/` |
| `reports/change-report-2026-12-28.html`（8 节 + 10 题测验） | 完成；自测 10/10（100%） | `reports/`、`evidence/screenshots/change-report.png` |
| Agent 搜实践（explorer 1 轮，8 条 → 采纳 1 / 记录 1 / 跳过 2 / backlog 4） | 完成 | `.agent/memory/optimization-log.md` §研究 backlog |
| 采纳项：axe 加 `best-practice` 标签（verify-e2e ×2）+ `sync-content` 空表头 `sr-only` 标签（6 处）+ `.sr-only` 样式 | 完成；e2e 40/40 复验 | `evidence/verify-e2e.txt`、`evidence/V18-harvest.json` |
| `project_specs.md` 增 VIBE 文档站批次表 | 完成 | 文件 |
| 校验：`validate --prose` ok；HTML 渲染截图复核；`npx eslint .` 0 err | 完成 | 命令输出 |

---

# workflow_status.md — 计划文档闭环审计与清理（2026-12-28，提示词 §10）

| 项 | 状态 | 证据 |
|---|---|---|
| 扫描 `*.md` 候选 5 份（2 份指南 + 1 份收官报告 + 2 份 tasks 日志）；任务台账 | 完成 | `reports/plan-doc-audit-2026-12-28.md` |
| 闭环判定：VIBE 指南 25 项 + 下一步改进指南 12 项 → 已闭环 36、阻塞 1（P3-002 bakeoff）、限制/需用户决策 4；无伪闭环/未闭环 | 完成 | 同上 |
| 用户 2026-12-28 AskUserQuestion 拍板「归档并删除全部」→ 5 份归档 `docs/archive/plans/20261228/`（`archive-manifest.md`，`cmp` 5/5 一致）→ 删原文件与 `计划书/`、`tasks/`、`docs/计划书/` | 完成 | `docs/archive/plans/20261228/` |
| 活引用改 archive 路径（`project_specs.md`、`.agent/memory`、`.agent/skills`、`workflow_status.md`、`reports/change-report-*.html`）；历史证据不改 | 完成 | 见审计报告 §6 |
| `lib/validate.mjs`：`docs/archive/` 豁免 long-dash/placeholder（同 `docs/i18n/` 先例）；`validate --prose` ok；`test/validate.test.mjs` 29/29 | 完成 | 命令输出 |

---

# workflow_status.md — 第四轮规划（2026-12-28，仅文档）

| 项 | 状态 | 证据 |
|---|---|---|
| 事实基线（只读）：validate --prose、9 项只读校验、eslint、readme 10 pass、verify status exit 0（110 holds + 4 waived） | 完成 | `docs/计划书/下一步改进指南.md` §1.3 |
| 新发现：verify status 两条 note（71 条手写 red；`verify/final-message.check.mjs` engine 1 共 13 行） | 记录 | 指南 §1.4 |
| 指南 `docs/计划书/下一步改进指南.md`（19 章；P2-101 到 P2-104，ACC-101 到 ACC-110） | 完成 | 文件 |
| 任务记录 `tasks/riper5_20261228_203811.md`、周报 `tasks/weekly.md`、`project_specs.md`、`.agent/memory/*` | 完成 | 文件 |
| 未做（等执行模式）：P2-101 到 P2-105 | 待执行 | 指南 §8.3 |

---

# workflow_status.md — 第四轮执行（v0.2.2 证据强度与 CI 治理，2026-12-28 晚）

| 编号 | 项 | 状态 | 证据 |
|---|---|---|---|
| P2-102 | `verify/final-message.check.mjs` 换 engine 2（9223 states / 149780 transitions 全 pass；`set` 加 `pinned` 说明）；13 条 msg-* 行 run + sync | 完成 | `evidence/P2-102.json` |
| P2-104 | 404.html 并入 heading 跳级门禁（`headingJumps` 抽出共用）；build 43 页 + verify-static ok；负例 h1→h3 fail | 完成 | `evidence/P2-104.json` |
| P2-103 | `ci.yml` test job：matrix 的 os 由事件决定（PR 上只有 ubuntu，push to main 仍含 macos；fromJSON）；`test/workflows.test.mjs` 14/14 | 完成（本地）；push 观察见下 | `evidence/P2-103.json` |
| P2-101 | 手写 red 71 → 20：51 条换成 `verify mutate --replace-red` 生成（工具生成 91/111）；剩 13 lifecycle + 3 no-code + 4 killed-0 | 完成（带边界） | `evidence/P2-101.json` |
| P2-105 | 收尾：fast 1279/1226/0/53（748 s）；eslint 0；validate --prose ok；9 项只读 9/9；verify status exit 0 | 完成 | `evidence/P2-105.json` |

- P2-101 执行记录：`verify mutate --all --replace-red --max 30 --jobs 2` 在 group 30/98 后中断（taskkill）；停在 group 31 `survives-wipe`（lifecycle 行在 Windows 上 baseline 红，每个 600 s 超时）。已完成组当场落盘（red / mutation / history）。余下 18 条非 lifecycle 手写行逐条 `verify mutate <id> --replace-red --max 30 --jobs 2`：11 条换成工具生成（加上 `--all` 的 40 条共 51 条），4 条 killed 0（red 未写），3 条 refused（covers 只在 test/ 或 workflow 文件）。
- 未做：P3-101 bakeoff、P3-102 发版（Q1）、P3-103 到 P3-106。
- CI 观察（push `27b6f04`，ci run 52331493734，event push）：ubuntu 22/24、windows 22、lint、skill-lint、scorecard、coderabbit success；`test (macos-latest, 22)` cancelled（runner 容量）、`test (macos-latest, 24)` success → `ci-green` failure（与 68f20a1 同因，fork 环境）。第一版（step 级 `if` 跳过 PR 上的 macos 步骤）无效：被跳过的步骤仍要 macOS runner 起 job；改为 matrix 级 `fromJSON`（PR 的 os 列表只有 ubuntu），push to main 仍照旧跑 macOS 腿。pages / audit-status / scorecard workflow success。
- CI 观察（push `08bd35a`，ci run 52341614741）：同 27b6f04（macos-latest 22 cancelled、24 success → ci-green failure）；matrix 级 fromJSON 在 push 上解析正常（5 条 test 腿都在）。

---

# workflow_status.md — v0.2.2 发布执行（2026-12-29）

| 编号 | 项 | 状态 | 证据 |
|---|---|---|---|
| P0-1 | CI test 矩阵删 macOS（ubuntu 22/24 + windows 22）；workflows 守卫改写 | 完成（本地）；CI 运行被 Actions 禁用阻断 | `d9b5fe8`；`node --test test/workflows.test.mjs` 14/14 |
| P1-1 | 删孤儿 `verify/red/readme-locales.txt` | 完成 | `d9b5fe8` |
| P0-2 | Q6 补跑：`npm test` 1279 / 1271 pass / 0 fail / 8 skip（395 s）；site build 43 + verify-static ok + verify-e2e 40/40 | 完成 | 本轮输出 |
| P0-3 | 版本 0.2.2 bump（43 文件：manifest ×7、README / README.en 徽章、install 两页、stamp 14 skills、plugins/100x 15、release.svg、package / lock） | 完成 | `4fb2351` |
| P0-4 | tgz 由 tag 树在 WSL Ubuntu（Node 22.23.2 / npm 10.9.8）`npm pack --ignore-scripts` 构建：SHA-256 `9403f542…`；钉 `docs/install.md` + `docs/install.en.md`；install-pin 8/8 | 完成 | `56909f0` |
| P0-5 | tag `v0.2.2` + `gh release create v0.2.2`（tgz 690986 B + SHA256SUMS）；重下载校验一致 | 完成 | https://github.com/lza6/100x-engineer-skill/releases/tag/v0.2.2 |
| 阻塞 | GitHub Actions 在 lza6/100x-engineer-skill 被 GitHub 禁用（dispatch 422 "Actions has been disabled for this repository"；push 不再建 run；同账号其他仓库正常；repo / workflow API 显示 enabled）；用户 2026-12-29 拍板绕过手工发版 → v0.2.2 无 attestation | 记录 | `evidence/V19-release.json` |

---

# workflow_status.md — v0.2.2 发布后跟进（2026-12-29 晚：P2-1 / P2-2）

| 编号 | 项 | 状态 | 证据 |
|---|---|---|---|
| P2-1 | 13 条 lifecycle 手写 red 换工具生成：WSL（Node 22.23.2，uid 1000）逐行 `verify mutate <id> --replace-red --edits <json>`，13/13 killed 1/1；red 110/110 工具生成；`verify status` exit 0、hand note 消失 | 完成 | `evidence/P2-1-lifecycle.json` |
| P2-2 | mutation survivor 抽样 triage：111 报告 / 99 独立测量 / killed 1446 of 3223（44.9%，按报告求和；独立测量 1434/2863 = 50.1%）；最弱 15 个独立测量（23 行，含 13 条 msg-*）逐条 disposition，全部属性等价，无检查缺口；未改检查 | 完成（triaged） | `evidence/P2-2-survivors.json` |
| P3-101 | v0.3.0 bakeoff | 阻塞：无 Cursor 登录（需浏览器批准或 `CURSOR_API_KEY`） | — |

---

# workflow_status.md — 处刑审查修复（2026-12-29 晚，S1–S3）

| 缺陷 | 优先级 | 处置 | 状态 | 证据 |
|---|---|---|---|---|
| D-01 install 页 v0.2.2 下载 URL 404 | P0 | `docs/install(.en).md` 8 处改 `lza6/100x-engineer-skill`；`test/install-pin.test.mjs` 加 `RELEASE_REPO` + URL 断言（8→9）；实测 `curl -fsSLO` 下载 sha 与页面一致 | 已修 | `evidence/V20-postrelease.json` |
| D-04 P2-2 数字（72→84；计数口径） | P2 | `evidence/P2-1-lifecycle.json` / `P2-2-survivors.json` 加 counting；指南 §0.7 / workflow_status / verified-scope 加独立口径 1434/2863 = 50.1% | 已修 | 同上 |
| D-05 过期文字 | P2 | known-issues:18/:41、project_specs:3/:8/:62/:105、指南 §0.3 订正 | 已修 | 同上 |
| D-06 四层沉淀 | P2 | memoir `100x-verify-ledger` +4 概念；编码规则 KB 加「七、v0.2.2 发布与处刑审查」；`~/.claude/skills/100x-verify-ledger` 加第 5 节 | 已修 | — |
| D-07 bump 后全量测试证据 | P2 | 审查复跑 1279/1271/0/8（323.6 s）；D-01 后重跑 1280/1272/0/8（344.6 s）；e2e 40/40；eslint 0；validate ok；verify status exit 0 | 已修 | `evidence/V20-postrelease.json` |
| D-02 Actions 被禁 → live 0.2.0 / 零 CI / 无 attestation | P1 | 部分缓解：dispatch 仍 422（需 owner 在 Settings→Actions 重新启用）。live 改从 `gh-pages` 分支（legacy）部署：推 dist（源 main `49c0cdc`，gh-pages commit `895e58fa`）+ `PUT /pages` build_type=legacy source=gh-pages + `POST /pages/builds` → live install 0.2.2 → verify-online 59/59 → verify-ui-deep 149/149。CI/attestation 仍阻塞 | 部分完成 | `evidence/V20-postrelease.json` |
| D-03 08bd35a..HEAD 无独立复审 | P1 | 只读 reviewer 复审 08bd35a..HEAD：Round 1 Request Changes（4 条 Required）→ 修复 `457f0e1` → Round 2 **Approve**（`evidence/REVIEW-postrelease.md`） | 已修（Approve） | `evidence/REVIEW-postrelease.md` |

## D-02 替代部署记录（2026-12-29 20:05）

- 背景：Actions 被 GitHub 禁用（dispatch 422），`pages.yml` 不能跑；live 停在 `4ba2f71` 的 0.2.0。
- 替代：临时 git 库放 `site/dist`（43 页，含修正后的 install 页）+ `.nojekyll` → 推 `gh-pages` 分支（commit `895e58faf041`，源 main `49c0cdc`）；`gh api -X PUT repos/lza6/100x-engineer-skill/pages` `{"build_type":"legacy","source":{"branch":"gh-pages","path":"/"}}`；`gh api -X POST .../pages/builds` → built。
- 验证：live `/docs/install/` 200 且 0.2.2（`32950 B`）；`node site/scripts/verify-online.mjs` 59/59；`node site/scripts/verify-ui-deep.mjs` 7 页 149 链接 0 失败（`evidence/ui-deep-review.json/.md` 更新）。
- 回滚/恢复：Actions 可用后切回并重跑 workflow：`gh api -X PUT repos/lza6/100x-engineer-skill/pages --input - <<< '{"build_type":"workflow"}'`（再 dispatch `pages.yml`）；`git push origin :gh-pages` 删分支。切回前 `pages.yml` 的 deploy job 会与 legacy 源冲突（Actions 恢复后必做）。
- 风险：Actions 仍禁 → 下次 push main 不会自动更新站点；`gh-pages` 只反映本次构建。

---

# workflow_status.md — 终局审计与收口（2026-12-29 深夜）

| 项 | 结果 | 证据 |
|---|---|---|
| 事实基线 | HEAD `1786c48`；工作树 clean；`verify status` exit 0（110 holds + 4 waived）；线上 0.2.2（gh-pages `9ed0193`） | 本轮输出 |
| 陌生人走查 | v0.2.2 tgz → 沙箱 HOME：`install` ok（24 events）；`doctor` 26 项 22 ok / 4 warn（沙箱预期：PATH / judge / unslop / playwright） | 本轮输出 |
| 变更报告 + 测验 | `reports/change-report-2026-12-29.html`（8 节 + 8 题，自测 8/8 ≥ 80% 通过线） | 文件 |
| 技能沉淀 | `.agent/skills/release-checklist.md`：加 install URL 实测、gh-pages 替代、macOS 矩阵已删 | 文件 |
| 记忆更新 | audit-history / tested-scope / change-index / decisions 追加本轮；optimization-log 追加第 3 轮研究 backlog | 文件 |
| 复审 | `evidence/REVIEW-postrelease.md` Round 2 **Approve** | 文件 |
| 阻塞（不变） | Actions 被 GitHub 禁用（需 owner 在 Settings→Actions 重新启用）；v0.3.0 bakeoff 需 Cursor 登录 | — |

---

# workflow_status.md — 计划文档闭环审计（2026-12-29 终局审计）

- 扫描 127 个 `*.md`（排除 node_modules/site/vendor/plugins/graft）；计划/指南类命中：`docs/计划书/下一步改进指南.md`、`tasks/riper5_20261228_203811.md`、`tasks/weekly.md`、`reports/plan-doc-audit-2026-12-28.md`（报告）、`docs/archive/plans/20261228/`（已归档）。
- 指南任务台账：P2-101..P2-105、处刑 D-01..D-07、Q1..Q6、ACC-101..ACC-108 = 已闭环；P3-101 阻塞（Cursor 登录）、P3-103 / P3-104 未排期、P3-105 待用户（Q4 暂缓）、ACC-109 阻塞、ACC-110 部分（attestation 缺）。
- 结论：仍含未闭环 → **不可归档删除**，保留；本轮无归档/删除动作。报告：`reports/plan-doc-audit-2026-12-29.md`；指南 §0.4 / §0.5 两处 stale 已订正。

- 2026-12-30：用户拍板「归档 + 删除」→ `docs/计划书/下一步改进指南.md` 归档到 `docs/archive/plans/20261230/`（`archive-manifest.md`，sha256 `16aeec40…`）并删除原文件；未闭环 4 条 P3 仍由 `project_specs.md:89-94` 追踪；`project_specs.md` 两处活引用改指归档路径。

---

# workflow_status.md — 去原作者化 + 更新文档 主控审计轮（2026-12-31）

| 项 | 状态 | 证据 |
|---|---|---|
| 需求：MD 文档去原作者信息 | 完成（abf17ad + 658fcdb） | 本文件 + 报告 |
| 需求：更新命令 + AI 提示词（详细） | 完成；reviewer 找出的「更新包副本」缺陷已修 | reports/change-report-2026-12-31.html §5 |
| 独立审查 | R1 Request Changes（2 Critical + 2 Required）→ 修复 → R2 **Approve** | evidence/rebrand-audit-2026-12-31.json |
| 全量 fast | 1260 / 1207 pass / 0 fail / 53 skip（656.8 s） | evidence/rebrand-audit-2026-12-31.json |
| 站点 build/static/e2e/online | 41 html / ok / 40/40 / 59/59 | 同上 |
| 部署 | gh-pages 9ed0193 → c6f68ca | 同上 |
| 阻塞 | GitHub Actions 仍被禁（无 CI run）；`npm run trust` FAIL（lza6 无 skills.sh 审计 / scorecard 2 floors）→ 记 known-issues | — |
| 变更报告 + 测验 | reports/change-report-2026-12-31.html（8 节 + 8 题，自测 8/8） | 文件 |
| 记忆/技能 | .agent/memory 6 文件追加；技能无新增（已有集合覆盖） | 文件 |

---

# workflow_status.md — 终极提示词轮：v0.2.3 发版 + 计划文档审计（2026-12-31 第二轮）

| 项 | 状态 | 证据 |
|---|---|---|
| 计划文档审计（§10） | 完成：无文档可删（`tasks/*` 仍含未闭环 P3，保留）；无归档动作 | `reports/plan-doc-audit-2026-12-31.md` |
| v0.2.3 发版（§13） | 完成：536556c bump → WSL 构建 → 640285e pin → tag v0.2.3 → release（tgz + SHA256SUMS；无 attestation） | `evidence/V21-release-0.2.3.json` |
| 独立审查 | Approve（只读子代理，审 `186e946..640285e`；建议的 tag/release/gh-pages 随后完成） | `evidence/V21-release-0.2.3.json` |
| 全量 fast（终态） | 见 `.agent/memory/tested-scope.md` 2026-12-31 第二轮 | test-out6 |
| validate --prose / lint / --check | ok / 0 / 全 ok | 本轮输出 |
| 站点 | build 41 html / 40 routes；static ok；gh-pages `c6f68ca` → `c44ba4b`；verify-online 59/59 | 本轮输出 |
| 线上 install 页 | 0.2.3 + 新 sha（`567309bc…`） | 线上抓取 |
| 回归 | fast 首跑 1 fail（change-index.md 写了 legacy 名字）→ 已修 → 守卫 3/3 | 本轮输出 |
| 环境事件 | node_modules（root 与 site）被并发会话清空 → `npm ci` 恢复 | — |
| 阻塞（不变） | Actions 被禁（无 CI run、无 attestation）；trust 仍 FAIL（lza6 无 skills.sh 审计） | `known-issues.md` |
| 变更报告 + 测验 | `reports/change-report-2026-12-31-release.html`（8 题） | 文件 |
| 记忆 | `.agent/memory` 追加（audit-history / tested-scope / verified-scope / decisions 29-32 / change-index / known-issues） | 文件 |

---

# workflow_status.md — 终极主控提示词轮：六分支收拢 + 全量审计 + 部署（2026-12-31 第三轮）

| 项 | 状态 | 证据 |
|---|---|---|
| 分支审计 | 6 个本地 worktree 分支（各带对接文档），main 起点 `50e97f0`；逐分支 merge-tree 预演 | 本轮输出 |
| 合并 | 顺序 agentic → mattpocock → qmd → karpathy → gbrain → ecc：`87183dd` → `b136ffb` → `444ecb1` → `fa7126f` → `d47e348` → `2a669eb` | `git log` |
| 冲突/修复 | 10 处文本冲突 + 语义漂移 1 处（`0d23e0e`）+ 隐私回归 1 处（`7fa6122`）+ verify stale 11 条（`f7b8fb0`、`f01888d`） | 各 commit |
| 全量 fast | 1123 tests / 1070 pass / 0 fail / 53 skip（691 s，exit 0） | `/tmp/testfast-all.log` |
| 静态门禁 | eslint 0；validate / --prose ok；validate-spec 13 skills ok；release-check ok（0.2.3） | 本轮输出 |
| 站点 | build 49 pages / 48 routes / 2590 links ok；verify-e2e 40/40（22 docs）；gh-pages `6421032`→`73541c2`；verify-online 59/59（48 locs / 96 alternates） | 本轮输出 |
| 清理 | 6 个 worktree 移除、6 个本地分支删除；3 份对接文档纳入 main | `git worktree list` |
| 审查 | 只读 reviewer 子代理（见报告） | `evidence/V22-multibranch-merge.json` |
| 报告 + 测验 | `reports/change-report-2026-12-31-multibranch.html`（8 题） | 文件 |
| 阻塞（不变） | Actions 被禁（无 CI run、无 attestation）；trust 仍 FAIL（lza6 无 skills.sh 审计） | `known-issues.md` |

---

# workflow_status.md — 终极主控提示词轮：01-01 四波合并收尾 + 全量收口（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 上下文任务清点 | 四分支均已合并并清理：`fb2a6e2`（graphify）、`05cd2c6`（nanomuse）、`f8549f3`（context-budget-gate）、`df57daf`（instructor-gap-batch）；main `b98ec31` 与 origin 同步；仅剩 main 一个 worktree/分支 | 本轮输出 |
| 遗留补齐 | CHANGELOG `[Unreleased]` 补上下文预算门禁条目（合并文档 §9 建议）；audit-history 补 01-01 四波留痕；状态文件 `设计品味…` / `结构化输出…` 无残留「等合并」文案 | 本轮 commit |
| 新工具实跑 | `npm run test:changed` 在 CHANGELOG 改动上运行 15/15（选 3 个全仓扫描测试），exit 0 | 本轮输出 |
| 全量 fast（终态） | 1154 tests / 1101 pass / 0 fail / 53 skip（合并 instructor-gap-batch 后的 `df57daf` 树） | 本轮输出 |
| 静态门禁 | release-check ok（0.2.3 条目）；validate --prose ok；eslint 0；verify status exit 0（109 holds + 4 waived，0 stale） | 本轮输出 |
| 站点构建 | build 49 pages；verify-static ok（2590 links / 0 anchor misses） | 本轮输出 |
| 真实 E2E | verify-e2e 40/40（Playwright：双语、3D 延迟、axe、移动端；截图已还原） | 本轮输出 |
| 压测 | verify-load：并发 20 × 5.01 s，9976 req，0 err，**1992 QPS，p50 8.92 ms / p95 17.15 ms / p99 21.41 ms**，闸门 ok（只打 127.0.0.1） | 本轮输出 |
| 审查 | 只读 reviewer 子代理：R1 Request Changes（1 BLOCKER + 1 SUGGESTION + 5 NOTE）→ 逐条修复 → **R2 Approve**（见 `evidence/V23-merge-closeout.json` review 字段） | 文件 |
| 清理 | 无遗留 worktree/分支；gh-pages `c212a9f` 与 main 站点内容一致（本轮未动 site 同步内容，无需重建） | `git worktree list` |
| 阻塞（不变） | Actions 被禁（无 CI run、无 attestation）；未发版（main 仍 0.2.3） | `known-issues.md` |

---

# workflow_status.md — 计划文档闭环审计与清理（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 扫描 | 已跟踪 md 164 个（排除 archive/i18n/site/vendor/plugins/graft，须 core.quotepath=false）+ 根目录 17 份指南盘点（1 tracked + 16 untracked） | `reports/plan-doc-audit-2027-01-01.md` |
| 归档 + 删除 | 设计品味（14/14 DONE）/ 结构化输出（全部 DONE）——本会话两份已闭环指南 → `docs/archive/plans/20270101/`（scrub `<name>` 3+2 处）+ manifest；根目录原件已删 | `docs/archive/plans/20270101/archive-manifest.md` |
| 保留 | `tasks/*`（未闭环项不变：P3-101/103/104/105、ACC-110）；外会话余 15 份指南（1 tracked + 14 untracked）不动；20261228/20261230 归档抽查无改动 | 报告 §2.2–2.4 |
| 门禁 | validate --prose ok；守卫 6/6；test:changed 312/307 pass/0 fail/5 skip；verify status exit 0 | 本轮输出 |
| 审查 | 只读 reviewer 三轮：R1 Request Changes（报告自点名守卫文件、计数 169→164、review 字段缺、Agent工具链 tracked 误记、manifest 用户名）→ R2 Request Changes（305→307 漏改）→ 修复 → **R3 Approve**（见 `evidence/V24-plan-doc-audit.json` review 字段） | 文件 |

---

# workflow_status.md — 合并 feat/eval-artifact-metrics（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `916463f` 树 `c661ec6f` exit 0 零冲突 → merge --no-ff **`df7aad6`**（父 `916463f`+`05ad27d`；9 文件 +493/−3；CHANGELOG 自动合并） | `git log` |
| 合并后门禁 | selftest ok；agentic 6/6；eslint 0；validate --prose ok；test:fast **1155 tests / 1102 pass / 0 fail / 53 skip**（293.6 s） | 本轮输出 |
| 清理 | worktree `.worktrees/feat-eval-artifact-metrics` 已删（junction 先拆）；分支已删（was `05ad27d`） | `git worktree list` |
| 站点/发布 | gh-pages 未动 `c212a9f`（无站点同步内容变化）；未发版 0.2.3；Actions 仍禁 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `深度研究参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/hexstrike-mcp（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `8f80c35` 树 `c7872b2b` exit 1（仅 CHANGELOG.md）→ 两全解决 → merge --no-ff **`f61f82a`**（父 `8f80c35`+`365ee98`；20 文件 +838/−4） | `git log` |
| 合并后门禁 | validate + --prose ok；定向 64/64；eslint 0；test:fast **1169 / 1116 pass / 0 fail / 53 skip**（234.2 s）；verify status exit 0（110 holds + 5 waived，0 stale） | 本轮输出 |
| 站点 | docs/cli 改动 → build 49 页、verify-static ok；gh-pages `c212a9f`→`f363c58`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `Desktop/100x/.worktrees/hexstrike-mcp` 已删（junction 先拆）；分支已删（was `365ee98`） | `git worktree list` |
| 发布 | 未发版 0.2.3；Actions 仍禁 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `HexStrike参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/pstack-gap-batch（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `efed4e2` 树 `7c9652f2` exit 1（3 冲突：CHANGELOG/ledger/history）→ 两边行都留 → merge --no-ff **`d4d2a05`**（父 `efed4e2`+`e3716db`；28 文件 +1587/−42） | `git log` |
| 合并后门禁 | 定向 78/78；validate + --prose ok；eslint 0；verify status exit 0（111 holds + 5 waived，0 stale）；test:fast **1186 / 1133 pass / 0 fail / 53 skip**（459.5 s；首跑 OOM 9 例 flake → 隔离 104/0 → 干净重跑 0 fail） | 本轮输出 |
| 站点 | contributing + install 改动 → build 49 页 ok；gh-pages `f363c58`→`b5d3345`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-pstack-gap-batch` 已删（junction 先拆）；分支已删（was `e3716db`） | `git worktree list` |
| 发布 | 未发版 0.2.3；Actions 仍禁（三条新 workflow 待首跑，R-02） | 对接文档 §9/§10 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `pstack参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/security-audit-mode（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 树 `e44d2976` exit 1（5 冲突，§7 合成）→ merge --no-ff **`317ad35`**（父 `63f4745`+`1835213`；59 文件 +2333/−90） | `git log` |
| 合并后修复 | `5516b50` router 裁三行过 5000 token 上限（5040→~4985）+ plugins 重建；`d07ecbb` 6 行台账 resync（review 波） | 各 commit |
| 合并后门禁 | validate + --prose ok；validate:spec 14 技能 ok；plugin --check current；eslint 0；定向 95/0/1；test:fast **1205 / 1152 pass / 0 fail / 53 skip**（382.3 s）；verify status exit 0（111 holds + 5 waived，0 stale） | 本轮输出 |
| 站点 | README + docs 改动 → build 49 页 ok；gh-pages `b5d3345`→`fd8ba29`（skills 13→14、commands 30→31、test files 96→97）；verify-online 59/59 | 本轮输出 |
| 清理 | worktree 已删（junction 先拆）；分支已删（was `1835213`）；~/.claude/skills/100x-audit 改链主仓；%TEMP% 残留已清 | `git worktree list` |
| 发布 | 未发版 0.2.3；Actions 仍禁 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `安全审计参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/write-denied-hint（2027-01-01）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `d4ff32d` 树 `6bfcf0e3` exit 0 零冲突 → merge --no-ff **`d18146e`**（父 `d4ff32d`+`d017cbe`；5 文件 +356/−3） | `git log` |
| 合并后适配 | `b935e19` 沙箱归因加 Claude Code（`CLAUDECODE` / `CLAUDE_CODE_SANDBOXED`；Codex 优先）；errors 12→15 例；CHANGELOG 同步 | 该 commit |
| 合并后门禁 | validate + --prose ok；eslint 0；errors 15/15；readme-message ok；test:fast **1216 / 1163 pass / 0 fail / 53 skip**（404.8 s；首轮 2 fail = 文档示例路径占位用户名 `x`（`C:\Users\<x>\…`，不在白名单）→ 改 `you` 后 16/16 + 全量复跑） | 本轮输出 |
| 台账 resync | `b29f93f`：13 行 install-lifecycle 行 stale（`lib/package-copy.mjs:193`）→ `verify/lifecycle.mjs` 是 POSIX 检查（Windows sh launcher 结构性 fail）→ WSL 满量搜索 1884 步 78.4 s 0 失败（1482 状态 / 108 doctor）→ 13 行 verify run + sync → `verify status` exit 0（111 holds + 5 waived，0 stale） | 该 commit |
| 站点 | 无站点同步内容变化（lib/test/CHANGELOG/文档）→ gh-pages 不重建 | 对接文档 §6 |
| 清理 | worktree `.worktrees/feat-write-denied-hint` 已删（junction 先拆）；分支已删（was `d017cbe`） | `git worktree list` |
| 发布 | 未发版 0.2.3；Actions 仍禁 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `设计品味参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/compound-eval-isolation（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `01c9aed` 树 `288d59e7` exit 0 零冲突 → merge --no-ff **`75d4390`**（父 `01c9aed`+`277422c`；35 文件 +2398/−40；`skills/`、`plugins/` 零 diff） | `git log` |
| 合并后门禁 | agentic + skill selftest ok；`guides:check` 14 技能 ok；validate + --prose ok；定向 25/25（agentic-benchmark / skill-eval / skill-guides / no-personal-paths / readme-spec 加命名守卫）；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1223 / 1170 pass / 0 fail / 53 skip**（335.6 s）；verify status exit 0（111 holds + 5 waived，0 stale） | 本轮输出 |
| 站点 | 未动 site/ 与 README → gh-pages 维持 `302e49e`，不重建 | 对接文档 §6 |
| 清理 | worktree `.worktrees/feat-compound-eval-isolation` 已删；分支已删（was `277422c`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 5 条留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Compound参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/startup-budget 与 feat/pack-smoke（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 ① | startup-budget 对 main `442a24a` 树 `c263c11e` exit 1（`verify/ledger.tsv`、`verify/history.tsv` 追加型冲突）→ 解决（ledger：main 版 `claude-hook-merge` 行 + 分支 `waived-lib-commands-defs-mjs` 行；history：分支 waive 行按时间序在 main 125 行前）→ merge --no-ff **`defaab2`**（父 `442a24a`+`628c11a`；11 文件 +300/−18） | `git log` |
| 预演 + 合并 ② | pack-smoke 对 main `defaab2` 树 `87b8edd6` exit 1（`CHANGELOG.md` 1 冲突）→ 解决（main 5 行在前 + 分支 1 行接后）→ merge --no-ff **`aac4738`**（父 `defaab2`+`b21fddb`；6 文件 +314/−2） | `git log` |
| 合并后门禁 | startup 定向 13/13；pack-smoke 10/10 + 真跑 ok；validate + --prose ok；verify status exit 0（111 holds + 5 waived，0 stale）；eslint（--ignore-pattern `.worktrees/**`）0；全量 test:fast **1239 / 1186 pass / 0 fail / 53 skip**（199.3 s，exit 0；首跑撞系统 OOM `Zone Allocation failed` exit 134 → 隔离复跑 agentic-benchmark 9/9 → 重跑全绿） | 本轮输出 |
| 并发改动 | 合并期间 main checkout 有并发会话未提交改动（「重复纠正的写回口径」5 文件含 CHANGELOG）挡路：临时 stash CHANGELOG → 合并 → stash pop 恢复；随后该会话自行把改动挪到分支 `feat/brainmaxxing-profile-writeback` 并还原工作树；本会话未提交/未改他人改动 | `git log --all` |
| 站点 | 未动 site/ 与 README → gh-pages 不重建 | 对接文档 §6 |
| 清理 | worktree `.worktrees/feat-startup-budget`、`.worktrees/feat-pack-smoke` 已删；分支已删（was `628c11a`、`b21fddb`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 条目留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 两份对接文档标已合并 + §6 合并记录；状态文件 `OpenSpec参考的结果计划指南.md` 补「已合并」；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/codex-security-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `5a4fc9f` 树 `497d41f6` exit 1，仅 `.agent/rules.md` 头部「最近更新」一行冲突（正文自动合并）→ 合成一条注记 → merge --no-ff **`8f6f3d6`**（父 `5a4fc9f`+`f72b2f6`；48 文件 +1358/−38） | `git log` |
| 合并后补笔 | `162665d` docs/skills 指南页按第 15 个技能重生成（`guides:check` 15 skills ok）；`bfd0891` msg-locale 台账行 resync（test/voice.test.mjs 技能数硬编码 14→15） | 各 commit |
| 合并后门禁 | 三套 eval selftest ok；skill-lint / stamp --check / plugin --check ok；validate + --prose ok；定向 133/133（17 文件）；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1239 / 1186 pass / 0 fail / 53 skip**（194.9 s，exit 0）；verify status exit 0（111 holds + 6 waived，0 stale） | 本轮输出 |
| 站点 | build 49 页 + verify-static ok（48 路由 / 2639 内链）；gh-pages `302e49e`→`f7a5ead`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-codex-security-gap-batch` 已删（junction 先拆）；分支已删（was `f72b2f6`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 条目留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Codex安全参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/hatchet-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `597e6c3` 树 `14130042` exit 1，3 处追加型冲突：`CHANGELOG.md`（两侧条目都留）、`verify/ledger.tsv`（取 main 块，`mcp-envelope-per-call` 换分支 resync 版 + 追 2 新行）、`verify/history.tsv`（main 128 + 分支 28 按时间序归并 156）→ merge --no-ff **`6667a50`**（父 `597e6c3`+`7b43550`；16 文件 +1196/−9） | `git log` |
| 合并后补丁 | `c16f082`：`lib/commands/defs.mjs:36` 的 mcp summary 跟上 `mcp install` 新文案（startup-modules 守卫 drift；startup-modules+help+mcp 30/30） | 该 commit |
| 合并后门禁 | mcp+llms 27/27；validate + --prose ok；plugin --check current；eslint（--ignore-pattern `.worktrees/**`）0；verify status exit 0（113 holds + 6 waived，0 stale）；site build 49 页 + generate-llms 44 篇 + verify-static ok（48 路由/2639 内链）；test:fast **1252 / 1199 pass / 0 fail / 53 skip**（251.0 s，exit 0；首跑 1 fail = defs drift，修后全绿） | 本轮输出 |
| 站点 | gh-pages `f7a5ead`→`d03de97`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-hatchet-gap-batch` 已删（junction 先拆）；分支已删（was `7b43550`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 条目留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `工作流引擎参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/rules-sync（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `6b6789a` 树 `80297fd9` exit 1，**8 处冲突**（CHANGELOG、docs/cli(.en)、docs/design(.en)、lib/commands/index.mjs、verify/history.tsv、verify/ledger.tsv）→ 解决（design 串 `…\|validate\|audit\|mcp\|rules`；index 取 main 新形状 + rules 进 commands；history 168+14 归并 182；ledger 取 main 49 行换 waived amend 版 + 追 rules-sync-manifest）→ **并为 main 新静态表补登记**：`lib/commands/defs.mjs` 加 rules 条目 + Setup and health 组（commandNames 32）→ merge --no-ff **`78080c8`**（父 `6b6789a`+`d7bdeb5`；15 文件 +1015/−7） | `git log` |
| 合并后门禁 | rules+help+validate+isolation-law+startup-modules 64/64；validate + --prose ok；plugin --check current；eslint（--ignore-pattern `.worktrees/**`）0；verify status exit 0（114 holds + 6 waived，0 stale）；site build 49 页 + generate-llms 44 篇 + verify-static ok（48 路由/2639 内链）；test:fast **1274 / 1221 pass / 0 fail / 53 skip**（157.0 s，exit 0） | 本轮输出 |
| 站点 | gh-pages `d03de97`→`6c89c10`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-rules-sync` 已删（junction 先拆）；分支已删（was `d7bdeb5`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 条目留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `dot-agents参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/bloodbrowser-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `b7b63ee` exit 1，5 处冲突：`CHANGELOG.md`（`### 变更`：main 1 行 + 分支 3 行）、`docs/contributing(.en).md`（步骤 1 取分支版 + 步骤 2 取 main 版）、`verify/ledger.tsv` 2 块（取 main 120 行）、`verify/history.tsv`（时间戳归并 182+10=192 行）→ merge `bd6ffa2`（父 `b7b63ee` + `198c5d2`；11 文件 +430/−8） | 该 commit |
| 合并后 verify | 4 行 stale：`mcp-envelope-per-call`、`mcp-install-merge`（`test/mcp.test.mjs`）、`release-pin`、`release-dispatch`（`test/workflows.test.mjs`）→ run + sync → `b94ae4b`；verify status exit 0（114 holds + 6 waived，0 stale） | 该 commit + 本轮输出 |
| 合并后门禁 | mcp+workflows+release-check+startup-modules 46/46；validate + --prose ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1275 tests / 1222 pass / 0 fail / 53 skip** | 本轮输出 |
| 守卫修正 | 对接文档 7 处真实用户目录 → `C:\Users\<name>` 占位（`no-personal-paths` 首轮 2 fail 同因；修后守卫 16/16 + 全量复跑全绿） | 对接文档提交 |
| 站点 | gh-pages `6c89c10`→`21b0121`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `Desktop\100x\.worktrees\bloodbrowser-gap-batch` 已删（junction 先拆）；分支已删（was `198c5d2`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 三条留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `BloodBrowser参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/bloodwright-engine（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `5d4a003` exit 1，4 处冲突：`CHANGELOG.md`（`### 新增`：main 9 行 + 分支 1 行）、`分支对接合并/feat-write-denied-hint对接合并文档.md`（占位名两侧不同 → 取 main 的 `you`）、`verify/ledger.tsv`（取 main 120 行）、`verify/history.tsv`（时间戳归并 186+54=240 行）→ merge `7e60fa6`（父 `5d4a003` + `a320d72`） | 该 commit |
| 合并后修复 | `b5e1853` stamp+plugin（`100x-check-skill` compatibility 句跟上 bloodwright-core 口径）；`4b9dc63` `defs.mjs` browsers summary 跟上模块文案 | 两个 commit |
| 合并后 verify | 14 行 stale（`mcp-envelope-per-call` + 13 lifecycle，covers 含 `lib/mcp.mjs` / `lib/doctor.mjs`）→ mcp 19/19；WSL 满量 114/114 hold pass → 14 行 sync → `8b1d0db`；verify status exit 0（114 holds + 6 waived，0 stale） | 该 commit + 本轮输出 |
| 合并后门禁 | 定向 68 测（engine/browsers/pins/mcp/startup-modules/readme-spec/install-pin/help）；validate + --prose ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build（`npm ci --ignore-scripts` 重装后）+ verify-static ok；test:fast **1284 tests / 1231 pass / 0 fail / 53 skip** | 本轮输出 |
| 站点 | gh-pages `21b0121`→`4bf063f`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-bloodwright-engine` 已删；分支已删（was `a320d72`） | `git worktree list` |
| 发布 | 未发版 0.2.3；CHANGELOG 条目留 `[Unreleased]` | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Bloodwright参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/demolab-p2-batches（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `7cf901b` exit 1，3 处冲突：`lib/matrix.mjs` import 块（main 的 bloodwright resolveEngine 改动 vs 分支 contrast imports → 合并成四条 import，无 resolvePlaywright 残留）、`verify/ledger.tsv`（取 main 120 行 + 分支新行 `contrast-on-pixels`）、`verify/history.tsv`（时间戳归并 248+20=268 行）→ merge `42e8881`（父 `7cf901b` + `7277171`） | 该 commit |
| 合并后 verify | 5 行 stale：`brief-boundary`、`brief-markers`、`finding-detail-own`、`brief-forged-mark`、`triage-id-case`（covers 含 `lib/review.mjs`：rubric 第 9 条 Template tells 12 项）→ 5 行 run pass + sync → `a060506`；verify status exit 0（115 holds + 6 waived，0 stale，含新行 `contrast-on-pixels`） | 该 commit + 本轮输出 |
| 合并后门禁 | 定向 150 测（pixel-contrast / manifest-versions / matrix 31 真浏览器 / review / trust / rounds / startup-modules / help / context-budget）；validate + --prose ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1305 tests / 1250 pass / 0 fail / 55 skip** | 本轮输出 |
| 站点 | gh-pages `4bf063f`→`620a71c`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-demolab-p2-batches` 已删（两个 junction 随 worktree 移除，主 checkout node_modules 完好）；分支已删（was `7277171`） | `git worktree list` |
| 发布 | 未发版 0.2.3；本分支未改 CHANGELOG | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `DemoLab参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/brainmaxxing-profile-writeback（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `7894bb1` exit 1，1 处冲突：`CHANGELOG.md`（`### 变更`：main 3 行 + 分支 1 行）→ merge `bdfb94b`（父 `7894bb1` + `88a8cd9`；6 文件 +189） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale；改动 5 个文本文件不在任何 covers） | 本轮输出 |
| 合并后门禁 | 定向 24 测（context-budget / no-personal-paths / 命名守卫 / startup-modules / help）；validate + --prose ok；harnesses --check ok；plugin --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1305 tests / 1250 pass / 0 fail / 55 skip** | 本轮输出 |
| 环境修复 | 主树 node_modules 被上一轮 demolab worktree 移除穿过 junction 清空 → `npm ci`（root）+ `site npm ci --ignore-scripts` 重装；本轮 junction 用 `fs.rmdirSync` 先拆链接再删 worktree | 本轮输出 |
| 站点 | gh-pages `620a71c`→`23c9a8f`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-brainmaxxing-profile-writeback` 已删（junction 先拆，主树 node_modules 完好）；分支已删（was `88a8cd9`） | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Brainmaxxing参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/entry-docs-guard（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `aaa7d34` **exit 0 零冲突** → merge `9ac48ae`（父 `aaa7d34` + `fec400a`；7 文件 +212/−2） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale；无 covers `lib/validate.mjs` 的行） | 本轮输出 |
| 守卫修正 | 对接文档第 31 行真实用户目录 → `C:\Users\<name>` 占位（`no-personal-paths` 首轮 2 fail 同因 + `test-select --run` 连带；修后守卫 16/16） | 对接文档提交 |
| 合并后门禁 | 定向 48 测（validate / context-budget / startup-modules / help）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1306 tests / 1251 pass / 0 fail / 55 skip**（空闲机复跑干净绿，闭环分支 flaky 遗留） | 本轮输出 |
| 站点 | gh-pages `23c9a8f`→`b0f2d23`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-entry-docs-guard` 已删（node_modules junction 先拆，主树 node_modules 完好）；分支已删（was `fec400a`） | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `NocoBase参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/release-cache-zizmor（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `994624d` exit 1，4 处冲突：`CHANGELOG.md`（`### 新增`：main 1 行 + 分支 1 行）、`test/workflows.test.mjs`（release.yml 规则处两侧各追加 → 两边都留，其余自动并合）、`verify/ledger.tsv`（两块取 main 121 行）、`verify/history.tsv`（时间戳归并 256+8=264 行）→ merge `f8acd55`（父 `994624d` + `6464b9d`） | 该 commit |
| 合并后 verify | 2 行 stale：`release-pin`、`release-dispatch`（covers 含 `test/workflows.test.mjs` 并集）→ run pass + sync → `fb7fe5b`；verify status exit 0（115 holds + 6 waived，0 stale） | 该 commit + 本轮输出 |
| 合并后门禁 | 定向 27 测（workflows.test.mjs + trust-ci-scripts.test.mjs，含 ci-green 断言）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1306 tests / 1251 pass / 0 fail / 55 skip** | 本轮输出 |
| 站点 | gh-pages `b0f2d23`→`aa631dc`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-release-cache-zizmor` 已删（两个 junction 先拆，主树 node_modules 完好）；分支已删（was `6464b9d`） | `git worktree list` |
| 发布 | 未发版 0.2.3；Actions 恢复后首个 ci run 观察 `zizmor` job | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `DSPy参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/cursor-plugins-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `f9425f5` **exit 0 零冲突** → merge `c4ed58f`（父 `f9425f5` + `bcefd6d`；4 文件 +153/−2） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | manifest-versions 4/4；邻接 35 测（claude-plugin / dsh-plugin / startup-modules / help）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1307 tests / 1252 pass / 0 fail / 55 skip** | 本轮输出 |
| 站点 | 无站点内容变化 → gh-pages 不重建（保持 `aa631dc`） | 本轮判断（4 文件均不进站点源） |
| 清理 | worktree `.worktrees/feat-cursor-plugins-gap-batch` 已删（node_modules junction 先拆，主树 node_modules 完好）；分支已删（was `bcefd6d`） | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `CursorPlugins参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/ladybird-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `795f30b` exit 1，1 处冲突：`CHANGELOG.md`（`### 新增`：main 2 行 + 分支 2 行都留）→ merge `9ab055c`（父 `795f30b` + `8e2fd31`；13 文件 +761/−12） | 该 commit |
| 合并后修复 | `daffdba`：`test/check.test.mjs` 步骤对账抓到 `scripts/check.mjs` 的 STEPS 缺 main 新增的两条 eval selftest（`evals/routing`、`evals/check-skill`）→ 补 `routing-eval` / `check-skill-eval`，`--help` 名单断言同步 11 步；两条 selftest 本机 selftest ok；定向 19/19 | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | 定向 19 测（commit-lint + check）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1326 tests / 1271 pass / 0 fail / 55 skip** | 本轮输出 |
| 站点 | gh-pages `aa631dc`→`141244e`；verify-online 59/59（docs/contributing(.en).md 属站点源） | 本轮输出 |
| 清理 | worktree `.worktrees/feat-ladybird-gap-batch` 已删（node_modules junction 先拆，主树 node_modules 完好）；分支已删（was `8e2fd31`） | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Ladybird参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/noodle-skill-trigger-eval（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `262f0a4` **exit 0 零冲突**；首轮 `git merge` 被 ort 拒（分支把 `Noodle参考的结果计划指南.md` 从「未跟踪」带成 tracked，主 checkout 有同名旧版未跟踪 405 行）→ 备份并删旧文件后重跑成功 → merge `58a89bc`（父 `262f0a4` + `35586bf`；9 文件 +1103/−1） | 该 commit |
| 守卫修正 | 状态文件入库后 `no-personal-paths` 命中 6 处真实用户目录 → 改 `C:\Users\<name>` 占位；修后 16/16 | 状态文件提交 |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | `evals/skill/run.mjs --selftest` → selftest ok；`test/skill-eval.test.mjs` 4/4；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1328 tests / 1273 pass / 0 fail / 55 skip** | 本轮输出 |
| 站点 | 改动文件不进站点源 → gh-pages 不重建（保持 `141244e`） | 本轮判断 |
| 清理 | worktree `.worktrees/feat-noodle-skill-trigger-eval` 已删（junction 先拆）；分支已删（was `35586bf`） | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Noodle参考的结果计划指南.md`（本轮起 tracked）标「已合并」；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/bombadil-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `ce36467` exit 1，1 处冲突：`CHANGELOG.md`（`### 新增`：main 4 行 + 分支 1 行都留）→ merge `273d62d`（父 `ce36467` + `8ae3c35`；3 文件 +250） | 该 commit |
| 守卫修正 | 对接文档 3 处真实用户目录（lines 4/65/137）→ `C:\Users\<name>` 占位；修后守卫 16/16 | 对接文档提交 |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | 定向 37 测（cli-docs-claims / help / readme-spec / mcp / startup-modules）；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；test:fast 首轮 3 fail（2 = 文档路径同因；1 = `test/mutate.test.mjs` 负载 flake，隔离重跑 32/31/0）→ 修后复跑 **1329 tests / 1274 pass / 0 fail / 55 skip** | 本轮输出 |
| 站点 | 改动文件不进站点源 → gh-pages 不重建（保持 `141244e`） | 本轮判断 |
| 清理 | worktree `.worktrees/feat-bombadil-gap-batch` 已删（两个 junction 先拆，主树 node_modules 完好）；分支已删（was `8ae3c35`） | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Bombadil参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |


---

# workflow_status.md — 合并 feat/agent-skills-aggregator-gap-batch（2027-01-02）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `85879ab` **exit 0 零冲突** → merge `5fd41bb`（父 `85879ab` + `6611d4c`；28 文件 +1569/−164；CHANGELOG 自动合并双方条目都在） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | 定向 171 测（copy-update / description-overlap / trust-skill-lint / validate / doctor / harness-adaptation / install / install-npx / cli-docs-claims / check / commit-lint / help / startup-modules）171/166 pass / 0 fail；validate + --prose ok；plugin --check ok；harnesses --check ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok；test:fast **1348 tests / 1293 pass / 0 fail / 55 skip**（205 s） | 本轮输出 |
| 独立复审 | 合并执行者起只读 Critic（Explore）审 `c4ed58f..02d7131` → Approve（无阻塞）；作者会话第 2 轮小修 `7661d26` + 重同步 `3f5de2f` + 文档 `6611d4c` | 本轮输出 + 分支提交 |
| 站点 | gh-pages `141244e`→`d3efcca`；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-agent-skills-aggregator-gap-batch` 已删（node_modules junction 先拆，主树 node_modules 完好）；分支已删（was `6611d4c`）；孤儿 rehearsal worktree `.worktrees/base-5516b50` 与 `%TEMP%/rehearse-hatchet-gap` 已删 | `git worktree list` |
| 发布 | 未发版 0.2.3 | 对接文档 §9 |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Agent技能聚合参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — v0.2.4 发版（2027-01-03）

| 项 | 状态 | 证据 |
|---|---|---|
| 版本号 bump | 0.2.3→0.2.4：47 文件（package/lock/9 manifest/release.svg/README+en badge/install(.en)/CHANGELOG + stamp 15 skills + plugin 15）；`chore(release): 0.2.4 版本号、技能戳与插件副本` = dc4d03d | 该 commit |
| 发布包 | WSL Ubuntu（Node 22.23.2 / npm 10.9.8）`git archive HEAD` + `npm pack --ignore-scripts` ×2 字节一致；tgz 635705 B sha256 `81d53b28…`；pack-smoke ok；SHA256SUMS 96 B | 本轮输出 |
| release-check | `node scripts/release-check.mjs --tag v0.2.4` ok（首个带 CHANGELOG 的版本）；`docs/releases/v0.2.4.md` 入 b1658a5 | 本轮输出 |
| pin | install(.en) 3 处换 sha → release-pin（zh+en）ok；install-pin 9/9；`chore(release): 钉住 0.2.4 安装页` = b1658a5 | 本轮输出 |
| tag + release | tag v0.2.4 @b1658a5；gh release create（tgz + SHA256SUMS + notes）；assets digest 81d53b28…；下载复验 `sha256sum -c` OK | `evidence/V24-release-0.2.4.json` |
| 站点 | build 49 pages / 48 routes / 2639 links；gh-pages d3efcca→dc6eb8b（9 文件）；verify-online 59/59 | 本轮输出 |
| 静态门禁 | 定向 71/71；eslint 0；validate + --prose ok；verify status exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 全量 fast | **1348 tests / 1293 pass / 0 fail / 55 skip**（218.7 s） | 本轮输出 |
| 阻塞（不变） | Actions 被禁（无 CI run、无 attestation） | `known-issues.md` |

---

# workflow_status.md — 合并 feat/cloudy-gap-batch（2027-01-03）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `59d006a` exit 0，无冲突（树 `947a1ce3…`）→ merge `72dd1ba`（父 `59d006a` + `abe2a33`；5 文件 +347/−16） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）；`grep -c lib-mentions verify/*.tsv` = 0 | 本轮输出 |
| 合并后门禁 | 定向 9 测（lib-mentions 4 / readme-links 4 / skill-lists 1）9/9；validate + --prose ok；eslint（--ignore-pattern `.worktrees/**`）0；site build + verify-static ok（49 pages / 48 routes / 2639 links）；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（222.9 s） | 本轮输出 |
| 站点 | gh-pages `dc6eb8b`→`6d6e83c`（8 文件：design 中英 md+html、4 个 index）；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-cloudy-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 完好）；分支 `feat/cloudy-gap-batch` 已删（was `abe2a33`） | `git worktree list` |
| 发布 | 未发版（CHANGELOG 条目在 `[Unreleased]`） | 该 commit |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Cloudy参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/electron-liquid-glass-closeout（2027-01-03）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `066a8d4` exit 0，无冲突（树 `53c53151…`）→ merge `71b780f`（父 `066a8d4` + `36c8177`；1 文件 +230，纯文档） | 该 commit |
| 守卫修正 | 对接文档 §6 `cd` 行真实用户目录 → `C:/Users/<name>/`；`no-personal-paths` 首轮 1 fail → 修后 9/9 | 本提交 |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | validate + --prose ok；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（220.1 s） | 本轮输出 |
| 站点 | 站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`） | 本轮判断 |
| 清理 | worktree `.worktrees/feat-electron-liquid-glass-closeout` 已删（无 junction）；分支已删（was `36c8177`） | `git worktree list` |
| 发布 | 未发版（零产品改动，CHANGELOG 无条目） | 该 commit |
| 留痕 | 对接文档标已合并 + §6 合并记录（附录 A DONE）；状态文件 `ElectronLiquidGlass参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/liquidglassui-gap-batch（2027-01-03）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `3273c48` exit 0，无冲突（树 `e22db2e8…`）→ merge `da88134`（父 `3273c48` + `db02f9f`；3 文件 +247，含对接文档） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | validate + --prose ok；release-check --tag v0.2.4 ok；eslint（--ignore-pattern `.worktrees/**`）0；守卫 9/9；test:fast **1350 / 1295 pass / 0 fail / 55 skip**（177.8 s） | 本轮输出 |
| 站点 | 站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`） | 本轮判断 |
| 清理 | worktree `.worktrees/feat-liquidglassui-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 66/234 完好）；分支 `feat/liquidglassui-gap-batch` 已删（was `db02f9f`） | `git worktree list` |
| 发布 | 未发版（CHANGELOG 条目在 `[Unreleased]`） | 该 commit |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `LiquidGlassUI参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/glisse-gap-batch（2027-01-03）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `99811bd` exit 1 唯一冲突 `CHANGELOG.md`（追加型）→ 手工解（`### 新增` 分支 → `### 变更` lgui → `### 修复` cloudy，三节并存）→ merge `94ae79c`（父 `99811bd` + `fda9719`；9 文件 +273，含对接文档） | 该 commit |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | validate + --prose ok；build-claude-plugin --check current；eslint（--ignore-pattern `.worktrees/**`）0；定向 18 测 18/18；守卫 10/10；test:fast **1351 / 1296 pass / 0 fail / 55 skip**（224.8 s） | 本轮输出 |
| 站点 | 站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`） | 本轮判断 |
| 清理 | worktree `.worktrees/feat-glisse-gap-batch` 已删（无 junction，主树 node_modules 66/234 完好）；分支 `feat/glisse-gap-batch` 已删（was `fda9719`） | `git worktree list` |
| 发布 | 未发版（CHANGELOG 条目在 `[Unreleased]`） | 该 commit |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `Glisse参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |

---

# workflow_status.md — 合并 feat/flutter-liquid-glass-gap-batch（2027-01-03）

| 项 | 状态 | 证据 |
|---|---|---|
| 预演 + 合并 | merge-tree 对 main `ffb031b` exit 1 唯一冲突 `CHANGELOG.md`（追加型）→ 手工解（分支两条 `### 新增` 追加到 main `### 新增` 节尾）→ merge `dbdd283`（父 `ffb031b` + `7eeb77d`；14 文件 +342/−15） | 该 commit |
| 守卫修正 | 对接文档 4 处真实用户目录 → `<name>` 占位；修后守卫 9/9 | 本提交 |
| 合并后 verify | `verify status` 直接 exit 0（115 holds + 6 waived，0 stale） | 本轮输出 |
| 合并后门禁 | validate + --prose ok；定向 36 测 36/36；eslint（--ignore-pattern `.worktrees/**`）0；守卫 9/9；test:fast **1352 / 1297 pass / 0 fail / 55 skip**（184.5 s） | 本轮输出 |
| 站点 | `docs/contributing(.en).md` 属站点源 → gh-pages `6d6e83c`→`29a7340`（8 文件）；verify-online 59/59 | 本轮输出 |
| 清理 | worktree `.worktrees/feat-flutter-liquid-glass-gap-batch` 已删（两个 Junction 先拆，主树 node_modules 66/234 完好）；分支已删（was `7eeb77d`） | `git worktree list` |
| 发布 | 未发版（CHANGELOG 条目在 `[Unreleased]`） | 该 commit |
| 留痕 | 对接文档标已合并 + §6 合并记录；状态文件 `FlutterLiquidGlass参考的结果计划指南.md` 补「已合并」（未跟踪）；audit-history 同轮一节 | 本提交 |
