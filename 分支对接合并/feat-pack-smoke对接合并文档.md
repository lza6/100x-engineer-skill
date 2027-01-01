# feat/pack-smoke 对接合并文档

> 分支：`feat/pack-smoke`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-pack-smoke`
> 基线：`main` @ `d07ecbb`（2027-01-01）
> 分支提交（`d07ecbb..HEAD`）：`f908920`（feat）→ `c65d4d7`（review 修复）→（本文档）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-02，merge commit `aac4738`，父 `defaab2` + `b21fddb`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6 末

---

## 0. 三十秒看懂

**做什么：** 新增 `scripts/pack-smoke.mjs`——把仓库按发版方式 `npm pack --ignore-scripts` 打出来，装进临时目录，跑装好包的 bin 的 `--version`（须等于 package.json 版本）、`help`、`validate`；中英 contributing 的发布步骤第 2 步各加一句「钉校验和之前先在 WSL 跑一遍」。

**补的是什么洞：** `verify/lifecycle.mjs` 用**仓库自己的文件**模拟 npx 缓存，不经过 `npm pack` 的产物——`package.json` 的 `files` 白名单漏文件、或装上后 bin 起不来，它抓不到；pack-smoke 抓这个。

| 面 | 合并前 | 合并后 |
|---|---|---|
| 打包产物冒烟 | 无（手工三行命令） | `node scripts/pack-smoke.mjs`（exit 0/1/2；`--keep` 保留临时目录） |
| 断言 | — | `--version` === package.json；`help` exit 0；`validate` exit 0 |
| 测试 | — | `test/pack-smoke.test.mjs` 10 tests（假 run 覆盖每条失败分支） |
| 发布文档 | 发布步骤 2 只有校验和 | 中英各加一句：先在 WSL 跑 `node scripts/pack-smoke.mjs` |
| CLI / 依赖 / workflow | — | 无变化；零新增依赖；`release.yml` 未动 |

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-pack-smoke`）
- 分支：`feat/pack-smoke`；基线（merge-base）：`main` @ `d07ecbb`
- 分支 commit：`f908920 feat(release): add pack-smoke to install the npm pack tarball and run its bin`；`c65d4d7 fix(release): pack-smoke reports why a run could not start, and its tests cover every branch`；本文档随分支提交
- 撰写日期：2027-01-01；状态：已合并（2027-01-02，`aac4738`）

## 2. 背景与验收范围

- 用户拍板（2027-01-01，B0 AskUserQuestion）：「批准两批（推荐）」→ B-P2-2（本分支）+ B-P2-1（`feat/startup-budget`）。
- 来源：`OpenSpec参考的结果计划指南.md` §6.3 B-P2-2（L1；参考 OpenSpec `scripts/pack-version-check.mjs` 思路，未复制代码）。
- 验收标准：脚本存在且真跑通过；正负例测试（先红后绿）；docs 中英同步 1 行；eslint 0；`validate --prose` ok；全量 fast 不回归；不改 release.yml、不加依赖。

## 3. 改动总览

- `git diff --shortstat d07ecbb..feat/pack-smoke`：**5 files changed, 212 insertions(+), 2 deletions(-)**（2 个 commit；本文档另计）。
- 新增：`scripts/pack-smoke.mjs`（导出 `smoke({root, run, keep, log})` 供测试注入 run；CLI 包装）、`test/pack-smoke.test.mjs`。
- 修改：`docs/contributing.md`、`docs/contributing.en.md`（发布步骤第 2 步各加一句）、`CHANGELOG.md`（[Unreleased] 新增 1 条）。

## 4. 行为变更面

- 新脚本（维护者工具）：`node scripts/pack-smoke.mjs [--keep]`；exit 0 / 1（首个失败）/ 2（用法错）。流程：`npm pack --ignore-scripts --no-update-notifier --pack-destination <tmp>` → `<tmp>/app` 写最小 package.json → `npm install --ignore-scripts --offline --no-audit --no-fund --loglevel=error <tgz>` → 读装好包 package.json 比对版本 → 跑装好 bin `--version`/`help`/`validate`。
- 失败消息统一走 `why(result)`：stderr → stdout → `result.error?.message`（spawn ENOENT）→ `exit <status>`。
- 文档：contributing zh/en 发布步骤第 2 步加「钉校验和之前先在 WSL 跑一遍」。
- CLI 命令/输出/配置键：无变化；依赖：无新增；`release.yml`：未动。

## 5. 验收证据

（2027-01-01，Windows，Node v24.22.3，npm 11.6.4）

- `node --test test/pack-smoke.test.mjs` → **10 tests / 10 pass**：happy；pack 失败；install 失败；版本不符；`--version` 不符；help 非零；validate 非零；pack 退出 0 但无 tgz；装完缺 `bin/100x.mjs`；spawn ENOENT（非 "exit null"）；`--keep` + log；未知旗标 usage=2。
- 真跑：`node scripts/pack-smoke.mjs` → `pack-smoke ok: 100x-engineer-skill-0.2.3.tgz installs and its bin answers --version (0.2.3), help and validate`（exit 0，~30 s）；Critic 另测 `npm_config_cache=<空目录>` 仍 exit 0（`--offline` 不依赖网络/缓存）。
- 全量 fast（`f908920` 树）：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` → **tests 1212 / pass 1159 / fail 0 / skipped 53**（1427 s，exit 0）。
- 修复后定向复验（`c65d4d7` 树）：pack-smoke 10/10；`release-check` + `lib-mentions` + `no-personal-paths` 10/10；eslint 0；`validate --prose` → `validate ok. prose lint ok`。
- 独立 Critic（只读子代理，审 `d07ecbb..f908920`）：**Approve**，2 MINOR + 2 NOTE 已处理于 `c65d4d7`（补 3 条测试分支 + keep/log 覆盖；修 spawn ENOENT 丢错误；NOTE 的 scope 包名/缺 package.json 未改，见 §10）。

## 6. 合并步骤

```bash
cd <主工作区>
git status --short                 # 确认不混入其他会话未提交改动
git merge --no-ff feat/pack-smoke -m "Merge feat/pack-smoke: install the npm pack tarball and run its bin"
node --test test/pack-smoke.test.mjs
node scripts/pack-smoke.mjs        # 约 30 s；在 WSL 或本机 Node 22+ 均可
node bin/100x.mjs validate --prose
git worktree remove .worktrees/feat-pack-smoke; git branch -d feat/pack-smoke
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `defaab2`，已含 startup-budget 合并）：`git merge-tree --write-tree --name-only feat/pack-smoke main` → 树 `87b8edd6`、**exit 1：仅 `CHANGELOG.md` 一处冲突**（两边都在 `[Unreleased] → 新增` 顶部追加：main 侧 5 行是 compound-eval-isolation 合入的条目，分支 1 行 pack-smoke 条目）。解决：main 侧 5 行在前、分支 1 行接后（同 security-audit 合并先例）；`docs/contributing(.en).md` 自动合并（main 侧已有「提交信息用中文」新句）。
- `git merge --no-ff feat/pack-smoke` → merge commit **`aac4738`**（父 `defaab2` + `b21fddb`；6 文件 +314/−2）。
- 合并后门禁：`test/pack-smoke.test.mjs` **10/10**；真跑 `node scripts/pack-smoke.mjs` → `pack-smoke ok: 100x-engineer-skill-0.2.3.tgz installs and its bin answers --version (0.2.3), help and validate`（exit 0）；`validate` + `validate --prose` ok；`verify status` exit 0（111 holds + 5 waived，0 stale）；`eslint . --ignore-pattern '.worktrees/**'` exit 0。两分支合并后全量 `npm run test:fast`：**1239 tests / 1186 pass / 0 fail / 53 skipped**（199.3 s，exit 0；首跑撞系统内存不足 `FATAL ERROR: Zone Allocation failed` exit 134 → 隔离复跑 `agentic-benchmark` 9/9 全过 → 干净重跑全绿）。
- 推送：`git push origin main`（`442a24a` → `defaab2` → `aac4738` → 文档标记与台账提交）。
- 站点：未动 `site/` 与 README → gh-pages 不重建。
- 清理：worktree `.worktrees/feat-pack-smoke` 已删；分支 `feat/pack-smoke` 已删（was `b21fddb`）。
- 未发版（main 仍 0.2.3）。

## 7. 冲突预判

- 预演时间点 `main` = `b935e19`：`git merge-tree --write-tree --name-only feat/pack-smoke main` → **exit 0，无冲突**。
- 同次预演对其他本地分支：

| 对方分支 | exit | 冲突文件 | 整合指引 |
|---|---|---|---|
| feat/bloodbrowser-gap-batch | 1 | docs/contributing.md、docs/contributing.en.md、verify/history.tsv、verify/ledger.tsv | contributing 两边段落都保留（本分支只改第 2 步一句）；台账追加 |
| feat/compound-eval-isolation | 1 | CHANGELOG.md | 两边 [Unreleased] 条目都保留 |
| feat/hatchet-gap-batch | 1 | CHANGELOG.md | 同上 |
| feat/rules-sync | 1 | CHANGELOG.md、docs/design.md、docs/design.en.md、lib/commands/index.mjs、verify/history.tsv | CHANGELOG 双方条目保留；design/index 冲突为 rules-sync 与其中间 main 的既有分歧（非本分支改动引入） |
| 其余（bloodwright-engine、codex-security-gap-batch、startup-budget、write-denied-hint） | 0 | — | 无冲突 |

## 8. 回滚

- 合并前：`git branch -D feat/pack-smoke`。
- 合并后：`git revert -m 1 <merge-sha>`；或按 commit：`git revert c65d4d7 f908920`。回滚后复跑 §6 门禁。

## 9. 上线注意

- 版本号不 bump；站点无变化；未 push；Actions 仍被禁。
- 发版时机：下次发版（WSL，Node 22.23.2）在钉校验和前按 contributing 第 2 步新句子跑一遍即可。

## 10. 已知限制

- tgz 名按 `${pkg.name}-${pkg.version}.tgz` 推导；当前包名无 scope，带 scope 的包名会另名（Critic NOTE，现状不可达，未改）。
- 装好的包缺 `package.json` 时 `JSON.parse` 直接抛错（exit 1 但非 `{ok:false}` 形消息；Critic NOTE，未改）。
- 脚本约 30 s（npm pack + install 的真实耗时）；不进单测（单测用假 run），发版前手工跑。
- Windows 与 WSL 的 npm 打包字节可能不同（contributing 旧例）；冒烟只断言功能，不比对字节；发版环境（WSL）跑。
