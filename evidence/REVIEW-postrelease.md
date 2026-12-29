# 独立审查记录：v0.2.2 之后（08bd35a..HEAD）

审查者：只读审查子代理（Explore），2026-12-29。范围：`08bd35a..HEAD`（v0.2.2 发布、P2-1/P2-2 证据、D-01 install URL 修复、docs/evidence/verify 台账）。
主控据此修复后请其复验；本轮记录只写事实与结论。

## Round 1 — Verdict: Request Changes（无 Critical / Blocking）

核验通过（节选）：`curl -sI -L` 钉住 URL 200 / 690986 B，流 sha256 = `9403f542…` 与 install 页一致（DeadInternetStudios 404）；`node --test test/install-pin.test.mjs` 9/9、`test/workflows.test.mjs` 14/14；`verify status` exit 0（110 holds + 4 waived，无 hand note），110 个 red 全工具生成且 digest 完整；`verify/mutation` 重算 111 报告 / planted 3223 / killed 1446 / 99 独立测量 / 1434/2863=50.1%；`verify/history.tsv` 前 1928 字节为前缀（只增）；版本一致（package、lock、7 manifest、14 skill、release.svg）；无密钥；CI diff 只有 macOS 矩阵删除且 `workflows.test` 已改写为断言新形状。

Critical（Blocking）：无。

Required：
1. `docs/install.md:83` / `docs/install.en.md:83` 写「手动构建的发布包没有这类证明。0.1.3 及更早的所有发布包都是如此」——但钉住的 v0.2.2 也是手工构建、无 attestation（`evidence/V19-release.json:12`）。两页应写明 v0.2.2 也手工构建（无 attestation，只用校验和）。
2. 悬空指针：`evidence/V20-postrelease.json` 与 `workflow_status.md` 写「见 `evidence/REVIEW-postrelease.md`」，但文件不存在（本文件即补）。
3. `.agent/memory/decisions.md:26` 仍写「未 triage 的 72 个」。
4. `known-issues.md:28` 与 `:40` 矛盾（还写剩 20 条手写 red）；`known-issues.md:3` 与 `decisions.md:3` 还写「最近更新 2026-12-28」；`project_specs.md:8` 基线还写 3842333。

Suggestions（采纳情况）：
- `install-pin` 测试补 `--signer-workflow lza6/...` 断言（采纳，见 Round 2）。
- `README.md:22` / `docs/i18n/README.en.md:22` 的 release 徽章链到 `DeadInternetStudios/.../releases`（该处无 v0.2.2）——记账，非下载 URL；后续可改 `scripts/trust-badges.mjs`。
- `workflow_status.md` D-06 证据栏「—」： memoir / `~/.claude/skills` 在 repo 外，不可在 repo 内审。
- macOS 从 CI 矩阵移除是全事件覆盖损失（Q3 已定，不算缺陷）。

## Round 2 — Verdict: Approve

复验 `457f0e1`（7 文件，32 插入）：Round 1 的 4 条 Required 与 `--signer-workflow` 建议全部核实已修，无新缺陷；实际重跑 `node --test test/install-pin.test.mjs` 9/9；抽查线上 `/docs/install/` 200 且含新句子（「本页钉住的 0.2.2 也如此…」）。

Suggestions（未阻塞）：两页在把 0.2.2 加进手工构建集合后仍写「通常报 HTTP 404 错误」——0.2.2 的失败是"找不到证明"而非 404；有 usually 兜着，可日后改准。
