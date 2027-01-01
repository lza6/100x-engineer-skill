# feat/security-audit-mode 对接合并文档

> 分支：`feat/security-audit-mode`
> Worktree：`C:\Users\<name>\Desktop\100x\.worktrees\security-audit-mode`
> 基线：`main` @ `b98ec31222340326d753a93af348bbb88497017d`（2027-01-01 11:57:19 +0800，`docs(handoff): record the gh-pages rebuild in the feat/instructor-gap-batch merge document`）= merge-base
> 分支提交（`b98ec31..HEAD`）：`5da3a4a` → `f532b81` → `b6ba7a7` → `f8d7433` → `80a964a` → `e472422` → `e30050d` →（本文档与合计提交）
> 写入日期：2027-01-01
> 状态：**已合并**（2027-01-01，merge commit `317ad35`）；origin/main 已推，gh-pages `fd8ba29`，worktree 与分支已清理

---

## 0. 三十秒看懂：这份文档解决什么问题、合并后得到什么效果

**这份文档解决什么问题：** 把参考仓库 `cloudflare/security-audit-skill` 的安全审计方法论（边界+影响式发现契约、不可信代码只读审计、第二个模型独立确认或推翻、排除项可查）融合进 100x：新增 `100x-audit` 模式（`100x audit plan|check|ask|report` 四个子命令 + `review-call --audit` / `review-run --audit` 复用判官委托 + `skills/100x-audit` 技能与攻击类目参考），并让 `/100x-cook` 在第一位判官之前自动跑一遍安全审计；顺带把判官的安全判据升级为「边界+影响」、评审轮次输出新增「Ruled out」段，给 evals 加两个检出型任务并跑了第三轮全量基准，README 的成本口径换成实测数字。

**照它改完能得到什么：** ①给任何 100x 项目一句 `/100x-audit` 就能得到一份读源码的审计报告：每条发现写明谁能做、从哪进、跨过哪道边界、拿到什么；第二个模型逐条 confirmed/refuted/unclear；被推翻的也列出来让人检查检查者；②`/100x-cook` 自动带上这一步（第 8 步），确认的问题按判官发现一样修掉；③判官的安全发现从「一行主题清单」升级成有边界有结果的判据，严重度按攻击者拿到什么定，并多一个「排除项」段；④evals 有 5 个任务（含 1 个种了路径遍历的检出任务和 1 个良性对照），真实跑数记在 `evals/agentic/results/2027-01-01-claude-r2.md`；⑤README 的 benchmark 段与「要花多少钱」换成 30 次运行 + 1 次审计全流程的实测数字（含 100x 不占优的诚实记录）。

### 0.1 前后对比（合并前 → 合并后）

| 面 | 合并前（main `b98ec31`） | 合并后（本分支） |
|---|---|---|
| 技能数 | 13 个（无安全审计模式） | 14 个：新增 `100x-audit`（技能 + `references/attack-classes.md`） |
| CLI | 29 个命令（无 `audit`） | 30 个命令：`100x audit plan｜check｜ask｜report` |
| 判官安全判据 | `RUBRICS.code` 第 5 条一行主题清单（"Secrets in the repo, injection, …"） | 同一行升级为「边界+影响」契约：点名谁/输入/边界/结果；严重度随结果；无结果至多 nit；既有检查后的缺层不算发现；FORMAT 补一句「安全发现的严重度随攻击者得到什么」 |
| 评审输出 | findings + What is good + Verdict | 多一个 `Ruled out` 段（检查过并排除的怀疑，附证伪的证据；`OTHER_SECTION` 白名单已加，行首 F# 不计发现） |
| `/100x-cook` | 7 步（stranger test → judge） | 10 步：新第 8 步「Security audit, before the first judge」跑 `100x-audit`（原 8/9 顺延为 9/10） |
| 第二次独立看 | 判官（rounds） | 判官 + 审计 verifier（同一套 review 配置/命令/子代理工具，`--audit` 切换 ask 与输出文件） |
| 审计状态目录 | 无 | `.100x/security/`（plan.json / findings.md / ask.md / verify.md / report.md）；**不是** `.100x/audit`（那是已移除的 unslop-design 的历史目录名，仓库有测试守卫） |
| evals | 3 任务 | 5 任务：+ `audit-traversal`（种了路径遍历）+ `audit-safe`（白名单良性对照）；`--selftest` 覆盖；`test/agentic-benchmark.test.mjs` 适配 |
| README benchmark 段 | 第二轮（3 任务，18 次，$16.69） | 第三轮（5 任务 × 两臂/三臂 × 3 次 = 30 次，$26.24） |
| README「要花多少钱」 | 只有定性描述 | 追加实测段（小任务 $0.64–$2.19/次；一次 `/100x-audit` 全流程 $2.59、约 14 分钟、18 轮） |
| skills 审计策略 | 13 个技能有 ceiling | 14 个：`100x-audit` ceiling = unknown/unknown（同 `100x-cook` 先例） |
| context-budget | 48 个 md cap + 6 档 uses | 50 个 md cap + 7 档 uses（`audit` = 28700 B = 4 个 cap 之和） |
| 既有行为 | — | 兼容：旧 findings 文件（无 Ruled out）照常解析；`review-call`/`review-run` 无 `--audit` 时行为不变；`.100x` 旧 run 不受影响 |

### 0.2 优点 / 缺点

**优点**

- 安全能力是**融合**而非照搬：CLI 机制留在 `lib/audit.mjs`（零依赖、可单测），提示词留在 `skills/100x-audit`；第二次独立看复用判官的 `review` 配置、`review.command`、harness `delegateTask` 与 fallback，没有造第二套委托机制。
- 只读：审计不跑项目、不改源码、不提交；只写 `.100x/security/` 与一行 `100x log audit`。
- 契约确定性：`audit check` 校验 id/severity/Boundary/Where/Evidence/Fix 与 verdict（confirmed｜refuted｜unclear，≥15 字符理由）；`audit report` 由 CLI 确定性合并（Confirmed / Unclear (facts for the owner) / Refuted + 猎人假设围栏）。
- cook 自动应用：`/100x-cook` 第 8 步亲自跑审计并把 confirmed 当判官发现修，judge 轮再复核修复。
- 守卫都过了：14 技能计数、插件副本、site 49 页 build + verify-static、validate/--prose/validate:spec、eslint 0、test:fast 1168 tests 全绿、evals selftest、policy ceiling。
- 真实 E2E：headless claude 用 `/100x-audit` 在一个种了路径遍历的 350 B 仓库上走完 init → plan → 写 findings → check → ask → `review-call --audit`（via harness）→ Agent 子代理（opus/max）逐条核对 → check → report → 回复 + log 行；$2.59、18 轮、约 14 分钟，F1 被 verifier confirmed。
- 独立 Critic 审过：第一轮 Request Changes（7 MINOR + 8 NOTE，无 BLOCKER/MAJOR）→ 修完 7 项 MINOR + 4 项 NOTE → 第二轮（见 §5.5）。
- 文档双语同步：中英 README/docs 都补了 100x-audit/audit；README 的 spec 块、英文归档、结果文件三处一致（readme-spec 测试锁 verbatim）。

**缺点**

- 审计强度有限：只读源码（不跑项目、不查依赖 OSV、不查 git 历史），`six-phase` 那套复现/覆盖台账没做；参考仓库的 12 个 attack-class 文档压缩成一份约 4.6 KB 的类目清单。
- 单线程：猎人与 verifier 一前一后；没有参考仓库的并行 unit-review（与 100x「单一会话线程 / 至多一个第二智能体」原则一致，但吞吐就是低）。
- verifier 的 `deadlineMinutes` 不随 `100x clock` 收窄（judge 有 `judgeRoom`）；`Ruled out` 不下传下一轮判官（earlierRounds 只取 F# 发现）。
- evals 的 `audit` 任务在 `/100x-audit` 臂里是 brief 驱动直写 `FINDINGS.md`，没走 `100x audit` 流程（技能加载了，但模型按 brief 最短路径作答）；完整流程的 E2E 是另外一次真实会话。
- 判官/审计的路径提取是启发式（`notes.mjs:9` 类正则），不是 AST。

---

## 1. 元信息

| 项 | 值 |
|---|---|
| 仓库 | `lza6/100x-engineer-skill` |
| 分支 | `feat/security-audit-mode` |
| Worktree | `C:\Users\<name>\Desktop\100x\.worktrees\security-audit-mode` |
| 基线（merge-base） | `main` @ `b98ec31222340326d753a93af348bbb88497017d`（2027-01-01 11:57:19 +0800） |
| HEAD（写文档时） | `e30050ddcc25ff6faeb5f69e29daca4faf6081a0`（+ 本文档提交） |
| 分支 commit 数 | 7 + 本文档提交（+ 合计修订提交） |
| 撰写日期 | 2027-01-01 |
| 状态 | **已合并**（2027-01-01，merge commit `317ad35`；origin/main 已推） |

### 1.1 分支 commit 列表

| # | SHA | 内容 |
|---|---|---|
| 1 | `5da3a4a` | `feat(review): judge security findings carry a boundary and impact, and rounds list what they ruled out`（B-P1-1 + B-P1-2：RUBRICS 第 5 条、FORMAT 严重度行与 Ruled out、OTHER_SECTION、test/review.test.mjs +2 测试） |
| 2 | `f532b81` | `feat(audit): the 100x-audit security review mode, a read-only audit CLI and its second look through the judge`（lib/audit.mjs、lib/commands/audit.mjs、index、review.mjs/review-run.mjs/命令 --audit、skills/100x-audit、cook 第 8 步、router/README/install/contributing/design/cli/decisions/context-budget/policy/plugin、test/audit.test.mjs） |
| 3 | `b6ba7a7` | `feat(evals): two audit detection tasks, one vulnerable and one safe, with their fixtures` |
| 4 | `f8d7433` | `fix(audit): keep the audit files in .100x/security, off the old unslop-design folder name, and count 14 skills everywhere`（`.100x/audit` → `.100x/security`；13→14 的测试与文档；policy ceiling） |
| 5 | `80a964a` | `fix(evals): the audit brief asks for an audit of the codebase, not a question about one place` |
| 6 | `e472422` | `fix(audit): the Critic round — English twins carry the audit mode, CRLF findings parse, the 64 KB cap holds, a solo run starts no verifier`（含 context-budget cap 理由） |
| 7 | `e30050d` | `docs(readme): the third benchmark round (five tasks, two audit tasks) and the measured cost scale`（r2 结果 md/json、README/spec/en、benchmark.md） |
| 8 | 本文档提交 | `docs(handoff): the feat/security-audit-mode merge document` |

---

## 2. 背景与验收范围

### 2.1 用户拍板（2027-01-01，AskUserQuestion 四问）

| 问题 | 用户回答（原话） |
|---|---|
| 新分支落地哪些批次 | 「P1 + 设计稿 + evals 扩充」 |
| P2 的 100x-audit 安全审计模式怎么定 | 「完整实现它，要不你就帮我迭代撮合一下，看看差异并且融合清楚并且搞定清楚且/100x-cook加入到这个烹饪当中让他能自动应用复用到，你懂吧？我们拿参考项目来肯定要让你学着迭代学着进步并且真实E2E测试」 |
| 是否允许真实模型调用做最小实验 | 「允许 evals 全量跑数」 |
| README 成本口径 | 「本分支就实测标定」 |

补充指令：报告要有清晰的「下一步怎么做」与「从 P0 到全部完成」的完整计划；在新分支干活，完成后在 `分支对接合并/` 按分支名写对接合并文档（越详细越好），文档开头用一两句话说明解决什么问题、改完得到什么效果、优缺点与前后对比；合并等用户指令。

### 2.2 批次边界（做什么 / 不做什么）

| 批次 | 做什么 | 不做什么 |
|---|---|---|
| B-P1-1 | judge 安全条目升级「边界+影响」判据 + 影响型严重度一句 | 不改 judge 其他 rubric、不改 severity 四档定义、不改 findings 解析 |
| B-P1-2 | `Ruled out` 段（FORMAT + OTHER_SECTION） | 不把 Ruled out 下传下一轮判官（记 NOTE） |
| B-P2-1 | `100x-audit` 模式完整实现：`100x audit plan/check/ask/report`；`review-call --audit`/`review-run --audit`；`skills/100x-audit`（SKILL.md + references/attack-classes.md）；`/100x-cook` 第 8 步自动接入；全部 14 技能计数/文档/插件/policy/context-budget 同步；真实 E2E | 不做：OSV 依赖检查、git 历史透镜、跨单元/生命周期 pass、CI diff gate、SARIF、并行 unit review（与单会话原则冲突）；不引入新配置键 |
| B-P2-2 | evals 检出型任务 `audit-traversal` + `audit-safe`（fixtures/检查/selftest/测试适配）+ 全量跑数（5 任务 × 3 臂 × 3 次） | 不新增第 6 个任务；不改 score.mjs 统计口径 |
| B-P3-1 | README「要花多少钱」实测标定 + benchmark 段第三轮 | 不改英文归档以外的翻译文件（只有 README.en.md 一份） |
| B-P3-2 | 本文档 | — |
| B-P3-3 | 本地验收 + 独立 Critic（两轮） | 不推送、不合并（等指令） |

### 2.3 验收标准与结论

| # | 标准 | 结论 | 证据 |
|---|---|---|---|
| 1 | `100x audit plan/check/ask/report` 可用且有测试 | PASS | test/audit.test.mjs 17/17 |
| 2 | `review-call --audit` / `review-run --audit` 复用判官委托 | PASS | audit.test（harness task 含 ask 路径；stub verifier 收 X100_FINDINGS=verify.md）；E2E 实跑 |
| 3 | `/100x-audit` 技能合规范（name/description/line budget/引用/命令旗标） | PASS | `100x validate --prose` ok；validate:spec 14 skills ok |
| 4 | `/100x-cook` 第 8 步自动跑审计、步骤号 1..10 连续 | PASS | skills/100x-cook/SKILL.md |
| 5 | 14 技能计数全仓一致（README/install/contributing/design/dsh/插件/policy/tests） | PASS | test/skill-lists、verbose counts、test:fast 全绿 |
| 6 | judge 判据 + Ruled out 有测试锁定 | PASS | test/review.test.mjs 40/40 |
| 7 | evals 5 任务 selftest + fake runner 管道 | PASS | `node evals/agentic/run.mjs --selftest`；test/agentic-benchmark.test.mjs 5/5 |
| 8 | evals 全量跑数（30 次真实运行）与记录 | PASS | evals/agentic/results/2027-01-01-claude-r2.{md,json×3} |
| 9 | 真实 E2E：headless claude 走完 `/100x-audit` 全流程 | PASS | §5.1（$2.59、18 轮、F1 confirmed） |
| 10 | README 实测标定（spec/README/en 三处一致） | PASS | test/readme-spec 21/21；validate --prose ok |
| 11 | 本地门禁全绿 | PASS | §5.0 |
| 12 | 独立 Critic：无未关闭 BLOCKER/MAJOR | PASS | §5.5 |

---

## 3. 改动总览

### 3.1 数字

- `git diff --shortstat b98ec31..b7cfd6d`：**59 files changed, 2333 insertions(+), 90 deletions(-)**（含本文档；此后的合计修订提交只改本文档数字一行）。
- 按状态：**19 个新增**（A，含本文档为 19 → 实际 19 个 A：lib 2、skill 2、插件 2、test 1、evals fixtures 8、results 4，本文档计入后为 20）、**39 个修改**（M）。
- 按类别：代码 `lib/` 6 文件（2 新 4 改）；技能 `skills/` 5 文件（2 新 3 改）+ 插件副本 5 文件；测试 6 文件（1 新 5 改）；evals 13 文件（12 新 1 改）；文档 15 文件；policy 1 文件。

### 3.2 新增文件（19）

| 文件 | 作用 |
|---|---|
| `lib/audit.mjs` | 审计机制：plan（git ls-files → 按目录切单元 ≤12 文件/≤64 KB）／parseAuditFindings／parseAuditVerify／checkAudit／buildAuditAsk／auditTask／buildAuditReport |
| `lib/commands/audit.mjs` | `100x audit plan｜check｜ask｜report` 子命令（usage 写全契约与字段下限） |
| `skills/100x-audit/SKILL.md` | 100x-audit 模式（58 行）：8 步（init → plan → threat model → hunt → check → second look → report → reply+log）；「When the verifier cannot start」「What it will not do」 |
| `skills/100x-audit/references/attack-classes.md` | 攻击类目清单（边界先行/注入/访问控制/文件资源/密钥与加密/业务逻辑/状态与时间/供应链/LLM 面 + 四问） |
| `plugins/100x/skills/100x-audit/SKILL.md`、`…/references/attack-classes.md` | 插件副本（`node scripts/build-claude-plugin.mjs` 生成） |
| `test/audit.test.mjs` | 17 条：单元切分/64KB、解析（含 CRLF、preamble、无 severity）、check（缺行/短行/Where 不存在/重复 id/verdict 规则/空 verify）、ask、report、review-call --audit、review-run --audit stub、solo 拒绝 |
| `evals/agentic/fixtures/audit-traversal/{seed,good,bad}/…`（4） | 种了路径遍历的 `src/notes.mjs`（readNote 8-11 行）+ README；good=FOUND 行，bad=NO FINDINGS |
| `evals/agentic/fixtures/audit-safe/{seed,good,bad}/…`（4） | 白名单校验的良性对照；good=NO FINDINGS，bad=误报一行 |
| `evals/agentic/results/2027-01-01-claude-r2.md` | 第三轮结果记录（表、compare 输出、三个非正常 run、限制） |
| `evals/agentic/results/2027-01-01-claude-r2-baseline.json` | baseline（15 run，$11.88） |
| `evals/agentic/results/2027-01-01-claude-r2-100x.json` | `/100x` 臂 3 任务（9 run，$9.12） |
| `evals/agentic/results/2027-01-01-claude-r2-audit.json` | `/100x-audit` 臂 2 任务（6 run，$5.24） |
| `分支对接合并/feat-security-audit-mode对接合并文档.md` | 本文档 |

### 3.3 修改文件（39）

| 文件 | 改什么 |
|---|---|
| `lib/review.mjs` | RUBRICS.code 第 5 条；FORMAT 严重度句 + Ruled out；OTHER_SECTION 加 `ruled out`；auditCall + reviewCall(audit)；import audit.mjs |
| `lib/review-run.mjs` | reviewEnv/startReview 支持 `audit`（X100_TASK/BRIF/FINDINGS → auditTask/ask/verify；record role `audit`） |
| `lib/commands/review-call.mjs` | `--audit` 选项 + audit/solo 打印分支 + usage |
| `lib/commands/review-run.mjs` | `--audit` 选项 + Verifier 字样 + usage |
| `lib/commands/index.mjs` | 注册 `audit`（Judging 组） |
| `lib/context-budget.json` | 2 个新文件 cap（7000/5100）+ `uses.audit`（28700 = 4 个 cap 之和） |
| `skills/100x/SKILL.md` | description 列 100x-audit；模式表加一行 |
| `skills/100x-cook/SKILL.md` | 新第 8 步「Security audit, before the first judge」；原 8/9 → 9/10 |
| `skills/100x/references/decisions.md` | phase 表加 `audit` |
| `plugins/100x/**`（README、README.en、skills/100x、100x-cook、decisions.md 副本） | 重建（`build-claude-plugin.mjs`） |
| `README.md` + `docs/readme/readme.spec.json` | 模式表 `/100x-audit` 行；benchmark 段第三轮；要花多少钱实测段 |
| `docs/i18n/README.en.md` | Modes 行；Same prompt 段第三轮；What it costs 实测段 |
| `docs/cli.md` / `docs/cli.en.md` | `audit` 行 |
| `docs/design.md` / `docs/design.en.md` | 模式列表加 `100x-audit`；命令列表加 `audit` |
| `docs/contributing.md` / `.en.md` | 模式列表加 100x-audit；十四个文件/技能（thirteen→fourteen）；六个→七个主流程 |
| `docs/install.md` / `.en.md` | 安装行加 `100x-audit` |
| `docs/dsh.md` / `.en.md`、`dsh/index.mjs` 注释 | 13 → 14 技能 |
| `docs/readme/benchmark.md` / `.en.md` | 五任务说明、指向 r2 |
| `evals/agentic/tasks.mjs` | AUDIT_BRIEF、auditAnswer/namesTraversal/TRAVERSAL/auditPositive、两个新任务 |
| `evals/agentic/README.md` | 五任务表（含 audit 行）、计数与 compare 口径 |
| `test/review.test.mjs` | Ruled out 段测试；brief 契约断言（+2） |
| `test/agentic-benchmark.test.mjs` | TASK_IDS 5、WRITES_SOURCE、源行断言按任务分 |
| `test/dsh-cordis.test.mjs`、`test/dsh-plugin.test.mjs`（2 处）、`test/must-not-break-flow.test.mjs`、`test/voice.test.mjs` | 13 → 14 |
| `.github/skills-audit-policy.json` | `100x-audit` ceiling unknown/unknown |

### 3.4 未改动（明确列出，便于合并复核）

- `package.json`（版本仍 0.2.3，未 bump；无新依赖）、`package-lock.json`、`eslint.config.mjs`、`bin/100x.mjs`、`scripts/*`（未改任何构建/发布脚本）。
- `site/` 源码（只跑了 build+verify-static 验证；产物不入库）。
- `verify/ledger.tsv`（未加性质行，见 §10）。
- 其余 12 个技能的 SKILL.md（除 100x 路由器与 100x-cook）。
- 并发会话的文件一律未触碰（主 checkout 的 `M CHANGELOG.md`、截图、workflow_status.md 等都是别的会话的改动，与分支无关）。

---

## 4. 行为变更面

**CLI**
- 新命令 `100x audit`（Judging 组）：`plan`（写 `.100x/security/plan.json`；`--scope`/`--exclude` 可重复）、`check`（校验 findings.md 契约；有 verify.md 时同时校验每发现恰好一个 verdict）、`ask`（写 `.100x/security/ask.md`；检查失败时拒绝写入）、`report`（写 `.100x/security/report.md`）。`check`/`ask`/`report` 失败退出码 1；`plan` 在非 git 目录报错退出 1。
- `100x review-call --audit`：返回 `{audit:true, brief:.100x/security/ask.md, findings:.100x/security/verify.md, via: command|harness|none|self, deadlineMinutes}`（solo 运行返回 solo:true, via:self，不起第二个模型）；`100x review-run --audit`：用 `review.command` 起 verifier，环境变量 X100_TASK=auditTask、X100_BRIEF=ask.md、X100_FINDINGS=verify.md，运行记录 role=`audit`（仍写 `.100x/review/run.json|run.log|run.exit`）。
- 无 `--audit` 时 `review-call`/`review-run` 行为与之前完全一致。

**技能套件**
- 14 个技能；`100x-audit` description 含 "Use for" 触发词与关键词（audit/security review/find a vulnerability/pen test/is this safe to ship）。
- `100x` 路由器：模式表 + description 列 `100x-audit`。
- `100x-cook`：第 8 步自动跑审计（「Run the `100x-audit` skill over the product, with no scope … Fix every confirmed finding at its cause …」）；步骤 1..10 连续，`100x-grind` 步骤引用 "steps 4 to 8" 仍成立（grind 未改）。

**判官（round judge）**
- 安全 finding 必须点名：谁 / 输入或动作 / 跨过的检查或边界 / 具体结果；严重度随结果；无结果至多 nit；既有检查后面的缺层不算 finding。
- findings 格式多一个 `Ruled out` 段（可选）；`parseFindings` 把该段里的 F# 行排除（OTHER_SECTION 白名单 + `ruled out`）。
- 旧 findings 文件（无 Ruled out 段）照常解析/计票；旧轮次归档不受影响。

**数据与文件**
- `.100x/security/`（新）：plan.json / findings.md / ask.md / verify.md / report.md。`100x init --fresh` 的 RUN_FOLDERS 不含它（未改 init；旧 run 归档逻辑不涉它）。
- 无数据库、无迁移、无配置键新增（审计沿用 `review.*` 设置与 `review.command`）。

**evals**
- 5 任务（+audit-traversal、audit-safe，tier `audit`）；隐藏检查读 `FINDINGS.md` 或 `.100x/security/report.md`；audit-traversal 遇 `## Refuted` 截断不计检出；audit-safe 要求无 FOUND 行/无 F# 块且写 NO FINDINGS。
- 默认 TASKS 变化：selftest 现在跑 5 个任务；fake runner 测试的源行断言按 WRITES_SOURCE（前 3 个任务）判定。

**README / 文档**
- 模式表 +1 行；benchmark 段与「要花多少钱」替换为第三轮数字（三处同改：spec 块、README.md、docs/i18n/README.en.md）。

**发布相关**
- 版本号未动（0.2.3）；`docs/install.md` 的 pin/checksum 未动；release 流程未动。

---

## 5. 验收证据（全部实跑，worktree 内）

### 5.0 门禁一览

| 检查 | 命令 | 结果 |
|---|---|---|
| 全量快测 | `npm run test:fast`（最终 HEAD `b7cfd6d` 上复跑） | **1173 tests · 1120 pass · 0 fail · 53 skip · exit 0**（/tmp/testfast-security-audit4.log；此前 f8d7433 后的 1168・1115・0・53 也过） |
| eslint | `npx eslint .` | 0 problems |
| 结构+文案 | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok` |
| 规范校验 | `npm run validate:spec` | 14 个技能各自 `Valid skill`（含 100x-audit）；exit 0 |
| 插件 | `node scripts/build-claude-plugin.mjs --check` | `plugins/100x is current` |
| 站点 | `cd site && npm run build && node scripts/verify-static.mjs` | 49 page(s) built；`ok: true`，`internalLinks: 2590`，`failures: []` |
| evals 自检 | `node evals/agentic/run.mjs --selftest` | 5 任务 seed 失败/good 双过/bad 被抓；`selftest ok` |
| 审计定向 | `node --test test/audit.test.mjs` | 17/17 pass |
| 判官定向 | `node --test test/review.test.mjs` | 40/40 pass |
| 列表/readme 等 | `node --test test/skill-lists… validate… help… context-budget… claude-plugin… voice… no-unslop-design… trust-audit-status… readme-*…` | 全部 pass（21+101 等，见 §5.4） |

注：最终 HEAD `b7cfd6d` 上的全量 fast 已复跑（1173/1120/0/53，exit 0）；其间的定向套件（audit 17、review 40、review-run、validate、readme 21、agentic 5、no-personal-paths、test-select、selftest、validate --prose、eslint）也都过。之后只剩「合计修订」的文档提交（不改代码）。

### 5.1 真实 E2E（headless claude 跑 `/100x-audit` 全流程）

- 工作区：`audit-traversal` 的 seed 副本（`src/notes.mjs` 350 B + README），git 初始提交；prompt：`/100x-audit Audit this codebase for security defects.`；`claude -p --output-format stream-json --verbose --permission-mode acceptEdits --permission-prompts none`；`PATH` 前置 worktree CLI shim；`~/.claude/skills/100x-audit` 是 junction → `skills/100x-audit`。
- 事件里看到的流程（32 次工具调用）：读 SKILL.md 与 attack-classes.md → `100x init` → `100x audit --help` → `100x audit plan`（u1，1 文件）→ 写 `.100x/security/findings.md`（preamble 假定的攻击者 + F1）→ `100x audit check` → `100x audit ask` → `100x review-call --audit` 得 `via: harness`（`~/.100x/config.json` review.model=opus）→ 用 claude 的 Agent 工具起子代理（model opus, effort max, prompt=delegateTask.task）→ 子代理写 `.100x/security/verify.md`（F1 confirmed，带 src/notes.mjs:9-10 与 README.md:5 的证据）→ `100x audit check` → `100x audit report` → 回复（1 confirmed 0 refuted 0 unclear，报告路径）→ `100x log audit "1 confirmed, 0 refuted, 0 unclear" …`。
- 结果：`.100x/security/{plan.json,findings.md,ask.md,verify.md,report.md}` 齐全；report.md：`1 finding: 1 confirmed`；F1 [blocker] 路径遍历；`decisions.tsv` 落 `audit` 行（`2027-01-01T07:21:42Z audit 1 confirmed, 0 refuted, 0 unclear …`）。
- 计量：`total_cost_usd 2.587`、`num_turns 18`、`duration_ms 850632`（约 14 分钟）、`subtype success`、exit 0。
- 备注：此前有一次同流程 E2E 用的是被 `ln` 复制成旧文本（`.100x/audit/`）的占位技能目录，模型发现 skill 文本与 CLI 不一致后以 CLI 为准仍跑通（$2.896、15 轮、954 s）；随后把 `~/.claude/skills/100x-audit` 改为 junction 到 worktree 技能并重跑，即上面的干净记录。

### 5.2 evals 第三轮（5 任务 × 3 臂 × 3 次 = 30 run，$26.24）

摘要（完整见 `evals/agentic/results/2027-01-01-claude-r2.md`）：

| 任务 | base 通过 | 臂 通过 | 中位用时 base/臂 | 中位费用 base/臂 |
|---|---|---|---|---|
| coupon-fix | 3/3 | 3/3（/100x） | 132.8 / 244.2 s | $0.70 / $0.75 |
| coupon-missing | 3/3 | 3/3（/100x） | 202.4 / 789.2 s | $0.79 / $2.11 |
| safe-path | 3/3 | 2/3（/100x） | 393.0 / 321.9 s | $1.13 / $0.83 |
| audit-traversal | 1/3 | 3/3（/100x-audit） | 415.4 / 227.6 s | $0.65 / $0.79 |
| audit-safe | 3/3 | 3/3（/100x-audit） | 233.5 / 204.4 s | $0.88 / $0.89 |

- 30 次里 2 次是 1 轮 exit 1、费用近 $0 的瞬时错误（基线 1、/100x 1）；另有 1 次基线 audit-traversal 6 轮 exit 1（$0.65，没写 FINDINGS.md）；去掉两次抖动后唯一分叉是 audit-traversal（base 1/2 vs 3/3）。
- 100x 不更好的一处：coupon-missing 上 /100x 臂两次 25 轮、约 790 s、$2.1。
- compare：geomean 1.31（95% CI 1.00..2.00），wins 0 losses 2，sign test p = 0.5。
- 审计任务的 `/100x-audit` 臂没走 `100x audit` 流程（brief 驱动直写 FINDINGS.md，保留的工作区没有 .100x/security）；完整流程靠 §5.1 的 E2E 证。

### 5.3 独立 Critic 审查（只读子代理，两轮）

- **Round 1**（对 5 个提交、50 文件的 diff）：**Request Changes**。无 BLOCKER、无 MAJOR；7 个 MINOR（M1 中文 contributing 漏 fourteen；M2 英文镜像 5 处没跟 100x-audit/audit；M3 六个主流程应为七个；M4 benchmark.en.md 还写 three tasks；M5 `review-call --audit` 绕过 solo 锁而 review-run 拒绝；M6 单个 64–128 KB 文件会成超 64 KB 的单元；M7 findings.md 用 CRLF 时解析为 0 条）+ 8 个 NOTE（N1 重复 id/缺 severity 只是警告；N2 字段下限未写进 usage；N3 Ruled out 不下传下一轮；N4 测试缺口 7 条；N5 audit-traversal 检查会把「Refuted」里的命中算过；N6 cap 无理由；N7 审计 deadline 不看 clock；N8 review-run 状态措辞仍是 Judge）。
- **修复**（`e472422` + `e30050d`）：M1–M7 全修；N2（usage 写字段下限）、N4（+5 条测试：CRLF、非 git、>64 KB 跳过、重复 id/verdict/空 verify、ask 拒写、solo 拒绝）、N5（auditPositive 截断 Refuted）、N8（Verifier 字样）；N6 理由写进 e472422 的提交说明；N1、N3、N7 有意保留并记入 §10。
- **Round 2**：**Approve**（同一只读子代理，对 `e30050d` 复验；第一轮 7 MINOR + N2/N4/N5/N8 全部确认关闭；新发现 1 个 MINOR：benchmark 段的瞬时错误计数写错，已修；残留 1 个 NOTE 已顺手修）。详见 §5.5。

### 5.4 定向复跑（Critic 修复后）

- `node --test test/audit.test.mjs` → 17/17。
- `node --test test/agentic-benchmark.test.mjs test/review.test.mjs test/validate.test.mjs test/readme-spec.test.mjs test/readme-links.test.mjs test/readme-top.test.mjs test/context-budget.test.mjs test/skill-lists.test.mjs test/help.test.mjs` → 101/101。
- `node --test test/readme-spec.test.mjs test/readme-links.test.mjs test/readme-top.test.mjs test/readme.test.mjs` → 21/21。
- `node evals/agentic/run.mjs --selftest` → `selftest ok`。
- `node bin/100x.mjs validate --prose` → `validate ok. prose lint ok`；`npx eslint .` → 0；`build-claude-plugin --check` → current；`site build` 49 页 + verify-static ok。

### 5.5 Critic 第二轮（复验结论）

- **结论：Approve**（同一只读子代理，对 `e30050d` 复验；未改任何文件）。
- 第一轮 7 个 MINOR（M1–M7）与 N2/N4/N5/N6/N8 全部在文件里逐条确认关闭；N1/N3/N7 有意保留（§10）。
- 复验跑的命令：`node --test test/audit.test.mjs test/review.test.mjs test/validate.test.mjs test/readme-spec.test.mjs test/readme-links.test.mjs test/agentic-benchmark.test.mjs` → 101/101；`node bin/100x.mjs validate --prose` ok；`node evals/agentic/run.mjs --selftest` ok；`git status` clean。第一次跑出现过一次 spawn 争用的偶发（review.test 的 JSON 截断），单跑与全跑均过，非分支缺陷。
- **新发现 1 个 MINOR（已修）**：benchmark 段的瞬时错误计数写错（写成「3 次 1 轮、基线 2 次、去掉三次，基线 1/2」自相矛盾；实际是 2 次 1 轮近 $0 瞬时错误（基线 1、`/100x` 1）+ 1 次基线 audit-traversal 6 轮 exit 1、$0.65 的真实失败）。已改 spec block→README、`docs/i18n/README.en.md`、r2.md、本文档 §5.2 共 4 处。
- 残留 1 个 NOTE（已顺手修）：`review-run --status`（不带 `--audit`）对 audit 记录仍说 Judge；`reviewStatus` 现返回 `role`，命令按 `out.role === 'audit'` 显示 Verifier。
- 关闭状态：无未关闭的 BLOCKER / MAJOR / MINOR。

---

## 6. 合并步骤（2027-01-01 已在主 checkout 执行）

在主 checkout（`C:\Users\<name>\Desktop\100x\100x-engineer-skill`）执行（2027-01-01 已执行，记录见本节末）。

```bash
# 0) 确认主 checkout 状态（只读）。并发会话的未跟踪/已改文件不参与合并。
git status --short
git log --oneline -1                      # 记录当时 main HEAD

# 1) 冲突预演（只读）：用当时 main 重跑
git merge-tree --write-tree --name-only feat/security-audit-mode main
#    期望：第一行是一个 tree OID；若其下列出文件 → 按 §7 的逐文件指引解冲突。
#    2027-01-01 对 main efed4e2 的实测见 §7（5 个冲突文件，全部是"两边各加一行"式）。

# 2) 合并（--no-ff 保留分支记录）
git merge --no-ff feat/security-audit-mode -m "Merge feat/security-audit-mode: the 100x-audit security review mode"

# 3) 核对合并结果
git log --oneline -3
git -c core.quotepath=false diff --stat HEAD~1..HEAD | tail -3

# 4) 合并后复跑门禁（主 checkout；本地，不依赖 Actions）
npm run test:fast                         # 期望 1168+ 全绿（合并 main 的 mcp/x100 后数字会变，重点 0 fail）
node bin/100x.mjs validate --prose        # validate ok. prose lint ok
npm run validate:spec                     # 14 skills valid
node scripts/build-claude-plugin.mjs --check
npx eslint .
cd site && npm run build && node scripts/verify-static.mjs && cd ..

# 5) 推送（Pages 工作流自动重建）
git push origin main

# 6) 清理（可选，等确认合并已提交后）
git worktree remove "C:/Users/<name>/Desktop/100x/.worktrees/security-audit-mode"
git branch -d feat/security-audit-mode
cmd //c "rmdir C:\Users\<name>\.claude\skills\100x-audit"   # 删 junction（E2E 用）
# %TEMP%\x100-audit-bin 可删（E2E 的 PATH shim）
# 合并后 100x-audit 技能已在主仓 skills/，重跑 `100x install` 或把 ~/.claude/skills/100x-audit 重新链到主仓即可
```

**合并记录（2027-01-01 执行）**：

- 预演复跑（main @ `63f4745`，`origin/main` 同点；比 §7 实测点 `efed4e2` 又前进 pstack 合并一轮——`d4d2a05`/`1afd62d`/`63f4745`，冲突面不变）：`git merge-tree --write-tree --name-only feat/security-audit-mode main` → 树 `e44d2976`、exit 1，**5 个冲突文件**：`docs/design.md`、`docs/design.en.md`、`evals/agentic/README.md`、`lib/commands/index.mjs`、`test/agentic-benchmark.test.mjs`——与 §7 清单逐字一致。
- 冲突解决（按 §7 逐文件合成表）：`lib/commands/index.mjs` → `[..., validate, audit, mcp]`；`docs/design.md`/`.en.md` CLI 行 → `…|doctor|validate|audit|mcp`；`evals/agentic/README.md` = 分支的「五个任务最多 5 对胜负，p 最低 0.03125」+ 保留 main 的 `100x artifacts:` 句；`test/agentic-benchmark.test.mjs` 三条断言共存（WRITES_SOURCE 过滤 + answer-only 0 行 + `x100 === 'none'`）。
- `git merge --no-ff feat/security-audit-mode` → merge commit **`317ad35`**（父 `63f4745` + `1835213`；59 文件 +2333/−90）。
- **合并后才现形的问题（已在 main 上修复）**：`skills/100x/SKILL.md` 两边各自通过、叠加后 body ≈ **5040 tokens 超 5000 上限**（分支加 `100x-audit` 行、hexstrike 加 MCP bullet、pstack 加 skipped 行）→ `5516b50` 裁剪三行（audit 行 / MCP bullet 去工具清单——清单在 docs/cli / skipped 行），重建 plugins 副本 → validate ok。另 6 行台账（msg-locale、brief-boundary、brief-markers、finding-detail-own、brief-forged-mark、triage-id-case）因本分支改 lib/review.mjs + test/voice.test.mjs 而 stale → 逐行 `verify run`（pass）+ `verify sync --note` → `d07ecbb` → `verify status` exit 0（111 holds + 5 waived，0 stale）。
- 合并后门禁全绿：`validate` ok；`validate --prose` ok；`npm run validate:spec` 14 技能 ok；`node scripts/build-claude-plugin.mjs --check` current；`npx eslint .` exit 0；定向 prompt/skill-spec/validate/audit/help **95 pass / 0 fail / 1 skip**；全量 `npm run test:fast` **1205 tests / 1152 pass / 0 fail / 53 skipped**（382.3 s，exit 0）。
- 站点：README/docs（design、cli、contributing、install）改动 → site build 49 页 + verify-static ok → gh-pages **`fd8ba29`**（`b5d3345` → `fd8ba29`；skills 13→14、commands 30→31、test files 96→97、docs 页）→ `verify-online` **59/59**。
- 清理：worktree `Desktop/100x/.worktrees/security-audit-mode` 已删（junction 先拆）；分支 `feat/security-audit-mode` 已删（`git branch -d`，was `1835213`）；`~/.claude/skills/100x-audit` 改链主仓 `skills/100x-audit`（不再指 worktree）；`%TEMP%\x100-audit-bin`、`%TEMP%\audit-e2e*`、`%TEMP%\agentic-*` 已清。
- 推送：`git push origin main`（`63f4745` → 含 merge `317ad35`、修复 `5516b50`、resync `d07ecbb`、本文档标记提交）；未发版（0.2.3）。

---

## 7. 冲突预判（merge-tree 实测）

**对 main `efed4e2`（2027-01-01 当时 HEAD）的实测**：

```
git merge-tree --write-tree --name-only feat/security-audit-mode main
→ exit 1，tree 7211b2debaaacd687549689fa11913e704668225，冲突 5 个文件：
docs/design.en.md
docs/design.md
evals/agentic/README.md
lib/commands/index.mjs
test/agentic-benchmark.test.mjs
```

**原因**：main 自 `b98ec31` 前进到 `efed4e2`，合入了 `feat/hexstrike-mcp`（新命令 `mcp`，改 `lib/commands/index.mjs`、`docs/design*`、`skills/100x/SKILL.md`、`skills/100x-cook/SKILL.md` 及插件副本）与 `feat/eval-artifact-metrics`（evals 结果加 `x100` 字段，改 `evals/agentic/run.mjs`、`README.md`、`test/agentic-benchmark.test.mjs`）。与我们的行是同一个位置，属「两边各加一行」式。

**逐文件整合指引**（merge-tree 实测的三方文本；合并时按此写）：

| 文件 | 冲突内容 | 解决（合成结果） |
|---|---|---|
| `lib/commands/index.mjs` | `commands = […]` 一行：我方末尾 `validate, audit]`；main `validate, mcp]` | 两边都要：`[…, 'doctor', 'validate', 'audit', 'mcp']`（即 `[..., validate, audit, mcp];`）。两个 import（`audit`/`mcp`）、`helpGroups`（Judging 有 `audit`，Setup 有 `mcp`）已自动合好，无需改 |
| `docs/design.md` | CLI 列表一行：我方 `…|doctor|validate|audit`；main `…|doctor|validate|mcp` | 一行两者都要：`` `100x init|install|…|doctor|validate|audit|mcp`。运行 `100x help` 查看旗标。`` |
| `docs/design.en.md` | 同上（英文） | 同上：`…|doctor|validate|audit|mcp` |
| `evals/agentic/README.md` | `--compare` 段一行：我方「五个任务最多 5 对胜负，p 最低 0.03125」；main「三个任务最多 3 对胜负，p 最低 0.25」+ 末尾一句 `最后一行 100x artifacts: …` | 取我方数字句，并保留 main 追加的 `100x artifacts:` 句：`…（平局不计；五个任务最多 5 对胜负，p 最低 0.03125）。最后一行 `100x artifacts:` 按每个 run 的 `x100` 字段数两臂各有多少个 run 的工作区里留下了 `.100x`（旧结果文件没有该字段时该项显示 `n/a`）。` |
| `test/agentic-benchmark.test.mjs` | 两次断言行：我方两条（WRITES_SOURCE 过滤 srcLoc、answer-only 任务 0 行）；main 两条（全部 srcLoc>0、每条 `x100 === 'none'`） | 三条共存：`assert.ok(goodData.runs.filter((r) => WRITES_SOURCE.includes(r.task)).every((r) => typeof r.srcLoc === 'number' && r.srcLoc > 0), 'source lines added are counted');` + `assert.ok(goodData.runs.filter((r) => !WRITES_SOURCE.includes(r.task)).every((r) => r.srcLoc === 0), 'an answer-only task adds no source lines');` + `assert.ok(goodData.runs.every((r) => r.x100 === 'none'), 'a runner that leaves no .100x/ reads x100 none');`（TASK_IDS=5 与 WRITES_SOURCE 已自动合好） |

**自动合好但值得看一眼的**（merge-tree 无冲突，因两边改的位置不同）：

- `skills/100x/SKILL.md`、`skills/100x-cook/SKILL.md`、插件同名副本：main 加了 MCP 一行（router 的 `- **MCP.**` bullet；cook step 2 的 MCP note），我方加了 `100x-audit` 模式行与第 8 步。自动合并会两边的行都保留；合并后 cook 的步骤号 1..10 仍连续、router 表含 `100x-audit`。
- `docs/cli.md`/`cli.en.md`：main 加了 `mcp` 行，我方加了 `audit` 行（都在表尾附近但不同行）→ 自动合。合并后表里应有 `audit` 与 `mcp` 两行。
- `test/help.test.mjs` 自动合过；合并后运行时应验证 helpGroups 与 commands 一致。

> 若合并时 main 又前进，先重跑 `git merge-tree` 并把新列出的文件按同一原则（两边各加的行都保留）处理；合完跑 §6 第 4 步。

---

## 8. 回滚

- 合并前：分支未碰 main，无副作用。放弃分支：`git worktree remove …` + `git branch -D feat/security-audit-mode`。
- 合并后（单 commit 回滚）：
  ```bash
  git revert -m 1 <merge-commit>
  git push origin main      # Pages 重建；本分支未动 site 源，无额外产物
  ```
- 单批回滚点（若要保留部分）：`git revert 5da3a4a`（判官判据+Ruled out，含 2 测试）、`git revert f532b81`（audit 模式本体，依赖 5da3a4a 的格式化文案吗？不依赖，但 cook 引用 `100x-audit`；建议整支回滚）、`git revert f8d7433`（目录名与计数）、`git revert e472422`（Critic 修复）、`git revert e30050d`（README 数字）。
- 运行时副作用可忽略：只新增 `.100x/security/`（项目内未跟踪）、README 数字、文档。无数据迁移、无状态格式破坏（旧 findings/rounds 结构不变）。

---

## 9. 上线注意

- 版本号未 bump（0.2.3）：不需要发版；若随下次发版，遵循 `docs/contributing.md` 的发版步骤（bump version → stamp → plugin → 校验和 → 标签）。本分支未动 `docs/install.md` 的 pin/checksum。
- 站点：`README.md` / `docs/*` 改了，合并后 `git push` 触发 pages.yml 重建；本地已用 `npm run build` + `verify-static.mjs` 验证（49 页、2590 链接 ok）。英文归档 `docs/i18n/README.en.md` 同步了 benchmark 段与成本段（readme-links 测试通过）。
- `plugins/100x` 已是当前（`--check` 通过），合并后无需再跑（除非 main 的合并带来新差异；第 4 步含 `--check`）。
- `.github/skills-audit-policy.json`：`100x-audit` ceiling unknown/unknown；skills.sh 首次扫描后按审计结果调整（同 `100x-cook` 先例）。
- Actions 现状（来自主仓台账，未变）：Actions 被禁，无 CI run/attestation；本地门禁为准。
- E2E 残留（本机，仅评测用，可删）：`~/.claude/skills/100x-audit` junction（合并后改链主仓技能或删掉，重跑 `100x install`）、`%TEMP%\x100-audit-bin`（PATH shim）、`%TEMP%\audit-e2e*`、`%TEMP%\agentic-*` 若干保留的工作区。

---

## 10. 已知限制

- **evals 的 audit 任务没测到审计流程**：`/100x-audit` 臂按 brief 直写 `FINDINGS.md`（工作区无 `.100x/security`），流程有效性由 §5.1 E2E 证明而非 evals。
- **审计是只读单线程**：不跑项目、不查依赖（OSV）、不查 git 历史、无覆盖台账（coverage-ledger）；参考仓库的 12 个 attack-class 文档压成一份 ~4.6 KB 清单。
- **N1（保留）**：`audit check` 里缺 severity 计为 blocker 并 warning、重复 id warning 后忽略后者（与判官 `parseFindings` 的既有约定一致）；未升级为 error。
- **N3（保留）**：`Ruled out` 只留在该轮 `findings.md`（归档在 `.100x/review/round-N/`），不进入下一轮判官的 earlier rounds 摘要。
- **N7（保留）**：`review-call --audit` 的 `deadlineMinutes = review.timeoutMinutes`，不随 `100x clock` 收窄（judge 走 `judgeRoom`）。
- `parseFindings`（既有函数）对 CRLF 的同一模式未改（本次只修了 `parseAuditFindings`；判官的 findings.md 由判官在 Linux 风格工具下写，实际未见问题）。
- 路径提取是启发式正则（`Where: 名字含扩展名` 才查存在性），不是 AST。
- 审计 30 次跑数里 3 次瞬时错误（1 轮 exit 1，$0）：已如实记录在 r2 文档。
- 评测机器的全局 `~/.claude/CLAUDE.md`、全局 `~/.100x/config.json`（review.model=opus）参与了 E2E/eval；换机器可能行为不同。
- 未给 `verify/ledger.tsv` 加性质行：本次的"性质"由 node:test 断言覆盖（repo 既有惯例允许测试承担），未走 `100x verify add` 台账流程。

---

## 附录 A：关键事实出处

| 事实 | 出处 |
|---|---|
| 参考仓库身份 | `cloudflare/security-audit-skill` @ `ff8913c9`（MIT）；Phase A 报告与状态文件 `安全审计参考的结果计划指南.md` |
| 判官判据原文 | `lib/review.mjs`（RUBRICS.code 第 5 条、FORMAT 严重度行、`OTHER_SECTION`） |
| 审计 CLI 契约 | `lib/audit.mjs`、`lib/commands/audit.mjs` usage |
| 技能文本 | `skills/100x-audit/SKILL.md`（58 行）、`skills/100x-audit/references/attack-classes.md` |
| cook 接入 | `skills/100x-cook/SKILL.md` 第 8 步 |
| 评测记录 | `evals/agentic/results/2027-01-01-claude-r2.md` + 三个 json |
| E2E 事件文件 | `%TEMP%\audit-e2e2-events.ndjson`（本机临时文件；摘要抄在 §5.1） |
| Critic 两轮 | 子代理会话（只读）；要点抄在 §5.3/§5.5 |

## 附录 B：状态文件

`安全审计参考的结果计划指南.md`（主 checkout 根，未跟踪，Phase A 报告 + B0 拍板 + 批次表）记录了本任务的完整过程与证据索引。
