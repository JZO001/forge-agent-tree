# {{Project name}}: project rules

{{One or two sentences: what the project is, and for whom.}}

## Knowledge base

This file holds what every task needs. The details live in `AI/*.md`, one topic a file; `AI/README.md` says what is worth writing down and where it goes.

**Before a task, read every topic file whose trigger matches it.** A task often matches several; when unsure whether one matches, read it.

| File | Read it before |
|---|---|
| `AI/{{topic}}.md` | {{the tasks that need it}} |

**Always** (one line each; the details are in the named file):
- {{A rule every task must keep}} (`AI/{{topic}}.md`).

**Keeping the knowledge base:**
- New knowledge, and a new rule the user asks for, goes into the file of its topic, never at the end of this file. A rule stands in one place; only its one-line summary may also stand under "Always". When you point to something, name its file: a section title alone breaks when the section moves.
- This file and each topic file stay within their size limits, in `AI/README.md`. Say so when one grows past its limit.
- After a compaction, read the topic files of the task in progress again. When you hand a task to a subagent, name the topic files it must read: it does not read them on its own.
- `AI/.kb/` is the tools' working folder (backups, reports, the learning log). Never edit it by hand; the one exception is the learning log, which the rule below adds to.
- **Learning:** when a task is done, ask whether it taught something worth keeping: what the next session could not find out from the code in five minutes, and what would save it hours (a measurement, a wall you hit, an alternative you rejected and why, a trap). What the code already says, one-off details of a ticket or branch, and most of what happens in a session are not. If something qualifies, read `AI/README.md`, write it where it belongs with its evidence, log it in `AI/.kb/learn-log.md`, and end your answer with one short line on what you wrote and where. If nothing qualifies, say nothing.

## Way of working

- Talk to the user in {{language}}. {{The knowledge base is written in English.}}
- {{From the interview: commits and pushes, plans before features, reviews, the checks to run after every change.}}

## Won't do

{{The user's decisions not to build something, each with its date and reason. These are not to be proposed again.}}

## Project map

- **Build:** `{{command}}`. **Test:** `{{command}}`. **Run:** `{{command}}`.
- **Entry points:** `{{file}}`.

| Folder | What it holds |
|---|---|
| `{{folder}}/` | {{one line}} |
