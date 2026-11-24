# Knowledge base check without Node: the model mode

Read this only when the user chose the model mode. You count what the script would count; it is less exact and costs tokens, so say so in the report's first line. Change no file of the knowledge base.

1. **The files.** The always-loaded part: `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md` and the files they import with `@path` (five levels deep); without them, `AGENTS.md` alone. Topic files: the Markdown files the always-loaded text names in backticks, in a folder from which it names at least three. With no knowledge base, say so, suggest the forge-kb-init skill, and stop.
2. **Size.** The always-loaded bytes (`wc -c`, or the file's length), about 2.63 bytes a token, and how many times the budget of 15 360 bytes (15 KB) that is. Topic files over 25 600 bytes (25 KB): list them; they do not change the verdict.
3. **Changes.** If `AI/.kb/state.json` exists: which of the files it records changed size or are gone.
4. **Word for word.** The same line of 30 characters or more in two places, and near-identical paragraphs.
5. **Dead references.** A backticked path whose folder exists in the project but whose file (with an extension) or folder (written with a closing `/`) does not, and that no `.gitignore` leaves out. A name without a folder, or a path whose folder is not here, does not count.
6. **The judging part.** Split the always-loaded text into blocks (a heading, a paragraph, a list item, a table row, a code block) and label each `core` (a typical task needs it) or the one topic it belongs to. Find the same rule in other words in two places, stale text (overridden, an old version, a feature said to be gone), and contradictions (two rules that cannot both be followed), each with exact quotes. With `thorough`, check up to 10 statements against the code, and report each one the code contradicts with its `path:line`.
7. **The verdict.** Splittable: the share of always-loaded bytes not labelled `core`. Findings: the repeats (word for word and in other words) and the stale text.
   - Over the budget and at least 50% splittable: SPLIT IT; SPLIT IT FURTHER when there are 3 or more topic files already.
   - Within the budget, at most 5 findings, and no dead reference, contradiction or statement the code contradicts: LEAVE IT.
   - Otherwise TIDY IT; within the budget, with findings, dead references, contradictions and code drift together at most 10: TIDY IT BY HAND.
   - A contradiction is a fault whatever the verdict: list it apart.
8. **The report.** Write `AI/.kb/check-<yyyymmdd-hhmmss>.md`: the verdict in its words with its sign (`✓` for leave, `▲` for the others), why, the numbers, and the findings with `file:line` and quotes. Write `AI/.kb/check-latest.json` with `"kind": "forge-kb-check"`, `"version": 1`, `"counted": "model"`, `"at"`, `"mode"`, `"verdict"` (`leave`, `tidy` or `split`), `"byHand"`, `"further"`, `"bytes"`, the counts you have, and `"report"`, the report's path. Do not touch `.gitignore`; if it does not leave out `AI/.kb/`, say so. Then tell the user as step 4 of the skill says.
