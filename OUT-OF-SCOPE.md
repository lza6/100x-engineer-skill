# 已否决的想法

本文件记录已经否决过的想法和理由。提 issue、提 PR 或写新技能之前先读它；同类的提议不再重新讨论，除非带上新的证据。

## 技能级调用开关（`disable-model-invocation`）

不使用。100x 的模式要能互相调用：一个模式会调用另一个模式，所以每个技能都必须可被智能体调用。`node bin/100x.mjs validate` 会拒绝带 `disable-model-invocation: true` 的技能（见 `lib/validate.mjs`），`test/validate.test.mjs` 固定了这条规则。

## 外部 issue tracker 工作流（to-spec / to-tickets / triage / wayfinder 式）

不内置。100x 的运行模型是一次会话加项目里的 `.100x/STATE.md`，不依赖外部工单系统。任务书、计划、执行、回执的链条已经在 `100x` 主技能和它的阶段参考里；接入 issue tracker 属于使用方自己的编排层。

## bash 向导生成器（wizard 式）

不做。仓库的主路径要跨 Windows 和 POSIX，仓库规则不接受把 `.sh` 脚本当成主路径。需要真人完成的步骤由技能用文字逐步指引。

## changesets 工具链

不接。本仓库是 private 包，没有 npm 发布面；发版是手工打 tag 加 release。行为变化用手写 `CHANGELOG.md` 记录。

## 多语言 README 翻译目录（docs/translations 式）

不做。`README.md` 由 `docs/readme/readme.spec.json` 守卫逐块对齐；英文归档 `docs/i18n/README.en.md` 不由生成器生成，按 `CONTRIBUTING.md` 的「翻译 README」手工同步。每加一种语言，那份翻译就要跟着每次 README 改动同步，没有常驻译者就会落后于原文。带上能长期跟上原文的维护方案，再按新证据重开这一条。

## 靠组合就能得到的新模式

不新增。能由已有模式（`100x`、`100x-adhd`、`100x-cook` 等）组合出来的行为，不占一个新的模式名；写进参考或提示词里即可。模式表、README 和测试一起变化的成本由每个新模式永久承担。

## 尚未决定，不算否决

- ADR 内置机制：先在无关项目上做最小实验，有结论再谈。配套的域术语表已落地为仓库根的 `CONTEXT.md`（2027-01-01）；ADR 部分仍未决。
