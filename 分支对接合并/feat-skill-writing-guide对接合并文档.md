# feat/skill-writing-guide 对接合并文档

> 分支：`feat/skill-writing-guide`
> Worktree：`C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\.worktrees\skill-writing-guide`
> 基线：`main` @ `abf17adf6961a95d2e1d92c1445e3127011b474e`（2026-12-31 00:54:52 +0800，`docs: drop the original author's traces and document how to update 100x`）——本分支已 rebase 到它
> 分支提交（main..HEAD）：`d1a7a7e` → `474ce39` → `ec98a87` → `4c85bd7` → `6969413` → （本文档提交）
> 写入日期：2026-12-31
> 状态：**已合并**（2026-12-31：merge commit `fddb6b8` → main，已 push；gh-pages `6421032`；原 worktree 与分支已清理）

---

## 0. 一两句话

**这份文档解决什么问题：** 它是 `feat/skill-writing-guide` 分支的「交接 + 合并」说明书——这个分支改了什么、为什么改、怎么验的、怎么合回 `main` 并上线、出问题怎么回滚，全在这里；照它做，这批文档改动就能干净并入主分支。

**照它改完能得到什么：** 技能写作有了统一口径（5 条，中英同文）；`.agent/memory/` 有了一屏索引入口；站点多了「常见任务怎么开口」（cookbook）与「术语表」（glossary）两页（中英各一，路由 40→44）；顺带修掉了 main `abf17ad` 带进来的 `/docs/install/` 标题跳级回归（verify-static 恢复绿），并把 2 个门禁脚本里写死的文档计数改成从 manifest 推导。技能、CLI、测试逻辑一行没动。

### 优点

- 只动文档 + 3 个站点门禁脚本（`sync-content.mjs`、`verify-e2e.mjs`、`verify-online.mjs`），零业务逻辑改动，回滚就是 revert。
- 每条说法都有仓库内出处：`lib/validate.mjs`（LINE_BUDGET、description 规则）、`lib/skill-spec.mjs`（500 行）、`docs/harnesses.md`（前 200 字符）、14 个技能 `description` 的原文、`docs/pipeline.md` / `docs/usage` 的示例。
- 新增文档走现有站点管线；44 条路由过静态断言与 axe（e2e 40/40）。
- 写死的计数（19 docs、42/84 sitemap locs）全部改成从构建期 manifest 推导，以后再增删文档不用手改数字——也顺手修好 `abf17ad` 之后 `verify-online` 已与实际对不上的问题。
- 修掉 main 上 `verify-static` 的真实红灯（`/docs/install/` h1→h3）。

### 缺点

- 收益是「可读性 / 可维护性」，用户侧的 100x 行为零变化。
- 分支做了 rebase（基线从 da77a36 换到 abf17ad）：历史是重写过的（本地新分支，未 push，无影响面）。
- 站点路由 40→44（18→20 个 slug）。
- 未改共享账本（`workflow_status.md`、`project_specs.md`、`test_ledger.md`、`verify/ledger.tsv`）——本文件即本分支的记录。

### 前后对比

| 维度 | 之前（main @ abf17ad） | 之后（本分支） |
|---|---|---|
| 写技能的口径 | `docs/contributing.md` 只讲结构与规范，没有「怎么写好」 | 「技能内部」节新增 `### 写一个技能的口径` 5 条；`contributing.en.md` 同步 `### How to write a skill` |
| 记忆入口 | `.agent/rules.md` 直接列 5 个 memory 文件；7 个文件无索引 | 新增 `.agent/memory/index.md`（一屏索引 7 个文件）；`rules.md` 第 1 条先指向它 |
| 站点文档 | 18 个 slug / 40 条路由 | 20 个 slug / 44 条路由（+`cookbook`、+`glossary`，中英各一） |
| `/docs/install/` 标题 | h1→h3 跳级（abf17ad 的 `## 更新` 破坏了「无 h2 才上提」的约定），verify-static 红 | `### 更新` + 六个 `####` 子节，渲染恢复 h1→h2→h3 无跳级，verify-static 绿 |
| 门禁计数 | `verify-online` 写死 42 locs / 84 alternates（abf17ad 后实际 40 / 80，已对不上）；`verify-e2e` 写死 19 docs | 两者都从 `site/src/generated/manifest.json` 推导（当前 44 / 88，20 docs） |
| 技能 / CLI / 测试 | — | 完全不变（`skills/`、`lib/`、`test/` 未改） |

---

## 1. 变更清单（相对 main @ abf17ad）

`git diff main --stat`：**13 files changed, 189 insertions(+), 23 deletions(-)**，另有本文档（`分支对接合并/…`，1 个新文件）。

| 批次 | 文件 | 类型 | 变化 |
|---|---|---|---|
| B-P1-1 | `docs/contributing.md` | 改 | 「技能内部」节（`## Claude 插件` 之前）新增 `### 写一个技能的口径` 5 条 + 既有校验规则的出处 |
| B-P1-1 | `docs/contributing.en.md` | 改 | 同节新增 `### How to write a skill`（英文对应） |
| B-P1-2 | `.agent/memory/index.md` | 新 | 一屏索引：7 个 memory 文件各一行「是什么 + 最近更新」（13 行） |
| B-P1-2 | `.agent/rules.md` | 改 | 头部「最近更新」→ 2026-12-31；第 1 条先读 `index.md`、再按它打开 5 个文件 |
| B-P2-3 | `docs/cookbook.md` | 新 | 「常见任务怎么开口」：15 行「你想做什么 / 怎么说 / 会得到什么」表 + 数字短语说明（27 行） |
| B-P2-3 | `docs/cookbook.en.md` | 新 | 英文版（27 行） |
| B-P2-3 | `docs/glossary.md` | 新 | 「术语表」：21 个词（29 行） |
| B-P2-3 | `docs/glossary.en.md` | 新 | 英文版（29 行） |
| B-P2-3 | `site/scripts/sync-content.mjs` | 改 | `GROUPS`：入门组加 `cookbook`、参考组加 `glossary`；`DESCRIPTIONS` zh/en 各加 2 条（+6 / -2） |
| B-P2-3 | `site/scripts/verify-online.mjs` | 改 | sitemap 的 locs / alternates 期望值从构建期 manifest 推导（+15 / -2） |
| B-P2-3 | `site/scripts/verify-e2e.mjs` | 改 | 文档数 / 移动导航链接数从 manifest 推导（`EXPECTED_DOCS`）；去掉一条写死路由数的注释（+12 / -3） |
| 修复 | `docs/install.md` | 改 | `## 更新` → `### 更新`，六个 `### 子节` → `####`（修复 abf17ad 带来的 h1→h3 跳级；+7 / -7） |
| 修复 | `docs/install.en.md` | 改 | 同上的英文对应（+7 / -7） |
| 文档 | `分支对接合并/feat-skill-writing-guide对接合并文档.md` | 新 | 本文档 |

### 1.1 五条口径写了什么（B-P1-1）

1. 一个技能只做一件事——能用一句话说清「什么时候用它」，说不清就拆成两个。
2. `description` 写「什么时候调用它」不是「它是做什么的」：一行纯文本、≤1024 字符、要有 `Use when` 或 `Use for` 触发词，触发词放前 200 字符（`docs/harnesses.md` 口径）。
3. 正文是写给第一天上岗的聪明同事的 prompt：写过程与判断，规则要带理由。
4. 长指南放 `references/`、可运行模板放 `assets/` 并在 `SKILL.md` 里点名；行数预算：普通技能 130 行、路由器 170 行（`lib/validate.mjs`），规范上限 500 行（`lib/skill-spec.mjs`）。
5. 从你重复做的事里长出来：先手工用，再写成技能。

### 1.2 cookbook 与 glossary（B-P2-3）

- cookbook：15 个最常见场景 → 该叫哪个技能 → 你会拿到什么；取材自 14 个技能 `description` 的原文与 `README.md` / `docs/using.md` 的示例。
- glossary：21 个术语（任务书、预检、阶段、核心、深度、打磨、不可破坏、评审、评审轮、分诊、回执、那个瞬间、屏幕尺寸检查、决策日志、交接、看门狗、变体、通宵、solo 运行、比拼、报告页），全部对照过仓库现有用法（`skills/100x/references/words.md`、`docs/pipeline.md`、`docs/design.md`）。
- 挂在站点上：`cookbook` 进「入门 / Getting started」组末尾，`glossary` 进「参考 / Reference」组末尾；中英各一页，路由 40 → 44。
- 门禁：`verify-online.mjs` 原来把 sitemap 数写死（42/84，abf17ad 删 upstream 后已应 40/80 却没改）；`verify-e2e.mjs` 把「文档数 19」和「移动导航 19 links」写死。现在都读 `site/src/generated/manifest.json` 算（routes = `4 + 2×slug`；docs = slug 数）。

### 1.3 install 标题跳级修复（4c85bd7）

- 现象：rebase 到 abf17ad 后 `verify-static` 报
  `/docs/install/: heading jumps h1 -> h3` 与 `/en/docs/install/` 同款（`ok:false`）。
- 根因：`docs/install.md` 原本只有 h3（站点 `normalizeHeadingLevels` 在「整篇没有 h2」时把 h3 上提为 h2）；abf17ad 新增 `## 更新` 的 h2 之后，「没有 h2」不再成立，上提停了，页面开头 h1→h3 跳级。`test/install-pin.test.mjs:30,56` 还锚定 `^### 安装固定版本的发布包$`（所以不能把六个安装方式改成 `##`——试过，那是另一条死路）。
- 修法：把 `## 更新` 降回 `### 更新`、六个子节降到 `####`（zh/en 同步）。渲染结果同迁移前：h1 → 7×h2 → 6×h3，无跳级；`install-pin` 断言继续成立。
- 结果：`verify-static` ok（44 路由 / 45 html / 2174 内链 / 0 失败）；`install-pin` 9/9；e2e 40/40。

---

## 2. 为什么做（依据）

- 对标参考仓库 `poteto/noodle` 的 Phase A 结论（状态文件 `技能编排参考的结果计划指南.md`）：最可迁移的软资产是「技能写作法」「brain 记忆库的索引结构」「docs 的 cookbook / glossary 三段式」。
- 五条写作口径的仓库内依据（均已核对代码/文档行）：
  - `lib/validate.mjs:11` `LINE_BUDGET = { router: 170, skill: 130 }`
  - `lib/validate.mjs:82-83` description ≤1024 字符、必须含 `Use when` / `Use for`
  - `lib/skill-spec.mjs:12` `BODY_LINE_LIMIT = 500`
  - `docs/harnesses.md:60` 「description 的前 200 个字符里带着触发它的词」
  - `lib/validate.mjs` reference-orphan / reference-depth：`references/` 里每个文件都要被 `SKILL.md` 点名
- 用户 2026-12-31 拍板：批准 B-P0-1 + B-P1-1；在分支上范围扩为「文档三件」B-P1-1 + B-P1-2 + B-P2-3；worktree 独立目录、分支名 `feat/skill-writing-guide`、`分支对接合并/` 入仓提交。

---

## 3. 验证证据

### 3.1 最终态（rebase 到 abf17ad 之后，HEAD = 6969413）

| 检查 | 命令 | 结果 |
|---|---|---|
| prose + 技能结构 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| Agent Skills 规范 | `node scripts/validate-spec.mjs` | 14 × `Valid skill`（exit 0） |
| 技能 stamp | `node scripts/stamp-skills.mjs --check` | `every skill already carries the stamp` |
| harness 表 | `node scripts/harnesses-docs.mjs --check` | `The harness page and the README section match the table.` |
| install-pin 单测 | `X100_FAST=1 node --test test/install-pin.test.mjs` | 9 / 9 pass |
| 站点构建 | `cd site && npm run build` | `45 page(s) built` |
| 静态断言 | `node scripts/verify-static.mjs` | `routes 44 / htmlFiles 45 / internalLinks 2174 / anchorMissCount 0 / failures [] / ok true` |
| sitemap 实测 | `grep -o "<loc>" site/dist/sitemap-0.xml \| wc -l` | 44 locs / 88 alternates |
| 站点 E2E | `node scripts/verify-e2e.mjs` | **40 / 40**（axe 44 路由、3D、移动端、深色…） |
| test:fast | `npm run test:fast` | **1259 tests / 1206 pass / 0 fail / 53 skip**（329s） |
| npm test 全量 | `npm test` | **1259 tests / 1251 pass / 0 fail / 8 skip**（725s） |

### 3.2 历史（rebase 前，da77a36 基线，仅作记录）

| 检查 | 基线（da77a36） | 三批改完后（da77a36 + 三批） | 备注 |
|---|---|---|---|
| validate --prose / validate-spec / stamp / harnesses | 全绿 | 全绿 | — |
| test:fast | 1280 / 1227 / 0 / 53（320s） | 1280 / 1227 / 0 / 53（313s） | 与基线一致 |
| npm test | 1280 / 1272 / 0 / 8（371s） | 1280 / 1272 / 0 / 8（655s） | 与基线一致 |
| site build + verify-static | — | 47 pages；routes 46 / html 47 / links 2360 / ok true | 当时 21 个 slug |
| verify-e2e | — | 首跑 38/40（两处写死「19 docs」，改为 manifest 推导后 40/40） | — |

### 3.3 时序（怎么走到最终态的）

1. 00:56 从 `main@da77a36` 建 worktree + 分支；做三批；在 da77a36 上验证（§3.2）；提交 3 个 commit。
2. 00:54 并发会话把身份迁移提交到 `main`（`abf17ad`，135 文件：删 NOTICE/upstream/upstream 命令、lza6 改名、install 加「更新」节…）——本分支还停在 da77a36。
3. 发现 main 前进后：`git merge-tree` 预演 → 确认唯一冲突是 `site/scripts/sync-content.mjs` 的 reference 一行。
4. `git rebase main`：解 sync-content 冲突（去 upstream + 加 glossary），rebase 完成（新哈希 d1a7a7e / 474ce39 / ec98a87）。
5. rebase 后 `verify-static` 露出 install 标题跳级（abf17ad 自带回归）→ 先试 h3→h2 被 `install-pin` 测试打回 → 改走「更新降为 ###、子节 ####」→ 4c85bd7 修好。
6. 在最终态重跑全套（§3.1）→ 全绿 → 加一条注释清理（6969413）→ 写本文档并提交。

---

## 4. 怎么合并进 main（对接）

### 4.1 合并前检查

当前 `main` = `abf17ad`，本分支已 rebase 到它 → 直接 merge 可干净（`git merge-tree main HEAD` 预演无冲突）。

```sh
git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/.worktrees/skill-writing-guide" log --oneline main..HEAD
git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/.worktrees/skill-writing-guide" status --short   # 应为空
git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/100x-engineer-skill" status --short              # 主检出若有未提交改动，先提交/暂存
```

### 4.2 合并

```sh
cd C:\Users\Administrator.DESKTOP-EGNE9ND\Desktop\100x\100x-engineer-skill
git merge --no-ff feat/skill-writing-guide -m "merge: feat/skill-writing-guide — skill-writing rules, memory index, cookbook + glossary, install heading fix"
```

路径 1（推荐）：`--no-ff` 留一个 merge commit，回滚方便（`git revert -m 1 <sha>`）。
路径 2（想要线性历史）：`git merge --ff-only feat/skill-writing-guide` 或 `git rebase feat/skill-writing-guide`（本分支基于 abf17ad，等价于快进）。

**如果合并时 main 又前进了**（其他会话又提交了新 commit）：
```sh
git switch feat/skill-writing-guide        # 在 worktree 里
git rebase main                            # 或 git merge main
# 若冲突，按 §4.5 的原则解；然后重跑 §4.3 的验证
```

### 4.3 合并后验证（在 main 检出上）

```sh
node bin/100x.mjs validate --prose
node scripts/validate-spec.mjs
node scripts/stamp-skills.mjs --check
node scripts/harnesses-docs.mjs --check
npm run test:fast
npm test
cd site
npm run build
node scripts/verify-static.mjs
node scripts/verify-e2e.mjs
```

期望：`verify-static` 的 `routes` = 44、`htmlFiles` = 45、`ok: true`；`verify-e2e` 40/40；`npm run test:fast` 0 fail（main 若又前进，数字以 main 自己的基线为准）。需要先在 main 检出装依赖（`npm ci`；site 目录 `npm ci`）。

### 4.4 上线（Pages）

1. push `main` → 触发 Pages 工作流重建并部署。
2. 部署后：`cd site && node scripts/verify-online.mjs`。
   - sitemap 断言读本地 `site/src/generated/manifest.json` 推导：当前应为 `sitemap-0 44 locs` / `88 alternates`（manifest 和线上一致才通过；缺 manifest 会提示先 `npm run build`）。
   - 页面清单仍按它原来那 8 个页面查（首页 / docs 索引 / install / fix-receipt 等）。

### 4.5 回滚

- 已 merge 未 push / 已 push：`git revert -m 1 <merge-commit>` + push（Pages 重新部署）。
- 若冲突时选了「懒办法」跳过 part（例如只回了 install 改动）：`git checkout <merge-before-sha> -- <file>` 逐文件回退。
- 本分支未动 skills / CLI / 测试，回滚不影响 100x 行为面。
- worktree 用完后：`git worktree remove ..\..\.worktrees\skill-writing-guide`（`git branch -d feat/skill-writing-guide` 可留可删）。

---

## 5. 从 P0 到全部完成：计划与当前状态

### 5.1 总表

| 批次 | 优先级 | 目标 | 状态 | 依据 |
|---|---|---|---|---|
| Phase A | — | 对标分析（noodle） | DONE | `技能编排参考的结果计划指南.md` |
| B0 | — | 审批（4 拍板） | DONE（2026-12-31） | AskUserQuestion 4/4 |
| B-P0-1 | P0 | 治理与基线核验 | 本分支内可做部分已完成：基线核验全绿（§3）；「迁移提交后 main 基线复验」= 已在 rebase 后的 main@abf17ad 上做（即 §3.1） | §3 |
| B-P1-1 | P1 | 技能写作法口径 | **DONE**（本分支 d1a7a7e） | §1 |
| B-P1-2 | P1 | 学习记忆索引 | **DONE**（本分支 474ce39） | §1 |
| B-P1-3 | — | schema 文档化 | CANCELLED（复核取消） | — |
| B-P2-3 | P2 | cookbook / glossary | **DONE**（本分支 ec98a87） | §1 |
| 修复 | — | install 标题跳级（abf17ad 回归） | **DONE**（本分支 4c85bd7） | §1.3 |
| B-P2-1 | P2 | 可选 loop 实验 | PENDING（需重审「单一会话线程」） | — |
| B-P2-2 | P2 | 事件流 + 外部事件 | PENDING（待批） | — |

### 5.2 每批明细

**B-P1-1 技能写作法口径（P1）— DONE**
- 做什么：`docs/contributing.md` 与 `.en.md` 的「技能内部」节各加一小节，写 5 条写作口径（§1.1）。
- 为什么：技能是产品主体；参考仓库最可迁移的软资产是写作方法，不是代码。
- 涉及文件：`docs/contributing.md`、`docs/contributing.en.md`。
- 前置依赖：无。预期收益：写新技能有据可依，且口径与 `validate` / `skill-spec` 自洽。
- 风险：L1（纯文档）。数据迁移：无。兼容性：无。
- 验证：validate --prose ok；verify-static ok；test:fast + npm test 0 fail（§3.1）。
- 回滚：`git revert d1a7a7e`。

**B-P1-2 学习记忆索引（P1）— DONE**
- 做什么：新增 `.agent/memory/index.md`；`.agent/rules.md` 第 1 条先读它。
- 为什么：借鉴 noodle brain 的「索引 + 链接」结构。
- 涉及文件：`.agent/memory/index.md`（新，13 行）、`.agent/rules.md`（2 行改）。
- 前置依赖：无。预期收益：跨会话记忆入口清晰。
- 风险：L1。数据迁移：无。兼容性：无（`.agent/` 不在 validate --prose 范围、不被 site 引用）。
- 验证：文件存在 + test:fast/npm test 0 fail。
- 回滚：`git revert 474ce39`。

**B-P2-3 docs cookbook / glossary（P2）— DONE**
- 做什么：新增 `docs/cookbook.md`+`.en.md`、`docs/glossary.md`+`.en.md`；`sync-content.mjs` 的 GROUPS/DESCRIPTIONS 登记；`verify-online.mjs` / `verify-e2e.mjs` 的写死计数改动态。
- 为什么：站点缺速查与术语表；`verify-online` 写死数字在 abf17ad 之后已经对不上。
- 涉及文件：4 个新 md + 3 个 site 脚本。前置依赖：无。
- 预期收益：一页查清 15 个常见场景；21 个术语统一解释；路由 40→44。
- 风险：L1。数据迁移：无。兼容性：无。
- 验证：site build（45 pages）；verify-static ok；verify-e2e 40/40；test:fast/npm test 0 fail。
- 回滚：`git revert ec98a87 6969413`。

**install 标题跳级修复 — DONE**
- 做什么：`docs/install.md` / `.en.md`：`## 更新` → `### 更新`，六子节 → `####`。
- 为什么：abf17ad 加 h2 后站点 no-h2 上提逻辑失效，`/docs/install/` h1→h3，verify-static 红；`install-pin` 测试锚定 `### 安装固定版本的发布包`，故只能降「更新」而不是升前面的 h3。
- 涉及文件：`docs/install.md`、`docs/install.en.md`。风险：L1。
- 验证：verify-static ok、install-pin 9/9、e2e 40/40、test 全绿。
- 回滚：`git revert 4c85bd7`。

**B-P0-1 治理与基线核验（P0）— 完成**
- NOTICE/pstack 归属已拍板「有意清除」→ 无动作；身份迁移已由并发会话提交在 main（abf17ad）→ 本分支不碰；基线核验 = §3.1（在 abf17ad 上）。
- 风险：L1；无数据迁移；无兼容性；回滚：无改动。

**B-P1-3 状态 schema 文档化 — CANCELLED**（`docs/cli.md` 已有「文件位置」、`docs/settings.md` 覆盖配置键）

**B-P2-1 可选 loop 实验（P2）— PENDING**：独立最小原型（调度散文 + orders/stages + worktree 隔离 + 串行 merge），需用户重审「单一会话线程」。
**B-P2-2 事件流 + 外部事件（P2）— PENDING**：append-only NDJSON + 注入命令；`lib/`、`docs/`；风险 L2。

### 5.3 最终验收（全量完成后）

- 命令：`validate --prose`、`validate-spec`、`stamp-skills --check`、`harnesses-docs --check`、`npm run test:fast`、`npm test`、`cd site && npm run build && node scripts/verify-static.mjs && node scripts/verify-e2e.mjs`。
- 状态文件 Implementation Batches 全 DONE；交付摘要：做了什么、未做什么、验证证据、剩余风险、回滚点、后续建议。

---

## 6. 下一步怎么做

1. 看分支差异：`git -C "C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/.worktrees/skill-writing-guide" diff main...HEAD --stat`（13 files, 189+/23−，外加本文件）。
2. 回一句「合并」→ 我把 `feat/skill-writing-guide` 合进 `main`（`--no-ff`，无冲突）。
3. 合并后按 §4.3 跑验证，全绿后 push → Pages 部署 → `cd site && node scripts/verify-online.mjs`（应 44 locs / 88 alternates）。
4. 剩余待拍板：B-P2-1（loop 实验——先重审「单一会话线程」）、B-P2-2（事件流）。

**合并记录（2026-12-31）**：以 main `e1db3a1` 为底 `git merge --no-ff feat/skill-writing-guide` → 4 个冲突解决：`docs/install.md` / `docs/install.en.md` 取 main 侧（保留 PowerShell 安装块与 doctor 注记，分支侧该 hunk 为空）；`site/scripts/verify-e2e.mjs` 两处取分支的 manifest 推导 `EXPECTED_DOCS`，删 main 的重复 `DOC_COUNT`；`site/scripts/verify-online.mjs` 取分支的动态 `EXPECTED_ROUTES` → 门禁全过：fast 1099/1048 pass/0 fail/51 skip；eslint 0；validate/--prose ok；validate-spec 13 skills ok；stamp-skills/harnesses-docs/readme-message/vendor-companions/build-claude-plugin 全 ok；verify status exit 0；site build 45 pages、verify-static 44 routes/45 html/2174 links ok、verify-e2e 40/40（截图已还原）；main → `fddb6b8` 已 push；gh-pages `cc9597a`→`6421032`，verify-online 59/59（44 locs / 88 alternates）；worktree 与本地分支已移除。

## 7. 风险与未决事项

- 合并前先确认 `main` 仍是 `abf17ad` 或之后再 rebase/merge-tree 预演一次（其他会话活跃）。
- 若合并时冲突：只会在 `site/scripts/sync-content.mjs`（GROUPS 的 reference 行，若 main 又动过）——原则：保留双方意图 = 删 `upstream` + 加 `glossary`/`cookbook`。
- 未改共享账本（`workflow_status.md`、`project_specs.md`、`test_ledger.md`、`verify/ledger.tsv`）；合并时如需可补。
- 未跑 `verify-online`（需要部署后）。
- 站点 e2e 会重写 `evidence/screenshots/*.png`（渲染差异）：本分支已还原，未提交；合并后跑 e2e 可自行决定是否带这些截图。
- `npm test` 全量结果见 §3.1。

## 8. 提交记录（main..HEAD）

```
6969413 chore(site): drop the stale route count from a comment
4c85bd7 fix(install): keep the Updating section inside the page's heading tree
ec98a87 docs(site): add cookbook and glossary pages
474ce39 docs(agent): add a one-screen index for .agent/memory
d1a7a7e docs(contributing): add the skill-writing rules
（本文档提交）
```

初始（rebase 前、基于 da77a36）的哈希：`663e886`（contributing）→ `83239a8`（agent）→ `254ff3c`（site）；rebase 后对应为 `d1a7a7e` → `474ce39` → `ec98a87`。

---

## 附录 A：关键事实出处

| 事实 | 证据 |
|---|---|
| 分支与 worktree | `git worktree list` → `.../.worktrees/skill-writing-guide  <sha> [feat/skill-writing-guide]` |
| 基线 HEAD | `git log -1 --oneline main` → `abf17ad docs: drop the original author's traces and document how to update 100x` |
| 骨架文件 | `docs/contributing.md`, `docs/cookbook*.md`, `docs/glossary*.md`, `.agent/memory/index.md` |
| 路由数 | `node scripts/verify-static.mjs` 输出 `"routes": 44`、`"htmlFiles": 45`；build `45 page(s) built` |
| sitemap 计数 | `grep -o "<loc>" site/dist/sitemap-0.xml \| wc -l` → 44；alternates → 88 |
| 技能行数预算 | `lib/validate.mjs:11` |
| description 规则 | `lib/validate.mjs:82-83` |
| 正文 500 行 | `lib/skill-spec.mjs:12` |
| 触发词前 200 字符 | `docs/harnesses.md:60` |
| 站点标题上提规则 | `site/scripts/sync-content.mjs` `normalizeHeadingLevels`（无 `## ` 才把 `###`/`####` 上提一级） |
| install-pin 锚定 | `test/install-pin.test.mjs:30,56` `^### 安装固定版本的发布包$` |
| abf17ad 的迁移内容 | `git show --stat abf17ad`（135 files） |

## 附录 B：关键命令输出摘录

```
$ node bin/100x.mjs validate --prose
validate ok. prose lint ok

$ node scripts/validate-spec.mjs
Valid skill: ...\skills\100x-wrapup        (14 × Valid skill, exit 0)

$ node scripts/stamp-skills.mjs --check
every skill already carries the stamp

$ node scripts/harnesses-docs.mjs --check
The harness page and the README section match the table.

$ cd site && npm run build
[build] 45 page(s) built in 2.82s

$ node scripts/verify-static.mjs
{ "routes": 44, "htmlFiles": 45, "internalLinks": 2174, "anchorMisses": [],
  "anchorMissCount": 0, "failures": [], "ok": true }

$ node scripts/verify-e2e.mjs
{ "total": 40, "passed": 40, "failed": [] }

$ X100_FAST=1 node --test test/install-pin.test.mjs
ℹ tests 9  ℹ pass 9  ℹ fail 0

$ npm run test:fast
ℹ tests 1259  ℹ pass 1206  ℹ fail 0  ℹ skipped 53  (329s)

$ npm test
ℹ tests 1259  ℹ pass 1251  ℹ fail 0  ℹ skipped 8  (725s)

$ git merge-tree --write-tree main HEAD   （rebase 前预演）
CONFLICT (content): Merge conflict in site/scripts/sync-content.mjs
Auto-merging docs/contributing.en.md
Auto-merging docs/contributing.md
```
