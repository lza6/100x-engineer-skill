## 改动内容

<!-- 用平实的语言说明这一处改动。如果有对应 issue，请链接：Fixes #123 -->

## 你如何检查的

<!-- 你运行或尝试了什么，结果如何。如果外观有所不同，截图会有帮助 -->

## 在请求评审之前

- [ ] 我的 PR 标题遵循提交信息规范（英文类型前缀 + 一句话主题，见 CONTRIBUTING.md「提交信息」）：合并后它就是 main 上的提交主题
- [ ] `npm test` 通过
- [ ] `npm run check` 通过（CI 的本地镜像：快速测试、验证器、linter、skill-lint 与 `--check` 脚本）
- [ ] 新行为有测试
- [ ] 如果我改动了技能，我已经运行 `npm run plugin`
- [ ] 改到 verify 覆盖的代码或测试时，已跑 `100x verify run <id>` 和 `100x verify sync <id> --note "..."`；改到生成物（`plugins/100x`、`docs/harnesses.md`）时，对应的 `--check` 通过
- [ ] 这里没有任何私密内容，例如密钥、客户名称或路径
