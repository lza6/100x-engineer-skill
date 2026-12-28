# policy.md — VIBE UI/UX 文档站任务的操作规则

适用范围：`100x-engineer-skill` 的 README + docs 展示面（`site/`，Astro 双语站）从 P1 到 P6 的全部工作。
生效日期：2026-12-28。

## 数字门禁

- 路由覆盖：42 条页面路由（`/`、`/en/`、`/docs/`、`/en/docs/`、19 篇文档 × 2 语言）100% 被 `site/scripts/verify-static.mjs` 断言；`404.html`、`robots.txt`、`sitemap-index.xml`、`sitemap-0.xml` 同样断言。
- 站内链接：构建产物里全部站内 `href/src` 必须可达；失效链接 = 0；锚点缺失 = 0（基线实测 1236 条内链）。
- E2E：`site/scripts/verify-e2e.mjs` 32 项断言全部通过（中/英首页、文档索引、文档页、语言切换、404、3D 挂载、reduced-motion 降级、移动端 390px 无溢出 + 侧边距、深色主题、首 Tab 到 skip link、控制台零错误、axe 首页/文档页/英文首页 serious+critical = 0）。
- 单元/集成口径：静态站无业务逻辑单元；以静态断言 + E2E + 构建作为等价门禁，全部通过 = 通过。
- 压测：本地 127.0.0.1，20 并发 × 5 秒；验errors = 0 且 p95 ≤ 100ms。
- 付费 API：0 次（本任务不涉及，禁止调用）。
- Lighthouse：未运行（记录在 limitations）；a11y / SEO 用 axe + 静态断言替代。
- Core Web Vitals 目标：LCP ≤ 2.5s、CLS ≤ 0.1、INP ≤ 200ms。
- 首屏 JS 实测（gzip，不含 three）：React DOM 121.7KB + Scene3D 2.1KB + ClientRouter 5.9KB + index 7.7KB ≈ 137.4KB；three 动态 chunk 194.5KB 仅 3D 启用时加载；motion chunk 42.9KB 滚动到卡片时加载。**超出 120KB 初始预算，取舍见 limitations**。
- 对比度：ink/bg ≥ 10:1、mute/bg ≥ 4.5:1、accent/bg ≥ 3:1（`looks.md` 口径），正文 ≥ 4.5:1。
- 3D：3 个区域（hero / pipeline / docs 索引），全部 `IntersectionObserver` + 动态 import；同时活跃 WebGL 上下文 ≤ 1；`prefers-reduced-motion` 或低性能设备整站不建 WebGL 上下文。

## 任务分级

- P0 阻塞：构建失败、页面 404、双语路由断、部署失败、证据伪造。
- P1 高：SEO 技术项缺失（canonical / hreflang / sitemap / JSON-LD）、子路径链接 404、reduced-motion 失效、3D 阻塞首屏。
- P2 中：文案 / 体验 / 文档缺口。
- P3 增强：长期建议，只记录不阻塞交付。

## 审查门禁

- 独立 reviewer Verdict = Approve 才能标 Done；最多 3 轮，未清问题写进 `workflow_status.md`。

## 证据门禁

- 没跑过命令不写「通过」；`evidence/*.json` 只填实际执行结果；静态阅读不写成运行验证；mock 不写成真实集成。
- 不写 token、密钥、个人隐私。

## 版本控制

- 用户 2026-12-28 显式授权：可提交并推送 `main`（禁止 force push）、可建 tag / release。
- 只暂存本任务文件；不碰其它会话的 `docs/计划书/`、`tasks/`、`project_specs.md`、`.ignore`、`.gitignore` 改动。

---

# policy.md — v0.2.1 台账/README 源批次（另会话，2026-12-28）

## 数字门禁

| 门禁 | 数值 |
|---|---|
| `npm run test:fast` | 0 failed（skip ≤ 53） |
| `npm test` | 0 failed |
| `node bin/100x.mjs validate --prose` | exit 0 |
| 9 项只读校验（stamp / build-claude-plugin / vendor-companions / skill-lint / harnesses-docs / readme-message / trust-badges / readme-tidy / social-card 的 `--check`） | 每项 exit 0 |
| `node bin/100x.mjs verify status` | exit 0；stale = 0；broken = 0 |
| `npm run lint` | exit 0；error = 0 |
| `node scripts/readme-diagrams.mjs` + `git diff --exit-code docs/img/diagrams` | exit 0，无 diff |

- 覆盖率：本仓 `node --test` 不带覆盖率仪表，不宣称覆盖率（证据里填 null）。
- 付费 API：0 次（本项目没有付费 API）。

## 任务分级

- P0：构建/启动失败、核心链路不可用、数据损坏、安全漏洞。
- P1：主要缺陷、证据链失效、契约错误。
- P2：一致性、文档、测试缺口。
- P3：增强、长期演进。

## 审查门禁

- 任务标 Done 需要：本轮真实命令通过 + `evidence/<task_id>.json` 存在 + 独立只读复查无阻塞项；最多 3 轮。

## 证据门禁

- 没有真实执行过的命令不得写「通过」；不得伪造 exit code、输出、覆盖率。
- 每条「通过」须有：命令、exit code、输出摘要。

## 版本控制

- 只 stage 本批次改动的文件；不 stage 并发会话的未提交文件（`site/` 之外的 `test/workflows.test.mjs` 已由其提交）。
- 禁止 force push；禁止改写已发布历史；本地门禁通过后才 commit 并 push 到 `origin main`。
- 不打 tag、不发布 release、不部署（见 workflow_status.md 的边界）。
