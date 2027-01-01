# git-branch-consolidation.md — 多分支收拢合并 SOP

## 适用场景
- 多个 `feat/*` / `ecc-audit` 类本地 worktree 分支要一起并入 `main`（每条带一份 `分支对接合并/*对接合并文档.md`）。
- 合并后要上线（gh-pages）并清理 worktree / 分支。

## 前置读取
- `分支对接合并/README.md`（10 章格式）与每份 `*对接合并文档.md` 的 §1 元信息、§6 合并步骤、§7 冲突预判。
- `git fetch --all --prune`；`git branch -a -vv`；`git worktree list`；`git status --short`。
- `.agent/memory/audit-history.md` 最近几轮（看上次合并的冲突解法与教训）。

## 步骤
1. **审计**：对每个分支算 `git rev-list --count main..<b>`、`git merge-base main <b>`、`git diff --stat main...<b>`；对 main 跑 `git merge-tree --write-tree --name-only <b> main` 预演冲突（只看第一行 tree OID = 干净；其余行 = 冲突文件）。
2. **排序**：零冲突、纯新增的先合；同文件多分支按文档的先后约定（如 CHANGELOG 同格式者先、异构格式最后统一并）；无依赖就按冲突面从小到大。
3. **逐个 `git merge --no-ff <b>`**：冲突按对接文档 §7 + 实测 hunk 解决，必须两全（保留双方意图），无法两全时选可回滚且记录理由。
   - 台账（`verify/ledger.tsv`）冲突：取 main 侧（main 已按当前文件重新 hash），合并后 `verify status` 找 stale 再 `verify run <id>` → `verify sync <id> --note "<读了什么>"`。
   - append-only 台账（`verify/history.tsv`）：两侧行全留，按首列时间戳排序 union。
   - add/add 文档（README、CHANGELOG）：以 main 的现行版本/格式为底，把另一侧独有的条目并进去。
   - modify/delete（main 已删的技能/文件，分支还在改）：保持 main 的删除，`git rm -f` 掉分支带回来的文件。
4. **合并后快速验证**：分支文档 §5/§6 点名的定向测试 + `validate` / `validate --prose` + `eslint` + `verify status`（exit 0）。合并会造成**语义冲突**（文档引用了 main 已删除的命令等），`validate` / 定向测试会抓到，抓到就改。
5. **全量收口**（全部分支合完）：`X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs`；`cd site && npm run build && node scripts/verify-static.mjs && node scripts/verify-e2e.mjs`（e2e 会改写 `evidence/screenshots/*.png` → 跑完 `git checkout -- evidence/screenshots`）；gh-pages 部署后 `node scripts/verify-online.mjs`。
6. **上线**：gh-pages 分支 worktree（`--detach`）清空 → `cp -r site/dist/. .` → commit → `git push origin HEAD:gh-pages` → 等 ~25s → verify-online。
7. **清理**：`git worktree remove <path>`（先确认 worktree clean）；`git branch -d <b>`（`-d` 拒绝就说明没合干净，别 `-D`）。
8. **留痕**：对接文档状态改「已合并 + merge commit」；`audit-history.md` 加一节；`workflow_status.md` 加一节；`reports/change-report-<date>.html` + 测验；把收尾 commit 推到 main。

## 验收标准
- 每个分支都进 main（`git merge-base --is-ancestor <b> main`）；工作树 tracked 干净。
- 全量 fast 0 fail；validate / prose / eslint / verify status exit 0；site verify-static ok、e2e 40/40、verify-online 59/59（sitemap locs 与 manifest 一致）。
- worktree 与本地分支已删；gh-pages 与 main 的站点内容一致。

## 证据要求
- 每个 merge 的 SHA；每处冲突的文件名 + 解决方向；门禁命令的实际数字（tests/pass/fail/skip、routes、html、locs）；gh-pages 新旧 SHA；verify-online 的 total/passed。

## 回滚方式
- 单分支：`git revert -m 1 <merge-sha>`；或 `git checkout <merge-sha>^1 -- <file>` 逐文件回退。
- 全量：回到合并前的 main 基线再 push（禁 force push，用 revert 链）。
- 站点：gh-pages 上一个 commit 的 sha 仍在历史里，可检出后 push 回。

## 常见坑
- 合并后 `verify status` 的退出码别被 `| tail` 吃掉：`node bin/100x.mjs verify status > out; echo $?` 才是真退出码（上一轮曾误报 exit 0）。
- `no-personal-paths` 守卫会扫 `git ls-files` 的**所有** tracked 文本：新列入的交接文档/指南里的本机用户名（`C:\Users\<真名>\…`）会拦红，写成 `<name>` 占位。
- `git rm` 对 merge 暂存的新增文件要 `-f`；删文件后记得 `rmdir` 空目录。
- 合并后语义漂移：分支写的文档可能引用 main 已删的命令（如 `100x helper`、`eval bakeoff`），`validate` 的 `command-unknown` 与定向测试会抓到；按当前 CLI 真实现状改写，而不是回退 main 的删除。
- 合并同时可能带出 CHANGELOG 的版本缺口：package.json 已发 0.2.3 而新引入的 CHANGELOG 只到 0.2.2 → `release-check` 会红，需把已发布版本补成独立 `## [x.y.z] - 日期` 段。
- CHANGELOG.md 同区追加冲突（两边都在 `[Unreleased]` → `### 新增` 末尾加条目）：解法 = main 条目在前 + 分支条目接后（`git show <branch>:CHANGELOG.md` 逐字取分支条目，别手打）。
- Actions 被禁期间（fork lza6，2026-12-29 起）：push 不建 run、`pages.yml` 不会自动部署 → 站点内容有变时必须手动重建 gh-pages（步骤 6）+ verify-online；拷完 `site/dist` 后 **`.nojekyll` 要恢复**（`cp -r site/dist/.` 不带它；缺了 legacy Pages 会做 Jekyll 处理）。改 `CHANGELOG.md` / `.agent/` / `分支对接合并/` 不用重建站点（`sync-content` 只同步 `docs/*.md` 与 README）。
- 合并后补遗留：对接文档 §9「上线注意」里的合并后建议常没落库（例：context-budget-gate 的 CHANGELOG 条目拖到收尾轮才补）；收尾时回读对接文档逐条落实，并查 `audit-history.md` 有没有该波留痕。
- 清理 worktree 前先拆 `node_modules` junction（`rm .worktrees/<name>/node_modules`，只删链接、不动 main 的 node_modules），再 `git worktree remove`。
- gh-pages 重建 commit 惯例 `site: rebuild for <what> (main <sha>)`；gh-pages 上一个 tip 即回滚点（`git push origin <旧sha>:gh-pages`，禁 force push）。
