# Token optimization

We are working on ways to spend fewer tokens in Claude Code without getting worse answers. This page records each technique openly, so that anyone can check our claims:
- what we did;
- what we measured;
- what it cost;
- what went wrong.

The methods are written for any project. The figures come from the projects we measured, and are labeled as examples.

| Technique | Status |
|---|---|
| [Knowledge base optimization](#knowledge-base-optimization) | **In the mod since 0.2.0.** Four skills and a page in the pane set up a project's knowledge base, check it, keep it up to date and optimize it (see [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.md)). A behaviour test on real coding tasks found the split safe for quality, while its saving depended on the project ([Example 4](#example-4-behaviour-tests-on-real-coding-tasks-november-2026)), and a week of real work after this repository's split saved 20% of its cost ([Example 5](#example-5-a-week-of-real-work-after-the-split-november-2026)), so the optimizer estimates the balance before it splits ([The optimizer's balance](#the-optimizers-balance)). The method below also works by hand. Nothing that costs tokens runs unless you start it, or switch on one of two options that are off by default. |
| [Token Diet](#token-diet) | **In the mod since 0.2.0.** A page in the pane measures what every request carries that a project's sessions never use, offers to leave out the unused tools and MCP servers on a press, and marks an agent that keeps running into the same failure (see [TOKEN_DIET.md](TOKEN_DIET.md)). It calls no model and costs no tokens. |
| [Compaction at a threshold](#compaction-at-a-threshold) | **In the mod since 0.2.0.** At a turn's end, where the context has reached a threshold (50% by default) and grown 200k tokens over the last floor, the pane compacts itself (on by default since 0.2.1), or, with that switch off, says compacting pays (see [CONTEXT.md](CONTEXT.md)). A replay of real transcripts put the saving at 15–18% of the main conversations' cost at 50%, before what a compaction loses. |
| [Delegation hints: model and effort for subtasks](#delegation-hints-model-and-effort-for-subtasks) | **Research, closed.** Three steps are measured (November 2026). The model follows the hint when it delegates, but it rarely delegates, and on one-prompt tasks delegating saved nothing. On search questions, the small model at medium effort came within our bar of the large one at 3% of the cost. In an A/B test on realistic tasks the model delegated once in 60 sessions, and neither the hint nor routing by the mod lowered the cost ([What the A/B test showed](#what-the-ab-test-showed)). Nothing is built. |

## Knowledge base optimization

### The problem

Claude Code loads a project's instruction file into **every** session: `CLAUDE.md`, and `AGENTS.md` through it. Every general-purpose subagent and every workflow agent loads it again. Such a file grows with the project, until most of it is relevant only to a few tasks. In the first repository we measured, it had reached 91 KB, about 30,000 tokens, loaded into every session and every agent.

### The approach

- **A small core** that every task needs stays in the instruction file.
- **Topic files** (`AI/*.md`) take the rest, one topic a file.
- **A map** in the core states, for every topic file, the tasks before which reading it is mandatory.
- **"Always":** a few rules that every task must keep, and that cut across topics, get a one-line summary in the core, with a pointer to their file.

How the mod's skills set this up and keep it in shape is in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.md). This chapter covers two more things:
- the method for moving an existing instruction file that has grown large to this layout, without losing anything;
- how to tell whether the move paid.

### The method

1. **Back up.** Every run first copies the files it will touch. Instruction files are often git-ignored or uncommitted, so git cannot be relied on to restore them.
2. **Take an inventory before.** Break the knowledge base into atomic items, each one a rule, decision, fact, lesson, procedure or reference. Every item has:
   - a one-sentence statement;
   - a strength: must, should or info;
   - an exact quote from the source, with its line;
   - a date, who decided it, and the reason, when the text gives them.

   A script checks that every quote exists verbatim in the source and that every heading and paragraph is covered.
3. **Phase 1: move verbatim.** The sections move to topic files unchanged. Only the core's map, its one-line summaries ("Always") and its working rules are new text. A script then checks that every non-empty line of the old file still exists, unchanged, in the new files.
4. **Compare after.** Because the move is verbatim, every item's quoted line can be found mechanically. Its load condition comes from the map:
   - **kept in the core:** always loaded;
   - **demoted:** loaded only on its trigger;
   - **unreachable:** no trigger leads to it;
   - **lost.**
5. **Phase 2: condense, carefully.**
   - **What goes:** repeats, stale text, references to a section by its title alone, and wordiness.
   - **What stays:**
     - a design decision, even when the code carries it out, because the code does not show that it is a requirement;
     - every rule, number, condition, reason and date.
   - **The change log:** every change goes into it, with its kind, the old text word for word, the new text, and why.
   - **The check:** a script checks that every line of the old files is either still there or accounted for in the log. It then replays the log: every logged change, applied to the old text, must give the new text exactly.
6. **Take the knowledge exam.** The same questions go to the old and the new knowledge base, to see whether the model still finds and applies the rules (details below).
   - It is worth its cost after a split.
   - After a condensing, run it only on the files that shrank by at least 10%.

#### The knowledge exam

- **Questions from the old inventory:** a few on the core and on each topic file. Our first exam had 60 questions, 8 on the core and 4 for each topic file.
  - **Scenario questions** (44 of the 60): a realistic small task whose right answer depends on a rule, without naming it. For example: "you add `started 3m ago` to an agent row: what color do `3m` and `ago` take?"
  - **Recall questions** (16 of the 60).
  - Each question has an answer key and a "wrong if" condition.
- **Two sandboxes.** Both are local clones of the repository with no remote. One holds the old instruction file, the other the new core and topic files.
- **Fresh headless sessions.** Every question runs in a new `claude -p` session in each sandbox, twice:
  - only the Read, Grep and Glob tools are available;
  - no MCP servers, and no saved session.

  The session's log shows which topic files the model read.
- **Blind grading.** A separate session in a neutral folder grades the four answers to each question against the key. It sees them under shuffled labels and never learns which knowledge base wrote which.
- **Regression:** the old knowledge base scores at least half a point better on average, counting pass as 1, partial as 0.5 and fail as 0.

### Estimating the saving

The saving can be estimated before the split, from the project's own history, without a model call. Claude Code keeps a local transcript of every session (`~/.claude/projects/<project>/`). Each model request in it records its tokens:
- written to the prompt cache;
- read from it;
- uncached input;
- output.

The estimate replays that past work as if the smaller core had been in place.

- **The difference per load (Δ):** how many fewer tokens the always-loaded part carries. File sizes give a free estimate; two short headless runs, one per layout, measure it.
- **Which requests carry the instruction file:**
  - the main session, general-purpose subagents and workflow agents load it;
  - built-in search agents (such as Explore and Plan) and guide agents do not.
- **Written or read:**
  - On a cold start, the file is written to the cache. That covers a new session or agent, the first request after a compaction, and an expired cache. With the one-hour lifetime, a write costs twice the input price.
  - On every other request it is read, at a small fraction of the input price.
  - Each request's usage shows which.
- **The advisor** reads the forwarded transcript uncached, so every consultation pays for the file at the advisor model's input price.
- **What comes back:**
  - The topic files a task reads stay in the rest of that context.
  - Reading them can take extra turns, and each extra turn re-reads the whole context.

**Without history** (a new project, or an instruction file copied from another project), there is nothing to replay. The check then shows:
- the gain per event: a cached request, a cold start, a new agent, an advisor consultation;
- generic example sessions, labeled as examples.

It also says that no project data exists yet, and that a real estimate is worth running after a few days of work.

#### Example: the first repository

This is a projection, not a measurement. It takes two days of work on the repository before the split ($497 at API prices) and recomputes them with the file sizes after it.

| Topic files read per context | Net saving | Stays positive while the reads add fewer than |
|---|---|---|
| none (the upper bound) | 6.0% | 12.8% more turns |
| 2 | 5.0% | 10.7% more turns |
| 4 | 4.0% | 8.6% more turns |
| all 13 | −0.2% | never: it loses even without extra turns |

- **The upper bound in tokens:**
  - 18% fewer written to the cache;
  - 6.5% fewer read from it;
  - 6.8% less uncached advisor input.
- **Long main sessions gain little.** Their context runs to hundreds of thousands of tokens, so 30,000 fewer is a small share, and cache reads are cheap.
- **Cold starts gain the most:** new agents, headless runs, an expired cache. In the exam's short headless runs, the new layout cost 44% less per question.
- **Reading every topic file loses.** The split pays only when the triggers are precise.
- **The net depends on two things not yet measured on real work:**
  - how many topic files a context reads;
  - how many turns that adds.

  A later measurement on real sessions with the new layout replaces these assumptions. Like every estimate here, it runs only when you ask for it. A week after the split, it did: [Example 5](#example-5-a-week-of-real-work-after-the-split-november-2026).

### What we learned (and what a tool must do)

1. **Move verbatim first, condense later.** A verbatim move can be proven lossless by a script: 502 of 502 lines in our first split. Rewording cannot be proven that way, so it comes second, with a change log, after the first phase is approved.
2. **Always back up.** In our first project the instruction files were git-ignored, so git would not have restored them.
3. **Give the inventory's raters one rubric.**
   - Our six raters, each working on its own slice, labelled between 12% and 85% of similar descriptive text "must", so the counts could not be compared.
   - Re-rating everything in one pass, with one rubric and shared examples, fixed it: 703 must, 4 should, 254 info.
4. **"0 unreachable" proves nothing** when the map and the files come from the same list: every file is reachable by construction. Only behaviour tests show whether a trigger fires for a real task.
5. **Check the summary lines.** The core's one-line summaries are new text. Two of our first seven were inaccurate against the source. The rules they misstated:
   - model names and signs are not translated;
   - three weather signs are the known exception to the one-cell rule.
6. **Name a trigger by topic, not only by files.**
   - Our exam found two triggers that named files but not the topic. A question about logging notifications never opened the notifications file, so the model did not know a rule that forbids exactly that hook.
   - Widening both triggers fixed it.
   - For a cross-cutting rule that is costly to break, a one-line "Always" summary in the core worked even where the topic file was not opened.
7. **A single score can hide a knowledge gap.**
   - On one question, both versions failed the strict key. But the old one quoted the forbidding rule and flagged the conflict, while the new one did not know the rule at all.
   - Grade two things separately: does the answer **know** the rule, and does it **comply**.
   - When the task conflicts with a rule, flagging the conflict and asking counts as correct.
8. **The exam also finds drift between the knowledge base and the code.**
   - In our exam, the new version opened a test and reported what it really does: it tests 7 widths. The instruction file said "every width from 36 to 120", and the old version repeated that.
   - It looked like a regression. It was a wrong rule, and we corrected the text.
   - A tool must report such cases as their own category: the knowledge base and the code disagree.
9. **Grading is noisy.** The same answer was graded "pass" once and "partial" once, depending on the answers graded beside it. Repeat every question, at least twice per version, and count a regression only when it is consistent.
10. **The runner must respect the budget exactly.**
    - Our first rerun counted earlier runs' cost twice and stopped after one run. We fixed it.
    - Running all first trials before any second trial means a budget stop still leaves every question answered once in both versions.
11. **Experiment in a sandbox.** Use local clones without a remote, no MCP servers, and read-only tools, so that no test session can push, post or write anywhere.
12. **Subagents cannot stand in for fresh sessions.**
    - A subagent works in the parent's folder, gets the instructions the way the parent does, and inherits its framing.
    - Only a separate headless session shows how a new session behaves with a given knowledge base, and only that reports its exact tokens and cost.
13. **Be honest about the saving.**
    - In the main conversation the instruction file is read from the cache, which costs a fraction of a cent per request, so the saving there is small.
    - It is larger where many agents start or the cache goes cold, and every session gains context room.
    - We do not promise a quality gain.
    - On a subscription we cannot say how much more slowly the limits are used.
14. **The large gain is the split. Condensing is a correction.**
    - In both projects we measured, the split cut the always-loaded text by 86% and 69%.
    - Careful condensing gained 0.6% and 2.2%.
    - Its value is correctness: stale text, contradictions and wrong references go.
15. **So work in this order:**
    1. check;
    2. split, when the core is over its size limit and much of it belongs to one topic only;
    3. then tidy, by hand or guided.
16. **A map row is paid for in every session.** Give it the file and its trigger only. In one of our splits, a description in each row cost 6 KB for seven rows.
17. **Replay the change log.** A line check misses a change that runs across lines. Applying every logged change to the old text must give the new text exactly.
18. **The split did not hurt quality on real coding tasks.** In 22 real tasks and 44 short questions on two projects, the split version broke at most 0.25 more rules a run, and never missed a rule consistently. Two of its triggers did not fire for a task they should have covered; we tightened them, and a rerun read both files.
19. **Whether the split saves money depends on what a task reads back.** The saving is what leaves the core; the cost is what a task reads back, plus a turn for each file it reads. Where 136 KB left the core, real tasks cost 20% less. Where 35 KB left the core, and two small files of it were read in every run, they cost 15% more.
20. **Keep in the core what most tasks need, and put small files that are read together into one.** A small file that every task reads saves nothing: it ends up in the context anyway, and costs a turn on top.

### Example 1: the first split (this repository, November 2026)

> This repository keeps its instruction files, its topic files and the optimization's working folder local (git-ignored), so the files named here are not on GitHub. That is unusual: most projects share their knowledge base in the repository, and the mod's init does so by default.

All figures come from one repository, Claude Opus 5.5 at the user's settings, and API prices. On a subscription, the same work is counted against the usage limits instead.

| | Before | After |
|---|---|---|
| Instruction file always loaded | 91,340 bytes | 12,740 bytes (core) and 13 topic files of 3–11 KB |
| Prompt tokens of a minimal headless run | 71,962 | 42,031 (**29,931 fewer per load**) |
| Exam score, after the fixes in the lessons above | 0.96 | **1.00** |
| Exam cost per question (mean) | $0.214 | **$0.12** (44% less), with 5.5 turns instead of 3.1 |

- **The prompt-token figure is a gross ceiling.** It comes from one run on each side. The net saving per load is about 29,900 tokens minus what the task reads from the topic files.
- **Claude Code writes its prompt cache with the one-hour lifetime.** On Opus 5.5 that costs $8 per million tokens, twice the input price. The cost of a run matched this to the cent. A cold start therefore costs about $0.24 less with the smaller core.
- **The model read the topic file a question belonged to in 74–76% of runs.** Where it did not, it mostly still answered correctly from the core or the code.
- **The exam's 60 questions are short question-and-answer tasks.** A long working session may show a different ratio.

**What it cost to find out:**
- **The inventory:** six parallel agents, about 796,000 tokens in total, more than our earlier estimate for a whole run.
- **Re-rating the strength in one pass:** about 164,000 tokens.
- **Writing the exam:** about 203,000 tokens.
- **The two measuring runs:** $0.62.
- **The exam:** about $45, counting the runs, the grading, a smoke test, and a faulty rerun attempt we discarded.

**The one-time cost of the inventory and the exam is real.** Whether the optimization pays for itself has to be measured on real work, not assumed; a week of it is measured in [Example 5](#example-5-a-week-of-real-work-after-the-split-november-2026).

### Example 2: condensing the same knowledge base (November 2026)

Two days after the split, the knowledge base had grown to 115 KB. We ran phase 2 on it, carefully, as [the method](#the-method) describes, in a sandbox copy: one model call a file, each returning the new text and its change log.

What came of it:
- **44 changes:** 16 references now name a file, 14 repeats became a pointer to the file that holds the rule, 9 stale passages, and 5 wordy ones.
  - One of the stale passages was a real error in the core: it still counted the languages from before one was added.
- **Only 0.6% smaller** (654 bytes of 114 KB). The core did not get shorter at all. The gain is quality, not tokens.
- **The knowledge base check had predicted this.** That check is now the `forge-kb-check` skill (see [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.md)). Its verdict on the core was "tidy it by hand", not "split" or "condense".
- **28 of the 1,162 inventory items had their wording touched.** An independent pass found 27 of them in the new text, reworded or merged. The 28th was a sentence of history, removed on purpose and logged. No rule was weakened.
- **We skipped the full exam.** By our own rule it runs only on files that shrink by at least 10%, and none did.
- **The cost:** $7.90 (the inventory of what had been added since the split $1.45, the condensing $5.56, the independent check $0.89).

**What we learned:** condensing a freshly split, hand-kept knowledge base gains little. We expected it to pay on one that had grown unchecked for a long time. On a second, larger project it did not either (below).

### Example 3: a second, larger project (November 2026)

We tried the same steps on a copy of a second, larger project. It is a private one, so only numbers are given here; its files, inventories and reports stay in the sandbox. Its core instruction file had grown to 50.8 KB, 3.3 times the 15 KB default size limit. Its topic files held another 1.56 MB.
- **Phase 1 on the core** (a verbatim move into new topic files):
  - The split map came from the knowledge base check's two runs, merged and settled by one model call. A script then moved the text.
  - **The core went from 50.8 KB to 15.5 KB (−69%).** Seven new topic files took the rest, and a line check found all 368 lines.
  - The check's verdict changed from "split it further" to "tidy it".
- **A mistake on the way.** In our first try the core came out at 19.3 KB, because each new row of the map carried a long description: 6 KB for seven rows. A map row is paid for in every session, so it now carries only the title and the trigger.
- **Phase 2, careful, on one 25 KB topic file: only 2.2% smaller.**
  - 7 changes: 3 repeats and 4 stale passages. One of them was a real contradiction: an old rule against a later decision, which the check had also reported. The later decision stayed, and the change was logged.
  - Of the file's 216 inventory items, 9 had their wording touched: 7 are there, and 2 were removed on purpose.
- **A better check.** Our line check flagged 3 lines as unlogged. Only the end of each had changed, and the logged change ran across several lines. So we now also replay the log. It gave the new text exactly, here and for all 14 files of the first repository.
- **The cost:** $4.73 (the split map $1.06, the check $0.45, phase 2 $3.22).

**What both projects show:**
- the split brought the large gain: −69% of the always-loaded text here, −86% in the first repository;
- careful condensing gained little in tokens in both (0.6% and 2.2%).

Lessons 14 to 17 above come from these two projects.

### Example 4: behaviour tests on real coding tasks (November 2026)

The exam in Example 1 asked short questions. This test gave both layouts of the same knowledge base real coding tasks: the same commit, the same prompt, Claude Opus 5.5 at high effort, each task twice per layout, each run in a fresh headless session in its own git worktree.

- **The two layouts:**
  - **one file:** the core with every topic file appended verbatim; a line check proved every line was there;
  - **split:** the core with its map, and the topic files beside it.
- **What we measured:**
  - **Does it work:** the project's own checks (here type check, validation and 711+ tests; in the second project its build and tests).
  - **Did it follow the rules:** a list of 8 to 12 rules per task, written before the runs, graded by a blind model call that saw the diffs under random letters.
  - **What it cost,** and the largest context of the run.
  - **Which topic files it read.**
- **The verdict rule was fixed in advance.** The split "pays" if it breaks at most 0.5 more rules a run, never misses a rule consistently (broken in both of its runs while the one-file version broke it in neither), works no worse, and costs no more.

| | This repository | The second project |
|---|---|---|
| Core, one file / split | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Left the core | 136 KB | 35 KB |
| Short questions (cost) | −44% (the exam, Example 1) | −18%; each layout gave 1 weaker answer of 22 |
| Real tasks | 3 tasks × 2 layouts × 2 runs | 2 tasks × 2 layouts × 2 runs |
| Real tasks, cost | **−20%** | **+15%** |
| Real tasks, largest context | −29% | +9% |
| Rules broken a run, split minus one file | +0.17 | +0.25 |
| Consistent misses | none | none |
| Works | all 12 runs passed every check | every run graded "good" |
| **Verdict** | **pays** | **does not pay, on cost alone** |

**Why the cost turned around:**
- In this repository a task read 4 or 5 topic files, 27–46 KB, far less than the 136 KB the split had taken out of the core.
- In the second project only 35 KB had left the core. A backend task read 6 or 7 files back, one at a time, and needed 12 to 22 more turns. Every turn reads the cached context again: 1.35 million cached tokens instead of 1.0 million.
- Two small rule files, about 3 KB each, were read in all four split runs, backend and frontend alike. In practice every task needs them; in the core they would have cost less.
- On short questions the split was cheaper in both projects, because there are few turns and every call carries the smaller core.

**Two triggers missed, then fixed.** In this repository, two topic files were not read in either run of the task they belonged to: one task changed an existing hook without adding one, the other changed a row that the second look of the pane also draws. Neither caused more broken rules than the one-file version. We widened both triggers to name these cases, and a rerun of both tasks read both files ($4.10).

**Mistakes in the measurement:**
- **The grader cut long diffs.** One task's diffs were about 140 KB, because a language's words sit on one long line, and our grader cut its input at 60 KB. At first every run of that task was graded with 5 broken rules, because the diff "did not show" the work. The runner now pairs a long changed line with its old version by key, and shows only the entries that changed (about 31 KB, nothing cut). That task was graded again.
- **A machine check was too strict.** It expected a changed language file. One run reused an existing word instead, which the blind grader rightly accepted.
- **A dry run's result sat in the real results folder,** so the real round would have skipped that question. Dry runs now write to their own folder.
- **A process slip, not a knowledge gap:** in the rerun, one run did not run the type check after its last edit, and left a type error in its own new test. The rule it broke is in the core, in both layouts.

**The cost:** about $65 at API prices: the real tasks and their grading $26.0 here and $19.6 in the second project, the short questions $13.7, the trigger rerun $4.10, and the preparation about $1.6.

**What it means for a tool:** splitting is safe for quality, but its saving has to be estimated before the split. The estimate weighs what leaves the core against what the project's tasks would read back. A part that most tasks need stays in the core, and small parts that are read together go into one file.

### Example 5: a week of real work after the split (November 2026)

The projection under [Estimating the saving](#estimating-the-saving) had to assume how many topic files a context reads, and how many turns that adds. A week after the split in [Example 1](#example-1-the-first-split-this-repository-november-2026), we replayed that week's real work in this repository from its local transcripts, with no model call. Every model iteration counts as it ran, with the core and the topic files read so far in its context. Against it stands the one-file core, carrying every topic file on every iteration, at the price that iteration paid for its prompt.

| | A week of real work (2026-11-22 to 2026-11-29) |
|---|---|
| Contexts that carry the knowledge base | 125: 34 main sessions between compactions, 82 subagents, 9 workflow agents |
| Model iterations | 5,339 |
| Their actual cost, at API prices | $603.74, and $22.78 for the advisor |
| Iterations that wrote the prompt to the cache | 6.7% (3.4% in the two days the projection replayed) |
| Topic files read by a main session | 2.5 on average, 1 in the median; none in half of them |
| Topic files read by a subagent | at most 1; none in 34 of 91 |
| Turns that only read topic files | 29, 0.5% of the iterations, $3.20 |
| **Net saving of the split** | **$122.61, 20.3% of the actual cost** (32.6% as an upper bound, with every topic file at today's size) |

- **Three to five times the projection,** which gave 4–6%. The difference is the cold starts: new subagents, and a cache expired over a long pause, wrote the whole prompt to the cache twice as often as in the two days the projection replayed. A write costs 25–40 times a read for the same tokens.
- **The reads stayed few.** Half of the main sessions read no topic file, and the turns that only read one were 0.5% of the work. Neither risk the projection named came up in a full week.
- **The share moves with the work.** After six days it was 23.8%. The last day's long main conversation, at several hundred thousand tokens of context, carried the knowledge base as a small part of its prompt, and fourteen translation agents each read one topic file.
- **Its limits:** the topic files grew during the week, and their size at each moment is estimated on a straight line between three measured points; the week was not average (many subagents, live checks, translations); and it measures the cost, not the quality, which Example 4 measured.

### The optimizer's balance

The `forge-kb-optimize` skill (0.2.0) builds the lesson of Example 4 in. Before it proposes a split, it estimates the balance for one session of the project:
- **The sample:** the project's newest 30 requests, from its local transcripts. The model says which of the planned files each task would read; a task whose text says nothing about its subject is left out. Without recorded work, the model writes 15 typical tasks itself.
- **The gain:** each moved file saves its tokens on every request of a session that does not read it.
- **The cost:** a session that reads it pays **4 extra turns**, each re-reading the session's context; and each new file's map row is loaded into every session.
- **The rules:** a file that half the tasks would read stays in the core; small files read together become one.
- **The verdict:** a split is proposed from a net saving of 10% of what the core costs a session.

**The calibration, free, on Example 4's runs.** Each run counted as one task of the sample, with the files it really read:

| Extra turns a read | This repository | The second project |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: split** | **−4.7%: keep** |
| 6 | +52% | −26% |

- 4 is the smallest whole number that gives both projects their measured sign. The runs themselves took 1.8 and 2.9 extra turns a read.
- With the rules applied, the second project kept its two always-read rule files in the core and proposed no split. This repository's three coding tasks all changed the pane, so three topic files were read in every run, and the rules would have kept them in the core.
- **A sample of real work matters.** In this repository's own recorded sessions (24 of them), no topic file was read by more than 21% of the sessions. Three tasks that all touch the same area are a poor sample.

**The validation** (headless runs, $3.23):

| Case | Result |
|---|---|
| This repository's old one-file core (91 KB) | "split it", +49.6%: the core 89.5 → 10.3 KB, 8 new files; the write moved 509 of 509 lines word for word |
| The second project's original core (50.8 KB) | "keep it as it is", +6.2%: the rules every task needs stayed in the core; the advice is to raise the size limit |
| A small, tidy knowledge base (2.9 KB) | nothing to split; the full pass found nothing to fix |
| This repository's split knowledge base | the tidy fixed the check's 4 stale references with 2 edits; the log replayed exactly |

Four small faults the runs showed were fixed: a script started through the wrong shell tool, a subagent that tried a shell command instead of reading, an unclear message for an empty list of edits, and a list that showed the first 80 characters of a long line, so a change in its middle did not show.

**Topic files over their size limit (0.2.1).** On the second project the core was in order after the split, but its topic files had grown to 1.7 MB, 14 of them over their 25 KB size limit, and no button touched them. The optimizer now splits those too, one level and by sections, as a session had first done by hand at the user's request. What the project, and its validation and live check on a copy taken before that hand split, showed:
- **The core's room matters.** On the copy, the first plan kept every move of the hand split and went much further: 62 new files, whose map sentences would have taken the core past its size limit. Four of its items were written. Told since how much room the core has, the next plan proposed 7 new files: the core grew from 19.1 to 19.6 KB, within its 20 KB limit. Of 13 files over the limit, it split 5 and kept 8 whole, each with its reason (one section with no subsection, or read by no recorded session).
- **A topic file's split pays little in tokens.** A topic file is paid for only when a task reads it. Every one of the 5 splits was estimated as a small loss, between 8k and 128k tokens a session ($0.00–0.03), and was proposed for the size limit alone. The size limit still has a reason: Claude Code's Read tool returns about 25k tokens at once, so a larger file is never read whole.
- **The check went round in circles.** On the project, after the hand split, it counted 67 repeats: 42 were headings that a split leaves in place on purpose, 4 were the new files' header lines, 1 was a moved section's pointer, 19 were entries of the same form that the tidy had already kept twice, and 1 was a real repeat kept on purpose. The check now leaves headings and header lines out, and a finding the tidy keeps is recorded and left out of the verdict until its text changes. On the copy, after the fixes, the verdict settled in one tidy.
- **One round, not two.** The first live plan left 5 files over the limit after its split, so the next check asked for another plan. A split that leaves a file over the limit must now either divide further or say why that file stays whole, and a split the person leaves out is recorded as kept whole.
- **The cost:** the validation on a copy, $11.21 in headless runs; the live check, about $5.

### Limits of this experiment

- **One model.** The exam asked short questions; the behaviour test (Example 4) gave real coding tasks, but only 2 or 3 tasks per project, each run twice per layout.
- **The exam ran on the first repository only.** The second project was checked by machine and by an independent model pass, and took part in the behaviour test.
- **Phase 2 has run** carefully, on the first repository's split knowledge base and on one topic file of the second project.
- **The saving estimate is a projection of past work,** not a measurement of work done with the new layout.
- **The grader is itself a model.**
- **The optimizer's balance is calibrated on two projects** and a handful of runs. After a split, the check's "Topic file reads" section measures the real reads.
- **Next:** real working sessions with the new layout, measured from the local transcripts.

### Where the data goes

- **Everything runs on your machine,** through your own Claude Code. The model calls are the ones Claude Code makes for you; the mod sends nothing anywhere else.
- **The saving estimate** only reads Claude Code's local transcripts of the project, and makes no model call.
- **The backups, inventories, reports, estimates and exam results** stay in the project (`AI/.kb/`).
- **Nothing is committed or pushed** by the procedure.
- **The same holds for the mod's skills** (see [PRIVACY.md](../PRIVACY.md)).

## Token Diet

### The problem

Every request carries the session's tools, not only the conversation: the built-in tools' descriptions, a line for each tool that can be loaded on demand (most MCP servers' tools), the MCP servers' instructions, the skills' list, the custom agents. The prompt cache makes this cheap after the first request, not free: it is read from the cache on every request, written again whenever a session or an agent starts or the cache expires, and every subagent carries its own copy. In a given project, much of it is never used.

### What we measured first

Claude Code's local transcripts record, beside the conversation, the shape of each request: its system blocks, its full tool list, and the lists it attaches. So what a project carries and what it uses can be measured for free, without a request to the API.

In the repository we measured (30 interactive sessions over ten days, about 12,900 requests), the newest request carried:

| What every request carries | Size | Never used in those sessions |
|---|---|---|
| The tools' schemas (21) | ~24.2k tokens | 4 built-in tools, ~3.6k tokens |
| The list of tools loaded on demand (366 names) | ~3.9k tokens | 15 whole MCP servers, about 110 tools, ~1.2k tokens |
| The MCP servers' instructions (5) | ~2.2k tokens | all of them |
| The skills' list (47) | ~6.1k tokens | 42 of them |
| The custom agents' list (7) | ~1.1k tokens | most of them |

About 4.8k tokens a request could be left out safely (the unused built-in tools and the unused servers' lines), about 7k with the servers' instructions. At about 9,000 requests a week and the cache's read price of the model used, that is roughly $9–13 a week, plus a cache write a session. It is a lower bound: subagents carry the same tools.

The same transcripts show how often an agent got stuck: across 142 interactive sessions in 24 projects on the same machine, a replay of our loop rule raised **0.28 "looks stuck" windows a 10 sessions**. Of the four, three were real (the same MCP timeout four or five times), one a borderline case. And it found almost no environment fact worth learning (a program that is missing, and the form that works): not one was confirmed in three sessions. The sample is one careful person's work, mostly on a large model; others may see more of both.

So, before building, we fixed decision numbers: the loop sign would get a sound and a notification only above one stuck window a 10 sessions, and environment facts would be built only if they formed in a third of the projects with five sessions or more. Neither did: only the loop sign's counter was built, and the facts wait.

### What leaving a tool out does to the cache

We checked with headless runs on a small model, about $0.04 in all:

- **A mod can take a tool out of the session** (its `tool.list` hook): the next request carries 3 schemas fewer, or for an MCP server, its tools' lines in the on-demand list (92 names instead of 111). The servers' instructions stay: they can only be measured.
- **A running conversation keeps the tools it has already declared** until its next compaction, and its cache holds. Tools that were only listed leave the list at the next turn, with a short note appended to the conversation, not a rewrite.
- **A resumed conversation does not rewrite its cache** either.
- **One line of the on-demand list costs 10–11 tokens** (40–45 characters).

So the tools are left out only on a press, and the page says the change applies from the next session or compaction.

### When a tool is proposed

A tool is proposed only when, since its last use, at least 10 interactive sessions over at least 14 days went without it; a rare tool that is dear to miss asks for three times that. The work surface, the person's own tools and the web are never proposed.

**A lesson from building it:** the measurement keeps the newest 30 sessions, and a busy project fills 30 sessions in about a week (ten days in our repository, eight in another). So "14 days" could never be met, and nothing would ever have been proposed. The full history is too large to read again and again (several hundred megabytes to a few gigabytes of transcripts a project). The fix keeps a small ledger instead: each session read, by its day, and each tool's last day of use, for 60 days. It is filled by the same incremental read, and lets the evidence span more days than the window. On a fresh install, the first proposal comes when two weeks of history have gathered.

**What we saw live:**

- The measurement read 362 MB of transcripts in about two seconds; the next read, with nothing new, was instant.
- A tool left out disappeared from a new session's tool list: the engine's log said `6 removed`, and the context breakdown's MCP tool count fell by the left-out server's five tools.
- A switch acts at once: with tools left out, a mod's start or reload asks the engine for the session's tools again; the count went back and forth between the two numbers as the switch was turned.
- Two engine behaviours shaped the code: the engine asks for the tool list at most once a turn, so a tool given back right after being left out returns only at the next turn; and a mod's own read of the tool list skips the mod's own hook, so the measurement leaves out what was left out from its own record.

### Rule evidence for the knowledge base

The knowledge base's learning can now give a rule about a command or the environment a detector: patterns on the shell commands and their output for when the rule matters, when it held, and when it did not. The learning's script takes a detector only where it held in at least two of the project's sessions, and the check counts each in the newest 30 interactive sessions (see [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.md#rule-evidence)).

A paid validation on a small project with a trap ($0.76 in all, November 2026): two sessions on a small model ran the tests with a command that fails there, and found the form that works; the learning, on a large model, wrote the entry with its evidence and a detector, and the script took it on four sessions. The first wording of the skill made the detector's "contradicted" pattern the very failure that taught the rule, which confirms it; the wording was fixed, and a rerun gave a correct detector. When the sessions met no trap, the learning wrote nothing, as its bar says.

### What it does not do

It calls no model, changes nothing without a press, never touches a running conversation's tools, writes no file for them, and never stops an agent. What it reads and keeps is in [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compaction at a threshold

### The problem

Every request reads the whole conversation from the prompt cache. Per token that is cheap, but it is paid again on every request, so a long conversation costs more with every turn. A compaction replaces the conversation with a summary, and every request after it carries less. Claude Code compacts on its own only near the window's limit (at 93–97% in our transcripts) or after about an hour idle. On a 1M window a conversation can carry several hundred thousand tokens long before that.

A compaction has its price too: a summary call, a new floor written to the cache, a wait (83 seconds in the median), and details that are lost, so Claude may read files again. The question was whether compacting earlier pays, and from what point.

### What we measured first

Claude Code's local transcripts record every request's usage, and every compaction with the tokens before and after it. So the rule could be replayed for free, before building anything:

- **The replay:** each main conversation, request by request, with the rule checked at every turn's end. Claude Code's own compactions stay where they were, as real resets.
- **An inserted compaction's price:** reading the context at the cache's read price, a summary the size of the real compactions' median (25k tokens) at the output price, and writing the new floor to the cache.
- **The floor**, what a request carries right after a compaction (mostly the tools and the instructions): the median of the floors seen after real compactions, at least the session's smallest request plus the summary. This is the careful choice; counting only the latter changed the result by less than one percentage point.
- **The saving:** every later request does not pay for the tokens the compaction took out, at the price it actually paid for them (cache read, cache write or input), and the advisor's calls the same, up to their own input.

**The repository we measured** (60 days: 29 main conversations, 6,362 requests, $961 at API prices with the advisor; 26 real compactions):

| Threshold | New compactions | Their price | Saving (requests + advisor) | **Net** | Share of the cost | Wait added |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Every project on the same machine** (131 main conversations, 80 of them on a 1M window, 78,778 requests, $11,811 at API prices; 252 real compactions, 231 of them Claude Code's own), with a guard of 200k tokens:

| Threshold | New compactions | **Net** | Share of the cost | Wait added |
|---|---|---|---|---|
| 30% | 499 | $2,741 | 23.2% | 665 min |
| 40% | 347 | $2,481 | 21.0% | 463 min |
| **50%** | **232** | **$2,062** | **17.5%** | **309 min** |
| 60% | 176 | $1,762 | 14.9% | 235 min |
| 75% | 129 | $1,024 | 8.7% | 172 min |

We fixed the decision number before the replay: the feature would be built only if a threshold between 30% and 60% saved more than 10% of the main conversations' cost. All of them did. Below 40% the saving hardly grows, while the compactions and the waiting do; 50% stays the default.

**What the replay does not see:** the files read again after a compaction, the details lost, and the answers' quality. Nor the waits for subagents at work, which only lower the number of compactions. So the figures are an upper bound on the money, and say nothing about quality. This is why the pane first shipped with a hint by default (0.2.0); since 0.2.1 it compacts itself by default, and one switch brings the hint back.

### The rule

- **The threshold:** a share of the context window, 50% by default, from 20% to 90% in steps of 5, or off.
- **The guard:** the context must also have grown 200k tokens over the last floor. The floor in the replay was 67–139k tokens, 7–14% of a 1M window, but 35–70% of a 200k one, so without the guard a low threshold would compact a 200k window after every turn. With it, a 200k window almost never qualifies, and Claude Code's own compaction is enough there. On a 1M window the guard rarely matters above 30%.
- **Never above 90%:** there Claude Code's own compaction comes first.
- **Only at a turn's end, measured:** not while a subagent or a workflow run works (its result would come into a conversation already summed up), not while a compaction waits or runs, and not within 10 minutes of the last one.
- **By default on its own (since 0.2.1):** the mod runs `/compact` itself, with no sound or toast. With the automatic switch off, a hint: the header's `▾` pulses, the context's page says what compacting now saves a request (the tokens over the floor at the cache's read price), and a sound and a toast come once a cycle.
- **Two profiles:** the global options, or the session's own, which rules by default since 0.2.1. A session keeps a copy of both at its start, so a change made in another session reaches only new sessions, and a `/resume` goes on with what the session had.

### What the live check showed

A live check on a 1M window cost about $4.70 in all, most of it to fill the context:

- **A fresh session** started at 77.8k tokens (8%), so its floor was 77.8k, and no hint could come below about 28% (floor + 200k), whatever the threshold.
- **Filling the context** by reading three large source files took it to 452k tokens for $3.42. We had estimated about 220k tokens and $2–2.50: the file reader numbers every line, and the translation files' text is dense in tokens, so it came to 374k.
- **The hint** came at the end of the next turn, at 45% with a 40% threshold: a toast that compacting saved about $0.07 a request (374k tokens over the floor at $0.20 a million), the sound, the pulsing `▾`, and the yellow line on the page. The turn after it repeated neither the toast nor the sound.
- **The compaction on its own** ran at the next turn's end once the switch was on: 452,567 tokens down to 17,005 in 48 seconds, for about $0.41. The next request measured the new floor, 78.1k.

Four things it taught us, each fixed before the release:

- **The mod decides only at a turn's end**, where a fresh measurement comes in and Claude is idle. Switching the automatic mode on did nothing until the next answer ended, which looked like a fault. The page's `Next` row now says what comes once the context is past the point (`at the turn’s end: compaction`, `at the turn’s end: hint`, or `reached` once the hint came), not only where the point lies.
- **Between a compaction and the next request** there is no floor yet. The page said `none yet`, which read as an error; it now says `measured at the next request`.
- **The context's `~`** (an estimate until a request measures it) was lost when the context's row moved to the page, so the page showed the estimate as a measurement; it is back.
- **The hint's sound** followed the global option instead of the profile in force, so a session's own profile could not silence it; it now follows the profile, as the toast did.

### What it does not do

It reads no file and makes no network call. Without the automatic switch it runs nothing: the compaction is yours to confirm. With it, it runs `/compact` as if typed, only at a turn's end, and never while an agent works.

## Delegation hints: model and effort for subtasks

> **Research, closed.** Nothing is built. Three steps of the plan below have run: the carrier test ([What the carrier test showed](#what-the-carrier-test-showed)), the model and effort ladder ([What the ladder showed](#what-the-ladder-showed)) and the A/B test on realistic tasks ([What the A/B test showed](#what-the-ab-test-showed)). The A/B test found no saving, so the last step does not run.

### The idea

When a request can be split, the model could hand parts of it to subagents, and give each part a model and an effort level that fit it. A search through files or a database does not need the most capable model at its highest effort.

The hint would reach the model in one of three ways (see below):
- with the request, as a short note the mod adds;
- in the project's instructions;
- or the mod applies it itself, by the kind of agent.

This is the lean opposite of an "everything in parallel" mode:
- it applies only when splitting makes sense;
- it uses few agents;
- each agent gets the cheapest setting that still does its part well.

### Where the money goes

The figures come from this repository's local Claude Code logs, at API prices, before any change:
- **About 80% of the cost was the main conversation,** and about 20% the subagents.
- **More than half of all cost was re-reading the context from the prompt cache.** Writing to the cache was about a quarter. All output, thinking included, was about a fifth.
- **The subagents' thinking was about 4% of the cost.**
- **The model never chose a model or an effort for a subagent on its own.** Every subagent inherited the main model and the session's effort.

What this means for the possible gains:
- **Lowering the subagents' effort has a small ceiling on its own.** It has a larger one only if it also cuts turns and reading, and we do not know that yet.
- **A cheaper model for search and research subagents has a larger ceiling.** A small model's tokens cost a fraction of a large one's.
- **Delegation that keeps the main context small aims at the largest block,** but it is a hypothesis, not a finding. Delegating also costs something: every subagent starts cold, with the system prompt and the project instructions.

### Three ways to carry the hint

1. **A line in the project's instruction file.**
   - Claude Code's tool instructions let the model set a subagent's effort only when the user, the project instructions or a skill ask for it, so this is an accepted source.
   - Other tools that read `AGENTS.md` see it too.
2. **A short note the mod attaches to a prompt a person typed.** It is never attached to the engine's own messages, and it stays in the conversation, so its own cost is measured too.
3. **Routing by the mod itself, by agent type, with no prompt:** for example, search agents on a smaller model. It does not depend on the model's judgment.

A workflow is started only when the user asks for one in their own words. A hint can at most make the model offer one.

### What we will measure

**Hypotheses:**
- Search tasks on a smaller model or at a lower effort are answered as correctly, at a much lower total cost.
- The three carriers differ in how often the model sets a model or an effort where it should, and leaves them where it should not.
- With the hint, the model delegates split-friendly tasks and not the others, without raising the total cost.
- Delegation makes the main context grow more slowly.
- Quality does not drop.

**Steps:**
1. **A carrier test** (done, see below): does the model set a model or an effort, with each carrier? This step needs no grading.
   - It also compares a hint on every prompt with a hint once a session.
   - It checks whether a permission given in advance in the pane is enough to start a workflow.
2. **The effect of compaction** (dropped after step 1): does the model still follow a hint after the conversation is compacted? If not, the mod could repeat the hint after a compaction.
3. **A model and effort ladder** (done, see below):
   - several models and effort levels against a baseline on search tasks;
   - the main conversation's effort on simple tasks.
4. **An A/B test on realistic tasks** (done, see below): split-friendly and not, with and without the hint.
5. **Real work** with the option on (dropped after step 4: there is no option).

**Rules for every step:**
- The total cost per task counts (turns and reading included), not thinking tokens alone.
- Correctness is graded blind, and every case runs twice.
- Each step has a stop rule, and its budget is approved before it runs.
- The tests run in a sandbox copy with no remote and no MCP servers.

Nothing ships unless the measurements show a gain without a loss of quality. If it ships, it is an option, off by default. A per-model cost view is not part of it.

### What the carrier test showed

**How it ran.**
- In a copy of this repository with no remote and no MCP servers, through Claude Code's command line (`claude -p`), on the largest model at its high effort setting, with read-only tools.
- The hint was one short paragraph: split independent lookups across several files to subagents; plain search and reading on the small model at low effort; judging or changing code on the middle model at medium effort; the large model for hard reasoning; do a task that does not split yourself.
- Four setups:
  - no hint;
  - the hint as a line in the project's instruction file;
  - the hint attached to every prompt a person typed;
  - the hint attached once a session.
- Two kinds of task:
  - small ones in six-prompt sessions: three searches across files, three one-file questions;
  - three large tasks that split well by file, each in a session of its own, with and without the hint, twice. They were listing every exported function in the source folder, mapping what each test file covers, and checking 21 translation files for missing keys.
- A permission given in advance to start a workflow was tried on the translation task.
- **34 calls, $12.73 at API prices.**

| Setup | Calls | Calls that delegated | Subagents | Model and effort set | Cost |
|---|---|---|---|---|---|
| small tasks, all four setups | 20 | 0 | 0 | – | $4.00 |
| large tasks, no hint | 6 | 0 | 0 | – | $3.39 |
| large tasks, hint on every prompt | 6 | 2 | 9 | 9 of 9 | $3.15 |
| translation task, workflow permitted in advance | 2 | 2 | 2 | 2 of 2 | $2.20 |

**What we found.**
- **When the model delegated, it always followed the hint.** All 11 subagents were started with the small model and low effort, as the hint said. In the earlier logs, not one of 346 subagent calls set a model or an effort.
- **It rarely delegated.**
  - On the small tasks it never did. That is a fair call: a few searches answered them.
  - On the large tasks it delegated 2 times in 6, and not on the same task: the first run split the function list, the second the translation check.
- **Delegating cost more here, not less.** The two delegated calls were 4% and 22% dearer than the same task without the hint (the average of two runs), and slower.
  - One built-in search agent already runs on the small model, so setting it changed nothing.
  - Each subagent starts cold, and that cost more than the smaller main context saved.
- **The hint's effect on cost was within the noise.**
  - The first run of the large tasks was 27% cheaper with the hint, and the repeat 17% dearer; both together, 7% cheaper.
  - The same setup varied by 25–40% between two runs.
- **A workflow permitted in advance was never started.** The model started a single subagent instead. So the default stays an offer: the model may suggest a workflow, and the person starts it.
- **The answers matched** in every pair. Correctness was not graded in this step.

**What it means.**
- A hint does carry a model and an effort to the subagents, which nothing did before.
- On tasks that fit in one prompt, it did not lower the cost. A smaller main context can only pay off in a long session.
- That is the question for the A/B test on realistic tasks (step 4). The compaction step (step 2) was dropped: with delegation this rare, a fading hint could not be measured.

**Mistakes.**
- **The cost count.** Our test runner first counted each resumed call's cost as reported. That figure is the session's running total, so the budget looked spent at $4 and the runner stopped early. One setup ran only two of its six small prompts. Fixed: each call now counts the difference.
- **An early conclusion.** We read the first run's 27% as a trend; the repeat showed it was noise.

### What the ladder showed

**How it ran.**
- In the same sandbox copy, each question in a fresh headless session with read-only tools, on a given model and effort (`--model`, `--effort`). The models: Claude Haiku 5.5 (small), Sonnet 5.5 (middle) and Opus 5.5 (large).
- 20 search questions about this repository (where a function is, what a value is, what a list holds), each with an answer key checked against the code.
- 10 simple main-conversation tasks (a function's value for an input, a summary of a file, a small regular expression or function).
- Every question twice on every setting; the answers graded blind, all of a question's answers shuffled together.
- **360 runs and 32 gradings, about $12.40.**

| Search questions | Score | Cost per run | Time |
|---|---|---|---|
| Small model, low effort | 0.90 | $0.002 | 6 s |
| **Small model, medium effort** | **0.95** | **$0.002** | 6 s |
| Middle model, low effort | 0.95 | $0.024 | 6 s |
| Middle model, medium effort | 0.95 | $0.015 | 6 s |
| Large model, low effort | 1.00 | $0.051 | 8 s |
| Large model, medium effort | 1.00 | $0.043 | 10 s |
| Large model, extra-high effort (the baseline) | 1.00 | $0.053 | 12 s |

On the simple main-conversation tasks, the large model scored 1.00 at low, medium and high effort, and 0.95 at extra-high, where it made one real mistake. Medium was the cheapest, 27% below extra-high.

**What we found.**
- **Our bar is the cheapest setting within 0.05 of the baseline.** For search that is the small model at medium effort: 97% cheaper and twice as fast.
- **When the small model was wrong, it was wrong with confidence.** Asked an indirect question (where the pane runs a command as if typed), it answered twice that it never does. The middle model's misses were gaps, not errors: a missing function, a wrong count. Where a confident mistake costs much, the middle model is the safer choice, still 55–73% cheaper.
- **Effort made no difference to the large model on search.** Low and medium were as accurate as extra-high, with fewer turns and less time. The cost differences between them (4–18%) are within the noise: whichever setting runs first pays for writing the prompt cache.
- **On simple main-conversation tasks, extra-high effort did not help.**

**What it means.** A cheaper model for search subagents, and a lower effort, kept the quality on these questions. That is the case for the next step, the A/B test on realistic tasks. If that holds too, the mod's routing option would start from these settings. It would be off by default, as everything here. The A/B test found no saving: the model almost never delegated ([What the A/B test showed](#what-the-ab-test-showed)).

**Mistakes.**
- **Two answer keys were too strict.** They punished the more thorough answers: one named a second function that rightly takes part in the decision, the other also listed a default kept in the code. In the first grading this put the baseline at 0.93, below the middle model. We checked both keys against the code again, fixed them (the old ones are kept), and regraded those two questions for about $0.20. A key should not rule out another correct answer; "wrong if" should name only a real error.

**Limits.** One small repository, short questions, two runs a setting. The cost of starting a subagent is not in these numbers; the carrier test measured it.

### What the A/B test showed

**How it ran.**
- Every session in a fresh copy of this repository with its knowledge base, with no remote and no MCP servers, through `claude -p`, on the large model at extra-high effort: the setting this work is meant to make cheaper. The tools: reading, writing, the shell for the tests, and subagents; no workflows.
- Three arms:
  - **no hint and no routing** (the baseline);
  - **the hint on every prompt a person typed,** with the ladder's settings: search and reading on the small model at medium effort; judging or reading code, where a confident mistake costs much, on the middle model at medium effort; a task that does not split done in the main conversation;
  - **routing by the mod, with no hint:** if the model starts a subagent on its own, a test mod sets its model and effort by its type (search agents: the small model, general-purpose agents: the middle model, both at medium effort); other agents inherit.
- 10 tasks, each a session of two or three prompts, shaped after this repository's real requests:
  - 5 that split well, reviews across the code: where the mod runs a command or a process and what happens when one fails; the 24 languages' rules; what the knowledge base tools write; what the tests cover; the colors and the motion. Their answers were graded blind against answer keys.
  - 5 that change one thing: move a section of the README, change an English label, the ticker's interval, add a test, change a Hungarian label. After each session a script checked the change, the type check and every test.
- Every task twice in every arm: **60 sessions.** The arms took turns, so the prompt cache favoured none. All six answers to a question were graded together, shuffled and labeled by letter: 17 questions had a key.
- **$44.88 for the sessions and about $2.67 for the grading, about $47.60 in all,** under a hard cap of $80.

| Arm | Cost | Per session | Against the baseline | Tasks cheaper | Score | Subagents | Main context at its peak |
|---|---|---|---|---|---|---|---|
| No hint, no routing | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Hint on every prompt | $15.14 | $0.76 | 4% dearer | 5 of 10 | 0.97 | 1 | 59k |
| Routing by the mod | $15.20 | $0.76 | 5% dearer | 4 of 10 | 0.97 | 0 | 59k |

The score counts the blind grades and the machine checks together; 1.00 means everything right.

**What we found.**
- **The model delegated once in 60 sessions.** With the hint, on the third prompt of the colors-and-motion review, it started one subagent on the middle model at medium effort, as the hint said, for $0.18. Without the hint it never delegated, so the routing had nothing to route.
- **Neither arm was cheaper.** Both cost 4–5% more than the baseline, and each was cheaper in only 4 or 5 of the 10 tasks. Task by task the difference ran from 23% cheaper to 33% dearer, in both directions in both arms. That is the spread between two runs the carrier test saw (25–40%), not an effect of the arm.
- **The quality held.** Every machine check passed in all 60 sessions. The blind grades differed by one or two incomplete answers between the arms, which is within the grader's own inconsistency (see Mistakes).
- **The main context stayed small,** 58–59k tokens at its peak in every arm. Whether delegating keeps a long session's context smaller could not be seen: there was neither a large context nor delegation.

**What it means.**
- By our stop rule (at least 10% cheaper in total and in at least 6 of the 10 tasks, the score at most 0.05 lower, no machine check broken), neither the hint nor the routing wins. **Nothing is built,** and step 5, real work with the option on, does not run: there is no option to switch on.
- On this kind of work the large model chose to do the work in its own context, and the answers show it was right to. A saving through delegation needs delegation, and a short hint did not bring it about.
- The ladder's finding stands for anyone who delegates on purpose: search subagents on the small model at medium effort answered nearly as well at a fraction of the cost.

**Mistakes.**
- **The grader's format.** Four of the 17 grading calls gave no usable grade: the grader answered in plain text instead of the requested structure, and labeled the answers "Answer A" instead of "A". Our runner read neither, so the first report rested on 13 questions. The runner now accepts both, and we regraded the four; the wasted calls cost about $1.
- **The grader's consistency.** Two answers to the same question, one from the baseline and one with the hint, made the same slip: they said nothing writes `.gitignore`, where the setup adds a line to it. The final grading marked one incomplete and passed the other; an earlier attempt that we discarded had failed one of them. A difference of one or two answers between the arms is within this noise.
- **The split between the main conversation and the subagents.** A trial run showed that a subagent working in the foreground does not always write its own messages into the session's log, so the log alone can undercount the subagents. The total was right. The runner now also keeps the cost by model that Claude Code reports at the end.

**Limits.** One repository, ten tasks, two runs each, one model at one effort. Sessions of two or three prompts are not long ones; a long session, or larger tasks, may delegate more often (in the carrier test, large tasks delegated 2 times in 6). The hint went with every prompt; a hint once a session was not tried, since this one already brought almost no delegation.

