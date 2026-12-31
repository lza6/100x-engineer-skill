# feat/gbrain-doc-contracts 对接合并文档

## 0. 30 秒摘要

- **这份文档解决什么**：让合并人（你或另开的会话）不翻 diff 就能把 `feat/gbrain-doc-contracts` 安全合进 main：改了哪四个文档契约点、怎么验收的、和谁冲突（`site/scripts/sync-content.mjs` 一处）、怎么解决、怎么回滚、上线要注意什么。
- **按文档做完得到什么**：① 仓库根新增 `AGENTS.md`（29 行）+ `CLAUDE.md`（一行 `@AGENTS.md`），Codex / Claude Code 等会自动加载的入口，第一句把 agent 指向 `.agent/rules.md` 与 `docs/contributing.md`；② `docs/cli.md` / `docs/cli.en.md` 新增「退出码 / Exit codes」表（0/1/2/3/130，全部来自 `lib/commands/*.mjs` 的实际 `process.exitCode` 赋值）；③ 新增 `docs/troubleshooting.md` / `.en.md`（14 条「现象 → 先做 → 命令或去处」）并注册进站点（侧栏 reference 组，站点路由 40 → 42）；④ 顺手修好 `abf17ad` 留下的 `docs/install.md` heading 跳级（补 `## 安装` / `## Install` 父级标题），让 site `verify-static` 重新变绿；⑤ 按约定跑了 1 次默认并发的 `test:fast` 实验：**没有复现 OOM**，所以 `scripts/test-fast.mjs` 不改。
- **成本与风险**：全文档层（L1）；不改 CLI、不改技能、不改版本号、不加依赖。与 main 本身是干净合并；只有两个并行 `feat/*` 分支会在 `site/scripts/sync-content.mjs` 的 `GROUPS` 一行上冲突，解决法已演练（§7）。
- **前后对比**：改前，编码 agent 进仓没有自动加载的入口（规则只在 `.agent/rules.md`）→ 改后有根 `AGENTS.md` / `CLAUDE.md` 指路；改前，退出码语义散在 4 个文件、无一处汇总 → 改后 `docs/cli.md` 一张表说清 0/1/2/3/130；改前，遇到「装不上 / 技能不出现 / doctor 红」要翻 install 与 harnesses 两页 → 改后一页症状表顺藤摸瓜；改前，main 上 `verify-static` 因 install 页 h1→h3 跳级失败、站点 40 路由 → 改后 `verify-static` 全绿、42 路由（`abf17ad` 删 `docs/upstream.md` 后 19 篇掉到 18 篇；本分支加 troubleshooting 回到 19 篇 / 42 路由，`verify-online` 里的 42 / 84 也随之重新对上）。

## 1. 元信息

| 项 | 值 |
|---|---|
| 分支 | `feat/gbrain-doc-contracts`（本地分支，**未 push**） |
| worktree | `C:\Users\<name>\Desktop\100x\.worktrees\gbrain-doc-contracts` |
| 分支基线 | `abf17ad`（开工时 main 的 HEAD） |
| 提交（旧 → 新） | `3d0b088` → `cb28f47` → `e87bb71` → `009697d` → 本文档的 `docs(merge)` 提交（`f32f2b1` + 一次针对 main 前进的更新提交） |
| 当前 main | `536556c`（2026-12-31 03:53，**Release 0.2.3**；较基线 `abf17ad` 前进 3 个提交：`658fcdb` 品牌收尾、`186e946` 审计记录、`536556c` 0.2.3 发版；快照 03:59，见 §7.4） |
| 状态 | 已合并（2026-12-31：merge commit `d47e348` → main；sync-content 冲突按 §7.1 解；`0d23e0e` 把 CLI 退出码表与排障页里已被 remove-cursor-module 删掉的命令去掉） |
| 产出日期 | 2026-12-31 凌晨（Phase A 2026-12-30 深夜，B0 批准后开工） |
| 来源 | `GBrain参考的结果计划指南.md` 的 B0 批准批次（B-P1-1 + B-P2-2 + B-P2-1 实验） |
| 改动规模 | 9 文件，+105 / −1（`git diff abf17ad...feat/gbrain-doc-contracts --stat`，不含本文档） |

提交清单：

| 提交 | 批次 | 标题 | 文件数 | 增删 |
|---|---|---|---:|---|
| `3d0b088` | B-P1-1a | docs(agents): add root AGENTS.md and a CLAUDE.md pointer | 2 | +30 / −0 |
| `cb28f47` | B-P1-1b | docs(cli): add an exit-code table to the CLI page (zh/en) | 2 | +28 / −0 |
| `e87bb71` | B-P2-2 | docs: add a troubleshooting page (zh/en) and register it in the site | 3 | +43 / −1 |
| `009697d` | 基线修复 | fix(docs): give the install page an h2 above its install ways | 2 | +4 / −0 |
| 本文档的提交 | — | docs(merge): branch merge document for feat/gbrain-doc-contracts | 1 | 本文档 |

## 2. 背景与验收

**背景**：Phase A 把 `garrytan/gbrain`（master@`7100bd3`，VERSION 0.60.896.0，20,827 跟踪文件，MIT）与主项目对标。结论：**无 P0**；真差距只有两条文档层的（根目录没有 harness 自动加载的 `AGENTS.md`；CLI 退出码无汇总文档），另有可选 P2（症状表）与一条「先复现 OOM 再改」的测试并发实验；gbrain 的其余机制（101 守卫、818 行为变更、skill-resolver、skillopt 等）与规模耦合，不迁移。

用户 B0 四问四答拍板（2026-12-31）：

1. 分支名 → `feat/gbrain-doc-contracts`（worktree：`Desktop\100x\.worktrees\gbrain-doc-contracts`）。
2. 范围 → **全可执行**：B-P1-1 + B-P2-2 + B-P2-1（先跑一次默认并发，复现 OOM 才改）。
3. 落法 → 本地 commit，**不 push**。
4. worktree → `Desktop/100x/.worktrees/<分支名>`（从 main HEAD 开，不碰主工作区未提交改动）。

**验收标准**：

| 编号 | 标准 | 结果 |
|---|---|---|
| ACC-1 | 根 `AGENTS.md` ≤30 行，只放指针（`.agent/rules.md`、`docs/contributing.md`、`docs/cli.md`、`docs/verification.md`）+ 常用命令 + 三条红线；`CLAUDE.md` 为一行 `@AGENTS.md` | 达成（29 行 + 1 行） |
| ACC-2 | `docs/cli.md` 与 `docs/cli.en.md` 增「退出码 / Exit codes」节：0/1/2/3/130 + `eval triggers --min` / `text` 透传 / `helper run --json` 注记；`validate --prose` ok | 达成 |
| ACC-3 | 新增 `docs/troubleshooting.md` + `.en.md`（现象 → 先做 → 命令或去处）；`site/scripts/sync-content.mjs` 注册（GROUPS reference 组 + DESCRIPTIONS zh/en）；`npm run build` + `verify-static` ok（42 路由 / 0 anchor miss / 0 heading jump） | 达成 |
| ACC-4 | site e2e 40/40（含 axe 全 42 路由 0 违例）；`node bin/100x.mjs validate` ok；`validate --prose` ok；`npx eslint .` exit 0 | 达成 |
| ACC-5 | `npm run test:fast` 0 fail（1259 tests / 1206 pass / 53 skip） | 达成（02:33–02:44 终跑） |
| ACC-6 | B-P2-1：默认并发 `test:fast` 跑 1 次，未复现 OOM → 按约定**不改** `scripts/test-fast.mjs` | 达成（01:31 基线跑：1259 / 1206 / 0 / 53，369.6 s，exit 0） |
| ACC-7 | 附带：修 `abf17ad` 引入的 install 页 `h1 → h3` heading jump（`## 安装` / `## Install` 父级标题；`###` 六节保持不动，兼容 `test/install-pin.test.mjs:30,56` 的 `^### 安装固定版本的发布包$`）；`verify-static` failures [] | 达成 |
| ACC-8 | 不越界：不改 main、不 push、不动其他会话未提交文件；worktree clean；6 份他任务 `*参考的结果计划指南.md` 未动 | 达成 |

## 3. 改动总览

### 3.1 B-P1-1a · 根 `AGENTS.md` + `CLAUDE.md`（`3d0b088`，2 文件 +30）

- `AGENTS.md`（新，29 行）：
  - 首段：本仓库自己的 Agent 规则在 `.agent/rules.md`，先读它；台账在 `.agent/memory/`。
  - 「先读」四条：`.agent/rules.md`、`docs/contributing.md`、`docs/cli.md`、`docs/verification.md`。
  - 「常用命令」五条：`npm run test:fast`、`npm test`、`npm run lint`、`node bin/100x.mjs validate`（+ `validate --prose`）、`npm run trust`。
  - 「不要做」三条：不 push / 不 force push / 不改写已发布历史；工作树可能与并发会话共用（不覆盖、不回滚、不清理别人的改动）；未实际运行的验证不写成通过，行为改了同步改文档。
  - 「改完」两条：技能或文档改动跑 `node bin/100x.mjs validate --prose`；站点改动 `cd site && npm run build && node scripts/verify-static.mjs`。
- `CLAUDE.md`（新，1 行）：`@AGENTS.md`。Claude Code 读 CLAUDE.md 而不是 AGENTS.md，这一行让两者拿到同一份入口（gbrain 的 CLAUDE.md 也是只指 AGENTS.md）。

### 3.2 B-P1-1b · CLI 退出码表（`cb28f47`，2 文件 +28）

- `docs/cli.md`（+14）：在命令表与「文件位置」之间新增 `## 退出码`：
  - 0 成功/判定已给出；1 检查失败或用法错误（列了 `validate`、`doctor`、`finish`、`proof`、`triage`、`solo`、`prompt`、`review-verify`、`verify status`、`verify run`、`verify gaps`、`verify mutate --min`、`shots --fail-on-broken`、未知命令与参数错误）；2 没有给出判定（`eval bakeoff score` / `eval bakeoff gallery` 暂不给出判定；`verify cover` 有文件没有规则；`helper run` 没跑完）；3 模型不符（`helper run`）；130 被 Ctrl+C 打断（`verify` 与 `verify mutate`）。
  - 注记一行：`eval triggers score --min <0 到 1>` 低于门槛以 1 退出；`text` 的退出码来自 `unslop-text`；`helper run --json` 的输出里带 `exitCode`。
- `docs/cli.en.md`（+14）：同结构英文版（`## Exit codes`）。
- 所有断言来自代码：`lib/commands/verify.mjs:214`、`lib/commands/eval.mjs:182,203`、`lib/commands/helper.mjs:120`、`lib/commands/validate.mjs:35`、`lib/verify.mjs:211`、`lib/mutate.mjs:549`、`lib/commands/verify.mjs:176`、`lib/commands/doctor.mjs:29`、`lib/commands/finish.mjs:65,75` 等（未改任何代码）。

### 3.3 B-P2-2 · 症状表 + 站点注册（`e87bb71`，3 文件 +43 / −1）

- `docs/troubleshooting.md`（新，+20）/ `docs/troubleshooting.en.md`（新，+20）：标题 + 一句引导 + 14 行表（现象 | 先做 | 命令或去处）：
  - 找不到 `100x`；技能不出现；`100x doctor` 报红；截图/评测说没有浏览器；运行中途停了；报告写 `UNREVIEWED`；`100x finish` 拒绝通过；`100x verify status` 以 1 退出；命令以 2 退出；`helper run` 以 3 退出；发布包校验和对不上；不知道自己的安装方式 / 更新后对不上版本；Windows 上链接或启动不对；想核对仓库自己的检查。
  - 链接指向 `install.md`（含 `#安装固定版本的发布包`、`#更新`、`#在-windows-上`）、`harnesses.md`、`using.md`、`verification.md`、`cli.md#退出码`（en 用 `cli.md#exit-codes`）、`contributing.md`。
- `site/scripts/sync-content.mjs`（+3 / −1）：
  - `GROUPS` 的 reference 组在 `cli` 后插入 `troubleshooting`（`['cli', 'troubleshooting', 'judge-commands', …]`）。
  - `DESCRIPTIONS.zh` / `.en` 各增一条：
    - zh：`装不上、技能不出现、doctor 报红、评审不可用，或命令以 2、3 退出时，按现象找下一步。`
    - en：`What to do next when an install fails, a skill does not show up, doctor is red, the judge is unavailable, or a command exits 2 or 3.`
  - 必须注册：`sync-content.mjs` 的守卫对任何未登记的 `docs/*.md` 直接抛 `未登记到 GROUPS 的 docs`。

### 3.4 基线修复 · install 页 heading（`009697d`，2 文件 +4）

- `docs/install.md` +2 / `docs/install.en.md` +2：在 `### 从克隆安装` / `### From a clone` 前插入 `## 安装` / `## Install` 一行 + 空行。
- 原因：`abf17ad` 给 install 页加了 `## 更新`，于是 `sync-content.mjs` 的 `normalizeHeadingLevels`（「页面没有 `## ` 才把 `###` 整体上提一级」）不再上提，页面变成 `h1 → h3` 跳级，`verify-static` 两个语言都报 `heading jumps h1 -> h3`。补一个父级 `##` 即可；六个 `###` 不动，因为 `test/install-pin.test.mjs:30,56` 断言 `^### 安装固定版本的发布包$`。
- 若不想要这一条：它在独立 commit `009697d`，可单独 `git revert` 或 cherry-pick；但那样 `verify-static` 会继续红（或要与 `feat/skill-writing-guide` 的 `4c85bd7` 一起合，见 §7.1）。

### 3.5 B-P2-1 · 测试并发实验（无代码改动）

- 01:31:37–01:37:47 在 worktree 跑一次默认并发的 `node scripts/test-fast.mjs`（等价 `npm run test:fast`，设 `X100_FAST=1`）：tests 1259 / pass 1206 / fail 0 / skipped 53 / duration_ms 369621 / exit 0，**无 OOM**（当时 `os.freemem()` ≈ 9.9 GB / 40.7 GB、24 CPU）。
- 按 B0 约定「复现才改」：`scripts/test-fast.mjs` 与 `package.json` 一律不动；`project_specs.md` 的 P3-106 / 报告 §6 的 B-P2-1 记为「实验完成：未复现」。

### 3.6 本文档（`docs(merge)` 提交，+1 文件）

`分支对接合并/feat-gbrain-doc-contracts对接合并文档.md`。本分支的 worktree 里没有 `分支对接合并/README.md`（它目前只在主工作区未跟踪，另一会话创建）；若需在 README 的「现有文档」表登记本分支，合并后加一行即可。

## 4. 行为变更面

- **agent 读者**：进仓的 Codex / Claude Code 自动加载 `AGENTS.md` / `CLAUDE.md`，第一句指向 `.agent/rules.md` 等四份已有文档；不复制规则正文（单子源仍是 `.agent/rules.md`）。
- **人类读者**：`docs/cli.md` 新增「退出码」节；新页面 `docs/troubleshooting.md` 进站点侧栏「参考」组（`cli` 之后）、带上下页（prev=cli、next=judge-commands）。
- **站点生成器**：`GROUPS` 从 18 篇变 19 篇（+ `troubleshooting`），站点路由 40 → 42（4 条索引路由 + 19×2）。`verify-online.mjs` 里写死的 `42 locs` / `84 alternates` 重新与 manifest 对上（`abf17ad` 删 `docs/upstream.md` 后站点一度只有 40 路由，而这两个数字仍是旧值 42/84）。
- **校验**：`validate --prose` 现在也扫 `docs/troubleshooting*.md` 与改过的 `docs/cli*.md` / `docs/install*.md`（长破折号、占位词、`100x <cmd>` 与 flag 合法性）。`docs/install*.md` 多一个 h2 段落。
- **不改**：CLI 代码、技能文本、插件树、版本号、依赖、workflow、README。

## 5. 验收证据（全部实跑，2026-12-31 01:30–03:00 +0800）

在 worktree `...\Desktop\100x\.worktrees\gbrain-doc-contracts`（Bash，Node v24.22.3，eslint 经 Junction `node_modules`）：

| 步骤 | 命令 | 结果 |
|---|---|---|
| 基线 validate | `node bin/100x.mjs validate` | `validate ok`，exit 0 |
| 基线 prose | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`，exit 0 |
| 基线 test:fast（默认并发，B-P2-1 实验） | `node scripts/test-fast.mjs`（01:31:37–01:37:47） | tests 1259 / pass 1206 / fail 0 / skipped 53 / duration_ms 369621 / exit 0（无 OOM） |
| 改后 validate | `node bin/100x.mjs validate` | `validate ok`，exit 0 |
| 改后 prose | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`，exit 0 |
| 站点构建 | `cd site && npm run build`（含 `sync-content.mjs`） | `43 page(s) built`，`Complete!`，exit 0 |
| 静态门禁 | `node scripts/verify-static.mjs` | `{"routes":42,"htmlFiles":43,"internalLinks":1990,"anchorMisses":[],"anchorMissCount":0,"failures":[],"ok":true}` |
| E2E（Playwright） | `node scripts/verify-e2e.mjs` | `{"total":40,"passed":40,"failed":[]}`；含 `axe all 42 routes: no wcag violations — []` |
| eslint | `npx eslint .` | exit 0，无输出 |
| 定向测试 | `X100_FAST=1 node --test test/install-pin.test.mjs test/readme-spec.test.mjs test/validate.test.mjs test/readme-links.test.mjs test/readme.test.mjs test/skill-spec.test.mjs` | tests 69 / pass 68 / fail 0 / skip 1 |
| 终跑 test:fast（已提交状态） | `npm run test:fast`（02:33:32–02:44:58） | tests 1259 / pass 1206 / fail 0 / skipped 53 / duration_ms 684787 / exit 0 |

注：终跑 684.8 s 比基线 369.6 s 慢（当时本机多会话并行负载高），与改动无关；两次都 0 fail。e2e 会覆盖写 `evidence/screenshots/`（9 张图），已 `git checkout -- evidence/screenshots` 复原，worktree 保持 clean。

## 6. 合并步骤（等用户指令后，在主工作树执行）

```bash
cd C:\Users\<name>\Desktop\100x\100x-engineer-skill

# 0) 先看主工作树状态：并发会话的未提交文件（CHANGELOG.md、release-check 等）不要动
git status --short
git log -1 --oneline                     # 期望 main = 536556c 或更新（若又前进，见 §7）

# 1) 合并（本分支基线是 abf17ad，main 已前进 → 生成 merge commit；若恰在 abf17ad 上则 fast-forward）
git merge --no-ff feat/gbrain-doc-contracts
git log --oneline -6

# 1.5) 合并后的一处手改（见 §7.4）：main 的 verify-online 写死 40/80，本分支 +1 篇文档后是 42/84
#      site/scripts/verify-online.mjs: `sitemap-0 40 locs` → 42、`sitemap-0 80 alternates` → 84
#      （若 feat/skill-writing-guide 先合了，那里已是动态 EXPECTED_ROUTES，此步跳过）

# 2) 合并后复验（在主工作树）
node bin/100x.mjs validate
node bin/100x.mjs validate --prose
cd site; npm run build; node scripts/verify-static.mjs; cd ..
npm run test:fast        # 期望 1259 tests / 0 fail（6–12 分钟，随负载）

# 3) 确认无意外改动
git status --short
```

合并前先跑一次 `git merge-tree --write-tree --name-only main feat/gbrain-doc-contracts`（03:59 快照 main `536556c` × 本分支 = clean，tree `da42b87de654…`；除非 main 又前进且碰了 `docs/cli*.md` / `docs/install*.md` / `site/scripts/sync-content.mjs` / 根 `AGENTS.md`，否则仍 clean）。

## 7. 冲突预判（`git merge-tree --write-tree --name-only` 预演，2026-12-31 03:59 快照）

- `main (536556c) × feat/gbrain-doc-contracts` → **clean**（tree `da42b87de654…`，exit 0）。
- 与当时在飞的 7 个 worktree 分支（tip 随时在变，合并前重跑一次）：

| 分支 @ tip（03:59） | merge-tree | 冲突文件 |
|---|---|---|
| `feat/karpathy-benchmark @1f316ff` | 冲突 | `site/scripts/sync-content.mjs`（GROUPS 的 reference 行） |
| `feat/skill-writing-guide @df516fa` | 冲突 | `site/scripts/sync-content.mjs`（GROUPS 的 reference 行） |
| `feat/remove-cursor-module @dbaea4f` | 冲突 | 广谱（该分支在旧 base 上大改 232+ 文件；本分支与它无同文件交集，冲突全部来自它基于 `da77a36`） |
| `feat/agentic-benchmark @1556245` | clean | - |
| `feat/benchmark-mattpocock @ed7fb43` | clean | - |
| `ecc-audit @bc4d7b0` | clean | - |
| `feat/qmd-benchmark @aa2b30c` | clean | - |

### 7.1 与 `feat/skill-writing-guide` 的冲突（已演练解决并复验）

- 冲突：`site/scripts/sync-content.mjs` 的 `reference` 一行。对方加了 `glossary`（reference 末尾）与 `cookbook`（start 组）；本分支在 `cli` 后加 `troubleshooting`。
- 解决：reference 行写成
  `{ id: 'reference', zh: '参考', en: 'Reference', items: ['cli', 'troubleshooting', 'judge-commands', 'judge-agy', 'dsh', 'design', 'built-with', 'contributing', 'glossary'] },`
  （`start` 组的 `cookbook` 由自动合并带进；DESCRIPTIONS 两边条目自动合并，无需手改。）
- 已演练（临时 detached worktree，合并后提交 `32df5bc`，演练后 worktree 已删）：`node bin/100x.mjs validate` ok、`validate --prose` ok、`cd site && npm run build && node scripts/verify-static.mjs` → `{"routes":46,"htmlFiles":47,"internalLinks":2380,"anchorMisses":[],"failures":[],"ok":true}`、`node --test test/install-pin.test.mjs test/readme-spec.test.mjs test/validate.test.mjs test/readme-links.test.mjs` → 48/48 pass。
- 该分支后来把 install 页的修法改成了「把 `## 更新` 降为 `###`、其子项降为 `####`」（`4c85bd7`）；与本分支的 `## 安装` 父级标题自动合并后：`## 安装` → `### 从克隆安装…` → `### 更新` → `#### …`，`verify-static` 与 `install-pin` 测试在演练里都过（见上）。
- 该分支已把 `verify-online.mjs` 的期望路由数改成动态（`EXPECTED_ROUTES`）；两分支合并后无需再手改 42/84。

### 7.2 与 `feat/karpathy-benchmark` 的冲突（同一行，同型解决法，未演练）

- 对方分支基于 `da77a36`（早于 `abf17ad`）：给 `core` 加了 `anti-patterns`，并在 reference 里保留 `upstream`（它不知道 `abf17ad` 删了 `docs/upstream.md`）。
- 解决：reference 行取「本分支的 8 项（`cli`, `troubleshooting`, `judge-commands`, `judge-agy`, `dsh`, `design`, `built-with`, `contributing`）」**且不要 `upstream`**（main 已无 `docs/upstream.md`，留在 `GROUPS` 里会让 `sync-content` 找不到文件）；`core` 取 `[..., 'settings', 'anti-patterns']`；DESCRIPTIONS 合并后**删掉 `upstream` 的 zh/en 两条**，保留 `anti-patterns` 与 `troubleshooting`。
- 该分支自己合入 main 时也会撞 `upstream` 的残留；以先合的那个为准，后合者按上面的结果改。

### 7.3 与 `feat/remove-cursor-module` 的冲突

- 该分支删 Cursor helper 栈 / bakeoff / evals（232 文件、+2486 / −8597，基于 `da77a36`），与任何 `abf17ad` 之后的分支都会广谱冲突（README、SECURITY、design、`lib/commands/index.mjs`、`skills/100x-bakeoff` 等）。
- 本分支不碰这些文件；冲突全部来自它基于旧 base。按该分支自己的合并策略处理（rebase 到新 main 或由合并人解），本分支无需为它改任何东西。真要同时解：本分支的 4 个 commit 只动 `AGENTS.md`、`CLAUDE.md`、`docs/cli*.md`、`docs/install*.md`、`docs/troubleshooting*.md`、`site/scripts/sync-content.mjs` 一处，冲突解决时这些文件的「本分支侧」原样保留即可。

### 7.4 与 main 前进的 2 个提交（`658fcdb`、`186e946`）的关系（已预演，无冲突）

- `658fcdb`（03:01，品牌收尾）改了 `docs/install*.md`（把 `## 更新` 降为 `###`、子项降为 `####`）、`site/scripts/verify-e2e.mjs`（`DOC_COUNT` 改为从 manifest 算）、`site/scripts/verify-online.mjs`（`42 locs`→`40 locs`、`84`→`80`），并重拍了截图。
- `186e946`（03:16，审计记录）只加 `reports/`、`evidence/`、`.agent/memory/`、`workflow_status.md`。
- `536556c`（03:53，**Release 0.2.3**）：bump 版本与 stamps（43 文件：skills/plugins 的 SKILL.md 版本戳、plugin.json、package.json 等），`docs/install*.md` 把 0.2.2 改 0.2.3（含校验和行）。与本分支的 `docs/install*.md` 自动合并 **clean**（merge-tree tree `da42b87de654…`）；已检查该 merged tree：install 标题树仍是 `## 安装` → `### 从克隆安装…` → `### 更新` → `#### …`，`docs/cli.md` 的「退出码」节也在。本分支不改版本号，合并后版本是 0.2.3（再发 0.2.4 由发版会话按既有流程）。
- 预演（临时 detached worktree 在 main @658fcdb → `git merge --no-ff feat/gbrain-doc-contracts`；site 的 node_modules 当时被清空，就地 `npm ci` 后 build）：
  - `git merge`：**无冲突**，自动合并（`docs/install*.md` 自动合并成功）。
  - 合并后的 `docs/install.md` 标题树：`## 安装` → `### 从克隆安装 … ### 使用 skills.sh` → `### 更新` → `#### …`（我方 `## 安装` 与 main 降级后的 `### 更新` 共存，无跳级）。
  - `node bin/100x.mjs validate` ok；`validate --prose` ok。
  - `npm run build`：`43 page(s) built`；`verify-static` → `{"routes":42,"htmlFiles":43,"internalLinks":1990,"anchorMisses":[],"anchorMissCount":0,"failures":[],"ok":true}`。
  - `node scripts/verify-e2e.mjs` → `{"total":40,"passed":40,"failed":[]}`；其中 `docs index lists 19 docs`、`mobile: nav opens with 19 links`、`axe all 42 routes` 均 PASS（`DOC_COUNT` 是动态的）。
  - 定向测试（6 个文件）：69 tests / 68 pass / 1 skip / 0 fail。
- **合并后要做的一处手改**：main 的 `site/scripts/verify-online.mjs` 写死 `sitemap-0 40 locs` / `80 alternates`；本分支 +1 篇文档后路由是 42 → 在合并 commit 里把这两处改成 `42` / `84`（或采用 `feat/skill-writing-guide` 分支里的动态 `EXPECTED_ROUTES` 版本）。不改的话 `verify-online` 部署后会报 2 条 FAIL。
- 另：`verify-e2e.mjs` 的 `DOC_COUNT` 已动态（main `658fcdb`），`19 docs / 19 links` 自动正确，无须手改。

## 8. 回滚

- **合并前（现在）**：分支从未进 main、未 push → 什么都不用做；要丢弃就 `git worktree remove .worktrees\gbrain-doc-contracts` + `git branch -D feat/gbrain-doc-contracts`。
- **合并后、push 前**：`git revert -m 1 <merge sha>`（有 merge commit 时）或 `git revert 009697d e87bb71 cb28f47 3d0b088`（fast-forward 时）；只有在确认没有别的并发改动时才用 `git reset --hard <合并前的 main，例如 186e946>`。
- **只退一批**：`git revert 009697d`（install heading）/ `e87bb71`（症状表 + 站点注册）/ `cb28f47`（退出码表）/ `3d0b088`（AGENTS.md + CLAUDE.md）。
- **已 push / 站点已部署**：revert 后 push，pages 重建；随后 `node site/scripts/verify-online.mjs` 的期望是 40 locs（main `186e946` 的写死值：撤了症状表才成立）或 42（保留症状表时，需按 §7.4 把 verify-online 改成 42/84）。

## 9. 上线注意

- 版本号：main 已发 0.2.3（`536556c`）；本分支不改版本号、不打 tag、不发布；合并后如需 0.2.4 另按发版流程。
- 站点：合入 main 后 push（或按既有手工 gh-pages 流程）部署；新增 2 条路由 `/docs/troubleshooting/`、`/en/docs/troubleshooting/`，总数 42。
- **先改 `verify-online` 再部署**：main（`186e946`）里是 `sitemap-0 40 locs` / `80 alternates`；合并后按 §7.4 改成 `42` / `84`（或取 `feat/skill-writing-guide` 的动态版），否则部署后 `node site/scripts/verify-online.mjs` 会报这 2 条 FAIL。
- README 的「文档」表**没有**加 troubleshooting（README 由仓库外的生成器从 `docs/readme/readme.spec.json` 生成，本分支未动）；要加入口需改 spec 再生成，属后续可选项。
- 不改 `.github/workflows`、不改 `plugins/`、无外部系统、无付费调用。

## 10. 已知限制

- 退出码表是对当前代码的归纳（`lib/commands/verify.mjs:214`、`lib/commands/eval.mjs:182,203`、`lib/commands/helper.mjs:120`、`lib/verify.mjs:211`、`lib/mutate.mjs:549` 等），没有加测试把「退出码语义」钉成契约；以后改码要记得同步这份文档。
- `docs/troubleshooting*.md` 未进 README 文档表（见 §9）。
- `policy.md`、`workflow_status.md`、`evidence/` 里「42 路由 / 19 篇文档」等历史数字未改（历史记录）。
- install 页的修法与 `feat/skill-writing-guide` 的 `4c85bd7` 是两种不同修法；两分支合并会自动合并（结果：`## 安装` + `### 更新` + `#### …`），已演练通过 `verify-static` 与 `install-pin` 测试。
- 未 push，未做线上 `verify-online`（需部署后才能跑）。main 的 `verify-online.mjs` 期望值写死 40/80（`658fcdb` 改的），合并后须按 §7.4 改成 42/84 或动态；本分支没替它改（会与 main 的改动冲突），所以合并 commit 里要带这一处手改。
- 测试耗时随机器负载波动大（本次 369.6 s → 684.8 s，都是 0 fail）。

## 附：B0 拍板原话要点（2026-12-31，AskUserQuestion 四问）

1. 分支名 → `feat/gbrain-doc-contracts`
2. 实施范围 → 全可执行：P1-1 + P2-2 + P2-1（推荐）
3. 提交/推送 → 本地 commit，不 push
4. worktree → `Desktop/100x/.worktrees/<分支名>`

