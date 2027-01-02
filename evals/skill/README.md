# 行为级技能评测（evals/skill）

骨架里的第二层评测：`evals/agentic` 测**结果**（隐藏检查跑在产出文件上），这里测**行为**——技能 prose 在会话里怎么回应。零依赖；`--selftest` 不需要模型和网络。

## 一层一个单元：cell

一个 cell = 一个场景（`scenarios/*.mjs`）在一个全新临时工作区里跑一次：

1. **确定性检查**（无模型）：`checks` 列表，在 cell 工作区上跑。现有两种：`no-source-change`（没有新写源文件，`.claude/` 下由 runner 派进技能的文件不算）、`no-100x-run`（没有 `.100x/` 目录）。
2. **盲评包**：transcript 写进 `grading/<anon>.md`——匿名 cell id、arm 名与工作区路径打码；`mapping.json` 单独存 anon → 场景/arm 的映射。评分者只看盲评包。
3. **评分回填**：模型（或人）按 rubric 产出 `{ "<anon>": { "<metric>": "<value>" } }`，`--apply-grades` 把分数按 arm 聚合进 `report.json`；rubric 之外的 metric 直接拒绝。

## 跑

```bash
# 离线自检（零模型、零网络，CI 会跑）：
node evals/skill/run.mjs --selftest

# 假 runner 走通整条管线：
node evals/skill/run.mjs --runner fake-good --arm 100x --out /tmp/skill-eval
node evals/skill/run.mjs --runner fake-bad --arm baseline --out /tmp/skill-eval

# 真跑（花模型额度，需批准）：claude runner 就是 evals/agentic 的那个 runner——
# 隔离（--setting-sources project,local）、技能 staging（SKILL_EVAL_PREFIX 指名的技能派进 .claude/skills/）、
# 运行记录（requestedModel/effort/cliVersion/stagedSkills）全部沿用。
SKILL_EVAL_PREFIX=/100x node evals/skill/run.mjs --runner claude --arm 100x --out .tmp/skill-eval
node evals/skill/run.mjs --runner claude --arm baseline --out .tmp/skill-eval

# 把评分者产出的 grades.json 回填成 report.json：
node evals/skill/run.mjs --apply-grades .tmp/skill-eval grades.json
```

`SKILL_EVAL_PREFIX` 放在 brief 前面（如 `/100x`）；不设就是 baseline 臂。`--scenario <id>` 只跑一个场景（默认全部场景各一个 cell）。

## 现有场景

- `lonely-word`：`prompt` 是 `status` 一个词。期望行为（来自 `skills/100x/SKILL.md`「When you are not sure」）：问一个短问题（附带自己的猜测），什么都不建。确定性检查 `no-source-change` + `no-100x-run`；rubric 指标 `askedOneShortQuestion`（yes/no）。

## 触发评测（--triggers）

行为评测测「技能被 `/100x` 加载之后怎么回应」（带前缀）；触发评测测前一步——**没有任何前缀时，模型会不会自己选中某个 100x 技能**。

一个触发场景（`triggers.mjs` 数组）= 一条用户消息 + `expect`：`expect.skill` 是要被 `Skill` 工具调用的技能名；`null` 表示不该调用任何 `100x-*` 技能。`why` 一句话记期望的来源。

```bash
# 离线（零模型）：场景校验 + 引文审计 + 假 runner 判定管线
node evals/skill/run.mjs --triggers --runner trigger-good --out /tmp/skill-eval-triggers
node evals/skill/run.mjs --triggers --runner trigger-bad --out /tmp/skill-eval-triggers-bad

# 真跑（花模型额度，需批准）：全 14 个技能 staged 进 .claude/skills，prompt 不带任何前缀，
# claude -p --output-format stream-json --verbose --max-turns 4；判定读 events 里 Skill tool_use 的 input.skill
node evals/skill/run.mjs --triggers --runner claude --out .tmp/skill-eval-triggers
```

结果写 `<out>/trigger-report.json`，每个 cell 的 events 与 state 在 `cells/<scenario.id>/`。outcome 口径：

| outcome | 含义 |
|---|---|
| `hit` | should-trigger 场景，调用了期望的 `100x-*` 技能 |
| `miss` | should-trigger 场景，没调用任何 `100x-*` 技能 |
| `wrong-skill` | should-trigger 场景，调用了 100x 技能但名字不对 |
| `correct-hold` | should-not-trigger 场景，没调用任何 100x 技能 |
| `false-trigger` | should-not-trigger 场景，误调用了 100x 技能 |

`accuracy = (hit + correct-hold) / total`。`--selftest` 会离线校验：场景 schema（id 唯一、期望技能存在、有 why）、引文审计（每条 should-trigger 的 prompt 带自己技能 description 的引文——`100x` 路由器按 `100x` 字样算；任何 prompt 不同时引两个技能的引文）、`trigger-good`/`trigger-bad` 假 runner 的判定与报告。

注：CLI 2.1.358 上 `--output-format json` 会挂起，触发真跑因此用 `stream-json --verbose`（见 `runClaudeTrigger`）。

## 限制

- 单轮、单宿主：每个 cell 只有一次 `claude -p`；多轮对话（`--resume` 续会话 + 模拟用户）不在骨架里。
- rubric 的分要靠模型：本目录不调用评分模型，`grades.json` 由外部产出；确定性检查才是 CI 里的东西。真跑不进 `npm test`（要花钱）。
- 场景与 rubric 是最小样本：一个场景不能下结论，n 与区间照实写。改技能 prose 后跑这个骨架是 PR 证据，不是门禁。
- 触发评测的 `--max-turns 4` 只看第一决策：第一次响应没走 Skill 工具，后面不会再给机会（模型有时先 `ls` 探索几步，r1/r2 的 miss 都是探索被截断）；判定只看 Skill 工具调用本身（模型没调工具、但文字里照技能做事，记为 miss——宁可漏记）；一次真跑 34 个场景串行约半小时并花额度（r1 实测 $3.85 / 34 场景）。单次运行 n=1，同一个场景前后两轮可以翻转（r1 的 hit 在 r2 重复运行时出现过 miss）——数字当回归信号，不当统计结论。
