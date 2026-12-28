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
