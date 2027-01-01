# .agent/rules.md — 本仓库的 Agent 工作规则

> 最近更新：2027-01-02（合并 codex-security 批次：§2 加第 4 条「公共 CLI 面 = 公共 API」与第 5 条「不做投机性防御」；此前 §1 第 6 条「沉淀的最小形式」来自 compound-eval-isolation 轮，§4 第 4 条「提交信息用中文」来自品牌/文档轮）。新会话开始先读本文件与 `.agent/memory/`，再读实际代码。

## 1. 先记忆、后动手

1. 先读 `.agent/memory/index.md`（一屏索引），再按它打开 `audit-history.md`、`verified-scope.md`、`known-issues.md`、`tested-scope.md`、`decisions.md`，看「最近更新」判断是否过时。
2. 已过时的条目以实际文件/运行结果为准，并当场更新记忆；未过时的已验证项不重复跑。
3. 先读 `.agent/skills/` 中匹配的技能（新增功能/发布/回滚/审查/审计/高并发），按其中的验收标准走。
4. 所有任务以 `project_specs.md`、`workflow_status.md`、`test_ledger.md`、`verify/*.tsv` 为追踪与台账来源；不另起一套账。
5. 同一记忆条目的两处写法冲突时按序裁决：人工改写 > 显式更正 > 更新 > 更高置信度；分不出就两条并存，不静默合并。
6. 写记忆之前先过「最便宜持久形式」：能让重复不再发生的，先写成测试或 lint 规则，其次写进规范（本文件或其他书面规则），最后才写 `.agent/memory/` 条目。过一遍反事实：没有这条记录，未来的人还会重复这个错或重做同一段排查吗？不会，就不写。

## 2. 改代码之前

1. 读要改的文件、它的调用方和测试；先跑一次相关测试确认基线（避免把既有红当成自己的问题）。
2. 明确「成功是什么、怎么验」再改；小改逻辑 bug，不做大幅重构；先复用仓库已有实现（`lib/`、`site/scripts/`、`scripts/`）。
3. 本仓 git 工作树常与并发会话共用：不提交、不改写他人未提交文件；共享文件（`workflow_status.md`、`test_ledger.md`）可按既有惯例携带。禁止 force push、禁改历史。
4. **公共 CLI 面 = 公共 API**：命令、旗标、环境变量、默认值。任务不要求就不加不改；要加先说明用户需求、语法、默认值与兼容性影响，并在同一改动里更新 help、`docs/cli.md` 与测试。
5. **不做投机性防御**：每加一条校验/清理，说出它修的具体失败；不为发明的限制写测试去执行它。

## 3. 验收与证据（禁止假闭环）

1. 「测试通过 / 构建成功 / 修复完成」只认实际运行的命令与输出；未运行的一律标「待验证」。
2. 禁止：删测试、跳测试、放宽断言、mock 真实业务逻辑、注释功能、用 TODO/占位实现冒充完成。
3. 证据落 `evidence/`（JSON + 原始输出 txt）；台账落 `workflow_status.md`、`test_ledger.md`、`verify/ledger.tsv`。
4. 文档（README / `site/README.md` / 计划书）必须与真实行为一致；行为变了文档同步改。
5. 站点相关改动的最小验证：`cd site && npm run build && node scripts/verify-static.mjs`；动到交互/布局/可访问性则跑 `node scripts/verify-e2e.mjs`（40 项）；动到线上可见内容则 push 后再跑 `node scripts/verify-online.mjs`。

## 4. 回滚与留痕

1. 回滚首选 `git revert <sha>` 再 push（触发 Pages 重建）；静态站无状态，可随时从 git 重建。
2. 破坏性/不可逆操作前先备份或在本地留可复原点，并写明回滚命令。
3. 每次修复在 `workflow_status.md` / 计划书 / 证据文件里留下：改了什么、为什么、怎么验、怎么回滚。
4. 提交信息用中文：主题一句话说清改了什么（`feat:`、`fix:`、`docs:` 等类型前缀保留英文）；显著变更同步记进 `CHANGELOG.md`。

## 5. 代码审查（零容忍）

1. 独立审查用只读子代理，`Request Changes / Needs Discussion / Approve` 三选一；最多 3 轮；未关闭 P1 不得判过。
2. 审查看成品不看意图；有罪推定；发现必须带 `file:line` + 证据 + 复现方式。
3. 禁止为「显得严格」制造问题，也禁止为「通过」而放过问题。
4. 审查维度与输出格式见 `.agent/skills/code-review-checklist.md`。

## 6. 并发与规模

1. 本仓库没有服务端运行时（CLI + GitHub Pages 静态站）；高并发项对照 `.agent/skills/high-concurrency-checklist.md`，不适用项写明原因，不硬套。
2. 本机压测只打本地 `site/dist`（`verify-load.mjs`），不打线上 Pages。
