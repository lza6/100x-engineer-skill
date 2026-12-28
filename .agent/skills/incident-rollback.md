# incident-rollback.md — 故障回滚 SOP

## 适用场景
- 线上站点故障（页面 404/错版/坏样式/线上 59 项不过）、CI 误伤、依赖漏洞突发。
- 需要把 `main` 或站点退回到上一个可用状态。

## 前置读取
- `git log --oneline -10`；`gh run list --workflow pages --limit 5`。
- `.agent/memory/known-issues.md`（先确认是不是已知环境问题，比如 macOS runner）。

## 站点（GitHub Pages，静态）回滚步骤
1. 定界：`cd site && node scripts/verify-online.mjs` 看哪几项红；对照 `evidence/verify-online.txt`。
2. 找最后一个绿色 commit：`git log --oneline origin/main`；对应 pages run success。
3. `git revert <bad-sha>`（可多个，按新→旧 revert）→ `git push origin main`（**禁 force push**）。
4. 等 pages workflow：`gh run list --workflow pages --limit 3` 直到 success（~1–3 分钟）。
5. 复验：`node scripts/verify-online.mjs` → 59/59；抽看 `index.html` 的 title/h1。
6. 记录：`workflow_status.md` 验证日志 + `evidence/` JSON（改了什么、为什么、revert sha）。

> 备选（不建议）：紧急 `git reset --hard <good>` + force push —— 被规则禁止；一律 revert。

## npm 包 / CLI 回滚
- 已发版本不撤：发新 patch 版本或 `npm deprecate`；`release.yml` 产物按 SHA 钉。
- 本地安装回滚：`100x` 安装命令里的 pin 版本（`docs/install.md`）。

## 依赖漏洞突发（如 scorecard 红）
1. `npm audit --omit=dev --registry=https://registry.npmjs.org` 看 path；
2. 优先升直接依赖（如 astro 7.5.3）或 `overrides`；
3. `rm -rf node_modules package-lock.json && npm install --registry=https://registry.npmjs.org` 重装（否则 lock 还钉旧 registry）；
4. 复验：build → static → e2e → online；记录进 `evidence/`。

## 验收标准
- 线上 59/59（或故障对应的检查全绿）；`git log` 有 revert 记录；无 force push。

## 证据要求
- 故障现象、定位命令、revert sha、pages run id、verify-online 输出、耗时。

## 常见坑
- 回滚后第一次 `verify-online` 可能打到 CDN 旧缓存：等 30–60s 再跑。
- `git revert` 合并提交要 `-m 1`；revert 冲突时手工解，别 reset。
- 只回滚站点不要动并发会话的提交。
