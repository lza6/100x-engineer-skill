# optimization-log.md — 优化记录、压测基线、研究 backlog

> 最近更新：2026-12-28。

## 性能基线（本地，v2.1/v2.2）

| 指标 | 值 | 时点/条件 |
|---|---|---|
| 首屏 JS（请求总和） | 10 文件 / 1,314,289 bytes（约 137.4KB gz） | `verify-e2e` 实测（`evidence/verify-e2e.txt` `perf:` 行） |
| 首屏 CSS | 10,467 bytes | 同上 |
| three 加载 | 仅 window load 后 + requestIdleCallback；实测 loadAt ~103–285ms → threeAt ~160–382ms | verify-e2e 断言 `threeAt > loadAt` |
| 压测（20 并发 × 5s，本地静态） | 3193 QPS / p95 11.31ms（空载）；2869/13.51；720/51.1（机器忙）；gate errors 0 && p95≤100ms | `evidence/verify-load.txt` |
| 压测（20 并发 × 5s，2027-01-01 合并收尾轮） | 1992 QPS / p95 17.15ms / p99 21.41ms / 0 err（并行会话在跑，机器较忙）；gate ok | 本轮 verify-load 输出 |
| Lighthouse（4 targets） | a11y 100 / SEO 100 / best-practices 100 / perf 90–100；LCP 0.76–1.33s；CLS 0；TBT 0–202ms | `evidence/lighthouse.json`（v2.1 时点） |
| npm audit | 0 vulnerabilities（astro 7.5.3 + overrides） | `evidence/npm-audit.txt` |

## 已做优化

- astro 5.18.2 → 7.5.3 + `@astrojs/react` 7.1.11 + overrides：清 scorecard Vulnerabilities（13 OSV → 0）。
- three.js 从首屏延迟到 `load`+idle；新增 `innerWidth <= 820` 门；同时最多 1 个 WebGL 场景。
- 任务列表符号化（去 28 个无 label checkbox）；`github-dark-default` 主题（注释对比度 3.62 → 6.15）。
- heading 层级规范化（整篇判定）+ `verify-static` 跳级门禁。
- `sync-content` 计算 stats（14/33/98）替代首页硬编码 97。

## 未做 / 不适用

- 图片格式优化（WebP/AVIF）：站点图片为文档截图，已有 `loading` 属性由 Astro 输出；收益不确定，未做。
- CDN / 缓存头：GitHub Pages 托管，无控制权，不适用。
- 服务端限流 / 熔断 / 队列：无服务端，不适用。

## 研究 backlog（Agent 搜实践收菜轮，2026-12-28）

explorer 子代理 1 轮（WebSearch 在本环境无结果，WebFetch 官方文档）。8 条 → 采纳 1、仅记录 1、跳过 2、backlog 4。

| # | 发现 | 来源 | 评估 | 处置 |
|---|---|---|---|---|
| 1 | axe 补 `best-practice` 标签（之前只跑 WCAG 标签：heading-order、region、empty-table-header 等从未被检查） | axe-core rule-descriptions | S · 低风险 · 高适用 | **已采纳**：`verify-e2e` 两处 axe 加 `best-practice`；扫出 `/docs/plans-and-setup/`×2 共 6 个空表头 → `sync-content` 的 `labelEmptyTableHeaders` 给空表头格加 `<span class="sr-only">项目/Item</span>` + `.sr-only` 样式；e2e 40/40 复验 |
| 2 | Lighthouse 加 LCP≤2500 / CLS≤0.1 / TBT≤200 预算门禁 | lighthouse-ci configuration | S · 低风险 | **backlog**：本机负载时 LCP 曾 3.3s、TBT 202ms → 硬门禁会假红；先把 lighthouse 放进独立/CI 机再开 |
| 3 | 外链定期检查（lychee-action，周跑 warn 级） | lycheeverse/lychee | S · 低风险 | **backlog**：需新增 workflow → 要改 `test/workflows.test.mjs` 白名单；外网抖动，留待单独批次 |
| 4 | ClientRouter 客户端导航回归 E2E（脚本重挂 / 主题 / 滚动位置） | docs.astro.build view-transitions | S · 低风险 | **backlog**：加 1 条 e2e 即可，v0.3 可选 |
| 5 | release-please 自动版本 / CHANGELOG | googleapis/release-please | M | **backlog**：站点发布目前靠 tag 手工约定，非阻塞 |
| 6 | CSP meta 不支持 `frame-ancestors`（点击劫持防护在 Pages 上无解） | MDN CSP/frame-ancestors（last modified 2026-08-27） | S · 仅记录 | 记录到 `known-issues.md`；不为此加脚手架 |
| 7 | SRI | MDN Subresource Integrity（2026-04-14） | — | 跳过：同源资源 SRI 无意义；ES module 无 integrity 语义；误加会断脚本 |
| 8 | i18n / sitemap hreflang | Astro sitemap 文档、Google Search Central | — | 已满足（zh-CN/en/x-default 三组） |

## 研究 backlog 第 2 轮（Agent 管理 Agent，主控，2026-12-28）

explorer 子代理 1 轮（WebSearch/WebFetch），7 条。本轮只记录（不碰 `.github/workflows`：与并发会话 archive 轮同树，改 CI 要同步 `test/workflows.test.mjs` 断言，留独立批次）。

| # | 发现 | 来源 | 评估 | 处置 |
|---|---|---|---|---|
| 1 | ci 的 `macos-latest` 移出 PR 门禁（只在 push-to-main / 周跑）；PR 门禁留 ubuntu 22/24 | docs.github.com/actions runners | S · 高适用（正对 fork 环境 macos runner 容量红） | **backlog**：改 `ci.yml` + `test/workflows.test.mjs` |
| 2 | 可选 Node 26 job：`--test-randomize` / `--test-forbid-only` / 显式 `--test-concurrency` | nodejs.org/api/test.html | S · 中高（105 test files，顺序依赖未测） | **backlog**：Node 26 本机没有，先在 nightly 试 |
| 3 | 周跑 Playwright+axe 对 `dist`（continue-on-error） | axe-core / lighthouse-ci | M · 中（a11y 目前只在本地跑） | **backlog** |
| 4 | release 产物加 SBOM：`npm sbom --sbom-format=cyclonedx` | scorecard docs | S · 中 | **backlog**（release 维护者流程未动） |
| 5 | `--experimental-test-coverage` + `lineCoverage` 门禁 | nodejs.org/api/test.html | S-M | **backlog only**（阈值会抖） |
| 6 | OpenSSF Best Practices badge（CII） | scorecard docs | M · 低中 | **backlog only**（外部申请） |
| 7 | fast-check shrinking / Stryker `--since` | fast-check / stryker | L · 低 | 跳过：已有 Jazzer fuzzing + 40+ `verify/mutation/*.txt` |

## 研究 backlog 第 3 轮（explorer 子代理，2026-12-29；WebSearch 空结果，WebFetch 官方文档可用）

> 10 条候选（不与前两轮重复）。本轮处置：**全部记 backlog，未执行**——Actions 被禁 → CI 类无法在 CI 验证；axe/astro check 类需重跑 e2e / 改 lockfile，留作单独批次。停止条件：到达轮次上限。

| # | 实践 | 来源 | 适用性 / 收益 | 成本 · 风险 | 验证方式 | 结果 |
|---|---|---|---|---|---|---|
| 1 | axe 加 `wcag22aa` 标签并显式启用 `target-size`（默认 disabled） | w3.org WAI WCAG 2.2；deque target-size | verify-e2e 只跑 wcag2a/2aa/21a/21aa/best-practice → SC 2.5.8 未跑；axe-core 4.14.1 已装 | S · 中（可能揪出 <24px 目标） | 跑 verify-e2e 看新 axe 行 | backlog |
| 2 | `actions/dependency-review-action` 作为 PR job（fail-on-severity high，不改权限） | docs.github.com dependency review | dependabot 4 生态 PR 无漏洞门；只有 Scorecard 仓库级 | S · 低（需同步 ci-green.needs / workflows.test 断言） | workflows.test 绿 + 一个含漏洞的 PR 红 | backlog |
| 3 | zizmor 审 `.github/workflows`（模板注入/artipacked/权限等） | docs.zizmor.sh | 现状只靠手写 regex 断言；zizmor 独立审计 | S-M · 低中（新 workflow 会破 workflows.test 文件清单） | `zizmor .github/workflows` exit 0 | backlog |
| 4 | immutable releases（draft→upload→publish） | docs.github.com immutable-releases | release.yml 已 attest；锁 tag+assets 防换包 | S-M · 中（改 release 步骤顺序，workflows.test 断言） | `gh release view --json isImmutable` = true | backlog |
| 5 | `@astrojs/check` + typescript → `astro check` | docs.astro.build typescript | site tsconfig strict 但没类型检查（known-issues/P3-104 已有） | S-M · 低中（lockfile churn） | `npx astro check` exit 0 | backlog |
| 6 | `node --test --test-shard=i/n` 分片（矩阵内加 shard 维） | nodejs.org/api/cli --test-shard | ~105 test 文件；macOS 移除后每腿变慢；workflows.test 禁 `if:` | S · 低中（跨文件临时状态可能撞） | 两片 pass 数并集 == 全量 | backlog |
| 7 | dependabot 加 `npm /site` 条目 | docs.github.com dependabot | site lock（astro/react/three/playwright/axe）无版本更新 PR | S · 低（workflows.test 断言生态列表数 4→5） | 合并后 ≤1 PR/周 | backlog |
| 8 | 把 `verify-online.mjs` 接进 workflow（schedule/after deploy，continue-on-error） | repo 脚本 + GitHub schedule 文档 | 59 项线上检查从未自动跑；现在只手跑 | S · 低（网络抖 → continue-on-error） | workflow_dispatch 后 job summary 59 PASS | backlog |
| 9 | CLI UX：未知命令/参数给 nearest suggestion、usage 错误 exit 2 | clig.dev | lib/cli.mjs 现在 exit 1 且只提示 help；scripts/release-pin.mjs 已用 exit 2 | S · 低（errors.test 文本断言要改） | help.test 新 case 绿 | backlog |
| 10 | 非 CliError 崩溃写 Node diagnostic report（本地、exclude-env） | nodejs.org/api/report | bin/100x.mjs 现在只打印 message | S-M · 中（隐私/落盘） | 模拟 throw → report.json + 无 env 值 | backlog |

## 2026-12-31 · Agent 搜实践收菜轮（fork 去品牌化主题）

- explorer（WebSearch×2 空、WebFetch×6）返回 6 条，适用性评估：
  1. MIT 署名义务（choosealicense / apache howto）：LICENSE 原版权行保留即满足 MIT；建议加 Credits/NOTICE——**不采纳**（与用户「原作者信息不要有」冲突；已在报告列为合规备注）。
  2. skills CLI 官方 `npx skills check` / `npx skills update`：现有 docs 用 `npx skills update -g`（原有写法，未改）；未验证 `check` 子命令 → backlog，不动。
  3. SKILL.md frontmatter 补 license/metadata：已具备（`license: MIT` + metadata.author/version/repository）。
  4. npm 全局更新 `npm update -g` 受 semver 限制：文档已写「npm update -g 找不到新版本」。
  5. GitHub 许可页引用：无动作。
  6. 商标/品牌：已换名为 lza6 仓库名（沿用 100x 项目名——不改为用户决定）。
- 结论：无新增可执行高价值项；停。

## 2026-12-31 · 研究 backlog 第 4 轮（六分支收拢轮，explorer 子代理 8 条 + 实跑 2 个本地工具）

> 主控评估：收拢轮不扩大改动面；以下全部只读记录。zizmor / actionlint 已在本机实跑（uvx，未改库）。

| # | 实践 | 来源 | 适用性 / 收益 | 成本 · 风险 | 验证方式 | 结果 |
|---|---|---|---|---|---|---|
| 1 | GitHub Immutable Releases + draft→资产→发布 | docs.github.com immutable-releases | release.yml 现先 create 再 upload，开 immutable 会失败；改 draft 流 | S-M · 中（改 release.yml，workflows.test 有断言） | 预发布 tag 演练 | backlog |
| 2 | npm Staged Publishing（`npm stage publish` + 2FA 审批） | docs.npmjs.com staged-publishing | 已有 trusted publishing + provenance；多一道人工校验 | M · 依赖 Actions 恢复 + npm CLI ≥ 11.15.0 | prerelease 演练 | backlog（需 Actions） |
| 3 | zizmor + actionlint 工作流静态审计 | github.com/woodruffw/zizmor；rhysd/actionlint | 6 个 workflow 的 run: 脚本无独立审计；Actions 禁期本地可跑 | S · 低（独立工具） | 本地实跑 | **已跑**：actionlint 0 问题；zizmor 24 findings（22 内联抑制，剩 2 条 high = release.yml setup-node 缓存 cache-poisoning，低置信度）→ 修 release.yml 记 backlog |
| 4 | Node 覆盖率阈值 + 快照测试 | nodejs.org/api/test | 大量 CLI 文本/JSON 断言适合快照；覆盖率阈值防回退 | M · 中（experimental；Node 22/24 序列化差异） | 先取覆盖率基线 | backlog |
| 5 | Pagefind 静态全文搜索 | pagefind.app/docs | 中英双语文档站无搜索 | M · 低中（devDependency + 构建步骤 + 体积） | 构建后查体积、中文词 e2e | backlog |
| 6 | lychee 外链死链检查 | github.com/lycheeverse/lychee | verify-static 只查站内；README/docs 外链无门禁 | S-M · 低（独立二进制） | `lychee --offline` 先行 | backlog |
| 7 | 技能 description 触发评估 | agentskills.io skill-creation | 13 个技能 description 互相点名；触发边界未评估 | M · 需模型预算 | 10 正/10 负 query | backlog |
| 8 | `astro check` 类型检查 | docs.astro.build typescript | site 无 .astro/.ts 类型检查（known-issues P3-104 已有） | S-M · 低中（加 2 个 devDependency） | `npx astro check` | backlog |
| 9 | （顺带发现）ci.yml 未跑 validate-spec.mjs / release-check.mjs | 本地 grep | 恢复 Actions 后补进 ci-green | S · 低 | — | backlog（等 Actions） |

- 结论：除第 3 条已实跑取证外无改动；无本轮可顺手执行的低风险项。

## 2027-01-01 · 研究 backlog 第 5 轮（01-01 合并收尾轮，explorer 子代理 8 条）

> 主控评估：收尾轮不扩改动面，全部只读记录。explorer 实跑取证两条：`claude plugin validate --profile directory --strict ./plugins/100x` → "Validation passed" exit 0（本机 Claude Code 2.1.358）；`gh api repos/lza6/100x-engineer-skill/rulesets` → 空、`branches/main/protection` 404、`delete_branch_on_merge=false`。

| # | 实践 | 来源 | 适用性 / 收益 | 成本 · 风险 | 验证方式 | 结果 |
|---|---|---|---|---|---|---|
| 1 | `claude plugin validate --profile directory --strict ./plugins/100x` 接入 `npm run trust`（PATH 无 claude 记 SKIPPED） | code.claude.com plugins-reference / cli-reference | 现在只是 contributing 里的手工步骤；trust 只有 skill-lint / audit-status / scorecard 三步 | S · 低（只读；CI 镜像无 claude 自然 skipped） | 实跑 exit 0（已验）；删 manifest 一个路径应 exit 1 | backlog（建议首选） |
| 2 | 官方 `claude plugin eval`：为 plugins/100x 建 evals 用例（Skill 触发 grader / regex / llm），有无插件对照看 Δ | code.claude.com plugin-evals | evals/agentic 只有无模型隐藏检查自测；"13 个技能是否被自然触发"从未量化 | M–L · 中（真实模型额度；默认阈值 1.0 易抖） | `--case <name> --runs 1 --ablation none` 单例试水 | backlog（天花板最高；需模型额度） |
| 3 | `.npmrc` 供应链护栏：`ignore-scripts=true`（今天可用）+ `min-release-age=7`（npm 11.21+） | docs.npmjs.com npm config v11 | 仓库无 .npmrc；CI 用 `npm ci --ignore-scripts` 但本机 `npm install` 会跑 devDependency 脚本 | S · 中（刚升级的锁版本会被拦需 exclude；本机 npm 11.6.4 尚无该键） | `npm config get min-release-age`；`npm ci` 通过 | backlog |
| 4 | `core.hooksPath=.githooks` + pre-push 跑 `skill-lint` + `validate --prose` | git-scm githooks | Actions 禁期 push 不触发任何检查；两个秒级只读脚本兜底 | S · 低-中（push 慢几秒；`--no-verify` 可绕，目标是防忘） | 改坏技能文本 push 被拦 exit 1；恢复通过 | backlog（建议首选） |
| 5 | `bin/100x.mjs` 入口调 `module.enableCompileCache()`（Node 22.8+ 需 typeof 判断） | nodejs.org node:module | 94 个测试文件约 1150 个测试反复 spawn CLI，每次冷解析 lib/*.mjs | S · 低（1–2 行，不写仓库；coverage 开启时自动失效） | 计时 `node bin/100x.mjs --version` 前后；test:fast 用时对比 | backlog |
| 6 | main 分支 ruleset（禁删除、禁强推、非 fast-forward 拒绝）+ `delete_branch_on_merge=true` | docs.github.com rulesets | 实测 rulesets 空、main protection 404、delete_branch_on_merge=false；禁删/禁强推不依赖 Actions，"必需状态检查"在禁期无用 | S · 低（owner 仓库设置；不挡正常直推） | `gh api repos/lza6/100x-engineer-skill/rulesets --jq '.[].name'` 非空 | backlog（需 owner 在 GitHub 设置） |
| 7 | 根 `plugin.json` 按 agent-plugins.org schema 1.0.0 校验（vendor schema 进 fixture 离线校验） | agent-plugins.org | 根清单已声明 `$schema`；`test/manifest-versions.test.mjs` 只比对版本号无字段级校验 | S · 低（标准年轻，字段可能变） | 校验通过；改 `author` 为字符串应失败 | backlog |
| 8 | `.github/dependabot.yml` 显式 `cooldown:`（default-days / semver-major-days） | docs.github.com dependabot options | 4 个 ecosystem 均未写；默认已有 3 天 cooldown，边际收益低 | S · 低 | 下次 dependabot PR 创建时间 ≥ 设定天数 | backlog（低优先） |

- 结论：全部记 backlog（收尾轮不扩改动面）；explorer 排序：先 #1、#4（S 成本零外部依赖），#5 次之，#2 天花板最高但要模型额度。停止条件：到达轮次上限（1 轮）。

## 2027-01-02 · 研究 backlog 第 6 轮（01-02 合并收尾轮，explorer 子代理 7 条；WebSearch 空、来源为官方文档直抓）

> 主控评估：收尾轮不扩改动面，全部记 backlog。#1 评估：本仓 15 个技能最长 description 约 710 字符，离 1536 截断线还远，门禁型改动留下一轮；#7 是文档级一行，随 #6 一起排。

| # | 实践 | 来源 | 适用性 / 收益 | 成本 · 风险 | 验证方式 | 结果 |
|---|---|---|---|---|---|---|
| 1 | Skill frontmatter 裁剪与字段校验（description+when_to_use 在 skill list 被截断于 1536 字符；SKILL.md 建议 <500 行；未知字段静默忽略、字段名须精确） | https://code.claude.com/docs/en/skills | 15 个 skill 无长度/字段名校验；超长部分触发时不可见（当前最长 ~710 字符，未近线） | 极低（纯静态 lint + 反例测试） | description 1600 字符反例断言失败、现有 15 skill 全过 | backlog |
| 2 | 用 when_to_use 承载触发短语，description 只写「做什么」 | 同上 | 与 description-overlap gate 同源；拆字段可双降 overlap 与长度 | 低（改 15 个 SKILL.md + 更新 gate） | overlap gate + skill trigger eval 对比 | backlog（与 #1 一起排期） |
| 3 | Node 内置覆盖率阈值（run coverage* / --experimental-test-coverage） | https://nodejs.org/api/test.html | ~1348 个 test:fast 无覆盖率门槛；coverageIncludeAll 防 CLI 子命令漏测 | 中（先跑基线定阈值） | 本地取实际值，阈值设基线 -2pt | backlog |
| 4 | --test-forbid-only（Node 26.14） | 同上 | 防 .only 误提交缩水测试；仓库声明 >=22，该 flag 在 22 不存在 | 低 + 版本守卫 | Node 26 上跑、22 上跳过 | backlog（低优先） |
| 5 | 测试随机顺序 --test-randomize + seed（Node 26.1） | 同上 | 探测隐性顺序依赖/flake | 中（可能立刻暴露既有依赖需修） | 固定 3 个 seed 各跑一次 test:fast | backlog（一次性探测） |
| 6 | npm Trusted Publishing（OIDC）+ 建议只允许 stage publish | https://docs.npmjs.com/trusted-publishers | 恢复发布后的零密钥 + 自动 provenance 路径；与已有 staged publishing 结论互补 | 低改 / 中外部风险（以 workflow 文件名为键、无 dry-run） | 恢复 Actions 后首个 beta 走 npm stage publish | backlog（等 Actions） |
| 7 | trusted publisher 配置后须 2 天内首次发布否则过期 | 同上 | 写进发布 runbook 防临场返工 | 极低（文档一行） | 文档 review | backlog |

- 结论：无本轮可执行项（收尾轮不扩改动面）；explorer 排序：先 #1+#2（frontmatter 门禁与字段拆分一起做）、#3 次之；#6/#7 等 Actions 恢复与发布窗口。

## 2027-01-03 · 对标收菜 LiquidGlassUI（bilalgursen/liquid-glass Phase A，S×7 仅参考设计）

> 主控评估：Phase A 零批次（零 P0/P1/P2），7 条 S 级全部「仅参考设计」，无当前可执行项；按「全部记录」入册，触发回看条件写进每行的结果列。来源为参考仓库文本（`perf/README.md`、`scripts/ai-files.ts`、`skills/liquid-glass/SKILL.md`），行为未实跑（参考仓库内不跑脚本）；完整论证与参照见工作区状态文件 `LiquidGlassUI参考的结果计划指南.md` §5.2。

| # | 实践 | 来源 | 适用性 / 收益 | 成本 · 风险 | 验证方式 | 结果 |
|---|---|---|---|---|---|---|
| 1 | 已知良好基线预算：`--write` 从一次已知良好构建落基线，之后只报「比上次贵」不判「太贵」；确定性计数与实时指标分开口径（`--counts` 排除 lateFrames） | bilalgursen/liquid-glass `perf/kit/budget.mjs` + `perf/README.md:116-122` | 100x 无渲染成本对象（CLI 启动已有模块预算测试；站点 verify:load/lighthouse 无基线阈值） | 回看项 · 低 | 触发时先最小实验 | backlog（触发：站点加性能回归门或 CLI 加耗时分位预算时） |
| 2 | 噪声地板判定式：median + MAD 不用均值；差异须 >3 MAD 且 >中位 5% 且五对里四对同向；A/B 交替（a,b,b,a）；12 对以上才下结论 | 同仓 `perf/README.md:54-56,70-73`（`perf/kit/stats.mjs`） | evals/agentic 已有 bootstrap CI + 符号检验（更强）；judge 为定性评审无两次测量对象 | 回看项 · 低 | 触发时对照现判定器 | backlog（触发：100x 引入「两次测量对比」类判定时） |
| 3 | 冻结时钟 + 外部注入零感知：帧间时钟停走使像素对比与负载解耦；探针全经 `Page.addScriptToEvaluateOnNewDocument` 注入，`src/` 零感知 | 同仓 `perf/README.md:10-12,37-38,104-112`（`perf/kit/frozen.mjs`） | 100x shots/e2e 不用帧时钟；无对象 | 回看项 · 低 | 触发时最小实验 | backlog（触发：给站点做视觉/像素回归时） |
| 4 | 自证式对比器：`--patch file::from::to` 故意破一个常量证明对比器看得见改动；`twin.mjs` 全量重画证明裁切无损；`--off <switch>` 就地关嫌疑人 | 同仓 `perf/README.md:107-108,294,318-323` | 写任何断言器/比较器时的自问纪律（破一个常量它会不会红） | 回看项 · 极低 | 触发时按「验证方式」列做 | backlog（触发：100x 写新断言器/比较器时） |
| 5 | 专打一种静默失败的构建门：SSR 抛错被框架兜底后预渲染 HTML 只留 `<!--$!-->` 标记，脚本扫全部 `.html` 找该标记并点名页面 | 同仓 `scripts/verify-static-build.mjs:1-9` | 100x Astro 的 `site/scripts/verify-static.mjs`（229 行）已覆盖更宽面（路由数/title/hreflang/断链） | 回看项 · 低 | 触发时按同一形态加断言 | backlog（触发：换站点框架或发现新静默失败模式时） |
| 6 | 分发约束做进构建器：`closure()` 对 registry 条目做相对导入传递闭包，遇 `#/` 或 `@/` 别名导入直接 throw；裸包名自动收依赖并钉版本 | 同仓 `scripts/ai-files.ts:28-50` | 100x 无「复制即用」分发物 | 回看项 · 低 | 触发时最小实验 | backlog（触发：100x 发布可拷贝文件闭包时） |
| 7 | 动词化选型表 + 「安装不重写」技能纪律 + 示例占位符卫生（demo 的文本/链接是占位符，绝不带进用户应用） | 同仓 `skills/liquid-glass/SKILL.md:16-57` | 100x 一键路由已有（100x-report/status/setup）；prompt 卫生由 trust.md + trust.mjs 覆盖 | 回看项 · 低 | 触发时对照现覆盖 | backlog（触发：技能新增选型表形态或引入第三方技能时） |

- 结论：无当前可执行项（Phase A 零批次）；7 条全部记 backlog，触发条件在「结果」列；参考自身 5 处 DIRECT 漂移（生成物滞后等）只作反例素材，不入册。
