# feat/cursor-plugins-gap-batch 对接合并文档

> 分支：`feat/cursor-plugins-gap-batch`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-cursor-plugins-gap-batch`
> 基线：`main` @ `c16f082`（2027-01-02）
> 分支提交（`c16f082..HEAD`）：`459b1f6`（fix）→ `27d5c1b`（Critic 第 1 轮修复）→（本文档）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `c4ed58f`，父 `f9425f5` + `bcefd6d`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么（一两句话）**：把 `.cursor-plugin/plugin.json` 的 `author` 里 Cursor 官方插件 schema 不接受的 `url` 键删掉，并在 `test/manifest-versions.test.mjs` 加一条断言把 author 形状钉住，`CHANGELOG.md` 记一条。

**解决什么问题**：100x 的 Cursor 插件清单此前不合 Cursor 官方 plugin schema（`$defs.author` 是 `additionalProperties:false`，只允许 `name`/`email`）。用参考仓（cursor/plugins）的 Ajv + 官方 `schemas/plugin.schema.json` 实测：旧清单 **INVALID**（唯一错误 `/author additionalProperties: url`）。cursor 渠道（在途 demolab 分支刚写进 docs 的 `/add-plugin lza6/100x-engineer-skill`）可能被同一份 schema 拒绝，而仓库里此前没有任何检查会读到这个 author 形状。

**改完能得到什么**：清单对官方 schema 由 INVALID → **VALID**；把 `url` 加回去，测试立即红。

| 面 | 合并前 | 合并后 |
|---|---|---|
| `.cursor-plugin/plugin.json` 的 author | `{"name":"lza6","url":"https://github.com/lza6"}` → 官方 schema 校验 **INVALID** | `{"name":"lza6"}` → **VALID** |
| 守卫 | manifest-versions 只查 version（6 清单）与 Claude 市场规则，author 形状无检查 | 新增断言：author 是对象、`name` 非空字符串、键 ⊆ {name,email}（旧清单实测会红） |
| `test/manifest-versions.test.mjs` 测试数 | 2 tests | 3 tests |
| 其他清单（.grok/.codex/.plugin/.claude + 根 plugin.json）的 author.url | 带 url | **不动**（无各自官方 schema 证据，用户拍板不动） |
| 依赖 / CLI / 技能 / 配置键 / 输出 / workflow | — | 无变化；零新增依赖 |

**优缺点**：优点：删 1 个键 + 1 条断言，消掉已证实的 schema 冲突且防回归，L1 局部可逆。缺点：只覆盖 Cursor 一份清单，6 份清单的 author 形态不统一（其余 4 份 + 根 plugin.json 仍有 url）；断言钉的是 Cursor schema 的当前形状，未来 schema 若放宽（允许 author.url）需手改这条测试。

---

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-cursor-plugins-gap-batch`）
- 分支：`feat/cursor-plugins-gap-batch`；基线（merge-base）：`main` @ `c16f082e6d1d130dd91c133f227a8f4cab4c719f`
- 分支 commit（`c16f082..HEAD`）：
  - `459b1f6` `fix(cursor): cursor 插件清单的 author 只保留官方 schema 允许的键`
  - `27d5c1b` `fix(test): Critic 第 1 轮——cursor author 断言补齐对象与 name 形状，注释/文案改准确`
  - `cd66e86` `docs(handoff): add the feat/cursor-plugins-gap-batch merge document`（+ 1 条预演补记提交，只改本文档 §7）
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `c4ed58f`；见 §6 合并记录）

## 2. 背景与验收范围

- 来源：`CursorPlugins参考的结果计划指南.md`（Phase A，2027-01-02）§4.3 G-1 + §5.1 M-1；§6.3 Red Team 决策「直接实施（L1），先经 B0 用户批准」。
- 用户拍板（2027-01-02，B0 AskUserQuestion 四项答复）：
  1. 分支范围 = 删 `author.url`（核心）+ `manifest-versions` 断言 + `CHANGELOG` 一条（三项全选，不选「顺手清理其余 4 份清单」）；
  2. 其余 4 份清单（.grok/.codex/.plugin/.claude）的 author.url **不动**；
  3. 分支名 `feat/cursor-plugins-gap-batch`；
  4. 不做向 cursor/plugins 提 third_party PR 的材料。
- 验收标准（逐条已验，见 §5）：改动后清单对官方 schema VALID（改动前 INVALID）；把 url 加回，新断言红；`node --test test/manifest-versions.test.mjs` 绿；`node bin/100x.mjs validate --prose` ok；eslint 该测试 0；diff 仅 3 个文件、不碰其他清单/依赖。

## 3. 改动总览

- `git diff --shortstat c16f082..feat/cursor-plugins-gap-batch`（不含本文档）：**3 files changed, 15 insertions(+), 2 deletions(-)**（2 个 commit）
- 修改：`.cursor-plugin/plugin.json`（author 去 `url` 键，保留 `name`；−2/+1 行）
- 修改：`test/manifest-versions.test.mjs`（文件尾 +13 行：3 行注释 + 1 条 test）
- 修改：`CHANGELOG.md`（`[Unreleased]` → `### 修复` 顶部 +1 条）
- 无新增文件（本文档除外）、无删除文件；无依赖、无 workflow、无技能、无 lib 改动。

## 4. 行为变更面

- `.cursor-plugin/plugin.json` 的 `author` 对象少一个 `url` 键（清单元数据；`name` 保留）。这是 6 份手维护清单中**唯一**被改的一份。
- 新增测试 `the cursor manifest author keeps the shape the Cursor plugin schema allows`：
  - `author` 缺失 → 按 schema 允许（author 非必填），测试直接通过；
  - `author` 存在 → 必须是对象（非 `null`、非数组）→ `name` 为非空字符串 → 键 ⊆ `{name,email}`。
- 用户可见的 CLI / 技能 / 命令 / 配置键 / 输出文案 / 数据格式：**无变化**。兼容性：无迁移。
- 影响面：Cursor 插件清单的消费方（Cursor 的 `/add-plugin` 渠道或市场审核若按官方 schema 校验，从「可能被拒」变为合规）。其余 harness 清单与行为不受影响。

## 5. 验收证据

（2027-01-02，Windows，Node v24.22.3，均在 worktree `.worktrees/feat-cursor-plugins-gap-batch` 实跑）

- 基线（改动前，`c16f082` 树）：`node --test test/manifest-versions.test.mjs` → tests 2 / pass 2。
- 修复后：`node --test test/manifest-versions.test.mjs` → **tests 3 / pass 3 / fail 0**。
- 邻接（读 CHANGELOG 的测试）：`node --test test/lib-mentions.test.mjs test/mcp.test.mjs test/manifest-versions.test.mjs` → **tests 24 / pass 24 / fail 0**。
- `node bin/100x.mjs validate` → `validate ok`；`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- eslint：`node_modules/.bin/eslint test/manifest-versions.test.mjs` → exit 0（node_modules 为指向主工作区的 Junction，非提交物）。
- Ajv 对拍（参考仓临时目录的 ajv + 官方 `schemas/plugin.schema.json`）：worktree 清单 → **VALID**；`c16f082` 旧清单 → **INVALID**（唯一错误 `/author additionalProperties: url`）。
- 负例：新断言逻辑对旧清单 → 命中 `author.url`；边界模拟（与 Ajv 判定一致）：missing=PASS / null=FAIL / {}=FAIL / {email only}=FAIL / {name only}=PASS / {name,url}=FAIL / {name:""}=FAIL / {name,email}=PASS。
- 独立 Critic（只读子代理 Explore，审 `c16f082..459b1f6`）：**Approve**，3 MINOR + 2 NOTE；MINOR 全部在 `27d5c1b` 处理（注释不实句改掉；断言补对象与 name 形状；CHANGELOG 措辞/大小写/重复括注修正）。NOTE 2 条：schema URL 说法的精确化（已在 `27d5c1b` 注释里改为 cursor/plugins 的 schemas/plugin.schema.json）；循环内数组重建为风格项，未改。
- Critic 复验（`27d5c1b`）：**Approve**。上一轮 3 MINOR + NOTE 4 全部关闭（注释属实、断言覆盖 null/缺 name/非对象、CHANGELOG 措辞）；复验时把新断言与 Ajv 在 15 个边界用例上对拍（12/15 一致，3 例不一致均为 `email` 的类型/格式未断言 —— 超出「只断言键集」的批准范围，且注释与 CHANGELOG 只承诺「键/形状」，不构成夸大），另 1 条风格 NOTE（`['name','email']` 在循环内重建）未改。无新引入问题。
- 未跑：`npm run test:fast` 全量（L1 三文件文本改动，定向 + 邻接已覆盖，风险低）；站点构建（未动 site/ 与 README，gh-pages 不重建）。

## 6. 合并步骤

```bash
cd <主工作区>
git status --short                                # 确认不混入其他会话未提交改动
git log -1 --oneline feat/cursor-plugins-gap-batch # 应为 27d5c1b 或更新的分支提交
git merge-tree --write-tree --name-only feat/cursor-plugins-gap-batch main   # 再预演一次（main 可能已前进）
git merge --no-ff feat/cursor-plugins-gap-batch -m "merge: 合入 feat/cursor-plugins-gap-batch（cursor 清单 author 对齐官方 schema）"
node --test test/manifest-versions.test.mjs       # 3/3
node bin/100x.mjs validate --prose                # validate ok. prose lint ok
git worktree remove .worktrees/feat-cursor-plugins-gap-batch
git branch -d feat/cursor-plugins-gap-batch
```

- 冲突解决（若发生）：只有 `CHANGELOG.md` 可能与在途分支撞（都在 `[Unreleased] → ### 修复` 顶部追加）——两边条目都保留，我方 1 条放在修复列表顶部；解完重跑上面两条命令。
- 合并后按仓库惯例：在 `workflow_status.md` / `.agent/memory/audit-history.md` 留一节（merge sha、门禁数字）并提交；本文档状态行改成「已合并」。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `f9425f5`，比 §7 预演点 `6b6789a` 又前进多笔：rules-sync、bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches、brainmaxxing-profile-writeback、entry-docs-guard、release-cache-zizmor 各合并与收尾）：`git merge-tree --write-tree --name-only feat/cursor-plugins-gap-batch main` → **exit 0，零冲突** → 直接 `git merge --no-ff`。
- `git merge --no-ff feat/cursor-plugins-gap-batch` → merge commit **`c4ed58f`**（父 `f9425f5` + `bcefd6d`；4 文件 +153/−2，含本文档）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：`test/manifest-versions.test.mjs` 4/4；邻接 35 测（claude-plugin / dsh-plugin / startup-modules / help）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；全量 `npm run test:fast` **1307 tests / 1252 pass / 0 fail / 55 skipped**（163 s）。
- 推送：`git push origin main` → `f9425f5..c4ed58f`（合并；两笔文档提交同推）。
- 站点：无站点内容变化（改的 4 个文件不进站点源）→ gh-pages 不重建（保持 `aa631dc`）。
- 清理：worktree `.worktrees/feat-cursor-plugins-gap-batch`（node_modules junction 先拆）已删，主树 node_modules 完好；分支 `feat/cursor-plugins-gap-batch` 已删（was `bcefd6d`）。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

（预演时间 `main` = `c16f082`；`git merge-tree --write-tree --name-only <分支> main`）

- 对 main：**exit 0，无冲突**。
  - 预演 1（`27d5c1b` 之后、本文档提交之前，main = `c16f082`）：树 `13ea988c…`，exit 0。
  - 预演 2（本文档提交 `cd66e86` 之后，main 已前进到 `6b6789a`：+2 个 hatchet 合并台账 docs 提交，未触本分支 3 个文件）：树 `cf0c4892…`，exit 0。合并前如 main 再前进，重跑 `merge-tree`。
- 对在途 `feat/*` 分支（同为 `git merge-tree --write-tree --name-only feat/cursor-plugins-gap-batch <对方>`）：

| 对方分支 | exit | 冲突文件 | 说明 / 整合指引 |
|---|---|---|---|
| feat/bombadil-gap-batch、feat/brainmaxxing-profile-writeback、feat/entry-docs-guard、feat/hatchet-gap-batch、feat/ladybird-gap-batch、feat/noodle-skill-trigger-eval、feat/release-cache-zizmor | 0 | — | 干净 |
| feat/bloodbrowser-gap-batch | 1 | CHANGELOG.md、docs/contributing(.en).md、verify/history.tsv、verify/ledger.tsv | 与「该分支对 main 单独预演」的冲突集合**完全一致**（既有分叉，非本分支引入）。CHANGELOG 两边 [Unreleased] 条目都保留 |
| feat/bloodwright-engine | 1 | CHANGELOG.md、verify/history.tsv、verify/ledger.tsv、分支对接合并/feat-write-denied-hint对接合并文档.md | 同上（既有）；CHANGELOG 条目双方保留 |
| feat/demolab-p2-batches | 1 | verify/history.tsv、verify/ledger.tsv | 既有冲突。它也改 `test/manifest-versions.test.mjs`（文件中段加 Antigravity 测试）——与本分支的尾部追加 **merge-tree 干净**，互不冲突；但两者先后合并时该文件最终应同时含两条测试，合并后跑一次该测试确认 4 tests 绿 |
| feat/rules-sync | 1 | CHANGELOG.md、docs/cli(.en).md、docs/design(.en).md、lib/commands/index.mjs、verify/history.tsv、verify/ledger.tsv | 既有冲突（该分支自身与 main 的分歧）；CHANGELOG 条目双方保留 |

- 结论：本分支改动面只有 3 个文件；唯一可能与别人撞的是 `CHANGELOG.md` 的 [Unreleased] 追加（惯例冲突，好解）。`main` 前进后合并前要重跑一次 `merge-tree` 复核。

## 8. 回滚

- 合并前：`git branch -D feat/cursor-plugins-gap-batch`（或保留分支不管）。
- 合并后：`git revert -m 1 <merge-sha>`；或按 commit 回滚：`git revert 27d5c1b 459b1f6`（两条都是纯文本改动，无迁移）。回滚后复跑 `node --test test/manifest-versions.test.mjs` 与 `node bin/100x.mjs validate --prose`。
- 单 commit 级别：`459b1f6` 是修复本体；回滚它会回到「author 带 url」的旧状态（不推荐）。

## 9. 上线注意

- 版本号不 bump（仍 0.2.3）；站点无变化（未动 site/ 与 README）→ gh-pages 不重建；未 push。
- 不动 CLI / 技能 / 配置 / 工作流；无需发版；无迁移步骤。
- 若将来 cursor 渠道验证（`/add-plugin lza6/100x-engineer-skill`，在途 demolab 分支的文档行）失败于别的字段，另立批次，不在本批范围。

## 10. 已知限制

- 只改 `.cursor-plugin/plugin.json` 的 author；`.grok-plugin` / `.codex-plugin` / `.plugin` / `.claude-plugin` / 根 `plugin.json` 的 author.url 按用户拍板**不动**（无各自官方 schema 证据）。6 份清单的 author 形态因此不统一（4 份仍有 url）。
- 断言钉的是 Cursor schema 当前形状（author 对象 + 非空 `name` + 键 ⊆ {name,email}）；`email` 的 `format: email` 未断言；schema 若放宽（如允许 `url`）需手改这条断言。
- Cursor 客户端在 `/add-plugin` 或市场审核时是否真的按该 schema 校验：UNVERIFIED（本仓无法验证 Cursor 客户端）。本次修复依据 = 官方仓库发布 schema + 其 CI 同款 Ajv 实测。
- 未跑全量 `npm run test:fast`（L1 三文件文本改动的风险按仓库惯例够用定向 + 邻接覆盖）；如合并时 main 变化大，可补跑。
- worktree 的 `node_modules` 是主工作区的 Junction（非提交物）；`git worktree remove` 前若提示占用可先删该 Junction。
