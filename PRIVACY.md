# Privacy

Agent Tree // Forge runs inside Claude Code on your machine. It reads what Claude Code tells it about your session, such as agents, models, context use, limits and cost, to draw its pane. It sends none of that anywhere. Its knowledge base skills also read your project's files, when you run them (see [The knowledge base skills](#the-knowledge-base-skills)), and its Token Diet reads your project's local transcripts (see [The Token Diet](#the-token-diet)).

## What leaves your machine

The mod itself sends nothing except its update check. The check is on by default and you can switch it off. Its notifications go through Claude Code (see [Notifications](#notifications)).

A knowledge base skill, and a compaction (one you confirm in the pane, or the mod's own at the threshold, on by default), run as ordinary turns of your session. Claude Code sends them to the model as it sends any prompt of yours. The mod adds no network call of its own for them.

**The update check** runs at most once a day, when an interactive session starts:

1. **On your machine:** `claude plugin list --json`, to read the installed version and where it came from. Nothing leaves your machine for this. On Windows, where Claude Code was installed with npm (`claude.cmd`), the mod runs it through `cmd.exe /d /c`, and the update command below the same way. If the copy was not installed from a marketplace (for example, one run with `--plugin-dir`), the check stops here.
2. **One request,** only for a copy installed from a marketplace: a plain GET of `https://raw.githubusercontent.com/JZO001/forge-agent-tree/main/.claude-plugin/plugin.json`.
   - **Sent:** no cookies, no identifiers, nothing about you, your session or your code.
   - **Read:** only the `version` field.
   - **What GitHub sees:** what it sees for any download, such as your IP address and the time.
3. **The update,** only when that version is higher: `claude plugin update forge-agent-tree@<marketplace>`. This is Claude Code's own command; it fetches the repository from `github.com`, as the install did.

**Switch it off** in either of these ways:
- the **Auto-update** option on the pane's options page (`o`), or in `/config`;
- any of these environment variables, set to anything other than empty, `0` or `false`: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.

## Notifications

With the **Notifications** option on (on by default), the mod raises a notification when an agent waits for you, an agent or a workflow run fails, a workflow run finishes, the main answer is done, or a red alert rises. Its text names the agent, the workflow run or the start of your last prompt.

- It goes through **your own notification channel**, the one Claude Code's settings name (`/config`). Your own `Notification` hooks see it first.
- **In a terminal** the channel writes it to the terminal, which may show it as a system notification.
- **In the Claude desktop app, or a session you follow remotely,** Claude Code hands it to the app, which raises it on your devices.
- **On Windows, where Claude Code has no notification channel in the terminal** (Windows Terminal, for one), the mod shows it itself as a Windows notification, through Windows PowerShell. It stays on your machine, in Windows' notification center. Never where you turned notifications off in Claude Code.
- The mod sends it nowhere else. Switch them all, or each event, off on the options page (`o`, then `Notification events`).

## The knowledge base skills

The four skills (`forge-kb-init`, `forge-kb-check`, `forge-kb-learn`, `forge-kb-optimize`; see [KNOWLEDGE_BASE.md](docs/KNOWLEDGE_BASE.md)) run only when you start them: a `►` on the knowledge base page, or typed. Two options, both off by default, let the mod start one by itself: the quick check on new trouble, and the learning after a compaction.

- **What they read:**
  - The project's instruction files: `CLAUDE.md`, `AGENTS.md` and `AI/`.
  - The init also reads the project's manifests, README, CI files and folder list.
  - The learning reads Claude Code's local transcript of the session it harvests (`~/.claude/projects/<project>/`), as a digest: the words of both sides and one line for each tool call, without the tool results.
  - The check's estimated saving reads the token counts of the project's local transcripts. A script counts them, and only the result reaches the model.
  - The check's "Topic file reads" counts, in the same transcripts, which topic files each session read. Only the counts go into the report.
  - The optimizer's plan takes the text of the project's newest requests from the same transcripts (at most 30, each cut to 400 characters) as its sample of tasks, and gives them to your session's model. Its report holds only counts and shares, never a request's text.
  - The learning's detectors and the check's "Rule evidence" read the shell commands of the project's sessions in the same transcripts, with their output (each cut to 4,000 characters), and match the detectors' patterns against them with a script. Only counts go into the report; a detector keeps the ids of the sessions its rule held in.
- **What reaches the model:** what a skill reads goes into your session's context, as any file Claude reads for you does, and so to the model, through Claude Code.
- **What they write**, in the project only:
  - the init and the learning: `CLAUDE.md`, `AGENTS.md` and `AI/`, and the init also a line in `.gitignore`;
  - the optimizer: `CLAUDE.md`, `AGENTS.md` and `AI/`, only in a `write` step you asked for;
  - the check: only its report;
  - all of them: their backups, reports, state and the learning log, under `AI/.kb/`.
  - They commit nothing and push nothing.
- **The pane's knowledge base page:**
  - It reads the same instruction files with the mod's own code. It never reads the whole project, and never calls a model.
  - It writes only the two settings' lines of `AI/README.md`, on a press, after a backup.

## The Token Diet

The Token Diet ([TOKEN_DIET.md](docs/TOKEN_DIET.md), on by default; the Token Diet option switches it off) measures what every request carries that the project never uses.

- **What it reads, with the mod's own code, never a model:**
  - Claude Code's local transcripts of the project you are in (`~/.claude/projects/<project>/`, or under `CLAUDE_CONFIG_DIR`): the names of the tools, skills and agent types each session used, and its requests a day. Only the new part of each transcript since the last read.
  - The session's tool list and its context breakdown, both local.
  - For the loop sign, each tool call's result as it ends, in memory, to tell one failure from another; nothing of it is kept.
- **What it keeps,** in the mod's own store: for the newest 30 sessions, those names and counts; for 60 days, each session's day and each tool's last day of use; the last measurement; the tools you left out or kept, and the proposals you have seen. Never the text of your work.
- **What it changes:** only on your press, and only for the project you are in: a tool or an MCP server you leave out is taken out of the session's tool list while the mod runs. No file is written; switching the option off, or turning the mod off, gives every tool back.

## What stays on your machine

**In the mod's own store** (under `~/.claude/plugins/`):
- the pane's language;
- whether finished agents and the log show;
- the subagent choices of each session, deleted after 30 days;
- the last known plan limits;
- when the last update check ran, and a version that failed to install;
- with Knowledge base: check on its own, which state of a project's knowledge base it has checked (its files' hash, by project folder);
- with the Token Diet, by project folder: what [The Token Diet](#the-token-diet) says it keeps.

**In Claude Code's settings:**
- the options, kept as `/config` keeps them;
- a model, effort or advisor you pick in the pane: the pane runs `/model`, `/effort` or `/advisor` for you, and Claude Code saves the choice as those commands do.

**In the project:** the knowledge base files, only as [The knowledge base skills](#the-knowledge-base-skills) says.

**Elsewhere:** nothing. The mod writes no other files. It makes no model calls of its own: a skill or `/compact` runs as a turn of your session. Its only other local processes play its sounds: in an interactive session with the Sound option on (on by default; switch it off on the options page), and when you press ► on the sounds page to hear one: PowerShell on Windows, `paplay` or `aplay` on Linux. They play the plugin's own sound files and send nothing anywhere. On Windows, PowerShell also shows the mod's notifications where Claude Code has no channel (see [Notifications](#notifications)).
