# Quick Engine 核心说明

- 这是 Quick 学习引擎的「心脏层」，**不依赖 UI、不依赖数据库、不依赖 Next.js**。
- 只关心：单词/句子内容、地图（Run）、玩家状态、得分、遗物、错题。

## 目录职责

- `types/`：所有领域类型定义（Word、Run、PlayerState、Score、Relic、Character 等）
- `config/`：引擎参数 & 模式预设（初始 HP、难度系数等）
- `content/`：外部内容（文本/CSV/DB） → 标准 `Word[]`
- `modes/roguelike/`：Roguelike 模式的地图生成 & 运行逻辑
- `progression/`：一局结束后的得分、XP、解锁规则
- `relics/`：遗物定义和对玩家/得分的影响
- `results/`：答题记录结构 & 错题收集

## 依赖规则

- Engine 层（本目录）不能 import React / Next / Prisma。
- App 层通过 `lib/quick-engine` 提供的函数来调用引擎。
