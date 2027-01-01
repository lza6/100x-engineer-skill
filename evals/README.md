# Evals

两套评估，一个约定：**确定性检查（零模型、零网络）进 CI；吃模型的运行 opt-in，花费记进结果文件。**

| 套件 | 量什么 | 自检（ci.yml 跑） |
|---|---|---|
| [agentic](agentic/README.md) | 同一句 brief，用 / 不用 100x：成品对不对（隐藏检查）、多写了几行源码、工作区里留没留下 `.100x` | `node evals/agentic/run.mjs --selftest` |
| [routing](routing/README.md) | 一句自然语言进来，套件里（`skills/*/SKILL.md` 的全部技能）模型加载对的那个；不含 `100x` 的普通请求不触发本套件 | `node evals/routing/run.mjs --selftest` |
| [check-skill](check-skill/README.md) | 第三方技能包的预装审查 QA：5 个合成靶子与期望判定（PASS/REVIEW/BLOCK/INCOMPLETE），模型评审、人工核对 | `node evals/check-skill/run.mjs --selftest` |

模型臂的命令、成本与局限写在各套 README 里；跑出来的结果 JSON 放各套的 `results/`。
