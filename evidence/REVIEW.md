# 独立审查记录（v0.2.1 台账/README 源批次）

审查者：只读审查子代理（Explore），2026-12-28。审查对象：本批次工作区改动（lib/verify.mjs、lib/mutate.mjs、test/verify.test.mjs、verify/watchdog-gate.check.mjs、test/readme-spec.test.mjs、readme.spec.json 对齐、claims/CONTRIBUTING、ledger/history）。

## Round 1 — Verdict: Request Changes（无 Blocking）

Critical：无。

Required：
1. Windows PATH：`shellInvocation` 不应用 `withToolsOnPath`（那块逻辑在 `spawnShell` 里）；从 PowerShell/cmd 启动时 Git 的 `tee/cat/sleep` 不在 PATH → `| tee` 之类 row 命令会 exit 127。
2. `readme.spec.json` 的 5 个非 markdown block（skyline / asked / needed / cook route / receipt+norules / star）仍是英文；`dir` 仍指 `docs/img/readme`（英文图），不是中文 README 的 `docs/img/readme/zh`。

Suggestions（择要）：cmd fallback 时 `requireSh` / NO_SH 提示；`windowsHide`；`test/readme-spec.test.mjs` 加 `named.size > 20` 下限；`test/readme-links.test.mjs` 里 “English README” 旧措辞（pre-existing）；timeout 只杀直接子进程（pre-existing）。

## Round 1 修复

1. `lib/proc.mjs` 导出 `shellEnv(file, env)`（Windows 非 cmd 的 shell：sh 所在目录前置到 PATH）；`spawnShell` 改用它；`lib/verify.mjs` `runRow` 与 `lib/mutate.mjs` `runCommand` 传 `shellEnv(shell.file, commandEnv())` 并设 `windowsHide: true`。`test/verify.test.mjs`：sh 测试加 skip（无 sh 的机器），新增 shellEnv 断言。
2. `readme.spec.json`：五个 component/row block 的文案按 README 中文 alt 文本翻译；`dir` 改 `docs/img/readme/zh`。`test/readme-spec.test.mjs` 增两条：所有 markdown block（`{{release}}` 代入 version 后）原样出现在 README.md；component/row props 的 CJK 文本全在 README.md 里。
3. 覆盖这些文件的行重新 `verify run` + `verify sync`（16 条本机 + 13 条 lifecycle 在 WSL），`verify status` exit 0。

## Round 2 — Verdict: Approve（无 Critical / 无 Required）

复验确认：`shellEnv` 修复 Windows sh PATH（干净 PATH 下 `sh -c 'echo hi | tee /dev/null'` 修复前 exit 127、修复后 0）；`spawnShell` 重构对 proof/morning-server/review-run 行为不变；spec `dir=docs/img/readme/zh`、5 个 component/row block 中文、29 个 markdown block（{{release}} 代入后）原样在 README、37 个 CJK 叶全在 README、14 个 zh SVG 存在；guards 为真测试。跑过：verify/readme 等测试 44/44 + readme 7/7；verify status exit 0（110 holds + 4 waived）；validate ok；trust-badges / readme-message --check 0；watchdog-gate gate 0；ESLint clean。

Round 2 之后的低优先级建议（已顺手处理）：
- `test/verify.test.mjs` shellEnv 测试：Windows 分支先断言 cmd.exe；只有 findSh() 找到 shell 才断言 PATH 前置；非 Windows 才断言 env 原样。
- `test/readme-spec.test.mjs`：另断言每个 `title`/`text`/`label` 叶都含 CJK（防英文残留）。
- 未处理（不阻塞）：`runRow` 在无 sh 的 Windows 上仍静默回退 cmd.exe（建议 requireSh/NO_SH 提示）；块匹配是子串级别。记录在案。

---

## 处刑审查修复复验（2026-12-28，第二轮）

审查者：只读审查子代理（general-purpose）。对象：处刑审查 D-01..D-04 的修复 + UI 深审证据（`evidence/D-FIX.json`、`evidence/ui-deep-review.*`）。

### Round 1 — Verdict: Request Changes

- blocking：`verify status` exit 1 —— `test/verify.test.mjs` 改写后 `ledger-states` 变 stale（修：重跑 + `verify sync`，7 行）。
- required：Windows 上 `taskkill /T` 杀不到 MSYS sh 的 `&` 子 shell（限制记入 D-FIX / workflow_status / §0.6）；测试改成 sh→node 子进程形态（137.42 命令行标记）。
- required：POSIX `detached` 后 Ctrl+C 不到子进程 —— `runRow` 加 SIGINT/SIGTERM 转发（killTree + exit 130）与 2 s 后组 SIGKILL 兜底。
- required：计数漂移（P1-002 / P2-003 / P1-001 / guide §0.6 仍是 5 / 24 / 15）—— 改 6 / 25 / 16；全量 1278 / 1270（462 s），fast 1278 / 1225（412 s）。
- suggestion：`grep -c 待执行` 自引用 —— 改措辞后 0；"可交互元素" 措辞 —— 改 "可见链接"。

### Round 2 — Verdict: Approve

复验：`verify status` exit 0（110 holds + 4 waived）；`node --test test/readme-spec.test.mjs` 6/6；timeout test 通过（node 子进程 137.42 标记）；`runRow` SIGINT/SIGTERM 注册与注销、2 s 后组 SIGKILL 兜底；P1-001/P1-002/P2-003、test_ledger、guide §0.6、workflow_status 计数一致（6 / 16 / 1278 / 1270）；`grep -c 待执行` 0；Windows MSYS 子 shell 限制已记；"可见链接" 措辞已改。唯一 suggestion：ui-deep-review.json 无 commit 字段（已补 `deployCommit: e9e103d`）。
