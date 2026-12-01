# Knowledge base

> **New in 0.2.0.** Four skills and a page in the pane set up, check, grow and optimize the instructions that Claude Code loads into every session of a project. They run only when you start them, or when you switch on one of two options that are off by default. The parts that are not built yet are listed under [What it is not yet](#what-it-is-not-yet).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: the knowledge base, 1 minute 19 seconds"></a><br>A video of 1:19, narrated in English.</p>

Claude Code loads a project's instruction file into every session. That is `CLAUDE.md`, together with every file it imports. Every general-purpose subagent and every workflow agent loads it again. Such a file tends to grow until most of it is about tasks other than the one at hand.

A knowledge base keeps it small. It has two parts:
- a **core** that every task needs;
- **topic files** that a task reads only when it needs them.

The core holds a **map**, which names the tasks that must read each topic file.

The method behind it, the measurements and what they cost are on [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md#knowledge-base-optimization).

## Contents

- [The layout](#the-layout)
- [Why keep the core small](#why-keep-the-core-small)
- [Getting started](#getting-started)
- [The skills](#the-skills)
  - [forge-kb-init: set it up](#forge-kb-init-set-it-up)
  - [forge-kb-check: is it in shape?](#forge-kb-check-is-it-in-shape)
  - [forge-kb-learn: keep it growing](#forge-kb-learn-keep-it-growing)
  - [forge-kb-optimize: split it where it pays, tidy it](#forge-kb-optimize-split-it-where-it-pays-tidy-it)
- [Rule evidence](#rule-evidence)
- [The policy's two settings](#the-policys-two-settings)
- [The pane's page](#the-panes-page)
- [Safety](#safety)
- [Requirements](#requirements)
- [Cost and data](#cost-and-data)
- [What it is not yet](#what-it-is-not-yet)

## The layout

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **The core is `AGENTS.md`**, and `CLAUDE.md` only imports it, because other coding tools read `AGENTS.md` too.
- **The map is what makes it work.** Each row names a topic file and the tasks that must read it first, for example "touching the payment flow, or a refund". Name the tasks and the topic, not only the files: in our tests, a trigger that named only files did not fire for a task that was about its topic.
- **"Always"** holds a few one-line rules that every task must keep, each pointing to the file with the details. A rule that is costly to break and cuts across topics belongs here. Such a line worked even when the topic file was not opened.
- **Share it.** Commit `CLAUDE.md`, `AGENTS.md` and `AI/`, so everyone who works on the project gets the same instructions. Only `AI/.kb/` stays out of version control. This is what the init sets up, unless you ask otherwise.

## Why keep the core small

- **Every line of the core is paid for again and again.**
  - When a session or an agent starts, or the prompt cache has expired, the core is written to the cache. Claude Code uses the one-hour cache lifetime, and writing to it costs twice the input price.
  - On every other request, the core is read from the cache at a small fraction of the input price.
- **The gain is largest where many contexts start cold:** subagents, workflow agents, headless runs, a cache that has expired. In a long conversation the core is read from the cache, which is cheap, so the saving there is small. Every session still gains room in its context.
- **Reading topic files costs too.** A topic file that a task reads stays in its context, and reading can take extra turns. A split pays only when the triggers are precise. If every task reads every topic file, nothing is saved.
- **No promises.**
  - We do not promise better answers.
  - On a subscription, we cannot say how much more slowly the usage limits run down.

## Getting started

1. **Install the mod** (see the [README](../README.md#install)). The skills come with it.
2. **Open the page.** In the project's folder, open the pane and press `t` (the optimizations page). Until the knowledge base is set up, its row says `not set up · ← start here ▸`. Press it.
   - Or type `/forge-agent-tree:forge-kb-init`: Claude Code lists the skills under the plugin's name.
3. **Follow the `Getting started` block.** It numbers the steps and marks the one to take: the step pulses, and a cue beside it says so (`← start here`). Check, Learn and Optimize open once Init has written the frame: a core with a policy. A core without the learning rule counts too; the page then says that Claude learns only when asked.
4. **Press `► Init`.**
   - It surveys the project and asks a few questions in one message. Each question can be skipped, and "the defaults" is an answer too.
   - Then it proposes the files: their tree, each file's purpose and trigger, and a draft of the core. It writes nothing yet.
5. **Approve it.** Read the proposal, then press `► write` (it pulses, `← when Claude has proposed`), or run the skill again with `write`.
   - `► write` appears as soon as the init's turn ends, after its questions too: the page cannot tell questions from a proposal. Press it once Claude has proposed the files.
   - If a `write` wrote nothing, `► write` comes back once, in case Claude proposed instead. A second `write` that writes nothing means there was nothing to write, and it does not come back.
   - Why a second press: a skill's permissions last only for the turn it was started in.
   - A plain "yes" also works, but then Claude Code asks you for permission before every write.
6. **From then on** the whole page shows:
   - `► quick` pulses, with `← next: a first verdict`, until the first check. It checks the knowledge base and gives a verdict;
   - the learning keeps it up to date (see [below](#forge-kb-learn-keep-it-growing)).

## The skills

Each skill runs as an ordinary turn of your session, on its model, as if you had typed it. The pane's buttons type it for you. While Claude is busy, Claude Code queues the run until the turn ends.

### forge-kb-init: set it up

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

What a knowledge base adds is not a summary of the code: the code describes itself, and a copy drifts from it. The init writes three things:
1. **The frame:**
   - the core with its map, the rules for keeping it and the rule for learning;
   - a `CLAUDE.md` that only imports the core;
   - the policy;
   - topic files for the project's areas.
2. **What only people know:** what the project is for, the decisions and why, and what not to do. It comes from your answers, never from guessing.
3. **A minimal project map:** only what is slow to find out. That means how to build, test and run the project, its entry points, and a short table of the top folders.

**The steps:**
1. **A survey.** It reads what Claude Code loads, the topic files, the policy, other tools' instruction files, the manifests, CI, the documents and folders, and the history's size and age.
2. **An interview**, every question skippable:
   - what the project is for, and for whom;
   - the language to talk to you in (by default, the one you write in), and the knowledge base's language (by default, English);
   - the decisions so far, what must not be done, and what will not be built;
   - the way of working;
   - conventions that the code does not show;
   - whether to keep the knowledge base out of version control (by default, no);
   - the learning mode (by default, it writes on its own).
3. **A proposal**, and a stop until you approve it.
4. **The write**: a backup first, then the files, then the guard (see [Safety](#safety)).

**On a project that already has instructions:**
- **It never overwrites.** What it adds goes beside the existing text, and the guard checks that every line that was there is still there. A line may also have moved to another file.
- **A `CLAUDE.md` with content** has its text moved word for word into `AGENTS.md`, and becomes the import.
- **An existing `AGENTS.md` or policy stays.** Only the parts of the frame they lack are proposed, in their own voice.
- **Other tools' instruction files** (Copilot, Cursor, Gemini) are read: their project rules are proposed for the core, with their source. None of them is deleted.
- **It does not split or tidy.** It suggests the check, which says whether either is needed.

**In another language,** every file is written in that language, with one exception: the policy's size limits line stays in English, because the tools read it.

### forge-kb-check: is it in shape?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

It checks the core and the topic files, and gives a verdict.

**What it checks:**
- **Counted by a script,** exactly and for free:
  - the sizes, against the project's size limits;
  - repeats, word for word;
  - dead references to files and paths that do not exist, and to a section by its title alone (`see "Sounds"`) when that section stands in another file, as a split leaves them;
  - whether `AI/.kb/` is ignored by version control;
  - what changed since the knowledge base was recorded, such as a new section added at the end of the core.
- **Judged by the model:**
  - repeats in other words;
  - stale text;
  - contradictions;
  - which parts of the core belong to one topic only: the share of the core that could be split.
- **With `thorough`,** it also checks up to 10 statements against the code.

**It only reads.** It writes its report and nothing else, under `AI/.kb/`: `check-<time>.md` with a `.json` beside it, and `check-latest.json` for the pane.

**The verdicts:**

| Verdict | When | What to do |
|---|---|---|
| ▲ **Split it** | The core is over its size limit, and half of it or more could be split. This verdict comes before the others. | Run [the optimizer](#forge-kb-optimize-split-it-where-it-pays-tidy-it): it estimates the balance first, and moves the text word for word only where that pays. |
| ▲ **Split it further** | The same, where topic files exist already. | The same. |
| ✓ **Leave it** | The core is within its size limit, with at most 5 repeat or stale findings, and no fault. | Nothing. The report lists the findings, if you want to fix them. |
| ✓ **Leave it, over the size limit** | The same, but the core is over its limit. | Raise the core's size limit to the value the report proposes: the core's size plus a tenth, rounded up to 5 KB. Use the page's `Core size limit` row, or edit the policy's line. |
| ▲ **Tidy it by hand** | More than 5 findings, or a fault, but at most 10 in all. | Fix the listed findings (each comes with `file:line`), or ask Claude to fix them. |
| ▲ **Tidy it** | More than 10 in all. | Run the optimizer with `tidy`: it proposes an edit for each finding, and applies the ones you keep. |

- **A fault counts whatever the size:** a dead reference, a contradiction, or a statement that the code contradicts.
- **The last four verdicts apply** when the core is within its size limit, or over it with less than half that could be split.
- **The thresholds** (5, 10 and a half) are judgment values. They were set on a handful of projects and are the same for every project.

**What it leaves out of the verdict** (new in 0.2.1):
- **Headings and a split file's header line** are not counted as repeats: a split leaves a moved section's heading in its old place on purpose.
- **A finding kept on purpose:** a finding the optimizer's tidy kept as it is, with its reason, is recorded in `AI/.kb/kept.json`. The report lists it under "Kept on purpose", and the verdict leaves it out until its text changes. So the verdict settles after one tidy.
- **A reference through a moved section's old place** still leads there by the pointer left in its place. The report lists it for the tidy, which can point it at the new file.
- **Topic files over their size limit** are listed with the step that splits them (the optimizer's `plan`). A file a plan kept whole is listed apart, with its reason.

**The estimated saving.** The report also estimates what a split would have saved. It replays the project's recorded interactive work from Claude Code's local transcripts, as if the part of the core that could be split had already been in topic files.
- It is a projection, not a measurement, and the verdict does not depend on it.
- A project with no history gets the gain per event (a cached request, a cold start, a new agent) and an example day, labeled as such.

**Topic file reads.** Where topic files exist, the report also counts, from the same local transcripts, how many of the newest interactive sessions (up to 30) read each topic file. A file read in at least half of them, once there are 10 sessions, is named: it may belong in the core. This is a measurement, it is listed only, and the verdict does not depend on it. Only the main thread's reads are counted, not a subagent's.

**Two ways to count:**
- **`script`** (the default): Node counts. It is exact and uses fewer tokens.
- **`model`**: the model counts by itself, with no Node needed. It costs more tokens and is less exact.
- Where Node is missing, the skill says so and offers the model mode. It never switches on its own.

### forge-kb-learn: keep it growing

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**The bar.** An entry goes in only if a future session could not find it out from the code in five minutes, and it would save that session hours. Examples are a measurement, a wall that was hit, an alternative that was rejected (and why), or a trap. "Nothing worth keeping" is a valid and common answer.

**Learning happens in two ways:**
1. **At the end of a task, by the core's learning rule**, which the init writes. Claude asks itself whether the task taught something that clears the bar. If it did, Claude writes it where it belongs, with its evidence, logs it, and ends its answer with one line saying what it wrote. In the proposes-first mode, it lists the candidates instead. If nothing clears the bar, it says nothing. This needs no separate run.
2. **The skill, for a deliberate harvest:**
   - of this session since its last harvest, up to the last compaction (what came after is still in Claude's context);
   - or of a past session of the project (`session <id>`).

**How the skill works:**
- **It reads a digest of the session's transcript:** the words of both sides, one line for each tool call, the first lines of an error, and the subagents' answers. It leaves out the thinking and the tool results. A long session is read in parts.
- **It fixes before it adds.** What the work proved wrong or out of date comes first, each correction as an entry of its own.
- **It routes each candidate:**
  - the core, only for what shapes every task;
  - a topic file, where the reader will be when they need it;
  - a code comment;
  - the assistant's personal memory, for how one person likes to work. It only lists these, it does not write them;
  - or nowhere.

**The two modes,** set in the policy:
- **Writes on its own** (the default): it writes the entries and logs each one in `AI/.kb/learn-log.md`, newest first. A correction keeps the old text in the log.
- **Proposes first:** it lists the candidates, numbered, with their evidence, and stops. `► write`, or the skill with `write 1 3`, writes the ones you keep.
- **`propose`** always lists first, whatever the mode.

**It watches what it wrote** (new in 0.2.0):
- **A detector for a rule about a command or the environment** (a program that is missing, a form or flag a command needs, a path, a version), never for a design decision. See [Rule evidence](#rule-evidence).
- **It never adds back what you removed.** When an entry the log says it added has gone from the knowledge base, and the optimizer did not move or rewrite it, the learning takes it as removed by you, and does not add it again.

**What it never does:**
- **It never removes or reverses a person's decision**, such as a rule you set or a "won't do". It lists the decision for you instead.
- **It never commits.**

### forge-kb-optimize: split it where it pays, tidy it

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

It does two things, and writes only after you approve:
1. **Split:** it moves what only some tasks need out of the core into topic files, word for word, where the balance pays. It also splits the topic files that are over their size limit.
2. **Tidy:** it fixes what the check found (repeats, stale text, dead references), or, on request, goes through every line.

**Why it estimates first.** Moving text out of the core saves its tokens on every request of a session that does not read it. A session that does read it pays the file's tokens back, and each read takes extra turns, each of which re-reads the whole context. In our tests a split saved 20% on one project and cost 15% more on another: there, little left the core, and most tasks read the new files back one by one. So the optimizer estimates the balance before it proposes anything, and proposes nothing when it does not pay.

**`plan`** (the default) only reads:
1. **A sample of the project's own tasks:** the newest 30 requests from Claude Code's local transcripts of the project (a session's first real request, and each one after `/clear` or a long pause). With fewer than 10, the model writes 15 typical tasks itself, and the report says so.
2. **The model's pass:** a target for every block of the core (stay, a new topic file, an existing one), each new file's name and trigger, and for each task of the sample the files it would read. A task whose text does not say what it is about (an approval, a "go on") is marked unclear and left out.
3. **The rules, by a script:**
   - a file that half the tasks or more would read stays in the core;
   - two files read together by at least 70% of the tasks that read either, one of them under 3 KB, become one;
   - a file under 2 KB joins the file it is read with most, or stays in the core;
   - each new file's row in the map is counted too: it is loaded into every session.
4. **The balance:** for each new file, its tokens on every request of a session that does not read it, against 4 extra turns of the session's context where it is read. The session's length and context are the project's own medians, from its transcripts; with fewer than 3 recorded sessions, defaults (40 requests, an 80k-token context), and the report says so. 4 turns a read was calibrated on measured runs of two projects. Where topic files exist already and enough sessions are recorded, their measured read shares are used.
5. **The verdict:** "split it" when the net saving reaches 10% of what the core costs a session; otherwise "keep it as it is", and, where the core is over its size limit, the advice to raise the limit.

The report (`AI/.kb/optimize-<time>.md`) gives the core before and after, the new files with their triggers and shares, what stays in the core and why, and the balance. It shows no task's text, only counts and shares.

**Topic files over their size limit** (new in 0.2.1). `plan` also takes each topic file that is over its size limit, unless a plan kept it whole:
- **The model works from the file's outline:** its sections, and a section over the limit as its opening part and its subsections. It reads a part only where a heading does not say enough, never the whole file.
- **One level, no tree.** A new file stands beside its parent, and the core's map names it in the parent's row, with when to read it: "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." A moved section's heading stays in its old place, with "Moved word for word to `FRONTEND_DIALOGS.md` on …" under it, so old references still lead there.
- **The size limit decides what is proposed; the estimate only informs.** Each item says what the split would save or cost in tokens a session, priced at the cache-read price. A topic file is paid for only when a task reads it, so on a large knowledge base a split often saves little, and the report says so: "proposed for the size limit".
- **The core's room.** Every new file adds a sentence to the core's map, on every request. The model is told how much room the core has left, and prefers a few broad files to many narrow ones. The report says the core's size with every item: "The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB".
- **Kept whole:** a file that does not divide (one section with no subsection, or an archive no task reads) is kept whole, with its reason. A split that would leave a file over the limit either divides further or says why that file stays whole. A split you leave out of the numbers is kept whole too, at your word. Each is recorded in `AI/.kb/kept.json` and is not proposed again until it grows by a tenth. To plan one again, name it: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. The reports print that command beside each file kept whole.

**`write`** is the approval: run the skill again with `write`, or press `► write`. To keep only some items, give their numbers: `write 2,4` or `write 1-5`. Anything that is not a number or a range is refused, and nothing is written. A script does the work, with no model:
- a backup first;
- the blocks move word for word, under the headings they stood under; each new file opens with its title and a line saying when to read it; the map gets one row a file, with the file and its trigger only;
- each file keeps its line endings;
- **the line check:** every line of the old core must be in the new files word for word. On a miss, or an error of the guard, the write is undone and the backup restored;
- it writes nothing if the knowledge base changed since the plan;
- after a topic file's split, it lists the references that reach a moved section through its old place (the next tidy offers to point them at the new file), and the files outside the knowledge base that name a file split, such as a command or an agent, to check by hand.

**`tidy`** works from the last check's findings. If the check is older than the knowledge base's last change, it asks for a check first.
- The model proposes an edit for each finding: the exact old text, the new text, the kind and why.
- **It never** invents a rule, weakens a must, or removes a person's decision or a "won't do" line. A design decision stays even where the code carries it out. A contradiction is listed for you, never settled. Where one side of it is the policy's learning line, the page's `Learning` row settles it in one press.
- **It may keep a finding as it is,** with its reason: two entries of the same form that record different things, for example. `tidy write` records it, and the check leaves it out until its text changes.
- You get a numbered list. `tidy write`, with the numbers to keep (none: all), or `► write`, applies them: a backup, each edit only where its old text stands exactly once, the log's replay (the edits applied to the old text must give the new text exactly), the guard, and a change log (`AI/.kb/changes-<time>.md`).

**`tidy full`** is the careful pass over every line of every file, on request only: a subagent a file, with the same rules, and one more check, that every old line is either kept or accounted for by an edit.
- **When it is worth it:** only after a large rework, such as many documents merged, an old project's first tidy, or a big split. On a knowledge base kept up by hand it gains little: in our measurement it made one 0.6% smaller, and its value was a few fixes, one of them a real error the check had not seen.
- **What it costs:** about $3–6 for a 115 KB knowledge base, more for a larger one. Over 200 KB it first stops with its estimate, and `tidy full go` (or `► go` on the page) runs it.
- **What to watch:** read the numbered list before you approve it. It rewrites text, and the contradictions are yours to decide.

**What it does not do:** it makes no tree (every topic file stays one level under the core's map), does not commit, and does not run on its own: no option starts it. The full pass only rewords: it splits nothing.

## Rule evidence

A rule about a command or the environment can be checked against what your sessions do. The learning gives such a rule a **detector**, and the check counts, in your sessions, how often the rule came up, held, or was contradicted.

- **A detector** names its rule (the file, and the rule's first words as they stand there) and three patterns:
  - `scope`, on the commands: when the rule matters (`pytest`);
  - `confirm`, on such a command and its output: the rule held (`python -m pytest` and its tests passed);
  - `contradict`, optional: the rule did not hold, for example the way it warns against worked. The failure that taught the rule confirms it, so it is never the contradict.
- **It is taken only on evidence.** The learning's script keeps a detector only where its `confirm` held in at least two of the project's newest sessions, and names those sessions itself. A pattern must compile, stay under 200 characters, and hold no repeated group with a repeat inside (which could run for ever). A detector that fails these is left out, and the rule stays as written.
- **Taken, it is fixed.** Later only its `contradict` may change: a fix can only take a rule out of the evidence, never make it up. A new detector needs a new id.
- **The check counts it**, with the script, over the newest 30 interactive sessions: a **Rule evidence** section in its report, a table of the rules with how many sessions each came up in, held in and was contradicted in, and the rules that never came up. A rule contradicted more recently than it last held is a finding, from 10 sessions on: it may be out of date. The verdict does not depend on it.
- **The pane** shows it under `Last check`: `rules  12 watched · ▲ 1 contradicted`.
- **The detectors are local,** in `AI/.kb/detectors.json`, beside the other tools' state. The check's model mode (without Node) counts none.

## The policy's two settings

The policy (`AI/README.md`) belongs to the project. It says:
- what is worth writing down, and where it goes;
- what form an entry takes: the rule or the fact, why, and how we know it (measured, read, or inferred);
- to fix before you add;
- how to write.

Two of its lines are settings that the tools read:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **The learning mode** is `writes on its own` or `proposes first`.
- **The size limits:**
  - **The defaults are 15 KB for the core and 25 KB for a topic file.** They are judgment values, not measurements.
  - **A well-organized large project may need a larger core for good.** The check then says "leave it, over the size limit" and proposes a new value.
  - **Without the line, the defaults hold.** `► Init` adds the line beside the existing text.
- **Changing them:**
  - The page changes either setting with a press, and backs up the policy first.
  - The size limits change in steps of 5 KB, within 5–100 KB for the core and 10–100 KB for a topic file.
  - Or edit the line by hand.
- **Both lines are recognized only in English, as written above.** In a knowledge base written in another language, these two lines stay in English.

## The pane's page

`t` opens the optimizations page, a row for each way to spend fewer tokens. Its `Knowledge base` row opens this page. `h` shows the page's own help.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="The knowledge base page in the Forge HUD: a quick check waits for the turn, runs, and turns the verdict from tidy it by hand to leave it"></p>

| Row | What it shows |
|---|---|
| `Always loaded` | The core's files, their size and an estimate of their tokens. Under it, `▲ over the 15 KB size limit` when the core is over its limit. |
| `Topic files` | How many there are, where, and their size. `▲ 1 over 25 KB` when a file is over its limit; a file a plan kept whole does not count until it grows by a tenth. |
| `Last check` | The verdict with its sign, and when it ran. Under it, the estimated saving, `on its own · ≈$0.31` when the mod started the check itself, and the [rule evidence](#rule-evidence) (`rules  12 watched · ▲ 1 contradicted`) where the learning wrote detectors. A contradiction stands under it as `▲ 1 contradiction · yours to decide`; where one side is the policy's learning line, a line says that the `Learning` row settles it in one press. While a contradiction stands, the verdict is never marked done. |
| `Changed since` | The files edited since the knowledge base was recorded, and the new ones (`+AI/x.md`). `▲ a new section at the end: …` when the core has grown at its end, which is not where new knowledge should go. |
| `Check  ► quick  ► thorough` | Runs the check. |
| `Learn  ► now  ► propose` | Runs the learning. `► now` writes or lists, as the project's mode says. Under it is the learning log's last entry (`last: ✓ 3 entries`, or `last: nothing kept`). |
| `► Init` | Runs the init. Beside it, `✓ the frame is complete`, or what the frame lacks (`missing: the policy, …`). A core without the learning rule says so in blue under it: Claude then learns only when asked, and `► Init` adds the rule. |
| `► write` | Appears once `► Init` or `► propose` has finished in this session, and approves what it proposed. |
| `Optimize  ► plan  ► tidy  ► full` | Runs the optimizer: a plan that splits the core and the topic files over their limit, a tidy from the last check, or the full pass, which only rewords. Under it, the full pass's estimate from the knowledge base's size, and the last step (`last: ▲ plan: split it · 89.5 KB → 10.3 KB · ≈ +50%`, `last: ▲ plan: split 5 topic files · 7 new`, `last: ✓ 2 edits written`, `last: ▲ 31 kept as they are, to approve`, `last: nothing to fix · 1 contradiction yours`). Its buttons wait for a first check. |
| `► write`, `► go` (Optimize) | The approval the optimizer's last step waits for: `► write` after a plan that says split, a list of edits, or findings kept as they are; `► go` for the full pass that stopped at its estimate. It pulses. |
| `Learning  ● writes on its own  ○ proposes first` | The learning mode. A press changes the policy's line. Shown once the project has a policy. |
| `Core size limit  − 15 KB +` | The core's size limit. A press changes the policy's line. Dim, and not a button, while the policy has no such line. |
| `Topic file size limit  − 25 KB +` | The same, for a topic file. |

- **Pressing a skill's button:**
  - While Claude works, the row shows `‖ queued`.
  - When the run starts, the row shows a spinner until its result appears.
- **The signs:**
  - what can be pressed is cyan;
  - `●` marks the value in use, and `○` another value;
  - `▲` means something needs a look.
- **Under each skill** a line says what it does to the files: `only reads: …` (Check), `writes to AGENTS.md or AI/; ► propose asks first` (Learn), `splits files over their limit, or tidies; ► write` and `► full: rewording only · ≈ $… · rarely worth it` (Optimize), `proposes, writes after ► write; never overwrites` (Init).
- **What pulses**, one at a time: the optimizer's `► write` or `► go` while its last step waits for you; otherwise `► plan` on a "split it" verdict, `► tidy` on "tidy it" (unless only contradictions are left, which only you can settle), then `► plan` where a topic file is over its size limit. Once the optimizer has answered the check, it rests until the next check. While Claude's turn runs, nothing pulses: a press would only wait in line. `► full` never pulses: it rarely pays.
- **Until the knowledge base is set up** (a core with a policy), a `Getting started` block stands in the skills' place:
  - numbered steps: `► Init`, then Check, Learn and Optimize, dim and marked `after Init`, with no button until the init has written the frame;
  - the step to take pulses, and a cue in words beside it says so: `← start here` beside `► Init`, then `← when Claude has proposed` beside `► write`;
  - under `► Init`, what the frame lacks (`missing: …`); a project with no knowledge base at all says "Nothing is loaded into every session yet." above the block;
  - the learning mode and the size limits appear once the init has written the policy.
  - Typed, every skill still runs: the block only guides.
  - Once the frame is set up, the page shows in full, and `► quick` pulses with `← next: a first verdict` until the first check.
  - With the Motion option off nothing pulses; the cues stay.

**Its options** stand at the page's foot. They are also in `/config`, as "Knowledge base: …".

| Option | Default | |
|---|---|---|
| Check with | `script` | How the check counts when a button starts it: `script` (Node; exact, fewer tokens) or `model` (no Node; more tokens, less exact). `off` shows no live numbers on the page, only the last report's, and runs no automation. |
| Automation | on | Counts the page's numbers again once when a session starts, after a turn that edited a knowledge base file, and on its timer. Trouble puts a yellow `▲` beside `t`. It only reads files and costs no tokens. |
| Timer | 10 minutes | With the automation on, it also counts every this many minutes (0, 5, 10 or 30), so that an edit made in another editor shows too. |
| Auto check | off | With the automation on, when it finds new trouble, the mod starts `► quick` by itself. It does so once for each state of the knowledge base, when Claude is idle. **It costs tokens**: about $0.2–0.6 on Claude Opus 5.5 at API prices. |
| Auto learn | off | After the conversation is compacted, the mod starts the learning at the end of the turn, once a compaction. **It costs tokens.** While it is off, a `▲` after a compaction says the learning may be worth running. |

## Safety

- **A backup before every write.** The init, the learning, the optimizer and the page's two settings all back up the files they will change first, to `AI/.kb/backup-<time>/`. Instruction files are often uncommitted or ignored, so git cannot be relied on to bring them back. A run that changed nothing removes its backup.
- **A guard after every write.** The init and the learning compare the files' lines before and after.
  - **For the init, these are errors:**
    - a line removed or replaced (a line moved to another file is fine);
    - a placeholder left in the text;
    - a topic file missing from the map;
    - a frame with a part missing.
  - **For the learning, these are errors:**
    - a person's decision removed;
    - a topic file with no row in the map.
  - **A correction is allowed**, and listed for the log.
  - **The optimizer's split** is held as the init is (a line may move, never go), and its tidy as the learning is. On an error it undoes the write itself.
  - **What happens to an error:** the skill fixes it from the backup and runs the guard again.
- **Narrow permissions.** Each skill may write only these files:
  - the check: `AI/.kb/`;
  - the init and the learning: `CLAUDE.md`, `AGENTS.md` and `AI/`;
  - and the init also `.gitignore`;
  - the optimizer: `AI/.kb/` (its answers); its script changes the knowledge base only in a `write` step you asked for.
  - Anything else is not pre-approved: Claude Code's usual permission rules apply to it.
- **The page writes one file:** the two lines of the policy, on a press, after a backup.
- **Never:** a commit, a push, a change to the code, or a run of a build or a test.

## Requirements

- **Claude Code 2.1.328 or newer**, with the mod installed.
- **Node.js 22.18 or newer** for the skills' scripts, which run TypeScript directly. Without it:
  - the check offers its model mode;
  - the init and the learning go on without the script. They still back up each file first, but there is no guard and no recorded state, and they say so.
- The skills are plain agent skills. GitHub Copilot CLI loaded them in one test, but only Claude Code is supported.

## Cost and data

- **A run is an ordinary turn of your session, on its model.** It costs tokens at API prices, or counts against your plan's usage limits on a subscription.
- **What runs cost in our tests.** These are measured examples, not promises: November 2026, Claude Opus 5.5, API prices, a handful of projects.
  - an init: $0.6–1.0;
  - a learning: $0.25–0.8;
  - a quick check: $0.2–0.6;
  - an optimizer's plan: $0.6–0.75; a tidy: about $0.25; a `write` step: $0.15–0.45 (the turn; the move itself is a script);
  - a full pass: about $3–6 for 115 KB.
- **The automation and its timer only read files and cost no tokens.** Only Auto check and Auto learn start runs by themselves, and both are off by default.
- **What is read:**
  - the project's files;
  - for the learning and the estimated saving, Claude Code's local transcripts of this project (`~/.claude/projects/<project>/`);
  - for the optimizer's plan, the text of the newest requests in those transcripts (at most 30, each cut to 400 characters), as its sample. It goes to your session's model like any file Claude reads; its report holds only counts.
- **What leaves your machine:** nothing beyond your Claude Code session's own model calls. See [PRIVACY.md](../PRIVACY.md).

## What it is not yet

- **The optimizer's balance is an estimate.** Its 4 turns a read was calibrated on two projects, and its sample is the model's judgment of which files each task would read. After a split, the check's "Topic file reads" section shows the real reads.
- **A topic file splits only at its headings.** A section over the size limit with no subsection cannot be divided, and is kept whole; grouping it under subsections by hand lets a later plan split it.
- **A topic file's split is for its size limit more than for tokens.** A topic file is paid for only when a task reads it, so its estimate is a guide: on our second project, the estimate for every proposed split was a small loss.
- **The thresholds and the default size limits are judgment values.** They come from a handful of projects, from an empty one to one whose core had grown past 50 KB.
- **The model's part of a check can differ between runs.** The script's part is exact.
