# AGENTS.md

## 项目工作方式

本项目是桌面平台运行的网页游戏集合。

- 主页：iPod Classic 风格导航页，当前已完成到可用状态。
- Game 1：《No Signal》，已完成八关可玩版本，后续按需维护。
- Game 2：《Catwalk》，当前处于探索式开发的需求记录阶段。
- Game 3 和说明书：暂时保持占位状态。

主页和各游戏是不同的设计项目。不得在它们之间直接延续视觉风格、交互规则或代码结构。

所有后续 AI 或开发者在开始工作前，必须先阅读相关标准文件，并维护当天开发日志。

## 必读文件

开始任何开发前，先阅读：

- `docs/project-requirements.md`
- `docs/development-log-standard.md`
- `docs/git-workflow.md`

涉及主页 UI 或交互时，阅读：

- `docs/execution-plan.md`
- `docs/design-standards.md`
- `docs/technical-standards.md`

涉及 Game 1《No Signal》时，必须阅读：

- `docs/game1/requirements.md`
- `docs/game1/design-standards.md`
- `docs/game1/technical-standards.md`
- `docs/game1/execution-plan.md`

涉及 Game 2《Catwalk》时，必须阅读：

- `docs/game2/requirements.md`
- `dev-logs/game2/` 中最近的开发日志

Catwalk 的设计标准、技术标准和执行计划尚未固定；只有在相应探索得到验证后才创建或扩充，不要提前把假设写成定案。

不要用主页或 Game 1 标准替代 Catwalk 标准，也不要把各游戏的规则写入其他项目的文件。

## Git 工作方式

- 整个项目共用一个 Git 仓库；Catwalk 没有独立仓库。
- 当前 Catwalk 探索工作保存在 `codex/catwalk-exploration` 分支，但分支仍包含整个项目。
- 每次提交只包含当前任务相关文件，不混入其他游戏或其他对话留下的未提交修改。
- 开始和结束任务时必须检查分支、工作区状态和实际暂存范围。
- 完整规则、安全比较和回退方式见 `docs/git-workflow.md`。

## 开发日志要求

每日开发日志位置：

- `dev-logs/YYYY-MM-DD.md`
- Catwalk 独立日志：`dev-logs/game2/YYYY-MM-DD.md`

工作开始时：

1. 检查当天日志是否存在。
2. 不存在则按 `docs/development-log-standard.md` 创建。
3. 写入本次目标。
4. 如果本次工作涉及 Catwalk，同时检查并维护当天的 Catwalk 独立日志。

工作结束前：

1. 写入完成事项。
2. 写入验证结果。
3. 写入待办事项。
4. 写入风险和备注。

## 当前执行顺序

主页的历史执行顺序保存在 `docs/execution-plan.md`。

Game 1 当前按 `docs/game1/execution-plan.md` 小步推进：

1. 阶段 0：需求与项目边界。
2. 阶段 1：静态页面骨架。
3. 阶段 2：第一关静态设备。
4. 阶段 3：单设备移动。
5. 阶段 4：接口连接原型。
6. 阶段 5：第一关完整供电链。
7. 阶段 6：线长与移动断线。
8. 阶段 7：测试与反馈。
9. 阶段 8：第一关体验验证。

不要一口气跨多个阶段实现。每次只完成当前阶段中可以稳定验证的小目标。

Catwalk 采用探索式开发，不预先锁定完整阶段。每轮只提出一个核心问题、制作一个可验证实验，并根据体验结果决定保留、修改或放弃。

## 当前核心约束

- iPod 只出现在主页中，只负责导航。
- 游戏 1、游戏 2、游戏 3 和说明书页面不延续 iPod 风格。
- 鼠标默认与转轮强绑定。
- 只有按 `Esc` 后，鼠标才进入剥离状态并恢复普通光标行为。
- 左键点击、中央按钮点击、`Enter` 都可确认当前选中入口。
- 左右方向键可以作为备用切换方式。

## Game 1 当前核心约束

- 第一关目标只是为 MacBook 建立有效供电链路。
- 第一关物品栏包含一个 60W USB-C 电源适配器和一根 2m USB-C to USB-C 线材。
- 当前版本实现最小商店与金钱系统：初始 $30，每关首次通关奖励 $10；商品和价格以 `docs/game1/requirements.md` 为准。
- 商店从第一关起永久显示完整目录，商品可在资金允许时重复购买；全局库存和已购买设备必须跨关保留。
- 当前版本不细分 USB-C 接口的充电、视频和数据能力。
- 所有设备必须获得有效供电才能正常工作。
- 只有拖动设备下方的移动条才允许移动设备。
- 松开移动条表示确认新位置；因此长度不足的已连接线材会立即断开并回到物品栏。
- Game 1 不延续主页的 iPod 风格。

## 技术倾向

主页和 Game 1 首个可玩版本都优先使用原生 HTML、CSS、JavaScript。

Game 1 使用独立的页面样式和脚本，线缆层优先使用 SVG。不要把 Game 1 代码继续堆入 `styles/main.css` 或 `scripts/main.js`。

Catwalk 不默认沿用原生 HTML、CSS 和 SVG 作为核心游戏表现层。开始可玩原型前，应根据首个实验的需求评估适合网页游戏的框架或引擎，并保持代码、资源和构建配置独立。

后续如果游戏页面需要更复杂玩法，再根据具体游戏选择合适框架，例如 Phaser、Three.js、React 或其他工具。

## 质量要求

- 开发前先确认当前阶段目标。
- 修改范围保持小而清楚。
- 每次实现后进行可用验证。
- 不把未验证功能标记为完成。
- 不随意改动与当前阶段无关的文件。
- 不同时实现多个 Game 1 阶段。
- 修改 Game 1 时，不顺带重构已经可用的主页。
