# feat/qmd-benchmark 对接合并文档

**一句话：这个分支给 100x 补上「发版留一份用户读得懂的更新日志 + 一条命令校验版本/tag/日志一致」，并用 TLA+ 模型抓到、再用锁修复了 `100x morning` gallery 服务器的 `server.json` 记录协议竞态。**

**这份文档解决什么问题**：把 `feat/qmd-benchmark` 分支（4 个提交、7 个文件、+455/−13）安全合进 main 并照步骤复验、上线、回滚所需的全部信息都在这一份里。

**照文档做完能得到什么**：

1. 仓库根多一份 `CHANGELOG.md`（中文 Keep a Changelog）：每个版本有用户能看懂的变更条目，`[Unreleased]` 即改即累积；`[0.2.2] - 2026-12-29` 已回填。
2. 多一个零依赖检查 `node scripts/release-check.mjs [--tag vX.Y.Z]`：版本、tag、日志三者对不上就 exit 1，参数写错 exit 2；发布清单（`.agent/skills/release-checklist.md`）多一行强制跑它。
3. `100x morning --serve / --stop` 的 `server.json` 读写全部收进 `server.json.lock` 互斥锁：两个并发 `--serve` 不再互相覆盖；`--stop` 不再先删记录再等进程（超时保留记录并报错、可重试）；服务器退出只删仍记录自己 pid 的记录。并发正确性经 everystate 模型检查：修复前 3 条违例 → 修复后 0 违例，两个消融配置能重新抓回违例（§5.5）。

**优缺点**

| 优点 | 缺点 / 取舍 |
|---|---|
| 零新依赖：`scripts/release-check.mjs` 只用 node 内置模块；无 npm 包新增 | 检查靠发版清单人工触发，不挂 CI（用户拍板；Actions 当前被禁） |
| 并发修复可验证：TLA+ 模型 before/after 都在（临时目录，不入仓库，重跑命令见 §5.5） | 锁过期接管的 µs 级 TOCTOU 未修（需崩溃遗留 >10s 锁 + 同刻双启动，按项目范围约束接受，Critic 同意） |
| 改动面小且独立：7 文件 +455/−13；回滚 = 逆序 revert 4 个提交 | `CHANGELOG.md` 不进 npm 包（`package.json` 属其他会话 WIP，本分支没动） |
| 每条新行为有测试钉住：release-check 5 测、morning-record 7 测、既有 morning 49+4 全过 | 2 条 POSIX-only 测试在 Windows skip（Linux CI 会跑） |
| 独立 Critic 审两轮：B-P1-1（1 MAJOR→修→Approve）、morning 修复（3 MINOR+1 NOTE→修→Approve） | 版本号未 bump（仍 0.2.2）：这是「制度 + 修复」，不是发版 |

**前后对比**

| 维度 | 改前 | 改后 |
|---|---|---|
| 版本变更史 | 无 CHANGELOG | 根 `CHANGELOG.md`：`[Unreleased]` 即改即累积 + `[0.2.2] - 2026-12-29` 回填 |
| 发布一致性 | 全靠人记，tag/版本/日志不一致没人拦 | `node scripts/release-check.mjs --tag vX.Y.Z` fail-closed；发布清单多一行必跑 |
| 并发 `--serve` | 两个都过 `readInfo()` 预检 → 都绑端口 → 后写覆盖前写，先来的变孤儿 | 锁内认领：败者关自己的服务器，打印 `gallery server already running` + 赢家 URL |
| `--stop` 超时 | 先删 `server.json` 再等 3s；超时后服务器还活着但记录已删，仍打印 stopped | 等进程真死才删记录（且只删仍记录该 pid 的）；超时保留记录 + exit 1 提示重试 |
| 服务器退出 | 无条件 `rmSync(server.json)`，能删掉新服务器刚写的记录 | 只删仍记录自己 pid 的记录（`removeInfoIfPid`） |
| 信号竞态 | pid 已退出时 POSIX `process.kill` 抛 ESRCH，`--stop` 崩 | ESRCH 视为已停，继续清理路径 |

## 1. 元信息

| 项 | 值 |
|---|---|
| 分支 | `feat/qmd-benchmark`（本地分支，未 push） |
| worktree | `C:\Users\<name>\Desktop\100x\.worktrees\qmd-benchmark` |
| 分支基线 | `abf17ad`（开工时 main 的 HEAD，含「drop the original author's traces」品牌迁移） |
| 提交（旧 → 新） | `a566467` → `2317bab` → `16a0c63` → `aa2b30c` |
| 当前 main | `abf17ad`（= 分支基线；可 `--ff-only` 直接快进。写本文时无新提交） |
| 状态 | 已合并（2026-12-31：merge commit `444ecb1` → main；CHANGELOG add/add 以 Keep a Changelog 为准合并两侧 [Unreleased]，并把已发布的 0.2.3 补成独立段落以过 release-check） |
| 产出日期 | 2026-12-31 凌晨 |
| 来源 | `智能体技能参考的结果计划指南.md`（Phase A 对标 `tobi/qmd`）的 B-P1-1 + B-P2-1，加用户追加指令「在新分支解决上文所有问题」（morning 竞态修复） |
| 改动规模 | 7 文件，+455/−13（`git diff abf17ad..feat/qmd-benchmark --stat`） |
| worktree 说明 | 无独立 node_modules：用目录 junction 指向主工作区 `node_modules`（`cmd //c mklink /J`）；删 worktree 不影响主树 |

**提交清单**

| 提交 | 批次 | 标题 | 文件数 | 行数 |
|---|---|---|---:|---|
| `a566467` | B-P1-1 | feat(release): a CHANGELOG and a release-check for version, tag and notes | 4 | +151 |
| `2317bab` | B-P2-1 修复 | fix(morning): claim the gallery record under a lock and remove it only when it records that pid | 3 | +238/−12 |
| `16a0c63` | Critic 修复轮 | fix(morning): swallow ESRCH on stop, verify the lock token on release, pin the handler in tests | 2 | +59/−5 |
| `aa2b30c` | Critic NOTE | test(morning): pin the lock release to its own token | 1 | +11 |

说明：`CHANGELOG.md`（含 `[Unreleased]` 里 3 条 morning 修复条目）整体落在第一个提交 `a566467` 里（先写日志再提交，同分支内无害）；`2317bab` 的 `+238` 只含代码与测试。

## 2. 背景与验收

### 2.1 谁批准了什么

- **Phase A（2026-12-30）**：`tobi/qmd` v2.9.0 对标 100x-engineer-skill，结论：无 P0；值得抄的两样 = ①发布纪律（CHANGELOG + 发布一致性检查），②TLA+ 对自身并发的形式化建模。详见 `智能体技能参考的结果计划指南.md`。
- **B0 四问四答（2026-12-31，用户经 AskUserQuestion 拍板）**：
  1. 批准范围 = **B-P1-1 + B-P2-1 一起批**；
  2. CHANGELOG = **中文单语 + Keep a Changelog 两段式**（`## [Unreleased]` / `## [X.Y.Z] - YYYY-MM-DD`）；
  3. 发布一致性检查 = **不挂 CI workflow**，本地脚本 + 发布清单；
  4. 历史回填 = **从 v0.2.2 起 + `[Unreleased]`**。
- **同轮追加指令**：其他会话有很多任务 → 开新分支（本分支）工作；主工作区建 `分支对接合并/` 目录，完工后写 `<分支名>对接合并文档.md`（越详细越好）；在新分支解决上文所有问题（含 B-P2-1 在 morning-server 抓到的竞态）；本地验收；等用户指令再合 main。
- **B-P2-1 的产出是「发现」不是「修复」**（原批准是实验）；用户「解决上文所有问题」的指令把它升格为修复批次，即 `2317bab`+`16a0c63`+`aa2b30c`。

### 2.2 B-P1-1 验收标准（ACC-B1）

| 编号 | 标准 | 结果 |
|---|---|---|
| ACC-B1-1 | `node scripts/release-check.mjs` 现仓库 exit 0；`--tag v0.2.2` exit 0 | 达成（§5.1） |
| ACC-B1-2 | `--tag v0.2.0` exit 1；`--tag` 缺值 / `--tag ''` / `--tag=v...` / 未知参数 exit 2（usage，不静默通过） | 达成（§5.1） |
| ACC-B1-3 | `node --test test/release-check.test.mjs` 全过（正例 + 负例 + usage + prerelease + 日期格式） | 达成 5/5（§5.1） |
| ACC-B1-4 | eslint 新文件 0 错误 | 达成（`npx eslint .` exit 0） |
| ACC-B1-5 | CHANGELOG 中文单语、Keep a Changelog 两段式、回填 `[0.2.2] - 2026-12-29` + `[Unreleased]`；事实与 `project_specs.md` / `evidence/V19-release.json` / `git log` 一致 | 达成（Critic 复核） |
| ACC-B1-6 | 不挂 CI、不动 workflow / package.json / 其他会话 WIP | 达成（`git status` 仅本批 7 文件） |
| ACC-B1-7 | Critic 独立审查 Approve | 达成（§2.4 Round 2） |

### 2.3 B-P2-1 与 morning 修复验收标准（ACC-B2 / ACC-B3）

| 编号 | 标准 | 结果 |
|---|---|---|
| ACC-B2-1 | as-is 模型（`MorningServerPidfile.tla`）在 everystate@0.3.1 下可跑 | 达成（4 次运行，§5.5） |
| ACC-B2-2 | 至少一个不变量违例被捕获并给最短 trace；对照不变量通过 | 达成：3 条违例 + NoUnverifiedSignal 通过 |
| ACC-B2-3 | 每条 trace 映射回真实代码行，判定真/伪 | 达成（§5.5 表） |
| ACC-B2-4 | 结论写入状态文件；主项目零改动 | 达成（`智能体技能参考的结果计划指南.md` B-P2-1 段） |
| ACC-B3-1 | `claimRecord` 锁内 read+write：存活 gallery 服务器在记录里 → 返回它、调用方关自己服务器（`taken` 分支）；否则覆盖写 | 达成（单元测试 3 情形 + 并发实测 + 固定模型） |
| ACC-B3-2 | `--stop` 锁内读+清 stale；`stopServer` 等进程死后才删记录且只删仍记录该 pid 的；超时保留记录 + CliError exit 1 | 达成（POSIX 超时测试 + 单元测试 + 固定模型） |
| ACC-B3-3 | shutdown handler 只删记录自己 pid 的 `server.json`（`removeInfoIfPid`） | 达成（POSIX handler 测试 + 单元测试） |
| ACC-B3-4 | pid 在信号前已退出（POSIX ESRCH）→ 视为已停，不崩 | 达成（单元测试） |
| ACC-B3-5 | 锁：`wx` 独占、默认等 5s、10s 过期接管、release 校验 token | 达成（3 条单元测试） |
| ACC-B3-6 | 全量回归：test:fast 0 fail；eslint 0；validate --prose ok | 达成（§5.2） |
| ACC-B3-7 | 不越界：不 push、不动 main、worktree clean、不碰其他会话文件 | 达成（4 提交后 `git status` 空） |

### 2.4 独立 Critic 记录

- **B-P1-1（主工作区阶段，Critic 子代理只读）**：Round 1 = Request Changes，1 MAJOR（文档写「把 `[Unreleased]` 改名再跑检查」，但检查要求 `[Unreleased]` 仍在 → 照做必失败）+ 2 MINOR（`--tag=value`/未知参数静默通过；测试缺口）+ 1 NOTE（缺文件提示不准）→ 全部修复（三处文案加「顶部补新 `[Unreleased]`」、CLI 只认 `--tag <值>`、补 4 种非法参数+日期格式+prerelease 用例、缺文件单独报错）→ Round 2 **Approve**。`--tag ''` 空串残留 NOTE 在本分支 `a566467` 修掉（`args[1] &&` + 测试）。
- **morning 修复（本分支，Critic 子代理只读，审 `a566467..16a0c63` 前身 `2317bab`）**：Round 1 = 无 BLOCKER/MAJOR；3 MINOR + 1 NOTE：
  1. MINOR：POSIX 下 `stopServer` 对已退出的 pid 抛 ESRCH 未捕获 → 修（try/catch ESRCH，其余 rethrow）；
  2. MINOR：`infoLock` 过期接管 TOCTOU + release 无条件按路径删锁 → 修一半（锁写 `<pid> <hex>` token，release 读回比对才删；stale 接管同刻双启动的 µs 窗口保留为已知限制，Critic 同意）；
  3. NOTE：Windows 锁内 `readInfo()` 拉 PowerShell 约 0.8s，2s 等待偏紧 → `waitMs` 2s→5s；
  4. MINOR：shutdown handler 与 `stopServer` 的「只删自己」没有测试钉住 → 加 2 条测试（死 pid 的 stopServer 保留他人记录；POSIX handler 删自己前核对 pid）。
  → 修复提交 `16a0c63` → Round 2 复核 **Approve**（4 项全关；仅 1 条 NOTE：token 比对没被测试钉住）→ `aa2b30c` 补测试一条。
  另：Critic 独立实跑并发 `--serve` 复现修复（A 拿到记录，B 打印 `gallery server already running` 并关闭自己）。

## 3. 改动总览

### 3.1 B-P1-1 · CHANGELOG + release-check（`a566467`，4 文件 +151）

| 文件 | 改动 |
|---|---|
| `CHANGELOG.md`（新，39 行） | 中文 Keep a Changelog。头部规则句（发布 = 改名 `## [<版本>] - <日期>` + 顶部补空 `## [Unreleased]` + 跑 `node scripts/release-check.mjs --tag v<版本>`）；`## [Unreleased]`：变更 2 条（verify red 工具化、gh-pages 临时发布）+ 修复 5 条（install 页仓库修复、手工构建说明、morning 三条）；`## [0.2.2] - 2026-12-29`：新增 2 / 变更 3 / 移除「无」 |
| `scripts/release-check.mjs`（新，53 行） | 导出 `checkRelease({version, changelog, tag})`：`[Unreleased]` 存在；`## [<ver>] - YYYY-MM-DD` 存在（日期必须 YYYY-MM-DD）；tag 必等于 `v<version>`（prerelease 形如 `0.2.3-beta.1` 支持）。CLI 只接受裸调用或 `--tag <值>`（值非空、不以 `-` 开头），其余 usage exit 2；`CHANGELOG.md` 缺失单独报错 exit 1；`ROOT` 由 `import.meta.url` 推导（任意 cwd 可跑） |
| `test/release-check.test.mjs`（新，58 行，5 用例） | 真仓库裸跑/带 tag 正例；错 tag CLI 负例；5 种非法参数 usage exit 2；`checkRelease` 正负组合（错 tag、prerelease 正例）；缺 `[Unreleased]` / 空 changelog / 缺条目文案 / 无日期条目 / 短日期条目 |
| `.agent/skills/release-checklist.md`（+1 行） | 发布前新增：`更新日志与版本一致：把 CHANGELOG.md 的 ## [Unreleased] 改名为 ## [<version>] - <日期> 并在顶部补一个新的空 ## [Unreleased]，然后跑 node scripts/release-check.mjs --tag v<version>（exit 0 才算过）。` |

### 3.2 morning 记录协议修复（`2317bab` + `16a0c63` + `aa2b30c`）

| 文件 | 改动 |
|---|---|
| `lib/morning-server.mjs`（+95） | ① `infoLock({waitMs=5000})`：`server.json.lock` 用 `wx` 独占创建（内容 `<pid> <hex token>`）；EEXIST 时 mtime >10s 视为过期删除重试，每 25ms 重试，超时抛 `CliError("another 100x morning command is busy: … Try again.")`；release 读回比对 token 才 `rmSync`。② `removeInfoIfPid(pid)`：JSON 可读且 `pid` 匹配才删；不可读/不匹配不动。③ `claimRecord(record)`：锁内 `readInfo()`；live 且 pid ≠ 自己 → 返回 live（调用方关自己服务器）；否则写记录返回 null。④ `stopServer` 重写：win `killTree` / posix `SIGTERM` 且吞 ESRCH；等 ≤3s；`stopped = !alive(pid)`；**死了才**锁内 `removeInfoIfPid(pid)`（锁忙则跳过，留待下次）；返回 `{stopped}` |
| `lib/commands/morning.mjs`（+52/−9） | 导入新函数；`--stop`：锁内 `readInfo()` + 清 stale 文件（原无条件 rm 移入锁内）；`stopServer` 返回 `!stopped` → `CliError("the gallery server (pid N) did not stop within 3 seconds. Run \`100x morning --stop\` again.")`；`--serve` 旧 build 重启：`stopServer` 未停住 → CliError；`startServer` 之后 `claimRecord`：`taken` → 关自己服务器、打印 `gallery server already running\n<url>`（`--open` 同）、返回；否则打印 running；claim 抛错先关服务器再 rethrow；shutdown handler：锁内 `removeInfoIfPid(process.pid)` 取代无条件 `rmSync` |
| `test/morning-record.test.mjs`（新，170 行，7 用例；Windows 上 2 条 POSIX-only skip） | `removeInfoIfPid`（别的 pid 不删/自己的删/坏文件不动）；`infoLock`（持锁等待超时报 busy、释放删锁、过期锁接管、release 只删自己的 token）；`claimRecord`（空家底写、dead pid 的 stale 覆盖写、live gallery 记录返回且不覆盖）；`stopServer` 死 pid 计为已停且保留指向别的 pid 的记录；（POSIX）shutdown handler 不删别人记录；（POSIX）stop 超时保留记录并 exit 1 |

## 4. 行为变更面

**用户/操作者能看到的**：

- `scripts/release-check.mjs` 新命令：exit 0 = 一致（输出 `release-check ok: <version> has a CHANGELOG entry[ and the tag is v<version>].`）；exit 1 = 不一致（stderr `release-check failed: …`）；exit 2 = 用法错（stderr `usage: …`）。
- `CHANGELOG.md` 出现在仓库根（README/站点的文案没挂钩、本站未改）。
- `100x morning --stop` 在进程 3 秒内没停住（POSIX 下 SIGTERM 被无视）：stderr `the gallery server (pid N) did not stop within 3 seconds. Run \`100x morning --stop\` again.`，exit 1，**保留 `server.json`**（此前：先删文件、静默继续、打印 stopped）。
- `100x morning --serve` 并发败者：打印 `gallery server already running\n<赢家 URL>`，exit 0（此前两边各自 running、记录被后写覆盖）。
- `100x morning --serve` 重启旧 build 时老服务器 3 秒没停住 → 同样的 CliError。
- 文件系统：新增瞬时 `<X100_HOME>/morning/server.json.lock`（通常毫秒级存在；崩溃可残留，>10s 被接管；token 格式 `<pid> <hex>`）。

**内部 API 变化**（`lib/morning-server.mjs`）：新增导出 `infoLock`、`removeInfoIfPid`、`claimRecord`；`stopServer` 返回值 `undefined` → `{stopped: boolean}`。外部调用方只有 `lib/commands/morning.mjs`（`lib/doctor.mjs:237` 只读 `readInfo`，不受影响；全仓 `server.json`/`infoFile` 写删落点只有 morning 两处，Critic 复核过）。

**无变更**：其他 CLI 命令/参数、verify 台账、evals、site/、插件 manifest、14 个技能、`package.json`（版本仍 0.2.2）、`.github/workflows/`。

**对 CI/校验的影响**：新增 `test/release-check.test.mjs`、`test/morning-record.test.mjs`，会被 `node --test test/*.test.mjs` 与 `scripts/test-fast.mjs` 自动收录（全量测试数 1268 → 1271）。`validate --prose` 的目标是 `skills`、`docs`、`README.md`（`lib/validate-prose.mjs:6`），不含 `CHANGELOG.md`。

## 5. 验收证据（全部实跑，2026-12-31 01:00–02:20 +0800，worktree `qmd-benchmark`，除注明外）

### 5.1 release-check

| 命令 | 结果 |
|---|---|
| `node scripts/release-check.mjs` | `release-check ok: 0.2.2 has a CHANGELOG entry.` exit 0 |
| `node scripts/release-check.mjs --tag v0.2.2` | `…and the tag is v0.2.2.` exit 0 |
| `node scripts/release-check.mjs --tag v0.2.0` | `release-check failed: the tag is v0.2.0 and package.json says 0.2.2. A release tag is v0.2.2.` exit 1 |
| `--tag` / `--tag ''` / `--tag=v0.2.2` / `--foo bar` / `--tag --v0.2.2` | `usage: node scripts/release-check.mjs [--tag vX.Y.Z]` exit 2 |
| `node --test test/release-check.test.mjs` | tests 5 / pass 5 / fail 0 |
| 发布步骤模拟（行锚定改名 `## [Unreleased]`→`## [0.2.3] - 2026-12-31` + 顶部补空 `[Unreleased]`） | `checkRelease` ok:true；只改名不补 → ok:false 且提示补段 |

### 5.2 morning 修复与回归

| 命令 | 结果 |
|---|---|
| `node --test test/morning-record.test.mjs` | tests 7 / pass 5 / fail 0 / skipped 2（两条 POSIX-only，Windows skip） |
| `node --test test/morning-record.test.mjs test/release-check.test.mjs`（最终态） | tests 12 / pass 10 / fail 0 / skipped 2 |
| `node --test test/morning-stop.test.mjs` | 4/4（复用 PID 不信号、detach 启动/already running/stop、旧 build 重启、运行中原型拒重启） |
| `node --test test/morning.test.mjs` | 49/49（278 s） |
| `npx eslint .` | exit 0，0 problems |
| `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| `node scripts/test-fast.mjs` @ `2317bab` | tests 1268 / pass 1214 / fail 0 / skipped 54（307 s），exit 0 |
| `node scripts/test-fast.mjs` @ `16a0c63` | tests 1270 / pass 1215 / fail 0 / skipped 55（386 s），exit 0 |
| `@aa2b30c`（只加一条测试） | `node --test test/morning-record.test.mjs` → 7 / 5 / 0 / 2；全量不复跑（改动面 = 一条已过的测试） |

### 5.3 并发 `--serve` 实测

Critic 独立复现（临时 `X100_HOME`）：两个 `--serve` 同时启动 → 一个拿到 `server.json`，另一个打印 `gallery server already running` 并关闭自己的服务器，记录唯一。

### 5.4 合并演练

| 步骤 | 结果 |
|---|---|
| `git merge-tree --write-tree main feat/qmd-benchmark` | exit 0，无冲突（tree `6c69d49c…`） |
| 临时 detached worktree @ `abf17ad`：`git merge --ff-only feat/qmd-benchmark` | 成功快进到 `2317bab`（当时分支 HEAD） |
| 演练树里 `node scripts/release-check.mjs --tag v0.2.2` | ok exit 0 |
| 演练树里 `node --test test/release-check.test.mjs test/morning-record.test.mjs` | 9 / 8 pass / 1 skip，0 fail |
| 演练树里 `node bin/100x.mjs validate --prose` | ok |
| 演练树已删除（`git worktree remove --force`） | ✓ |

### 5.5 TLA+ 模型（everystate@0.3.1，bun 1.4.5；产物在 `%TEMP%\tla-experiment-100x-20261231\`，不入仓库）

命令形态：`bunx everystate@0.3.1 -json -config <cfg> <tla>`。模型把 100x morning 的 pidfile 协议按代码 as-is 建模（`MorningServerPidfile.tla`：StartCheck/Bind/Record/GracefulExit/Crash/StopBegin/StopFinish/StopTimeout；`StopHangs` 控制常量），修复后协议单独建模（`MorningServerPidfileFixed.tla`：Claim 在锁内 win/lost、异常退出只删自己、超时保留记录 `timeoutKeptFile` 锁存、两个控制常量 `ClaimChecks`/`RemoveOnlyOwn`）。

| 模型 + cfg | exit | 结果 | 最短 trace |
|---|---|---|---|
| as-is `serving` | 12 | **AtMostOneServing** | `StartCheck→Bind→StartCheck→Bind`（双预检都过 → 都绑端口） |
| as-is `tracked` | 12 | **ServedIsTracked** | `…→Record→StopBegin→StopTimeout`（先删记录再等，超时后活着无名） |
| as-is `tracked-nohang`（StopHangs=FALSE） | 12 | **ServedIsTracked** | `…→StartCheck→Record→Bind→Record`（后写覆盖前写） |
| as-is `signal`（对照） | 0 | ok（184 states） | `NoUnverifiedSignal` 成立：复用 PID 有命令行校验 |
| **fixed**（全不变量：TypeOK / AtMostOneOwner / ServedIsTracked / NoUnverifiedSignal / TimeoutPreservesTracking） | **0** | **ok（200 states，depth 11）** | — |
| fixed 消融 `ClaimChecks=FALSE` | 12 | AtMostOneOwner | `StartCheck→Bind→StartCheck→Claim→Bind→Claim`（认领不查 live 记录 → 覆盖回来） |
| fixed 消融 `RemoveOnlyOwn=FALSE` | 12 | ServedIsTracked | `StartCheck→Bind→StartCheck→Claim→Bind→GracefulExit`（退出时无条件删 → 删掉别人的记录） |

trace → 代码映射（ACC-B2-3）：`morning.mjs` 旧 `readInfo()`（103 行）与 `writeFileSync`（133 行）之间隔 `await startServer`（131 行）无锁无 claim；旧 `stopServer` 先 `rmSync` 再等 3s（旧 `morning-server.mjs:98-99`）；旧 shutdown handler 无条件 `rmSync`（旧 `morning.mjs:137`）。修复后：Claim=`claimRecord` 锁内读改写；删前核对=`removeInfoIfPid`；超时保留=`stopServer` 不死不删 + `--stop` 抛错。**代码与模型假设一致**（Critic 单独核对过；唯一不一致处的后果 = ESRCH，已修）。

## 6. 合并步骤

> 本文档写于 2026-12-31 02:12（+0800），当时 main = `abf17ad`（= 分支基线）。**动手前先看一眼 main 动没动**：`git rev-parse --short main`。动了就走 §6.2。

### 6.1 main 未动（= abf17ad）：fast-forward

```bash
cd /c/Users/<name>/Desktop/100x/100x-engineer-skill
git status --short            # 确认没有 CHANGELOG.md / scripts/release-check.mjs /
                              # test/release-check.test.mjs 的未跟踪副本，
                              # 且 .agent/skills/release-checklist.md 无本地改动（§7.0 已代清）
git merge --ff-only feat/qmd-benchmark
git log --oneline -5          # 应见 aa2b30c → 16a0c63 → 2317bab → a566467 → abf17ad
```

### 6.2 main 已前进：普通 merge（可能带冲突，先读 §7.2）

```bash
git merge --no-ff feat/qmd-benchmark -m "merge feat/qmd-benchmark: CHANGELOG + release-check, morning record lock"
# 若 CHANGELOG.md / .agent/skills/release-checklist.md 冲突 → 按 §7.2 逐文件解，再：
git add <解好的文件> && git commit   # 沿用 merge 默认消息即可
```

### 6.3 合并后复验（必跑，主工作树自带 node_modules）

```bash
node scripts/release-check.mjs --tag v0.2.2        # → release-check ok: 0.2.2 has a CHANGELOG entry and the tag is v0.2.2.
node --test test/release-check.test.mjs test/morning-record.test.mjs test/morning-stop.test.mjs
node bin/100x.mjs validate --prose                 # → validate ok. prose lint ok
npm run lint                                       # → exit 0
# 可选全量（约 5–6 分钟）：
node scripts/test-fast.mjs                         # 期望 fail 0（合并时基线的 1268 条 + 本分支 9 条 + 其他已合分支的增量）
```

合并后预期：`test/release-check.test.mjs` 5/5；`test/morning-record.test.mjs` 7 条（Windows 5 pass/2 skip，Linux 7 pass）；`morning-stop` 4/4。

### 6.4 合并后可选清理

```bash
git worktree remove ../.worktrees/qmd-benchmark    # 删分支 worktree（junction node_modules 随目录消失，不动主树）
git branch -d feat/qmd-benchmark                   # 已合入后可删；想留作备份则跳过
```

## 7. 冲突预判

### 7.0 主工作区清理（已代做，2026-12-31 02:05）

本分支工作期间，主工作区留过 3 个**未跟踪副本** + 1 行**未提交改动**（与分支内容相同，是最早 B-P1-1 在主工作区做的过渡态）：`CHANGELOG.md`、`scripts/release-check.mjs`、`test/release-check.test.mjs`、`.agent/skills/release-checklist.md`（M）。已把 3 个副本删除、把 `release-checklist.md` 用 `git checkout --` 还原到 `abf17ad`——这些内容全部在分支提交里。**如果你在清理前就手工合并**：先 `rm` 那 3 个文件 + `git checkout -- .agent/skills/release-checklist.md`，否则 `git merge` 会报 `untracked working tree files would be overwritten by merge`。主工作区其他会话的 WIP（`docs/*`、`README.md`、`skills/*` 等 M 文件）**未动**。

### 7.1 merge-tree 预演

- `git merge-tree --write-tree main feat/qmd-benchmark` → **exit 0，无冲突**（tree `6c69d49c09fa037eb4d1c270350c30abd81cbc5d`）。
- 真演练：`git worktree add --detach <temp> abf17ad` → `git merge --ff-only feat/qmd-benchmark` 成功 → release-check ok → 9 tests / 8 pass / 1 skip → validate ok → 演练树已删（§5.4）。
- 结论：**对 `abf17ad` 的 main 零冲突、可快进**。

### 7.2 与其他并发分支的冲突面（重要，写于 2026-12-31 02:10 的快照）

同目录还有 6 个并行 `feat/*` 分支。对本分支 7 个文件做 `git diff abf17ad...<branch> -- <7 files>` 的扫描结果：

| 分支 | 重叠文件 | 它的版本与我方的差异 | 合并时怎么解 |
|---|---|---|---|
| `feat/benchmark-mattpocock` | `CHANGELOG.md`（A）、`.agent/skills/release-checklist.md`（M） | 它复用了我留在主工作区的 CHANGELOG 头部与 release-checklist 那一行（**逐字相同**）；在 `[Unreleased]` 里多了自己的 `### 新增` 6 条；**不带** `scripts/release-check.mjs` / `test/release-check.test.mjs`（它引用的命令只有本分支有） | ① checklist：双方在**同一行同一位置**加同一行 → git 通常自动合；真冲突就保留一行即可。② CHANGELOG.md 是 add/add 冲突：解 = 取它的文件为底，把本分支 `[Unreleased]` → `### 修复` 里多的 3 条 morning 条目补进去（以「- `100x morning --serve` 并发启动时」「- `100x morning --stop` 等进程真正退出后」「- gallery 服务器退出时只删仍记录自己 pid」开头的 3 条）；两侧**共有**的「verify 手写 red / gh-pages / install 页 / 手工构建」4 条只留一份。合完跑 `node scripts/release-check.mjs --tag v0.2.2` |
| `ecc-audit` | `CHANGELOG.md`（A，另一套格式：`# 变更记录` + `## 未发布（Unreleased）`） | 完全不同的骨架；它的格式过不了 `release-check` 的 `## [<ver>] - 日期` 锚点 | add/add 冲突：**以本分支的 Keep a Changelog 文件为准**；把 ecc-audit「本轮（ecc-audit 分支）」的条目并入本分支 `[Unreleased]` 的 `新增/变更/修复` 小节（它的 5 条：本机路径脱敏、两条 red 工具重生成、`no-personal-paths` 测试、新增 CHANGELOG 本文件——最后一条合并后不再写），删掉它的 `# 变更记录` 开头块。合完跑 `node scripts/release-check.mjs --tag v0.2.2` |
| `feat/karpathy-benchmark`、`feat/remove-cursor-module`、`feat/skill-writing-guide`、`feat/agentic-benchmark` | 无（对 7 个文件无改动） | — | 不冲突（它们改的是别的文件；merge-base 不同不单独构成冲突） |

> 复核命令（合并前再跑一次，以防快照过时）：
> `git diff --name-only abf17ad...<branch> -- CHANGELOG.md scripts/release-check.mjs test/release-check.test.mjs test/morning-record.test.mjs .agent/skills/release-checklist.md lib/morning-server.mjs lib/commands/morning.mjs`
>
> 若别的分支后来又加了 CHANGELOG.md / release-checklist 的改动：先合「格式与本分支一致（Keep a Changelog + 同名标题句）」的那份，本分支第二；ecc 那套格式的排最后统一并。

## 8. 回滚

**合并前**（放弃本分支）：

```bash
git worktree remove ../.worktrees/qmd-benchmark
git branch -D feat/qmd-benchmark
```

**合并后、未 push**（main 上无他人新提交时）：

```bash
git reset --hard abf17ad     # 仅当 main 尚未前进；若有他人提交，改用下面 revert
```

**合并后、已 push**（或 main 上有他人提交）：

```bash
git revert --no-edit 2317bab^..aa2b30c     # 逆序 revert 本分支 4 个提交（等价 git revert aa2b30c 16a0c63 2317bab a566467）
# 或先 git revert --no-commit abf17ad..aa2b30c 再一次性 commit
```

注意：若合并时解过 CHANGELOG.md 冲突（§7.2），revert 时该文件会回到合并前状态，可能需要手工处理；回滚后 `node scripts/release-check.mjs --tag v0.2.2` 会因 CHANGELOG.md 消失而失败，属预期。回滚对运行中的 gallery server 无影响（下次启动即旧行为；并发/超时竞态回到修复前）。

## 9. 上线注意

- **版本号未 bump**：`package.json` 仍 0.2.2。下一次发版时：把 CHANGELOG 的 `[Unreleased]` 改名为 `## [X.Y.Z] - <日期>` 并在顶部补新 `[Unreleased]` → bump `package.json`/lock/7 manifests/14 skills（`npm run stamp`、`npm run plugin`、版本徽章）→ 跑 `node scripts/release-check.mjs --tag vX.Y.Z` → tag。清单见 `.agent/skills/release-checklist.md` 新增的那一行。
- **站点**：本分支没改 `site/`、`docs/` → 合并后不需要部署步骤（pages workflow 若自动跑只验不部署新内容）。
- **CI**：Actions 仍被 GitHub 禁用 → 本分支没有任何 CI run（本地门禁见 §5）；Actions 恢复后 push main 的 `ci.yml` 会自动带上新增的 2 个测试文件（`test:fast` 目标是 `test/*.test.mjs`）。
- **`validate --prose`**：合并时若主工作区仍在别的会话 WIP 中（例如 `docs/design.md` 命令清单与 `lib/commands/index.mjs` 不一致的已知 WIP），它会红——与本分支文件无关（本分支在干净树上通过，§5.2）。
- **Windows vs POSIX**：2 条 POSIX-only 测试在 Windows skip；行为差异见 §10。

## 10. 已知限制

1. **锁过期接管的 µs 级 TOCTOU 未修**：`infoLock` 在 mtime >10s 时 `rmSync` 旧锁再 `wx` 建新锁；若恰有另一命令在 `stat→rm` 的两次 syscall 之间接管并建了新锁，会删掉它的新锁。需「崩溃遗留 >10s 锁 + 两个命令同刻启动」才触发；按项目范围约束（毫秒级竞态、需先有崩溃）接受，Critic 同意不改。release 侧的「慢持有者被接管后误删新锁」已用 token 比对封死（§3.2）。
2. **`--serve` 在 claim 之前已绑定端口**：模型允许「两个 bound」的极短瞬态（bind→claim 顺序）；败者在 lock 内看到 live 记录后立刻 `server.close()` 并打印 already running。若要在 bind 前完成认领，需要先拿 port/token（`startServer` 内部生成），改动大、收益小，不做。
3. **Windows 无 SIGTERM handler**：`stopServer` 走 `killTree`（taskkill /T /F）强杀，服务器自己的退出清理不跑；记录删除由 `stopServer` 在确认死亡后于锁内 `removeInfoIfPid` 完成。POSIX 两测（stop 超时、handler 只删自己）在 Windows skip，Linux 跑。
4. **`CHANGELOG.md` 不进 npm 包**：`package.json` 的 `files` 没加它（`package.json` 属其他会话 WIP，本分支按越界纪律没动）。若要把 changelog 打进 tgz，另开小批次加 `"CHANGELOG.md"` 到 `files` 并跑 install 相关测试。
5. **版本号未 bump**（§9）。
6. **分支未 push**：等用户指令合并（本分支只在本地 worktree+GIT）。
7. **`--tag ''` 空串**：已修（usage exit 2）；`release-check` 的 tag 只认 `v<version>` 形式（`0.2.3-beta.1` 支持，测试覆盖）。
8. **模型与实验产物不在仓库**：`%TEMP%\tla-experiment-100x-20261231\` 是临时目录（本机），含 as-is/fixed 两个 `.tla` 与全部 `.cfg`；重跑命令在 §5.5。要不要长期保留/入库由用户另行决定（当前决定：不入仓库、不挂 CI）。

