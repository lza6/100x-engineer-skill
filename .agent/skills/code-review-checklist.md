# code-review-checklist.md — 独立代码审查清单

## 适用场景
- 任何交付前的独立审查（reviewer 子代理，只读）或自查。
- 被 Review 打回后确认修复是否真的关闭。

## 前置读取
- 待审 commit 的 diff（`git show --stat <sha>` / `git diff <from>..<to>`）；`workflow_status.md` 验收表；上一轮审查结论。

## 审查维度（逐项，有罪推定）
1. **需求完整性**：验收标准每条都有实现与证据；没有「宣称完成但没运行」。
2. **正确性**：边界（空/异常/缺省）、错误路径、状态一致性；改写逻辑是否误伤其它输入。
3. **回归**：改 A 是否破坏 B（如 heading 规范化修改影响了 judge-commands 这类含代码块文档）。
4. **测试真伪**：断言能证伪吗？有没有抽样冒充全站？有没有「打印了但不失败」的检查？
5. **可访问性**：axe 全路由？best-practice（heading-order）有静态门禁？移动端状态覆盖？
6. **安全**：CSP、第三方脚本、workflow 权限（workflow 级 read、deploy 才 write）、action SHA 固定、无密钥。
7. **兼容性**：Node 版本、Windows/macOS/Linux 路径、playwright 版本钉死。
8. **文档一致**：README/docs/计划书与真实行为一致；数字（计数、链接数）与实际匹配。
9. **结构质量**：无 dead code、无过度抽象、注释只说「为什么」。

## 输出格式（固定）
```markdown
## Summary
[BLUF：整体评估，有多严重]

## Critical Issues (Blocking)
## Required Changes
## Suggestions
## Verdict
Request Changes | Needs Discussion | Approve
```
每条发现带 `file:line`、证据、复现方式、严重级（P0/P1/P2/P3 或 Blocking/Required/Suggestion）。

## 验收标准
- 有未关闭 P1 不得判 Approve；Approve = 严格审查后未发现阻塞问题，不是「完美」。
- 复验只认原触发路径重跑；最多 3 轮，超轮记录未解决项。

## 证据要求
- 审查记录写 `evidence/V8-review.json` 或评审报告；修复映射到 commit sha。

## 回滚方式
- 审查本身只读；不适用。修复回滚见 `incident-rollback.md`。

## 常见坑（本仓真实案例）
- 「axe 只扫 3 页」= 抽样冒充全站；「首屏不加载 3D 写在规范里但实现是首屏加载」= 写了没测。
- `normalizeHeadingLevels` 的分段判定把 `### cursor…pi` 误上提 `##`——修复引入的新回归，只有全量产物扫描/线下抓出。
- 证据里残留旧数字（1236 vs 1248）也属「缺失实」。
