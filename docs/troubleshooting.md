# 排障：现象与下一步

按现象找下一步。安装和工具的问题，先跑一次 `100x doctor`，它会逐项说明哪个检查失败、怎么修。返回 [README](/100x-engineer-skill/)。

| 现象 | 先做 | 命令或去处 |
|---|---|---|
| 终端说找不到 `100x` | 确认装过，且 `~/.local/bin` 在 PATH 里；再跑一次安装器 | `100x install`；[完整安装](/100x-engineer-skill/docs/install/) |
| 智能体里看不到 100x 的技能 | 重新跑安装器；应用有自己的技能文件夹时加 `--also <id>`（不知道 id 看应用页，`--also all` 会找本机每个应用）；装完新开会话或重启应用 | `100x install --also <id>`；[支持的应用](/100x-engineer-skill/docs/harnesses/) |
| `100x doctor` 报红 | 按它每行列出的修法做；`--json` 看全部检查，`--quiet` 只看失败与警告，`--deep` 会真的启动一次 Chromium | `100x doctor --deep` |
| 截图或评测说没有浏览器 | 让它把 Playwright、bloodwright-core 和 Chromium 装到 `~/.100x`，在前台跑完；只查装没装加 `--check` | `100x browsers` |
| 运行到一半停了（用量上限、上下文满、会话断开） | 在同一文件夹里开一个新会话，调用 `/100x-continue`；进度记在 `.100x/STATE.md` | `100x status`；`100x handoff status` |
| 报告写着 `UNREVIEWED`，或没有第二模型可用 | 改用 `/100x-solo`：同一对话里由本模型书面挑战自己，报告会写明没有别的模型看过 | [使用 100x](/100x-engineer-skill/docs/using/) |
| `100x finish` 拒绝通过 | 它逐条列出还缺什么；先只看校验（有阻塞时以 1 退出） | `100x finish --check` |
| `100x verify status` 以 1 退出 | 看哪一行不是 holds；`run` 重跑那行，`cover` 查哪条规则覆盖，`gaps` 查没规则的代码；代码变了导致的 stale 用 `sync` 推进 | `100x verify status`；[形式化验证](/100x-engineer-skill/docs/verification/) |
| 命令以 2 退出 | 不是失败：`verify cover` 有文件没有规则，给那处代码补一条规则 | [CLI 与文件位置](/100x-engineer-skill/docs/cli/#退出码) |
| 发布包校验和对不上 | 删掉文件重新下载；再失败就不要运行，去仓库提 issue | [安装固定版本的发布包](/100x-engineer-skill/docs/install/#安装固定版本的发布包) |
| 不知道自己的安装方式，或更新后对不上版本 | 先认出安装方式（克隆、固定版本、skills.sh、包副本），再按对应小节更新；`100x --version` 看当前版本 | [更新](/100x-engineer-skill/docs/install/#更新) |
| Windows 上链接或启动不对 | 按 Windows 一节安装 | [在 Windows 上](/100x-engineer-skill/docs/install/#在-windows-上) |
| 想核对这个仓库自己的检查 | 仓库结构，以及每项检查能证明什么 | [深入参与贡献](/100x-engineer-skill/docs/contributing/) |
