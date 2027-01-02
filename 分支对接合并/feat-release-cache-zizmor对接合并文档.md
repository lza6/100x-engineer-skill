# feat/release-cache-zizmor 对接合并文档

> 分支：`feat/release-cache-zizmor`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-release-cache-zizmor`
> 基线（merge-base）：`main` @ `8f6f3d6`（2027-01-02 切分支时）；分支期间 main 前进到 `bfd0891`（`162665d` docs/skills 重生成 + `bfd0891` msg-locale resync），已把 main merge 进分支（`244b662`）
> 分支提交：`fb5d65c`（feat）→ `244b662`（merge main @bfd0891）→ `5034a43`（fix，Critic 轮）→ `8af3bd2`（docs，本文档初版）→ `b05df41`（chore，二次 resync）→ `13f0e84`（docs，补记）→ `8d93c9f`（merge main @c16f082）→（本文档末次更新）
> 写入日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `f8acd55`，父 `994624d` + `6464b9d`）；verify 重跑 `fb7fe5b`；origin/main 与 gh-pages 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**这份文档解决什么问题（一两句话）：** zizmor 1.34.0 对 100x 现有的 8 个 workflow 实跑，在发布链上抓到 2 个 high `cache-poisoning`——`release.yml` 的 build 与 npm 两个 job 用 `actions/setup-node` 时没写 `package-manager-cache: false`，该输入默认 true（缓存只在 package.json 有 `packageManager` 字段时启用；本仓没有，缓存实际未开过——zizmor 报的是「未显式关闭」的启发式）。本分支显式关掉这两处并钉进测试，同时把 zizmor 做成 CI 门防回归。

**照本文档改完之后得到什么效果：** `release.yml` 两处 `setup-node` 显式 `package-manager-cache: false`；`ci.yml` 新增 `zizmor` job（1.34.0，regular 档，二进制下载按 SHA-256 钉死，与 actionlint/scorecard 同形态）并接入 `ci-green`（等待名单 6 → 7）；`test/workflows.test.mjs` 与 `test/trust-ci-scripts.test.mjs` 锁死新规则并带植入用例；`docs/contributing` 中英检查表与本地复跑说明同步；zizmor 复跑从 2 个 high 变成 `No findings to report.`。

**优缺点：**

- 优点：关掉实测 2 个 high；防回归（以后谁再给发布 workflow 引入缓存面、未钉引用或过度权限，zizmor job 直接红）；与既有 actionlint / scorecard 两个 job 完全同形态（curl 下载 + `sha256sum -c -`），不给 CI 引入 Python 工具链；零运行时行为变化（CLI 命令数、技能数、输出、配置全部不变）。
- 代价：CI 多 1 个 job（每个 PR/推送多跑一次，几十秒）；Actions 被禁期间只能静态验证 + 本机实跑（恢复后首跑才算真 CI 验证）；zizmor 升级版本要同步改 job 三处（下载 URL、SHA-256、注释）。

**前后对比：**

| 面 | 合并前（main @ bfd0891） | 合并后（本分支） |
|---|---|---|
| zizmor regular 实跑 | 2 × `error[cache-poisoning]` high（release.yml build + npm） | `No findings to report.`（0 findings） |
| `release.yml` 的 setup-node | 2 处不写 `package-manager-cache`（默认 true） | 2 处显式 `package-manager-cache: false` + 一行 why 注释 |
| `ci.yml` job 数 | 6 + `ci-green`（test / lint / skill-lint / actionlint / scorecard / coderabbit） | 7 + `ci-green`（新增 `zizmor`，位置在 actionlint 之后） |
| `ci-green` 等待名单 | 6 项 | 7 项（`needs` 与 `--expect` 同步加 `zizmor`） |
| workflows 静态测试 | 无缓存/审计规则 | 2 条新规则 + 植入用例：发布 workflow 的 `setup-node` 必须关缓存；`zizmor` job 缺 SHA-256 核对即失败 |
| contributing 检查表 | 6 行（lint / skill-lint / actionlint / scorecard / coderabbit + test 行） | 加 `zizmor` 行；「六项」→「七项」两处；本地复跑列表加 1 行 |
| 常驻守卫 | — | `test/workflows.test.mjs` 15 tests、`test/trust-ci-scripts.test.mjs` 11 tests（名单三方一致钉死） |
| verify 台账 | — | `release-pin` / `release-dispatch` 重跑并 sync；`verify status` 0 stale、exit 0 |

## 1. 元信息

- 仓库：`100x-engineer-skill` v0.2.3（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-release-cache-zizmor`）
- 分支：`feat/release-cache-zizmor`；基线（merge-base）：`main` @ `8f6f3d6`（`merge: 合入 feat/codex-security-gap-batch`）
- 分支 commit：
  - `fb5d65c` `feat: 加 zizmor workflow 安全门并关闭 release.yml 的实测 setup-node 缓存面`（9 文件 +53/−14）
  - `244b662` `Merge branch 'main' into feat/release-cache-zizmor`（解 `verify/history.tsv` 追加型冲突：保留 main 的 msg-locale resync 2 行 + 本批 4 行，时间升序）
  - `5034a43` `fix: Critic 轮——setup-node 缓存规则改按步骤段匹配，文档措辞对齐 zizmor 实际输出`（4 文件 +9/−4）
  - `8af3bd2` `docs: 写 feat/release-cache-zizmor 对接合并文档…`
  - `b05df41` `chore: Critic 轮后二次 resync release-pin / release-dispatch 台账行`
  - `13f0e84` `docs: 对接文档补记二次 resync…`
  - `8d93c9f` `Merge branch 'main' into feat/release-cache-zizmor`（收尾复核时 main 前进到 `c16f082`——`6667a50` 合入 feat/hatchet-gap-batch：100x mcp install + llms.txt，20 文件 +1235/−14；merge-tree 预演 exit 0 无冲突后自动 merge）
  - 本文档末次更新随分支提交
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `f8acd55`；见 §6 合并记录）

## 2. 背景与验收范围

- 用户拍板（2027-01-02，会话内）：上一轮「请你在这个新分支当中解决你上文的所有问题吧……到时候等我指令我会叫你合并进主分支」；本轮「继续」。两个拍板口径取推荐默认并记录取舍：
  1. 实施范围 = **完整批**（缓存修复 + zizmor CI 门 + 断言 + CHANGELOG）而非最小批（只修 release.yml 两行）；
  2. zizmor 安装 = **GitHub release 二进制 + SHA-256 钉**（`zizmorcore/zizmor` v1.34.0 的 `zizmor-x86_64-unknown-linux-gnu.tar.gz`，10,230,636 字节，SHA-256 `00033f081cb32597a3b65c1eb127d463fa2ea3a568ff3f0c0a0b7eeb4c0fed50`，与 GitHub Releases API 的 asset digest 字段一致），而非 pipx/PyPI。
- 来源：`DSPy参考的结果计划指南.md` §6.2 B-P2-1（L1）——Phase A 最小实验（本机 `uvx zizmor --persona=regular .github/workflows/` 实跑）抓到的 2 个 high。
- 验收标准：
  1. `release.yml` build 与 npm 两个 job 的 `actions/setup-node` 加 `package-manager-cache: false`。
  2. `ci.yml` 新增 `zizmor` job（与 actionlint/scorecard 同形态：curl 下载 + SHA-256 校验 + 跑），并接入 `ci-green`（`needs` 与 `--expect`）。
  3. `test/workflows.test.mjs` 固定两条新规则 + 植入用例（planted）；`test/trust-ci-scripts.test.mjs` 的 ci-green 名单常量同步（job 7 项、`--expect` 串）。
  4. `docs/contributing.md` / `.en.md` 五处同步（等待名单、检查表行、「六→七」两处、本地复跑行）。
  5. `CHANGELOG.md` Unreleased 一条；verify 台账 `release-pin` / `release-dispatch` 重跑 + sync。
  6. 验证：`uvx zizmor --persona=regular .github/workflows/` 修复后 0 findings；相关 `node --test` 全绿（先红后绿）；`validate --prose` ok；eslint 改动文件 0；`verify status` exit 0。
  7. 独立 Critic 只读复审一轮；对接文档 10 章 + 总结。
- 明确不做：不动任何运行时代码（lib/ 零改动）；不动技能文本；不 bump 版本；不 push。

## 3. 改动总览

- `git diff --shortstat 8f6f3d6..fb5d65c`：**9 files changed, 53 insertions(+), 14 deletions(-)**（`git diff main...HEAD` 同数字，main 已含于分支）；Critic 轮 `5034a43` 另 +9/−4（4 文件）；本文档另计。
- Critic 轮（`5034a43`）改动：`test/workflows.test.mjs` 缓存规则改为剥注释后按步骤段切分（对注释/空行/无 with/引号形态鲁棒，+2 植入）；`docs/contributing.md`/`.en.md` zizmor 复跑行「最后一行以 `No findings to report.` 开头」；`CHANGELOG.md` 补正 package-manager-cache 启用条件。
- `.github/workflows/release.yml`（+4 行）：build job 与 npm job 的两处 `actions/setup-node@8fccf151…` 的 `with:` 各加 2 行（`# No package-manager cache on the release path; zizmor reports it as cache-poisoning on a publishing workflow.` + `package-manager-cache: false`）。
- `.github/workflows/ci.yml`（+22/−2）：actionlint job 之后新增 `zizmor` job（注释 2 行 + job 定义 20 行：checkout → `Install zizmor 1.34.0`（curl tar.gz + `sha256sum -c -` + `tar -xzf … zizmor` + `GITHUB_ENV`）→ run `"$ZIZMOR_BIN" --persona=regular .github/workflows`）；`ci-green` 的 `needs` 与 `--expect` 各加 `zizmor`。
- `test/workflows.test.mjs`（+8/−2）：`problemsOf` 加 2 条规则（ci.yml：zizmor job 必须 `sha256sum -c -`；release.yml：每个 setup-node 的 with 块必须 `package-manager-cache: false`，regex 按 `{8,}` 缩进捕获 with 块）；planted 测试更新 needs/expect 硬编码串，加 `withoutSha('zizmor')` 与删 `package-manager-cache: false` 的缓存植入。
- `test/trust-ci-scripts.test.mjs`（+2/−2）：`ci-green waits for exactly the jobs that ci.yml has` 的 `jobs.sort()` 期望加 `'zizmor'`；`--expect` 拼接常量加 `'zizmor'`（actionlint 之后）。
- `docs/contributing.md` / `docs/contributing.en.md`（各 +5/−3）：ci-green 等待名单加 zizmor；检查表加 `zizmor` 行（证明/不证明两列）；「那六项 / those six」→「那七项 / those seven」；「上述六项 / one of the six」→「上述七项 / one of the seven」；本地复跑列表加 `zizmor` 行（run 命令 + 无发现时 `No findings to report.`）。
- `CHANGELOG.md`（+1）：`## [Unreleased]` `### 新增` 顶部一条（zizmor 门 + 缓存修复 + 测试/文档，写全文件与测试名）。
- `verify/ledger.tsv` + `verify/history.tsv`（各 ±2~4 行）：`release-pin`、`release-dispatch` 两行重跑（exit 0）并 sync 新哈希；merge main 另带入 msg-locale resync 两行与 docs/skills 重生成页面（来自 main，非本批产出）。

## 4. 行为变更面

- CLI：命令数 31、子命令输出、退出码、配置键、doctor、数据格式：**零变化**（lib/ 与 skills/ 未动）。
- CI（对维护者的可见变化）：
  - `ci.yml` 多一个 `zizmor` job（`runs-on: ubuntu-latest`、`timeout-minutes: 10`、无独立 permissions → 沿用顶层 `contents: read`）。
  - `ci-green` 从等待 6 项变为 7 项；`scripts/ci-green.mjs --expect` 名单同步（漏一个即红——测试钉死）。
  - `release.yml` 的发布产物内容不变；变化仅在 job 运行时不再读写包管理器缓存（`package-manager-cache: false`）。
- 兼容性与迁移：无。旧 job 名、旧文件全部保留；无删除。
- verify 台账：两行 checked_at 更新（commit 8f6f3d6）；合并后 `verify status` 0 stale。

## 5. 验收证据

全部为本机实跑，命令与观测数字如下（worktree 内，2027-01-02）：

| # | 命令/动作 | 结果 |
|---|---|---|
| 1 | `uvx zizmor --persona=regular .github/workflows/`（修复前，主区） | `27 findings (25 suppressed): 0 informational, 0 low, 0 medium, 2 high`——2 × `error[cache-poisoning]`，指 release.yml:31（build setup-node）与 :127（npm setup-node） |
| 2 | 红灯证据：workflow 已改、测试未改时 `node --test test/workflows.test.mjs` | `pass 14 / fail 1`——`planted: ci-green…` 因硬编码 needs 不再匹配新 ci.yml 而失败（名单被测试锁死的直接证据） |
| 3 | 更新测试后 `node --test test/workflows.test.mjs` | `tests 15 / pass 15 / fail 0` |
| 4 | `uvx zizmor --persona=regular .github/workflows/`（修复后） | `No findings to report. Good job! (26 suppressed)` |
| 5 | `node --test test/trust-ci-scripts.test.mjs`（改测试前先红：actual 7 项 vs expected 6 项）→ 更新名单后 | `pass 11 / fail 0` |
| 6 | 合并 main 后 `node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs` | `tests 26 / pass 26 / fail 0` |
| 7 | `node --test test/skill-lists.test.mjs test/validate.test.mjs`（读取 contributing 的测试） | `pass 30 / fail 0` |
| 8 | `npx eslint test/workflows.test.mjs` | exit 0（无输出） |
| 9 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（exit 0） |
| 10 | `node bin/100x.mjs verify run release-pin` / `verify run release-dispatch` → `verify sync <id> --note …` | 两行 `pass … exit 0`；sync 成功；`verify status` 0 stale、exit 0。Critic 轮（`5034a43`）再改 `test/workflows.test.mjs` 后两行二次 stale，已二次 run+sync（`b05df41`）；最终 `verify status` 0 stale、exit 0 |
| 11 | `git merge-tree --write-tree --name-only feat/release-cache-zizmor main`（合并 main 之前） | 冲突仅 `verify/history.tsv`（追加型）；已 merge main 解决（244b662） |
| 12 | 同上（合并 main 之后） | exit 0，无冲突（分支已含 main bfd0891） |
| 13 | Critic 只读复审（Explore 子代理，57 次工具调用） | **Approve**（1 MINOR + 3 NOTE）；Critic 独立复跑了全部证据（测试/校验/zizmor 前后对照/yaml 解析/退出码语义）；MINOR 与两条 NOTE 均修于 `5034a43`；修复后 `node --test test/workflows.test.mjs` 15/15、eslint exit 0、`validate --prose` ok。详见 §5.1 |
| 14 | 收尾复核（main 前进到 `c16f082` 后无冲突再 merge，`8d93c9f`） | `node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs` 26/26 pass；`verify status` exit 0；`uvx zizmor --persona=regular .github/workflows/` → `No findings to report.`；`git merge-tree … main` exit 0 |

未跑与原因：

- **CI 实跑**：GitHub Actions 自 2026-12-29 被仓库级禁用（`.agent/memory/known-issues.md:33,53`），zizmor job 的远端首跑 UNVERIFIED；本机同版本 `uvx zizmor 1.34.0 --persona=regular` 实跑 0 findings 作为等价验证。
- **全量 `npm run test:fast`**：改动面 = workflow 文本 + 2 个测试文件 + 双语文档 + CHANGELOG + 台账；直接相关 56 个测试全跑过（workflows 15 + trust-ci-scripts 11 + skill-lists/validate 30）。无 lib/ 运行时改动。

### 5.1 独立 Critic 复审

- **形式**：只读 Explore 子代理（57 次工具调用，约 14.5 分钟），审 `git diff 8f6f3d6..fb5d65c`，按六面（需求完整性 / 逻辑正确性 / 边界与失败场景 / 代码质量与规范 / 测试质量 / 实际运行复核）逐面给结论。不是作者自查。
- **裁决：Approve**（1 MINOR + 3 NOTE，均不阻塞）。六面中需求完整性、逻辑正确性、代码质量、测试质量、实际运行复核通过；全仓 grep `actionlint`/`ci-green`/`zizmor`/`六项` 无遗漏同步点（site 内容构建期由 `site/scripts/sync-content.mjs` 从 docs 生成，无需另改）。
- **Critic 独立复跑**：`node --test test/workflows.test.mjs` 15/15；`test/trust-ci-scripts.test.mjs` 11/11；skill-lists + validate 30/30；`validate --prose` ok；`verify status` exit 0（release-pin / release-dispatch holds）；`uvx zizmor 1.34.0` 修复前 2 × `error[cache-poisoning]` exit 14 → 修复后 0 findings exit 0；`git show 8f6f3d6:.github/workflows/release.yml` 重建对照成立；Python yaml 解析 ci.yml 成功（jobs 顺序 test,lint,skill-lint,actionlint,zizmor,scorecard,coderabbit,ci-green；needs 与 --expect 逐项一致）；`bash -n` 安装脚本 exit 0；构造带 findings 输入实测 zizmor 退出码 14（非 0，会让 CI 红）。
- **MINOR（已修，`5034a43`）**：旧 setup-node 缓存规则 regex（with 块 `{8,}` 缩进捕获）在几种合法形状下漏抓——uses 与 with 之间夹空行/注释行、步骤无 `with:`（zizmor 同样会报）；注释里藏 `# package-manager-cache: false` 会假通过；带引号 `'false'` 被误判为开着。修法：剥注释（`text.replace(/^\s*#.*$/gm,'')`，与文件既有做法一致）后按步骤段切分（`split(/\n(?= +- )/)`），每个 setup-node 段必须含 `package-manager-cache:\s*['"]?false` 行；新增两条植入（注释藏行判红、引号形式判过）。
- **NOTE（已修于 `5034a43`）**：contributing 中英「最后一行是 `No findings to report.`」与实测不符——1.34.0 末行是 `No findings to report. Good job! (26 suppressed)`；改为「以 `No findings to report.` 开头 / starts」。
- **NOTE（已修于 `5034a43`）**：CHANGELOG 条目「setup-node v4 起该输入默认开缓存」省略了生效条件。Critic 查钉住的 action.yml：`package-manager-cache` default true，但缓存只在 package.json 有 `packageManager`（或 devEngines）字段时启用——本仓 package.json 两者都没有（grep 零命中），**修复前缓存实际从未启用**，zizmor 的 high 是「未显式关闭」启发式（confidence Low）。条目改为如实表述（该输入默认 true；本仓没有该字段、缓存未实际开过；zizmor 仍报）。修复本身不变：显式关闭让状态确定且受测试钉住。
- **NOTE（无需动作）**：审查期间工作树出现并发产物（对接文档、merge main 的 `244b662`），属审查者观察到的本会话后续操作，不影响 `8f6f3d6..fb5d65c` 结论；合并时注意 `verify/history.tsv` 已在本分支合并过。
- **修复后复验（`5034a43` 树）**：`node --test test/workflows.test.mjs` 15/15 pass；`npx eslint test/workflows.test.mjs` exit 0；`node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。

## 6. 合并步骤

1. 确认主工作区状态：`git -C <主区> status`。主区可能有并发会话的未提交改动（曾见 `CHANGELOG.md`、`docs/settings.md`、`docs/settings.en.md`、`skills/100x/references/rules.md`、`plugins/100x/skills/100x/references/rules.md` 等 modified + 35 份 untracked `*参考的结果计划指南.md`）；`git merge` 只会拒绝被覆盖文件有本地修改的情况——如有，先由主会话提交或暂存这些在途改动。
2. 在主区执行 `git merge feat/release-cache-zizmor`——**预期 fast-forward**（本分支已含 main 当前 HEAD `c16f082`：收尾复核时再 merge 过一次，`8d93c9f`；ff 后 main HEAD = 分支 HEAD）。
   - 若期间 main 又前进：先 `git merge-tree --write-tree --name-only feat/release-cache-zizmor main` 预演；预期冲突仅为追加型（`CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv`），按 §7 的逐文件指引整合后重跑门禁。
3. 合并后复跑门禁（主区）：
   - `node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs`（期望 26 pass / 0 fail）
   - `node bin/100x.mjs validate --prose`（期望 `validate ok. prose lint ok`）
   - `node bin/100x.mjs verify status`（期望 0 stale、exit 0）
4. 可选清理：`git worktree remove .worktrees/feat-release-cache-zizmor`；`git branch -d feat/release-cache-zizmor`。
5. push 等用户明确指令；推送后 Actions 仍被禁（见 §9）。

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `994624d`，比 §7 预演点 `c16f082` 又前进多笔：rules-sync、bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches、brainmaxxing-profile-writeback、entry-docs-guard 各合并与收尾）：`git merge-tree --write-tree --name-only feat/release-cache-zizmor main` → 4 个冲突文件（`CHANGELOG.md`、`test/workflows.test.mjs`、`verify/history.tsv`、`verify/ledger.tsv`）。
- 冲突解决：
  - `CHANGELOG.md`（`### 新增` 节，1 块）：main 1 行（入口文档守卫）在前 + 分支 1 行（zizmor job）接后。
  - `test/workflows.test.mjs`（1 块）：两侧各在 release.yml 规则处追加（main：release-check 行；分支：setup-node 缓存循环）→ 两边都留；main 的 pages e2e 规则/植入用例与分支的 zizmor SHA 规则/缓存植入断言在其它位置自动并合。
  - `verify/ledger.tsv`（2 块）：两块取 main（121 行）；分支实质只改 `release-pin` / `release-dispatch` 两行，合并树里 workflows.test.mjs 成两侧并集 → 两行重跑。
  - `verify/history.tsv`（1 块）：按时间戳归并（main 256 行 + 分支 8 行 = 264 行，零同刻冲突）。
- `git merge --no-ff feat/release-cache-zizmor` → merge commit **`f8acd55`**（父 `994624d` + `6464b9d`）。
- verify 重跑（合并树 2 行 stale）：`release-pin`、`release-dispatch`（covers 含 `test/workflows.test.mjs`）→ run pass + sync → commit **`fb7fe5b`** → `verify status` exit 0（115 holds + 6 waived，0 stale）。
- 合并后门禁：定向 27 测（`test/workflows.test.mjs` + `test/trust-ci-scripts.test.mjs`）；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；site build + `verify-static` ok；全量 `npm run test:fast` **1306 tests / 1251 pass / 0 fail / 55 skipped**（226 s）。
- 推送：`git push origin main` → `994624d..fb7fe5b`（合并 + verify 重跑；两笔文档提交同推）。
- 站点：gh-pages `b0f2d23`→**`aa631dc`**；`verify-online` **59/59**。
- 清理：worktree `.worktrees/feat-release-cache-zizmor`（node_modules / site/node_modules 两个 junction 先拆）已删，主树 node_modules 完好；分支 `feat/release-cache-zizmor` 已删（was `6464b9d`）。
- 未发版（main 仍 0.2.3）。Actions 恢复后：首个 ci run 看 `zizmor` job 通过（保留为观察项）。

## 7. 冲突预判

`git merge-tree --write-tree --name-only` 实测：

- **收尾复核（2027-01-02 稍后，main 前进到 `c16f082`——`6667a50` 合入 feat/hatchet-gap-batch 20 文件 +1235/−14）**：`git merge-tree --write-tree --name-only feat/release-cache-zizmor main` → **exit 0，无冲突**；已把 main 再 merge 进分支（`8d93c9f`，自动成功），分支现含 `c16f082`，合并仍为 fast-forward。merge 后复跑：26/26 pass、verify exit 0、zizmor 0 findings。
- **首次预演（本分支 @ `244b662`，main @ `bfd0891`）**：exit 0，无冲突（本分支已 merge main）。
- 对全部 10 个在途 `feat/*` 分支逐一预演（合入先后序不同时的影响；注：`codex-security-gap-batch` 与 `hatchet-gap-batch` 此后已合入 main）：

| 分支 | exit | 冲突文件（merge-tree 实测） |
|---|---|---|
| feat/brainmaxxing-profile-writeback | 0 | 无 |
| feat/codex-security-gap-batch | 0 | 无（已合 main） |
| feat/noodle-skill-trigger-eval | 0 | 无 |
| feat/bloodbrowser-gap-batch | 1 | `CHANGELOG.md`、`docs/contributing.en.md`、`docs/contributing.md`、`test/workflows.test.mjs`、`verify/history.tsv`、`verify/ledger.tsv`（另有 `.github/workflows/release.yml` 自动合并成功） |
| feat/bloodwright-engine | 1 | `CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv`、（其分支对接文档文件） |
| feat/demolab-p2-batches | 1 | `verify/history.tsv`、`verify/ledger.tsv`（install 文档自动合并成功） |
| feat/entry-docs-guard | 1 | `CHANGELOG.md`（contributing 两文件自动合并成功） |
| feat/hatchet-gap-batch | 1 | `CHANGELOG.md`、`verify/history.tsv`、`verify/ledger.tsv` |
| feat/ladybird-gap-batch | 1 | `CHANGELOG.md` |
| feat/rules-sync | 1 | `CHANGELOG.md`、`docs/design.md`、`docs/design.en.md`、`lib/commands/index.mjs`、`verify/history.tsv`、`verify/ledger.tsv` |

逐文件整合指引（以 main 版为底重放）：

- **`CHANGELOG.md`**：Unreleased 各节是追加型——两边条目都保留。本批的 zizmor 条目在 `### 新增` 顶部。
- **`verify/history.tsv`**：追加型——两边行都留，按时间戳升序排（本批 4 行为 `release-pin` run/sync 与 `release-dispatch` run/sync，时间 2027-01-02T05:23–05:24Z，紧跟 msg-locale 的 05:16 两行之后）。
- **`verify/ledger.tsv`**：按 id 逐行——不同 id 都留；同 id 冲突时取 `checked_at` 更晚的行，合并后跑 `node bin/100x.mjs verify status` 确认 0 stale；若变 stale 则 `verify run <id>` + `verify sync <id> --note …`。
- **`docs/contributing.md` / `.en.md`**：本批加了 zizmor 行与「六项→七项」。若他分支（bloodbrowser / entry-docs-guard / ladybird）也改此文件：合并后 grep `六项|six` 与 `ci-green 等待|waits for` 两侧名单，保证数字与名单一致。
- **`test/workflows.test.mjs`**：feat/bloodbrowser-gap-batch 也改了这个文件。整合：以合并后的 ci.yml job 全集为准，重放本批 4 处（zizmor SHA 规则、setup-node 缓存规则、planted needs/expect 串、`withoutSha('zizmor')` + cached 植入）；若他分支新增了 job，`needs`/`--expect` 名单（ci.yml 两处 + `test/workflows.test.mjs` planted 串 + `test/trust-ci-scripts.test.mjs` 两处常量）要包含合并后的全部 job，然后跑 `node --test test/workflows.test.mjs test/trust-ci-scripts.test.mjs` 收绿。
- **`.github/workflows/release.yml`**：bloodbrowser 分支也动到此文件（merge-tree 显示自动合并成功）。合并后保留本批两处 `package-manager-cache: false`（与注释），重跑 `uvx zizmor --persona=regular .github/workflows/` 确认 0 findings。
- **`lib/commands/index.mjs` / `docs/design*`**（rules-sync 冲突）：与本批无内容交集，冲突源于 main 演进，按 main 版重放他分支改动即可。

合并顺序建议：本分支随时可合（对 main 无冲突）；若与 feat/bloodbrowser-gap-batch 撞车，先合者进 main，后合者在 worktree 里 merge main 解 §7 所列冲突。

## 8. 回滚

- **合并前**：main 未动即零影响；`git worktree remove .worktrees/feat-release-cache-zizmor` + `git branch -D feat/release-cache-zizmor` 即弃。
- **合并后（fast-forward，main 历史 … → `bfd0891` → `fb5d65c` → `244b662` → 文档 commit）**：
  - 未 push：`git reset --hard bfd0891` 回到合并前 main HEAD。
  - 已 push：`git revert fb5d65c`（一个 commit 撤销全部 9 文件的内容改动；`244b662` 是 merge main，对 main 不引入新内容，无需单独 revert）。
- **单批次回滚点**：合并前 main HEAD `bfd0891`。

## 9. 上线注意

- 版本号不 bump（仍 0.2.3；条目留在 CHANGELOG `[Unreleased]`，随下个版本收）。
- 站点不重建（`site/` 无改动）；README 无改动（readme-spec 不受影响）。
- **Actions 仍被禁**（known-issues.md:33，2026-12-29 起）：合并后 `ci.yml` 的 zizmor job 不会实跑。恢复后首个 ci run 要确认 `zizmor` job 通过（zizmor 1.34.0 下载 SHA-256 匹配 + regular 档 0 findings）；按 known-issues 的恢复检查单一起看。
- npm 未上架（E404）与本批无关；`release.yml` 的 npm job 真跑时也会受益于缓存钉死（该 job 的 setup-node 在 `vars.NPM_PUBLISH == 'true'` 打开后才运行）。
- push 需用户明确指令。

## 10. 已知限制

- **zizmor job 的 CI 首次实跑未验证（UNVERIFIED）**：Actions 被禁用，只能静态断言（`test/workflows.test.mjs`）与本机同版本实跑（`uvx zizmor 1.34.0 --persona=regular` → 0 findings）。job 里的下载 URL 与 SHA-256 已双源核实（GitHub Releases API 的 asset digest = 本机实下载计算值 = `00033f08…4c0fed50`，字节 10,230,636 与 API size 一致），但「GitHub runner 上 curl→sha256sum→tar→运行」整链等恢复后首跑确认。
- **未跑全量 `npm run test:fast`**：改动面窄（workflow 文本 + 2 测试文件 + 双语文档 + CHANGELOG + 台账，lib/ 零改动）；直接相关 56 个测试全跑 + validate --prose + eslint。
- **zizmor cache-poisoning 自报 confidence=Low**：修复（显式 `false`）零成本且无副作用，不论可利用性都是正确姿势。
- **「setup-node v4+ `package-manager-cache` 默认 true」与缓存实际未启用**：Critic 已核对钉住的 action.yml——该输入 default true，但缓存只在 package.json 有 `packageManager`（或 devEngines）字段时启用；本仓 package.json 两者都没有，所以**修复前缓存实际从未开过**，zizmor 的 high 是「未显式关闭」的启发式（confidence Low）。修复的价值 = 把状态显式钉死 + 受测试与 CI 门守卫，而不是堵一个已在发生的泄漏。CHANGELOG 条目已按此如实表述（`5034a43`）。
- **zizmor 无独立 checksums.txt 资产**：SHA-256 注释写「the asset digest GitHub reports」（Releases API 的 digest 字段），与 actionlint/scorecard 注释里「the value in *_checksums.txt」的表述区分开。
- merge main 带入的 `verify/history.tsv` 追加型冲突已在本分支内解决；`msg-locale` 的 stale 由 main 的 `bfd0891` 同时段自行 resync（非本批），合并后 verify status 0 stale。
- Critic 复审：见 §5.1（若 Critic 提出 MINOR/NOTE 级未修项，列于此）。
