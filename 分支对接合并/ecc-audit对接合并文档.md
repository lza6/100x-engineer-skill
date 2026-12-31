# ecc-audit 对接合并文档

> 分支：`ecc-audit`（基线 `main` @ `da77a36`）
> 工作目录：`Desktop/100x/.worktrees/ecc-audit`（独立 worktree，与并发会话隔离）
> 提交：见 `git log --oneline main..ecc-audit`（首条 `b90d328` 为主体，其后 `7d269df` 是守卫自指修正，末条为本文件收尾）—— 分支 `ecc-audit`，本地提交，未 push
> 状态：**已合并**（2026-12-31：merge commit `2a669eb` → main；合并时按 §7.2 解了 3 处冲突，随后 `7fa6122` 把合并树里新出现的本机用户名从 5 份 tracked 交接文档改成占位）
> 生成：2026-12-31
> 来源：Phase A 对标 `affaan-m/ECC`（ecc-universal v2.2.3，MIT）的结论；Phase A 状态文件为 `Agent技能参考的结果计划指南.md`（在主仓库根目录，未随本分支提交）

---

## 0. 一句话说清：这份文档解决什么问题

**解决什么问题（一两句话）**：把 Phase A 对标 ECC 后确认的、主项目真能落地的 3 个批次一次修完并留证——清掉 6 个受跟踪文件里残留的本机用户路径并加一个静态守卫测试（B-P1-1）；用一手证据（Codex 源码 + 本机实测）核实"Codex 是否拒绝技能里的 `compatibility` 键"（B-P1-2，结论是不拒绝，因此无需改文档）；补一份根目录 `CHANGELOG.md`（B-P2-1）。

**按本分支合并之后能得到什么**：
- `git grep` 本机用户名 **0 命中**；今后任何受跟踪文本里再出现 `C:\Users\<真名>` / `/Users/<真名>` 会被 `test/no-personal-paths.test.mjs` 拦红；
- verify 台账口径不被破坏：`verify/red` 110/110 仍是工具生成，`verify status` 仍 exit 0（新 red 由 WSL 重生成，失败跑里的临时路径不再含本机用户名）；
- Codex 兼容性疑问以源码 + 实测闭环，避免了一次基于 ECC 二手说法的误改文档；
- 根目录有了语义化 `CHANGELOG.md`（Unreleased / 0.2.2 / 0.2.0）；
- 主项目运行时行为（CLI、技能指令语义、站点）**零变化**。

---

## 1. 前后对比（一眼看懂）

| 项 | 合并前（main `da77a36`） | 合并后（`ecc-audit`） |
|---|---|---|
| 受跟踪文件中的本机用户路径 | **6 个文件、7 处**（含 2 个 verify/red 失败跑） | **0 处** |
| 静态守卫 | 无 | `test/no-personal-paths.test.mjs`（3 个测试；含 planted 自证） |
| `verify/red/msg-copies.txt`、`verify/red/svg-window-edge.txt` | 失败跑中含本机用户名（`C:\\Users\\<name>\\...`） | `100x verify mutate --replace-red --edits` 在 WSL 重新生成（路径为 `/tmp/...`），digest 校验通过 |
| `verify/mutation/*.txt`、`verify/history.tsv` | 旧报告 / 旧历史 | 同步由 mutate 工具重写（history 追加 2 行，commit 栏为 `da77a36`） |
| `verify status` | exit 0（110 holds + 4 waived） | exit 0（不变） |
| Codex 是否会拒绝 `compatibility` 键 | 存疑（ECC 文档称 Codex 白名单仅 5 键） | **已核实：不拒绝**（serde 忽略未知键；本机 codex-cli 0.180.0 实测加载成功） |
| `docs/harnesses.md` 口径 | 「每个应用都读它们」 | **不改**（实验未证实拒绝；见 §3.2 说明） |
| CHANGELOG | 无 | 根目录 `CHANGELOG.md`（Unreleased + 0.2.2 + 0.2.0） |
| 版本号 / 发布物 | v0.2.2 | 不变（本分支不 bump、不发布） |
| 改动文件数 | — | 修改 9 个 + 新增 3 个（含本文件） |

---

## 2. 优点 / 缺点

### 优点

- **真问题闭环**：6 个受跟踪文件的本机用户名是公开仓库里的真实残留（`git grep` 可复现），清理 + 守卫后不会再犯；守卫的占位白名单（`you`/`me`/`owner`/`runner~1`/`someone`/`example` 等）沿用仓库里既有占位名，零假阳性（现存 926 个受跟踪文本文件全量扫描通过）。
- **不动 verify 台账口径**：两个 red 用 `100x verify mutate --replace-red --edits` 重新生成（各 1/1 killed），digest/command/FAIL 行均由工具写入，`verify status` 与 `ledger`/`history` 一致；不是手改。
- **证据优先**：Codex 疑问用 openai/codex 源码（`SkillFrontmatter` 无 `deny_unknown_fields`、单测显式容忍未知字段）＋本机 codex-cli 0.180.0 实测（`codex debug prompt-input` 把带 `compatibility` 的技能列进技能清单，rc=0）双重闭环；ECC 的"5 键白名单"被定位为它内置 skill-creator 的 `quick_validate.py` 样例脚本，而非 Codex 加载器。
- **隔离、可回滚**：全部在独立 worktree 分支（不碰并发会话的脏工作树）；每次改动都在 git 里，合并前可整体丢弃，合并后可 revert。
- **风格对齐**：新守卫测试照 `test/no-evasion-text.test.mjs` 的写法（扫描 + 正反例 + planted 自证），`npm run lint` / `validate --prose` 全过。

### 缺点 / 代价

- 4 个历史文档（含 2 个归档计划）的措辞被轻度改写：只把路径文本换成占位表述，语义不变；但确实是"改动了历史记录"。
- `verify/red` + `verify/mutation` + `verify/history.tsv` 的 diff 含工具生成的长输出（机械、行数多）。
- 守卫测试依赖 `git`（`git ls-files`）：项目本身要求 Node 22 + git，CI/本机都有；无 git 的隔离目录跑该测试会失败（可接受）。
- 未做 B-P2-2（bakeoff placebo 臂，用户未批）与 B-P2-3（supply-chain-watch workflow，被 GitHub Actions 禁用阻塞）；未加 `CHANGELOG.en.md`（超出批准范围）。

---

## 3. 本分支做了什么（逐批）

### 3.1 B-P1-1 个人路径清理 + 静态守卫（已批准 → 已完成）

**改前证据**：按用户目录路径模式检索受跟踪文本（`C:` 盘或 macOS 家目录 + 用户名）→ 6 个受跟踪文件、7 处命中：

| 文件 | 行 | 原文 |
|---|---|---|
| `project_specs.md` | 9 | ``- 仓库：`C:\Users\<name>\Desktop\100x\100x-engineer-skill` `` |
| `tasks/riper5_20261228_203811.md` | 5 | 同上 |
| `docs/archive/plans/20261228/riper5_20261228_093730.md` | 5 | 同上 |
| `docs/archive/plans/20261228/下一步改进指南.md` | 132 | `` `~/.100x/repo` = `C:\Users\<name>\...\AppData\Roaming\npm\node_modules\100x-engineer-skill` `` |
| 同上 | 136 | `` 全部指向本检出（`C:\Users\<name>\...\Desktop\100x\100x-engineer-skill`） `` |
| `verify/red/msg-copies.txt` | 20 | `path: 'C:\\Users\\<name>\\...\\AppData\\Local\\Temp\\verify-mutate-...\\copy-0\\utf8\\i18n'` |
| `verify/red/svg-window-edge.txt` | 36 | `... 6 asset files in C:\\Users\\<name>\\...\\AppData\\Local\\Temp\\100x-test-...\\edge ...` |

**改后**：

| 文件 | 改后 |
|---|---|
| `project_specs.md:9` | `- 仓库：本仓库 \`100x-engineer-skill\`（上游 \`https://github.com/lza6/100x-engineer-skill\`；本地检出目录以 \`git rev-parse --show-toplevel\` 为准）` |
| `tasks/riper5_20261228_203811.md:5`、`docs/archive/plans/20261228/riper5_20261228_093730.md:5` | `- 仓库：本仓库 \`100x-engineer-skill\`（本地检出目录以 \`git rev-parse --show-toplevel\` 为准）` |
| `下一步改进指南.md:132` | 路径改为 `` `%APPDATA%\npm\node_modules\100x-engineer-skill` `` |
| `下一步改进指南.md:136` | 改为 `（本仓库检出目录）` |
| `verify/red/msg-copies.txt` | 工具重生成：`# defect: scripts/readme-message.mjs:18 edit: word: 'docs' becomes 'utf8'`，digest `aef1d532c71fb338`，临时路径为 WSL `/tmp/...` |
| `verify/red/svg-window-edge.txt` | 工具重生成：`# defect: skills/100x/assets/asset-check.mjs:79 edit: compare: === becomes !==`，digest `0430f1d3cc995074`，临时路径为 WSL `/tmp/...` |

**两个 red 的重生成方式**（不手改，保 110/110 工具生成口径）：
1. 本机 WSL Ubuntu（Node v22.23.2）里 `git clone` 主仓库到 `~/ecc-wt`（HEAD = `da77a36`，与分支同点）；
2. 用 `--edits` JSON 描述与原 red 头一致的缺陷（`[{file, find, replace, why}]`，两份 JSON 放 Windows 临时目录经 `/mnt/c` 读取）：
   - `scripts/readme-message.mjs`：`path.join(ROOT, 'docs', 'i18n')` → `path.join(ROOT, 'utf8', 'i18n')`；
   - `skills/100x/assets/asset-check.mjs`：`text.charCodeAt(0) === 0xfeff` → `text.charCodeAt(0) !== 0xfeff`；
3. `node bin/100x.mjs verify mutate msg-copies --edits <json> --replace-red` 与 `… svg-window-edge …` 各得 **killed 1 of 1（100%）**，`record()` 重写 `verify/red/<id>.txt`、`verify/mutation/<id>.txt` 并追加 `verify/history.tsv` 2 行（commit 栏 `da77a36`，hash 与 ledger 行一致：`e751958c0feb0c9a` / `c7e2f1e7d966b76d`）；
4. 把 5 个产物文件拷回 worktree（WSL 的 `/tmp` 是 tmpfs、跨 wsl 调用不保留，所以克隆放 `~/ecc-wt` 持久目录）。
5. 为什么必须走 WSL：原生 Windows 的临时目录在用户目录下（`%LOCALAPPDATA%\Temp`），重新生成的 red 仍会带用户名；WSL 的 `/tmp` 不含用户名。

**新增守卫 `test/no-personal-paths.test.mjs`**（3 个测试；正例路径由拼接构造，文件自身文本不会触发扫描）：
- 主扫描：`git ls-files -z` 列出受跟踪文件，过滤文本扩展名（md/mjs/cjs/js/json/yml/yaml/sh/txt/tsv/ts/html/css/svg/xml/log），逐行匹配 `C:\Users\<name>`、`C:/Users/<name>`（含 JSON 转义的双反斜杠写法）与 `/Users/<name>`，命中用户名不在占位白名单即失败；断言扫描数 > 500（实测 926）。
- 正反例单测：真实路径三种拼写命中；`you`/`me`/`owner`/`RUNNER~1`/`someone`/`example` 占位、`/users/`（小写接口路径）、`/home/ci` 等不误报。
- planted 自证：临时 `git init` 目录放一行真实路径，断言扫描器按 `file:line` 报出 `docs/note.md:3 names jane`。

**占位白名单**：`example, me, user, username, you, yourname, yourusername, your-username, owner, someone, runner~1`（均来自仓库既有的测试/fixture/示例占位名，清理后全仓剩余命中：me×19、owner×14、you×13、RUNNER~1×4、someone×1，全部放行）。

### 3.2 B-P1-2 Codex `compatibility` 兼容性核实（已批准 → 已闭环，结论：无需改文档）

**问题**：ECC 的 `CONTRIBUTING.md:514` 称「The Codex frontmatter validator only allows `name`, `description`, `metadata`, `license`, `allowed-tools`」，其 CI 校验器 `scripts/ci/validate-skill-host-compat.js:37-43` 用同一 5 键白名单；而 100x 的 14 个 SKILL.md 都带 `compatibility`（`lib/skill-spec.mjs:7` `SPEC_FIELDS`），`docs/harnesses.md:26` 还声称「表格里的每个应用都读它们」。若 ECC 的说法对运行时有效，100x 在 Codex 上就有口径失真。

**核实路径（一手证据）**：

1. **openai/codex 源码**（`main` @ `cfbdbdcc4a6308425c91e70d30fca332f1bdd530`，2026-12-28，经 `gh api` 取得）：
   - `codex-rs/skills/src/parser.rs`：`struct SkillFrontmatter { name: Option<String>, description: Option<String>, metadata: SkillFrontmatterMetadata }`，**没有 `#[serde(deny_unknown_fields)]`** → serde 默认忽略未知字段；`SkillFrontmatterMetadata` 只读 `short-description`。
   - 加载器 `codex-rs/ext/skills/src/loader/environment.rs:67,235` 与 `loader/host.rs:387` 均调用 `parse_skill_frontmatter_metadata`（即上面的宽容解析器）。
   - 单测 `codex-rs/skills/src/parser_tests.rs` 的 `repairs_unrecognized_frontmatter_fields_that_need_quotes` 特意喂入 `argument-hint`、`tags` 等未识别字段并期望解析成功。
   - ECC 那个 5 键白名单的出处：`codex-rs/skills/src/assets/samples/skill-creator/scripts/quick_validate.py`（Codex 随包附带的 skill-creator **样例脚本**，给写技能的人做自检用），不是加载器。
2. **本机实测**（codex-cli 0.180.0，`@openai/codex` npm 包，二进制 `…codex-win32-x64/…/bin/codex.exe`）：
   - 二进制内同时含 `missing YAML frontmatter delimited by`（parser.rs 的 `SkillParseError::MissingFrontmatter` 原文）与 `skill-creator/scripts/quick_validate` —— 与上述源码同族。
   - 隔离 `CODEX_HOME` 放一个带 `license` + `compatibility` + `metadata` 的 `skills/compat-test/SKILL.md`，运行 `codex debug prompt-input "hi"` → **rc=0，无 stderr；技能被列出**（`compat-test: (file: r0/compat-test/SKILL.md)`）。
3. **结论**：
   - **Codex 不拒绝 `compatibility`**（未知键被忽略，技能正常加载）。
   - Codex 实际只消费 `name`、`description`、`metadata.short-description`；`license`/`compatibility` 被忽略。所以 `docs/harnesses.md:26` 的「每个应用都读它们」严格说是「接受/不拒绝」——作为兼容性声明成立。
   - 按用户拍板的条件（"若实验证实 Codex 会拒绝 → 改文档口径"），**条件未成立 → 本分支不改 `docs/harnesses.md`/`lib/harness-docs.mjs`**。若日后想把措辞收紧成「接受（部分应用只取 name/description）」，属于可选优化，未做。

### 3.3 B-P2-1 CHANGELOG.md（已批准 → 已完成）

新增根目录 `CHANGELOG.md`（中文，与仓库主语文档一致）：

- `## 未发布（Unreleased）`
  - `### 本轮（ecc-audit 分支）`：本次个人路径清理、两个 red 重生成、守卫测试、CHANGELOG 本身；
  - `### v0.2.2 发布之后`：7+13 条手写 red 换工具生成（110/110）、mutation survivor 抽样 triage（P2-1/P2-2）、install 页 pin 地址修正（`RELEASE_REPO` 断言）、gh-pages legacy 部署、发布后复审与计划闭环审计等（对应 `v0.2.2..HEAD` 的 10 个提交）。
- `## 0.2.2 — 2026-12-29`：取自 `gh release view v0.2.2` 的发布说明要点（汉化 + Astro 双语文档站 42 路由 + `site-v1.0.0`；51 条手写证据换工具生成 71→20、final-message engine 2、404 heading 门禁；dsh 插件与 finish 门；CI 移除 macOS；发布包与 SHA-256、Actions 被禁无 attestation）。
- `## 0.2.0 — 2026-12-23`：取自 `git log v0.1.10..v0.2.0`（Lean 默认、修复/功能回执、`100x-cook`、README 改版、安装页 pin 0.2.0）。
- **事实核对**：`0.2.1` 从未作为版本存在（`git log -S '"version": "0.2.1"' -- package.json` 空；无 v0.2.1 tag），只是内部批次名 → CHANGELOG 不设 0.2.1 段，避免造出一个不存在的版本。0.1.x 及更早只有 git 历史与 tag，CHANGELOG 首段已注明。
- 文件名与位置：根目录 `CHANGELOG.md`；未加英文版 `CHANGELOG.en.md`（超出批准范围）。prose lint 的目标集合（`skills/`、`docs/`、`README.md`、`NOTICE.md`、`docs/upstream.md`）不含它，`validate --prose` 不受影响。

### 3.4 没做的（及原因）

| 项 | 状态 | 原因 |
|---|---|---|
| B-P2-2 bakeoff placebo 臂（`evals/PROTOCOL(.en).md` 修正案） | 未做 | 用户多选时未勾选；留作后续决策（正文：给 skill-on 加「等长通用方法说明」placebo 臂或至少加局限声明） |
| B-P2-3 supply-chain-watch 类 workflow | BLOCKED | 该仓库 GitHub Actions 被禁用（`known-issues.md`），加了也没有 run |
| B-P3（agent.yaml 观测、harness-audit 评分思路、ECC hooks 深读） | 只记录 | Phase A 定为 P3 记录项，不排期 |
| 合并 / push / 上线 | 等用户指令 | 用户明确「等我指令我会叫你合并进主分支」 |

---

## 4. 变更文件清单（逐文件）

### 修改（9 个）

| # | 文件 | 改了什么 | 为什么 |
|---|---|---|---|
| 1 | `project_specs.md` | 第 9 行「仓库」：本机绝对路径 → 「本仓库 `100x-engineer-skill`（上游 https://github.com/lza6/100x-engineer-skill；本地检出目录以 `git rev-parse --show-toplevel` 为准）」 | 去掉本机用户名/目录名 |
| 2 | `tasks/riper5_20261228_203811.md` | 第 5 行「仓库」：同样改法（无上游 URL 版） | 同上 |
| 3 | `docs/archive/plans/20261228/riper5_20261228_093730.md` | 第 5 行「仓库」：同上 | 同上 |
| 4 | `docs/archive/plans/20261228/下一步改进指南.md` | 第 132 行路径 → `` `%APPDATA%\npm\node_modules\100x-engineer-skill` ``；第 136 行 → `（本仓库检出目录）` | 同上 |
| 5 | `verify/red/msg-copies.txt` | 由 `100x verify mutate msg-copies --replace-red --edits` 重写（WSL）；defect 行 `scripts/readme-message.mjs:18 edit: word: 'docs' becomes 'utf8'`；digest `aef1d532c71fb338` | 失败跑里的临时路径原本含 `C:\Users\<name>\...` |
| 6 | `verify/red/svg-window-edge.txt` | 同上命令重写；defect 行 `skills/100x/assets/asset-check.mjs:79 edit: compare: === becomes !==`；digest `0430f1d3cc995074` | 同上 |
| 7 | `verify/mutation/msg-copies.txt` | mutate 运行报告重写（planted 1 edits from the list；killed 1 / survived 0 / invalid 0；score 100%） | 与 red 同一次工具运行 |
| 8 | `verify/mutation/svg-window-edge.txt` | 同上 | 同上 |
| 9 | `verify/history.tsv` | 追加 2 行：`2026-12-30T16:44:37Z  msg-copies  mutate  da77a36  e751958c0feb0c9a  killed 1, survived 0, invalid 0. 1 planted. …  killed 1 of 1`；`2026-12-30T16:44:39Z  svg-window-edge  mutate  da77a36  c7e2f1e7d966b76d  …  killed 1 of 1` | 工具 `record()` 自动追加（append-only） |

### 新增（3 个）

| # | 文件 | 内容 |
|---|---|---|
| 10 | `test/no-personal-paths.test.mjs` | 静态守卫：`git ls-files` 全量受跟踪文本、Windows/macOS 用户目录正则、占位名白名单、三测试（主扫描 / 正反例 / planted 自证）；正例路径用 `winPath()` 拼接构造，避免自扫 |
| 11 | `CHANGELOG.md` | 语义化变更日志：Unreleased（本轮 + v0.2.2 之后）→ 0.2.2 → 0.2.0；0.1.x 指向 git 历史 |
| 12 | `分支对接合并/ecc-audit对接合并文档.md` | 本文件 |

### 零改动（确认未碰）

`lib/`、`bin/`、`skills/`、`scripts/`、`evals/`、`site/`、`docs/harnesses.md`、`docs/i18n/`、`package.json`、`package-lock.json`、`.github/`、`plugins/`、`dsh/` —— 全部 0 行改动。

### diff 统计（提交前 `git diff --stat`）

```
9 files changed, 79 insertions(+), 165 deletions(-)   （另有 3 个新文件）
```

---

## 5. 本地验收记录（ecc-audit 工作树，2026-12-31）

| 检查 | 命令 | 结果 |
|---|---|---|
| 个人路径扫描（全仓） | 守卫同一口径：`git ls-files` 929 个受跟踪文本文件逐行扫 `C:\Users\<name>` / `C:/Users/<name>` / `/Users/<name>` | **0 个真实用户路径**；剩余命中全是占位名（me 20、owner 15、you 14、runner~1 5、someone 2、example 1），全部在白名单内 |
| 新守卫测试 | `node --test test/no-personal-paths.test.mjs` | **3 pass / 0 fail**（主扫描 929 文件 + 正反例 + planted 自证） |
| verify 台账 | `node bin/100x.mjs verify status` | **exit 0**（110 holds + 4 waived，口径不变；两个新 red 的 digest/命令匹配校验通过） |
| 结构校验 | `node bin/100x.mjs validate` | `validate ok`（exit 0） |
| 文案 lint | `node bin/100x.mjs validate --prose` | `validate ok. prose lint ok`（exit 0） |
| eslint | `npm ci --ignore-scripts` 后 `npm run lint` | exit 0 |
| 受影响面定向测试 | 9 个测试文件（no-personal-paths / ledger-laws / mutate-all / mutate / verify / readme-links / readme-spec / no-evasion-text / no-unslop-design） | 78 tests / 77 pass / 0 fail / 1 skip（X100_FAST=1，--test-concurrency=2） |
| **全量 fast 套件** | `X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs` | **tests 1283 / pass 1230 / fail 0 / cancelled 0 / skipped 53，exit 0**（本机约 20.7 分钟；机器同时跑着多个并发会话） |

说明：全量 fast 套件在 `--test-concurrency=2` 下运行（本机默认并发会 OOM，见 `.agent/memory/known-issues.md`）。53 个 skip 是 fast 通道按设计跳过的浏览器测试。

---

## 6. 从 P0 到全部完成的完整计划（含当前状态）

### 6.1 总表：每个阶段的状态、验收、回滚

| 阶段 | 优先级 | 内容 | 状态 | 验收 | 回滚 |
|---|---|---|---|---|---|
| Phase A 分析 | — | 对标 `affaan-m/ECC` v2.2.3，九部分报告 + 台账（状态文件 `Agent技能参考的结果计划指南.md`，主仓库根目录） | **已完成**（2026-12-30） | 状态文件落盘 | 不涉及 |
| B0 拍板 | — | 用户四问：批准 **B-P1-1 / B-P1-2 / B-P2-1**（未选 B-P2-2）；verify/red 走 **WSL 工具重生成**；分支名 **ecc-audit**；若证实 Codex 拒绝则**改文档口径** | **已完成**（2026-12-31） | — | — |
| **B-P1-1** | P1 | 个人路径清理（4 文档 + 2 red 工具重生成）+ 守卫 `test/no-personal-paths.test.mjs` | **已完成（本分支）** | §5 | `git revert` |
| **B-P1-2** | P1 | Codex `compatibility` 兼容性核实 | **已完成（结论：不拒绝 → 不改文档）** | §3.2 证据 | 无源码改动 |
| **B-P2-1** | P2 | 根目录 `CHANGELOG.md` | **已完成（本分支）** | §5 | `git revert` |
| B-P2-2 | P2 | bakeoff placebo 臂 / 局限声明（`evals/PROTOCOL(.en).md`） | **未批准（待拍板）** | 若批准：协议文本自检 | revert |
| B-P2-3 | P2 | supply-chain-watch 类 workflow | **BLOCKED**（GitHub Actions 被禁用） | Actions 恢复后做 | 删文件 |
| P3 记录 | P3 | agent.yaml（gitagent）观测、harness-audit 评分思路、ECC hooks 深读 | 只记录，不排期 | — | — |
| 本地验收 | — | 定向测试 + verify status + validate/--prose + lint + 全量 fast 套件 | **已完成** | §5 | — |
| 分支提交 | — | commit 到 `ecc-audit`（本地，不 push） | **已完成** | `git log main..ecc-audit` | 删分支 |
| **合并对接（B0'）** | — | 用户下指令 → 按 §7 把 `ecc-audit` 并入 `main` | **等待用户指令**（唯一阻塞点） | §7.3 合并后验证 | §7.5 |
| 上线/发版 | — | 本分支不改版本号、发布物、站点内容；合并 main 即生效；无需部署 | **不适用** | — | — |

### 6.2 剩余步骤（按序执行就是"全部完成"）

1. **用户下指令**（唯一阻塞点）：「合并 ecc-audit」。此前不做 push、不合并、不发布。
2. **合并会话执行 §7**：合并前检查 → `git merge --no-ff ecc-audit` → 冲突处理 → 合并后验证 6 条命令 →（可选）清理 worktree/分支。
3. **合并后验证通过 = 本次任务全部完成**；若 `verify status` / test:fast 有红，先对照"合并前 main 的基线"判断是否由并发改动引起。
4. **后续可选（不阻塞"全部完成"）**：
   - B-P2-2：请用户拍板「placebo 臂」还是「只加局限声明」→ 改 `evals/PROTOCOL.md` + `.en.md`（首次运行前属普通提交）；
   - B-P2-3：GitHub Actions 恢复后加 `supply-chain-watch.yml`（cron 巡检）；
   - P3：按需再做。

### 6.3 "全部完成"判定清单

- [x] B-P1-1 完成且验证通过（`git grep` 0 命中、守卫 3 pass、`verify status` exit 0）
- [x] B-P1-2 完成（源码 + 实测证据闭环，未触发改文档条件）
- [x] B-P2-1 完成（`CHANGELOG.md`）
- [x] 本地验收（§5）
- [x] 分支内提交（不 push）
- [ ] 用户指令 → 合并入 `main`（待用户）
- [ ] 合并后验证（§7.3）
- [ ] （可选）清理 worktree 与分支

---

## 7. 合并对接指引（给执行合并的会话）

### 7.1 合并前检查

```bash
cd <主仓库，例如 Desktop/100x/100x-engineer-skill>
git rev-parse HEAD                     # 记录 main 当前点（本分支基线为 da77a36）
git status --short                     # 并发会话可能留下脏改动：先由各自会话提交/收走，或换干净 checkout
git branch --list ecc-audit            # 应存在
git log --oneline main..ecc-audit      # 应看到本分支的提交（首条 b90d328；末条即 HEAD）
```

### 7.2 合并

```bash
# 主工作树干净时：
git merge --no-ff ecc-audit -m "merge: ecc-audit — 本机路径清理+守卫、Codex 兼容性核实、CHANGELOG"
# 如走 GitHub PR：push ecc-audit 后开 PR 合并（本分支当前未 push，由你决定）
```

**可能冲突点及处理**（本分支基线 `da77a36`；若 main 已被并发会话推进，合并为三方合并）：

| 文件 | 冲突原因 | 处理 |
|---|---|---|
| `verify/history.tsv` | append-only 文件，双方都追加行 | **保留双方全部行**（不丢行、不重排）；本分支追加的是结尾 2 行 `2026-12-30T16:44:37Z msg-copies` 与 `16:44:39Z svg-window-edge` |
| `project_specs.md` | 并发会话常改它 | 保留双方改动；本分支只改第 9 行「仓库」一行 |
| `docs/archive/plans/20261228/*`、`tasks/*` | 若已被并发会话移动/重排 | 在新路径重放同样的 2 处文本替换即可（`git show ecc-audit:<path>` 取改后文本） |
| `verify/red/*`、`verify/mutation/*` | 若 main 已由别的会话重生成 | 保留 main 版本即可——只要最后 `test/no-personal-paths.test.mjs` 过（不带本机路径），digest 自洽 |

### 7.3 合并后验证（必跑，按序）

```bash
node --test test/no-personal-paths.test.mjs                                  # 3 pass
git grep -nE "C:[\\/]+Users" -- . ':!node_modules'                          # 只剩占位名（me/you/owner/example/RUNNER~1/someone/<name>）
node bin/100x.mjs verify status                                              # exit 0
node bin/100x.mjs validate                                                   # validate ok
node bin/100x.mjs validate --prose                                           # prose lint ok
npm run lint                                                                 # exit 0（需要 node_modules）
npm run test:fast                                                            # 0 fail（本机内存吃紧时用：X100_FAST=1 node --test --test-concurrency=2 test/*.test.mjs）
```

注意：若合并时 main 已被并发会话推进，`verify status` 报 stale 属于那次推进（合并前对照 main 的 verify status 即可分辨），不是本分支引入。

### 7.4 清理（可选，合并后）

```bash
git worktree remove ../.worktrees/ecc-audit
git branch -d ecc-audit
```

### 7.5 回滚

- 合并前：`git worktree remove --force ../.worktrees/ecc-audit && git branch -D ecc-audit`（整支丢弃）。
- 合并后：`git revert -m 1 <merge-commit>`（`--no-ff` 合并时）；逐个 revert 也可。

### 7.6 上线说明

- 本分支只改**仓库文本 / 测试 / 文档**，不改 `lib/`、`skills/` 行为、`site/` 内容 → **无发布物需重打、版本号不动、站点无需部署**；合并入 main 即生效。
- 若维护者要把这次合并计入下次 release：发布时把 `CHANGELOG.md` 的 `## 未发布` 段升为版本号即可（按既有 release 流程）。

---

## 8. 风险 / 未验证 / 假设

- **假设（已验证到当前一手证据）**：Codex 未知键宽容性来自 `openai/codex` main（2026-12-28 @ `cfbdbdcc…`）与本机 codex-cli 0.180.0 实测。未来 Codex 版本若收紧未知键处理，重新打开 B-P1-2 的条件：Codex 升级后 `codex debug prompt-input` 里看不到带 `compatibility` 的 100x 技能 → 复查 `codex-rs/skills/src/parser.rs`。
- **未验证**：只用一个 `compat-test` 样例技能做了本机实测，未把 14 个 100x 技能逐个塞进 Codex 跑；但 14 个技能 frontmatter 形状一致（都带 compatibility），推论成立。
- **未做项**：B-P2-2（placebo 臂，未批）、B-P2-3（Actions 禁用）、`CHANGELOG.en.md`（超范围）、把 `docs/harnesses.md:26` 的「读」收紧为「接受」（未触发条件）。
- **并发会话**：主工作树在分析期间被并发改写（13 → 114 项变更）；本分支从 `da77a36` 切出独立 worktree，不受影响；合并时若 main 有新提交，按 §7.2 冲突处理 + §7.3 复验。
- **浅克隆**：ECC 对比基于 HEAD 树，无历史。
- **回滚**：全部改动在 1 个提交内，`git revert` 一步到位。

---

## 9. 附录：对标证据索引（Phase A 关键引用）

**ECC（affaan-m/ECC @ `cee9338`，v2.2.3，MIT）**
- `CONTRIBUTING.md:514` — 「The Codex frontmatter validator only allows `name`, `description`, `metadata`, `license`, `allowed-tools`」（本分支已核实：这是 skill-creator 样例脚本的约束，非 Codex 加载器）
- `scripts/ci/validate-skill-host-compat.js:37-43` — 同一 5 键白名单的实现
- `scripts/ci/validate-no-personal-paths.js:1-24` — 个人路径校验器的设计参照（本分支守卫为自写，非复制）
- `.agents/skills/api-design/SKILL.md:1-5` — ECC 的 Codex 副本 frontmatter（仅 name/description/license）
- `docs/architecture/cross-harness.md:22` — 「assets adapt at the edge」
- `CHANGELOG.md`（Unreleased）— gateguard 四臂实验与公开 null 结果（B-P2-2 的方法学来源，未做）

**openai/codex（`main` @ `cfbdbdcc4a6308425c91e70d30fca332f1bdd530`，2026-12-28，`gh api` 取证）**
- `codex-rs/skills/src/parser.rs` — `struct SkillFrontmatter { name, description, metadata }`，无 `deny_unknown_fields`；`SkillFrontmatterMetadata` 只读 `short-description`
- `codex-rs/ext/skills/src/loader/environment.rs:67,235`；`codex-rs/ext/skills/src/loader/host.rs:387` — 加载器调用 `parse_skill_frontmatter_metadata`
- `codex-rs/skills/src/parser_tests.rs` — `repairs_unrecognized_frontmatter_fields_that_need_quotes`（喂 `argument-hint`/`tags` 期望成功）
- `codex-rs/skills/src/assets/samples/skill-creator/scripts/quick_validate.py` — ECC 引用的 5 键白名单真正出处

**本机实测**：codex-cli 0.180.0（npm `@openai/codex`），隔离 `CODEX_HOME` + `compat-test` 技能（带 `license`/`compatibility`/`metadata`），`codex debug prompt-input "hi"` → rc=0、无 stderr、技能列入 prompt input（`r0/compat-test/SKILL.md`）。

**Phase A 状态文件**：`Agent技能参考的结果计划指南.md`（主仓库根目录，未提交）；同根目录另有 4 个并发 Phase A 文件（mattpocock/skills、tobi/qmd、karpathy-skills、技能编排），互不相关。

---

*本文件由 ecc-audit 分支产出，随分支合并进入主仓库时一并保留在 `分支对接合并/` 目录。*
