# Token Diet

> **New in 0.2.0.** A page in the pane that measures what every request of a project carries without using it, offers to leave out the tools the project never uses, and marks an agent that keeps running into the same failure. It reads only files on your machine, calls no model and costs no tokens. It changes something only when you press a button on its page. The parts that are not built yet are listed under [What it is not yet](#what-it-is-not-yet).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: the Token Diet, 1 minute 34 seconds"></a><br>A video of 1:34, narrated in English.</p>

Every request Claude Code sends carries more than your conversation: the descriptions of its tools, the list of the tools it can load on demand, the MCP servers' instructions, the list of skills. Most of it is there in case it is needed. In a given project, much of it never is.

The Token Diet looks at what a project's sessions actually used, compares it with what every request carries, and shows the difference, in tokens a request and as a week's cost. Where the evidence is strong, it offers to leave a tool or an MCP server out of that project's sessions.

How we measured it, and what other ways of saving tokens we tried, is on [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md#token-diet).

## Contents

- [Where the tokens go](#where-the-tokens-go)
- [Getting started](#getting-started)
- [Tools](#tools)
  - [The measurement](#the-measurement)
  - [When a tool is proposed](#when-a-tool-is-proposed)
  - [Leave out, keep, give back](#leave-out-keep-give-back)
  - [If a tool left out is needed after all](#if-a-tool-left-out-is-needed-after-all)
- [The loop sign](#the-loop-sign)
- [The settings](#the-settings)
- [Benefits and drawbacks](#benefits-and-drawbacks)
- [The pane's page](#the-panes-page)
- [Rule evidence](#rule-evidence)
- [Safety](#safety)
- [Cost and data](#cost-and-data)
- [An example](#an-example)
- [What it is not yet](#what-it-is-not-yet)

## Where the tokens go

- **Every request carries the session's tools.** A built-in tool's description, or for a tool loaded on demand a line in the list of such tools; the same for every MCP server's tools; the MCP servers' instructions; the skills' list; the custom agents' descriptions.
- **The prompt cache makes this cheap, not free.** After the first request of a session, these parts are read from the cache at a fraction of the input price. They are still paid for on every request, and written to the cache again whenever a session or an agent starts, or the cache expires. Every subagent carries its own copy.
- **The pane never touches a running conversation's tools.** Changing the tools in the middle of a conversation would break its cache, which costs more than it saves. A tool left out goes from the next session, or from the conversation's next compaction, when the cache is rebuilt anyway.
- **A second, smaller source is a stuck turn:** an agent that runs the same failing command again and again. The pane marks it, so you can step in. It does nothing about it on its own.

## Getting started

1. Open the pane's optimizations page with `t`. Its **Token Diet** row shows the unused part, for example `~2.4k a request unused ▸`.
2. Press the row to open its page. It measures again as it opens; the first measurement takes a few seconds.
3. That is all. The page measures once a day on its own, a little after an interactive start, and says when something is worth a look: a yellow `▲ 2 new` on the row, and a `▲` beside `t` on the tree.

A new project shows `too few sessions yet: 1 of 3` until three interactive sessions are recorded, and it proposes nothing until the evidence below is there.

## Tools

### The measurement

- **What the session loads** comes from Claude Code itself: the session's tool list and its context breakdown, both read locally, with no request to the API.
- **What the project used** comes from Claude Code's own transcripts of this project, on this machine: which tools ran, in the main conversation and in every subagent, which skills were started, which agent types.
- **Unused** is what the session loads and none of the newest 30 interactive sessions used. The page shows it by group, the tools and the MCP servers one by one, the heaviest first:
  - **built-in tools** and **MCP servers** (a server counts only when none of its tools ran): these can be left out;
  - **MCP instructions**, **skills** and **agent types**: measured only, for now.
- **The week's cost** is the unused part times the main conversation's requests of the last seven days, at the cache's read price, plus one cache write a session. It counts only the main conversation, so it is a lower bound, and the page says so (`≥ $1.20 a week · estimate`).
- A size Claude Code does not itemize is estimated from the tool's name and marked `~`.

### When a tool is proposed

A tool is proposed for leaving out only on strong evidence:

- **since its last use, at least 10 interactive sessions over at least 14 days** went without it;
- a tool that is rare but dear to miss asks for three times that (`NotebookEdit`: 30 sessions over 42 days);
- an MCP server is proposed whole, and only when none of its tools ran.

The page keeps a small record of each session it read and each tool's last day of use, for 60 days. So the evidence can span more days than the 30 sessions it measures, and no transcript is read twice. On a fresh install the first proposal comes when 14 days of history have gathered.

**Never proposed**, whatever the evidence: the work surface (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), your own tools (`AskUserQuestion`, plan mode, the task list, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) and the web (`WebFetch`, `WebSearch`). A tool missing from these would make a session worse at once.

### Leave out, keep, give back

Under each proposal:

- **`► leave out`** takes the tool, or every tool of the MCP server, out of this project's sessions. It is kept for the project in the pane's own store; no file is written, nothing in git changes.
- **`✕ keep`** keeps it, and the page never proposes it again. Its `► leave out` stays, should you change your mind.
- **`► leave out all`**, beside a group's name, leaves all of the group's proposals out at once.

What is left out shows under **Left out**, with what it saves a request, and a **`↺ give back`** under each; **`↺ give back all`** beside its name brings every one back. Given back, a tool returns and is kept from then on.

**When it takes effect:** the session's tool list changes at once, a switch on the page too. A running conversation keeps the tools it has already declared until its next compaction, so its cache holds; a tool it only listed leaves the list with a short note to the model. A new session starts without them.

### If a tool left out is needed after all

The session no longer offers it, and a call of it is refused with a reason. Open the page and press `↺ give back`: the next session has it again. Switching off **Leave out tools**, or the whole Token Diet, gives every tool back at once. So does turning the mod off or removing it: what it left out lives only while it runs.

## The loop sign

- **What it counts:** each agent's last 40 tool calls, the main conversation's too. A failure is a call that ended in an error, by its first telling line, with paths, numbers and addresses masked, so that the same failure is recognized.
- **What is not a failure:** a permission you refused, an interrupt (Esc), and a search that found nothing (`grep`, `rg`, `findstr`, `diff`, `test` with no output).
- **`↻3`**, yellow, beside an agent's name: the same failure came back three times in its last calls. The line under the name says it in words: `same failure 3×`.
- **`looks stuck`**: a stricter reading, when the window is long, many files are edited again and again, failures are frequent, and a good share of them repeat.
- The main conversation's sign starts over at your next prompt.
- **It only watches.** It never stops a turn or an agent, and it sends no message. It is a sign for you to look at the agent's transcript and step in.

## The settings

All three are on by default, and all three are on the Token Diet page's top, and in `/config`.

| Setting | Default | What it does |
|---|---|---|
| Token Diet (`tokenDiet`) | on | The whole page: the measurement, the proposals, the loop sign. Off: nothing is read or measured. |
| Loop sign (`dietLoops`) | on | The `↻` beside an agent. |
| Leave out tools (`dietTools`) | on | The proposals and their buttons, and what is left out. Off: nothing is proposed or left out, and what was left out comes back. |

- **Switch off the loop sign** when your work repeats a failing command on purpose, such as a long debugging session that runs the same test again and again.
- **Switch off Leave out tools** when your organization manages the session's tools, or when you would rather not change them at all. The measurement stays.
- **Switch off the Token Diet** when you do not want the pane to read your transcripts at all.

## Benefits and drawbacks

| What you gain | What it can cost |
|---|---|
| Fewer tokens on every request, and in every subagent, for tools a project never uses | A tool left out that a later task would have used: the session refuses its call until you give it back |
| A number for what the session carries, by group, from your own work | The transcripts are read on your machine (names and counts are kept, never the work's text) |
| A sign when an agent runs into the same wall again and again | A sign where you repeat a failure on purpose (switch it off) |
| No model call, no tokens, nothing changed without a press | A first proposal only after two weeks of history |

## The pane's page

<p align="center"><img src="hud-diet.gif" width="440" alt="The Token Diet in the Forge HUD: four new proposals on the optimizations page, then its page; a server and a tool are left out, and the tool is given back"></p>

- **The optimizations page's row:** `Token Diet   ~2.4k a request unused ▸`; while it measures, a spinner; `▲ 2 new` in yellow for proposals you have not seen yet, and its `▸` pulses when nothing else on the page does.
- **The Token Diet page**, from the top:
  - the three switches, each with a line about it;
  - **Tools:** `Unused here` in tokens a request, the week's estimate, the groups with the tools and servers one by one, each proposal with `► leave out   ✕ keep`, a kept one with `kept`, and `► leave out all` beside a group with proposals;
  - **Left out**, with `↺ give back all` beside it and `↺ give back` under each;
  - **Measured on:** the sessions and the days it rests on, and when it measured;
  - a note.
- **On the tree:** `↻n` beside an agent, and a `▲` beside `t` while new proposals wait.
- **`h` on the page** opens its help, which explains every row, sign and button.

## Rule evidence

The knowledge base's learning can now give a rule about a command or the environment a **detector**, and the knowledge base check counts how often such rules came up, held, or were contradicted in your sessions. A rule the sessions lately contradicted is marked with `▲` on the knowledge base page. This is part of the knowledge base tools: see [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.md#rule-evidence).

## Safety

What the Token Diet never does:

- **call a model** or spend a token;
- **change anything without a press:** it never leaves out a tool on its own;
- **touch a running conversation's tools**, which would break its cache;
- **write a file for the tools**, or touch your own permission rules, or git;
- **stop a turn or an agent**, or send a message to one;
- **leave out the work surface, your own tools or the web.**

## Cost and data

- **It is free.** It calls no model.
- **What it reads:** Claude Code's transcripts of the project you are in, under `~/.claude/projects/` (or `CLAUDE_CONFIG_DIR`), only the new part of each since its last read; the session's tool list and context breakdown, both local.
- **What it keeps,** in the pane's own store on this machine (`~/.claude/plugins/store/`): for each of the newest 30 sessions, the names of the tools, skills and agent types it used and its requests a day; the record of the last 60 days (each session's day, each tool's last day of use); the last measurement; what you left out, kept and saw. Never the text of your work.
- **Nothing leaves your machine.**
- **To remove it:** switch the Token Diet off; what it keeps is removed with the mod's store.

## An example

On the machine where it was built, one project measured at its first live run:

- unused, a request: **~15.6k tokens**: 21 built-in tools (~3.6k), 15 MCP servers (~2.1k), 5 MCP servers' instructions (~2.2k), 46 skills (~7.7k);
- a week's cost, at the cache's read price, of the main conversation alone: **at least $13**;
- the measurement read 362 MB of transcripts in about two seconds.

These are one machine's numbers, given as an example: yours depend on the tools, MCP servers and skills you have installed, and on how you work. The measurements behind the Token Diet are on [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md#token-diet).

## What it is not yet

- **Leaving out skills, MCP instructions or agent types:** measured only.
- **A sound or a notification for the loop sign**, and a ready-made message to a stuck agent: the replay of our own sessions found too few stuck turns to justify them, so only the sign was built.
- **Environment facts learned from failures** (for example, a program that is missing and the form that works): planned, but too rare in our own sessions to build for now.
- **An automatic mode** that leaves out a tool without a press: not planned.
