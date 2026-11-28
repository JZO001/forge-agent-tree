---
name: forge-kb-optimize
description: "Split this project's knowledge base where the balance pays (estimated from its own tasks first), or tidy what the check found; a full careful pass on request. Plans first, writes only on approval, backs up, never commits."
argument-hint: "[plan | write | tidy | tidy full [go] | tidy write [numbers]]"
allowed-tools: Read, Grep, Glob, Bash(node:*), Edit(./AI/.kb/**)
---

# Knowledge base optimizer

Optimize the knowledge base of the project in the working directory: the instruction files Claude Code loads into every session (`CLAUDE.md` and its `@` imports, or `AGENTS.md` alone) and the topic files they name. You never edit them yourself: you write your answer under `AI/.kb/`, and the script moves or edits the text, only in a `write` step the user asked for, after a backup, with a machine check that undoes the write on a miss.

Arguments: `$ARGUMENTS`. None or `plan`: plan a split and estimate its balance. `write`: the user approved the last plan. `tidy`: propose edits for the last check's findings. `tidy full`: a careful pass over every line of every file, on request only; `tidy full go` confirms it where the script stopped for the estimate. `tidy write`: the user approved the last list of edits (all of them, or the numbers given).

The script, KB below: `node "${CLAUDE_SKILL_DIR}/../../scripts/kb.mjs"`. If that path does not exist, find `scripts/kb.mjs` of the forge-agent-tree plugin with Glob. Run no command but the script, with the Bash tool, and run it alone: nothing chained before or after it. If `node` is missing or the script says Node is too old, tell the user why and stop: the optimizer has no mode without Node.

## plan (the default)

1. Run `KB optimize plan .`. If it says there is nothing to split, or there is no knowledge base, tell the user in a line (with the next step it names) and stop.
2. Do what the printed task asks, and write the one JSON object it describes with the Write tool to `AI/.kb/optimize-answer.json`. Judge each task of the sample honestly: a file you would not read before that task is not in its `reads`.
3. Run `KB optimize plan . --answer AI/.kb/optimize-answer.json`. If it names errors in the answer's form, fix them, write the file again and run it again, once.
4. Tell the user in their language, briefly: the verdict and its estimated net saving, the core's size before and after, the new files with their triggers and shares, what stays in the core and why, and the report's path. With "split it": they approve by running this skill again with `write`. This skill's permissions hold only in the turn it runs in, so a plain "yes" is not enough here.

## write

Run `KB optimize write .`. It writes only the last plan, and only if the knowledge base has not changed since; it backs up, moves the text word for word, checks every line and undoes the write on a miss. Tell the user what it says: the core before and after, the files written, and the next step (a check on the new layout). Do not commit.

## tidy

1. Run `KB optimize tidy .`. If it says there is no check, the check is older than the knowledge base, or there is nothing to tidy, tell the user and stop.
2. Do what the printed task asks: read the files around each finding, and write the edits as the JSON it describes to `AI/.kb/tidy-answer.json`. A contradiction goes to `contradictions`, never into an edit. A person's decision and a "won't do" line are never removed or reworded.
3. Run `KB optimize tidy . --answer AI/.kb/tidy-answer.json`; on form errors, fix them and run it again, once.
4. Tell the user the numbered list in brief (what each edit changes, where, why), the contradictions for them to decide, and how to approve: run this skill again with `tidy write` and the numbers to keep (none: all).

## tidy full

1. Run `KB optimize tidy-full .` (with `--go` for `tidy full go`). If it stops with an estimate, tell the user the size and the estimated cost, and that `tidy full go` (or ► go on the knowledge base page) runs it; stop there.
2. Otherwise it prints the files and one task. For each file, start a subagent of its own with that task, `<FILE>` replaced by the file's path, and ask it to answer with the JSON alone; up to five at a time. Check each answer's form yourself.
3. Merge their `edits` and `contradictions` into one object and write it to `AI/.kb/tidy-answer.json`, then run `KB optimize tidy . --answer AI/.kb/tidy-answer.json --full`.
4. Tell the user as for `tidy`, step 4: the list, the contradictions, the size before and after, and how to approve. Say that a full pass is worth it rarely: after a large rework, not on a knowledge base kept up by hand.

## tidy write

Run `KB optimize tidy-write .`, with `--keep <numbers>` when the user named the edits to keep (for example `--keep 1,3,4`). It writes only the last list, and only if the knowledge base has not changed since; it backs up, applies the edits, replays the log and undoes the write on a miss. Tell the user what it says: the edits applied, the change log's path, and the guard's notes. Do not commit.
