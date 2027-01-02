# 100x 文档站

`100x-engineer-skill` 的中英双语文档展示站：Astro 7 + React 岛（motion）+ three.js 3D 区域，部署在 GitHub Pages 项目页。

- 线上地址：https://lza6.github.io/100x-engineer-skill/
- 中文：`/`、`/docs/`；英文：`/en/`、`/en/docs/`
- 42 条路由：2 个首页 + 2 个文档索引 + 19 篇文档 × 2 语言；另有 `404.html`

## 本地命令

```bash
cd site
npm install
npm run dev        # 先同步内容，再起 dev 服务器
npm run build      # 同步内容 + 静态构建 + llms.txt/逐页 .md 到 dist/
npm run preview    # 预览 dist
```

验证（先 `npm run build`）：

```bash
node scripts/verify-static.mjs   # 路由、title/canonical/hreflang/OG/JSON-LD、站内链接与锚点
node scripts/verify-e2e.mjs      # Playwright：双语、3D 延迟、CTA/TOC、移动端导航、全 42 路由 axe
node scripts/verify-load.mjs     # 本地压测（127.0.0.1，20 并发 5 秒）
node scripts/lighthouse.mjs      # Lighthouse：home/doc × desktop/mobile（a11y/SEO ≥95 门）
```

`playwright@1.65.1` 在 `devDependencies`（精确版本，对应已装的 chromium-1255）；装不到时 `scripts/playwright.mjs` 回退用 `~/.100x/node_modules` 的 Playwright。

## 内容从哪里来

`scripts/sync-content.mjs` 在构建前把 `docs/*.md`、`docs/*.en.md`、`docs/examples/*.md` 转成 `src/content/docs/{zh,en}/` 内容集合并把 `docs/img` 复制到 `public/img`：

- 首行 `# 标题` 进 frontmatter，页面自己渲染唯一 `<h1>`
- `.md` 互链改写成站内路由；指向其它仓库文件的链接改写成 GitHub blob
- `img/...` 资源路径加 `/100x-engineer-skill/` 前缀
- GFM 任务列表 `- [x]` 转成 `☑`/`☐` 符号（Astro 会把复选框渲染成无 label 的 `<input>`）
- 没有 `##` 的文档把 `###`/`####` 上提一级（避免 h1→h3 的 heading-order 告警）
- 生成 `src/generated/manifest.json`（stats + 分组、标题、描述）给首页与侧边栏用；`docs/*.md` 未登记进 `GROUPS` 会直接报错

新增一篇文档：在 `docs/` 放 `xxx.md` 与 `xxx.en.md`，在 `scripts/sync-content.mjs` 的 `GROUPS` 与 `DESCRIPTIONS` 登记，重建即可。

`scripts/generate-llms.mjs` 在 `astro build` 之后运行，把同一批内容写成机器可读副本：`dist/llms.txt`（按分组列出中英全部文档的链接与描述）与逐页 Markdown（`dist/docs/<slug>.md`、`dist/en/docs/<slug>.md`，页首是文档标题，正文取自内容集合、去掉 frontmatter）。链接指向的地址就是这些文件在站点上的 URL。

## 结构

```
site/
  astro.config.mjs          # site/base/i18n/sitemap/shiki
  scripts/
    sync-content.mjs        # docs -> src/content + manifest + public/img
    generate-llms.mjs       # dist/llms.txt + 逐页 .md（构建最后一步）
    verify-static.mjs       # 构建产物静态断言
    verify-e2e.mjs          # Playwright E2E
    verify-load.mjs         # 本地压测
  src/
    content.config.ts       # docs 集合 schema
    lib/site.ts             # base / 绝对 URL / 语言路径
    lib/manifest.ts         # manifest 读取
    styles/global.css       # tokens（明/暗）+ 布局 + prose
    layouts/BaseLayout.astro# head（canonical/hreflang/OG/JSON-LD）、header/footer、ClientRouter
    components/
      Header.astro Footer.astro DocsSidebar.astro
      DocPage.astro DocsIndex.astro Home.astro
      Scene3D.tsx           # three.js 3D 区域（hero / pipeline / docs）
      FeatureCards.tsx      # motion 岛（whileInView 入场 + reduced-motion 降级）
    pages/
      index.astro en/index.astro
      docs/index.astro docs/[...slug].astro
      en/docs/index.astro en/docs/[...slug].astro
      404.astro
  public/robots.txt
```

## 设计 token

`src/styles/global.css` 的 `:root` 变量，浅色 / 深色两套（`prefers-color-scheme`）。口径沿用 `skills/100x/references/looks.md`：ink/bg ≥ 10:1、mute ≥ 4.5:1、accent ≥ 3:1；正文 ≥ 4.5:1。

| token | 浅色 | 深色 |
|---|---|---|
| bg | `#f5f2ea` | `#0b1220` |
| panel | `#ffffff` | `#142238` |
| ink | `#12233c` | `#e8eef8` |
| mute | `#4e5d73` | `#8fa3bf` |
| accent | `#7a5600` | `#d4a72c` |
| signal | `#1f7a4d` | `#4ade80` |

## 动效与 3D

- Framer Motion（`motion/react`）只在 React 岛 `FeatureCards.tsx` 里用：`whileInView` 入场 300ms / 偏移 14px，`once`，阈值 0.2；`useReducedMotion` 时渲染普通卡片。
- 3D 区域 3 处：首页 hero 粒子场、首页 pipeline 环节点、文档索引页线框堆。全部 `IntersectionObserver` + 动态 `import("three")` 懒加载；同一时刻只跑一个。
- 降级：`prefers-reduced-motion: reduce` 或低性能设备（`hardwareConcurrency ≤ 2`、`deviceMemory ≤ 2`、`saveData`）→ 不建 WebGL 上下文，保留静态渐变背景（`.scene--*`）；DPR 上限 2。
- 页面转场：`<ClientRouter />`；`prefers-reduced-motion` 下 CSS 关闭 view-transition 动画。

## 安全

- CSP 走 `<meta http-equiv="Content-Security-Policy">`（GitHub Pages 不能设响应头）：`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`。`unsafe-inline` 是 Astro 岛内联引导脚本与 shiki 内联样式所需。
- 统计：默认不加载任何第三方脚本；设置 `PUBLIC_PLAUSIBLE_DOMAIN=<domain>` 时才注入 `https://plausible.io/js/script.js` 并把该域加进 `script-src` / `connect-src`。
- 无表单、无用户输入、无服务端；外链一律 `rel="noopener noreferrer"`。

## 部署

`.github/workflows/pages.yml`：push 到 `main` 时在 `site/` 里 `npm ci && npm run build`，随后跑 `verify:static` 和 `verify:e2e`（先 `npx playwright install --with-deps chromium`；任一失败就不上传不部署），用 `actions/upload-pages-artifact` + `actions/deploy-pages` 发布到 GitHub Pages（`base` = `/100x-engineer-skill`）。所有 action 固定在 commit SHA，工作流级权限只有 `contents: read`，deploy job 才拿 `pages: write` + `id-token: write`。
