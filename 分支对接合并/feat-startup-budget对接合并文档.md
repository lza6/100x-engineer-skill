# feat/startup-budget 对接合并文档

> 分支：`feat/startup-budget`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-startup-budget`
> 基线：`main` @ `d07ecbb`（2027-01-01）
> 分支提交（`d07ecbb..HEAD`）：`08489de`（feat）→ `fbd16ba`（review 修复）→（本文档）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `defaab2`，父 `442a24a` + `628c11a`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么：** `100x` 的 CLI 改成按名懒加载——`--version` 与 `100x help` 只读一张静态命令表（`lib/commands/defs.mjs`），不加载任何命令实现；`100x <name>` 与 `100x <name> --help` 只加载该命令自己的模块。新增 `test/startup-modules.test.mjs` 用 `--import` 钩子记录每次调用实际 resolve 的模块并钉住预算。

**得到什么：** 每次 CLI 调用少加载其余 30 个命令模块；Windows 同机实测 `help` 169 → 74 ms、`ref apps` 168 → 69 ms、`--version` 270 → 172 ms；所有输出逐字不变（8 快照 diff 为空）。

| 面 | 合并前（`d07ecbb`） | 合并后（本分支） |
|---|---|---|
| `lib/cli.mjs` 导入 | `commands/index.mjs`（静态导入 31 个命令模块） | `commands/defs.mjs`（静态表：name/summary/loader） |
| `100x help` 加载命令模块 | 31/31 | 0 |
| `100x <cmd> --help` | 31/31 | 1（仅自身） |
| `100x <cmd>` 运行 | 31/31 | 1（仅自身；`validate` 例外：全量注册表） |
| `100x --version` | 31/31 | 0 |
| CLI 输出 | — | 逐字不变（8 快照 cmp 相同） |
| 新守卫 | — | `test/startup-modules.test.mjs`（6 tests：预算 + defs↔模块一致性） |
| verify 台账 | — | 新增 waived 行 `waived-lib-commands-defs-mjs`（沿 `waived-lib-commands-index-mjs` 先例） |

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-startup-budget`）
- 分支：`feat/startup-budget`；基线（merge-base）：`main` @ `d07ecbb`
- 分支 commit：`08489de feat(cli): load only the command a call runs, and pin the module budget with a test`；`fbd16ba fix(cli): pin validate as the one registry-wide load, drop the unused loadAll, cover -h`；本文档随分支提交
- 撰写日期：2027-01-01；状态：已合并（2027-01-02，`defaab2`）

## 2. 背景与验收范围

- 用户拍板（2027-01-01，B0 AskUserQuestion）：「批准两批（推荐）」→ B-P2-1（本分支）+ B-P2-2（`feat/pack-smoke`）。
- 来源：`OpenSpec参考的结果计划指南.md` §6.3 B-P2-1（L2；先 `--version` 短路最小实验再扩全量，已按此执行）。
- 验收标准：
  1. `--version` 与 `100x help`/`--help`/`-h` 不加载任何命令实现模块；`<cmd> --help` 只加载 `lib/commands/<cmd>.mjs`；`ref apps`、`status` 运行只载自身；未知命令不载命令模块；**`validate` 是唯一登记例外**（运行时读全量注册表，测试钉住）。
  2. help/usage 输出与改前逐字一致。
  3. `test/startup-modules.test.mjs` 常驻守卫（含 defs↔模块一致性：name、顺序、summary）。
  4. `verify status` exit 0；`test:fast` 全绿；eslint 0；`validate --prose` ok。
  5. 实测提速（最小实验数据）。

## 3. 改动总览

- `git diff --shortstat d07ecbb..feat/startup-budget`：**10 files changed, 175 insertions(+), 18 deletions(-)**（2 个 commit；本文档另计）。
- 新增：`lib/commands/defs.mjs`（`COMMANDS` 表：name、一行 summary、loader；`commandNames/summaries/loadCommand/helpGroups`）、`test/startup-modules.test.mjs`、`test/helpers/startup-recorder.mjs`、`test/helpers/startup-hook.mjs`。
- 修改：`lib/cli.mjs`（只 import defs；按名 `loadCommand`；help 走 defs + 该 topic 模块）、`lib/commands/index.mjs`（`commandNames/helpGroups` 改为从 defs re-export，其余导出不变）、`.agent/skills/add-new-api.md`（加命令步骤指向 defs 表）、`verify/ledger.tsv` + `verify/history.tsv`（waive 行）、`CHANGELOG.md`（[Unreleased] 变更 1 条）。

## 4. 行为变更面

- CLI 命令数 31，不变；子命令输出与退出码逐字不变（8 快照 cmp 为空）；配置键/数据格式/doctor：无变化。
- 性能（Windows 同机，execFileSync n=5 取 best；改前 = main 工作区 `d4ff32d`，`lib/cli.mjs` 未变）：

| 调用 | 改前 | 改后 |
|---|---|---|
| `100x help` | 169 ms | 74 ms |
| `100x ref apps` | 168 ms | 69 ms |
| `100x --version` | 270 ms | 172 ms |
| （`node -e` 裸启动） | 65 ms | 72 ms |

- 内部导出面：`lib/commands/index.mjs` 原导出（`commands/commandNames/helpGroups/commandUsages`）全部保留；新增 `lib/commands/defs.mjs`。
- **已知例外**：`100x validate` 运行仍载全量注册表（`lib/commands/validate.mjs:27` 动态 import index.mjs 取 `commandUsages`）——测试 `validate is the one documented exception` 显式断言 31 命令 + index.mjs。
- verify 台账：新增 `waived-lib-commands-defs-mjs`（理由：静态命令表，被 startup-modules 测试钉住；沿 `waived-lib-commands-index-mjs` 先例）。
- 兼容性：生产导入方只有 `lib/cli.mjs`（graft blast radius 确认）；tests 6 个文件按原导出面工作，未改。

## 5. 验收证据

（2027-01-01，Windows，Node v24.22.3）

- `node --test test/startup-modules.test.mjs` → **6 tests / 6 pass**（`--version` 零命令模块；help/--help/-h 零命令模块；31 命令 `--help` 各只载自身；`ref apps`/`status` 只载自身、未知命令零；validate 例外；defs↔模块一致性）。
- 受影响批 `node --test test/help.test.mjs test/isolation-law.test.mjs test/validate.test.mjs test/skill-spec.test.mjs test/no-unslop-design.test.mjs test/security-doc.test.mjs test/trust.test.mjs test/mcp.test.mjs` → **85 tests / 85 pass / 0 fail**（在 `08489de` 上）。
- 全量 fast（`08489de` 树）：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → **tests 1210 / pass 1157 / fail 0 / skipped 53**（696.6 s，exit 0）。
- 修复后定向复验（`fbd16ba` 树）：startup 6/6；help+isolation-law 7/7；`test/release-check.test.mjs` 5/5；eslint 0；`validate --prose` → `validate ok. prose lint ok`；`verify status` → exit 0。
- 快照 diff：8/8 逐字一致（`help`、`--help`、`help verify`、`verify --help`、`verify mutate --help`、`night --help`、`help night`、`help mcp`）；未知命令与 `help nope` 报错文本不变。
- 独立 Critic（只读子代理，审 `d07ecbb..08489de`）：**Approve**，2 MINOR + 2 NOTE 已处理于 `fbd16ba`（validate 例外钉桩 + 收窄测试标题；删 `loadAll()` 死代码；`-h` 覆盖；NOTE「help <topic> 同路径」接受不动）。Critic 负向验证：改 defs 一个 summary → 3 条测试红；`cli.mjs` 多加一条 import → 4 条红。

## 6. 合并步骤

```bash
cd <主工作区>
git status --short                 # 确认不混入其他会话未提交改动
git merge --no-ff feat/startup-budget -m "Merge feat/startup-budget: lazy command loading and the module budget test"
node --test test/startup-modules.test.mjs test/help.test.mjs test/isolation-law.test.mjs
node bin/100x.mjs verify status    # 期望 exit 0（含 waived-lib-commands-defs-mjs）
npm run lint; node bin/100x.mjs validate --prose
git worktree remove .worktrees/feat-startup-budget; git branch -d feat/startup-budget
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `442a24a`，比 §7 快照 `b935e19` 又前进 compound-eval-isolation 合并与其文档两笔）：`git merge-tree --write-tree --name-only feat/startup-budget main` → 树 `c263c11e`、**exit 1：`verify/ledger.tsv`、`verify/history.tsv` 两处追加型冲突**。解决：`ledger.tsv` 取 main 版 `claude-hook-merge` 行（已被后续 run 更新到 `b935e19`/13:12:58Z）+ 追分支的 `waived-lib-commands-defs-mjs` 行；`history.tsv` 分支的 waive 行（10:59:11Z）按时间序排在 main 侧 125 行之前，两侧行全留。其余文件自动合并。
- `git merge --no-ff feat/startup-budget` → merge commit **`defaab2`**（父 `442a24a` + `628c11a`；11 文件 +300/−18）。
- 合并后门禁：定向 `startup-modules + help + isolation-law` **13/13**；`verify status` exit 0（111 holds + 5 waived，0 stale，含新 waived 行）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0（`npm run lint` 的 2 个错仍只来自别会话 worktree 的临时文件）；全量 `test:fast` 两分支合并后一次跑（见 pack-smoke 文档 §6 合并记录）。
- 合并期间 main checkout 有并发会话的未提交改动（「重复纠正的写回口径」5 文件，含 `CHANGELOG.md`）挡路：只把 `CHANGELOG.md` 临时 `git stash` 保护（有 Orca checkpoint `726daaf` 兜底）→ 合并 → `stash pop` 原样恢复（该会话期间自己 pop 过一次，再 stash 一次后干净 pop）；未提交、未改他人改动。
- 推送与清理：同轮与 pack-smoke 一并 push；worktree `.worktrees/feat-startup-budget` 与分支 `feat/startup-budget`（was `628c11a`）已删；gh-pages 不重建（未动 site/）；未发版（0.2.3）。

## 7. 冲突预判

- 预演时间点 `main` = `b935e19`：`git merge-tree --write-tree --name-only feat/startup-budget main` → **exit 0，无冲突**。
- 同次预演对其他本地分支：

| 对方分支 | exit | 冲突文件 | 整合指引 |
|---|---|---|---|
| feat/bloodbrowser-gap-batch | 1 | CHANGELOG.md、verify/history.tsv、verify/ledger.tsv | 追加型文件：双方条目/行都保留（先后无语义）；CHANGELOG 双方各一条 [Unreleased] 条目 |
| feat/bloodwright-engine | 1 | verify/history.tsv | 追加保留双方行 |
| feat/hatchet-gap-batch | 1 | verify/history.tsv、verify/ledger.tsv | 追加保留双方行 |
| feat/rules-sync | 1 | docs/design.md、docs/design.en.md、lib/commands/index.mjs、verify/history.tsv、verify/ledger.tsv | design 两边文本合并；index.mjs 以本分支新形状（defs re-export）为底重放 rules-sync 的改动；台账追加 |
| 其余（codex-security-gap-batch、compound-eval-isolation、feat/pack-smoke、write-denied-hint） | 0 | — | 无冲突 |

- 注：与 `feat/rules-sync` 的 design/index 冲突源自 rules-sync 与其中间 main 的既有分歧（audit 合入改过 index.mjs），非本分支引入；任一分支合入后请重新预演。

## 8. 回滚

- 合并前：`git branch -D feat/startup-budget`（未 push，无残留）。
- 合并后：`git revert -m 1 <merge-sha>`；或按 commit：`git revert fbd16ba 08489de`。回滚后复跑 §6 门禁。

## 9. 上线注意

- 版本号不 bump（输出逐字等价，纯启动性能）；站点内容无变化，gh-pages 无需重建。
- 未 push；Actions 仍被禁（无 CI run、无 attestation）；合并等用户明确指令。
- CHANGELOG [Unreleased] 已加条目。

## 10. 已知限制

- `100x validate` 例外不懒加载（需全量 `commandUsages`，本次未动）。
- `100x help <topic>` 与 `<topic> --help` 同路径（`loadCommand`），未单列预算断言。
- `--version` 在 git 检出下仍含 2 次 git 子进程（既有行为，未动；装好的副本无 .git 时只跑 1 次）。
- startup 测试含 31 个 `--help` 子进程循环，墙钟 ~6–24 s（随机器负载）。
- verify 台账未给 defs.mjs 写性质行（waive，与 index.mjs 先例一致）。
