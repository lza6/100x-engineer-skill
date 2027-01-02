# feat/noodle-skill-trigger-eval 对接合并文档

> 分支：`feat/noodle-skill-trigger-eval`
> Worktree：`C:\Users\<name>\Desktop\100x\100x-engineer-skill\.worktrees\feat-noodle-skill-trigger-eval`
> 基线：`main` @ `5a4fc9f`（2027-01-02）
> 分支提交：`c96158e`（S-1 触发评测）→ `c4b3f08`（S-2 记忆整理指南）→ 本文档 + Noodle 状态文件（本 commit）
> 撰写日期：2027-01-02
> 状态：**已合并**（2027-01-02，merge commit `58a89bc`，父 `262f0a4` + `35586bf`）；origin/main 已推，worktree 与分支已清理；合并记录见 §6

---

## 0. 三十秒看懂

**解决什么问题（一两句话）：** 100x 的 14 个技能只在「被加载之后」才起作用；此前两套评测测的是「带 `/100x` 前缀加载后的行为」（evals/skill，1 个场景）与「产出的结果对不对」（evals/agentic），**没测过「没有任何前缀时，模型会不会自己选对技能（或干脆不选）」**。本分支给 `evals/skill` 加了触发评测（`--triggers`）：34 条场景（20 条该触发、覆盖全部 14 个技能；14 条普通任务该不触发），真跑读 `claude -p` 的 stream-json 事件里 `Skill` tool_use 判定，产出 5 种 outcome + accuracy，并做完 r1 → 迭代 → r2 闭环（0.9118 → 1.0）。

**按文档改完得到什么效果：**

- 零模型、零网络的离线自检（CI 可跑）：`node evals/skill/run.mjs --selftest` 新增 6 条触发检查——34 场景 schema 校验、20/14 双类、0 跨技能引文碰撞、引文审计 20/20、`trigger-good`/`trigger-bad` 假 runner 判定管线。
- 一条命令真跑（烧额度，需批准）：`node evals/skill/run.mjs --triggers --runner claude --out <dir>` → `<out>/trigger-report.json`（hit / miss / wrong-skill / false-trigger / correct-hold + accuracy + 每 cell 的 calls）。
- 追加 `.agent/skills/memory-audit.md`（meditate 式记忆整理指南：auditor→reviewer、早退闸、structural-first）。
- 真跑基线数字：**r2 34/34（accuracy 1.0）**；r1 0.9118（3 miss）→ 修 3 条场景 + 预算 → r2，全过程见 §5。

**优缺点：**

|                 |                                                                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 优点            | 补齐评测三层链（结果→行为→**触发**）；零新依赖；离线部分 100% 确定性进 CI；判定机读、events 留档可回放；r1 真抓出 3 条场景缺陷并修掉 |
| 缺点 / 限制     | 单轮单宿主（`claude -p` 一次、`--max-turns 4`）只看第一决策；每场景 n=1，模型会翻转（r1→r2 有场景反转）；真跑烧额度（r1 $3.85 / r2 $7.49）不进 CI；`evals/agentic` 的 claude runner 在 CLI 2.1.358 上 `--output-format json` 挂起（既有问题，本分支未动它，触发评测走 stream-json） |

**前后对比：**

| 面 | 分支前 | 分支后 |
|---|---|---|
| 评测链 | 结果（evals/agentic）+ 行为（evals/skill，1 场景） | 结果 + 行为 + **触发**（`--triggers`，34 场景） |
| 触发评测命令 | 无 | `node evals/skill/run.mjs --triggers --runner <trigger-good\|trigger-bad\|claude>` |
| 判定口径 | — | `hit` / `miss` / `wrong-skill` / `false-trigger` / `correct-hold` + `accuracy` |
| 场景质量审计 | 无 | 场景 schema 校验 + description 引文审计（selftest 内） |
| 测试 | `test/skill-eval.test.mjs` 2 tests | 4 tests（`test:fast` 1241 tests / 1188 pass / 0 fail） |
| `.agent/skills/` | 10 文件 | 11（+ `memory-audit.md`） |
| 真跑数字 | — | r1 0.9118（31/34）→ 修 → **r2 1.0（34/34）** |

---

## 1. 元信息

- 仓库：`100x-engineer-skill`（主工作区 `C:\Users\<name>\Desktop\100x\100x-engineer-skill`；worktree `.worktrees/feat-noodle-skill-trigger-eval`）
- 分支：`feat/noodle-skill-trigger-eval`；基线（merge-base）：`main` @ `5a4fc9f`（2027-01-02）
- 分支 commit（`5a4fc9f..HEAD`）：`c96158e`（S-1 触发评测）→ `c4b3f08`（S-2 memory-audit）→ 本 commit（Noodle 状态文件 + 本文档）
- 撰写日期：2027-01-02；状态：**已合并**（2027-01-02，merge commit `58a89bc`；见 §6 合并记录）

## 2. 背景与验收范围

- 用户拍板（2027-01-02，B0 AskUserQuestion 三问）：① S-1（B-P1-1 技能触发评测场景族）**批准全量**；② S-2（记忆整理指南）+ S-3（fixture 对照备忘）**都做**；③ 触发评测**允许真跑完整迭代闭环**。
- 来源：`Noodle参考的结果计划指南.md` §5 的 S-1 / S-2 / S-3 —— 对标 `poteto/noodle`（`skills/skill-creator` 的 should_trigger 口径、`meditate` 的整理流程、fixturedir 协议）。只借思想，不复制代码（MIT）。
- 批次边界：只碰 `evals/skill/`、`test/skill-eval.test.mjs`、`.agent/skills/memory-audit.md`、`evidence/`、Noodle 状态文件与本文档。不改 `skills/`、`lib/`、`bin/`、`docs/`、`site/`、`package.json`。
- 验收标准：① `triggers.mjs` 34 场景 = 20 should-trigger（覆盖全部 14 技能）+ 14 should-not-trigger，每条有 why；② `run.mjs --triggers`（fake + claude 两路）可跑、逐场景一行 outcome、写 `trigger-report.json`；③ `--selftest` 离线校验场景 schema + 双类 + 引文审计（0 碰撞、20/20）+ 假 runner 判定（1.0 / 0.0）；④ `test/skill-eval.test.mjs` 4/4；⑤ 真跑闭环 r1→迭代→r2 有数字；⑥ eslint 0、`validate --prose` ok、`test:fast` 无回归；⑦ S-2 文件 + S-3 备忘 + 本文档 10 章 + merge-tree 预演。

## 3. 改动总览

- `git diff --shortstat 5a4fc9f..HEAD`（编译 c1+c2，不含状态文件与本文档）：**7 files changed, 455 insertions(+), 1 deletion(-)**。
- 新增：`evals/skill/triggers.mjs`（34 场景数据）、`evidence/skill-trigger-eval-r1.json`、`evidence/skill-trigger-eval-r2.json`、`.agent/skills/memory-audit.md`。
- 修改：`evals/skill/run.mjs`（+182/−1，`--triggers` 全部实现）、`evals/skill/README.md`（+31，触发评测节 + 限制）、`test/skill-eval.test.mjs`（+42，+2 tests）。
- 本 commit 再加：`Noodle参考的结果计划指南.md`（Phase A 报告 + Phase B 记录，新增）、`分支对接合并/feat-noodle-skill-trigger-eval对接合并文档.md`（本文档，新增）。

## 4. 行为变更面

- 新 CLI 选项（仅 `evals/skill/run.mjs` 这个本地评测脚本，**不是** `bin/100x` 命令）：`--triggers`；配套 `--runner <trigger-good|trigger-bad|claude>`、`--max-turns <n>`（默认 4）、`--scenario <id>`、`--timeout <s>`、`--out <dir>`。
- 新输出：`<out>/trigger-report.json`（`total/hit/correct-hold/miss/wrong-skill/false-trigger/accuracy` + `cells[{id,expect,calls,outcome,sideEffects}]`）；每 cell 的 `cells/<id>/events.ndjson` 与 `state.json`（含 `costUsd/numTurns/durationMs`）。
- 原有行为管线不变：`--selftest` / `--runner fake-good|fake-bad|claude` / `--apply-grades` 原样可用（原 2 个测试原样通过）；`report.json` 格式未动。
- selftest 输出 +6 行触发检查 + `trigger-good`/`trigger-bad` 逐场景行（trigger-bad 的 34 行 `FAIL` 是预期输出，靠 `selftest ok` / exit 0 判）。
- 无依赖新增；无 `bin/100x` 命令 / 配置键 / `report.json` 兼容性变化。文档：`evals/skill/README.md` 增节、`.agent/skills/memory-audit.md` 新文件。

## 5. 验收证据

（2027-01-02，Windows，Node v24.22.3，claude CLI 2.1.358）

- `node evals/skill/run.mjs --selftest` → `selftest ok`。含：`trigger scenarios validate (34 scenarios)`、`trigger set has both kinds (20 should-trigger, 14 should-not-trigger)`、`no trigger prompt quotes two skills at once`、`quote audit: 20/20 should-trigger prompts carry a word from their own skill's description`、`trigger-good fakes score every trigger scenario right`、`trigger-bad fakes are caught…`。
- `node --test test/skill-eval.test.mjs` → **4 tests / 4 pass**（+2：`--triggers` fake 管线；selftest 的 trigger 行）。
- `npx eslint . --ignore-pattern '.worktrees/**'` → exit 0。
- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`。
- `npm run test:fast` → **tests 1241 / pass 1188 / fail 0 / skipped 53**（262.6s，exit 0）。
- **真跑 r1**（迭代前，max-turns 2 默认）：`node evals/skill/run.mjs --triggers --runner claude --out <tmp>/skill-eval-triggers-r1 --timeout 240` → **17 hit / 14 correct-hold / 3 miss / 0 wrong-skill / 0 false-trigger；accuracy 0.9118（31/34）**；$3.85。3 条 miss：`cook-build-the-whole-thing`、`judge-ready-to-ship`、`solo-never-delegate`（读 events：全是无对象短句，模型先 Bash 探索 3 步被 max-turns 截断，没走到 Skill 决策；hit 场景第一步就 `Skill` 调用）。证据 `evidence/skill-trigger-eval-r1.json`。
- **迭代**：3 条场景补对象/上下文（保留原引文），`--max-turns` 默认 2→3→4，Windows EPERM 清理修复（见 §10）。
- **真跑 r2**（max-turns 4）：`--out <tmp>/skill-eval-triggers-r2` → **20 hit / 14 correct-hold / 0 miss / 0 wrong-skill / 0 false-trigger；accuracy 1.0（34/34）**；$7.49。证据 `evidence/skill-trigger-eval-r2.json`。
- **merge-tree 预演**：`git merge-tree --write-tree --name-only feat/noodle-skill-trigger-eval main`（main = `78080c8d`）→ **exit 0 无冲突**（树 `28ddb70d205b8c621aeca9df54d599ad4f040d33`）。
- 未跑项：无（对本改动范围）；`evals/agentic` 的真跑未验证（既有 CLI 2.1.358 问题，见 §10）。

## 6. 合并步骤

```bash
cd <主工作区>                        # main 工作树
git status --short                  # 确认不混入其他会话未提交改动
git merge --no-ff feat/noodle-skill-trigger-eval -m "merge: 合入 feat/noodle-skill-trigger-eval（技能触发评测场景族 + 记忆整理指南）"
node evals/skill/run.mjs --selftest
node --test test/skill-eval.test.mjs
node bin/100x.mjs validate --prose
git worktree remove .worktrees/feat-noodle-skill-trigger-eval
git branch -d feat/noodle-skill-trigger-eval
```

**合并记录（2027-01-02 执行）**：

- 预演复跑（main @ `262f0a4`，比 §7 预演点 `78080c8d` 又前进多笔：bloodbrowser-gap-batch、bloodwright-engine、demolab-p2-batches、brainmaxxing-profile-writeback、entry-docs-guard、release-cache-zizmor、cursor-plugins-gap-batch、ladybird-gap-batch 各合并与收尾）：`git merge-tree --write-tree --name-only feat/noodle-skill-trigger-eval main` → **exit 0，零冲突**。
- 首轮 `git merge --no-ff` 被 ort 拒绝：分支把状态文件 `Noodle参考的结果计划指南.md` 从「未跟踪」带成 tracked（519 行，含 Phase B 记录），而主 checkout 有同名未跟踪旧版（405 行 Phase A）→ 旧文件备份到临时目录并删除 → 重跑 `git merge --no-ff` 成功。
- `git merge --no-ff feat/noodle-skill-trigger-eval` → merge commit **`58a89bc`**（父 `262f0a4` + `35586bf`；9 文件 +1103/−1，含本文档；状态文件自此入库，内容与分支一致）。
- 合并后 `verify status` 直接 exit 0（115 holds + 6 waived，0 stale）。
- 守卫修正：状态文件入库后 `no-personal-paths` 扫到 6 处真实用户目录（此前未跟踪所以没被扫）→ 改 `C:\Users\<name>` 占位；修后守卫 16/16。
- 合并后门禁：`node evals/skill/run.mjs --selftest` → selftest ok；`test/skill-eval.test.mjs` 4/4；`validate` + `validate --prose` ok；`eslint . --ignore-pattern '.worktrees/**'` exit 0；`build-claude-plugin --check` ok；`harnesses-docs --check` ok；全量 `npm run test:fast` **1328 tests / 1273 pass / 0 fail / 55 skipped**（177 s）。
- 推送：`git push origin main` → `262f0a4..58a89bc`（合并；两笔文档提交同推）。
- 站点：改动文件不进站点源 → gh-pages 不重建（保持 `141244e`）。
- 清理：worktree `.worktrees/feat-noodle-skill-trigger-eval`（junction 先拆）已删；分支已删（was `35586bf`）。
- 未发版（main 仍 0.2.3）。


## 7. 冲突预判

- 预演时间点 `main` = `78080c8d`（`merge: 合入 feat/rules-sync` 之后）：`git merge-tree --write-tree --name-only feat/noodle-skill-trigger-eval main` → **exit 0，无冲突**（树 `28ddb70d205b8c621aeca9df54d599ad4f040d33`，当时 HEAD `c4b3f08`）。
- 最终态复演（HEAD = `66553c4`，含本指南 + 本文档；main = `78080c8d`）→ **exit 0，无冲突**（树 `39ebaae384c28f4e481f84b30ac1764e1e6ce49e`）。加了两个新文件后冲突面未变。
- main 仍在被并发会话推进（分支分出时 `5a4fc9f` → 预演时 `78080c8d`，期间并入 feat/rules-sync 等）。合并前以当时的 main 重新跑一次：`git merge-tree --write-tree --name-only feat/noodle-skill-trigger-eval main`。

## 8. 回滚

- 合并前：`git branch -D feat/noodle-skill-trigger-eval`（worktree 先 `git worktree remove .worktrees/feat-noodle-skill-trigger-eval`）。
- 合并后：`git revert -m 1 <merge-sha>`；或按 commit：`git revert c4b3f08 c96158e`（文档/状态文件再 revert 其 commit）。回滚后复跑 §6 门禁。

## 9. 上线注意

- 版本号不 bump（仍 0.2.3）。
- `site/` 与 `docs/` 主文档未动 → 静态站不重建；无线上行为变化。
- 未 push；Actions 状态同现状。
- 合并后如需再跑触发评测：`node evals/skill/run.mjs --triggers --runner claude --out <dir>`（34 场景约 $4-8，需额度批准）。

## 10. 已知限制

- 触发评测 `--max-turns 4` 只看第一决策：模型可能先 `ls` 探索几步（r1 的 3 个 miss 全是探索被截断）；判定只看 `Skill` tool_use——模型没调工具、文字里照技能做事，记 `miss`（宁可漏记）。
- 每场景 n=1；同 prompt 前后两轮可翻转（`audit-find-vulnerability` r1 hit → r2 第一次尝试 miss → r2 重跑 hit）→ 数字是回归信号，不当统计结论。
- 真跑烧额度：r1 $3.85、r2 $7.49（34 场景），不进 `npm test`。
- **`evals/agentic` 的 claude runner 固定 `--output-format json`，在本机 CLI 2.1.358 上会挂（90-120s 无输出）** → evals/agentic 的 claude 真跑臂在 2.1.358 不可用；触发评测绕开用 `stream-json --verbose`。这是既有问题，本分支没修（不在批准范围）；建议以后单开小批次修（改 claude.mjs 的 args 或加 flag）。
- 引文审计是简单正则（吃 `description: "..."` 单行格式）；若技能 description 以后改多行 folded，审计会漏抓且不报错（selftest 的 quote audit 数字会掉，提示）。
- r2 第一次尝试在 `audit-pen-test` cell 的清理上撞 Windows **EPERM**（`fs.rmSync` 5×50ms 重试不够，异常从 finally 冒出把整轮带崩，无 report）——已修：`removeDir` 40×250ms + `runTriggerCells` finally try/catch；原 `runCells` 也共用新 `removeDir`。
- 场景集 34 条是起步样本（唯一 1 个外部依赖：模型本身）；覆盖了 14 技能每技能至少 1 条 should-trigger，但每技能 1-3 条不能代表所有说法。
