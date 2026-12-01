// The $.state contract of the forge-agent-tree mod: every value it keeps for a
// session, under the plugin's name. Bump an atom's shape tag in the code when
// the shape of its value changes, so a hot reload declines what older code
// stored instead of misreading it.

/** Where an agent stands, as the pane draws it. */
export type AgentState = 'starting' | 'running' | 'waiting' | 'idle' | 'done' | 'failed' | 'stopped'

/** Why an agent's run ended, as `turn.complete` reported it. */
export type EndReason = 'answer' | 'aborted' | 'refusal' | 'error'

export type TreeAgent = {
  id: string
  parentId?: string
  /** The Agent tool's short description of the task. */
  description: string
  /** The agent type (`Explore`, `general-purpose`, a plugin's agent, `fork`). */
  type: string
  /** A teammate's or named agent's address. */
  name?: string
  model?: string
  effort?: string
  state: AgentState
  /** When `state` last changed. */
  since: number
  startedAt: number
  endedAt?: number
  endReason?: EndReason
  background?: boolean
  fork?: boolean
  teammate?: boolean
  /** Started by a workflow script's `agent()`. */
  workflow?: boolean
  /** The workflow run it belongs to (`runId`): it is drawn under that run's row. */
  run?: string
  /** Made up from an event of an agent no spawn has named yet (its `turn.start` comes first); a spawn fills it in. */
  bare?: true
  /** Tool calls seen for this agent. */
  tools: number
  /** The last tool call, short: `Grep src/auth/**`. */
  activity?: string
  /** The engine's progress summary of the agent. */
  label?: string
  tokens?: number
  window?: number
  samples?: number[]
  costUsd?: number
  /** Seen in `$.agent.list()` at least once. */
  listed?: boolean
  /** How many times this agent asked the advisor. */
  advisorCalls?: number
  /** The loop sign (plan 33 §4): the same failure came back `repeat` times in its last calls; `stuck` by the stricter rule. */
  loop?: TreeLoop
  /** The call (`tool_use_id`) put to the person, which the agent waits on (a permission dialog; plan 19 §7). */
  asking?: string
}

/** How a workflow run ended, as its notification says. */
export type RunEnd = 'completed' | 'failed' | 'killed'

/** The members' ends the tree no longer holds (it keeps at most 60 agents), so the run's counts stay whole. */
export type RunGone = { done: number; failed: number; stopped: number }

/** A workflow run: one row in the tree, its agents under it. */
export type TreeRun = {
  /** The run's id (`wf_…`), as `agent.spawn`'s `workflow.runId` and the Workflow tool's result give it. */
  id: string
  /** The script's `meta.name`. */
  name?: string
  /** The script's `meta.description` (the tool result's `summary`). */
  about?: string
  /** The background task's id: the end notification names it. */
  taskId?: string
  /** The Workflow tool call that started it. */
  toolUseId?: string
  /** The agent that called the Workflow tool; absent for the main conversation. */
  parentId?: string
  startedAt: number
  endedAt?: number
  /** How it ended, from its notification. */
  end?: RunEnd
  /** No notification came, and nothing of it worked for a while: taken as ended. */
  settled?: boolean
  gone?: RunGone
}

export type TreeLimit = {
  /** `five_hour` (the session's window), `seven_day` (the week's), or a gateway's own. */
  kind: string
  percent: number
  /** When the window resets, ISO 8601. */
  resetsAt?: string
}

/** The loop sign's reading (plan 33 §4): how many times one failure came back in the last calls, and whether it looks stuck. */
export type TreeLoop = { repeat: number; stuck?: true }

export type TreeMain = {
  /** The loop sign of the main conversation's last calls since the person's last prompt (plan 33 §4). */
  loop?: TreeLoop
  model?: string
  effort?: string
  /** First line of the prompt the current or last turn runs on. */
  prompt?: string
  activity?: string
  tools: number
  isBusy: boolean
  turnStartedAt?: number
  turnEndedAt?: number
  /**
   * Whether the person started the current or last main turn: their own prompt
   * (typed, from Remote Control, or -p's) woke it, or they typed into it while it
   * ran. False for one a background task's notification, a scheduled prompt or
   * another session woke (plan 19 §6); unknown where the mod did not see it start.
   */
  turnByPerson?: boolean
  /** The last main turn's end tells nothing (no sound, no notification): the person pressed Esc, or did not start it (plan 19 §5, §6). */
  turnQuiet?: boolean
  contextPercent?: number
  contextTokens?: number
  contextWindow?: number
  /** The context's tokens when the last main turn ended. */
  lastTurnTokens?: number
  /** How the context grew (or shrank) over the last main turn, in tokens. */
  turnDelta?: number
  /** The context figures are a local estimate: no response has measured this window yet. */
  contextEstimated?: boolean
  costUsd?: number
  hasUnknownPrice?: boolean
  limits?: TreeLimit[]
  /** The limits are the last ones known from an earlier session, until a response here reports them. */
  limitsEstimated?: boolean
  /** The highest context threshold (75 or 90) already logged. */
  warnedAt?: number
  /**
   * When the person asked for a compaction in the pane (plan 26): it waits (`‖ queued`) while a turn runs, then
   * runs; cleared once it is seen, or the command answers with no turn holding it.
   */
  compactAsked?: number
  /** The compaction asked for was the mod's own, at this share (plan 34, `compactAuto`): kept until it is seen, so its log entry says so. */
  compactAskedAuto?: number
  /**
   * The floor (plan 34): the context's tokens at the first measurement after the last compaction, or the session's
   * first; absent until then. What a request carries right after a compaction, mostly the fixed load.
   */
  compactFloor?: number
  /** A compaction was seen: the next measurement is the floor as it is (none seen: at most `FLOOR_GUESS`). */
  compactFloorDue?: boolean
  /** When the main conversation was last seen compacted (any compaction: the person's, Claude Code's, the mod's). */
  lastCompactAt?: number
  /** When the compaction's hint fired this cycle (plan 34 §2.2): its sound and toast once; cleared by a compaction. */
  compactHint?: number
}

/** The compaction's settings (plan 34): the threshold (0 is off), compacting on its own, the hint's sound and toast. */
export type CompactValues = { at: number; auto: boolean; sound: boolean; toast: boolean }

/** The compaction's two profiles (plan 34 §12): the one in force, and each one's values. */
export type CompactProfiles = { active: 'global' | 'local'; global: CompactValues; local: CompactValues }

export type AdvisorCall = {
  /** When the call started. */
  at: number
  /** When the pane learnt of it: its response brings it, seconds after it started. The HUD's flash runs from it. */
  seen?: number
  ms?: number
  /** The calling agent's id; absent when the main conversation called. */
  by?: string
}

export type TreeAdvisor = {
  model?: string
  /** Switched off: `/advisor off`, or CLAUDE_CODE_DISABLE_ADVISOR_TOOL. */
  off?: boolean
  total: number
  /** The latest calls, newest last. */
  calls: AdvisorCall[]
  /** Calls the main conversation made, and the agents. */
  fromMain?: number
  fromAgents?: number
  /** Calls whose length is known, their summed and longest length. */
  timed?: number
  totalMs?: number
  maxMs?: number
}

export type LogKind = 'spawn' | 'done' | 'failed' | 'stopped' | 'waiting' | 'advisor' | 'context' | 'compact' | 'model' | 'message' | 'run'

export type LogEntry = {
  /** When it happened: the log is in this order, newest first. */
  at: number
  /** When the pane learnt of it, where that came later (an advisor call, a run's end): the HUD types the row in from it. */
  seen?: number
  kind: LogKind
  /** The agent the entry is about; absent for the main session. */
  agentId?: string
  /** Who: an agent's description, `main` or `advisor`. */
  label: string
  text: string
  /** Right-aligned result: a duration, a count. */
  right?: string
  /** A context entry's share of the window, for its weather sign. */
  percent?: number
  /**
   * What `text` says, as a phrase and its value, so the pane writes it in its
   * own language; absent on an entry an older version wrote (`text` then).
   */
  say?: LogSay
  /** The length `right` gives, in milliseconds, written in the pane's language. */
  ms?: number
}

export type LogPhrase =
  | 'resumed'
  | 'spawned'
  | 'found'
  | 'calledBy'
  | 'context'
  | 'compacted'
  | 'compactedAuto'
  | 'waiting'
  | 'done'
  | 'interrupted'
  | 'refused'
  | 'error'
  | 'stopped'
  | 'failed'
  | 'messaged'
  | 'started'
  | 'runDone'

export type LogSay = { phrase: LogPhrase; value?: string | number }

export type TreeState = {
  startedAt: number
  /** The session the tree was built for; another one in place (a /resume, a /clear) starts its own. */
  sessionId?: string
  main: TreeMain
  agents: TreeAgent[]
  /** The workflow runs, oldest first. */
  runs?: TreeRun[]
  advisor: TreeAdvisor
  /** Newest first. */
  log: LogEntry[]
  /** What the choice panels offer and what they asked for; absent before the first reading. */
  choices?: TreeChoices
}

export type TreeChoices = {
  /** What `/model` offers: the `/config` model row's options, as aliases (`opus`, `sonnet[1m]`, `default`). */
  offer?: string[]
  /** The model row's value: the model in use, as an alias. */
  modelSetting?: string
  /** A trusted source (policy, managed settings) owns the model: the pane offers no choice. */
  modelLocked?: boolean
  /** A `/model` the pane ran that has not taken effect yet. */
  pendingModel?: string
  /** An `/effort` the pane ran that has not taken effect yet. */
  pendingEffort?: string
  /** An `/advisor` the pane ran that has not taken effect yet: a model alias or `off`. */
  pendingAdvisor?: string
  /** When the pending command was asked for. */
  pendingSince?: number
  /** CLAUDE_CODE_DISABLE_ADVISOR_TOOL turns the advisor off: the pane offers no choice. */
  advisorLocked?: boolean
  /** The model new subagents get, an alias (`haiku`); absent: as Claude or the agent's definition says. This session only. */
  agentModel?: string
  /** The effort new subagents' requests carry; absent: their own. This session only. */
  agentEffort?: string
  /**
   * The compaction's two profiles in this session (plan 34 §12, the user's design of 2026-11-29): the global one
   * (`/config`'s values as the session started) and the session's own, alike at its start; the active one rules. Kept
   * with the session, so a resume goes on with what it had; a change made in another session reaches only new ones.
   */
  compact?: CompactProfiles
  /** CLAUDE_CODE_SUBAGENT_MODEL forces every subagent's model, over the pane's choice too. */
  agentModelForced?: string
  /** The effort each subagent was given when it started, by agent id: it keeps it whatever is chosen later. */
  pins?: Record<string, string>
  /** Agents already at work when the effort was last chosen: they keep their own. */
  exempt?: string[]
  /** A running subagent switched to another model from the pane, by agent id: its requests from then on (an alias). */
  runModels?: Record<string, string>
}

/**
 * What the pane shows: the tree, the help, the options page, or the sounds page (plan 09) or the notifications page
 * (plan 12) under it; the optimizations page and the knowledge base page under it (plan 22), and the Token Diet page
 * (plan 33).
 */
export type TreeView = 'tree' | 'help' | 'options' | 'sounds' | 'notices' | 'optimize' | 'knowledge' | 'diet' | 'compact'

/** One group of what every request carries (plan 33 §3): built-in tools, MCP servers, their instructions, skills, agent types. */
export type DietGroup = 'builtin' | 'mcp' | 'instructions' | 'skill' | 'agent'

/**
 * The Token Diet's measurement (plan 33 §3): what every request of this project carries that its sessions never used,
 * in tokens a request, by group, and the tools and servers one by one. Read from the context's breakdown, the session's
 * tool list and the project's local transcripts; kept in the store, so the optimizations page shows the last one.
 */
export type DietMeasure = {
  /** When it was measured, milliseconds since the epoch. */
  at: number
  /** The interactive sessions it rests on, and the days they span. */
  sessions: number
  days: number
  /** Unused, by group: how many, and their tokens a request. */
  groups: Partial<Record<DietGroup, { n: number; tokens: number }>>
  /** All of it, in tokens a request. */
  tokens: number
  /**
   * The tools (by name) and the MCP servers (by server name) never used, the heaviest first. `proposed`: the evidence is
   * enough to offer leaving it out (plan 33 §5); `kept`: the person said keep it, so it is never offered.
   */
  items: Array<{ name: string; group: 'builtin' | 'mcp'; tokens: number; tools?: number; proposed?: true; kept?: true }>
  /** A week's cost of it at the cache's read price, a lower bound (the main thread only); none without recorded requests. */
  weekly?: number
  /** Some tokens are estimates (no itemized breakdown, no recorded request shape): the page marks them `~`. */
  estimated: boolean
}

/** A tool or an MCP server the person left out (plan 33 §5): its name (a server's key), its tokens a request then, its tools. */
export type DietOut = { name: string; group: 'builtin' | 'mcp'; tokens: number; tools?: number }

/**
 * The Token Diet page's state (plan 33): the last measurement, and whether one runs now; what the person left out and
 * kept (plan 33 §5), and the proposals they have seen on the page (the rest put `▲ n new` on the optimizations page).
 */
export type TreeDiet = { measure?: DietMeasure; measuring?: boolean; out?: DietOut[]; kept?: string[]; seen?: string[] }

/** The knowledge-base skills a button on the knowledge base page starts (plan 22 §2.4; the optimizer, plan 32). */
export type KbSkill = 'check' | 'learn' | 'init' | 'optimize'

/** What the frame of a project's knowledge base lacks, as the init's survey finds it (plan 22 §2.3): the page names each in its language. */
export type KbMissing = 'core' | 'import' | 'map' | 'policy' | 'policyNamed' | 'learningRule' | 'limits' | 'unmapped' | 'ignored'

/**
 * The knowledge base page's facts (plan 22 §3): what the mod read of the project's knowledge base, through `$.fs`,
 * without walking the project (`hooks/kb/page.ts`). Times in milliseconds since the epoch.
 */
export type KbFacts = {
  /** none: nothing is loaded into every session; claude-only, core-without-map: a core without its frame; kb: a core with its map. */
  case: 'none' | 'claude-only' | 'core-without-map' | 'kb'
  /** The numbers are counted from the files now (`kbCheck` not `off`), or taken from the last check's summary. */
  live: boolean
  /** What Claude Code loads into every session: the files, and their bytes and tokens (from the last check's summary where not live; none without one). */
  core: { files: string[]; bytes?: number; tokens?: number }
  /** The topic files the core names: how many, their bytes, their folder (`AI`), how many are over their size limit, those a plan kept whole aside (plan 36 §3.5; none where not counted). */
  topics: { count?: number; bytes?: number; folder?: string; over?: number }
  /** The last check (`AI/.kb/check-latest.json`): its verdict, when it ran, how, and the estimated saving. */
  check?: {
    at: number
    verdict: 'leave' | 'tidy' | 'split'
    byHand: boolean
    further: boolean
    /** "Leave it" though the core is over its size limit, and the core's size limit the check proposes, in KB (plan 28). */
    over?: true
    raiseTo?: number
    mode: 'quick' | 'thorough'
    /** The estimated saving: its share of the recorded work, or the tokens a request where none is recorded. */
    saving?: { share?: number; net?: number; tokens?: number }
    /** The rule evidence (plan 33 §7): the rules with a detector, and those the sessions lately contradicted; absent without detectors. */
    rules?: { watched: number; contradicted: number }
    /**
     * The contradictions it found (plan 36 §4.3): the tidy only lists them, the person decides; with them, its other
     * findings (repeats, stale text, dead references, drift), and whether the policy's learning line is a side of one;
     * absent with none.
     */
    contradictions?: number
    others?: number
    learning?: true
    report: string
  }
  /**
   * What changed since the recorded state (`AI/.kb/state.json`): the files edited, the knowledge base's files new since
   * (absent in facts kept from before plan 24), the sections new at the core's end; absent without one.
   */
  changed?: { files: string[]; added?: string[]; appended: string[] }
  /** The learning: the project's mode (absent: the policy does not say it plainly), whether there is a policy, the last entry of its log and the last harvest. */
  learn: { mode?: 'writes' | 'proposes'; policy: boolean; last?: { at: number; entries: number }; harvested?: number }
  /**
   * The project's size limits in bytes (plan 28): its policy's line (`set`), else the defaults; absent in facts kept
   * from before it (`limitsOfFacts`).
   */
  limits?: { core: number; topic: number; set: boolean }
  /** What the frame lacks; none for a complete one. */
  missing: KbMissing[]
  /** The knowledge base's state as one hash (its files' hashes): one state, one automatic check. */
  hash: string
  /**
   * The optimizer's last step (`AI/.kb/optimize-latest.json`, plan 32): a plan and its verdict, a split written, a list
   * of edits, edits written, or the full pass waiting for its word; with the core's bytes before and after, the plan's
   * net share, the edits proposed and applied, and the full pass's size and estimate in dollars.
   */
  optimize?: {
    at: number
    step: 'plan' | 'write' | 'tidy' | 'tidy-write' | 'full-wait'
    verdict?: 'split' | 'keep'
    coreBefore?: number
    coreAfter?: number
    ratio?: number
    edits?: number
    applied?: number
    full?: boolean
    wait?: { bytes: number; low: number; high: number }
    /** A plan or its write (plan 36 §3): the topic files it splits, and the new files in all. */
    topics?: number
    files?: number
    /** A tidy or its write (plan 36 §4): the findings kept as they are; the contradictions it listed for the person, and whether the policy's learning line is a side of one. */
    kept?: number
    contradictions?: number
    learning?: true
  }
  /** What the skills write, each as a short hash: a change says a run finished. */
  marks: { check?: string; learn?: string; state?: string; optimize?: string }
}

/** A skill's run the page started (plan 22 §2.4). */
/** `retry`: a `write` pressed on a `► write` that came back after a write that wrote nothing (plan 37). */
export type KbRun = { at: number; started?: number; args: string; auto?: true; mark?: string; retry?: true }

/**
 * The knowledge base page's state (plan 22): its facts as last read and when, the skills a button started and how
 * far they got, the skills whose approval (`► write`) the page offers, and what the mod ran on its own.
 */
export type TreeKb = {
  facts?: KbFacts
  readAt?: number
  /**
   * A skill started from the page, until its result shows: when it was asked for, when it started, its arguments,
   * whether the mod started it on its own, and the mark of what it writes when it was asked for (`KbFacts.marks`).
   */
  runs?: Partial<Record<KbSkill, KbRun>>
  /** The skills that stop for approval and ran in this session (the init, the proposing learning): their `► write`. */
  approve?: KbSkill[]
  /** The skills whose `► write` came back after a write that wrote nothing: it comes back once, not again (plan 37). */
  returned?: KbSkill[]
  /** The last check the mod started on its own: for which state, when, and the session's cost before and after it. */
  auto?: { hash: string; at: number; before?: number; cost?: number }
  /** A compaction of the main conversation seen since the learning last ran: when (plan 22 §5). */
  compacted?: number
  /** The compaction the mod already started a learning for (`kbAutoLearn`): once a compaction. */
  learnedFor?: number
}

/** The languages the pane speaks: English, Hungarian and 21 more the user asked for. */
export type Lang =
  | 'en'
  | 'hu'
  | 'cs'
  | 'da'
  | 'de'
  | 'es'
  | 'fr'
  | 'it'
  | 'nl'
  | 'no'
  | 'pl'
  | 'pt'
  | 'ro'
  | 'sk'
  | 'sl'
  | 'sr'
  | 'hr'
  | 'fi'
  | 'sv'
  | 'tr'
  | 'el'
  | 'ja'
  | 'ko'
  | 'zh'

/** The choice panels under the header; `compact` confirms a compaction (plan 26). */
export type PickerId = 'lang' | 'model' | 'effort' | 'advisor' | 'agentModel' | 'agentEffort' | 'runModel' | 'msgEffort' | 'compact'

export type TreeUi = {
  showFinished: boolean
  showLog: boolean
  view: TreeView
  /** The choice panel open under the header; none when absent. */
  picker?: PickerId
  /** The agent a `runModel` panel is for. */
  pickerFor?: string
  /** The agent the message panel at the pane's foot is open for. */
  compose?: string
  /** The effort chosen in the message panel, set on the agent when the message goes; `auto` gives it back its own. */
  composeEffort?: string
  /** The pane's language: the person's choice ($.store), else one read off the system; English when absent. */
  lang?: Lang
  /** The workflow runs pressed open, to show every agent, the finished ones too. */
  openRuns?: string[]
  /** The workflow runs pressed closed while `showFinished` would show them: a run row's press wins over `f`. */
  closedRuns?: string[]
  /**
   * The whole tree a page at a time (plan 13): the first of its rows shown,
   * set by pressing `+ n more` and by the paging row's `▲` and `▼`; none, the
   * rows that matter most. Not stored; a session swap starts without it.
   */
  treeAt?: number
  /** The page the help was opened from (plan 23): the help speaks of it, and `h: back` goes back to it. Not stored. */
  helpFrom?: HelpPage
  /**
   * A help or a page taller than the pane, from this row of it (plan 27): set by its `▲`, `▼`, `j` and `k`; none, from
   * its start. Every change of view starts it over. Not stored.
   */
  pageAt?: number
}

/** The pages with a help of their own (plan 23): every view but the help itself. */
export type HelpPage = Exclude<TreeView, 'help'>

/**
 * What the pane draws with, read off Claude Code's settings (its theme,
 * `prefersReducedMotion`), the options' locks and the mod's own manifest (its
 * version). Kept across a reload, so the first drawing after a change of
 * options is not in the defaults' colors.
 */
export type TreeLook = { theme: 'dark' | 'light' | 'ansi'; reduced: boolean; locked: string[]; /** The mod's own version, from its manifest: the help shows it. */ version?: string }

/**
 * What the pane did at this process's start, kept across a reload (a change of
 * options reloads the plugin and its start runs again): a reload neither
 * reopens a pane the person closed nor boots it and sounds its power-up again.
 */
export type TreeStart = { opened?: boolean; poweredUp?: boolean }

/**
 * What came of the mod's last notification (plan 14): sent through Claude
 * Code's channel (which), sent as a Windows notification where it has none,
 * or not shown (why). The notifications page shows it; empty before any.
 */
export type TreeNotice = { at?: number; kind?: 'sent' | 'windows' | 'not'; channel?: string; reason?: string }

declare module 'claude-code' {
  interface PluginState {
    'forge-agent-tree': {
      tree: Shaped<TreeState>
      ui: Shaped<TreeUi>
      frame: number
      /** Bumped whenever the pane opens or closes: the line above the prompt draws again. */
      pane: number
      look: Shaped<TreeLook>
      start: Shaped<TreeStart>
      notice: Shaped<TreeNotice>
      kb: Shaped<TreeKb>
      /** The Token Diet's last measurement, and whether one runs (plan 33). */
      diet: Shaped<TreeDiet>
    }
  }
}
