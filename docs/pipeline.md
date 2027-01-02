# 流水线

每个阶段做什么，`100x finish` 证明了什么，以及最终消息。返回 [README](/100x-engineer-skill/)。

## 最终消息

`100x finish` 会打印这段内容，智能体把它作为最后一条消息发出。它刻意写得很短，其余内容都在报告里。这里的运行是虚构的，消息由代码打印出来。

```text
Ledgerline: ready to ship.
The numbers add up to the cent and the first screen answers the question the owner came with. The second day is thin.

The moment: Move a late invoice and the whole forecast redraws, with the low point marked
Run: npm run dev
Open: http://localhost:5173
Try first:
1) Open the sample business and read the months of runway
2) Move a late invoice back two weeks and watch the low point
3) Add a one-off expense of 12000

Must not break: numbers passed (The balance after 24 months matches a hand-worked ledger to the cent on 5000 random invoice sets, 0 failing)
Review (claude-opus-5-5): 14 flagged, 11 fixed, 2 rejected, 1 deferred
Judge rounds: 5 of 5 done, and the last word was ready to ship
Looked at: the code and how it behaves, the UI and UX and whether it is ready to ship
Screen sizes: 0 broken, 3 weak, 15 sizes and 212 elements checked
Asks: 6 of 6 closed
Work: 10 h of 10 h asked for, 14 rounds

Report: file:///Users/you/projects/ledgerline/.100x/REPORT.html
Next likely asks: Import invoices from a CSV file; Show a best case and a worst case
```

`100x finish` 打印内容的最后还有一行，即收尾行。它说明运行的是哪种模式、谁在干活以及一盏灯，例如 `100x-solo: single agent enforced; 80% Sonnet-med, 20% Sonnet-max. green light, self-judged`。模式和灯由运行推算得出：绿灯只给评审看过且未否决、且没有失败检查的 ready to ship 结论，mockup 永远不给绿灯。它们之间的那些词由智能体自己填写，通过 `100x run set lineup` 设置，因为 100x 看不到某个对话跑在哪个模型上。若什么都没写，这一行只列出它记录到的评审模型。该行少于 200 个字符，按读者的计数方式计，因此一行宽字符（如 emoji 或日文）在终端上会更宽。上面的示例是代码根据已保存的结果拼出的消息，`100x finish` 会在其后追加收尾行。
## 流水线

<p align="center">
  <img src="/100x-engineer-skill/img/diagrams/pipeline.svg" width="720" alt="一次运行中的八个步骤，在报告之前由第二个模型评审工作。">
</p>

| 阶段 | 名称 | 发生了什么 |
|---|---|---|
| 0 | 开场 | 读取你的 profile 与设置，以及你的全局和本地智能体规则（`CLAUDE.md`、`AGENTS.md`）。如果某条规则禁止了本次运行需要的东西，例如针对评审的 "never use subagents"，你在场时会收到一个问题；你不在场时则按更严格的解读执行并记录日志。然后读取任务书里提到的内容，写出你本来会写的那份更长的提示词：规则、风险最高的未知项、每项主张都带证明的要求、范围、不要做的事、那个瞬间以及唯一不可破坏的东西。它检查提示词，发送一段简短的预检，然后继续干活。 |
| 1 | 核心 | 对风险最高的部分做一次快速的初版构建，按六分制打分，给出 ready to ship、fine 或 needs work 的结论，并以截图作为证据。needs work 结论会转向另一个想法、机制或视觉世界，最多两次。若之后仍然 needs work，本次运行会以低成本、诚实的方式结束。 |
| 2 | 构建 | 第一个完整版本。只做快速测试。 |
| 3 | 深度 | 普通运行会列出你接下来大概率会提的要求，但一个都不构建。grind 和 overnight 运行最多构建五个，每个都藏在一道接缝之后，品味分叉变成开关。 |
| 4 | 打磨 | 对观感和手感做一轮打磨，用打磨前后的截图来衡量。grind 和 overnight 运行做三轮，每轮由另一个模型的新评审打分，且必须逐条回应。 |
| 5 | 不可破坏 | 唯一不可破坏的东西，被狠狠地测一次。手机游戏看跨分辨率缩放，金融应用看金额计算，仪表盘看新数据，美术资源包看素材质量。 |
| 6 | 评审 | 由另一个模型来评审，问它 "is this ready to ship, be brutal"。它看代码、UI 与 UX 以及整体。当它发现阻塞项或重大问题，或者没有说可以发布时，会由一名新评审再看一次。三轮或更多时逐项分开进行：代码、UI 与 UX、发布测试。每条发现都要给出接受、拒绝或推迟并附理由，每一轮都检查上一轮修复的结果。 |
| 7 | 发布 | 如果项目已经配置了预览部署，就做一次预览部署。正式生产永远不做，除非你明确要求。 |
| 8 | 收尾 | `100x finish` 能算的就自己算，不轻信笔记。它会拒绝以下情况：主图不是项目内真实的、非空白的 PNG 截图；矩阵是在运行开始之前生成的，或者不是由 `100x shots` 签名的；`ship` 还带着未解决的发现；不可破坏检查背后没有输出（`screen-sizes` 检查需要它签名的全旋转运行）；打磨轮次不在磁盘上；mockup 被抛光过；提示词某一节还没写；有要求在没有证据的情况下被关闭；有发现未分诊；有补全轮次；或者某轮打磨欠着评审、背后却什么都没有；以及陈述或结论理由长到手机上读不完。然后它写出报告并登记这次运行。 |

在每个阶段边界，线程会更新 `STATE.md` 并运行 `100x handoff check`；已关闭的评审轮次、已回应的打磨轮次和已记录的补全轮次也是边界。设置了 `context.handoffAfter` 或 `context.handoffAt` 时，检查可能会输出 HANDOFF：线程写出 `.100x/HANDOFF.md`，运行 `100x handoff done` 然后停下，这样新会话就能用 `100x-continue` 接着干。[长时间运行与上下文](/100x-engineer-skill/docs/using/#长时间运行与上下文) 里有从所有者角度写的说明。

`100x finish` 证明了什么，以及它只检查了什么。工具会测量屏幕截图运行并给它们签名，所以手打上去的数字过不了。finish 还会检查它们看的是这个原型，而不是别的页面。

干活的智能体负责写评审的发现、不可破坏测试的输出以及已关闭的要求。对于这些，finish 检查它们确实存在，并且每一条都指向一个提交、文件、命令或数字。它检查计数彼此一致。它检查本次运行自己的事实之间一致：磁盘上的打磨轮次、文件夹里的运行命令、地址。

被设定为造假它们的智能体仍然可以做到，因为智能体和工具共用同一台机器。所以报告和报告页面会把屏幕截图、检查结果以及评审的最后结论摆在你面前。你的查看就是最后一道检查。
