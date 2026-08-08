# Catwalk 探索 12：Loaf Rest Checkpoint

## 核心问题

Loaf Zone 是否能成为有实际价值、又符合猫行为的可选休息点，而不是另一个强制开门按钮？

## 本轮假设

- 强制玩家在每个 Loaf Zone 静止等待后才能开门，会和现有 Cat Lock 的 `loaf` 动作重复。
- 将它变为可选重生点，可以让玩家在危险路段前主动决定是否花短暂时间休息。
- “猫趴下休息并把这里变成安全点”比“猫趴下打开远处的门”更容易理解。

## 实现

- 编辑器中的 `Loaf Zone` 改名为 `Loaf Rest Zone`。
- 玩家在区域内落地并持续按住 `S` 0.6 秒。
- 区域显示 `S · REST`、实时百分比和 `REST CHECKPOINT` 三个阶段。
- 完成后该区域成为当前重生点；坠落或被敌人命中时从这里重新出现。
- 之后经过普通 Checkpoint 时，普通 Checkpoint 会替代休息点成为当前重生点。
- Loaf Rest Zone 不参与出口解锁；门仍只读取现有 Cat Lock 组。

## 验证

- 自动测试覆盖充能、完成后保持激活和未完成进度回退。
- Catwalk 试玩模型、编辑器模型和 Prototype 04 回归测试通过。
- 浏览器确认编辑器显示 `Loaf Rest Zone`，并加载 editor model v3、editor v5、playtest model v7 与 playtest v7；Phaser Canvas 正常运行。

## 临时方案

- 0.6 秒充能时长、重生高度、颜色和文字均是白模参数。
- 当前保存路线没有 Loaf Rest Zone，因此完整的放置位置与危险路段节奏仍需玩家实际编排验证。

## 下一步

由玩家把休息点放在一个有坠落或敌人风险的片段前，判断“停下来换取安全重生点”的选择是否值得。如果它只是无脑必按，应缩小收益、限制次数或删除该元素。
