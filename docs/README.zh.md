# Agent Tree // Forge

**一览全局，掌控每个代理，节省 token。**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#安装)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#安装)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#安装)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#实际效果)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#使用)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#行为方式)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#实际效果)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#使用)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#知识库)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#token-瘦身)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*你的 Claude Code 任务控制中心。*

实时可观测 · 交互式代理管理 · 原生终端集成

**Agent Tree // Forge** 是 [Claude Code](https://claude.com/claude-code) 的一个 mod（插件），在其终端中添加一个实时侧边面板。面板把当前会话运行的一切显示为一棵树：主对话、每个子代理和 workflow 运行，以及 advisor 的调用。每一项都带有模型、effort、状态、当前工具和上下文占用，顶部的标题区显示会话的上下文、用量限额和费用。

**适用场景**

**看清 token 花在哪里。然后，花得更少。**

在一次很长的 Claude Code 会话中，每次请求都要为它携带的一切再付一次费：项目的指令、工具列表和整个对话。Agent Tree // Forge 显示钱花在哪里，并砍掉不需要的部分。

| 功能 | 为我们节省了什么 | 代价 |
|---|---|---|
| [知识库](#知识库)：一个小的核心；其余部分只由需要它的任务读取 | 一周真实工作中 **费用的 20%**（$604 中的 $123） | 技能的运行，在你启动它们时 |
| [按阈值压缩](#按阈值压缩)：在 1M 的窗口上，它在 50% 时自行压缩 | 对真实记录的重放中 **主对话费用的 15–18%**（上限） | 一次摘要调用（对我们约 $0.41，从 452k token 降到 17k） |
| [Token 瘦身](#token-瘦身)：一键移除项目从不使用的内容 | **每次请求约 4.8k token**，对我们约每周 $9 | 无：它不调用任何模型 |

三者削减请求的不同部分（指令、对话、工具列表），所以可以并用；但它们的占比基于不同的总量，不能相加。这些数字来自我们自己的工作，你的结果可能不同：正因如此，知识库优化器会先根据你项目自己的工作，算出拆分是否划算。每一项测量都是公开的，连同其方法、成本和错误：[TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.zh.md)。

**观察与操控**
- **实时看到 Claude 在做什么：** 每个代理、子代理和 workflow 运行都在一棵树中，带有其模型、effort、状态和当前运行的工具。
- **用量一目了然：** 上下文窗口、5 小时和 7 天用量限额及其重置时间、估算费用，以及 advisor 的调用。
- **在面板中操控：** 切换会话的模型、effort 或 advisor，选择新子代理使用的设置，把运行中的代理切换到另一个模型，给代理发消息，或一键压缩。
- **卡住的代理：** 当同一失败反复出现了三次时，代理旁显示 `↻3`，让你在它烧掉更多 token 之前就发现。
- **让项目指令保持最新：** 用技能来建立、检查 Claude Code 加载到每个会话的知识库，并从工作本身中扩充它。

**运行环境**
- Claude Code 2.1.328 或更新版本，使用其终端界面，支持 Windows、macOS 或 Linux。它基于 Claude Code 的 mods API 运行，该 API 处于抢先体验阶段，各版本之间可能变化。
- 在全屏模式下，终端足够宽（约 110 列）时，面板停靠在对话旁；否则用 `/tree` 打开（见[面板没有出现？输入 `/tree`](#面板没有出现输入-tree)）。
- 界面支持 24 种语言。有科幻风格的 Forge HUD 外观和经典外观可选，并有可选的声音和通知。

它只做观察，除非你在面板中选择了某项，否则不会更改任何内容（Token 瘦身移除的工具也只在你按下后才生效）。它自己不调用模型：知识库技能和 `/compact` 在你按下按钮时于你的会话中运行；mod 在阈值处压缩时也是如此（默认开启，一个开关即可关闭）；若开启两个默认关闭的选项之一，则由 mod 启动某个技能。它唯一的网络请求是每日一次的自身更新检查，可以关闭（见[更新](#更新)和 [PRIVACY.md](../PRIVACY.md)）。

---

## 目录

- [新增内容](#新增内容)
- [实际效果](#实际效果)
- [安装](#安装)
  - [面板没有出现？输入 `/tree`](#面板没有出现输入-tree)
- [行为方式](#行为方式)
- [外观与声音](#外观与声音)
- [Windows 上的通知](#windows-上的通知)
- [使用](#使用)
- [设置](#设置)
  - [全局或仅本会话](#全局或仅本会话)
- [更新](#更新)
- [知识库](#知识库)
- [Token 瘦身](#token-瘦身)
- [按阈值压缩](#按阈值压缩)
- [Token 优化](#token-优化)
- [开发](#开发)
- [关键词](#关键词)
- [支持本项目](#支持本项目)
- [许可证](#许可证)

---

## 新增内容

各版本的变更按时间倒序列在 [RELEASE_NOTES.md](RELEASE_NOTES.zh.md) 中。知识库技能、Token 瘦身和上下文页面的指南也在 [`docs/`](./) 中：[KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.zh.md)、[TOKEN_DIET.md](TOKEN_DIET.zh.md)、[CONTEXT.md](CONTEXT.zh.md)，以及我们如何测量它们节省的量：[TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.zh.md)。

## 实际效果

**视频。** 一段带英语旁白的短视频展示代理树的工作过程。点击图片即可在 YouTube 上观看。知识库、Token 瘦身和上下文页面各有一段视频，位于下方各自的章节中。

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="视频：代理树，1 分 24 秒"></a></p>

**代理树**（1:24）。所有代理在一棵树中、标题区、等待批准或卡在失败上的代理、从面板进行控制、一次 workflow 运行。

<p align="center"><img src="hud-working.gif" width="588" alt="Claude 工作时的 Forge HUD：带有模型、上下文、限额和 advisor 的标题区；代理树，一颗彗星沿其线条向下运行；日志在最新一行逐字打出"></p>

**Claude 工作时。** 标题区概括整个会话：模型和 effort、上下文占用、用量限额和 advisor。下面每个代理一行，显示其模型、当前工具和上下文占用，一颗彗星沿树的线条向下运行。反复遇到同一失败的代理会显示黄色的 `↻` 和次数（这里是 explorer，`↻4 · 同一错误 4×`）。底部的日志逐字打出刚刚发生的事。

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="选择面板在标题区下方展开：会话的模型，正在使用的一项高亮"><br><b>选择面板。</b><code>▾</code> 会在标题区下方打开一个面板：会话的模型、effort 或 advisor，或新子代理使用的设置。选中后会运行与你手动输入相同的命令（<code>/model</code>、<code>/effort</code>、<code>/advisor</code>），在生效之前标题区会显示其待定状态。</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="面板底部的消息面板：一行 effort 和一条正在输入、要发给代理的消息"><br><b>给代理发消息。</b>代理行上的 <code>✎</code> 会在面板底部打开消息面板。运行中的代理在下一步读取该消息，已结束的代理则带着消息继续运行，使用输入框上方所选的 effort。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="一次 workflow 运行显示为一行，其代理在下方，并有一条显示它们状态的小队条"><br><b>Workflow 运行。</b>一次 workflow 运行占一行：名称、按状态统计的代理数、时间，以及显示它们状态的小队条。正在工作的代理挂在它下面，按下该行可显示全部代理。</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="一棵空树，雷达在“还没有子代理。”字样旁扫过"><br><b>空树。</b>在第一个子代理启动之前，雷达会在“还没有子代理。”旁扫过。标题区和日志照常工作。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="知识库页面：每个会话加载的内容、上次检查的结论、各技能的按钮和设置；一次快速检查等待本轮结束、运行，结论变为保持原样"><br><b>知识库页面。</b><code>t</code>，然后 <code>知识库</code>：每个会话加载的内容、上次检查的结论和变更，每个技能一个按钮。这里 <code>► 快速</code> 等待 Claude 的回合结束后运行，其结论由“手动整理”变为“保持原样”。</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Token 瘦身：优化页面上有四条新建议，然后是它的页面；移除了一个服务器和一个工具，随后把该工具恢复"><br><b>Token 瘦身。</b><code>t</code>，然后 <code>Token 瘦身</code>：每次请求都携带、但项目从不使用的内容。这里优化页面显示 <code>▲ 新增 4</code>；在其页面上用 <code>► 移除</code> 移除了一个 MCP 服务器和一个内置工具，又用 <code>↺ 恢复</code> 把该工具恢复。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="启动序列：标题逐字打出，各系统报告 OK，然后面板自行绘出"><br><b>启动。</b>面板第一次打开时，Forge HUD 会启动：标题逐字打出，各系统报告状态，然后面板自行绘出。动画选项或 Claude Code 的减少动态效果设置会让它和所有其他效果静止。</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## 安装

在终端中：

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

在会话内：

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### 面板没有出现？输入 `/tree`

只有在会话启动时、处于 Claude Code 全屏模式、且终端宽度约 110 列或更宽时，面板才会自动打开。其他情况下起初不会显示任何内容，这是正常的：

- **在提示符中输入 `/tree`。** 它会打开面板：在宽的全屏终端中停靠在对话旁，否则内嵌在提示符上方。`/tree close` 关闭它，`/tree` 再次打开。
- **刚在运行中的会话里安装？** 请先运行 `/reload-plugins` 或重启 Claude Code，让 mod 加载。
- **没有 `/tree` 命令？** 如果已有其他插件使用了这个名称，mod 的命令是 `/forge-tree`。
- **启动时打开**（一个选项，默认开启；在面板中按 `o`，或用 `/config`）决定它是否会自动打开。

## 行为方式

mod 只做观察。只有当你在面板中选择了某项，它才会更改内容：
- 会话的模型、effort 或 advisor（它替你运行 `/model`、`/effort` 或 `/advisor`，就像你输入的一样）；
- 本会话中新子代理使用的模型和 effort；
- 运行中子代理的模型，从其下一次请求起生效；
- 你从面板发给代理的消息，以及随之使用的 effort；
- mod 自己的设置，在其设置页面中（与 `/config` 设置的相同）；
- 对话的压缩，在其面板中确认之后（它运行 `/compact`，就像输入的一样；正在进行的回合会让它等到回合结束）；
- 在你设定的阈值处压缩，当它的 `自动` 开关打开时（默认开启；关闭后改为给出提示；见[按阈值压缩](#按阈值压缩)）；
- 一个知识库技能，由其页面的 `►` 触发（它运行该技能，就像输入的一样）；
- 项目知识库策略（`AI/README.md`）的两项设置：学习模式和大小上限，每次修改前都先备份。

只有三个选项会让 mod 自行启动某件事：两个启动知识库技能，默认都关闭（见[知识库](#知识库)）；一个启动压缩，默认开启（见[按阈值压缩](#按阈值压缩)）。其他每个钩子都原样传递其事件，mod 自身的故障也是如此。

## 外观与声音

它有科幻风格的外观 **Forge HUD**：带状态灯的标题栏、各组之间带标签的轨道、LED 进度条、作为树根紫色核心的主会话、带角括号的面板、霓虹色调，以及深色主题下的海军蓝底板。它还会动：一颗彗星沿树的每条线运行，Claude 工作时核心会跳动，新的日志行逐字打出，新代理的名字逐渐显现，完成的代理闪一下，失败的代理出现故障效果，面板展开，一条扫描线划过，雷达扫过空树，面板在第一次打开时启动。经典外观只需切换一个选项，动画选项会让这一切静止。它还可以为发生的事播放**科幻声音**：advisor 调用、代理启动、完成、失败或等待、回合结束、红色警报、上下文达到压缩阈值、面板上电。除 advisor 调用和新代理启动外，它们默认开启；每个都有自己的开关。

它还通过 Claude Code 自己的通知渠道发送**通知**，所以你离开终端也能收到：代理在等你、代理或 workflow 运行失败、workflow 运行完成、对你提示的主回答完成（你用 Esc 停止的、或由后台任务唤醒的回合不算），或出现红色警报。同一种通知最多每 10 秒一条（通知页面上的间隔设置：关、5、10、20、30 或 60 秒）；其间产生的会合并进下一条。在 Claude 桌面应用中，只有当你在 20 秒内（或间隔更短时按间隔）没有回到会话，通知才会显示；终端则在其通知渠道允许的范围内立即显示。在 Claude Code 于终端中没有渠道的地方（例如 Windows Terminal），mod 在 Windows 上会自己以 Windows 通知的形式显示（见 [Windows 上的通知](#windows-上的通知)）。它们默认开启，每个都有自己的开关；通知页面会显示上一条通知的结果。

## Windows 上的通知

Claude Code 通过其设置所指定的渠道（`/config` → Notifications）发送通知。保持 `auto` 时，该渠道在 Windows Terminal 中找不到可用项，所以单靠它在那里不会显示任何通知。这种情况下，mod 自己显示通知：

- **作为 Windows 通知**，通过 Windows 10 和 11 自带的 Windows PowerShell（无需安装模块）。Windows 将其列在 **Windows PowerShell** 名下，标题为 `Agent Tree // Forge`。
- **静音**，因为 mod 自己的声音已经代为发声（在声音开启时）。
- **每种一条**：在通知中心里，新的会替换旧的，所以不会堆积。
- **立即显示**：终端没有“仅当你离开时”的概念，所以使用默认开关时，每次主回答结束也会带来一条。任何事件都可以在通知页面关闭（`o`，然后 `通知事件`）。
- **仅在 Claude Code 没有渠道时**：当你在 Claude Code 中关闭了通知，或在那里选择了某个渠道（如终端响铃）时，绝不会显示。
- **横幅是否显示由 Windows 决定**：在勿扰模式下，或为 Windows PowerShell 关闭了通知时，它只会进入通知中心。

通知页面在其标题下方显示上一条通知的结果（`最近: ✓ 已作为 Windows 通知发送`，或为什么没有显示），那里的 `►` 会立即发送任一事件的测试通知。

## 使用

- 在全屏模式下，会话启动时如果终端足够宽（约 110 列或以上），面板会在对话旁打开。
- 否则，或关闭之后，用 `/tree` 打开。用 `/tree close` 关闭。
- 按 `ctrl+x tab` 聚焦面板。然后：
  - `↑` / `↓` 在面板的按钮之间移动（代理行有两到三个按钮：该行本身、`✎`，以及运行中代理的模型）。
  - `Enter` 或点击会在主视图中打开代理的记录。
  - `main` 行返回对话。
  - `f` 显示或隐藏已完成的代理。
  - `l` 显示或隐藏日志。`f` 和 `l` 都会为之后的会话记住。
  - `o` 打开设置页面：mod 的每个选项，按一下即可开关或步进（`开`/`关`、`− 5 +`），以及语言。所选内容会像 `/config` 保存的那样写入 Claude Code 的设置，对每个会话生效。其 `声音事件 ▸` 行打开声音页面：每个声音，带有 `►` 可立即试听，以及各自的开关。其 `通知事件 ▸` 行打开通知页面：每条通知，带有 `►` 可立即发送测试（一条提示会说明是否已发出、通过哪个渠道），以及各自的开关。
  - `t` 打开优化页面，每种减少 token 消耗的方法占一行。`知识库` 打开知识库页面（见[知识库](#知识库)），`上下文` 打开上下文页面：可以立即压缩，也可以设定面板提示压缩划算的阈值（见[按阈值压缩](#按阈值压缩)）。`t` 旁的黄色 `▲` 表示其中某个需要查看。
  - `h` 打开图例；它还说明如何关闭面板（`/tree close`）以及再次打开（`/tree`）。在某个页面（设置、声音、通知、优化、知识库、上下文）上，`h` 打开该页面自己的帮助，解释它的每一行和每个按钮。
  - 比面板更高的帮助或页面会分页：`j` 向下一页，`k` 向上一页，按键行上方的 `▲  ▼  9–16 / 34` 行作用相同。不会省略任何内容。
  - 在页面上，可以按的内容是青色：`►` 立即运行某项，`●` 标记正在使用的值，`○` 是另一个值，按一下即选中。
- 第二行中的 `▾Opus 5.5 · ▾xhigh`：按模型或 effort，在标题区下方的面板中选择另一个。面板替你运行 `/model` 或 `/effort`，所以 Claude Code 也会像你输入它们时那样，把该选择保存为新会话的默认值。在生效之前，该行会显示待定状态（`→ Sonnet`）。
- `◆ ▾Fable 5.2 advisor`：按下它来选择 advisor（Fable、Opus、Sonnet）或将其关闭；面板替你运行 `/advisor`。
- 上下文行中的 `▾47%`：按下它来压缩对话。标题区下方的面板会说明压缩读取什么，并请你确认（`► 立即压缩`）；然后面板替你运行 `/compact`。Claude 工作时，它等待回合结束（`‖ 已排队`），然后该行显示 `压缩中`。当上下文达到压缩阈值时，`▾` 会闪动（见[按阈值压缩](#按阈值压缩)）。
- `代理  模型: ▾auto   effort: ▾auto`：新子代理使用的设置，仅限本会话。在这里选择的模型即使在 Claude 要求另一个模型时也生效（fork、恢复的运行和 workflow 代理除外）。在这里选择的 effort 会随之后启动的子代理的每次请求发送；已在工作的代理保持其原有设置。`/resume` 会带回该会话的选择。
- 运行中子代理行上的 `▾Haiku 5.5 · low`：按模型，从该代理的下一次请求起把它切换到另一个模型（`auto` 把它自己的模型还给它）。新模型会按其自己的价格重新读取该代理的上下文。该行的其余部分仍然打开该代理的记录。运行中代理的 effort 无法切换：Claude Code 保持其运行开始时的级别。
- 代理行上的 `✎`：给该代理写一条消息。面板底部会打开一个带边框的面板，里面是发送时使用的 effort（`auto` 保持该代理自己的），其下是一个三行可滚动的输入框（`↑` / `↓` 在其中移动）；`Enter` 发送，`Shift+Enter` 换行，`×` 关闭。运行中的代理在下一次请求时读取它；已结束的代理带着它继续运行。日志会记录每条已发送的消息；未送达的消息会保持面板打开并说明原因。面板关闭期间，你输入的内容会保留。
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` 是一次 workflow 运行：整个运行占一行，显示其名称、开始时间（有空间时）、启动了多少个代理及其状态，以及它的用时。下面是工作中、等待中或失败的代理；已完成的只计数。按该行显示它的全部代理，再按则折叠（`f` 显示每个运行的）。workflow 脚本的描述在下一行。日志记录运行的开始和结束方式，不记录它的每个代理。运行中的代理不接受消息和模型切换：在一次测试中，发给其中一个的消息没有到达 workflow，而是在之后启动了该代理的第二次运行。
- 树底部的 `+ 另外 n 个`，在面板放不下所有代理的地方：按下它可以翻阅整棵树，一行一个代理，标题区和按键保持不动。`▲` 和 `▼` 翻页（每页保留前一页的最后一行），`×` 返回。一旦全部又能放下（面板变高、代理结束），面板会自动返回。
- 顶行末尾的 `▾en` 是面板的语言。按下它（点击，或 `ctrl+x tab`、方向键和 `Enter`），在标题区下方打开的面板中从 24 种语言中选择：English、Magyar、Čeština、Dansk、Deutsch、Español、Français、Hrvatski、Italiano、Nederlands、Norsk、Polski、Português、Română、Slovenčina、Slovenščina、Srpski、Suomi、Svenska、Türkçe、Ελληνικά、日本語、한국어、中文。所选语言对每个会话保留。在你选择之前，面板跟随 Claude Code 的 `language` 设置，然后是系统的显示语言，否则为英语。

| 符号 | 含义 |
|---|---|
| `⠹` | 运行中（旋转符号以模型的颜色绘制） |
| `✓` | 完成（绿色） |
| `✗` | 失败 |
| `■` | 已停止（黄色） |
| `◌` | 启动中（以模型的颜色） |
| `‖` | 等待中 |
| `○` | 空闲（以模型的颜色） |
| `◆` | advisor 调用（服务器端工具；由 Claude 决定何时调用）。在上下文行正下方，advisor 区块显示其模型、主会话和代理各调用了多少次、上一次调用（谁、多久前、用时多长）以及调用的平均时长 |
| `◆2` | 在代理旁：它向 advisor 询问了两次 |
| `ctx` | 上下文窗口占用，以天气表示，即 token-weather 的刻度：☀ <25% 黄色，☁ <50% 青色，☂ <75% 蓝色，☇ <90% 洋红色，↯ 90%+ 红色 |
| `643.6k / 1M` | 上下文行：已用 token 与窗口大小之比，写法与 token-weather 的带状行相同 |
| `▾47%` | 上下文占用；按下它来压缩对话（确认后运行 `/compact`）；在压缩划算时闪动（压缩的提示） |
| `‖ 已排队` / `压缩中` | 你要求的压缩，先等待回合结束，然后运行；知识库技能同样先显示 `‖ 已排队`，然后是旋转符号 |
| `▲ +23.7k` / `▼` | 在上一个主回合中上下文增加或减少了多少（压缩会使其减少） |
| `~` | 上下文占用是本地估算：在启动、`/resume`、`/clear` 或压缩之后，直到第一次回复将其测量 |
| `≈$` | 客户端的费用估算，不是账单 |
| `会话` / `全部` | 套餐的用量，每个窗口一行（会话的 5 小时；一周的，计入所有模型的使用）：一条进度条和已用比例（绿色，60% 起黄色，90% 起红色；两者都可设置），然后是重置时间（本地时间，其他日期用其名称：`周五 18:12`）以及距离重置的时间（`重置 16:24 · 2小时12分后`）。窄面板中称为 `5h` 和 `7d`。只有在某次响应报告了限额之后这些行才会出现，且仅限订阅用户；从会话开始起会显示最近已知的限额，标有 `~`（已重置的窗口不显示），直到某次响应确认它们。`/resume` 或 `/clear` 会保留它们：它们属于账户，而不是会话 |
| `▾en` | 面板的语言；按下它从 24 种中选择 |
| `▾Opus 5.5` / `▾xhigh` | 会话的模型和 effort；按下来更改（运行 `/model` / `/effort`） |
| `→ Sonnet` | 面板请求的模型或 effort，在生效之前显示 |
| `◆ ▾Fable 5.2` | advisor；按下来更改或关闭（运行 `/advisor`） |
| `代理 ▾auto` | 新子代理在本会话中使用的设置：其模型和 effort |
| `▾Haiku 5.5` | 在运行中代理的行上：从其下一次请求起切换其模型 |
| `▾→Sonnet` | 对运行中代理的切换，在有请求带着它发出之前显示 |
| `✎` | 在代理的模型旁：给它发消息（已结束的会继续运行） |
| `▣` | 一次 workflow 运行，其代理在下方，使用树的线条颜色（失败时为红色）；按下显示它的全部代理 |
| `× 6  4✓ 1⠹ 1✗` | workflow 运行的代理：启动了多少个，然后是完成（绿色）、工作中（模型的颜色）、失败（红色）的数量；等待 `‖` 和已停止 `■` 为黄色 |
| `▲  ▼  9–16 / 34  ×` | 按下 `+ 另外 n 个` 之后，一次一页显示整棵树：翻页、显示的行数及总数、返回 |
| `▲  ▼  9–16 / 34` | 比面板更高的帮助或页面；`j` 和 `k` 也可以翻页 |
| `►` | 在页面上：立即运行某项（技能、声音、测试通知、压缩） |
| `●` / `○` | 在页面上：正在使用的值 / 另一个值，按一下即选中 |
| `t` 旁的 `▲` | 某个优化页面需要查看：知识库（超过了大小上限、需要处理的结论、可供学习的压缩）、Token 瘦身（新建议）或上下文（压缩的提示） |
| 代理旁的 `↻3` | 同一失败在它最近的调用中出现了 3 次（Token 瘦身的循环标记；它只做观察） |
| `· high` | effort，位于会话和每个代理的模型旁：low、med、high、xhigh、max（窄面板：lo、md、hi、xh、mx） |

## 设置

这些在面板的设置页面（`o`）或 `/config` 中设置；两者的保存方式相同。它们是**全局**的：Claude Code 把它们保存在你的用户设置中（`~/.claude/settings.json`，`pluginConfigs` 下），对每个会话和每个项目生效。用 `--plugin-dir` 运行的副本有自己的设置（`forge-agent-tree@inline`），与已安装的分开。

| 选项 | 默认值 | |
|---|---|---|
| 启动时打开 | 开 | 交互会话启动时打开面板 |
| Forge HUD | 开 | 科幻外观；关闭：经典外观。在浅色或 ANSI 主题下，它保留 Claude Code 的命名颜色，不绘制底板 |
| 动画 | 开 | Claude 工作时的旋转符号；沿三格或更长的进度条运行的光，以及沿树的每条线向下的脉冲，空闲时也有。Claude Code 的减少动态效果设置也会将其关闭 |
| 宽度 | 56 | 停靠面板请求的列数；手动拖动的宽度优先 |
| 日志行数 | 5 | 面板显示多少行日志（0 到 20；窄视图最多一行）；0 隐藏日志 |
| 限额: 黄色起点 | 60 | 会话或全部模型的进度条变黄、HUD 指示灯显示 CAUTION 的比例（%） |
| 限额: 红色起点 | 90 | 它变红、指示灯显示 CRITICAL 的比例（%）；高于黄色起点 |
| 声音 | 开 | 一次控制面板的所有声音；每个事件在声音页面上有自己的开关：代理完成、代理失败、代理等待、回合完成、红色警报、压缩和上电为开，advisor 调用和代理启动为关。macOS 自己播放它们，Windows 通过 PowerShell，Linux 通过 `paplay` 或 `aplay` |
| 通知 | 开 | 一次控制所有通知，通过 Claude Code 的通知渠道（`/config`）；每个事件在通知页面上有自己的开关，全部为开：代理等待、失败、workflow 完成、回合完成、红色警报；那里的间隔默认为 10 秒，决定同一种通知最多多久来一条。文本会写出代理名、workflow 运行或你提示的开头。在 Windows 上，Claude Code 于终端中没有渠道的地方，mod 通过 PowerShell 以 Windows 通知的形式显示（见 [Windows 上的通知](#windows-上的通知)） |
| 提示上方的行 | 开 | 面板关闭时，提示上方的一行，读法与 token-weather 相同，在 token-weather 绘制图表的位置显示面板自己的上下文条，其后是正在工作的代理：`☁ 多云  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k 上一轮  ⠹ 2 运行中 · 1 等待`。在 token-weather 自己的行也在的地方，这一行只保留正在工作的代理 |
| 自动更新 | 开 | 从 marketplace 安装的副本每天一次检查 GitHub 上是否有更新版本并安装（见[更新](#更新)） |
| 知识库: 检查方式 | 脚本 | 知识库页面启动检查时的计数方式：`脚本`（Node；精确，token 更少）或 `模型`（无需 Node；token 更多，不太精确）。`关` 在页面上不显示实时数字，只显示上次报告的，也没有自动化（见[知识库](#知识库)） |
| 知识库: 自动化 | 开 | 在启动时、编辑过知识库文件的回合之后以及按其定时器，重新统计知识库页面的数字；出现问题时 `t` 旁会显示黄色的 `▲`。它只读取文件，不耗 token |
| 知识库: 定时器 | 10 | 自动化开启时，它还会每隔这么多分钟（0、5、10 或 30）统计一次，以便在其他编辑器中所做的编辑也能显示 |
| 知识库: 自动检查 | 关 | 自动化开启时，出现新问题时，mod 会在 Claude 空闲时自行启动快速检查，知识库的每个状态一次。它消耗 token |
| 知识库: 压缩后学习 | 关 | 对话被压缩后，mod 在回合结束时自行启动学习，每次压缩一次。它消耗 token |
| Token 瘦身 | 开 | 根据项目的本地记录，测量每次请求都携带、但此项目从不使用的内容；不耗 token（见 [Token 瘦身](#token-瘦身)） |
| Token 瘦身: 循环标记 | 开 | 当同一失败在最近 40 次调用中出现 n 次时，在代理旁显示 `↻n`；它只做观察 |
| Token 瘦身: 移除工具 | 开 | 建议项目从未使用的工具和 MCP 服务器；`► 移除` 把某项从此项目的会话中移除，`↺ 恢复` 把它带回来。关：不建议也不移除任何内容 |
| 压缩: 阈值 | 50 | 回合结束时，从上下文窗口的这个占比（%）起，面板提示压缩划算：标题区的 `▾` 闪动，声音和提示框各出现一次。20 到 90，步长 5，或关闭；在上下文比上一次的下限增长 200k token 之前绝不提示（见[按阈值压缩](#按阈值压缩)） |
| 压缩: 自动 | 开 | 到达阈值时，mod 在回合结束时自行运行 `/compact`，而不是给出提示；子代理或 workflow 运行工作期间绝不运行。它要花一次摘要调用，并且细节会丢失 |
| 压缩: 提示框 | 开 | 给出提示时弹出的提示框，每个周期一次；mod 自行压缩时没有。它的声音在声音页面上（`压缩`） |

### 全局或仅本会话

面板设置的内容及其持续时间：

| 保留范围 | 内容 | 位置 |
|---|---|---|
| **全局**，每个会话 | 上面的选项 | Claude Code 的用户设置（`pluginConfigs`） |
| | 面板的语言（`▾en`） | mod 自己的存储 |
| | 会话的模型（`▾Opus 5.5`）、effort（`▾xhigh`）和 advisor（`◆ ▾Fable`） | Claude Code 的设置：面板运行 `/model`、`/effort` 和 `/advisor`，它们把这些保存为新会话的默认值 |
| | 是否显示已完成的代理（`f`）和日志（`l`） | mod 自己的存储 |
| | 上次更新检查的时间（每天一次，见[更新](#更新)） | mod 自己的存储 |
| **本项目** | 知识库的学习模式和大小上限 | 项目的策略 `AI/README.md`，由知识库页面修改（先在 `AI/.kb/` 下备份）；一经提交，参与该项目的每个人都共用它 |
| | mod 自行检查过知识库的哪个状态（知识库: 自动检查） | mod 自己的存储，按项目文件夹 |
| | Token 瘦身的测量结果、你移除或保留的工具 | mod 自己的存储，按项目文件夹 |
| **仅本会话** | 新子代理使用的模型和 effort（`代理  模型: ▾auto   effort: ▾auto`） | mod 自己的存储，按会话：`/resume` 会带回它们，新会话从 `auto` 开始 |
| | 切换到另一个模型的运行中子代理 | 该代理，在其运行期间 |
| | 随发给子代理的消息一起发送的 effort | 该代理接下来的请求 |
| | 压缩的设置，当上下文页面上 `本会话` 生效时（默认如此） | 会话的记录：`/resume` 会带回它们；新会话从全局设置的副本开始 |
| | 展开或折叠的 workflow 运行、显示的视图（树、帮助、页面） | 直到会话结束 |

## 更新

Claude Code 只有在某个 marketplace 开启了自动更新时才会更新其中的插件，而对于官方之外的 marketplace，它是关闭的。所以 mod 自己检查：

- **时间：** 每天一次，在交互会话启动时；它绝不会拖慢启动。
- **方式：**
  1. `claude plugin list --json` 告诉它已安装的版本，以及它是否来自 marketplace。从文件夹运行的副本（`--plugin-dir`）绝不会被更新。
  2. 一次请求读取 GitHub 上仓库 `plugin.json` 中的版本。
  3. 只有当该版本更高时，它才运行 `claude plugin update forge-agent-tree@<marketplace>`。
- **之后：** 一条通知说明新版本已安装；`/reload-plugins` 或重启后加载。如果更新失败，通知会给出需要手动运行的命令，且不会再次尝试该版本。
- **关闭：** 自动更新选项（设置页面，或 `/config`），或设置了以下任一项：`DO_NOT_TRACK`、`DISABLE_AUTOUPDATER`、`DISABLE_UPDATES`、`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`。
- **隐私：** 检查发送什么、发给谁，见 [PRIVACY.md](../PRIVACY.md)。

也可以为这个 marketplace 开启 Claude Code 自己的自动更新：`/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update。

## 知识库

Claude Code 会把项目的指令文件（`CLAUDE.md` 及其导入的内容）加载到每个会话和它启动的每个代理中。mod 带来四个技能，让该文件保持精简和最新：

- **`forge-kb-init`** 建立一个小的核心（`AGENTS.md`），带有主题文件的映射表（任务只在需要时才读取它们）、一份策略和一条学习规则。它会问几个问题，建议文件，只有在你批准后才写入。它绝不覆盖。
- **`forge-kb-check`** 检查大小、重复、过时的文字、矛盾和失效引用，并说明是保持原样、整理还是拆分。它只读取。
- **`forge-kb-learn`** 保留会话教会的内容，标准严格并附有证据。它按项目的策略，要么自动写入并记录，要么先提出建议。
- **`forge-kb-optimize`** 在值得的地方拆分核心：它先根据项目自己最近的任务估算，哪些内容离开核心、与任务将读回的内容相比如何，只有在平衡值得时才逐字搬移文本。它还会按节拆分超出大小上限的主题文件，只拆一层。它还会整理检查发现的问题，并在要求时逐行检查。它只在你批准后写入，并附备份。

按 `t`，然后选 `知识库`。该页面显示每个会话加载的内容、上次检查的结论和之后的变更，每个技能一个按钮，以及策略的学习模式和大小上限。在知识库建立之前，原位会显示一个 `入门` 区块，给步骤编号并标出该做的一步。一次运行是你会话的一个普通回合，会消耗 token。除非你开启两个选项之一，否则不会自动运行任何内容。

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="视频：知识库，1 分 19 秒"></a></p>

**知识库**（1:19）。Init 提问并给出建议，检查给出结论，日常工作不断充实它，优化器则规划拆分。

关于它的一切，从最初的设置到各种结论，都在 [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.zh.md) 中。

## Token 瘦身

每次请求都携带会话的工具、它可按需加载的工具列表、MCP 服务器的指令和技能列表，无论工作是否用到它们。Token 瘦身根据你机器上项目自己的会话，测量每次请求携带的、项目从不使用的内容，以每次请求的 token 数和一周的费用表示。

- **工具和 MCP 服务器**：在两周内至少 10 个会话中都没有被使用过的，会被建议移除：`► 移除` 把某项从此项目的会话中移除，`✕ 保留` 停止该建议，`↺ 恢复` 把某项带回来。运行中的对话在下一次压缩前保留其工具，因此缓存不受影响。
- **循环标记：** 当同一失败在最近的调用中出现三次时，代理旁显示 `↻3`。它只做观察。
- **不调用模型，不耗 token，不写任何文件。** 工作界面、你自己的工具和网络从不会被建议移除。

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="视频：Token 瘦身，1 分 34 秒"></a></p>

**Token 瘦身**（1:34）。每次请求都携带、项目却从不使用的内容：一键移除，同样轻松地恢复。

按 `t`，然后选 `Token 瘦身`。关于它的一切都在 [TOKEN_DIET.md](TOKEN_DIET.zh.md) 中。

## 按阈值压缩

每次请求都从提示缓存中读取整个对话。在 1M 的窗口上，Claude Code 自行压缩之前（在接近窗口上限时，或空闲约一小时后），对话可能增长到几十万 token，而每次请求都要为全部内容付费。压缩会用摘要取而代之，因此之后的请求携带得更少。

- **默认自动压缩：** 回合结束时，如果上下文达到了阈值（默认 50%），mod 会自行运行 `/compact`，没有声音也没有提示框；日志会记下这一次压缩。
- **用开关改为提示：** 关闭 `自动` 后，标题区的 `▾` 会改为闪动，上下文页面会说明现在压缩每次请求能省多少，声音和提示框各出现一次。由你决定：页面上的 `上下文` 行在确认后进行压缩。
- **只在划算时：** 在上下文比上一次的下限（上一次压缩刚结束时一次请求携带的内容）增长 200k token 之前绝不压缩，超过 90% 时绝不压缩（Claude Code 自己的压缩会先发生），子代理或 workflow 运行工作期间不压缩，距上一次压缩不到 10 分钟也不压缩。在 200k 的窗口上这几乎从不成立，那里 Claude Code 自己的压缩就够了。
- **全局或本会话：** 设置来自本会话自己的设置（默认），或来自全局选项（`/config`）。会话开始时两者相同，并在 `/resume` 后保持不变。在页面上做的更改只留在本会话；要同时更改新会话的设置，请先选择 `全局`，或在 `/config` 中设置。

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="视频：上下文页面，1 分 4 秒"></a></p>

**上下文页面**（1:04）。对话进行到了哪里、在回合结束时于阈值处压缩，或只给出提示。

压缩要花一次摘要调用，并且细节会丢失：Claude 可能会再次读取文件。按 `t`，然后选 `上下文`。关于它的一切见 [CONTEXT.md](CONTEXT.zh.md)；我们如何在真实记录上为它估价，见 [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.zh.md#按阈值压缩)。

## Token 优化

我们正在研究如何在不让回答变差的前提下花更少的 token。

- **知识库优化** 让每个会话加载的内容保持精简：一个核心，以及只在任务需要时才读取的主题文件。设置、检查、学习和优化器随 mod 一起提供（见[知识库](#知识库)）；这个方法手动也能用。
- **Token 瘦身** 测量每次请求都携带、但项目从不使用的内容，并可一键移除未使用的工具（见 [Token 瘦身](#token-瘦身)）。
- **按阈值压缩** 在压缩变得划算时就压缩对话（默认开启），或在关闭该开关后，告诉你何时划算（见[按阈值压缩](#按阈值压缩)）。
- **委派提示** 仍处于研究阶段。当任务可以拆分时，模型会把其中的部分交给子代理，每个使用适合该部分的模型和 effort 级别。

我们公开记录这一切：方法、测量、成本和错误都在 [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.zh.md) 中。

## 开发

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

文件：
- `hooks/register.tsx`：各个钩子。
- `hooks/model.ts`：以纯函数表示的状态变化。
- `hooks/layout.ts`：按其列数和行数排版的面板行。
- `hooks/format.ts`：名称、数字和宽度；以面板语言表示的时间。
- `hooks/words.ts` 和 `hooks/langs-*.ts`：面板在其 24 种语言中的文字。
- `hooks/update.ts`：每日更新检查，以纯决策函数实现。
- `hooks/kb/`：知识库的决策，以纯函数实现，由技能的脚本和面板共用。
- `scripts/`：技能的 Node 入口（Node 22.18 或更新版本）；它只读写文件。
- `skills/forge-kb-*/`：知识库技能。
- `types/index.d.ts`：`$.state` 契约。

## 关键词

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## 支持本项目

**Agent Tree // Forge** 由个人独立开发和维护，免费提供。

如果这个插件为你节省了开发时间、帮助了你的业务，或让你的日常工作更轻松，请考虑在 GitHub 上给仓库点一个 ⭐。

- ⭐ [为仓库加星](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 分享你的反馈和使用体验
- 🐛 [报告问题并提出改进建议](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 向其他开发者推荐这个插件
- ☕ 考虑赞助它的持续开发

哪怕只是一个 GitHub 星标，也是一种有意义的感谢方式。

**开源软件可以免费使用，但创建和维护它并不免费。**

---

## 许可证

Apache-2.0
