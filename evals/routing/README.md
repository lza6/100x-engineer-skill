# 技能路由评测（evals/routing）

一句话：**一句自然语言进来，套件里（`skills/*/SKILL.md` 的全部技能）模型加载对的那个了吗？**

装了这个套件的机器上，`description` 是这些技能唯一的路由器。`100x validate` 只查触发词在不在、名字对不对；这套评测量**模型实际选了什么**——正例看该加载的技能出现在 `Skill` 调用里，负例看普通请求没有误触本套件。

## 三种用例（cases.mjs）

| kind | prompt | 期望加载 |
|---|---|---|
| `word` | 以触发词 `100x` 开头的一句 brief：其中 3 条是 `docs/using.md` 的 `/100x` 示例去掉斜杠（word-coupon、word-dark-mode、word-lighthouse），word-fix 是同形状的变体 | `100x`（路由器） |
| `phrase` | 带数字短语的 `100x` brief：`3 versions … for 8 hours, max 3 subagents`（using.md 的 overnight 示例去掉 `-overnight` 模式词）与 `5 rounds of judging`（路由器描述点名的短语形状） | `100x` |
| `negative` | 不含 `100x` 的普通请求（修测试、改间距、问函数、提交） | 本套件任何技能都不加载 |

带前导斜杠的 `/100x-cook …` 由 CLI 自己把技能展开进 prompt，不是模型的路由决定（2027-01-01 探针：模型 thinking 里写着 "The user typed /100x-cook"，随后直接执行该技能）。所以用例不带斜杠，模型臂不测斜杠。

## 自检（零模型零网络，CI 会跑）

```bash
node evals/routing/run.mjs --selftest
```

逐条断言：id 唯一、kind 合法；正例 expect 是 `skills/*/SKILL.md` 的 name，且描述带 `Use when|Use for` 与 `100x` 触发词（对齐 `100x validate` 的规则）；正例 prompt 以 `100x ` 开头，负例 prompt 不含 `100x`；verdict 与 stream 解析器在合成输入上对错分明；`fake-ok` 全过、`fake-miss` 全被抓。

## 跑模型臂（opt-in，花模型额度）

```bash
# 全部 10 条用例
node evals/routing/run.mjs --runner claude --out evals/routing/results/<date>-claude.json

# 只跑几条
node evals/routing/run.mjs --runner claude --cases word-fix,neg-explain --out minimal.json

# 换模型
node evals/routing/run.mjs --runner claude --model haiku --out cheap.json
```

每条用例在一个空的临时工作区里跑：

```text
claude -p --output-format stream-json --verbose --max-turns 3
```

`--max-turns` 默认 3：run 在 3 轮上限处被 CLI 截停（`error_max_turns`）。`Skill` 调用通常发生在第 1–2 轮，截停在其后——**加载之后模型可能还执行了一两轮后续动作，但不会跑完整个任务**。要真正「首个 `Skill` 调用即停」需要在流式输出里边读边杀进程，没有实现（见限制）。从事件流里读三样东西：`init` 事件的模型与技能清单（这个环境里有哪些技能）、每个 `Skill` tool_use 的 `input.skill`（模型的真实选择）、`result` 的 cost/turns。判定：正例 = 期望技能出现在 loaded；负例 = 本套件的技能（`skills/*/SKILL.md` 的名字，当前 14 个）一个都没出现（环境里其它技能不算失败）。先过一道有效性门：流为空、init 没列技能、没有 result 事件、result 不是 `success`/`error_max_turns` 或超时的 run 一律判失败——否则空流会让负例假通过。

`--runner fake-ok|fake-miss` 不调模型：把编造的 loaded 喂给 verdict（全过 / 全抓），离线演示整条管道。

## 记录了什么

- `ok` / `loaded` / `detail` / `seconds`
- `runner`：`model`、`costUsd`、`turns`、`subtype`、`exit`、`timedOut`、`events`

`--out` 写 `{ runner, model, at, passed, cases, runs }` 的 JSON；`--keep` 保留每条用例的临时工作区（`PROMPT.md`、`stream.jsonl`）。

## 限制

- 样本小（10 条），只给方向，不写「显著」——与 `evals/agentic` 同口径。
- 「止于加载」靠 `--max-turns` 截停实现，不是首个 `Skill` 调用即杀：加载后模型可能已执行一两轮后续动作（2027-01-01 的 run：turns 4，事件 82–180 条）。
- 路由取决于模型：结果文件记了 `model`，不同模型不混比。
- 负例只测本套件的技能不被误触发；环境里其它技能（如另外安装的）不在范围内。
- `claude -p` 继承本机全局技能与设置：`init` 事件的技能清单随结果记录，环境噪声可见。
- 模型臂默认用 CLI 的默认模型（2027-01-01 实测 claude-opus-5），`--model` 可换。
