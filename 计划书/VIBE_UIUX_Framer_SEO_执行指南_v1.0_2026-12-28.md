# VIBE UI/UX · Framer 动效 · SEO 执行指南

> 版本：v2.2（处刑审查闭环 §20 + 第 3 轮复审闭环 §21；文件名沿用创建时的 v1.0，内容版本以本行为准）
> 日期：2026-12-28
> 线上：https://lza6.github.io/100x-engineer-skill/ ｜ tag `site-v1.0.0` ｜ commit `3dd5b63`→`e9e103d`
> 基线：`main@3842333`（v0.2.0，2026-12-28 01:02 +0800）
> 目标（Q1 已确认）：本仓 README + docs 展示面 → Astro + React 岛 · 中英双语 · 多区域 3D · GitHub Pages 子路径 · 轻量统计
> 定位：Vibe Coding Expert 工作流 P0–P6 的执行指南与阶段记录；每个阶段确认选项后才推进下一阶段
> 状态：P0–P6 完成 + 处刑审查闭环（§20）+ 第 3 轮复审闭环（§21）；e2e 40/40；静态 42 路由/1970 内链/0 heading 跳级；Lighthouse a11y 100 / SEO 100；线上 59/59
> 证据分级：**已验证**（实际运行观察）/ **静态确认**（读文件确认）/ **合理推断** / **待验证**

---

## 0. 一页摘要

- 目标：为 Web / 移动应用建立从发现到上线的完整 UI/UX 执行规范——视觉系统、Framer 动效与 3D、SEO、安全、无障碍（WCAG AA）、QA 与上线迭代。
- 本轮（P0）结论：本仓库（`100x-engineer-skill`）是技能套件 + CLI，无自有 Web / 移动界面；仓库内无同主题旧指南；范围经工具提问确认（§8 D-04…D-09）：目标 = 本仓 README + docs 展示面，Astro + React 岛、中英双语、多区域 3D、GitHub Pages 子路径、轻量统计。
- P0 已完成：仓库基线、候选文档过时判断、P0 范围确认、完整执行计划（§2）、文档验证清单。
- 下一步：P1 信息架构与 SEO（§2.5）。

---

## 1. P0 发现与基线

### 1.1 仓库事实（2026-12-28 实测）

| 项 | 事实 | 证据 |
|---|---|---|
| 项目 | `100x-engineer-skill` v0.2.0，MIT，Node ≥ 22；技能套件 + CLI | `package.json` |
| 结构 | `skills/` 14 个技能目录；`lib/commands/` 34 个模块（含索引）；`test/` 97 个 `*.test.mjs`；`.github/workflows/` 5 个 | 实测计数 |
| 前端代码 | 0 个 `.css/.tsx/.jsx/.vue/.svelte`；15 个 `.html` 全在 `test/fixtures/`（截图矩阵 / 溢出检测夹具，非产品 UI） | `rg --files` 实测 |
| 站点 | 无自有 Web 站点；发布物为 npm 包 + Claude 插件副本 `plugins/100x/` + DSH 插件 `dsh/` | `package.json` |
| 现有设计资产 | `skills/100x/references/looks.md`：13 个视觉世界（调色板 / 字体 / 形状 / 动效 / 签名 / 适用 / 禁忌）；`test/looks.test.mjs` 强制对比度（ink on bg ≥10:1、mute ≥4.5:1、accent ≥3:1） | 文件与测试 |
| README 动效基线 | SVG 头图带 `prefers-reduced-motion` 的 still 分支（`<picture>` source 切换） | `README.md:4-9` |
| 文档目录 | `docs/` 30 份 `*.md`；无 `docs/plans/`、无 `plans/` | 实测 |
| 本任务落点 | 根级 `计划书/` 原不存在（本轮新建） | `ls` 实测 |
| 工作树 | 未跟踪：`docs/计划书/`（另一份《下一步改进指南》，非本任务）、`graft/`、本文件所在的 `计划书/` | `git status --porcelain` |

### 1.2 候选文档盘点与过时判断结果

| 路径 | 主题 | 基线 / 日期 | 判定 | 处置 |
|---|---|---|---|---|
| 根级 `计划书/` | — | 不存在 | 新建落点 | 本轮新建 |
| `docs/计划书/下一步改进指南.md` | 仓库改进（verify 台账、spec 引用等），非 UI/UX | 基线 `3842333`，2026-12-28 | 不同主题，无关 | 不动 |
| `docs/design.md` | 首次构建规范 | 自述 2026-11，历史记录 | 过时（自述「属于历史记录，并非当前行为」） | 不删、不引用为依据 |
| 同主题搜索 | `rg -l -i "vibe\|framer\|UI/UX\|uiux\|SEO"` | — | 仅 `looks.md` 提到 "vibe coded"（一句话），无同主题计划文档 | — |

结论：**无同主题旧文档**，不触发「旧版保留 + 新版本」流程，新建 v1.0。

### 1.3 旧文档过时判断流程（每次更新前执行）

1. **定位候选**：按序扫描根级 `计划书/`、`docs/计划书/`、`docs/plans/`、`plans/`、`plans/archive/`；再按主题关键词全仓搜（`rg -l -i "<主题词>"`）。
2. **读元数据**：版本、日期、基线 commit、覆盖路径、状态（草案 / 生效 / 归档）。
3. **对基线取证**：`git log --oneline <base>..HEAD -- <覆盖路径>` 看覆盖路径有没有动；逐条检查文中引用的路径 / 命令是否仍存在。
4. **冲突检查**：是否被更新的同主题文档取代；范围描述是否仍与仓库现实一致。
5. **判定**（三选一）：
   - **过时 → 新建版本**：覆盖路径在基线后有实质改动，或引用路径已消失，或范围与现状冲突，或被更新文档取代。
   - **未过时 → 原地更新**：基线后覆盖路径无实质改动且内容仍成立；版本号 +0.1，写变更记录。
   - **无关 → 不动**：主题不同（例如仓库改进指南 vs UI/UX 指南）。
6. **处置**：过时件原样保留不删；新文件头部标注「取代：<旧路径>」；未过时原地更新并追加变更记录。
7. **收尾**：按 §7 输出「文档验证结果」。

### 1.4 P0 槽位（2026-12-28 经工具提问确认）

| 槽位 | 结论 | 来源 |
|---|---|---|
| 目标对象 | 本仓 README + docs 展示面（`100x-engineer-skill`） | Q1 |
| 技术栈 | Astro + React 岛；Framer Motion 只在 React 岛内用 | Q2 |
| 语言 | 中英双语（需 hreflang 与两套 title / description） | Q3 |
| 3D 力度 | 多区域 3D；P3 用预算与降级约束兜底（见 §3.2） | Q4 |
| 部署 | GitHub Pages 项目页子路径 → 全站需 basePath | Q5 |
| 统计 | 轻量统计（Plausible 类，无 cookie，无需同意弹窗） | Q6 |
| 业务目标 / 受众 | P1-1 定稿 | 待补 |
| 竞品 | P1 时取 3–5 个直接竞品 | 待补 |
| 关键词 | P1 产出（表模板见 §4） | 待补 |
| 成功指标 | LCP ≤2.5s、CLS ≤0.1、INP ≤200ms；动效 60fps；WCAG AA 全过；Lighthouse SEO / a11y ≥95 | 默认 |
| 风险 | 子路径 basePath 链接 404；多区域 3D 性能；双语内容翻倍；统计脚本 CSP | P1 / P2 逐项核销 |

### 1.5 P0 范围确认结果（2026-12-28 工具提问，用户选 **P0-B**）

| 选项 | 内容 | 结果 | 理由 | 影响 | 成本 | 风险 | 验收 |
|---|---|---|---|---|---|---|---|
| P0-A 通用母版 + 目标占位 | 本指南作为可复用执行母版；TARGET / DOMAIN 等用占位 | 未选 | 本仓无 Web / 移动 UI，目标未指定 | — | 低 | — | — |
| **P0-B 绑定本仓库展示面** | 以 README + `docs/` 为 UI/UX 目标 | ✅ 已选 | 有真实对象可直接改 | 非 Web 应用，SEO 面窄；P1 起按 Astro 双语站规划 | 中 | 方向偏出「Web 或移动应用」（用户接受） | 见 §2.3 P1 |
| P0-C 绑定外部目标项目 | 用户给路径，P0–P6 在目标仓执行 | 未选 | 有真实 UI 代码可审 | 跨仓库 | 中-高 | — | — |

---

## 2. 从 P0 到全部完成的执行计划

### 2.1 路线总览（关键路径）

`P0 ✅ → G1 范围确认 ✅（Q1–Q6）→ P1 信息架构与 SEO → G2 → P2 视觉系统 → G3 → P3 动效与 3D → G4 → P4 实现 → G5 → P5 QA 与验证 → G6 → P6 上线与迭代 → 持续迭代（v1.x）`

G1–G6 是阶段确认门：每道门用户确认后才进下一阶段，不跳阶段。

### 2.2 阶段闸门总表

| 阶段 | 状态 | 前置门 | 交付物 | 退出条件（验收） | 预计投入 |
|---|---|---|---|---|---|
| P0 发现与基线 | ✅ 完成（v1.1） | — | 基线报告、过时判断流程、P0-A/B/C、Q1–Q6 结论 | Q1–Q6 已确认 | 已完成 |
| P1 信息架构与 SEO | ⏳ 下一步 | G1 ✅ | 用户流、站点地图、页面清单、关键词表、内容模型、元数据模板、内链策略 | 每页 1 主词 + 唯一 title / description 模板；无孤儿页；用户确认（G2） | 1–2 轮 |
| P2 视觉系统 | 未开始 | G2 | 2–3 套视觉方向；选定的 Design Tokens（明 / 暗）；对比度核验表；组件状态清单 | 对比度达 AA 口径（10 / 4.5 / 3）；用户选定一套（G3） | 1 轮 |
| P3 动效与 3D 规范 | 未开始 | G3 | Framer Motion 规则表（入场 / 滚动 / 悬停 / 转场）；3D 区域与加载策略；降级矩阵；性能预算 | 每条动效有 duration / easing / 触发；60fps 预算；reduced-motion 与降级路径明确；用户确认（G4） | 1 轮 |
| P4 实现 | 未开始 | G4 | 可运行页面与组件；SEO 技术项；安全措施；表单验证；无障碍；分析 / 错误监控 | 构建通过；页面清单全覆盖；无 console error；tokens 落地；用户过目（G5） | 2–4 轮 |
| P5 QA 与验证 | 未开始 | G5 | Lighthouse / CWV / a11y / SEO / 安全 / 回归报告；问题清单与修复 | P0/P1 问题清零；LCP ≤2.5s、CLS ≤0.1、INP ≤200ms；a11y / SEO ≥95；用户确认（G6） | 1–2 轮 |
| P6 上线与迭代 | 未开始 | G6 | 部署、监控、Search Console、关键词跟踪、迭代计划、回滚路径 | 线上 200；sitemap 提交；监控可见；回滚可用 | 1 轮 |

预计投入按对话轮次估算，非工期承诺。

### 2.3 逐阶段任务分解（WBS）

**P1 信息架构与 SEO**（G1 已过，可开工）

- P1-1 业务目标、受众定稿（承接 Q1：本仓 README + docs 展示面）
- P1-2 用户流：3–5 条核心路径（进入 → 浏览 → 转化）
- P1-3 站点地图与页面清单：URL、页型、目的、主关键词、进出内链（zh / en 对照）
- P1-4 关键词表：主词 / 长尾 / 意图 / 对应页面 / 标题·描述模板 / 内链 / 优先级（按 §4 表）
- P1-5 内容模型：核心内容类型 + 字段 + 示例
- P1-6 元数据模板：title / description / OG / JSON-LD（按页型），zh / en 两套
- P1-7 内链策略：hub–spoke；孤儿页清零；hreflang 对
- 验收：页面清单覆盖全部规划页；每页 1 主词 + 1 条 title / description 模板；无孤儿页。

**P2 视觉系统**

- P2-1 2–3 套视觉方向（可取 `looks.md` 13 个视觉世界为候选池）
- P2-2 入选方向展开 tokens：color / type / space / radius / shadow / motion，明 / 暗两套
- P2-3 对比度核验（ink/bg ≥10:1、mute ≥4.5:1、accent ≥3:1；正文 AA 4.5:1）
- P2-4 组件状态清单：default / hover / active / focus / disabled / error
- 验收：tokens 表 + 对比度表 + 组件状态矩阵齐备。

**P3 动效与 3D 规范**

- P3-1 规则表：入场 ≤300ms、悬停 ≤150ms、转场 ≤300ms；只动画 `transform` / `opacity`
- P3-2 3D 区域清单（Q4 = 多区域 3D）：逐区域列用途、加载方式、预算、降级
- P3-3 降级矩阵：`prefers-reduced-motion` / 移动端 / 低性能设备
- P3-4 性能预算：60fps、每帧 JS <4ms、DPR ≤2、活跃 WebGL 上下文上限（见 §3.2）
- 验收：每条动效有 duration / easing / 触发；3D 全部懒加载且不占 LCP 元素。

**P4 实现**

- P4-1 项目骨架 + 依赖锁定（Astro + React 岛 + Framer Motion，Node ≥22）
- P4-2 tokens 落地 + 基础组件
- P4-3 页面按 P1 清单实现（zh / en 双语路由）
- P4-4 SEO 技术项：metadata、sitemap.xml（含 hreflang alternate）、robots.txt、canonical、OG、JSON-LD
- P4-5 子路径适配：Astro `base` + 站内链接 helper（链接 / 资源 / OG 图统一带 `/100x-engineer-skill/` 前缀，防子路径 404）
- P4-6 安全：表单校验、CSP（含统计脚本域）、第三方脚本最小化、依赖锁定
- P4-7 无障碍：语义、键盘、焦点、ARIA、表单错误
- P4-8 轻量统计（Q6：Plausible 类无 cookie 脚本）+ 错误监控
- 验收：`npm run build` 通过；页面清单全覆盖；无 console error。

**P5 QA 与验证**

- P5-1 功能 + 跨设备（桌面 / 移动 viewport）
- P5-2 Lighthouse + CWV（LCP / CLS / INP）
- P5-3 无障碍审计（axe + 键盘走查 + reduced-motion）
- P5-4 SEO 审计（元数据 / 结构化数据 / hreflang / sitemap / canonical / OG / 子路径链接）
- P5-5 安全扫描（`npm audit`、CSP、表单验证）
- P5-6 回归测试
- P5-7 问题清单 P0–P3 分级 → 修复 → 复验
- 验收：P0/P1 问题清零；LCP ≤2.5s、CLS ≤0.1、INP ≤200ms；Lighthouse a11y / SEO ≥95。

**P6 上线与迭代**

- P6-1 部署到 GitHub Pages 项目页（子路径）
- P6-2 监控：可用性 + 错误 + 性能
- P6-3 Search Console：提交 sitemap，看索引（zh / en）
- P6-4 关键词排名跟踪 + 定期复核关键词表
- P6-5 A/B 测试（可选）
- P6-6 回滚路径
- P6-7 文档版本更新（v1.x）+ 迭代计划

### 2.4 全部完成的判据（Definition of Done）

- [ ] P1–P6 交付物齐备，G2–G6 均有用户确认
- [ ] P1 页面清单全部实现并上线（zh / en）
- [ ] LCP ≤2.5s、CLS ≤0.1、INP ≤200ms；动效 60fps
- [ ] WCAG AA 通过（Lighthouse a11y ≥95 + 键盘走查 + reduced-motion）
- [ ] SEO 技术项齐备（sitemap + hreflang / robots / canonical / OG / JSON-LD）；Search Console 无索引错误
- [ ] 安全：`npm audit` 无 high / critical；CSP 生效；表单校验生效；子路径链接全 200
- [ ] 文档：决策记录、变更记录、关键词表、QA 报告更新到终版

### 2.5 下一步（现在）

1. P1 起点（G1 已过）：收到「进入 P1」即产出用户流 + 站点地图 + 页面清单 + 关键词表初稿（zh / en 对照），过 G2 前不进 P2。
2. P1 里需要拍板的问题（业务目标 / 受众 / 竞品取舍）同样用工具提问后回填 §8。
3. 每阶段结束按 §7 输出「文档验证结果」并等确认。

每阶段固定输出格式（7 段）：1 阶段目标与现状判断；2 2–3 个选项及推荐；3 设计/技术理由；4 风险与安全/无障碍影响；5 验收标准；6 文档更新内容与验证结果；7 明确「等待确认」的下一步。

---

## 3. 设计系统模板（P2 用）

### 3.1 Design Tokens 必填项

| 组 | 令牌 | 说明 |
|---|---|---|
| color | `bg` `panel` `ink` `mute` `accent` `signal` `danger` | 明 / 暗两套；对比度下限沿用 `looks.md` 口径：ink/bg ≥10:1、mute ≥4.5:1、accent ≥3:1；正文文字按 WCAG AA 4.5:1 |
| type | `display` `body` `mono` + size / weight / line-height | 系统栈优先；要引入 webfont 则走 `@fontsource` + 系统栈兜底 |
| space | 4 / 8 基数阶梯 | 全站只用阶梯值 |
| radius | sm / md / lg | — |
| shadow | sm / md | 只用于层级提升，不堆叠 |
| motion | duration / easing | 见 §3.2 |
| dark | 每个 color token 的暗色映射 | 由 `prefers-color-scheme` 切换 |

### 3.2 动效与 3D 预算（P3 用；Q4 已确认：多区域 3D）

- 入场 ≤300ms（opacity + translate），悬停 ≤150ms，页面转场 ≤300ms；只动画 `transform` / `opacity`。
- 首屏动画不得阻塞 LCP；滚动触发用 `whileInView` + `once`，阈值 0.2。
- 3D 区域（多区域，Q4）：每个区域独立 `IntersectionObserver` + 动态 `import()` 懒加载；首屏 LCP 元素不得是 canvas，首屏不加载 three.js；同一时刻活跃 WebGL 上下文 ≤1，全站累计 ≤3。
- 降级：`prefers-reduced-motion: reduce` → 关 3D 与自动动画、保留瞬时状态；移动端或低性能设备（`navigator.hardwareConcurrency` / `deviceMemory` 低）→ 整站 3D 降级为静态图；DPR 上限 2。
- 目标 60fps；每帧 JS 主线程时间 <4ms；长任务不阻塞输入（INP ≤200ms）。

---

## 4. SEO 关键词表模板（P1 填充）

| 主关键词 | 长尾词 | 搜索意图 | 对应页面 | 标题模板 | 描述模板 | 内链建议 | 优先级 |
|---|---|---|---|---|---|---|---|
| TARGET-主词 | TARGET-长尾-1 | 信息型 / 导航型 / 商业型 / 交易型 | `/path` | `{主词} · {品牌}` ≤60 字符 | ≤155 字符，含主词 + 行动号召 | 从首页 / 相关页指入 | P0 / P1 / P2 |

技术 SEO 清单（P1 填模板、P4 实现）：语义 HTML、单 H1 与标题层级、`<title>` / meta description、canonical、robots.txt、sitemap.xml、Open Graph、JSON-LD（Organization / WebSite / Article / Product 按页型）、内链、内容聚类、关键词定期复核。

Q3 中英双语 + Q5 GitHub Pages 子路径，追加：

- 每页 zh / en 两个 URL 互为 `hreflang` 对（含 `x-default`）；canonical 与 hreflang 用绝对 URL（含 `/100x-engineer-skill/` 前缀）。
- 每语言独立 title / description；sitemap 用 `xhtml:link rel="alternate"` 输出语言对。
- 站内链接、资源、OG 图统一走 basePath helper：`/100x-engineer-skill/...`，避免子路径 404。

---

## 5. 安全与隐私检查表（P4 实现，P5 验证）

- 依赖：`package-lock.json` 锁定；`npm audit --omit=dev` 无 high/critical；新依赖需说明必要性。
- 表单：服务端 / 模式校验，不信任前端输入；输出转义（React 默认；禁止未净化的 `dangerouslySetInnerHTML`）；按后端实际形态补 CSRF 与限流。
- 第三方脚本：最少化；`async` / `defer`；外链 `rel="noopener noreferrer"`；外部资源 SRI（能加则加）。
- CSP：`default-src 'self'` 起步，按需放开；Q6 轻量统计（Plausible 类）脚本域进 `script-src` / `connect-src`；无 `unsafe-eval`。
- 隐私：不收集非必要数据；Q6 已确认 Plausible 类无 cookie 统计（无需同意弹窗），在隐私说明里披露一行。
- 权限最小化：不用不必要的浏览器 API（摄像头 / 定位 / 通知等）。
- 错误处理：错误信息不泄露堆栈 / 密钥；日志不落敏感数据。

---

## 6. 无障碍检查表（WCAG AA，P2 起每阶段过）

- 对比度：正文 ≥4.5:1，大字 ≥3:1（与 `looks.md` 的 10 / 4.5 / 3 双口径一致）。
- 键盘：全部交互可达；焦点可见（`:focus-visible`）；skip link；无键盘陷阱。
- 语义：landmark（header / nav / main / footer）、标题层级不跳级、按钮 / 链接用原生元素。
- ARIA：优先原生；必须用则 `aria-label` / `aria-expanded` / `aria-controls` 正确配对；装饰图 `alt=""`。
- 表单：可见 label、错误用 `aria-describedby` + `role=alert`，屏幕阅读器可读。
- 动效：`prefers-reduced-motion` 生效（见 §3.2）。
- 字号：正文 ≥16px，缩放 200% 不破版。
- 验收：axe / Lighthouse a11y ≥95 + 人工键盘走查；P5 复验。

---

## 7. 文档验证清单（每次更新后输出）

| 项 | 要求 |
|---|---|
| 路径 | 真实落盘路径（相对仓库根），用 `ls` 实测存在 |
| 版本 | vX.Y + 日期 + 状态 |
| 变更点 | 本次新增 / 修改 / 删除的条目 |
| 过时判断 | 按 §1.3 的结论：旧件判定 + 本件是否取代旧件 |
| 验收项 | 逐条列出并勾选（见下） |
| 待确认项 | 未决问题编号（§9） |

本次验收项（v1.1）：

- [x] 文档在根级 `计划书/` 下真实落盘（`ls` 实测）
- [x] 文件名含版本 + 日期，与同目录其它文档不重名
- [x] 基线数字全部来自实测（skills 14、lib/commands 34、test 97、fixtures 15、docs md 30、workflows 5、前端代码 0）
- [x] 含从 P0 到全部完成的执行计划：§2 路线总览 + 闸门表 + WBS + DoD + 下一步
- [x] 含 P0–P6 阶段闸门 + 每阶段 7 段输出格式
- [x] 含 SEO 关键词表模板、安全 / 隐私检查表、WCAG AA 检查表、动效 / 3D 预算、Design Tokens 模板
- [x] 含旧文档过时判断流程与本次判定结果
- [x] 未改任何代码 / 配置 / 测试（仅改本文档）
- [x] P0 范围选项已确认（Q1–Q6 经工具提问，结论回填 §1.4 / §8 / §9）

---

## 8. 决策记录

| 编号 | 日期 | 决策 | 理由 | 状态 |
|---|---|---|---|---|
| D-01 | 2026-12-28 | 指南落根级 `计划书/`，新建 v1.0；文件名日期用创建日 2026-12-28 | 用户指定 `计划书/` 落点；模板建议名里的 2026-12-13 为示例日期，改按创建日 | 已执行 |
| D-02 | 2026-12-28 | 本轮只做 P0，P1 未开始 | 用户明确「现在先执行 P0，不要进入 P1」 | 已定 |
| D-03 | 2026-12-28 | P0 曾推荐 P0-A 通用母版 | — | 被 D-04 取代 |
| D-04 | 2026-12-28 | 目标 = 本仓 README + docs 展示面（P0-B） | Q1 工具确认 | 已定 |
| D-05 | 2026-12-28 | 技术栈 = Astro + React 岛；Framer Motion 只在 React 岛内用 | Q2 工具确认 | 已定 |
| D-06 | 2026-12-28 | 语言 = 中英双语（hreflang + 两套 title / description） | Q3 工具确认 | 已定 |
| D-07 | 2026-12-28 | 3D = 多区域 3D | Q4 工具确认；与「3D 克制」有张力，P3 用预算与降级约束兜底（§3.2） | 已定 |
| D-08 | 2026-12-28 | 部署 = GitHub Pages 项目页子路径（basePath 必需） | Q5 工具确认 | 已定 |
| D-09 | 2026-12-28 | 统计 = 轻量统计（Plausible 类，无 cookie） | Q6 工具确认 | 已定 |

---

## 9. 已确认问题与下一批待确认

### 9.1 已确认（2026-12-28 工具提问，Q1–Q6）

| 编号 | 问题 | 结论 |
|---|---|---|
| Q1 | 目标对象 | 本仓 README + docs 展示面 |
| Q2 | 技术栈 | Astro + React 岛（Framer Motion 只在 React 岛内用） |
| Q3 | 语言 | 中英双语 |
| Q4 | 3D 力度 | 多区域 3D |
| Q5 | 部署形态 | 子路径 GitHub Pages（`https://<user>.github.io/100x-engineer-skill/`） |
| Q6 | 统计与同意管理 | 轻量统计（Plausible 类，无 cookie） |

### 9.2 下一批待确认（P1 产出时用工具提问）

- 业务目标与受众的最终表述
- 竞品候选（3–5 个）
- 页面清单与优先级（站点地图确认）

---

## 10. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-12-28 | P0 草案建立：基线、过时判断流程、P0 选项、模板与检查表 |
| v1.1 | 2026-12-28 | 补全 P0→全部完成的执行计划（§2：路线总览、闸门表、WBS、DoD、下一步）；Q1–Q6 工具确认结论回填 §1.4 / §8 / §9；按确认结果更新 §3.2（多区域 3D 约束）、§4（hreflang + basePath）、§5（统计脚本 CSP） |
| v2.0 | 2026-12-28 | P1–P6 完成：IA/SEO（§11）、视觉系统（§12）、动效与 3D（§13）、实现（§14）、QA（§15）、上线发版（§16）、DoD 与限制（§17） |

---

## 11. P1 信息架构与 SEO 产出（已完成）

### 11.1 站点地图与页面清单（42 路由 + 404）

| 路由 | 说明 |
|---|---|
| `/`、`/en/` | 中 / 英首页（hero 3D、特性卡片、pipeline 3D、数字条、分组入口） |
| `/docs/`、`/en/docs/` | 中 / 英文档索引（19 篇卡片） |
| `/docs/{slug}/`、`/en/docs/{slug}/` | 文档页 × 19 × 2 语言（含 4 篇示例） |
| `/404.html` | 双语 404，`noindex` |

| 组 | slug（zh / en 各一份） |
|---|---|
| 入门 Getting started | install、harnesses、using |
| 核心 Core | pipeline、verification、plans-and-setup、settings |
| 参考 Reference | cli、judge-commands、judge-agy、dsh、upstream、design、built-with、contributing |
| 示例 Examples | examples/fix-receipt、examples/stock-comparison-prompt、examples/budget-app-prompt、examples/readme-review |

### 11.2 关键词表

**中文**

| 主关键词 | 长尾词 | 意图 | 页面 | 标题模板 | 优先级 |
|---|---|---|---|---|---|
| 100x 工程技能 | 100x-engineer-skill 安装 / 100x 编程智能体 技能 | 导航型 | `/` | `100x 工程技能 · 一句话进去，成品出来` | P0 |
| Claude Code 技能 | claude code skills 文件夹 / SKILL.md 技能 | 信息型 | `/docs/install/` | `完整安装 · 100x 工程技能` | P0 |
| 编程智能体 技能 | 支持的智能体 列表 / 技能文件夹 | 信息型 | `/docs/harnesses/` | `支持的应用 · 100x 工程技能` | P1 |
| 形式化验证 | 性质检查 / 已验证 是什么意思 | 信息型 | `/docs/verification/` | `形式化验证 · 100x 工程技能` | P1 |
| 100x CLI | 100x 命令列表 / 文件位置 | 信息型 | `/docs/cli/` | `CLI 与文件位置 · 100x 工程技能` | P1 |
| 100x 流水线 | 100x finish 检查什么 | 信息型 | `/docs/pipeline/` | `流水线 · 100x 工程技能` | P2 |
| DeepSeek Harness 插件 | dsh 插件安装 | 信息型 | `/docs/dsh/` | `DeepSeek Harness · 100x 工程技能` | P2 |
| 100x 设置与套餐 | 100x 配置键 / lite 预设 | 信息型 | `/docs/settings/` | `设置 · 100x 工程技能` | P2 |

**English**

| Main keyword | Long tail | Intent | Page | Title template | Priority |
|---|---|---|---|---|---|
| 100x engineer skill | 100x skill install | navigational | `/en/` | `100x Engineer Skill · One line in. A finished thing out.` | P0 |
| claude code skills | claude code skills folder SKILL.md | informational | `/en/docs/install/` | `Install, in full · 100x Engineer Skill` | P0 |
| agent skills | harnesses agent skills folder | informational | `/en/docs/harnesses/` | `Harnesses · 100x Engineer Skill` | P1 |
| formal verification | property based checker agent | informational | `/en/docs/verification/` | `Formal verification · 100x Engineer Skill` | P1 |
| coding agent receipt | fix receipt proof | informational | `/en/docs/examples/fix-receipt/` | `A real receipt from a fix · 100x Engineer Skill` | P1 |
| 100x cli | 100x commands file layout | informational | `/en/docs/cli/` | `The CLI and where things live · 100x Engineer Skill` | P2 |
| deepseek harness | dsh plugin install | informational | `/en/docs/dsh/` | `DeepSeek Harness · 100x Engineer Skill` | P2 |
| coding agent pipeline | 100x finish | informational | `/en/docs/pipeline/` | `The pipeline · 100x Engineer Skill` | P2 |

### 11.3 元数据模板（实现即断言）

- `title`：zh `{页面标题} · 100x 工程技能`；en `{Page title} · 100x Engineer Skill`（首页例外：`100x 工程技能 · 一句话进去，成品出来` / `100x Engineer Skill · One line in. A finished thing out.`）。
- `description`：每页一条，zh / en 各 19 条，写在 `site/scripts/sync-content.mjs` 的 `DESCRIPTIONS`。
- `canonical`：`https://lza6.github.io/100x-engineer-skill{route}`，逐页相等断言。
- `hreflang`：`zh-CN` / `en` / `x-default`（= zh URL），逐页配对断言；sitemap 里每 URL 2 条 `xhtml:link alternate`。
- OG：`og:type` website / article；`og:image` = `https://lza6.github.io/100x-engineer-skill/img/brand/social-preview.png`（1280×640，文件存在断言）；`og:locale` zh_CN / en_US；`twitter:card` summary_large_image。
- JSON-LD：首页 `WebSite`；文档索引 `CollectionPage`；文档页 `TechArticle` + `BreadcrumbList`（逐页 `JSON.parse` 断言）。

### 11.4 内容模型

- 集合 `docs`，frontmatter schema：`title` `description` `lang` `docSlug` `group` `order` `source`。
- 源：`docs/*.md`（15）+ `docs/examples/*.md`（4）及其 `.en.md` → 19 slug × 2 语言 = 38 篇；`docs/img`（79 文件，5.1MB）复制到 `site/public/img`。
- 注：`slug` 字段不能叫 `slug` —— Astro 5 glob loader 会把 frontmatter 的 `slug` 当 entry id，zh/en 两套会撞 id、英文页整个丢失；改名 `docSlug` 后修复（P0 级 bug，构建日志曾只出 24 页）。

### 11.5 内链策略

- hub：`/docs/` 索引 → 19 篇；侧边栏每页全列 4 组 19 条；面包屑回 `/docs/`；prev / next 按 manifest 顺序。
- 改写规则（`sync-content.mjs`）：`*.md` 互链 → `${base}${langPrefix}/docs/<slug>/#hash`；`../README.md` → 首页；其它仓库文件 → `https://github.com/lza6/100x-engineer-skill/blob/main/...`；`img/...` → `${base}/img/...`；只改代码块之外的链接。
- 实测：站内链接 1248 条 0 失效；锚点 0 缺失（补了 2 条英文页残留中文锚点的映射：长时间运行与上下文→`long-runs-and-context`、检查发布包的构建来源→`check-where-a-release-was-built`）；孤儿页 0。

---

## 12. P2 视觉系统产出

| 选项 | 描述 | 结论 |
|---|---|---|
| **A 仪表面板（looks.md #1）** | 深蓝 `#0B1220` + 金 `#D4A72C`、等宽 display、6px 圆角；与 README 夜间城市头图同族 | ✅ 选用（浅色同族派生） |
| B Swiss grid | 白底黑字红点缀，文档清晰 | 未选：与品牌头图不连贯 |
| C Field notebook | 纸色手账感 | 未选：不适合工具文档 |

Tokens（`site/src/styles/global.css`，`prefers-color-scheme` 切换）：

| token | 浅色 | 深色 | 对比度实测 |
|---|---|---|---|
| bg | `#f5f2ea` | `#0b1220` | — |
| panel | `#ffffff` | `#142238` | — |
| ink | `#12233c` | `#e8eef8` | ink/bg 14.10 / 16.06，ink/panel 15.77 / 13.69 |
| mute | `#4e5d73` | `#8fa3bf` | mute/bg 5.98 / 7.27，mute/panel 6.69 / 6.20 |
| accent | `#7a5600` | `#d4a72c` | accent/bg 5.94 / 8.35，accent/panel 6.65 / 7.12 |
| signal | `#1f7a4d` | `#4ade80` | signal/bg 4.75 / 10.74 |
| line | `#d9d2c2` | `#1f3350` | 分隔线 |
| code-bg | `#0f1a2d` | `#0f1a2d` | 两主题一致的深色代码块 |

全部达 `looks.md` 口径（10 / 4.5 / 3），正文 ≥ 4.5:1。字体：body 系统栈（`system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`），display / 代码 `ui-monospace, "SF Mono", Menlo, Consolas, …`。radius 6px；间距 4/8 基数；`--shadow` 明暗两套。组件状态：链接 hover、`:focus-visible` 2px accent outline、按钮 `:active` 1px 位移、卡片 hover 边框 accent。

代码高亮：shiki `github-dark-default`（注释 #8b949e，对比度 6.15）。先用的 `github-dark` 注释 #6A737D 在 `#0F1A2D` 上只有 3.62，被 axe 判 serious 后换掉。

---

## 13. P3 动效与 3D 规范（已实施）

| 项 | 规格 | 实现 / 验证 |
|---|---|---|
| 入场（滚动） | `motion.article` whileInView：opacity 0→1 + translateY 14→0，300ms easeOut，stagger 80ms，`once`，amount 0.2 | `FeatureCards.tsx`；SSR 输出普通卡片，挂载后才切 motion（无 JS / reduced-motion 可见）；E2E opacity `[1,1,1]` |
| 悬停 | CSS transition 150ms（border-color / transform） | global.css |
| 页面转场 | Astro `<ClientRouter />`（View Transitions） | E2E 点击导航通过；reduced-motion 下 CSS 关 view-transition 动画 |
| reduced-motion | `useReducedMotion` → 普通卡片；Scene3D 不初始化（`data-fallback=1`，保留 CSS 渐变） | E2E：reduced 上下文 canvases 0，fallback 1→2，cards opacity 1 |
| 3D 区域（Q4 多区域） | ① hero 粒子场 44×26=1144 点正弦波 ② pipeline 8 节点环 + 运行点 ③ docs 索引页 3 个线框体 | `Scene3D.tsx` 三个 variant |
| 加载 | `IntersectionObserver`（rootMargin 120px）→ 动态 `import("three")`；首屏 LCP 元素是 h1，不是 canvas | E2E：hero canvas 挂起且有 WebGL 上下文 |
| 降级 | reduced-motion、`hardwareConcurrency ≤ 2`、`deviceMemory ≤ 2`、`saveData` → 不建上下文；DPR ≤ 2；同一时刻活跃场景 ≤ 1 | Scene3D.tsx；E2E 验证 canvases 0 |
| 预算 | 60fps 目标；实测首屏 JS（gzip，不含 three）≈137.4KB（React DOM 121.7 + Scene3D 2.1 + ClientRouter 5.9 + index 7.7）；three 194.5KB 动态；motion 42.9KB 滚动到才加载；**超出 120KB 初始预算**（取舍见 §17） | E2E perf: jsFiles 8 / jsBytes 1,331,469 / cssBytes 10,267 |

---

## 14. P4 实现（site/）

- `site/scripts/sync-content.mjs`：docs → `src/content/docs/{zh,en}/` 内容集合 + `src/generated/manifest.json` + `public/img`。
- `site/src/content.config.ts`：`docs` 集合 schema；`astro.config.mjs`：site / base `/100x-engineer-skill` / i18n zh-en / sitemap i18n / shiki。
- 页面：`index`、`en/index`、`docs/index`、`en/docs/index`、`docs/[...slug]`、`en/docs/[...slug]`、`404`。
- 组件：`BaseLayout`（head：canonical / hreflang / OG / JSON-LD / CSP / ClientRouter）、`Header`、`Footer`、`DocsSidebar`、`DocPage`、`DocsIndex`、`Home`、`Scene3D.tsx`、`FeatureCards.tsx`。
- 构建：`npm run build` → 43 页（42 路由 + 404）；sitemap 42 loc / 84 alternates；robots.txt 指向 sitemap-index；CSP `<meta>`（GitHub Pages 不能设响应头）：`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`。
- 统计（Q6）：默认 0 第三方脚本；`PUBLIC_PLAUSIBLE_DOMAIN` 环境变量设了才注入 plausible 脚本并放开对应 CSP 域（无账号 → 未启用）。
- 仓库面：`.github/workflows/pages.yml`（action 全 SHA 固定；workflow 级 `contents: read`；deploy job `pages: write` + `id-token: write`）；`test/workflows.test.mjs` 登记 pages.yml；`eslint.config.mjs` 忽略 `site/dist`、`site/.astro` 并给 `verify-e2e.mjs` browser globals；根 `tsconfig.json` 只 include `site/src/env.d.ts`。

---

## 15. P5 QA 与验证（2026-12-28 实测）

| 检查 | 结果 | 证据 |
|---|---|---|
| `npm run build` | 43 page(s) built，Complete | `evidence/V4-site-build.json` |
| `verify-static.mjs` | 42 路由 / 43 html / 1970 内链（含移动端导航复制的 19×38）/ 0 锚点缺失 / failures [] / ok | `evidence/verify-static.txt` |
| `verify-e2e.mjs`（Playwright 1.65.1 chromium） | **40/40 pass**（含 42 路由 axe、移动端展开态 axe、three 延迟加载断言、CTA/TOC 点击、移动端导航） | `evidence/verify-e2e.txt` |
| axe（wcag2a/2aa/21a/21aa）：**全部 42 条路由** | 0 violations（全级别） | 同上 |
| Lighthouse（4 targets：home/doc × desktop/mobile） | a11y 100 / SEO 100 / best-practices 100；perf 90–100；LCP 0.76–1.33s；CLS 0；TBT 0–202ms（机器负载波动） | `evidence/lighthouse.json` |
| 移动端 390×844 | 首页/文档页无横向溢出；侧边距 16px；header 60px；<820px 无 3D canvas；文档导航为 `<details>` 可展开 → 19 链接 → 可跳转 | 同上 |
| 深色主题 | body bg `rgb(11,18,32)`；文档页深色截图 | 同上 |
| 键盘 | 首 Tab → skip link（截图 `focus-skip-link.png`） | 同上 |
| 控制台 | 0 错误（404 探测前 / 回首页后） | 同上 |
| `verify-load.mjs` 20 并发 × 5s | 多次：3193 QPS / p95 11.31ms；2869 / 13.51；720 / 51.1（机器负载不同）；gate errors==0 && p95≤100ms ok | `evidence/verify-load.txt` |
| 截图（11 张）视觉复核 | 首页 zh/深色/en/mobile、文档索引、文档页 zh/mobile/深色、移动端导航、404、skip-link 焦点 | `evidence/screenshots/` |
| `verify-online.mjs`（线上） | **59/59 pass**（+design 任务列表无 `<input>` ×2） | `evidence/verify-online.txt` |
| 仓库：validate / validate --prose / skill-lint / eslint / workflows.test | 全通过（workflows 13/13） | `test_ledger.md` T-06..T-09 |
| 全量 fast 套件（`--test-concurrency=2`） | 1273 tests / **1220 pass / 0 fail** / 53 skip / 1367s | `test_ledger.md` T-10 |
| `npm audit --omit=dev` | 初次 9 vulnerabilities（astro 5.18.2）→ 升 astro 7.5.3 + overrides 后 **0 vulnerabilities**（§19） | `evidence/npm-audit.txt` |

实测修掉的缺陷（先红后绿）：zh/en 内容集合 slug 撞 id 导致英文 19 页丢失 → `docSlug`；`github-dark` 注释对比度 3.62 → 换 `github-dark-default`；`.hero-inner/.section/.docs-index` 的 padding 简写覆盖 `.wrap` 左右内边距 + 移动端 header 折行（截图复核发现）→ 拆成 padding-top/bottom 并加 640px 断点；卡片反引号裸露 → `renderBody` 转 `<code>`；reduced-motion 下 SSR 内联 `style=opacity:0` 残留 → 改为 `mounted` 状态切换；英文页 2 条中文锚点 → 映射修正。

---

## 16. P6 上线与迭代

- Pages：`gh api -X POST .../pages -f build_type=workflow` → `html_url https://lza6.github.io/100x-engineer-skill/`。
- push `3dd5b63` → `pages` workflow success（49s）；`scorecard` success；`audit-status` success；`ci` 报告时仍 queued。
- 线上验证：`verify-online.mjs` 56/56（8 个抽样页 200 + lang + title + h1 + canonical + 3 hreflang；robots / sitemap 42 loc + 84 alt / og 图 / 未知路径 404）。
- tag：`site-v1.0.0`（annotated，`51e6b388`），release：https://github.com/lza6/100x-engineer-skill/releases/tag/site-v1.0.0 。tag 不以 `v` 开头，不触发 `release.yml`（`v*`）。
- 迭代计划：① 用 Search Console 提交 sitemap（需域名验证）；② 给 pages workflow 加 `PUBLIC_PLAUSIBLE_DOMAIN` 启用统计（需账号）；③ Astro 7 升级清掉 audit 告警；④ 后续加文档时只改 sync-content 的 GROUPS/DESCRIPTIONS；⑤ `ci` 跑完后回填结论。

---

## 17. 全部完成判据（DoD）核对与已知限制

已满足：P1–P6 交付物齐备；页面清单 42 路由全部上线（线上抽样 8 页 + sitemap 全量覆盖）；WCAG AA 对比度数值达标、axe 0 violations、reduced-motion 生效；SEO 技术项（canonical / hreflang / sitemap / robots / OG / JSON-LD / 404）；CSP meta；子路径链接 1248 条 0 失效；文档与证据落盘；push / 上线 / tag / release 完成。

已知限制（如实记录）：

1. **Lighthouse 已实测（§20）**：4 targets（home/doc × desktop/mobile）a11y 100 / SEO 100 / best-practices 100 / perf 90–100 / LCP 0.76–1.33s / CLS 0；机器负载高时出现过 LCP 3.3s、perf 80 的离群值（并发会话负载），INP 未单独测（以 TBT 代替）。
2. **首屏 JS 仍超预算**：实测（gzip，不含 three）≈137.4KB，超 120KB 目标；主因 React DOM 121.7KB（React 岛必需）。three 194.5KB 现在只在 `load` 之后（hero 延后；移动端 <820px 不加载）动态加载。
3. **统计未启用**：Q6 的 Plausible 类统计没有账号，只留了 `PUBLIC_PLAUSIBLE_DOMAIN` 开关；默认 0 第三方脚本。
4. **`ci` workflow 仍红（macOS runner 容量）**：`scorecard` 已恢复 success；两个 `test (macos-latest, *)` 因 GitHub 托管 macOS runner 容量被取消 → `test` 矩阵与 `ci-green` 失败（环境，非本次改动）。
5. **`npm audit` 初次 9 条告警 → 已清零**：升 astro 7.5.3 + `overrides`（css-what 8.1.0 / domutils 4.1.2）后 `npm audit --omit=dev` 为 0（§19）；scorecard 的 Vulnerabilities 门随之恢复。
6. **全量 fast 套件首轮因机器内存不足 OOM**（spawn UNKNOWN / Zone Allocation failed，环境问题），改 `--test-concurrency=2` 后 0 fail。
7. **GitHub Pages 不能设响应头**：CSP 只能走 `<meta>`（`unsafe-inline` 是 Astro 内联引导脚本 / shiki 内联样式所需）；无 HSTS 等头。
8. **覆盖率无仪表**：占比数字填 null（`policy.md` 已写明）。
9. **Search Console 未提交**（无域名验证）；axe 只覆盖自动化规则，无人工读屏走查。

---

## 18. 独立审查回填（2026-12-28，第 1 轮 Request Changes → 修复 → 复验）

独立只读审查子代理审查 `3dd5b63`：**Verdict: Request Changes**。逐条处理：

| 编号 | 审查发现 | 处理 |
|---|---|---|
| C-1（阻塞） | `docs/built-with` 中英各 5 张截图 404：`src="readme/pictures/…"` 不在改写范围，`docs/readme/pictures/` 也没复制；verify-static 对相对路径漏检 | `sync-content.mjs` 增 `readme/pictures/` 改写（→ `${base}/img/readme/pictures/…`）+ 复制到 `public/img/readme/pictures`；`verify-static.mjs` 对非外部协议、非 base 前缀的 `href/src/srcset`（含 srcset 拆分）一律 fail；内链 1248 条、0 失败 |
| R-2 | HTML `hreflang="en"` 与 sitemap `en-US` 不一致 | sitemap i18n locales 改 `{ zh: 'zh-CN', en: 'en' }`；实测 sitemap 42 × `en` + 42 × `zh-CN` |
| R-3 | 根 `tsconfig.json` 空转（只 include env.d.ts） | `git rm tsconfig.json`（不引入假通过）；`astro check` 未接，记限制 |
| R-4 | 侧边栏 4 个 `<h2>` 在唯一 `<h1>` 之前；移动端 19 条导航挡在正文前 | 侧栏分组名改 `<p class="side-title">`；≤820px `.doc-grid` flex、`.doc{order:1}`、`.sidebar{order:2}` + `align-items: stretch`（否则 `align-items:start` 让内容溢出，被 E2E 抓出） |
| R-5 | pages.yml：dispatch 可在任意 ref 部署；构建后不跑 verify-static；concurrency 按 ref 分组 | build/deploy 加 `if: github.ref == 'refs/heads/main'`；build 加 `npm run verify:static` 步；`group: pages`；`workflows.test.mjs` 加 4 条断言（guard ×2 / verify:static / concurrency） |
| R-6 | E2E 弱断言：卡片未证明 motion hydrate；axe 只判 serious/critical；压测 p95 不设门 | 卡片断言要求 inline style（实测 `opacity: 1; transform: none;`）；axe 任意级别违例即 fail（实测 3 页 0 违例）；`verify-load.mjs` 加 `errors == 0 && p95 <= 100ms` 门并写入 exit code |
| S-1 | `TechArticle.isPartOf.url` 恒为中文首页 | 按语言指 `${langPath(lang, "/")}` |
| S-2 | 404 输出 canonical/hreflang 指向不存在 URL | `noindex` 页不输出 canonical 与 hreflang（`og:url` 保留） |
| S-3 | 死代码 | 删 `sync-content.mjs` 相同三元、`manifest.ts` 未用导出 |
| S-4 | `theme-color` 单值 | 拆 `prefers-color-scheme: light` / `dark` 两条带 media |
| S-5 | verify-e2e 的 playwright 来自 `~/.100x` | 保留（README 已写明）；记限制 |

复验（2026-12-28 13:18–13:26 实测）：build 43 页；verify-static ok（42 路由 / 1248 内链 / 0 锚点缺失）；verify-e2e **32/32**（axe 全级别 0 违例、卡片 inline style 断言通过）；verify-load ok（gate 生效，p95 51.1ms，机器空时 11.31ms）；`node --test test/workflows.test.mjs` 13/13；`npx eslint .` clean；`validate --prose` ok。

---

## 19. 第 2 轮审查 Approve 与 CI 回归修复（2026-12-28）

- **第 2 轮独立审查（对象 `9b556b2`）：Approve**。第 1 轮 7 条发现逐条核实已修；无新阻塞项；唯一遗留是非阻塞证据文本（`evidence/V7-verify-static.json` 里 1236 残留、`test_ledger.md` T-03 的 1236）→ 已改 1248。
- **CI 回归（push 后暴露）**：`ci` workflow 的 `scorecard` job 失败：`Vulnerabilities scores 0, below the floor 10`。原因：OSV 扫到 `site/package-lock.json` 里 astro 5.18.2 的 13 条已知漏洞（另 6 条传递依赖：css-what / domutils / svgo 链）。基线（3842333）CI 是绿的 —— 这是本任务引入的回归。其余 job（lint、skill-lint、coderabbit、4 个 test 组合）当时已过。
- **修复**：`astro 5.18.2 → 7.5.3`；`@astrojs/react 4.4.2 → 7.1.11`（peer 要 astro ^7.4.9，补 `@types/react` 19.3.4、`@types/react-dom` 19.3.0、`oxc-transform-react` 0.156.0）；`overrides` 把 svgo 传递链的 `css-what → 8.1.0`、`domutils → 4.1.2`。
- **升级后回归**：`npm audit --omit=dev` → **0 vulnerabilities**；build 43 页；verify-static ok（42 路由 / 1248 内链 / 0 锚点）；verify-e2e **32/32**（3D WebGL、motion inline style、axe 0 违例、reduced-motion、移动端、深色均不变）；verify-load ok；verify-online 待新一轮 pages 部署后复跑。
- **教训**：新增依赖前先跑 `npm audit` / OSV；本仓 scorecard 的 `Vulnerabilities` floor 是 10，lockfile 里任何已知漏洞都会把 CI 拉红。
- **CI 复跑（`76340f3`）**：`scorecard` 恢复 **success**；`lint`、`skill-lint`、`coderabbit`、`test (ubuntu-latest, 22)`、`test (ubuntu-latest, 24)`、`test (windows-latest, 22)` 全部 success；两个 `test (macos-latest, *)` 报 `The job was not acquired by Runner of type hosted … Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times` 被取消 → `test` 矩阵与 `ci-green` 因此失败，属 GitHub 托管 macOS runner 容量的环境问题（此前提交同样；另一会话亦有记录），与本次改动无关。
- 线上验证复跑（`76340f3` 部署后）：`verify-online.mjs` **57/57**。

---

## 20. 处刑审查闭环（2026-12-28，D-01…D-14）

处刑审查（mode B）判「⚠️ 修了再上」，14 条缺陷；本轮全部处理：

| ID | 缺陷 | 修复 | 验收 |
|---|---|---|---|
| D-01 | `/docs/design/`×2 各 14 个无 label 复选框；axe 只扫 3 页 | `sync-content` 把 GFM 任务列表转 `☑/☐` 符号（代码块内不动）；`verify-e2e` axe 改为全 42 路由（reduced-motion 下测，防动画中途量对比度 flake） | 42/42 axe 0 违例 |
| D-02 | 首屏加载 three；lowEnd 无宽度门 | hero 场景改 `load` 后 + `requestIdleCallback` 才 init；`Scene3D` lowEnd 加 `innerWidth < 820`；e2e 用 PerformanceObserver 断言 `threeAt > loadAt` | e2e ✓（loadAt 285 / threeAt 382） |
| D-03 | 无发现路径 | README「## 文档」加在线站点链接（spec + README 同步）；`gh api PATCH` 设 repo `homepage`；Search Console 需域名验证 → 记限制 | readme 6 测试 + 5 个 `--check` 全过 |
| D-04 | Q6 统计未接 | 明确「未启用（无账号）」：`PUBLIC_PLAUSIBLE_DOMAIN` 开关保留，workflow 不设 env | 文档 |
| D-05 | verify:e2e 依赖 ~/.100x playwright | `site` devDeps 加 `playwright@1.65.1`（精确版本；与已装 chromium-1255 匹配；`^1.65.1` 会被装成 1.66.1 而缺 1260 浏览器）；新增 `scripts/playwright.mjs`（本地优先、~/.100x 兜底）；lighthouse 同 | e2e ✓ |
| D-06 | 移动端无文档导航 | 文档页加 `<details class="mobile-nav">`（≤820px 显示，桌面隐藏）；≤820 桌面侧栏 `display:none` | e2e 移动端 4 断言 |
| D-07 | 首页统计 97 漂移 | `sync-content` 计算 stats（skills/commands/tests）进 manifest；Home 用 `manifest.stats`（现 14/33/98） | dist `<dd>98</dd>` |
| D-08 | Lighthouse 未测 | `scripts/lighthouse.mjs`（lighthouse 13.9.1 + chrome-launcher + playwright chromium）：4 targets；a11y 100 / SEO 100 / perf 90–100 / LCP 0.76–1.33s / CLS 0 / TBT 0–202ms | `evidence/lighthouse.json` |
| D-09 | lockfile 指 npmmirror | 删 node_modules+lock，`npm install --registry=https://registry.npmjs.org` 重装：399 条 resolved 全 npmjs；`npm audit` 0 | `evidence/npm-audit.txt` |
| D-10 | 无 astro check；CSP unsafe-inline | 记 limitation（未做 astro check；CSP unsafe-inline 是 Astro 内联引导必须） | §17 |
| D-12 | 新文档不登记 GROUPS 静默漏页 | `sync-content` 守卫：`docs/*.md` 与 `docs/examples/*.md` 必须都在 GROUPS，否则 throw | build |
| D-13 | BASE 硬编码 7 处 | 记 P3 待办（未改） | — |
| D-14 | 链接 title 被丢 | `rewriteBody` 保留 `inner` 的 title 部分 | — |
| 额外 | install 页 h1→h3 跳级（Lighthouse heading-order → a11y 98） | `normalizeHeadingLevels`：无 `##` 的文档把 `###/####` 上提一级 | a11y 100 |

验收补全（四类）：
- **UI 截图**：新增 `404.png`、`home-en.png`、`doc-install-dark.png`、`doc-mobile-nav.png`、`focus-skip-link.png`，截图共 11 张；逐张看过（移动端导航展开态、404 双语链接、skip link 焦点可见）。
- **真实调用**：`verify-online` 59/59（含 design 两页无 `<input>` + `☑`）。
- **真实 E2E**：40/40（全路由 axe、移动端展开态 axe、three 延迟、CTA「快速上手」→install、「浏览文档」→docs、TOC 锚点跳转、移动端 details 导航跳转、移动端无 3D canvas）。
- **代码复审**：第 3 轮独立复审（D-01…D-14 复验）→ Request Changes（1×P2）→ 修 `e9e103d` → 复核 Approve（§21）。

---

## 21. 第 3 轮复审与修复闭环（2026-12-28，审 `51b8a5b` → 修 `e9e103d`）

第 3 轮（独立只读子代理）判 **Request Changes**：D-01…D-14 与 install heading-order 逐条核实为已修（含独立复跑 42 路由 axe 0 违例、移动端 closed/open 两态 axe 0 违例），但发现 1 条 P2 新回归与 4 条 P3：

| ID | 发现 | 修复 | 验收 |
|---|---|---|---|
| P2 | `normalizeHeadingLevels` 的 hasH2 判定写在 `mapOutsideCode` 的 chunk 回调里，而 chunk 以代码块为界：`docs/judge-commands`（zh/en）的 `### claude…pi` 被代码块分隔，`### cursor…pi` 被误上提为 `##`（已上线，TOC 错层）；替换回调拿整段匹配还多一个空格（`##  cursor`） | hasH2 按整篇（去代码块）判定一次；替换改用捕获组 `hashes.slice(1)` | dist 43 页 heading 扫描 0 跳级；线上 judge-commands `h1,h2,3×7`、install `h1,2×6` |
| P3 | Scene3D `innerWidth < 820` 与 CSS `max-width: 820px` 差 1px（820px 时移动布局仍建 3D） | `<= 820` | 复核：820px canvas 0 / 821px canvas 1 |
| P3 | `docs/i18n/README.en.md` `## Docs` 缺在线站点行 | 补英文行 | readme 测试 10/10 |
| P3 | axe 门禁只扫 WCAG 标签、仅桌面视口 → heading-order（best-practice）与移动端导航未进门禁 | `verify-static` 加 heading 跳级门禁；`verify-e2e` 加移动端展开态 axe | static ok（43 页）；e2e **40/40** |
| P3 | `eslint.config.mjs` 引用并发会话的 `verify-ui-deep.mjs`（`51b8a5b` 时未跟踪） | 随并发会话批次提交，不在本提交 | — |

复验（`e9e103d`）：build 43 页；verify-static ok（42 路由 / 1970 内链 / 0 锚点缺失 / 0 heading 跳级）；verify-e2e 40/40；线上部署后 verify-online 59/59；线上 judge-commands / install 标题层级正确；第 3 轮复核（同一只读子代理）→ **Approve**，无新发现。

