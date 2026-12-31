# feat/karpathy-benchmark 对接合并文档

## 0. 30 秒摘要

- **这份文档解决什么**：让合并人（你或另开的会话）不翻 diff 就能把 `feat/karpathy-benchmark` 安全合进 main——改了什么、怎么验收的、唯一冲突的两行怎么解、出问题怎么回滚。
- **按文档做完得到什么**：对标 `andrej-karpathy-skills` 的三处小差距补齐——① 14 份技能与插件副本的 compatibility 把「认识 74、可安装 72」说清，且两个数字都有测试看守；② marketplace 条目带上 `category: workflow`；③ 中英双语「反例对照」页（3 个失败模式 ❌/✅ + 汇总表）进 docs 站（43→45 页）与 README。不改 CLI、不改行为、不改版本（0.2.2 不动）。
- **成本与风险**：合并只需解决 1 个两行冲突（`site/scripts/sync-content.mjs`，解决法已演练）；改动全是文本/元数据（L1），回滚 = `git revert`。
- **前后对比**：改前 SKILL.md 说「knows 74」而文档说「可安装 72」互相打架 → 改后一句说清两者、COUNTS 双数字有守卫；改前无 ❌/✅ 反例页（docs/examples 只有 4 份成功记录）→ 改后有双语页 + 站点「核心」组导航 + README 与英文归档入口；改前 marketplace 无分类 → 改后有 `category`。

## 1. 元信息

| 项 | 值 |
|---|---|
| 分支 | `feat/karpathy-benchmark`（本地分支，未 push） |
| worktree | `C:\Users\<name>\Desktop\100x\.worktrees\karpathy-benchmark` |
| 分支基线 | `da77a36`（开工时 main 的 HEAD） |
| 提交（旧 → 新） | `710abd9` → `4cd35eb` → `1f316ff` |
| 当前 main | `abf17ad`（品牌迁移：去原作者痕迹 + Updating 节）——比基线多 1 个提交，135 文件 |
| 状态 | 已合并（2026-12-31：merge commit `fa7126f` → main；sync-content 按 §7 两行合成，已被 main 删除的 100x-bakeoff 两个 SKILL 保持删除） |
| 产出日期 | 2026-12-31 凌晨（Phase A 2026-12-30 深夜，B0 批准后开工） |
| 来源 | `Karpathy参考的结果计划指南.md`（Phase A 对标 `multica-ai/andrej-karpathy-skills`）的 B0 批准批次 |
| 改动规模 | 38 文件，+162 / −34（`git diff da77a36...feat/karpathy-benchmark --stat`） |

提交清单：

| 提交 | 批次 | 标题 | 文件数 |
|---|---|---|---:|
| `710abd9` | B-P2-2 | fix(skills): say 72 of the 74 known apps are installable in the stamped compatibility line | 31（+33/−30） |
| `4cd35eb` | B-P3-1 | feat(marketplace): list the plugin under the workflow category | 1（+2/−1） |
| `1f316ff` | B-P2-1 | docs(anti-patterns): add the three failure modes as ❌/✅ pairs in Chinese and English | 6（+127/−3） |

## 2. 背景与验收

**背景**：Phase A 把 `multica-ai/andrej-karpathy-skills`（9 文件、1134 行）与主项目对标，结论是无 P0/P1、可行动差距 3 项。用户 B0 拍板（四问四答）：

1. 反例页 → **直接建双语反例页**（`docs/anti-patterns.md` + `.en.md`）。
2. 72/74 口径 → **措辞版**：「knows 74 of them (72 installable)」。
3. 排期 → **新开分支**做我们自己的部分，产出「分支对接合并」目录下的对接文档；本地验收，等用户指令再合并主分支。
4. 批准范围 → B-P3-1 + B-P2-2 + B-P2-1 全做。

**背景事实（Phase A 证据，详见 `Karpathy参考的结果计划指南.md`）**：

- D4：`docs/harnesses.md:4` 写「可安装的 72 个应用」（`installable()`=72），14 份 SKILL.md 的 compatibility 写「the installer knows 74 of them」（`appIds()`=74）。差在 `eve`、`promptscript`（`own:null, agents:false`，仅项目级，不可安装）。
- D2：`.claude-plugin/marketplace.json` 条目缺 `category` 字段（参考仓库 `marketplace.json:26` 有 `"category": "workflow"`）。
- D1：主项目 `docs/examples/` 4 份全是成功记录，无 ❌/✅ 反例对照页（参考 `EXAMPLES.md` 522 行的形态）。

**验收标准**：

| 编号 | 标准 | 结果 |
|---|---|---|
| ACC-1 | compatibility 一句同时说清 74 认识 + 72 可安装，且 ≤500 字符 spec 上限；stamp 后 14 份 SKILL.md 与 14 份 plugins/100x 副本一致；`validate` 过 | 达成（488 字符） |
| ACC-2 | `COUNTS` 新增 installable 数字检查（72），失配会红；`harnesses-docs --check` 过 | 达成（5 行 COUNTS） |
| ACC-3 | marketplace 条目含 `category: workflow`，`manifest-versions` 测试过 | 达成 |
| ACC-4 | 双语反例页 2 新文件：3 个失败模式 ❌/✅ + 汇总表 + 链回 4 份 docs/examples；站点注册（core 组）构建通过；README（含 spec）与英文归档有入口 | 达成（43→45 页） |
| ACC-5 | 全量快测 `test:fast` 0 fail；eslint 0；`validate --prose` ok；site verify-static ok | 达成（见 §5） |
| ACC-6 | 不越界：不改 main、不 push、不动其他会话文件、分支工作树干净 | 达成（3 commits，worktree clean） |

## 3. 改动总览

### 3.1 B-P2-2 · 72/74 口径（`710abd9`，31 文件 +33/−30）

| 文件 | 改动 |
|---|---|
| `lib/skill-meta.mjs` | `COMPATIBILITY`：`the installer knows 74 of them` → `the installer knows 74 of them (72 installable)`；同时为过 500 字符上限，`the other skills of the 100x suite` → `the other 100x skills`（484 → 501 → 488 字符） |
| `lib/harness-docs.mjs` | `COUNTS` 增一行：`['lib/skill-meta.mjs', /\((\d{1,4}) installable\)/, () => installable().length, 'apps the installer can install']`（4 → 5 行） |
| `test/harness-adaptation.test.mjs` | `missing.length` 断言 4 → 5；新增一条断言：把 `(72 installable)` 改成 73 会被 `countProblems` 点名 |
| `skills/*/SKILL.md` ×14 | `node scripts/stamp-skills.mjs` 重写 frontmatter 的 compatibility 行（其余行未动） |
| `plugins/100x/skills/*/SKILL.md` ×14 | `node scripts/build-claude-plugin.mjs` 同步的插件副本（同一条 compatibility 行） |

### 3.2 B-P3-1 · marketplace category（`4cd35eb`，1 文件 +2/−1）

| 文件 | 改动 |
|---|---|
| `.claude-plugin/marketplace.json` | `plugins[0]` 增 `"category": "workflow"`（license 行后）。条目 `name: 100x-engineer`、`source: ./plugins/100x`、`version: 0.2.2` 不变 |

### 3.3 B-P2-1 · 双语反例页（`1f316ff`，6 文件 +127/−3）

| 文件 | 改动 |
|---|---|
| `docs/anti-patterns.md`（新，58 行） | 中文反例页：3 个失败模式（没人把「能用」写下来 / 智能体自己检查自己的活 / 总结靠记忆），每个 ❌ 常见做法 → ✅ 100x 做法 → 一行「检验：」；汇总表；「接着看」链回 `examples/` 4 份成功记录与 README「测试漏掉了什么」锚点 |
| `docs/anti-patterns.en.md`（新，58 行） | 英文对照页（逐节镜像） |
| `site/scripts/sync-content.mjs` | `GROUPS` 的 core 组追加 `'anti-patterns'`（docs/GROUPS 守卫强制：不登记 site build 直接抛错）；`DESCRIPTIONS.zh/en` 各加一条 |
| `README.md` | 「为什么智能体总停在差不多能用」的示例报告 `</details>` 后加一句指路；「文档」表加一行 `[反例对照](docs/anti-patterns.md)`（在「示例」与「深入参与贡献」之间） |
| `docs/readme/readme.spec.json` | 与 README 同步的两处（block 23 的 `</details>` 块改写；block 29 的文档表加行）——README 由该 spec 重建，`readme-spec.test.mjs` 逐块比对 |
| `docs/i18n/README.en.md` | 英文归档同两处（Docs 表加行 + `</details>` 后加句；链接按该文件既有惯例指向 `../anti-patterns.md`） |

## 4. 行为变更面

**读者/用户能看到的**：

- 每个技能的 `compatibility`（frontmatter，agent 读、harness 页不显示）：`...the other 100x skills that this one names. Loads in any app that reads a SKILL.md folder; the installer knows 74 of them (72 installable) and docs/harnesses.md lists each app's folder....`（整句 488 字符）。文案同时解释了 74（安装器认识的条目）与 72（可安装）的差别，与 docs/harnesses.md「可安装的 72 个」、README「安装程序认识 72 个应用」不再互相矛盾。
- claude 插件市场条目多 `category: workflow`（claude.ai 目录是否按它分类：UNVERIFIED；install id `100x-engineer@100x-engineer-skill` 不变）。
- 文档站 43 → 45 页（zh/en 各 +1 `/docs/anti-patterns/`）；站点导航「核心」组末尾多一项「反例对照」；README 文档表多一行 + 示例报告后多一句；英文归档同。
- 新增 docs 站页面内容：3 个失败模式 ❌/✅、汇总表、链回 docs/examples。

**他处无变更**：CLI 命令/参数、verify 台账、evals、install、插件条目名/源/版本、14 技能的 name/description、`docs/harnesses.md` 正文（仍 72）、`docs/install.md`。

**对 CI/校验的影响**：

- `COUNTS` 从 4 行变 5 行：手写数字（74 与 72 两个）失配时 `harness-docs --check` 与 `test/harness-adaptation.test.mjs` 会红。
- 站点构建守卫新增登记项：`site/scripts/sync-content.mjs` 的 GROUPS 增 core 组的 `anti-patterns`（守卫本身没改）。
- `docs/readme/readme.spec.json` 与 README.md 保持块级一致（readme-spec 测试 6/6 通过）。

## 5. 验收证据（全部实跑，2026-12-31 00:00–01:05 +0800）

**分支上（worktree `karpathy-benchmark`）**：

| 命令 | 结果 |
|---|---|
| `node --test test/harness-adaptation.test.mjs test/manifest-versions.test.mjs test/trust-skill-lint.test.mjs` | tests 39 / pass 38 / fail 0 / skipped 1（12.6 s） |
| `node --test test/harness-adaptation.test.mjs`（改短 500 字符后复跑） | tests 27 / pass 26 / fail 0 / skipped 1（34.9 s） |
| `node --test test/readme-spec.test.mjs` | tests 6 / pass 6 / fail 0 |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（exit 0） |
| `node scripts/harnesses-docs.mjs --check` | `The harness page and the README section match the table.`（exit 0） |
| `node scripts/build-claude-plugin.mjs --check` | `plugins/100x is current`（exit 0） |
| `npm run lint`（eslint，node_modules junction 自 100x 主工作树） | exit 0，0 problems |
| `node scripts/test-fast.mjs`（全量快测） | **tests 1280 / pass 1227 / fail 0 / skipped 53**，286.6 s，exit 0 |
| `cd site && npm run build` | `45 page(s) built`（45 = 43 + 2 新页；exit 0） |
| `cd site && node scripts/verify-static.mjs` | `routes 44, htmlFiles 45, internalLinks 2164, anchorMisses [], failures [], ok true` |
| `node scripts/sync-content.mjs`（守卫） | `sync-content: 20 docs x 2 langs`（19 → 20，未登记守卫通过） |
| `node scripts/stamp-skills.mjs` 幂等 | 第二次运行输出 `stamped 14 skills` 之前首跑即一次成功；`validate` 通过即证 stamp 与 package.json 一致 |

关键数字：`COMPATIBILITY.length` 484（基线）→ 501（首版，`validate` 报 `spec-compatibility ... 501 characters, it must be 1 to 500`）→ **488**（定稿：`the other 100x skills that this one names` 缩短 13 字符）。`git show --stat` 三提交：31 / 1 / 6 文件；合计 38 文件 +162/−34。

**合并演练（临时 worktree，main `abf17ad` 上真 merge 一次）**：

| 步骤 | 结果 |
|---|---|
| `git merge --no-commit --no-ff feat/karpathy-benchmark`（以 `abf17ad` 为 HEAD） | 自动合并 37 文件；**仅 1 个冲突**：`site/scripts/sync-content.mjs`（见 §7） |
| 按 §7 方案解决后 `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `node scripts/harnesses-docs.mjs --check` | 通过 |
| `node --test test/harness-adaptation.test.mjs test/manifest-versions.test.mjs test/readme-spec.test.mjs` | tests 35 / pass 34 / fail 0 / skipped 1 |
| `cd site && node scripts/sync-content.mjs` | `sync-content: 19 docs x 2 langs`（main 删了 upstream：19 = 20−1；守卫通过） |
| 合并提交 `332a1b8`（演练用，已随 worktree 清理删除） | 38 文件 +162/−34 |

## 6. 合并步骤（等用户指令后，在主工作树执行）

前置确认：

```bash
cd C:\Users\<name>\Desktop\100x\100x-engineer-skill
git status --short          # 确认主工作树没有未提交改动
git log --oneline -1        # 确认 main 仍为 abf17ad（若已推进，重跑 §7 的 merge-tree 预演）
```

合并（推荐 `--no-ff`，保留三个提交）：

```bash
git merge --no-ff feat/karpathy-benchmark -m "merge: feat/karpathy-benchmark — karpathy benchmark batches (B-P2-1 anti-patterns, B-P2-2 72/74 wording, B-P3-1 marketplace category)"
# 预期：1 个冲突 site/scripts/sync-content.mjs → 按 §7 的解决法改两行，然后：
git add site/scripts/sync-content.mjs
git commit
```

合并后复验（缺一不可）：

```bash
node bin/100x.mjs validate --prose          # 期望：validate ok. prose lint ok
node scripts/harnesses-docs.mjs --check     # 期望：The harness page and the README section match the table.
node scripts/build-claude-plugin.mjs --check # 期望：plugins/100x is current
node scripts/stamp-skills.mjs && git status --short   # 期望：stamped 已是幂等，git status 空
node --test test/harness-adaptation.test.mjs test/manifest-versions.test.mjs test/readme-spec.test.mjs
cd site && npm ci && npm run build && node scripts/verify-static.mjs   # 期望 45 页、ok true
cd .. && node scripts/test-fast.mjs        # 期望 ~1280 tests / 0 fail（约 5 分钟）
```

推送与清理（用户明确说 push 之后才做）：

```bash
git push origin main
git worktree remove ../.worktrees/karpathy-benchmark
git branch -d feat/karpathy-benchmark
```

备选：不 merge 而是 cherry-pick 三个提交（`git cherry-pick 710abd9 4cd35eb 1f316ff`）——前两个无冲突，第三个同样会在 `sync-content.mjs` 冲突（解决法相同）；cherry-pick 会生成新 SHA，回滚时以新 SHA 为准。

## 7. 冲突预判（`git merge-tree --write-tree --name-only` 预演 + 一次真 merge 演练）

**对 main（`abf17ad`，含量品牌迁移）——1 个冲突，其余 37 文件自动合并**：

| 文件 | 冲突原因 | 解决法 |
|---|---|---|
| `site/scripts/sync-content.mjs` | 相邻行两处改动：main 的 `abf17ad` 从 reference 组删掉 `'upstream'`（同一天还删了 `docs/upstream.md` 等）；本分支在 core 组加 `'anti-patterns'`。两个 hunk 相邻 → 文本冲突（冲突块只有 GROUPS 的两行；DESCRIPTIONS 自动合并成功） | 两行合成：core 组 = 本分支的（末尾带 `'anti-patterns'`），reference 组 = main 的（**不含** `'upstream'`）。解决后文件应为：<br>`{ id: 'core', zh: '核心', en: 'Core', items: ['pipeline', 'verification', 'plans-and-setup', 'settings', 'anti-patterns'] },`<br>`{ id: 'reference', zh: '参考', en: 'Reference', items: ['cli', 'judge-commands', 'judge-agy', 'dsh', 'design', 'built-with', 'contributing'] },`<br>DESCRIPTIONS 区域无需手改：合并后应同时满足 `grep upstream site/scripts/sync-content.mjs` 零命中、`anti-patterns` 出现 4 次（core 行 1 + zh 1 + en 1 + 该行注释外 0）。<br>演练已验证：解决后 `validate --prose` ok、`harnesses-docs --check` ok、3 个测试文件 35/34/0/1、`sync-content` 报 `19 docs x 2 langs`。 |

**自动合并成功、但合并后值得扫一眼的文件**（merge-tree 无冲突，演练通过）：

- `.claude-plugin/marketplace.json`：合并后应同时是 lza6 的 owner + `100x-engineer` 条目 + `"category": "workflow"` + 版本 0.2.2。
- `README.md` / `docs/readme/readme.spec.json`：main 加了 Updating 节、改了封面与徽章；本分支加了文档表一行与示例报告后一句。合并后 `node --test test/readme-spec.test.mjs` 必须仍 6/6（spec 块与 README 逐块一致）。
- `docs/i18n/README.en.md`：同 README 两处 + main 的英文 Updating 段。
- `skills/*/SKILL.md` ×14 与 `plugins/100x/skills/*/SKILL.md` ×14：main 改了 `metadata.author/repository`（lza6），本分支改了 compatibility 行。演练自动合并成功；合并后 `node bin/100x.mjs validate --prose` 会确认 28 份 frontmatter 都与 stamp 一致（author=lza6、compat 含 `(72 installable)`）。
- `lib/harness-docs.mjs`、`lib/skill-meta.mjs`、`test/harness-adaptation.test.mjs`：main 未改（无冲突面）。

**对其他在途分支（只读预演，2026-12-31 01:10 时点）**：

| 分支 | merge-tree 结果 | 说明 |
|---|---|---|
| `feat/remove-cursor-module` (e13f102) | 干净 | 无交集冲突 |
| `origin/feat/context-handoff` (9424812) | 干净 | |
| `origin/feat/trendshift-badge-devin-desktop` (285370b) | 干净 | |
| `origin/feat/dsh-plugin` (023000b) | 冲突：`docs/dsh.md`（add/add）、`docs/install.md`（content） | **预存冲突**：`main` 对 `origin/feat/dsh-plugin` 的同一 merge-tree 同样冲突（与本分支无关，本分支未改这两个文件） |
| `feat/agentic-benchmark` / `feat/benchmark-mattpocock` / `ecc-audit` / `feat/skill-writing-guide` | 干净（它们都停在 `da77a36`，尚无提交） | 它们的工作区有未提交改动，merge-tree 看不到；**合并前以它们提交后的状态重跑本表** |

**合并前重跑预演的命令**（任一在途分支落定后）：

```bash
cd C:\Users\<name>\Desktop\100x\.worktrees\karpathy-benchmark
git fetch origin
git merge-tree --write-tree --name-only feat/karpathy-benchmark main
# 只打印 tree OID = 干净；其余行 = 冲突文件清单
```

## 8. 回滚

**合并前（还没合进 main）**：

```bash
git -C C:\Users\<name>\Desktop\100x\100x-engineer-skill worktree remove ../.worktrees/karpathy-benchmark
git -C C:\Users\<name>\Desktop\100x\100x-engineer-skill branch -D feat/karpathy-benchmark
# 主工作树零影响：分支从未进 main，未 push
```

**合并后（已产生合并提交 M）**：

```bash
git revert -m 1 <M>        # 撤销整个合并
# 或按提交逐个撤：git revert 1f316ff 4cd35eb 710abd9
```

回滚后复验：`node bin/100x.mjs validate --prose`、`node scripts/harnesses-docs.mjs --check`、`node --test test/harness-adaptation.test.mjs test/manifest-versions.test.mjs`、`cd site && npm run build && node scripts/verify-static.mjs`（预期回到 43 页）。

**站点已上线后的回滚**：按 `workflow_status.md` D-02 的 gh-pages legacy 流程重推上一版 dist（构建源回到回滚后的 main）。

## 9. 上线注意

- **站点部署**：Actions 在本 fork 被禁（既有 D-02），合并 + push 后走 gh-pages 手工流程：`cd site && npm ci && npm run build`（预期 45 页）→ 推 dist 到 `gh-pages` → `PUT /pages` + `POST /pages/builds` → `node scripts/verify-online.mjs`。合并前本地 `verify-static` 预期：routes 44 / html 45 / links 2164 / failures []。
- **版本号**：本批不改版本（0.2.2）。下次 bump 走既有流程（改 package.json → `npm run stamp` → `npm run plugin` → manifest 版本同步），compatibility 由 stamp 从 lib/skill-meta.mjs 生成，无需手改。
- **marketplace**：`category` 字段不改 install id（`100x-engineer@100x-engineer-skill`）与调用前缀（`/100x-engineer:100x`）；claude.ai 是否按 category 展示未验证，出现校验拒绝时删掉该一行即可（单字段无耦合）。
- **站点导航**：「核心 / Core」组新增第 5 项「反例对照 / Anti-patterns」（order 5），位于「设置项 / Settings」之后。
- 无数据库、无迁移、无 CLI 变更、无依赖变更。

## 10. 已知限制

- 反例页的 ❌ 侧是「智能体常见做法」的概括（不是某次实测记录）；✅ 侧全部出自 README / docs/examples 既有材料，未新增实测数据。bakeoff（P3-101）仍阻塞，「100x 比不用好」的定量证据缺位（既有问题，非本批引入）。
- `docs/i18n/README.en.md` 的新链接按该文件全部既有链接的惯例指向 `../anti-patterns.md`（中文页）；英文页 `docs/anti-patterns.en.md` 的存在未在归档里直接链出（站点 /en/ 路径下自动对应英文版）。
- 74 vs 72 的措辞取舍：SKILL.md 现在说 `knows 74 of them (72 installable)`，而 README 段（renderSection 生成）与 docs/harnesses.md 仍说 72。这是 B0 拍板的「措辞版」结果：SKILL 里把两个数说清，两处 72 不动。日后 app 表变化时 `COUNTS` 的两行（74 → appIds、72 → installable）会同时红并点名文件。
- compatibility 整句 488 字符（上限 500，余量 12）；将来再加词需要先减词。
- 合并演练验证了 sync-content / validate / 3 个测试文件 / sync-content 守卫，但**未在演练 worktree 里跑 astro build**（未装 node_modules）；astro build 45 页与 verify-static 已在分支 worktree 实跑通过。合并在真 main 上做完后按 §6 复验 list 再跑一次 build + verify-static。
- 其他在途 worktree 的未提交改动不在 merge-tree 视野内（见 §7 末行指引）。

---

## 附：本批示意（用户 B0 原话要点）

- 反例页：直接建双语反例页。
- 72/74：措辞版「knows 74, 72 installable」。
- 排期：新开分支做我们自己的部分；建「分支对接合并」目录，完成后在该目录出「<分支名>对接合并文档」；本地验收清楚；等用户指令合并主分支。
- 批准范围：B-P3-1 + B-P2-2 + B-P2-1，全做。


