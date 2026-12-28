# add-new-feature.md — 新增功能 / 页面 / 组件

## 适用场景
- 给 `site/` 加页面、组件、交互、3D/动效。
- 给仓库脚本 / 校验 / 命令加新能力。
- 改已有页面行为（改样式、改导航、改文案结构）。

## 前置读取
- `.agent/memory/` 全套（尤其 `tested-scope.md`、`decisions.md`、`known-issues.md`）。
- 待改文件 + 其调用方 + 其测试；`site/scripts/sync-content.mjs`、`verify-*.mjs` 的相关段落。
- `docs/archive/plans/20261228/VIBE_UIUX_Framer_SEO_执行指南_v1.0_2026-12-28.md` 的视觉/动效/SEO 约定（§12–§14）。

## 步骤
1. **想清楚成功标准**：写下 2–4 条可验证断言（如「CTA 点击落到 /docs/install/」「threeAt > loadAt」）。
2. **先写/改断言**：`verify-static`/`verify-e2e`/`verify-online` 或 `test/*.test.mjs` 加检查；确认当前是红的。
3. **实现**：复用现有组件与 tokens（`global.css` 的 CSS 变量）；不改无关代码；不引入新依赖（非加不可时记录理由与版本）。
4. **本地验证**：`cd site && npm run build && node scripts/verify-static.mjs && node scripts/verify-e2e.mjs`；改样式看一眼截图（`evidence/screenshots/`，尤其是 mobile/深色）。
5. **可访问性**：新交互必须能被键盘到达；新图标/按钮有可读名称；颜色走对比度 ≥ AA；动效尊重 `prefers-reduced-motion`。
6. **文档**：`site/README.md` / `docs/*.md` 行为变化要同步；README 改动过 readme-spec。
7. **证据**：更新 evidence JSON、台账、`workflow_status.md`。

## 验收标准
- 新断言从红变绿；既有断言不回归（static ok / e2e 全过 / online 全过）。
- 截图复核通过（桌面 + 移动端 + 深色）。
- `npm audit` 不新增漏洞；eslint 0 错。

## 证据要求
- 运行命令 + 输出摘要；截图；evidence 文件；commit sha。

## 回滚方式
- 单 commit → `git revert <sha>`；涉及 Pages 的 push 后验证 `verify-online`。

## 常见坑
- **按代码块分段的回调里做文档级判定**（`mapOutsideCode`）：会把跨代码块的 `###` 误上提 → 判定按整篇（去代码块）做一次（`e9e103d` 事故）。
- 标题层级跳级（h1→h3）Lighthouse 扣分 → 现在 `verify-static` 有跳级门禁。
- `.wrap` 的水平 padding 会被 `padding: X 0` 简写覆盖 → 用 `padding-top/bottom`。
- `locator('.sidebar a[aria-current]')` 命中 2 个（details 里复制了一份）→ 用 `.doc-grid > .sidebar`。
- 移动端 ≤820px：侧栏隐藏，导航靠 `<details class="mobile-nav">`；3D 门是 `<= 820`。
- 动画中的元素会干扰 axe 对比度测量 → `emulateMedia({ reducedMotion: 'reduce' })`。
