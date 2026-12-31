# vendor/

`vendor/` 放着随仓库发布的第三方副本。`vendor/companions.json` 是机器可读的 pin（commit 与整目录哈希，`node scripts/vendor-companions.mjs --check` 校验）；本文件是给人看的来源与许可证记录。

| 组件 | 上游 | 版本 / commit | 许可证 | 取用范围 |
|---|---|---|---|---|
| `unslop-text` | 待补 | 0.1.0 / `9755684` | 待补 | `vendor/unslop-text/` 是它 skill 目录的固定副本（SKILL.md、agents/、references/、scripts/）；`100x install` 把它作为 companion 技能链接安装；`100x text` 运行其中的 `scripts/unslop.mjs` |

- 上游仓库与许可证在生成 pin 时未记录（`companions.json` 的 `repo` 为 `null`），两项待维护者补录；补录前如实标「待补」。
- 更新：`node scripts/vendor-companions.mjs`（或 `--text <checkout>` 指向本地检出）；`--check` 只校验不一致。不要手改 `vendor/unslop-text/` 里的文件——改动请在它自己的仓库做，再重新 pin。
