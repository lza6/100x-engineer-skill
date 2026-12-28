# 周报

## 2026-12-28 周（W52）

### 摘要

- **基线**：`100x-engineer-skill` 停在 `3842333`（全面汉化 + 裁掉 19 语种翻译机器，477 文件 +4366/-15295）。12 项只读校验 + `npm run test:fast`（1269 项，1216 pass / 0 fail / 53 skip）全绿。
- **发现 2 个 P1 漂移**：
  1. `node bin/100x.mjs verify status` exit 1：88/115 行 stale（最后 sync 2026-12-22，commit 9e4dcf8；之后 4c1b1a8/908b8e8/37ee2d6/bc4ba19/3842333 改了被覆盖代码）；`readme-locales` 行覆盖路径已删。
  2. `docs/readme/readme.spec.json:226` 与 `docs/readme/claims.json:4` 仍指已删的 19 语种 README 文件，`CONTRIBUTING.md:87-96` 仍把它当 README 构建源。
- **P2/P3**：英文归档失效引用（CONTRIBUTING.en.md / benchmark.en.md）；本机安装指向 npm 副本而非检出；CI 无漂移守卫；未跟踪 `graft/`；README benchmark 占位未填、无 `docs/evals/`。
- **交付**：`docs/计划书/下一步改进指南.md`（18 章，含 A/B/C 方案对比、v0.2.1→v0.3.0 路线、13 个原子任务、ACC-001..015 验收项）、`tasks/riper5_20261228_093730.md`、`project_specs.md`。仅文档交付，未改代码。
- **下一步（等授权）**：执行模式 → P1-001a..e（台账重跑/sync/retire）→ P1-002（spec/claims 同步）→ P2/P3；待确认 Q1-Q4 见指南 §12.4。

### 2026-12-28 第二轮（拍板与补计划）

- **拍板**：Q1 spec 全量对齐中文 README（25 个英文块 + sponsor 块 + claims + CONTRIBUTING）；Q2 英文归档持续同步；Q3 重装指向本检出；Q4 授权 lint。Q1 复核：spec 29 个文本块只有 4 个与中文 README 一致。
- **已执行**：Q3 `scripts/install.sh --force --also claude`（Doctor 27/27 ok，`~/.100x/repo` 与 28 个链接切到本检出）；Q4 `npm ci --ignore-scripts` + `npm run lint`（exit 0）。
- **文档**：指南新增 §0「下一步怎么做」并重写 §8 为按序执行清单（8.2 台账清零 → 8.3 README 源对齐 → 8.4 P2 → 8.5 P3 → 8.6 收尾）；`project_specs.md` 更新。
- **下一步**：按指南 §8 从 8.2（`node bin/100x.mjs verify status`，88 stale）开始。

### 2026-12-28 第三轮（全量授权后：§8 闭环）

- **P1-001 完成**：88 stale 全清，`readme-locales` retire，`verify status` exit 0（110 holds + 4 waived）；修 2 个 Windows 缺陷（verify/mutate 用 shellInvocation；watchdog check 用 pathToFileURL）；13 条 lifecycle 行在 WSL 里 run+sync（1884 步 105 s）。
- **P1-002 完成**：readme.spec.json 29 个块全量对齐中文 README（badges 保留 `{{release}}`），claims 删 `docs/i18n/README.es.md`，CONTRIBUTING 改措辞。
- **P2 完成**：英文归档清理；新增 `test/readme-spec.test.mjs`（3 项）。
- **收尾验证**：test:fast 1273/1220/0/53；npm test 1273/1265/0/8；lint 0；validate --prose ok；9 项只读校验 0；validate:spec 0；readme-diagrams 无 diff。
- **未做**：P3-002 bakeoff（v0.3.0）；tag/发行版；部署不适用。
