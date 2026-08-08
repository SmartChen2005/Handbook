# 项目 Git 工作方式

## 文档目的

本文件用于帮助后续 Codex 对话、AI 代理和开发者理解本项目的 Git 范围、分支用途和提交规则。

## 仓库范围

- 本项目只有一个 Git 仓库。
- 仓库覆盖整个网页游戏集合，包括：
  - 主页；
  - Game 1《No Signal》；
  - Game 2《Catwalk》；
  - Game 3 占位页；
  - 说明书与开发文档；
  - 测试、资源和开发日志。
- Catwalk 没有独立 Git 仓库。
- 一个提交属于整个仓库的历史，但提交实际影响的范围由该提交包含的文件差异决定。

因此：

- “Catwalk 提交”表示该提交只应包含 Catwalk 相关文件，不表示它存在于独立仓库中。
- 切换分支会切换整个仓库的跟踪状态，不只是切换某一个游戏目录。
- 回退某个提交会影响该提交实际修改的全部文件。

## 当前分支用途

- `master`：项目的主分支。
- `codex/catwalk-exploration`：当前 Catwalk 探索式开发分支。

Catwalk 的实验、反馈修订、白模玩法和相关文档目前保存在 `codex/catwalk-exploration`。

分支名称表达当前工作目的，不改变仓库范围。主页或 Game 1 文件依然存在于该分支中；除非任务明确涉及它们，否则不要顺带修改。

## 提交范围规则

每次提交应保持单一、可解释的目的：

- Catwalk 玩法提交只包含 Catwalk 页面、脚本、样式、测试、需求、探索记录和必要日志。
- 主页修改只包含主页相关文件和必要文档。
- Game 1 修改只包含 Game 1 相关文件和必要文档。
- 不把不同游戏的无关修改混入同一个提交。
- 不把用户或其他对话留下的未提交修改收入当前提交。

提交前必须运行：

```text
git status --short
git diff -- <本次文件>
```

暂存时优先写出明确文件路径：

```text
git add -- path/to/file-a path/to/file-b
```

如果工作区存在无关改动，不使用会一次暂存全部内容的命令，例如：

```text
git add -A
git add .
```

## Catwalk 小步存档规则

Catwalk 采用探索式开发：

1. 每轮选择一个可验证问题。
2. 实现一个小型实验或修订。
3. 进行与风险相称的验证。
4. 更新需求、探索记录和当天日志。
5. 为稳定步骤创建独立提交。
6. 根据玩家反馈继续修改、删除或重做。

提交不代表功能已经成为最终设计。白模实验即使后来被删除，也应保留在 Git 历史中，方便理解设计如何变化。

## 工作区已有改动

开始任务时，必须把现有未提交修改视为用户或其他对话的工作：

- 不覆盖；
- 不删除；
- 不擅自格式化；
- 不收入当前提交；
- 如果必须修改同一个文件，先检查差异并只追加或调整当前任务需要的部分。

如果无法安全区分修改来源，停止并向用户说明冲突。

## 安全检查与比较

查看当前状态：

```text
git status --short
git branch --show-current
```

查看某次 Catwalk 存档：

```text
git show --stat <commit>
git show <commit> -- pages/game2.html scripts/game2.js
```

比较两个版本：

```text
git diff <older-commit> <newer-commit> -- pages/game2.html scripts/game2.js styles/game2.css
```

查看 Catwalk 相关历史：

```text
git log --oneline -- pages/game2.html scripts/game2.js styles/game2.css docs/game2 dev-logs/game2
```

## 回退规则

- 在回退前先用 `git show` 确认提交的实际文件范围。
- 需要保留历史时，优先使用 `git revert <commit>` 创建反向提交。
- 如果一个提交混有多个项目文件，不能假设回退只影响 Catwalk。
- 不使用 `git reset --hard`、`git checkout --` 或其他会丢弃工作区内容的命令，除非用户明确要求并且目标已经核对。
- 工作区存在未提交修改时，回退前必须先确认不会覆盖这些修改。

## Git 历史与开发时间线的区别

Git 和 Catwalk 时间线承担不同职责：

- Git 保存精确的文件变化、提交顺序和可回退状态。
- `docs/game2/development-timeline.md` 保存便于阅读的主要里程碑、更新摘要和玩家反馈。
- 时间线会把小型修复合并到所属的主要版本中，因此时间线条目数少于 Git 提交数。
- 需要精确恢复代码时以 Git 为准；需要理解设计过程时先读时间线和探索记录。

可浏览时间线：

```text
pages/game2-timeline.html
```

长期文档：

```text
docs/game2/development-timeline.md
```

## 每次任务的开始检查

1. 阅读 `AGENTS.md` 和本文件。
2. 阅读当前任务对应的需求与标准。
3. 运行 `git branch --show-current`。
4. 运行 `git status --short`。
5. 确认哪些修改已经存在，哪些文件属于本次任务。
6. 更新当天开发日志中的本次目标。

## 每次任务的结束检查

1. 运行相关测试或可用验证。
2. 运行 `git diff --check`。
3. 检查 `git diff -- <本次文件>`。
4. 更新完成事项、验证结果、待办和风险。
5. 只暂存本次任务文件。
6. 创建目的明确的提交。
7. 再次运行 `git status --short`，确认剩余改动均不属于本次提交。
