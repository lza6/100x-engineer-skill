# feat/electron-liquid-glass-closeout 对接合并文档

> 分支：`feat/electron-liquid-glass-closeout`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-electron-liquid-glass-closeout`
> 基线：`main` @ `59d006a`（2027-01-03，v0.2.4 发布记录提交之后）
> 分支提交（`59d006a..HEAD`）：`3beef6a`（docs(handoff): 对接文档）→ `7fa5307`（docs(handoff): §7 预演实测补记）→ `777ac7d`（§3 行数口径与 §1 提交列表回填）→ `36c8177`（§3 最终行数 230 校准）
> 写入日期：2027-01-03
> 状态：**已合并**（2027-01-03，merge commit `71b780f`，父 `066a8d4` + `36c8177`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么（一句话）**：把 ElectronLiquidGlass 参考对标的 Phase A 结论（零批次）收尾成一份可审阅、可回滚、可归档的对接合并文档，并把「下一步怎么做 + 从 P0 到全部完成」的完整计划一次写清楚——本分支零代码改动，唯一新增文件就是这份文档。

**解决什么问题**：上一轮 Phase A 报告的结论成立（零 P0、零 P1、零 P2；S×5 仅参考；N×15 不建议迁移；参考仓库自身 4 条 DIRECT 缺陷），但缺两样东西：(1) 一份并入仓库、随主分支分发的交付文档——对标产物当时只有本机 untracked 的状态文件；(2) 「下一步怎么做」与「从 P0 到全部完成」的计划在对话里只落到一句"确认结论即归档关闭"，没有可执行的完整阶段表。

**改完能得到什么**：合并后主分支多一份 ElectronLiquidGlass 对标的标准 10 章对接文档 + 附录 A 完整阶段计划；后续任何人（含未来会话）能仅凭此文件还原：结论摘要、B0 拍板记录、验收证据、合并步骤、冲突预演实测、回滚命令、上线注意、已知限制，以及从审批门到归档的 11 步端到端计划。

| 面 | 合并前 | 合并后 |
|---|---|---|
| `分支对接合并/` 目录 | 既有 30+ 份分支文档（无本分支） | + `feat-electron-liquid-glass-closeout对接合并文档.md`（本文档，tracked） |
| ElectronLiquidGlass 对标交付物 | 只有 untracked 的 492 行状态文件（存于本机主树，不入库） | 状态文件不动（untracked，沿用 47 份先例）+ 本文档入库、随 main 分发 |
| 「从 P0 到全部完成」计划 | 状态文件顶部 3 行表 + 对话里一句「确认即归档」 | 本文档附录 A：11 步端到端阶段表（谁 / 命令 / 完成标志 / 状态） |
| 代码 / CLI / 技能 / 配置 / 依赖 / 测试 / CHANGELOG | — | **零变化**；零新增依赖；零 CHANGELOG 条目（纯文档分支，CHANGELOG 从无对接文档条目，grep 0 命中） |
| 站点 / gh-pages | — | 站点源码未动（`site/`、`lib/`、`scripts/` 对 `分支对接合并/` 零引用），产物无差异 |

**优缺点**：优点：零风险——纯新增一个 md，不碰任何代码与构建产物；10 章结构照抄本目录既有规范（README 固定 10 章），另加 §0 三十秒看懂与附录 A 补齐用户点名缺的计划；合并与回滚各是一条命令；`validate --prose` 在 worktree 实跑通过。缺点：对标状态文件（492 行，含 S×5 / N×15 逐条证据）仍 untracked 不入库（用户拍板沿用先例），换机或清理工作区会丢——本文档 §10 写明该事实与找回路径；附录 A 的合并/上线步骤不自动推进，仍需用户一声指令。

---

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-electron-liquid-glass-closeout`）
- 分支：`feat/electron-liquid-glass-closeout`；基线（merge-base）：`main` @ `59d006a`（`docs(audit): v0.2.4 发布记录（evidence + memory 台账 + workflow_status）`，2027-01-03）
- 分支 commit（`59d006a..HEAD`）：
  - `3beef6a` `docs(handoff): feat/electron-liquid-glass-closeout 对接合并文档（ElectronLiquidGlass 零批次收尾）`（1 file, +220）
  - `7fa5307` `docs(handoff): §7 冲突预演实测补记（merge-tree 对 main@72dd1ba，零冲突）`（改 §7 与 sha 回填）
  - `777ac7d` `docs(handoff): §3 行数口径与 §1 提交列表回填到最终值`（改 §3 与 §1）
  - `36c8177` `docs(handoff): §3 最终行数 230 校准`（改 §3）
- 撰写日期：2027-01-03；状态：**已合并**（2027-01-03，merge commit `71b780f`；见 §6 合并记录）
- 对标对象：参考仓库 `https://github.com/Meridius-Labs/electron-liquid-glass`，`main` @ `a50d96f981d5adea40c368639fccbb0a9b06ef17`（浅克隆 depth 1，33 文件 / 454 KB / npm v1.1.1 / MIT），克隆于 `%TEMP%\ref-repo-audit-electron-liquid-glass-20270102233718`
- Phase A 状态文件：`ElectronLiquidGlass参考的结果计划指南.md`（492 行，主工作区根目录，**untracked**，沿革 47 份先例不入库；本分支未触碰）

## 2. 背景与验收范围

- 来源：`ElectronLiquidGlass参考的结果计划指南.md`（Phase A，2027-01-02 → 2027-01-03，492 行）——九部分报告 + Workflow Status + Evidence Ledger（20 条：19 DIRECT + 1 INFERENCE）。
- Phase A 结论（一句话）：参考仓库（Electron 的 macOS 26 原生玻璃 addon，ObjC++ 私有 `NSGlassEffectView` + N-API + TS 门面）与 100x 业务完全正交；**零 P0、零 P1、零 P2 批**；**S×5 仅参考设计**（能力缺失 no-op 契约 / 私有 setter 双探测 / package-validation / dependabot 分级自动合并 / semver bump 判定，均无落点）；**N×15 不建议迁移**；共享面（CI / 发布 / 依赖更新 / CHANGELOG / 测试 / 文档）逐条对账后 100x 全部等价或更强；参考仓库自身 4 条 DIRECT 缺陷（README 宣称 Auto Dark Mode 源码零实现、CI lint 无 eslint 配置恒失败被 `continue-on-error` 放过、CHANGELOG 全空条目、engines ">=18" 与 README "22+" 不一致）。
- 用户拍板（2027-01-03，B0 AskUserQuestion 三项答复，均取推荐项）：
  1. **分支名** = `feat/electron-liquid-glass-closeout`（「零批次收尾」语义准确；文档名由此定为 `feat-electron-liquid-glass-closeout对接合并文档.md`）；
  2. **交付范围** = **纯文档**：只新增本文档；`ElectronLiquidGlass参考的结果计划指南.md` 保持 untracked（沿用 47 份先例）；零代码 / 配置 / 依赖 / CHANGELOG 改动；
  3. **计划口径** = 到**合并 + 上线 + 归档**：B0 拍板（已完成）→ 分支文档 + 本地验收 → 用户指令合并 main → 复跑门禁 → `push origin/main` → gh-pages 按需 → 归档记录（附录 A 按此口径写全）。
- 验收标准（逐条已验，见 §5）：
  1. 分支 diff **仅新增 1 个文件**（本文档），不碰任何其他 tracked 文件；
  2. 文档含本目录 README 规定的**固定 10 章**（§1–§10）+ 先例通行的 §0 三十秒看懂（解决什么问题 / 得到什么效果 / 优缺点 / 前后对比）；
  3. 文档含用户点名的**附录 A：从 P0 到全部完成——完整的下一步计划**（11 步端到端阶段表）；
  4. `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`（worktree 实跑）；
  5. `git merge-tree --write-tree --name-only feat/electron-liquid-glass-closeout main` 预演干净（实测输出入 §7）；
  6. 提交信息符合本仓 commit-lint 规则（`docs(handoff):` 类型前缀 + 中文主题）；
  7. 上一轮报告缺项修复：对话回复中给出完整的「下一步怎么做 + 从 P0 到全部完成」计划（与附录 A 同文）。

### 2.1 Phase A 结论全表（自含版；状态文件 untracked 后本表即完整清单）

**S 级 5 条——仅参考设计（无一条在 100x 有自然落点）：**

| # | 条目 | 证据（参考仓库） | 裁决理由 |
|---|---|---|---|
| S-1 | 能力缺失 = 可调用 no-op 契约 + 能力探测懒缓存 | `js/index.ts:36-46,56-59,79-96`；`src/liquidglass.cc:66-69` | 100x 已有等价且更强的 doctor / 懒加载模式（`lib/bloodwright.mjs`、`lib/doctor.mjs`），无缺口 |
| S-2 | 私有 API setter 双探测（先 `set_<key>:` 后 `setKey:`，找不到静默 no-op） | `src/glass_effect.mm:191-225,228-253` | 100x 无原生 / 私有 API 面，纯设计留档 |
| S-3 | package-validation（exports 四文件断言 + publint） | `.github/workflows/ci.yml` package-validation job | 100x 无 `exports` 字段（CLI 包 main+bin），发布物校验已有 release-check 面 |
| S-4 | dependabot patch/minor 自动合并 + major 评论 + 原生依赖 major 免疫 | `.github/workflows/dependabot-auto-merge.yml:25-33` | 100x devDeps 仅 4 个、dependabot 已限流（limit 1）、人工审查立场（`.agent/rules.md` §5），每周成本≈0 |
| S-5 | conventional commit → semver bump 的 4 行 shell 判定（`BREAKING CHANGE\|!:` → major，`^feat` → minor） | `.github/workflows/release.yml:87-89` | 100x tag 驱动发布 + `release-check.mjs` 强校验，已更严；自动 bump 反而绕过人工发版决策 |

**N 级 15 条——不建议迁移（逐条否决理由）：**

| 编号 | 条目 | 否决理由 |
|---|---|---|
| N-1 | Objective-C++ 原生 addon 全栈（NSGlassEffectView / NSVisualEffectView） | 业务正交，100x 无 GUI / 无原生面 |
| N-2 | objc_msgSend 动态私有 setter 调用 | 依赖 macOS 私有 API，跨栈零对应 |
| N-3 | node-gyp + prebuildify 双架构预编译 | 100x 零 runtime 依赖，无原生模块 |
| N-4 | bun 工具链（bun.lock、bun run、@3c1u/bun-run-all、.cursor bun 规则） | 100x 用 npm + node --test；参考双锁文件（bun.lock + package-lock.json）并存本身是卫生问题 |
| N-5 | tsdown 双格式 ESM/CJS 构建 | 100x 纯 ESM、无 TS 构建步骤 |
| N-6 | examples/ 交互演示 app（含 nodeIntegration:true / contextIsolation:false 配置） | 100x site/ 已有 verify-e2e 40 项交互验收；demo 的 Electron 安全配置不可照搬 |
| N-7 | scripts/release.sh 本地发布脚本 | 与 release.yml 双轨（两处 CHANGELOG 逻辑还不同），100x 单轨 tag 驱动 |
| N-8 | CHANGELOG 全空条目自动化（全是 `- Release x.y.z`） | 反面教材；100x CHANGELOG 有实际条目 + release-check 强校验 |
| N-9 | CI lint/audit `continue-on-error` 假门（lint 无 eslint 配置恒失败被放过） | 反面教材；100x 所有门真实生效 |
| N-10 | 字符串匹配式冒烟测试（把 `NSViewFrameDidChangeNotification` 当"预期错误"） | 反面教材；100x 测试是真断言 |
| N-11 | .audit-ci.json + audit-ci 配置 | 100x 用 gitleaks / dependency-review / scorecard 组合，无 audit-ci 面 |
| N-12 | dependabot.yml 原文（weekly 周一 09:00、reviewers/assignees 硬编码 meridius-labs） | 100x dependabot 已就位且覆盖 4 ecosystem；参考版本无新机制 |
| N-13 | GitHub issue/PR 模板 + FUNDING | 100x 已有中英模板 + CODEOWNERS + scorecard-policy；FUNDING 为参考仓库自身运营 |
| N-14 | .cursor/rules 编辑器规则 | 100x 规则在 .agent/rules.md + AGENTS.md 单一来源，不要编辑器私有副本 |
| N-15 | engines.node ">=18" 与 README "22+" 不一致的元数据现状 | 反面教材（制品漂移），100x engines 与文档一致 |

**参考仓库自身 4 条 DIRECT 缺陷（记录在案，非 100x 修复面）：**

| # | 缺陷 | 证据 |
|---|---|---|
| D-1 | README 宣称 "Auto Dark Mode / Listens for system appearance changes" 但源码零实现 | `grep -rin "appearance" src/ js/ include/` 零命中 |
| D-2 | CI lint 步骤必然失败被 `continue-on-error` 放过（仓库无任何 eslint 配置文件） | `.github/workflows/ci.yml:37`；`ls eslint.config.* .eslintrc*` 空 |
| D-3 | CHANGELOG 从 0.1.1 到 1.1.1 全部空条目（自动化 sed 只插 `- Release x.y.z`） | `CHANGELOG.md:3-13`；`release.yml` 的 sed 模板 |
| D-4 | `engines.node ">=18"` 与 README Requirements "Node.js 22+" 不一致 | `package.json` engines vs README Requirements |

## 3. 改动总览

- `git diff --shortstat 59d006a..HEAD`：**1 file changed, +230 insertions(+)**（纯新增，唯一文件 = 本文档；首个提交 `3beef6a` 时 220 行，补记与回填后 230 行）
- 新增：`分支对接合并/feat-electron-liquid-glass-closeout对接合并文档.md`（本文档；§0 + 10 章 + 附录 A）
- 修改：无。删除：无。
- 无依赖、无 workflow、无技能、无 lib、无测试、无 CHANGELOG、无 site、无 config 改动。
- 未触碰的既有产物：`ElectronLiquidGlass参考的结果计划指南.md`（主树，untracked，492 行，保持原样）、其余 30+ 份既有对接文档、`workflow_status.md` 等台账（归档留痕在合并后由合并方按先例补）。

## 4. 行为变更面

- 用户可见的 CLI 命令 / 技能 / 配置键 / 输出文案 / 数据格式：**无变化**。
- 新增的唯一"消费面"= 本文档本身：合并审阅者与未来回查者（人 / 会话）可就本文件单独还原 ElectronLiquidGlass 对标全链路（结论 → 拍板 → 证据 → 合并 → 回滚 → 上线 → 限制 → 完整计划）。
- 兼容性与迁移：无迁移；无破坏性面；回滚 = 删掉本文档（见 §8）。
- 对 `validate` / `eslint` / `npm test` 的既有门禁：零影响——`validate --prose` 的 prose 范围是 `skills/**/*.md` + `docs/**/*.md` + `README.md`，`分支对接合并/` 不在范围内（`lib/validate.mjs:185` 实读，目录无任何校验引用）；测试与 eslint 不读该目录。

## 5. 验收证据

（2027-01-03，Windows，Node v24.22.3，均在 worktree `.worktrees/feat-electron-liquid-glass-closeout` 实跑）

- 基线：`git worktree add .worktrees/feat-electron-liquid-glass-closeout -b feat/electron-liquid-glass-closeout` → `Preparing worktree (new branch 'feat/electron-liquid-glass-closeout')` / `HEAD is now at 59d006a docs(audit): v0.2.4 发布记录…`；worktree 开工 `git status --short` 干净。
- 改动前基线门禁：`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- 文档写毕复验：`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`（改动后再次实跑）。
- 结构自查：`grep -c '^## ' 本文档` = 12（§0 三十秒看懂 + §1–§10 固定 10 章 + 附录 A 独立标题，见下）；`grep -n '^# ' 本文档` 命中 1（文件标题）+ 附录 A 一节。
- 分支 diff 自查：`git status --short` 仅一行 `?? 分支对接合并/feat-electron-liquid-glass-closeout对接合并文档.md`；提交后 `git show --stat HEAD` 仅该文件。
- 提交后复验：`git log --oneline -2` 两个 docs(handoff) commit；两条提交主题过 `node scripts/commit-lint.mjs --stdin` → 均 exit 0（实跑）。
- merge-tree 预演：实测输出见 §7（对 `main` @ `59d006a`）。
- 未跑（写明理由）：`npm test` / `npm run test:fast`——零代码改动，无被影响的测试面；`cd site && npm run build`——未动 `site/`，且 `site/`、`lib/`、`scripts/` 对 `分支对接合并/` 零引用（grep 实测），站点产物无变化；eslint——无 js/ts 改动。

## 6. 合并步骤

由用户给出「合并」指令后在主工作区执行（分支作者不自行合并/推送）：

```bash
cd "C:/Users/<name>/Desktop/100x/100x-engineer-skill"
git status --short                                  # 确认不混入其他会话未提交改动（主树另有 untracked 状态 md，属正常）
git log -1 --oneline feat/electron-liquid-glass-closeout   # 应为 §7 预演补记 commit（分支最后一条）
git merge-tree --write-tree --name-only feat/electron-liquid-glass-closeout main   # main 若已前进，再预演一次
git merge --no-ff feat/electron-liquid-glass-closeout -m "merge: 合入 feat/electron-liquid-glass-closeout（ElectronLiquidGlass 对标收尾文档）"
node bin/100x.mjs validate --prose                  # validate ok. prose lint ok
git push origin main                                # 上线动作：触发 ci.yml + pages.yml（见 §9）
git worktree remove .worktrees/feat-electron-liquid-glass-closeout
git branch -d feat/electron-liquid-glass-closeout
```

- 冲突处理（若发生）：本分支只新增一个此前不存在的文件，`merge-tree` 预演干净（§7）。若 `main` 前进后真的出现同名/相邻冲突（极端情况），以届时 `merge-tree` 输出为准，本文档是全新文件，任何冲突都只会是"目录新增撞车"，保留双方文件即可。
- 合并后按本仓惯例（交叉印证：`feat/cursor-plugins-gap-batch` 对接文档 §6 末）：在 `workflow_status.md` / `.agent/memory/audit-history.md` 留一节（merge sha、门禁数字）并提交；把本文档状态行改为「已合并」并记 merge sha。
- 合并 commit 形态：`--no-ff` 保留分支拓扑（与先例 `c4ed58f` 同形态）。

**合并记录（2027-01-03 执行）**：

- 预演复跑（main @ `066a8d4`，较 §7 的 `72dd1ba` 又前进 1 笔台账提交）：`git merge-tree --write-tree --name-only feat/electron-liquid-glass-closeout main` → **exit 0，零冲突**（树 `53c531518065eb7956ff7772b366561daf3b0554`）。
- `git merge --no-ff feat/electron-liquid-glass-closeout` → merge commit **`71b780f`**（父 `066a8d4` + `36c8177`；1 文件 +230，仅本文档）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 守卫修正：本文档 §6 的 `cd` 一行含真实用户目录 → `C:/Users/<name>/` 占位（`no-personal-paths` 首轮 1 fail 同因；修后守卫 9/9）。
- 合并后门禁：`validate` + `validate --prose` ok；eslint（--ignore-pattern `.worktrees/**`）0；test:fast **1350 / 1295 pass / 0 fail / 55 skip**。
- 推送：`git push origin main`（合并 + 台账两笔）。
- 站点：站点输入零变化 → gh-pages 不重建（保持 `6d6e83c`）。
- 清理：worktree `.worktrees/feat-electron-liquid-glass-closeout` 已删（无 junction）；分支 `feat/electron-liquid-glass-closeout` 已删（was `36c8177`）。
- 未发版（零产品改动，CHANGELOG 无条目）。

## 7. 冲突预判

**实测（2027-01-03，`main` @ `72dd1ba`——并发会话刚合入 `feat/cloudy-gap-batch` 之后，即当前 main 最新）**：

```
$ git merge-tree --write-tree --name-only feat/electron-liquid-glass-closeout main
027f23bd6a27a71982b2bb0dea185299dedc0145
$ echo $?
0
```

输出仅一行 tree OID、**无任何冲突文件名** → 对当前 main 零冲突。（main 已从本分支基线 `59d006a` 前进到 `72dd1ba`，预演按合并时点的实际 main 做——仍干净。）

- 预判（提交前先验知识）：本分支相对基线 `59d006a` 只新增一个此前不存在的文件 `分支对接合并/feat-electron-liquid-glass-closeout对接合并文档.md`，其余 tracked 文件与 main 完全一致 —— 对 main 的 merge-tree 必然 exit 0、零冲突、仅列出本文件。
- 同目录撞车面排查：`分支对接合并/` 目录下其他并发分支各写自己的 `<分支名>对接合并文档.md`，文件名互不相同；已知在途分支 `feat/cloudy-gap-batch`（主树外活跃 worktree `.worktrees/feat-cloudy-gap-batch`）若也新增文档，落的是它自己的文件名，不撞本文档。目录级并集合并，无共享文件。
- 唯一理论风险：另一并发分支恰好用了完全相同的文件名（`feat-electron-liquid-glass-closeout对接合并文档.md`）——不可能，分支名唯一。

## 8. 回滚

- 合并前：`git worktree remove .worktrees/feat-electron-liquid-glass-closeout && git branch -D feat/electron-liquid-glass-closeout`（文档未进 main，删分支即回到起点）。
- 合并后：`git revert -m 1 <merge-sha>`（纯新增文件的 merge，revert 等价于删掉本文档）；或直接 `git rm "分支对接合并/feat-electron-liquid-glass-closeout对接合并文档.md" && git commit`。
- 无数据迁移、无状态变更、无依赖，回滚无残余。
- 回滚后复跑：`node bin/100x.mjs validate --prose`（应仍 ok）。

## 9. 上线注意

- **版本号不 bump**：当前 main 已是 0.2.4（并发会话 2027-01-03 已发布：`dc4d03d`/`b1658a5`/`59d006a`），本分支零产品改动，不需要也不该再动版本号。
- **CHANGELOG 不记条目**：`CHANGELOG.md` 历史上无任何「对接合并文档」条目（grep "对接合并" 0 命中），纯文档分支沿用此惯例。
- **push 的连带效应**：`git push origin main` 会同时触发 `.github/workflows/ci.yml`（push main）与 `.github/workflows/pages.yml`（push main）——Pages 会按主线源重建一遍，但站点输入（`site/`、`README`）零变化，产物无差异；**不需要**手动跑 `cd site && npm run build`。
- **不触碰面**：无 CLI / 技能 / 依赖 / 配置 / 发布面变化；无 npm publish；无安装物变化。
- origin/main 在合并+push 前不含本分支任何内容（分支纯本地）；push 由用户指令后执行。
- 若届时 `main` 又前进且 `merge-tree` 不再干净（例如别人也加了同名文档），先解冲突再 push，不要 force。

## 10. 已知限制

- **状态文件不入库**：`ElectronLiquidGlass参考的结果计划指南.md`（492 行，含 S×5 / N×15 逐条证据与 Evidence Ledger）保持 untracked 于主工作区磁盘（用户拍板沿用 47 份先例）——换机 / `git clean` / 清理目录会丢。本文档 §0/§2 已摘要其结论；完整证据链（file:line 级）仅存在于该文件与本轮会话记录。找回路径：重跑 Phase A（参考仓库随时可重新浅克隆，33 文件、全量扫描一轮的成本很低）。
- **参考仓库临时克隆不持久**：`%TEMP%\ref-repo-audit-electron-liquid-glass-20270102233718` 随时可被系统清理，不依赖它。
- **S×5 未落地**：5 条局部参考保持「仅参考设计」身份（状态文件 §5.2 逐条给出无落点理由 + §6.2 Red Team 反证否决）——不是漏做，是结论。
- **合并/上线/归档已执行**（2027-01-03，merge `71b780f`；附录 A 步骤 7–11 DONE）。
- **只验证到文档层**：`validate --prose` + 结构自查 + merge-tree 预演是本分支的全部验证面（纯文档分支的合理深度）；未跑 `npm test` / 站点构建（理由见 §5 末）。

---

## 附录 A：从 P0 到全部完成——完整的下一步计划

> 本节即上一轮报告缺的那份「清晰版下一步怎么做 + 从 P0 到全部完成完整计划」，与对话回复同文。本对标 Phase A 结论为**零 P0 / 零 P1 / 零 P2**，所以「从 P0 到全部完成」不是三轮批次，而是一条直线：审批 → 收尾文档 → 验收 → 提交 → 合并 → 上线 → 归档。

### A.1 端到端阶段表（11 步）

| # | 阶段 | 批次 | 谁 | 命令 / 动作 | 完成标志 | 状态 |
|---|---|---|---|---|---|---|
| 1 | Phase A 分析 | Phase A | 总协调 | 参考仓库全量扫描（33/33 文件）+ 九部分报告 + 状态文件 | `ElectronLiquidGlass参考的结果计划指南.md` 492 行落盘；零 P0/P1/P2、S×5、N×15、参考 4 条 DIRECT 缺陷 | **DONE**（2027-01-02→03） |
| 2 | B0 用户拍板 | B0 | 用户 | AskUserQuestion 三项：分支名 / 交付范围 / 计划口径 | 三项答复记入 §2 | **DONE**（2027-01-03） |
| 3 | 开分支 | B1 | 总协调 | `git worktree add .worktrees/feat-electron-liquid-glass-closeout -b feat/electron-liquid-glass-closeout`（基点 `main@59d006a`） | worktree 就绪、分支存在 | **DONE** |
| 4 | 写对接文档 | B1 | 总协调 | 本文档（§0 + 10 章 + 附录 A） | 结构齐（12 个 `##` 段：§0+§1–§10+附录 A） | **DONE** |
| 5 | 本地验收 | B2 | 总协调 | `node bin/100x.mjs validate --prose`；`git status --short`；结构自查 | `validate ok. prose lint ok`；仅新增 1 文件 | **DONE** |
| 6 | 分支提交 | B3 | 总协调 | 文档 → 预演补记 → 行数回填 → 行数校准（4 个 `docs(handoff)` commit） | 4 个 `docs(handoff)` commit 在分支上 | **DONE** |
| 7 | 合并指令 | G1 | 用户 | 说一声「合并」 | 用户明确指令 | **DONE**（2027-01-03） |
| 8 | 合并 main | G1 | 总协调 | §6 命令：`git status` → `merge-tree` 复演 → `git merge --no-ff` → `validate --prose` | merge commit 落 main；门禁绿 | **DONE**（merge `71b780f`） |
| 9 | 上线 | G2 | 总协调 | `git push origin main`（触发 ci.yml + pages.yml） | push 成功；Actions 绿；站点产物无差异（未动 `site/`） | **DONE**（push 成功；Actions 仍被禁未触发；站点输入零变化 → gh-pages 不重建） |
| 10 | 归档 + 清理 | G3 | 总协调 | 本文档状态行改「已合并」+ 记 merge sha；`workflow_status.md`/`.agent/memory/audit-history.md` 留痕（合并方惯例）；`git worktree remove` + `git branch -d` | 状态已合并；worktree/分支清理完 | **DONE**（2027-01-03） |
| 11 | **全部完成** | — | — | 无 | 步骤 1–10 全 DONE，无残留 | **DONE**（2027-01-03） |

### A.2 批次说明（为什么没有 B-P0 / B-P1 / B-P2）

- B-P0（安全/稳定/数据正确性止血）：**无批次**——Phase A 零 P0 发现；参考自身 4 条 DIRECT 缺陷全在参考侧，不构成 100x 的修复面。
- B-P1（质量/性能/可维护性/UX）：**无批次**——共享面 10 行对账（状态文件 §4.3）100x 全部等价或更强。
- B-P2（扩展/商业化/生态）：**无批次**——S×5 均无自然落点，§6.2 Red Team 逐条否决了"硬落 S"的主张（规则：不为显得有产出硬造批次）。
- 因此从审批门到「全部完成」= 本分支（步骤 3–6）+ 合并上线归档（步骤 7–10）。

### A.3 当下唯一要做的下一步（2027-01-03 已执行，步骤 7–11 全 DONE）

1. **你**：审阅本文档（或只看 §0 三十秒看懂）。
2. **你**：回一句「合并」（或指出要改的点）。
3. **我**：按 §6 执行步骤 7–10——merge --no-ff → validate --prose 复跑 → push origin/main → 归档留痕 → 清理 worktree 与分支 → 报告 merge sha。
4. 步骤 11 达成即**全部完成**：ElectronLiquidGlass 对标归档关闭，主分支多一份可回查的收尾文档。

### A.4 若你暂不合并

- 分支保留在 `.worktrees/feat-electron-liquid-glass-closeout`，不阻塞任何其他会话（独立 worktree，不占主树）。
- 回滚/放弃成本 = 一条 `git branch -D`（§8），零残留。
