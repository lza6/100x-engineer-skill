# P3A — install 边界只读自查（对照 hyperresearch 三则安装器教训）

只读审查 `lib/install.mjs`、`lib/commands/install.mjs`、`lib/package-copy.mjs`、`lib/install-record.mjs`，回答三个问题。对照物：hyperresearch CHANGELOG 0.13.1–0.13.3 的三则安装器边界修复（#206 prune 删掉用户自建的 `hyperresearch-*` 目录；0.13.1 home 安装把 Stop hook 写进用户级 `.codex/hooks.json`；#155 `install <path>` 对不存在路径静默新建空 vault）。

## Q1：uninstall 会不会删用户自建/编辑过的技能目录？

**不会。** 删除完全由 install manifest 驱动 + 删除前状态校验：

- **links**（`lib/install.mjs:417-431`）：只删「记录在 manifest 里、且此刻 `linkStatus` 仍为 `ok`（仍指向记录的 target）」的链接；用户改过指向或换成真实目录的一律 `kept`（"was changed after the install and was left alone"）。被 `--force` 替换过的链接记录有 `replaced`，卸载时恢复用户原来的链接（`lib/install.mjs:426`）。
- **copies**（`lib/install.mjs:432-453`）：拷贝记录带 `copyHash`；卸载时 hash 不一致（用户编辑过）→ `kept`（"you edited it after the install, so it stays"）。且 `copySkill` 显式不记录「内容相同但不是本次装的」目录（`lib/install.mjs:292-299`："An identical folder someone else put there (npx skills add, a teammate's commit) is theirs, and recording it would let uninstall delete it."）——这正是 hyperresearch #206 那类「按名字猜归属」的反面：归属只认 manifest，不认前缀。
- **files**（`lib/install.mjs:454-464`）：sha256 与记录不符 → `kept`（"you edited it, so it stays"）。
- **dirs**（`lib/install.mjs:472-482`）：非空目录不删（"still holds your data or other tools"）。
- 安装侧的 stale-link 清理（`lib/install.mjs:380-392`）也只动 manifest 里记录过的链接，且只在其 target 已不在 repo 时才删并恢复原链接。

## Q2：install 会写哪些全局路径？会不会碰 hooks / 别的工具的配置？

写入面全集（`install()`，`lib/install.mjs:184-407`）：

| 路径 | 内容 | 写入保护 |
|---|---|---|
| `~/.100x/`（`--home` 可改） | manifest、`bin/100x(.cmd)`、`repo`（仓库路径一行）、`config.json`、`profile.md`、package copy | `config.json`/`profile.md` 为 `overwrite:false`（已存在即 kept，`lib/install.mjs:329-331`）；`file()` 遇 symlink 不写穿（266）、内容不同且 `!overwrite` 不写（276-279） |
| `~/.local/bin/`（`--bin-dir` 可改） | `100x` launcher | 同上 |
| `~/.agents/skills/`（`--skills` 可改） | 每个技能的链接 | `blocked`/`elsewhere` 不 force 不动（229-236） |
| `--also <app>` 的 app skills 目录、`--also-dir` 目录 | 链接 | 同上 |
| `--project <dir>` 的 `<dir>/.agents/skills`（+ `--project-apps` 的仓库内目录） | 技能**拷贝** | 只拷进缺失的；内容不同 → kept（301-303）；记录 hash 供卸载校验 |

**不写任何 hooks 配置文件**：全文无 `.codex/hooks.json`、`.claude/settings.json` 之类写入（`grep -n hook lib/install.mjs` 零命中）。hyperresearch 0.13.1 的「home 安装把用户级 hook 打开」在 100x 没有对应机制。manifest 本身如果是 symlink，install 直接 blocked（187-190）。

## Q3：`--project` 指向不存在的路径，会不会静默假成功？

**会创建目录并真正完成拷贝，不是假成功；不静默。**

- `resolveOptions` 只拒绝「存在但不是目录」的 `--project`（`lib/install.mjs:152-154`）；不存在的路径不报错。
- 随后 `ensureDir` 对 `<dir>/.agents/skills` 递归 `mkdirSync(..., { recursive: true })`（`lib/install.mjs:204-219`），`copySkill` 真把每个技能拷进去（`lib/install.mjs:335-355`），输出事件逐条写 `dir created` / `copy copied`，且命令层专门打印「copies 去了哪里」（`lib/commands/install.mjs:77-80`）。
- 与 hyperresearch #155 的区别：它是「对不存在的路径新建**空 vault** 且 exit 0——什么都没装进去，真实 vault 保持旧状态」的假成功；100x 的 `--project <dir>` 语义是「把技能放到这个目录」，目录被创建且**技能确实拷到位**，结果与承诺一致。

**判定：非缺陷，是「显式目录即创建」的设计选择（同 `mkdir -p` 语义）。不改。** 若将来要更保守，可参考 hyperresearch 的 `--create` 旗标思路，但目前无事故驱动（范围约束：不为不发生的情况加东西）。

## 结论

三问全部有答案，**没有发现需要修复的问题**。最接近 hyperresearch 教训的两处（归属识别、全局 hook 泄漏）在 100x 分别由「manifest + 状态校验式删除」和「根本不写 hooks 配置」提前防住。本文件即 P3-A 的全部交付，无代码改动。
