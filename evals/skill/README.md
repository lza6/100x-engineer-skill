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

## 限制

- 单轮、单宿主：每个 cell 只有一次 `claude -p`；多轮对话（`--resume` 续会话 + 模拟用户）不在骨架里。
- rubric 的分要靠模型：本目录不调用评分模型，`grades.json` 由外部产出；确定性检查才是 CI 里的东西。真跑不进 `npm test`（要花钱）。
- 场景与 rubric 是最小样本：一个场景不能下结论，n 与区间照实写。改技能 prose 后跑这个骨架是 PR 证据，不是门禁。
