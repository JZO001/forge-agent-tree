# Context

> **New in 0.2.0.** The context page in the pane: the conversation's context at a glance, a compaction on a press, and a hint when the context has grown to where compacting pays, or, on a switch, the compaction itself. It reads what Claude Code reports about the session. It runs nothing that costs tokens unless you confirm a compaction or switch on its automatic mode, which is off by default.

Every request Claude Code sends carries the whole conversation. The prompt cache makes each token cheap, but the conversation is read again on every request, so a long one costs more with every turn. A compaction replaces the conversation with a summary, and every request after it carries less. Claude Code compacts on its own only near the context window's limit, or after about an hour idle. On a 1M window that leaves a long stretch where every request pays for several hundred thousand tokens.

The context page shows where the conversation stands, and says when a compaction would save more than it costs. How we priced it on real transcripts is on [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md#compaction-at-a-threshold).

## Contents

- [What a compaction does](#what-a-compaction-does)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
  - [The threshold and the floor](#the-threshold-and-the-floor)
  - [When it waits](#when-it-waits)
  - [The hint](#the-hint)
  - [On its own](#on-its-own)
- [The settings](#the-settings)
  - [Global or this session](#global-or-this-session)
- [What you gain, and when](#what-you-gain-and-when)
- [The pane's page](#the-panes-page)
- [Risks](#risks)
- [What it does not do](#what-it-does-not-do)
- [Cost and data](#cost-and-data)

## What a compaction does

- **Every request reads the whole conversation** from the prompt cache. On Claude Opus 5.5 a cache read costs $0.20 a million tokens, so a conversation of 450k tokens costs about $0.09 a request just to be read, before any work.
- **`/compact` sends the conversation to the model once and asks for a summary.** The conversation goes on from the summary. In our live check, 452,567 tokens became 17,005 in 48 seconds, for about $0.41.
- **What a request carries right after it is the floor:** the tools, the instructions and the summary. In our transcripts it was 67–139k tokens.
- **A compaction has its price:** the summary call, the new floor written to the cache, a wait (83 seconds in the median of our transcripts), and details that are lost, so Claude may read files again.
- **Claude Code compacts on its own** near the window's limit (at 93–97% in our transcripts), and after about an hour idle, just before the cache expires.

## Getting started

Press `t` in the pane, then `Context`. There is nothing to set up: by default the pane only gives a hint, at 50%.

1. The page's first row, `Context`, shows the share and the tokens. Press it to compact now: a panel asks you to confirm (`► compact now`).
2. When the hint comes (a toast, a falling chime, the header's `▾` pulsing), open the page and decide.
3. To let the pane compact by itself, switch `On its own` on.

The `▾` before the context share in the header opens the same confirmation from the tree.

## How it works

### The threshold and the floor

At the end of every main turn, the pane reads the context Claude Code measured for that turn, and compares it with a point:

- **The point** is the larger of two: the threshold's share of the window (50% by default), and the last floor plus 200k tokens.
- **Never above 90%:** there Claude Code's own compaction comes first, so the pane leaves it.

Three examples, with a floor of 78k tokens:

| Window | Threshold | The point |
|---|---|---|
| 1M | 50% | 500k tokens (the threshold) |
| 1M | 20% | 278k tokens (the floor + 200k) |
| 200k | any | none: the floor + 200k lies above 90%, so Claude Code's own compaction is enough |

**The floor** is the first measured request after a compaction. Until a compaction is seen, it is the session's first measurement, at most 100k tokens (a resumed or reloaded session measures the whole conversation first). Between a compaction and the next request there is none yet: the page says `measured at the next request`.

### When it waits

The pane decides only at a turn's end, and only when all of these hold:

- the context is measured, not the `~` estimate Claude Code gives before a response;
- no subagent or workflow run is at work: its result would come into a conversation already summed up;
- no compaction waits or runs;
- the last compaction was at least 10 minutes ago.

So switching `On its own` on starts nothing by itself: the end of the next answer decides. Once the context is past the point, the page's `Next` row says what comes: `at the turn’s end: compaction`, `at the turn’s end: hint`, or `reached` when the hint has already come.

### The hint

Once a cycle, that is until the next compaction, the pane says compacting pays:

- **a toast:** `Context 52%: compacting now saves ~$0.08 a request · ▾ in the header`;
- **a falling chime** (`Compaction` on the sounds page);
- **the header's `▾`** before the context share pulses, until a compaction;
- **the context page** shows the `Context` row's share in yellow with `▲`, and under it `▲ worth compacting: ~$0.08 a request less`; the optimizations page's `Context` row, and `t` in the keys row, show a `▲` too.

The saving is the tokens over the floor at the model's cache read price. It is an estimate, before what the compaction loses.

### On its own

With `On its own` on, at the point the pane runs `/compact` itself at the turn's end, as if you had typed it. No toast and no sound come; the log notes it (`context compacted (auto · 45%)`). If the command does not run, a toast says why.

## The settings

On the context page, under its state:

| Setting | Default | |
|---|---|---|
| `Threshold` | 50% | The share of the window from which compacting pays: 20% to 90% in steps of 5, or off. |
| `On its own` | off | At the point the pane runs `/compact` itself at the turn's end, instead of the hint. It costs a summary call. |
| `Sound` | on | The hint's chime, once a cycle. The sounds page switches it too (`Compaction`). |
| `Toast` | on | The hint's toast, once a cycle. |

With the threshold off, the other three wait: they are dim and keep their values. With `On its own` on, the sound and the toast wait. In `/config` the options are `compactAt`, `compactAuto`, `soundCompact` and `compactToast`.

### Global or this session

The row above them, `Settings  ● Global  ○ This session`, chooses which settings rule this session:

- **Global:** the options above, the same in every session, as `/config` keeps them. A change here goes into `/config`.
- **This session:** the session's own, apart from `/config`.
- **A session starts with both alike**, taken from the global options as they stand then, and keeps them in its record: a `/resume` goes on with them. A change made in another session reaches only new sessions.

## What you gain, and when

A replay of our own local transcripts priced the rule before it was built (the method and the tables are on [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md#compaction-at-a-threshold)):

- **At 50%** it saved 15.2% of the main conversations' cost in the repository we measured, adding 18 compactions and 24 minutes of waiting over 60 days; across every project on the same machine, 17.5%.
- **At 40%** it saved about five percentage points more, but with about half again as many compactions and as much waiting (28 compactions instead of 18). Below 40% the saving hardly grows.
- **One compaction pays back quickly in a long conversation.** In our live check a request at 452k tokens cost about $0.09 to read, and one at the new floor of 78k about $0.016. The compaction, about $0.41, was paid back after about six requests.

It pays most in long conversations on a 1M window that keep going after the compaction. It pays little or nothing in a short conversation, in a session about to end, or on a 200k window, where the guard keeps it off. And it can cost more than it saves where the work needs the details just discussed: a long debugging thread, a half-done edit across many files.

The replay's figures are an upper bound on the money: it does not see the files read again after a compaction, the details lost, or the answers' quality. This is why the pane only gives a hint by default.

## The pane's page

Press `t`, then `Context`. The page, from the top:

| Row | What it shows |
|---|---|
| `Context` | The share and the tokens over the window (`~` while estimated), `▲` and a yellow share from 75% or with the hint. Press it to compact, after a confirmation. While a compaction waits or runs: `‖ queued`, then `compacting`. |
| `▲ worth compacting` | With the hint: what compacting now saves a request. |
| `Floor` | What a request carried right after the last compaction, or `measured at the next request`. |
| `Next` | Where the point lies (`from ~500.0k`); once the context is past it, what comes at the turn's end; `Claude Code’s own, near the limit` where the point lies above 90%. |
| `Last compaction` | How long ago, whoever started it. |
| `Settings` | Which settings rule: `Global` or `This session`. |
| `Threshold`, `On its own`, `Sound`, `Toast` | The ruling settings, each with a line about it. |

`h` opens the page's help, which explains every row; `t` goes back to the optimizations page.

## Risks

- **A compaction removes details.** The model may read files again, ask again, and sometimes make a mistake. This is why the pane only gives a hint by default, and its help says so.
- **The wait.** A compaction takes about 80 seconds. It starts at a turn's end, and a message you type meanwhile waits in line.
- **The hint could nag** if it came often. The guard over the floor and the 10-minute gap thin it out, and it comes once a cycle.
- **Claude Code may change its own compaction.** The 90% ceiling and the floor's measurement do not depend on how it compacts.

## What it does not do

- **Several fixed levels.** The guard over the last floor replaces them, on any window.
- **Compact subagents.** Only the main conversation.
- **Compact during a turn.** Only at a turn's end.
- **Change Claude Code's settings or environment variables.** Its own options are the mod's, in `/config`.
- **Compact when idle.** Claude Code does that itself, after about an hour.

## Cost and data

- **The page costs nothing.** It reads the usage Claude Code reports for the session; no model call, no network call.
- **A compaction costs a summary call**, run in your session as if typed: about $0.41 at 452k tokens on Claude Opus 5.5 in our live check (at API prices).
- **What it keeps:** the global options in Claude Code's user settings (`/config`), and this session's two sets of settings in the session's record in the mod's own store. No text of the conversation.
