# high-concurrency-checklist.md — 高并发 / 性能 / 安全 / 可观测性检查清单

## 适用场景
- 有人问「扛得住吗」「压测一下」「上量会不会挂」。
- 大改资源体积、换主机、加服务端之前。

## 前置读取
- `.agent/memory/optimization-log.md`（基线数字）；`site/scripts/verify-load.mjs`；`site/scripts/lighthouse.mjs`。

## 本仓库的形态（先看这里，别硬套）
`100x-engineer-skill` = **CLI 工具包 + GitHub Pages 静态站**：
- 没有服务端进程、没有数据库、没有队列/缓存/Redis/连接池/鉴权中心。
- 并发量由 GitHub Pages（CDN）承受，本仓库无法调它的限流/缓存/复制。
- 资源并发 = 每个访问者拉静态文件的并发；能优化的只有「文件体积与数量」。

## 适用项（已做 / 要做）
| 项 | 现状 | 检查 |
|---|---|---|
| 压测（本地静态） | 20 并发×5s：errors 0，p95 11.31–51.1ms（机器忙时），gate ok | `cd site && node scripts/verify-load.mjs`；看 exit code |
| 首屏 JS 预算 | 10 文件 / ~1.31MB 原始（~137.4KB gz，超 120KB 预算） | `verify-e2e` 的 `perf:` 行 |
| 3D 延迟 | three 仅 load+idle 后加载；<820px 不建；同时 ≤1 个 WebGL 场景 | verify-e2e 断言 `threeAt > loadAt` |
| CWV | Lighthouse LCP 0.76–1.33s、CLS 0、TBT 0–202ms（负载时 LCP 波动到 3.3s） | `node scripts/lighthouse.mjs` |
| 依赖漏洞 | npm audit 0；scorecard Vulnerabilities gate 绿（floor 10） | `npm audit --omit=dev` |
| 安全头 | CSP `<meta>`（`unsafe-inline` 必须）；无第三方脚本；Pages 无自定义响应头 | `site/src/layouts/BaseLayout.astro` |
| CI 并发 | `concurrency: group: pages`，不取消进行中部署 | `.github/workflows/pages.yml` |
| 可观测性 | GitHub Actions 运行结果 + Lighthouse JSON + 压测 txt + verify-online；无运行时埋点（无服务端） | `evidence/` |

## 不适用项（写明原因，不硬做）
- 限流 / 熔断 / 降级 / 健康检查 / 熔断：无自建服务端，Pages 托管。
- 缓存（Redis/HTTP 缓存头）/ CDN 配置 / 数据库复制 / 分片 / 消息队列 / 连接池 / 慢查询 / 索引：无数据库、无后端。
- 防穿透 / 防重放 / 幂等：无写接口。

## 验收标准
- 适用项都给出数字（QPS/p95/bytes/LCP）与命令；不适用项有理由。
- 任何「加服务端 / 加埋点」的建议必须带成本与回滚，不默认采纳。

## 证据要求
- `evidence/verify-load.txt`、`evidence/lighthouse.json`、`evidence/verify-e2e.txt`（perf 行）。

## 回滚方式
- 压测只打本地 `site/dist`，不影响线上；配置变更 revert 即可。

## 常见坑
- 别打线上 Pages 压测（共享基础设施，不在授权范围）。
- 本机负载高时 p95 会差 5 倍，记录时要写条件。
- 「首屏 JS 超预算」是已知取舍（React DOM），不是 bug；改它要动架构（去 React 岛），属 v0.3 级决策。
