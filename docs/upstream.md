# 上游

100x 基于 [pstack](https://github.com/cursor/plugins/tree/main/pstack) 构建，后者采用 MIT 许可证。署名与许可证文本见 `NOTICE.md`。

固定的提交：`bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7`。同一个固定值也保存在 `lib/upstream.json` 中，`100x upstream` 读取的就是它。

## 检查更新

```bash
100x upstream
```

它会列出比固定提交更新的 pstack 提交，或说明固定提交已是最新。它需要通过 `gh` 访问 GitHub。设置 `X100_GH` 可使用其他命令。

## 从上游采纳内容

1. 阅读新提交。判断单线程原型运行能从中获得什么。
2. 用自己的话把这个想法移植到所属的技能或参考文件中。措辞保持简短，并把该阶段的完成条件行放在最前面。
3. 在 `NOTICE.md` 的改编内容部分增加一行。
4. 在 pull request 或提交信息中注明该提交。
5. 更新 `lib/upstream.json` 和本文件中的固定值，然后运行 `npm test` 和 `100x validate --prose`。

## 不采纳的内容

委托实现、swarm 与 arena 面板、按角色设置子智能体模型，以及拉取请求收尾。它们服务于另一种工作方式。所有者要的是一个线程，以及一个用于评审的第二模型。
