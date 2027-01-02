# tested-scope.md — 已测试范围与未测边界（避免重复劳动）

> 最近更新：2026-12-28 18:55（加入 verify 台账修复轮）。跑过且通过的不要重跑；改动触及相关路径才重跑。

## 已测（2026-12-28，v2.2）

| 范围 | 命令 | 结果 | 何时需重跑 |
|---|---|---|---|
| 站点构建 + 内容同步 | `cd site && npm run build` | 43 页 | 改 `site/` 或 `docs/*.md` |
| 静态断言 + heading 跳级 | `node scripts/verify-static.mjs` | ok（42/1970/0/0） | 同上 |
| E2E 40 项（含 axe 42 路由、移动端展开态） | `node scripts/verify-e2e.mjs` | 40/40 | 改组件/样式/交互/脚本 |
| 压测 | `node scripts/verify-load.mjs` | gate ok | 改页面资源体积/迁主机 |
| Lighthouse | `node scripts/lighthouse.mjs` | a11y 100 / SEO 100 / bp 100 / perf 90–100 | 大改页面/资源时重跑（v2.2 未重跑） |
| 线上 | `node scripts/verify-online.mjs` | 59/59 | 每次 push 部署后 |
| 依赖审计 | `npm audit --omit=dev --registry=https://registry.npmjs.org` | 0 | 改依赖/lock |
| readme 守卫 | `node --test test/readme-spec.test.mjs test/readme-links.test.mjs` + 5 个 `--check` | 10 pass / exit 0 | 改 README/spec |
| workflow 测试 | `node --test test/workflows.test.mjs` | 13/13 | 改 `.github/workflows/*` |
| prose 校验 | `node bin/100x.mjs validate --prose` | ok | 改文档字样 |
| 全量 fast | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | 1278/1225 pass/0 fail/53 skip（D 修复后，412 s） | 发版前 |
| 全量 | `npm test` | 1278 / 1270 pass / 0 fail / 8 skip（D 修复后，462 s） | 发版前 |
| 台账 gate | `node bin/100x.mjs verify status` | exit 0，110 holds + 4 waived | 改被 covers 的代码或 test 后必跑 |
| verify 单测 | `node --test test/verify.test.mjs` | 16 pass（含超时杀树；改 lib/verify.mjs 后重跑） | 改 `lib/verify.mjs` |
| readme-spec 守卫 | `node --test test/readme-spec.test.mjs` | 6 pass（含顺序断言） | 改 spec/README |
| UI 深审（线上） | `node site/scripts/verify-ui-deep.mjs` | 7 页 149 个去重可见链接 0 失败；mobileNav 开合 ok | 改站点交互/线上部署后 |

## 未测 / 只做静态确认

- 人工读屏（VoiceOver/NVDA）—— 未做。
- 真实用户路径（搜索进入、社交分享卡片预览）—— 未做。
- INP 实测 —— 未做（TBT 代替）。
- 真实移动设备 —— 只有 390×844 Playwright 模拟。
- `astro check` —— 未接。
- 大规模并发 / 持续压测 —— 只有 20 并发 × 5s 本地。
- 无数据库、无 API 服务端：SQL/迁移/事务/队列/缓存一致性类检查不适用。

## 2026-12-29 晚 · 处刑审查修复与终局审计复核

- `npm test`（D-01 后）1280 / 1272 pass / 0 fail / 8 skip（344.6 s）；`node --test test/install-pin.test.mjs` 9/9；`npx eslint .` 0；`validate --prose` ok；`verify status` exit 0。
- site：build 43 + verify-static ok；verify-e2e 40/40；verify-online（0.2.2 线上）59/59；verify-ui-deep 7 页 149 链接 0 失败。
- 陌生人：v0.2.2 tarball → 沙箱 HOME `install` ok（24 events）；`doctor` 26 项 22 ok / 4 warn（沙箱预期：PATH / judge / unslop / playwright）。
- `curl -fsSLO` install 页 URL → 690986 B，sha256 `9403f542…` 与页面一致。

## 2026-12-31 · 去原作者化 + 主控审计轮

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| fast 全套（review 前） | `X100_FAST=1 node --test test/*.test.mjs` | tests 1264 / pass 1211 / fail 0 / skip 53（487.6 s） | 本轮输出 |
| fast 全套（review 修复后，终态） | 同上 | tests 1260 / pass 1207 / fail 0 / skip 53（656.8 s） | 本轮输出 |
| validate --prose | `node bin/100x.mjs validate --prose` | validate ok. prose lint ok | 本轮输出 |
| lint | `npm run lint` | 0 | 本轮输出 |
| 站点构建 | `cd site && npm run build` | 41 html / 40 routes | 本轮输出 |
| verify-static | `node site/scripts/verify-static.mjs` | ok；1800 内链，anchorMiss 0 | 本轮输出 |
| verify-e2e | `node site/scripts/verify-e2e.mjs` | 40/40（首跑发现 docs 计数 19 写死 → 改动态后 40/40） | 本轮输出 |
| verify-online（gh-pages 后） | `node site/scripts/verify-online.mjs` | 59/59 | 本轮输出 |
| 其它 --check | diagrams/vendor/stamp/plugin | 0 diff / ok / ok / ok | 本轮输出 |
| copy 更新沙箱实测 | 自写 probe（sandbox+cli） | 旧副本 --copy 无 copy 事件；新包 --copy → updated；新包 plain install → conflict exit1；全局 doctor → cli link/skill fail；副本 doctor → ok | evidence/rebrand-audit-2026-12-31.json |
| npm run trust | `node scripts/trust.mjs` | skill-lint pass；audit-status FAIL 26 problems（lza6 无审计）；scorecard skipped | 本轮输出 |
| scorecard remote | `node scripts/scorecard-gate.mjs --mode remote` | FAIL：CI-Tests -1、SAST 0 | 本轮输出 |
| gh run list | `gh run list -L 6` | 最后 run 2026-12-28T17:21Z；Actions 被禁，abf17ad/658fcdb 无 CI run | 本轮输出 |

## 2026-12-31 第二轮 · v0.2.3 发版

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| bump 后子集 | `node --test test/readme*.test.mjs test/install-pin.test.mjs test/manifest-versions.test.mjs test/claude-plugin.test.mjs test/package.test.mjs test/skill-spec.test.mjs` | 62/62 | 本轮输出 |
| release-pin | `node scripts/release-pin.mjs <tgz>` | ok（matches docs/install.md） | 本轮输出 |
| install-pin | `node --test test/install-pin.test.mjs` | 9/9 | 本轮输出 |
| fast 全套 #1 | `X100_FAST=1 node --test test/*.test.mjs` | 1255 / 1201 pass / **1 fail** / 53 skip（281.3 s）→ 命名守卫抓到 change-index.md | test-out5 |
| 修复复验 | `node --test <命名守卫 test 文件>`（文件名含 legacy 词，此处不转写；+ evidence 改写后复跑） | 3/3 | 本轮输出 |
| fast 全套 #2（终态） | 同上 | **1255 / 1202 pass / 0 fail / 53 skip（233.1 s）** | test-out6 |
| validate --prose / lint / checks | validate --prose；npm run lint；vendor/stamp/plugin --check；readme-diagrams | ok / 0 / ok / 0 diff | 本轮输出 |
| site build + verify-static | `cd site && npm run build && node scripts/verify-static.mjs` | 41 html / 40 routes / ok（node_modules 被清后 npm ci 重装） | 本轮输出 |
| verify-online | `node site/scripts/verify-online.mjs`（gh-pages c44ba4b 后） | 59/59 | 本轮输出 |
| release download | `gh release download v0.2.3` → sha256sum | 567309bc… = pin | 本轮输出 |

## 2027-01-01 · 01-01 四波合并收尾（终极主控提示词轮）

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| 全量 fast（context-budget-gate 合并后） | `npm run test:fast` | 1133 tests / 1080 pass / 0 fail / 53 skip（365 s） | 本轮输出 |
| 全量 fast（instructor-gap-batch 合并后） | `npm run test:fast` | 1154 tests / 1101 pass / 0 fail / 53 skip（346 s） | 本轮输出 |
| 定向 test-select + review | `X100_FAST=1 node --test --test-concurrency=2 test/test-select.test.mjs test/review.test.mjs` | 51/51（13 + 38） | 本轮输出 |
| test:changed 实跑（R1 真实使用） | `npm run test:changed`（工作区改 `CHANGELOG.md`） | 15/15，选 3 个全仓扫描测试（fuzz-targets / no-personal-paths / 命名守卫），exit 0 | 本轮输出 |
| verify status | `node bin/100x.mjs verify status > out 2>&1; echo $?` | exit 0；109 holds + 4 waived，0 stale（合并后 resync `release-dispatch`，`03da7d2`） | 本轮输出 |
| 静态门禁 | release-check ok（0.2.3）；validate --prose ok；npm run lint 0；skill-lint ok；readme-message 0；harnesses-docs ok；evals --selftest ok；no-personal-paths 3/3 | 全过 | 本轮输出 |
| site build + verify-static | `cd site && npm run build && node scripts/verify-static.mjs` | 49 pages；2590 links / 0 anchor misses / ok | 本轮输出 |
| verify-e2e | `node site/scripts/verify-e2e.mjs` | 40/40（截图 `git checkout -- evidence/screenshots` 已还原） | 本轮输出 |
| verify-load（本地压测） | `node site/scripts/verify-load.mjs` | 20 并发 × 5.01 s：9976 req，0 err，1992 QPS，p50 8.92 / p95 17.15 / p99 21.41 ms，gate ok | 本轮输出 |
| verify-online（gh-pages 后 ×2） | `node site/scripts/verify-online.mjs` | 59/59（`89e72e7` 与 `c212a9f` 后各一次） | 本轮输出 |
| 独立 reviewer | 只读子代理审最终状态与本轮改动 | 见 `evidence/V23-merge-closeout.json` 的 review 字段 | 文件 |

## 2027-01-03 · v0.2.4 发版

| 项 | 命令 | 结果 | 证据 |
|---|---|---|---|
| release-check | `node scripts/release-check.mjs --tag v0.2.4` | ok（0.2.4 条目 + tag） | 本轮输出 |
| 定向（版本/发布） | `node --test test/readme*.test.mjs test/install-pin.test.mjs test/manifest-versions.test.mjs test/claude-plugin.test.mjs test/package.test.mjs test/skill-spec.test.mjs test/release-check.test.mjs test/release-provenance.test.mjs` | 71/71（70.0 s） | 本轮输出 |
| eslint | `npx eslint .` | 0 | 本轮输出 |
| pack-smoke + 构建 | WSL：`node scripts/pack-smoke.mjs`；`npm pack --ignore-scripts` ×2 | ok；两次构建字节一致（sha 81d53b28…，635705 B） | 本轮输出 |
| release-pin | `node scripts/release-pin.mjs <tgz>`（zh + en） | ok（matches docs/install.md / install.en.md） | 本轮输出 |
| install-pin | `node --test test/install-pin.test.mjs` | 9/9 | 本轮输出 |
| 全量 fast | `npm run test:fast` | **1348 tests / 1293 pass / 0 fail / 55 skip**（218.7 s，exit 0） | 本轮输出 |
| site build + verify-static | `cd site && npm run build && node scripts/verify-static.mjs` | 49 pages / 48 routes / 49 html / 2639 links / ok | 本轮输出 |
| verify-online | `node site/scripts/verify-online.mjs`（gh-pages dc6eb8b 后） | 59/59 | 本轮输出 |
| release download | `gh release download v0.2.4` → `sha256sum -c SHA256SUMS` | OK（81d53b28… = pin） | 本轮输出 |
