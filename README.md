# Agent Tree // Forge

**See everything. Control every agent. Spend fewer tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#install)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#install)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#install)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#see-it-in-action)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#use)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#how-it-behaves)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#see-it-in-action)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#use)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#knowledge-base)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#token-diet)

[![Listed in ToolIndex](https://toolindex.org/badges/forge-agent-tree-41a84dce.svg)](https://toolindex.org/tools/forge-agent-tree-41a84dce/)

[English](README.md), [Magyar](docs/README.hu.md), [Čeština](docs/README.cs.md), [Dansk](docs/README.da.md), [Deutsch](docs/README.de.md), [Español](docs/README.es.md), [Français](docs/README.fr.md), [Hrvatski](docs/README.hr.md), [Italiano](docs/README.it.md), [Nederlands](docs/README.nl.md), [Norsk](docs/README.no.md), [Polski](docs/README.pl.md), [Português](docs/README.pt.md), [Română](docs/README.ro.md), [Slovenčina](docs/README.sk.md), [Slovenščina](docs/README.sl.md), [Srpski](docs/README.sr.md), [Suomi](docs/README.fi.md), [Svenska](docs/README.sv.md), [Türkçe](docs/README.tr.md), [Ελληνικά](docs/README.el.md), [日本語](docs/README.ja.md), [한국어](docs/README.ko.md), [中文](docs/README.zh.md)

*Your mission control for Claude Code.*

Real-time observability · Interactive agent management · Native terminal integration

**Agent Tree // Forge** is a mod (a plugin) for [Claude Code](https://claude.com/claude-code) that adds a live side pane to its terminal. The pane shows everything the current session runs as one tree: the main conversation, every subagent and workflow run, and the advisor's calls. Each comes with its model, effort, status, current tool and context use, under a header with the session's context, usage limits and cost.

**What it is good for**

**See where your tokens go. Then spend fewer of them.**

In a long Claude Code session every request pays again for all it carries: the project's instructions, the tool list and the whole conversation. Agent Tree // Forge shows where the money goes, and cuts what is not needed.

| Feature | What it saved us | Its price |
|---|---|---|
| [Knowledge base](#knowledge-base): a small core; the rest is read only by the task that needs it | **20% of the cost** over a week of real work ($123 of $604) | the skills' runs, when you start them |
| [Compaction at a threshold](#compaction-at-a-threshold): on a 1M window it compacts on its own at 50% | **15–18% of the main conversations' cost** in a replay of real transcripts (an upper bound) | a summary call (for us about $0.41, from 452k tokens to 17k) |
| [Token Diet](#token-diet): on a press, leaves out what the project never uses | **about 4.8k tokens from every request**, for us about $9 a week | nothing: it calls no model |

The three cut different parts of a request (the instructions, the conversation, the tool list), so they work side by side, but their shares are of different totals and do not add up. The figures come from our own work, and yours may differ: this is why the knowledge base optimizer first works out, from your project's own work, whether a split pays. Every measurement is public, with its method, its cost and its mistakes: [TOKEN_OPTIMIZATION.md](docs/TOKEN_OPTIMIZATION.md).

**See and steer**
- **What Claude does, live:** every agent, subagent and workflow run in one tree, with its model, effort, status and the tool it runs now.
- **Usage at a glance:** the context window, the 5-hour and 7-day usage limits with their reset times, the estimated cost, and the advisor's calls.
- **Steering from the pane:** switch the session's model, effort or advisor, choose what new subagents get, move a running agent to another model, send an agent a message, or compact on a press.
- **A stuck agent:** `↻3` beside an agent when the same failure came back three times, so you see it before it burns more tokens.
- **Project instructions kept current:** skills that set up, check and grow, from the work itself, the knowledge base Claude Code loads into every session.

**Where and with what**
- Claude Code 2.1.328 or newer, in its terminal interface, on Windows, macOS or Linux. It runs on Claude Code's mods API, which is early access and may change between releases.
- The pane docks beside the chat in fullscreen mode when the terminal is wide enough (about 110 columns); otherwise `/tree` opens it (see [The pane does not show up?](#the-pane-does-not-show-up-type-tree)).
- Its interface speaks 24 languages. It comes in a sci-fi look, the Forge HUD, or a classic one, with optional sounds and notifications.

It watches, and changes nothing unless you pick something in the pane (a tool the Token Diet leaves out, too, only on your press). It makes no model calls of its own: the knowledge base skills and `/compact` run in your session when you press them, when the mod compacts at the threshold (on by default; one switch turns it off), or, with one of two options that are off by default, when the mod starts a skill. Its only network call is a daily check for its own update, which you can switch off (see [Updates](#updates) and [PRIVACY.md](PRIVACY.md)).

---

## Table of contents

- [What's New?](#whats-new)
- [See it in action](#see-it-in-action)
- [Install](#install)
  - [The pane does not show up? Type `/tree`](#the-pane-does-not-show-up-type-tree)
- [How it behaves](#how-it-behaves)
- [Look and sound](#look-and-sound)
- [Notifications on Windows](#notifications-on-windows)
- [Use](#use)
- [Options](#options)
  - [Global or this session only](#global-or-this-session-only)
- [Updates](#updates)
- [Knowledge base](#knowledge-base)
- [Token Diet](#token-diet)
- [Compaction at a threshold](#compaction-at-a-threshold)
- [Token optimization](#token-optimization)
- [Develop](#develop)
- [Keywords](#keywords)
- [Support the Project](#support-the-project)
- [License](#license)

---

## What's New?

What changed in each version, the newest first, is in [RELEASE_NOTES.md](docs/RELEASE_NOTES.md). The guides to the knowledge base skills, the Token Diet and the context page are in [`docs/`](docs/) too: [KNOWLEDGE_BASE.md](docs/KNOWLEDGE_BASE.md), [TOKEN_DIET.md](docs/TOKEN_DIET.md), [CONTEXT.md](docs/CONTEXT.md), and how we measure what they save, [TOKEN_OPTIMIZATION.md](docs/TOKEN_OPTIMIZATION.md).

## See it in action

**Video.** A short video, narrated in English, shows the agent tree at work. Click the picture to watch it on YouTube. The knowledge base, the Token Diet and the context page each have a video in their own sections below.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="docs/video-tree.jpg" width="588" alt="Video: the agent tree, 1 minute 24 seconds"></a></p>

**The tree** (1:24). Every agent in one tree, the header, an agent waiting for approval or stuck on a failure, steering from the pane, a workflow run.

<p align="center"><img src="docs/hud-working.gif" width="588" alt="The Forge HUD while Claude works: the header with the model, context, limits and advisor; the agent tree with a comet running down its lines; the log typing in its newest row"></p>

**While Claude works.** The header sums up the session: the model and effort, the context's fill, the usage limits and the advisor. Under it every agent is a row with its model, its current tool and its context use, and a comet runs down the tree's lines. An agent that keeps running into the same failure gets a yellow `↻` and the count (here the explorer, `↻4 · same failure 4×`). The log at the foot types in what just happened.

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/hud-picker.gif" width="100%" alt="A choice panel unfolding under the header: the session's model, the one in use lit"><br><b>Choice panels.</b> A <code>▾</code> opens a panel under the header: the session's model, effort or advisor, or what new subagents get. Picking one runs the same command you would type (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), and the header shows it pending until it takes effect.</td>
    <td width="50%" valign="top"><img src="docs/hud-message.gif" width="100%" alt="The message panel at the pane's foot: an effort line and a message being typed to an agent"><br><b>A message to an agent.</b> The <code>✎</code> on an agent's row opens a message panel at the pane's foot. A running agent reads the message at its next step, and a finished one is resumed with it, at the effort chosen above the field.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/hud-workflow.gif" width="100%" alt="A workflow run as one row with its agents under it and a squad bar of their states"><br><b>Workflow runs.</b> A workflow run is one row: its name, its agents counted by state, its time, and a squad bar of their states. Its agents at work hang under it, and a press on the row shows all of them.</td>
    <td width="50%" valign="top"><img src="docs/hud-empty.gif" width="100%" alt="An empty tree with a radar sweeping beside the words No subagents yet"><br><b>An empty tree.</b> Until the first subagent starts, a radar sweeps beside “No subagents yet.” The header and the log work as ever.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/hud-knowledge.gif" width="100%" alt="The knowledge base page: what every session loads, the last check's verdict, the skills' buttons and the options; a quick check waits for the turn, runs, and turns the verdict to leave it"><br><b>The knowledge base page.</b> <code>t</code>, then <code>Knowledge base</code>: what every session loads, the last check's verdict and what changed, with a button for each skill. Here <code>► quick</code> waits for Claude's turn to end, runs, and its verdict turns from “tidy it by hand” to “leave it”.</td>
    <td width="50%" valign="top"><img src="docs/hud-diet.gif" width="100%" alt="The Token Diet: four new proposals on the optimizations page, then its page; a server and a tool are left out, and the tool is given back"><br><b>The Token Diet.</b> <code>t</code>, then <code>Token Diet</code>: what every request carries that the project never uses. Here the optimizations page shows <code>▲ 4 new</code>; on the page an MCP server and a built-in tool are left out with <code>► leave out</code>, and the tool is given back with <code>↺ give back</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/hud-boot.gif" width="100%" alt="The boot sequence: the title types in, the systems report OK, then the pane draws itself in"><br><b>The boot.</b> The first time the pane opens, the Forge HUD boots: the title types in, the systems report, then the pane draws itself in. The Motion option, or Claude Code's reduced-motion setting, stills this and every other effect.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Install

From a terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Inside a session:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### The pane does not show up? Type `/tree`

The pane opens by itself only when a session starts, in Claude Code's fullscreen mode, in a terminal about 110 columns wide or more. Anywhere else nothing shows at first, and that is expected:

- **Type `/tree` in the prompt.** It opens the pane: beside the chat in a wide fullscreen terminal, else inline above the prompt. `/tree close` closes it, and `/tree` brings it back.
- **Just installed it inside a running session?** Run `/reload-plugins` or restart Claude Code first, so the mod loads.
- **No `/tree` command?** If another plugin already uses the name, the mod's command is `/forge-tree`.
- **Open on start** (an option, on by default; `o` in the pane, or `/config`) decides whether it opens by itself at all.

## How it behaves

The mod watches. It changes something only when you pick it in the pane:
- the session's model, effort or advisor (it runs `/model`, `/effort` or `/advisor` for you, as if typed);
- the model and effort new subagents get, for the session;
- a running subagent's model, from its next request;
- a message you send an agent from the pane, and the effort it goes with;
- the mod's own options, on its options page (as `/config` sets them);
- a compaction of the conversation, once you confirm it in its panel (it runs `/compact`, as if typed; a running turn holds it until its end);
- a compaction at the threshold you set, with its `On its own` switch on (on by default; switched off, a hint comes instead; see [Compaction at a threshold](#compaction-at-a-threshold));
- a knowledge base skill, from its page's `►` (it runs the skill, as if typed);
- the two settings of a project's knowledge base policy (`AI/README.md`): the learning mode and the size limits, each with a backup first.

Only three options let the mod start something by itself: two a knowledge base skill, both off by default (see [Knowledge base](#knowledge-base)), and one a compaction, on by default (see [Compaction at a threshold](#compaction-at-a-threshold)). Every other hook passes its event on unchanged, and so does a fault in the mod.

## Look and sound

It comes in a sci-fi look, the **Forge HUD**: a title bar with a status lamp, labelled rails between the groups, LED bars, the main session as a violet core at the tree's root, panels in corner brackets, a neon palette and a navy plate on a dark theme. And it moves: a comet runs down every line of the tree, the core beats while Claude works, new log rows type themselves in, a new agent's name materialises, a finished one flashes, a failed one glitches, panels unfold, a scan line passes, a radar sweeps an empty tree, and the pane boots up the first time it opens. The classic look is one option away, and the Motion option stills all of it. It can also play **sci-fi sounds** for what happens: an advisor call, an agent starting, finishing, failing or waiting, the end of a turn, a red alert, the context reaching the compaction's threshold, the pane powering up. They are on by default, but for the advisor's call and a new agent's start; every one has its own switch.

It also sends **notifications** through Claude Code's own notification channel, so they reach you away from the terminal too: when an agent waits for you, an agent or a workflow run fails, a workflow run finishes, the main answer to your prompt is done (not when you stopped it with Esc, nor for a turn a background task woke), or a red alert rises. A kind comes at most every 10 seconds (the Gap setting on the notifications page: off, 5, 10, 20, 30 or 60 seconds); what comes meanwhile is merged into the next one. In the Claude desktop app a notification shows only if you have not come back to the session within 20 seconds (or the gap, where that is shorter); a terminal shows it at once, as its notification channel allows. Where Claude Code has no channel in the terminal (Windows Terminal, for one), on Windows the mod shows it as a Windows notification itself (see [Notifications on Windows](#notifications-on-windows)). They are on by default, and every one has its own switch; the notifications page shows what came of the last one.

## Notifications on Windows

Claude Code sends a notification through the channel its settings name (`/config` → Notifications). Left on `auto`, that channel finds nothing in Windows Terminal, so on its own no notification would show there. In that case the mod shows its notifications itself:

- **As a Windows notification**, through Windows PowerShell, which comes with Windows 10 and 11 (no module to install). Windows lists it under **Windows PowerShell**, titled `Agent Tree // Forge`.
- **Silent**, as the mod's own sounds speak for it (with Sound on).
- **One per kind** in the notification center: a newer one replaces the older, so they do not pile up.
- **At once**: a terminal has no "only when you are away", so with the default switches the end of every main answer brings one too. Any event can be switched off on the notifications page (`o`, then `Notification events`).
- **Only where Claude Code has no channel**: never when you turned notifications off in Claude Code, nor when you chose a channel there, such as the terminal bell.
- **Windows decides whether the banner shows**: in Do not disturb, or with notifications turned off for Windows PowerShell, it only lands in the notification center.

The notifications page shows what came of the last one under its heading (`last: ✓ sent as a Windows notification`, or why nothing was shown), and `►` there sends a test of any event now.

## Use

- In fullscreen mode, the pane opens beside the chat when a session starts, if the terminal is wide enough (about 110 columns or more).
- Otherwise, or after closing it, open it with `/tree`. Close it with `/tree close`.
- Press `ctrl+x tab` to focus the pane. Then:
  - `↑` / `↓` move between the pane's buttons (an agent's row has two or three: the row, `✎`, and a running agent's model).
  - `Enter` or a click opens an agent's transcript in the main view.
  - The `main` row goes back to the conversation.
  - `f` shows or hides finished agents.
  - `l` shows or hides the log. Both `f` and `l` are remembered for the next sessions.
  - `o` opens the options page: every option of the mod, switched or stepped with a press (`on`/`off`, `− 5 +`), and the language. The choices go into Claude Code's settings, as `/config` saves them, for every session. Its `Sound events ▸` row opens the sounds page: each sound with `►` to hear it now and its own switch. Its `Notification events ▸` row opens the notifications page: each notification with `►` to send a test now (a toast says whether it went out, and through which channel) and its own switch.
  - `t` opens the optimizations page, a row for each way to spend fewer tokens. `Knowledge base` opens the knowledge base page (see [Knowledge base](#knowledge-base)), and `Context` the context's page: compact now, and the threshold where the pane says compacting pays (see [Compaction at a threshold](#compaction-at-a-threshold)). A yellow `▲` beside `t` says one of them needs a look.
  - `h` opens the legend; it also says how to close the pane (`/tree close`) and open it again (`/tree`). On a page (options, sounds, notifications, optimizations, knowledge base, context), `h` opens that page's own help, which explains its every row and button.
  - A help or a page taller than the pane pages: `j` goes a page down, `k` a page up, and the `▲  ▼  9–16 / 34` row above the keys does the same. Nothing is left out.
  - On the pages, what can be pressed is cyan: `►` runs something now, `●` marks the value in use, and `○` another one a press chooses.
- `▾Opus 5.5 · ▾xhigh` in the second row: press the model or the effort to pick another in a panel under the header. The pane runs `/model` or `/effort` for you, so Claude Code also saves the choice as the default for new sessions, as it does when you type them. Until it has taken effect the row shows it pending (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: press it to choose the advisor (Fable, Opus, Sonnet) or turn it off; the pane runs `/advisor` for you.
- `▾47%` in the context row: press it to compact the conversation. A panel under the header says what the compaction reads and asks you to confirm (`► compact now`); the pane then runs `/compact` for you. While Claude works it waits for the turn's end (`‖ queued`), then the row says `compacting`. Where the context has reached the compaction's threshold, the `▾` pulses (see [Compaction at a threshold](#compaction-at-a-threshold)).
- `agents  model: ▾auto   effort: ▾auto`: what new subagents get, this session only. A model chosen here applies even where Claude asks for another (not to forks, resumed runs or workflow agents). An effort chosen here goes with every request of the subagents that start afterwards; agents already at work keep theirs. A `/resume` brings the session's choice back.
- `▾Haiku 5.5 · low` on a running subagent's row: press the model to switch that agent to another from its next request on (`auto` gives it back its own). A new model reads the agent's context again at its own price. The rest of the row still opens the agent's transcript. The effort of a running agent cannot be switched: Claude Code keeps the level its run started with.
- `✎` on an agent's row: write that agent a message. A framed panel opens at the foot of the pane, with the effort to send it with (`auto` keeps the agent's own), and under it a field of three lines that scrolls (`↑` / `↓` move in it); `Enter` sends, `Shift+Enter` starts a new line, `×` closes. A running agent reads it at its next request; a finished one is resumed with it. The log notes each message sent; one that was not delivered keeps the panel open and says why. What you typed is kept while the panel is closed.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` is a workflow run: one row for the whole run, with its name, when it started (where there is room), how many agents it started and where they stand, and its time. Under it are the agents at work, waiting or failed; the finished ones are only counted. Press the row to show all of its agents, and again to fold them (`f` shows every run's). The workflow script's description is on the line below. The log notes when a run starts and how it ends, not each of its agents. A run's agents take no message and no model switch: in a test, a message sent to one did not reach the workflow but started a second run of that agent afterwards.
- `+ n more` at the foot of the tree, where the pane cannot hold every agent: press it to page through the whole tree, a row an agent, the header and the keys staying in place. `▲` and `▼` turn the page (each page keeps the last row of the one before), `×` goes back. Once everything fits again (a taller pane, agents finishing), the pane goes back by itself.
- `▾en` at the end of the top row is the pane's language. Press it (a click, or `ctrl+x tab`, the arrows and `Enter`) and choose one of 24 in the panel that opens under the header: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. The choice is kept for every session. Until you choose, the pane follows Claude Code's `language` setting, then the system's display language, else English.

| Sign | Meaning |
|---|---|
| `⠹` | running (the spinner is drawn in the model's color) |
| `✓` | done (green) |
| `✗` | failed |
| `■` | stopped (yellow) |
| `◌` | starting (in the model's color) |
| `‖` | waiting |
| `○` | idle (in the model's color) |
| `◆` | advisor call (a server-side tool; Claude decides when to call it). Right under the context row, the advisor's block shows its model, how many calls the main session and the agents made, the last call (who, how long ago, how long) and the calls' average length |
| `◆2` | beside an agent: it asked the advisor twice |
| `ctx` | share of the context window as weather, the token-weather scale: ☀ <25% yellow, ☁ <50% cyan, ☂ <75% blue, ☇ <90% magenta, ↯ 90%+ red |
| `643.6k / 1M` | the context row: tokens in use over the window, as the token-weather band writes them |
| `▾47%` | the context's share; press it to compact the conversation (runs `/compact` once you confirm); it pulses where compacting pays (the compaction's hint) |
| `‖ queued` / `compacting` | a compaction you asked for, waiting for the turn's end, then running; a knowledge base skill shows `‖ queued`, then a spinner, the same way |
| `▲ +23.7k` / `▼` | how the context grew or shrank over the last main turn (a compaction shrinks it) |
| `~` | the context share is a local estimate: right after a start, a `/resume`, a `/clear` or a compaction, until the first reply measures it |
| `≈$` | client-side cost estimate, not the bill |
| `session` / `all` | the plan's usage, a row a window (the session's 5 hours; the week's, which counts every model's use): a bar and the share used (green, yellow from 60%, red from 90%; both are options), then when it resets, the local time (another day by its name: `Friday 18:12`) and how long until (`resets 16:24 · in 2h12m`). Narrow panes name them `5h` and `7d`. The rows appear once a response has reported the limits, and only on a subscription; from a session's start the last known ones show, marked `~` (windows already reset left out), until a response confirms them. A /resume or /clear keeps them: they are the account's, not the session's |
| `▾en` | the pane's language; press it to choose one of 24 |
| `▾Opus 5.5` / `▾xhigh` | the session's model and effort; press to change them (runs `/model` / `/effort`) |
| `→ Sonnet` | a model or effort the pane asked for, until it has taken effect |
| `◆ ▾Fable 5.2` | the advisor; press to change it or turn it off (runs `/advisor`) |
| `agents ▾auto` | what new subagents get, this session: their model and effort |
| `▾Haiku 5.5` | on a running agent's row: switch its model from its next request on |
| `▾→Sonnet` | a switch for a running agent, until a request has gone with it |
| `✎` | beside an agent's model: send it a message (a finished one resumes) |
| `▣` | a workflow run, its agents under it, in the tree's line color (red when it failed); press to show all of its agents |
| `× 6  4✓ 1⠹ 1✗` | a workflow run's agents: how many it started, then how many are done (green), working (the model's color), failed (red); waiting `‖` and stopped `■` in yellow |
| `▲  ▼  9–16 / 34  ×` | the whole tree a page at a time, after pressing `+ n more`: turn the page, which rows show of how many, back |
| `▲  ▼  9–16 / 34` | a help or a page taller than the pane; `j` and `k` turn the page too |
| `►` | on a page: runs something now (a skill, a sound, a test notification, a compaction) |
| `●` / `○` | on a page: the value in use / another one, which a press chooses |
| `▲` beside `t` | one of the optimizations pages needs a look: the knowledge base (a size limit passed, a verdict that asks for work, a compaction to learn from), the Token Diet (new proposals) or the context (the compaction's hint) |
| `↻3` beside an agent | the same failure came back 3 times in its last calls (the Token Diet's loop sign; it only watches) |
| `· high` | effort, beside the session's and each agent's model: low, med, high, xhigh, max (narrow pane: lo, md, hi, xh, mx) |

## Options

These are set on the pane's options page (`o`) or from `/config`; both save them the same way. They are **global**: Claude Code keeps them in your user settings (`~/.claude/settings.json`, under `pluginConfigs`), for every session and every project. A copy run with `--plugin-dir` keeps its own (`forge-agent-tree@inline`), apart from an installed one.

| Option | Default | |
|---|---|---|
| Open on start | on | Open the pane when an interactive session starts |
| Forge HUD | on | The sci-fi look; off: the classic look. On a light or ANSI theme it keeps Claude Code's named colors and draws no plate |
| Motion | on | The spinner while Claude works; a light running along the bars of three cells or more, and a pulse down every line of the tree, idle too. Claude Code's reduced-motion setting turns it off too |
| Width | 56 | Columns the docked pane asks for; a width dragged by hand wins |
| Log rows | 5 | How many log rows the pane shows (0 to 20; the narrow view at most one); 0 hides the log |
| Limits: yellow from | 60 | The share (%) from which the session or all-models bar turns yellow, and the HUD's lamp shows CAUTION |
| Limits: red from | 90 | The share (%) from which it turns red, and the lamp shows CRITICAL; above the yellow one |
| Sound | on | Every sound of the pane at once; each event has its own switch on the sounds page: agent done, agent failed, agent waiting, turn complete, red alert, compaction and power-up are on, advisor call and agent deployed are off. macOS plays them itself, Windows through PowerShell, Linux through `paplay` or `aplay` |
| Notifications | on | Every notification at once, through Claude Code's notification channel (`/config`); each event has its own switch on the notifications page, all on: agent waiting, failure, workflow done, turn complete, red alert; and the Gap there, 10 seconds by default, is how often one kind comes at most. The text names the agent, the workflow run or the start of your prompt. On Windows, where Claude Code has no channel in the terminal, the mod shows it as a Windows notification through PowerShell (see [Notifications on Windows](#notifications-on-windows)) |
| Line above the prompt | on | While the pane is closed, a line above the prompt reads as token-weather's does, with the pane's own context bar where token-weather draws its chart, and the agents at work after it: `☁ Cloudy  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k last turn  ⠹ 2 running · 1 waiting`. Where token-weather's own line is there too, this one keeps only the agents at work |
| Auto-update | on | Once a day, a copy installed from the marketplace checks GitHub for a newer version and installs it (see [Updates](#updates)) |
| Knowledge base: check with | script | How the knowledge base check counts when its page starts it: `script` (Node; exact, fewer tokens) or `model` (no Node; more tokens, less exact). `off` shows no live numbers on the page, only the last report's, and no automation (see [Knowledge base](#knowledge-base)) |
| Knowledge base: automation | on | Counts the knowledge base page's numbers again at a start, after a turn that edited a knowledge base file, and on its timer; trouble puts a yellow `▲` beside `t`. It only reads files and costs no tokens |
| Knowledge base: timer | 10 | With the automation on, it also counts every this many minutes (0, 5, 10 or 30), so that an edit made in another editor shows too |
| Knowledge base: check on its own | off | With the automation on, on new trouble the mod starts the quick check by itself, once for each state of the knowledge base, when Claude is idle. It costs tokens |
| Knowledge base: learn after a compaction | off | After the conversation is compacted, the mod starts the learning by itself at the end of the turn, once a compaction. It costs tokens |
| Token Diet | on | Measures what every request carries that this project never uses, from the project's local transcripts; no tokens (see [Token Diet](#token-diet)) |
| Token Diet: loop sign | on | `↻n` beside an agent when the same failure came back n times in its last 40 calls; it only watches |
| Token Diet: leave out tools | on | Proposes the tools and MCP servers the project never used; `► leave out` takes one out of this project's sessions, `↺ give back` brings it back. Off: nothing proposed or left out |
| Compaction: threshold | 50 | At a turn's end, from this share (%) of the context window, the pane says compacting pays: the header's `▾` pulses, a sound and a toast once. 20 to 90 in steps of 5, or off; never before the context has grown 200k tokens over the last floor (see [Compaction at a threshold](#compaction-at-a-threshold)) |
| Compaction: on its own | on | At the threshold the mod runs `/compact` itself at the turn's end, instead of the hint; never while a subagent or a workflow run works. It costs a summary call, and details are lost |
| Compaction: toast | on | The hint's toast, once a cycle; none while the mod compacts on its own. Its sound is on the sounds page (`Compaction`) |

### Global or this session only

What the pane sets, and how long it lasts:

| Kept | What | Where |
|---|---|---|
| **Global**, every session | the options above | Claude Code's user settings (`pluginConfigs`) |
| | the pane's language (`▾en`) | the mod's own store |
| | the session's model (`▾Opus 5.5`), effort (`▾xhigh`) and advisor (`◆ ▾Fable`) | Claude Code's settings: the pane runs `/model`, `/effort` and `/advisor`, which save them as the defaults for new sessions |
| | whether finished agents (`f`) and the log (`l`) show | the mod's own store |
| | when the last update check ran (once a day, see [Updates](#updates)) | the mod's own store |
| **This project** | the knowledge base's learning mode and size limits | the project's policy, `AI/README.md`, which the knowledge base page changes (with a backup under `AI/.kb/`); everyone who works on the project shares it once it is committed |
| | which state of the knowledge base the mod has checked on its own (Knowledge base: check on its own) | the mod's own store, by project folder |
| | the Token Diet's measurement, the tools you left out or kept | the mod's own store, by project folder |
| **This session only** | the model and effort new subagents get (`agents  model: ▾auto   effort: ▾auto`) | the mod's own store, by session: a `/resume` brings them back, a new session starts on `auto` |
| | a running subagent switched to another model | that agent, while it runs |
| | the effort sent with a message to a subagent | that agent's next requests |
| | the compaction's settings, where `This session` rules on the context page (the default) | the session's record: a `/resume` brings them back; a new session starts with a copy of the global ones |
| | the workflow runs opened or folded, the view shown (tree, a help, a page) | until the session ends |

## Updates

Claude Code updates plugins from a marketplace only where that marketplace has auto-update on, and for marketplaces other than the official ones it is off. So the mod checks for itself:

- **When:** once a day, when an interactive session starts; it never holds the start up.
- **How:**
  1. `claude plugin list --json` tells it the installed version, and whether it came from a marketplace. A copy run from a folder (`--plugin-dir`) is never updated.
  2. One request reads the version in the repository's `plugin.json` on GitHub.
  3. Only when that one is higher does it run `claude plugin update forge-agent-tree@<marketplace>`.
- **Afterwards:** a notice says the new version is installed; `/reload-plugins` or a restart loads it. If the update fails, the notice gives the command to run by hand, and that version is not tried again.
- **Off:** the Auto-update option (the options page, or `/config`), or any of these set: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privacy:** what the check sends and to whom is in [PRIVACY.md](PRIVACY.md).

Claude Code's own auto-update can be switched on for this marketplace too: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Knowledge base

Claude Code loads a project's instruction file (`CLAUDE.md`, and what it imports) into every session and every agent it starts. The mod brings four skills that keep that file small and current:

- **`forge-kb-init`** sets up a small core (`AGENTS.md`) with a map of topic files, which a task reads only when it needs them, a policy and a learning rule. It asks a few questions, proposes the files, and writes them only after you approve. It never overwrites.
- **`forge-kb-check`** checks the size, repeats, stale text, contradictions and dead references, and says whether to leave it, tidy it or split it. It only reads.
- **`forge-kb-learn`** keeps what a session taught, by a strict bar and with evidence. It writes on its own and logs it, or proposes first, as the project's policy says.
- **`forge-kb-optimize`** splits the core where it pays: it first estimates, from the project's own recent tasks, what leaves the core against what the tasks would read back, and moves the text word for word only where the balance pays. It also splits the topic files that are over their size limit, one level and by sections, tidies what the check found, and on request goes through every line. It writes only after you approve, with a backup.

Press `t`, then `Knowledge base`. The page shows what every session loads, the last check's verdict and what changed since, with a button for each skill, and the policy's learning mode and size limits. Until the knowledge base is set up, a `Getting started` block in its place numbers the steps and marks the one to take. A run is an ordinary turn of your session and costs tokens. Nothing runs by itself unless you switch on one of two options.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="docs/video-knowledge-base.jpg" width="588" alt="Video: the knowledge base, 1 minute 19 seconds"></a></p>

**The knowledge base** (1:19). Init asks and proposes, a check gives its verdict, the work adds to it, and the optimizer plans a split.

Everything about it, from the first setup to the verdicts, is in [KNOWLEDGE_BASE.md](docs/KNOWLEDGE_BASE.md).

## Token Diet

Every request carries the session's tools, the list of the tools it can load on demand, the MCP servers' instructions and the skills' list, whether the work uses them or not. The Token Diet measures, from the project's own sessions on your machine, what each request carries that the project never uses, in tokens a request and as a week's cost.

- **Tools and MCP servers** that no session used in at least 10 sessions over two weeks are proposed: `► leave out` takes one out of this project's sessions, `✕ keep` stops the proposal, `↺ give back` brings one back. A running conversation keeps its tools until its next compaction, so its cache holds.
- **The loop sign:** `↻3` beside an agent when the same failure came back three times in its last calls. It only watches.
- **No model call, no tokens, no file written.** The work surface, your own tools and the web are never proposed.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="docs/video-token-diet.jpg" width="588" alt="Video: the Token Diet, 1 minute 34 seconds"></a></p>

**The Token Diet** (1:34). What every request carries that the project never uses: left out on a press, and given back as easily.

Press `t`, then `Token Diet`. Everything about it is in [TOKEN_DIET.md](docs/TOKEN_DIET.md).

## Compaction at a threshold

Every request reads the whole conversation from the prompt cache. On a 1M window a conversation can grow to hundreds of thousands of tokens before Claude Code compacts it on its own (near the window's limit, or after about an hour idle), and every request pays for all of it. A compaction leaves a summary instead, so the requests after it carry less.

- **On its own by default:** at a turn's end, where the context has reached the threshold (50% by default), the mod runs `/compact` itself, with no sound or toast; the log notes it.
- **A hint, on a switch:** with `On its own` off, the header's `▾` pulses instead, the context's page says what compacting now saves a request, and a sound and a toast come once. You decide: the page's `Context` row compacts after a confirmation.
- **Only where it pays:** never before the context has grown 200k tokens over the last floor (what a request carried right after the last compaction), never above 90% (Claude Code's own comes first), not while a subagent or a workflow run works, and not within 10 minutes of the last compaction. On a 200k window this almost never holds, and Claude Code's own compaction is enough there.
- **Global or this session:** the settings are this session's own (the default), or the global options (`/config`). A session starts with both alike and keeps them through a `/resume`. A change made on the page stays in this session; to change them for new sessions, pick `Global` first, or set them in `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="docs/video-context.jpg" width="588" alt="Video: the context page, 1 minute 4 seconds"></a></p>

**The context page** (1:04). Where the conversation stands, a compaction at the threshold at a turn's end, or only a hint.

A compaction costs a summary call, and details are lost: Claude may read files again. Press `t`, then `Context`. Everything about it is in [CONTEXT.md](docs/CONTEXT.md); how we priced it on real transcripts, in [TOKEN_OPTIMIZATION.md](docs/TOKEN_OPTIMIZATION.md#compaction-at-a-threshold).

## Token optimization

We are working on ways to spend fewer tokens without getting worse answers.

- **Knowledge base optimization** keeps what every session loads small: a core, and topic files read only when a task needs them. The setup, the check, the learning and the optimizer ship with the mod (see [Knowledge base](#knowledge-base)); the method works by hand too.
- **Token Diet** measures what every request carries that a project never uses, and leaves out the unused tools on a press (see [Token Diet](#token-diet)).
- **Compaction at a threshold** compacts the conversation once compacting pays (on by default), or, with that switch off, says when it pays (see [Compaction at a threshold](#compaction-at-a-threshold)).
- **Delegation hints** are still at the research stage. When a task can be split, the model would hand parts of it to subagents, each on a model and an effort level that fit the part.

We document it openly: the method, the measurements, the costs and the mistakes are in [TOKEN_OPTIMIZATION.md](docs/TOKEN_OPTIMIZATION.md).

## Develop

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Files:
- `hooks/register.tsx`: the hooks.
- `hooks/model.ts`: state changes as pure functions.
- `hooks/layout.ts`: the pane as rows sized to its columns and rows.
- `hooks/format.ts`: names, numbers and widths; times in the pane's language.
- `hooks/words.ts` and `hooks/langs-*.ts`: the pane's words in each of its 24 languages.
- `hooks/update.ts`: the daily update check, as pure decisions.
- `hooks/kb/`: the knowledge base's decisions as pure functions, shared by the skills' scripts and the pane.
- `scripts/`: the skills' Node entry (Node 22.18 or newer); it only reads and writes files.
- `skills/forge-kb-*/`: the knowledge base skills.
- `types/index.d.ts`: the `$.state` contract.

## Keywords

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

## Support the Project

**Agent Tree // Forge** is developed and maintained independently and provided free of charge.

If this plugin saves you development time, helps your business, or makes your daily work easier, please consider giving the repository a ⭐ on GitHub.

- ⭐ [Star the repository](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Share your feedback and experiences
- 🐛 [Report bugs and suggest improvements](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Recommend the plugin to other developers
- ☕ Consider sponsoring its continued development

Even a simple GitHub star is a meaningful way to say thank you.

**Open source is free to use, but it is not free to create and maintain.**

---

## License

Apache-2.0
