# feat/nanomuse-audit 对接合并文档

## 1. 元信息

- 仓库：`100x-engineer-skill`
- 分支：`feat/nanomuse-audit`（worktree：`Desktop\100x\.worktrees\nanomuse-audit`）
- 基线（merge-base）：`fb2a6e2`（含 feat/graphify-gap-batch 合并后的 main；本分支自 `a4dd67b` 起，已 rebase 到 `fb2a6e2`）
- 分支 commit 列表：
  - `4effc02` docs(vendor): record the vendored unslop-text source and license
  - `06b499e` docs(dsh): fix the stale skill count and explain what the patch does
  - `2a12c01` docs(agent): put the memory conflict order in writing
  - `d9546e9` docs(release): add per-version release notes and use them as the release body
  - `e457cda` test(dsh): mount the bundle on a real cordis context and the real SkillRegistry
  - `1989c64` docs(changelog): write the Unreleased lines for the vendor record, release notes, cordis test and rules
- 撰写日期：2027-01-01
- 状态：已合并并清理（2027-01-01，merge commit `05cd2c6`；main 复验全绿；已 push）
- 本文件自身：由分支上的一个 `docs(handoff)` commit 提交，该 commit 只含本文件（`git log -1 --stat` 可查）；上表 6 个 commit 是其前面的全部实质提交。
- 来源：`nanoMuse参考的结果计划指南.md`（Phase A 报告；B0 用户拍板「全批 P1+P2+P3」）

## 2. 背景与验收范围

- 用户拍板（2027-01-01，B0 审批，AskUserQuestion 四选一）：**全批 P1+P2+P3**。
- 批准批次：B-P1-1（vendor 第三方来源与许可清单）、B-P2-1（dsh 真实 cordis 集成测试，含 devDeps）、B-P2-2（逐版本 release notes + release.yml 接入）、B-P2-3（.agent/memory 冲突规则成文）、B-P3-1（dsh 注释修正）。
- 不包含：`unslop-text` 上游与许可证内容（待用户提供，先写「待补」）；不改 CHANGELOG 已发布段；不 bump 版本；不 push；不合 main。
- 验收标准：
  - B-P1-1：`vendor/README.md` 入仓；`node scripts/vendor-companions.mjs --check` exit 0。
  - B-P2-1：`test/dsh-cordis.test.mjs` 通过；删 `registerProvider` 一行后该测试必红；lock 的 `resolved` 全是 registry.npmjs.org。
  - B-P2-2：`docs/release-notes-template.md` + `docs/releases/v0.2.3.md` 入仓；`release.yml` 有该文件时以 `--notes-file` 作正文，缺省退回 `--generate-notes`；`test/workflows.test.mjs` 全过。
  - B-P2-3：`.agent/rules.md` 第 1 节新增第 5 条。
  - B-P3-1：`dsh/skills.mjs` 注释 14→13；`dsh/cordis.patch.yml` 头部语义注释；`test/dsh-plugin.test.mjs` 断言剥掉注释行后匹配。

## 3. 改动总览

`git diff --shortstat main..HEAD` → **13 files changed, 300 insertions(+), 3 deletions(-)**

| 文件 | +/- | 批次 |
|---|---|---|
| `vendor/README.md`（新） | +10 | B-P1-1 |
| `dsh/skills.mjs` | +1/−1 | B-P3-1 |
| `dsh/cordis.patch.yml` | +2 | B-P3-1 |
| `test/dsh-plugin.test.mjs` | +1/−1 | B-P3-1 |
| `.agent/rules.md` | +1 | B-P2-3 |
| `docs/release-notes-template.md`（新） | +32 | B-P2-2 |
| `docs/releases/v0.2.3.md`（新） | +19 | B-P2-2 |
| `.github/workflows/release.yml` | +12/−1 | B-P2-2 |
| `.agent/skills/release-checklist.md` | +1 | B-P2-2 |
| `package.json` | +2 | B-P2-1 |
| `package-lock.json` | +185 | B-P2-1 |
| `test/dsh-cordis.test.mjs`（新） | +30 | B-P2-1 |
| `CHANGELOG.md` | +4 | 六批合并的 Unreleased 条目（含 rebase 时保留 main 侧条目） |

## 4. 行为变更面

- CLI：命令数 29 不变；技能 13 不变；无命令行为改动。
- devDependencies：新增 `@deepseek-ai/cordis ~4.2.1`、`@deepseek-ai/dsh-skill ^0.3.0-rc.5`（在 `engines.dsh` `>=0.3.0-rc.4 <0.4.0` 范围内）；lock 新增 14 个包（12 个 `@deepseek-ai/*` + `cosmokit` + `schemastery`），`resolved` 全为 `https://registry.npmjs.org/`。**合并后主工作区须先 `npm ci`**，否则 `node --test test/*.test.mjs` 会在新测试 import 处失败。
- 发布：`release.yml` 的 publish job 增 `actions/checkout`（与 build job 同一 pin `v7.0.1`，`persist-credentials: false`）；`docs/releases/<tag>.md` 存在时 `gh release create --notes-file`，否则原行为 `--generate-notes`。不影响 `gh release upload` 与 attestation。
- 文档：新增 `vendor/README.md`（来源/许可证记录，上游与许可证标「待补」）、`docs/release-notes-template.md`、`docs/releases/v0.2.3.md`；`.agent/rules.md` 第 1 节第 5 条（记忆冲突裁决顺序）；release-checklist 增 1 行；CHANGELOG `[Unreleased]` 增条目。
- 注释：`dsh/skills.mjs` 14→13（事实修正）；`dsh/cordis.patch.yml` 头部 2 行注释（YAML 语义不变；测试改为剥注释后匹配）。
- 兼容性：无破坏性变更；无数据迁移；无公共接口变化。

## 5. 验收证据

分支（rebase 后，基于 `fb2a6e2`）：

- `node --test test/dsh-plugin.test.mjs test/dsh-cordis.test.mjs` → tests 12 / pass 12 / fail 0
- `node --test test/workflows.test.mjs` → pass 14 / fail 0
- `node --test test/package.test.mjs test/manifest-versions.test.mjs test/readme-links.test.mjs` → tests 9 / pass 9 / fail 0
- `node --test test/companions.test.mjs` → tests 11 / pass 11 / fail 0
- `node --test test/lib-mentions.test.mjs test/dsh-plugin.test.mjs test/dsh-cordis.test.mjs test/workflows.test.mjs`（rebase 后）→ tests 28 / pass 28 / fail 0
- `node scripts/test-fast.mjs` → tests 1124 / pass 1071 / fail 0 / skipped 53，exit 0（353 s）——跑于 rebase 前（`a4dd67b` + 本分支 6 commit）；rebase 后受影响 4 个测试文件 28/28 复跑通过，未重跑全量
- `npx eslint dsh/skills.mjs test/dsh-plugin.test.mjs test/dsh-cordis.test.mjs` → 0 errors（对 `.yml` 的 ignored 提示不计）
- `node bin/100x.mjs validate` → `validate ok`；`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`
- `node scripts/vendor-companions.mjs --check` → `ok unslop-text 0.1.0 at 9755684`
- `node scripts/release-check.mjs` → `release-check ok: 0.2.3 has a CHANGELOG entry.`
- 「删注册必红」：把 `dsh/index.mjs` 的 `ctx.skills.registerProvider(() => provider);` 临时注释 → `node --test test/dsh-cordis.test.mjs` → pass 0 / fail 1；恢复 → pass 1 / fail 0；`git diff dsh/index.mjs` 空
- 最小实验（临时目录 `%TEMP%\dsh-cordis-probe`，未入仓）：`@deepseek-ai/cordis` 4.2.1 + `@deepseek-ai/dsh-skill` 0.3.0-rc.5；`await ctx.plugin(bundle, {})` → `ctx.skills.list({})` 13 条、`get('100x')` 带 `DSH_ADAPTER` 前缀、未知名 `undefined`、`ctx.fiber.dispose()` 后 PATH 还原

未跑（原因）：`npm test` 全量（含浏览器测试，时间）；`site/` 门禁（未动站点）；全仓 eslint（只跑改动文件）；`release.yml` 的 `--notes-file` 分支未在真实 tag 发布上验证（本地只验 YAML 断言与脚本逻辑）。

## 6. 合并步骤

```bash
# 在 main 工作区（主检出）执行
git status --short          # 确认；并发会话的未跟踪文件不带上
git merge --no-ff feat/nanomuse-audit
npm ci                      # 拉新 devDeps（缺这步，dsh-cordis 测试会 import 失败）
node --test test/dsh-plugin.test.mjs test/dsh-cordis.test.mjs test/workflows.test.mjs
node bin/100x.mjs validate --prose
# 用户明确说 push 才： git push origin main
# 清理： git worktree remove ../.worktrees/nanomuse-audit && git branch -d feat/nanomuse-audit
```

**合并记录（2027-01-01 执行，用户指令「合并并清理清楚这个分支并且推送清楚」）**：

- 预演：`git merge-tree --write-tree --name-only main feat/nanomuse-audit` → 单 OID `176593a1…`，exit 0，无冲突（main @ `10fc713`，比 §7 预判时多一个 graphify 收尾文档提交，无文件交集）。
- `git merge --no-ff feat/nanomuse-audit` → merge commit **`05cd2c6`**（ort 策略，14 文件 +425/−3，无冲突）。
- 主工作区 `npm ci`（91 包，含新 devDeps）。
- main 复验全绿：`node --test test/dsh-plugin.test.mjs test/dsh-cordis.test.mjs test/workflows.test.mjs` → 26/26 pass；`node bin/100x.mjs validate --prose` ok；`node scripts/release-check.mjs` ok；`node scripts/vendor-companions.mjs --check` ok；`npm run lint` exit 0。
- 清理：worktree `Desktop/100x/.worktrees/nanomuse-audit` 已删（其 `node_modules` 为 worktree 内真目录，随删）；分支 `feat/nanomuse-audit` 已删（`git branch -d`，was `755f9d0`）。
- 推送：`git push origin main`——`origin/main` 由 `a4dd67b` 前进到本次收尾提交（含 graphify 合并与本次 nanomuse 合并的全部提交）。
- 合并后修复：在 main 上跑 `cd site && npm run build` → `sync-content.mjs` 守卫抛「未登记到 GROUPS 的 docs：release-notes-template」（本批新增的单语 `docs/release-notes-template.md` 触发；分支阶段未跑站点构建故未暴露）→ 修 **`32d6e0d`** `fix(site): exempt the release notes template from the docs content guard`（`NOT_SITE_DOCS` 豁免）→ 重建 49 页 + `verify-static` ok；该修复已随 `git push origin main` 推送。

## 7. 冲突预判

实测（`git merge-tree --write-tree --name-only`，2027-01-01，main HEAD = `fb2a6e2`）：

- vs main：`5e10c630feef6f6f3d0b645a3b4e0c921e51a317`，**无冲突**（rebase 后）。
- vs feat/context-budget-gate（在主 6 commits）：`b7b1331e…`，无冲突、无文件交集（对方改 `docs/contributing*`、`evals/agentic`、`lib/context-budget*`、`lib/validate.mjs`、`test/context-budget.test.mjs`）。
- vs feat/instructor-gap-batch：无提交（与 main 同树）。
- feat/graphify-gap-batch 已并入 main（`fb2a6e2`）。
- 已知同区文件：`CHANGELOG.md` 的 `[Unreleased]`——本分支 rebase 时与 graphify 批次撞过一次，解法是「以 main 为底，保留双方条目」（`git rebase` 后两段 bullet 并存，见 `1989c64`）。将来若又有分支改同一区，照此处理。

## 8. 回滚

- 合并前：`git worktree remove ../.worktrees/nanomuse-audit && git branch -D feat/nanomuse-audit`。
- 合并后整体：`git revert -m 1 <merge-sha>`。
- 按批（单 commit revert）：`4effc02`（vendor 文档）、`06b499e`（dsh 注释+测试断言）、`2a12c01`（rules）、`d9546e9`（release notes+workflow+checklist）、`e457cda`（cordis 测试+devDeps+lock）、`1989c64`（CHANGELOG 条目）。
- `e457cda` 单独 revert 后 `npm ci` 会移除 14 个新包；`test/dsh-cordis.test.mjs` 随该 commit 一并消失，不留悬空 import。

## 9. 上线注意

- 版本号未 bump；`CHANGELOG.md` 的 `[Unreleased]` 已记本批条目，随下次发版改名。
- **合并后主工作区必须先 `npm ci`**（新 devDeps；否则 `node --test test/*.test.mjs` 整条 glob 会在 import 处失败）。
- 站点无需重建（未动 `site/`、docs 站内容源）；但合并后实测 `docs/release-notes-template.md` 会触发 `sync-content.mjs` 的 GROUPS 守卫，已修 `32d6e0d` 并重建通过（49 页，`verify-static` ok），gh-pages 快照随之重推。
- `release.yml` 改动只影响下一次 tag 发布；这次不发版。
- Actions 现状：曾对 lza6 仓库被 GitHub 禁用（历史记录）；若仍禁用，`--notes-file` 逻辑不会立即生效，手工发版流程照旧。

## 10. 已知限制

- `vendor/README.md` 的「上游」「许可证」为「待补」（`companions.json` `repo:null` 且无 license 字段），未臆造；待用户补。
- `test:fast` 全量跑于 rebase 前；rebase 后只复跑受影响 4 文件（28/28）与 validate；未重跑全量。
- `release.yml` 的 `notes-file` 分支未经真实 tag 发布验证。
- devDeps 为 rc 版本（`dsh-skill 0.3.0-rc.5`、`cordis ~4.2.1`）：DSH 升到 0.4 时要随 `engines.dsh` 一并重钉。
- 未跑 `npm test`（含浏览器测试）。
- 未做独立 Critic 子代理审查（本批为文档/注释/测试/workflow 小改；需要可补）。
- 分支阶段未跑站点构建：合并后 `sync-content.mjs` 守卫因本批新增的 `docs/release-notes-template.md` 报错，已在 main 修复（`32d6e0d`），修复后构建与 `verify-static` 通过。
