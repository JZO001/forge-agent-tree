// The mod's wiring. Events become state changes (model.ts) on an in-memory
// copy of the tree; a ticker polls `$.agent.list()`, writes the copy to
// `$.state` at most four times a second and turns the spinner; the pane
// draws the layout (layout.ts) with the surface's elements.
//
// The pane changes something only when the person picks it in a choice panel:
// /model, /effort and /advisor run through $.command.run, exactly as if typed;
// a new subagent is given the model chosen for new subagents (agent.spawn) and
// its requests the effort (turn.step); a running one's requests the model it
// was switched to (turn.step); an option picked on the options page through
// $.config.set, as if set in /config. Otherwise every hook passes its event on
// unchanged, and a fault in the mod passes it on unchanged too (.catch).
//
// Its sounds (sounds.ts, plan 09) play in an interactive session with the Sound
// option on, and when ► on the sounds page is pressed to hear one: macOS
// through $.audio.play, Windows through PowerShell, Linux through paplay or aplay.
// Its notifications (notices.ts, plan 12) go through the person's own channel
// ($.ui.notify) in an interactive session with the Notifications option on, and
// when ► on the notifications page is pressed to see one; where Claude Code has
// no channel in the terminal, on Windows as a Windows notification through
// PowerShell (plan 14).
//
// The one thing it does on its own is its update (update.ts, plan 07): with
// the Auto-update option on, once a day at an interactive start, a copy
// installed from a marketplace reads its version on GitHub and, when it is
// newer, runs `claude plugin update`.
import { atom, read, update } from 'claude-code'
import type { AgentInfo, EngineInterface, NotifyOptions, Register, TextProps, Timer } from 'claude-code'

import type { DietGroup, DietOut, KbFacts, KbSkill, Lang, TreeDiet, TreeKb, TreeLimit, TreeLook, TreeNotice, TreeStart, TreeState, TreeUi } from '../types'
import { EFFORT_LEVELS, LIMIT_THRESHOLDS, TITLE_TEXT, cellPieces, effortLevel, modelEffort, width } from './format'
import type { LimitThresholds } from './format'
import { ADVISOR_OFFER, BAND_GAP, DEFAULT_SETTINGS, KB_WAYS, OPTION_FIELDS, agentOffer, aliasOf, bandLine, fieldKey, hasLiveCell, isButton, layout, runOpen, themeKind } from './layout'
import { COMPACT_AT, COMPACT_CEILING, compactDue, compactSaving, compactValues, profilesOf, withCompactValue } from './compact'
import type { CompactField } from './compact'
import type { Press, Row, Seg, Settings, ThemeKind } from './layout'
import { SOUND_BEEPS, SOUND_OPTION, heardChanges, heardOf, nextSound, soundEventsOf, soundFile } from './sounds'
import { NOTICE_GAP_S, NOTICE_OPTION, nextNotices, noticeDelay, noticeText, noticesOf, testSaid, toastScript } from './notices'
import type { Notice, NoticeEvent, NoticeQueue } from './notices'
import { BOOT_MS, EFFECT_MS, effectsEnd } from './hud'
import type { Heard, SoundEvent, SoundQueue } from './sounds'
import {
  anyActive,
  answered,
  asked,
  carriedOver,
  askedCompact,
  compactAutoDropped,
  compactHinted,
  compactOver,
  compactPending,
  compactUnhinted,
  compacted,
  messagesShrank,
  windowEmptied,
  configured,
  effortText,
  emptyTree,
  estimatedContext,
  advisorSet,
  adoptStrays,
  listed,
  mainChanged,
  messagePin,
  messaged,
  pinBack,
  rememberedLimits,
  measured,
  orphaned,
  personInTurn,
  looped,
  prompted,
  runLaunched,
  runNoticed,
  settleRuns,
  taskNotices,
  spawned,
  stepped,
  toolCalled,
  turnMeasured,
  turnCompleted,
  turnStarted,
  pendingSettled,
  recordOf,
  spawnModel,
  staleRecords,
  stepEffort,
  stepModel,
  withChoices,
  kbAsked,
  kbDropped,
  kbRead,
  kbStarted,
  kbTurnDone,
  afterStop,
} from './model'
import type { ContextSeen, ListedAgent, PinBefore, RunFacts, SpawnFacts } from './model'
import { NAME, chooseLang, isLang, wordsFor } from './words'
import type { KbCheckWay, OptionField } from './words'
import { UPDATE_KEY, checkForUpdate, manifestVersion, switchedOff, viaShell } from './update'
import type { UpdateHost } from './update'
import { stamp } from './kb/check'
import type { Host } from './kb/files'
import { POLICY } from './kb/guard'
import { countedOtherwise, fsHost, isKbFile, kbPage, projectPath, troubles, withLearnMode } from './kb/page'
import { limitsOf, withLimits } from './kb/limits'
import { projectFolder } from './kb/savings'
import { leftOutNames, measure, serverOf, withGivenBack } from './diet/tools'
import { markOf, pushMark, readLoop } from './diet/loops'
import type { Mark } from './diet/loops'
import { scanProject, usesOf } from './diet/scan'
import type { DietHost, DietRecord } from './diet/scan'

const PANE = 'forge-tree'
/** The plugin's name: its options are `/config` rows keyed `<plugin>.<field>`. */
const PLUGIN = 'forge-agent-tree'
/** The options a policy locks: the options page shows them with no buttons. Read at each load (a change of options reloads the plugin) and when the page opens. */
let lockedOptions: OptionField[] = []
/** Each option's /config key, as the menu lists it (`<plugin>.<field>`). */
let optionKeys: Partial<Record<OptionField, string>> = {}
const TITLE = TITLE_TEXT
const TREE_SHAPE = 'tree-2'
const TICK_MS = 125
const FLUSH_MS = 250
const POLL_BUSY_MS = 1000
/** With motion off, the clock still moves elapsed times once a second. */
const SLOW_TICKS = 8
/** With nothing at work, a tick calls nothing but a look at the agent list every 3 s. */
const IDLE_TICKS = 24
/** After a /resume or a /clear, how long every tick looks for the session that takes over. */
const SWAP_WATCH_MS = 10_000
/** While idle, a bar's light moves every this many ticks (250 ms): half the working pace. */
const IDLE_SHIMMER_TICKS = 2
/** While idle, how often a pane with a countdown or an age (`in 2h12m`, `2m ago`) is drawn again. */
const CLOCK_REDRAW_MS = 60_000
/** How often the settings are read again for the advisor: /advisor saves there, from any session. */
const SETTINGS_EVERY_MS = 10_000
/**
 * The look (the theme, reduced motion) is read every this many ticks (1 s),
 * idle too, so a /theme reaches the HUD's colors within a second (plan 19 §1).
 * A `settings.read` hook was tried first: where another plugin hooks it ahead
 * (`cc-plugin-sec-default`) the engine skips ours, and says so in the conversation.
 */
const LOOK_TICKS = 8
/** How long a /model or /effort the pane ran may take to take effect: it waits until Claude is idle. */
const PENDING_MS = 10 * 60_000
/** A session's record in the store (its subagent choices) is kept this long, and at most this many. */
const RECORD_MS = 30 * 86_400_000
const RECORDS_KEPT = 100
const RECORD_PREFIX = 'session:'
/** What a command answers when it changed nothing: a model it does not take, a feature not available. */
const REFUSED = /can't|cannot|not available|not supported|unknown|invalid|usage:/i
/** How a command's answer starts when it did change it (Claude Code 2.1.328), looked at before REFUSED. */
const LANDED: Readonly<Record<'model' | 'effort' | 'advisor', RegExp>> = {
  model: /^(Set model to|Kept model as)/i,
  effort: /^Set effort level to/i,
  advisor: /^(Advisor set to|Advisor disabled)/i,
}

const treeRef = { plugin: 'forge-agent-tree', key: 'tree' } as const
const uiRef = { plugin: 'forge-agent-tree', key: 'ui' } as const
const frameRef = { plugin: 'forge-agent-tree', key: 'frame' } as const
const paneRef = { plugin: 'forge-agent-tree', key: 'pane' } as const
const lookRef = { plugin: 'forge-agent-tree', key: 'look' } as const
const startRef = { plugin: 'forge-agent-tree', key: 'start' } as const
const noticeRef = { plugin: 'forge-agent-tree', key: 'notice' } as const
const kbRef = { plugin: 'forge-agent-tree', key: 'kb' } as const
const dietRef = { plugin: 'forge-agent-tree', key: 'diet' } as const

const tree = atom(treeRef, emptyTree(0), { shape: TREE_SHAPE })
const uiState = atom(uiRef, { showFinished: false, showLog: true, view: 'tree' } as TreeUi, { shape: 'ui-3' })
const frameAtom = atom(frameRef, 0)
/** Bumped whenever the pane opens or closes, so the line above the prompt draws again. */
const paneAtom = atom(paneRef, 0)
/** The theme, reduced motion and the options' locks the pane draws with: kept across a reload (the review of 2026-11-20). */
const lookAtom = atom(lookRef, { theme: 'dark', reduced: false, locked: [] } as TreeLook, { shape: 'look-1' })
/** What this process's start did: kept across a reload, carried over a session swap. */
const startAtom = atom(startRef, {} as TreeStart, { shape: 'start-1' })
/** What came of the last notification (plan 14): the notifications page shows it. */
const noticeAtom = atom(noticeRef, {} as TreeNotice, { shape: 'notice-1' })
/** The knowledge base page's state (plan 22): its facts, the runs it started, its approvals and hints. */
const kbAtom = atom(kbRef, {} as TreeKb, { shape: 'kb-1' })
/** The Token Diet's state (plan 33): its last measurement, and whether one runs. */
const dietAtom = atom(dietRef, {} as TreeDiet, { shape: 'diet-1' })

/** The pane opened or closed: the line above the prompt looks again. */
async function paneMoved($: EngineInterface): Promise<void> {
  await update($, paneAtom, n => (n + 1) % 1000).catch(() => undefined)
}

// The module's own working copy: lost on a reload, rebuilt from $.state.
let mem: TreeState | undefined
let pending: Array<(s: TreeState) => TreeState> = []
/** While another session's tree is being built (adopt), what comes in waits, then goes onto that tree. */
let holding = false
let dirty = false
let lastFlush = 0
let lastPoll = 0
let pollSoon = false
let frame = 0
let ticks = 0
let ticking = false
let animate = true
let ticker: Timer | undefined
let commandName: string | undefined
let watchSwapUntil = 0
let lastSettings = 0
let lastClockRedraw = 0
let savedLimits = ''
/** The last drawing held a bar's moving light: idle ticks keep it moving. */
let shimmering = false
/** The pane's language, for what is said outside the pane too: the command, a toast. */
let lang: Lang = 'en'

function change(fn: (s: TreeState) => TreeState): void {
  if (mem && !holding) {
    mem = fn(mem)
    dirty = true
  } else {
    pending.push(fn)
  }
}

/**
 * Whether the last prompt.submit was the person's own (typed, Remote Control,
 * -p): main's next `turn.start`, which carries no origin, takes it (plan 19 §6).
 * Set and read synchronously in the hooks, so no note's order can swap them.
 */
let wokeByPerson = false

/** token-weather's row, by the plugin that drew it in the band (a skills folder's copy, a marketplace's). */
const WEATHER_PLUGIN = /^token-weather(@|$)/
/**
 * Whether token-weather's own row stood in the band when it last settled: the
 * band line then says only what of the agents works or waits (plan 19 §2).
 * Read by the next drawing; never $.state, which a drawing may not write.
 */
let weatherShown = false

/** Ticks after a paging press its focus is asked again, on the page drawn by then (250 ms; plan 19 §3). */
const FOCUS_AGAIN_TICKS = 2
/** A paging press's focus, to ask again once the new page is drawn. */
let focusSoon: { key: string; at: number } | undefined

/**
 * Ticks a subagent's call put to the person waits before its agent shows as
 * waiting (1 s; plan 19 §7): in auto mode the classifier takes the ask over
 * right after the verdict (`tool.judge`), and that is no wait for the person.
 */
const ASK_GRACE_TICKS = 8
/** Calls put to the person, not yet shown as a wait: `tool_use_id` → the agent and the tick of the ask. */
const asks = new Map<string, { agentId: string; tick: number }>()
/** Calls auto mode's classifier took over (`tool.judge`): a verdict's ask arriving after it shows no wait. */
const judged = new Set<string>()

/** The main conversation's context as last read (every second, with the look): its emptying is a compaction (plan 18 §8). */
let contextSeen: ContextSeen | undefined
/** Each agent's last request's message count (`turn.step`): a smaller one is its compaction (plan 18 §8). */
const stepMessages = new Map<string, number>()

/** A call put to the person: its agent shows as waiting once the grace has passed with no classifier. */
function askedOf(agentId: string, callId: string, tick: number): void {
  if (!judged.has(callId)) asks.set(callId, { agentId, tick })
}

/** The call runs, was refused or went: whatever waited on it is over. */
function answeredOf($: EngineInterface, callId: string): void {
  asks.delete(callId)
  judged.delete(callId)
  note($, (s, now) => answered(s, callId, now))
}

/** Whether an agent of the tree waits on this call (or a session swap holds the changes back). */
function waitsOn(callId: string): boolean {
  return holding || mem?.agents.some(a => a.asking === callId) === true
}

/** Asks whose grace has passed: their agents wait for the person from now. */
function showAsks($: EngineInterface): void {
  for (const [callId, ask] of asks) {
    if (ticks - ask.tick < ASK_GRACE_TICKS) continue
    asks.delete(callId)
    note($, (s, now) => asked(s, ask.agentId, callId, now))
  }
}

/** What waited (before the boot, while a session swap built its tree) onto the tree in place. */
function catchUp(): void {
  if (!mem || pending.length === 0) return
  for (const fn of pending) mem = fn(mem)
  pending = []
  dirty = true
}

/** Records an event beside its own work: nothing here is awaited before the event goes on. */
function note($: EngineInterface, fn: (s: TreeState, now: number) => TreeState, poll = false): void {
  void $.clock.now().then(
    now => {
      change(s => fn(s, now))
      if (poll) pollSoon = true
    },
    () => undefined,
  )
}

function fromInfo(a: AgentInfo): ListedAgent {
  return {
    id: a.id,
    parentId: a.parentId,
    description: a.description,
    type: a.type,
    name: a.name ?? a.teammateId,
    status: a.status,
    label: a.label,
    startTime: a.startTime,
    // A model switched mid-run shows in the last request; the agent's own field keeps the first.
    model: a.lastRequest?.model ?? a.model,
    // What the last request carried; the agent's own field is what its definition or call set.
    effort: a.lastRequest?.effort ?? a.effort,
    tokenCount: a.tokenCount,
    contextWindowSize: a.contextWindowSize,
    tokenSamples: a.tokenSamples,
    costUsd: a.cost?.usd,
    teammate: a.kind === 'in_process_teammate',
    models: a.usage?.map(u => u.model),
  }
}

async function flush($: EngineInterface, now: number, force = false): Promise<void> {
  if (!mem || !dirty) return
  if (!force && now - lastFlush < FLUSH_MS) return
  dirty = false
  lastFlush = now
  await $.state.set(treeRef, { shape: TREE_SHAPE, value: mem }).catch(() => {
    dirty = true
  })
}

async function poll($: EngineInterface, now: number): Promise<void> {
  const list = await $.agent.list().catch(() => undefined)
  if (!list || !mem) return
  const before = JSON.stringify([mem.agents, mem.runs])
  // A run with no notification and nothing at work for a while is taken as ended;
  // an agent no spawn named, seen while one run works, is that run's.
  const next = adoptStrays(settleRuns(listed(mem, list.map(fromInfo), now), now), now)
  // The advisor's model, learnt from an agent's usage, may be all that changed.
  if (JSON.stringify([next.agents, next.runs]) !== before || next.log !== mem.log || next.advisor !== mem.advisor) {
    mem = next
    dirty = true
  }
}

async function tick($: EngineInterface): Promise<void> {
  if (ticking || !mem) return
  ticks += 1
  const busy = anyActive(mem)
  const watching = watchSwapUntil > 0
  // A running effect of the HUD (a boot, an unfolding panel, an event's flash) draws live cells, so it keeps this going too.
  const idleShimmer = animate && shimmering
  // A sound waiting its turn plays as soon as its turn comes, not at the idle pace.
  const sounding = Object.keys(soundQueue).length > 0
  const lookDue = ticks % LOOK_TICKS === 0
  if (!busy && !pollSoon && !dirty && !watching && !idleShimmer && !sounding && !pageFits && !lookDue && !focusSoon && asks.size === 0 && ticks % IDLE_TICKS !== 0) return
  ticking = true
  try {
    const now = await $.clock.now()
    if (watching && now > watchSwapUntil) watchSwapUntil = 0
    // A subagent's call put to the person, its grace passed: it waits for them.
    if (asks.size > 0) showAsks($)
    // A paging press's ring, asked again now that the new page is drawn (plan 19 §3).
    if (focusSoon && ticks >= focusSoon.at) {
      const key = focusSoon.key
      focusSoon = undefined
      void $.ui.focus({ requestId: PANE, key }).catch(() => undefined)
    }
    // The theme and reduced motion: a change draws the pane again (it reads them from $.state).
    if (lookDue) await readLook($)
    if (pageFits) {
      pageFits = false
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, treeAt: undefined })).catch(() => undefined)
    }
    const due = pollSoon || (busy ? now - lastPoll >= POLL_BUSY_MS : ticks % IDLE_TICKS === 0)
    // Another session in place gets a tree of its own before anything else is drawn.
    if (watching || due) await adopt($, now)
    if (due) {
      pollSoon = false
      lastPoll = now
      await poll($, now)
    }
    // A compaction of the main conversation, from its context's reading (plan 18 §8).
    if (lookDue) await watchCompaction($, now)
    // The knowledge base page (plan 22 §3, §5): a run's result waited on, every 10 s; the automation's timer.
    const timer = kbAutoOn(current) ? kbMinutesOf(current) * 60_000 : 0
    if (kbWaiting && now - lastKbRead >= KB_POLL_MS) void readKb($).catch(() => undefined)
    else if (timer > 0 && now - lastKbRead >= timer) void readKb($, true).catch(() => undefined)
    // The Token Diet's measurement of the day, a little after the start (plan 33 §2).
    if (dietDueAt !== undefined && now >= dietDueAt) {
      dietDueAt = undefined
      void measureDiet($).catch(() => undefined)
    }
    const c = mem?.choices
    if (due && (c?.pendingModel !== undefined || c?.pendingEffort !== undefined || c?.pendingAdvisor !== undefined)) await settle($)
    if (due && now - lastSettings >= SETTINGS_EVERY_MS) {
      lastSettings = now
      await readOffer($)
      const advisor = await advisorSetting($)
      if (mem) {
        const next = advisorSet(mem, advisor)
        if (next !== mem) {
          mem = next
          dirty = true
        }
      }
    }
    // Working, the spinner turns; idle, a countdown or an age still moves, once a minute.
    const clockText = mem !== undefined && (mem.advisor.calls.length > 0 || (mem.main.limits ?? []).some(l => l.resetsAt))
    // The HUD's log rail shows the time: with motion off, its minute turns as the clock's does.
    const minuteTurned = current.hud !== false && Math.floor(now / 60_000) !== Math.floor(lastClockRedraw / 60_000)
    // While an event's effect runs (the HUD's motion), every frame, so it does not wait for the idle pace.
    const effects = mem !== undefined && current.hud !== false ? Math.max(effectsEnd(mem), (bootAt ?? 0) + BOOT_MS.reveal, (panelAt ?? 0) + EFFECT_MS.unfold) : 0
    const redraw =
      mem !== undefined && anyActive(mem)
        ? animate || ticks % SLOW_TICKS === 0
        : (animate && now < effects) ||
          (idleShimmer && ticks % IDLE_SHIMMER_TICKS === 0) ||
          (due && ((clockText && now - lastClockRedraw >= CLOCK_REDRAW_MS) || minuteTurned))
    if (redraw) {
      lastClockRedraw = now
      frame = (frame + 1) % 1000
      await $.state.set(frameRef, frame).catch(() => undefined)
    }
    await rememberLimits($)
    await flush($, now)
    listen($, now)
  } finally {
    ticking = false
  }
}

/**
 * `session.start` runs once a process; a /resume or a /clear swaps the session
 * under it, and `$.state` is the new session's, empty. When the session id
 * moves, the tree starts over for the session now in place: its model and
 * advisor read again, what the agent list no longer shows stopped.
 */
async function adopt($: EngineInterface, now: number): Promise<void> {
  const id = await $.session.id().catch(() => undefined)
  if (!mem || id === undefined || id === mem.sessionId) return
  const before = mem
  // What comes in while the new tree is built is the new session's: it waits, then goes onto that tree.
  holding = true
  try {
    const stored = await read($, tree).catch(() => undefined)
    const model = await $.session.model().catch(() => undefined)
    const advisor = await advisorSetting($)
    const effort = await configuredEffort($, model ?? before.main.model)
    const list = await $.agent.list().catch(() => [] as AgentInfo[])
    const base = stored && stored.startedAt > 0 && stored.sessionId === id ? stored : emptyTree(now)
    let s = advisorSet(configured(orphaned(base, new Set(list.map(a => a.id)), now), { model, effort }), advisor)
    s = {
      ...s,
      sessionId: id,
      main: {
        ...s.main,
        model: s.main.model ?? before.main.model,
        effort: s.main.effort ?? before.main.effort,
        // The plan's limits are the account's, not the session's: they carry over.
        limits: s.main.limits ?? before.main.limits,
        limitsEstimated: s.main.limits ? s.main.limitsEstimated : before.main.limitsEstimated,
      },
    }
    // What the old tree still has at work goes on here: the process runs it on (plan 19 §8).
    mem = listed(carriedOver(before, s, new Set(list.map(a => a.id))), list.map(fromInfo), now)
  } finally {
    holding = false
    catchUp()
  }
  // What the new session already holds sounds nothing and is not notified; what the old one raised and did not play or send, neither.
  heard = undefined
  soundQueue = {}
  noticeQueue = {}
  watchSwapUntil = 0
  // The new session's context reads empty until its first response: no compaction.
  contextSeen = undefined
  stepMessages.clear()
  dirty = true
  // The new session's $.state is empty: what this process's start did goes along.
  await keepStart($)
  await readContext($, now).catch(() => undefined)
  await readOffer($)
  await readLocks($)
  // The options page's locks and keys, and the look, into the new session's state.
  await readOptionLocks($).catch(() => undefined)
  await readLook($)
  await restoreRecord($)
  await flush($, now, true)
  await restorePrefs($)
}

/**
 * The context's fill right away, before any response: the status line's
 * figure where a response of this window gave one, else a local estimate of
 * what the window holds (`breakdown: 'summary'` sends no API request). The cost
 * and the rate limits come along either way.
 */
async function readContext($: EngineInterface, now: number): Promise<void> {
  const usage = await $.session.usage().catch(() => undefined)
  if (!usage || !mem) return
  const context = usage.context
  const known = context.percent
  const facts = {
    tokens: context.tokens,
    window: context.window,
    costUsd: usage.cost?.usd,
    hasUnknownPrice: usage.cost?.hasUnknownPrice === true,
    limits: usage.rateLimits.map(r => ({ kind: r.kind, percent: r.percentUsed, resetsAt: r.resetsAt })),
  }
  if (known !== undefined) {
    const used = context.tokens
    change(s => {
      const next = measured(s, { ...facts, percent: known }, now)
      return used === undefined ? next : { ...next, main: { ...next.main, lastTurnTokens: used } }
    })
    return
  }
  change(s => measured(s, facts, now))
  const detailed = await $.session.usage({ breakdown: 'summary' }).catch(() => undefined)
  const breakdown = detailed?.context.breakdown
  const window = context.window || breakdown?.rawMaxTokens || 0
  if (!breakdown || window <= 0) return
  const used = breakdown.totalTokens
  change(s => estimatedContext(s, { percent: (used / window) * 100, tokens: used, window }))
}

/**
 * The main loop's effort as configured for `model`: CLAUDE_CODE_EFFORT_LEVEL,
 * then the model's own level in the `modelSettings` setting (where /effort
 * saves it, per model), then the `effortLevel` setting. A `--effort` flag is in
 * none; each model request then says what it really asks (`turn.step`), and
 * that wins.
 */
async function configuredEffort($: EngineInterface, model: string | undefined): Promise<string | undefined> {
  const fromEnv = effortLevel(await $.env.get('CLAUDE_CODE_EFFORT_LEVEL').catch(() => undefined))
  if (fromEnv) return fromEnv
  const perModel = modelEffort(await $.settings.read({ key: 'modelSettings' }).catch(() => undefined), model)
  if (perModel) return perModel
  return effortLevel(await $.settings.read({ key: 'effortLevel' }).catch(() => undefined))
}

/**
 * A compaction of the main conversation, seen from its context's reading
 * (plan 18 §8): the engine empties the live window's fill until the next
 * response. Logged once, and the window's estimate shows at once, as after a
 * start. Read every second; a reading of another session only starts over.
 */
async function watchCompaction($: EngineInterface, now: number): Promise<void> {
  if (!mem) return
  const sessionId = await $.session.id().catch(() => undefined)
  const usage = await $.session.usage().catch(() => undefined)
  if (sessionId === undefined || !usage) return
  const seen = { sessionId, percent: usage.context.percent, tokens: usage.context.tokens }
  const before = contextSeen
  contextSeen = seen
  if (sessionId !== mem.sessionId || !windowEmptied(before, seen)) return
  change(s => compacted(s, undefined, now))
  // The main window starts over: its old share is stale until the next reply.
  await readContext($, now).catch(() => undefined)
  // The knowledge base's learning, after it (plan 22 §5).
  await kbCompacted($, now).catch(() => undefined)
}

/** The context when a main turn ended, set against the turn before (token-weather's reading). */
async function recordTurn($: EngineInterface): Promise<void> {
  const usage = await $.session.usage().catch(() => undefined)
  const context = usage?.context
  if (!context || context.tokens === undefined || context.percent === undefined) return
  const reading = { tokens: context.tokens, window: context.window, percent: context.percent }
  note($, (s, now) => turnMeasured(s, reading, now))
}

/** The pane's choices kept across sessions ($.store), and its language, into this session's state. */
/**
 * The pane's toggles kept for every session (the store's `ui`): whether the
 * log shows (`l`), and whether the finished agents do (`f`, global since the
 * user's decision of 2026-11-19).
 */
async function savePrefs($: EngineInterface, u: TreeUi): Promise<void> {
  await $.store.set('ui', { showLog: u.showLog, showFinished: u.showFinished }).catch(() => undefined)
}

async function restorePrefs($: EngineInterface): Promise<void> {
  const prefs = await $.store.get('ui').catch(() => undefined)
  const kept = prefs && typeof prefs === 'object' ? (prefs as { showLog?: unknown; showFinished?: unknown }) : {}
  const showLog = typeof kept.showLog === 'boolean' ? kept.showLog : undefined
  const showFinished = typeof kept.showFinished === 'boolean' ? kept.showFinished : undefined
  await update($, uiState, (u: TreeUi): TreeUi => ({
    ...u,
    ...(showLog === undefined ? {} : { showLog }),
    ...(showFinished === undefined ? {} : { showFinished }),
    lang,
  })).catch(() => undefined)
}

/**
 * The pane's language: the person's choice, kept for every session in the
 * store; else read off Claude Code's `language` setting, the runtime's locale
 * or LC_ALL / LANG (chooseLang); else English. A reading is never saved.
 */
async function readLang($: EngineInterface): Promise<Lang> {
  const saved = await $.store.get('language').catch(() => undefined)
  if (isLang(saved)) return saved
  const setting = await $.settings.read({ key: 'language' }).catch(() => undefined)
  let locale: string | undefined
  try {
    locale = Intl.DateTimeFormat().resolvedOptions().locale
  } catch {
    locale = undefined
  }
  const env = (await $.env.get('LC_ALL').catch(() => undefined)) || (await $.env.get('LANG').catch(() => undefined))
  return chooseLang({ saved, setting, locale, env })
}

/** Keeps the limits a response reported ($.store), so the next session shows them from its start. */
async function rememberLimits($: EngineInterface): Promise<void> {
  if (!mem || mem.main.limitsEstimated || !(mem.main.limits ?? []).length) return
  const text = JSON.stringify(mem.main.limits)
  if (text === savedLimits) return
  savedLimits = text
  await $.store.set('limits', mem.main.limits).catch(() => undefined)
}

/** The limits an earlier session kept, while a response here has reported none. */
async function recallLimits($: EngineInterface, now: number): Promise<void> {
  if (!mem || (mem.main.limits ?? []).length > 0) return
  const saved = await $.store.get('limits').catch(() => undefined)
  if (!Array.isArray(saved)) return
  const limits = saved.filter(
    (l): l is TreeLimit => typeof l === 'object' && l !== null && typeof l.kind === 'string' && typeof l.percent === 'number',
  )
  change(s => rememberedLimits(s, limits, now))
}

/**
 * The advisor as configured: off where CLAUDE_CODE_DISABLE_ADVISOR_TOOL is set,
 * else the model the settings name (what `/advisor` saves). A `--advisor` flag
 * of an interactive session is in neither; its first call shows it on.
 */
async function advisorSetting($: EngineInterface): Promise<{ model?: string; off?: boolean }> {
  const disabled = await $.env.get('CLAUDE_CODE_DISABLE_ADVISOR_TOOL').catch(() => undefined)
  if (disabled && disabled !== '0' && disabled.toLowerCase() !== 'false') return { off: true }
  return { model: await advisorModel($) }
}

async function advisorModel($: EngineInterface): Promise<string | undefined> {
  const saved = await $.settings.read({ key: 'advisorModel' }).catch(() => undefined)
  if (typeof saved === 'string' && saved) return saved
  // `--advisor` is not saved to settings; the config menu may still show it.
  // Claude Code's own row: no plugin's option (`forge-agent-tree.advisorSound`, another's string).
  const rows = await $.config.list().catch(() => [])
  const row = rows.find(r => !r.key.includes('.') && r.provider?.plugin === undefined && /advisor/i.test(r.key))
  const value = row?.value
  return typeof value === 'string' && value && !/^(off|none|false)$/i.test(value) ? value : undefined
}

async function registerCommand($: EngineInterface): Promise<string | undefined> {
  const description = wordsFor(lang).command.description
  const first = await $.command
    .register({ name: 'tree', description, argumentHint: '[close]' })
    .then(r => r.command, () => undefined)
  if (first) return first
  const second = await $.command
    .register({ name: 'forge-tree', description, argumentHint: '[close]' })
    .then(r => r.command, () => undefined)
  if (!second) $.ui.toast(wordsFor(lang).command.none)
  return second
}

/** The options as `register` gets them, defaults filled in by the engine. */
type Options = { [K in OptionField]?: unknown }

/** The options of this load: the ticker reads them (a change of options reloads the plugin). */
let current: Options = {}

/** The system the session runs on, as `uname -s` names it (`Darwin`, `Windows_NT`, `Linux`). */
let sysname: string | undefined
/** When each event last sounded, and any sound (`any`). */
const lastSounds: Record<string, number> = {}
/** What the sounds last heard of the session, to tell what changed (sounds.ts). */
let heard: Heard | undefined
/** The sounds raised and waiting their turn (sounds.ts). */
let soundQueue: SoundQueue = {}
/** When each kind of notification last went out (notices.ts). */
const lastNotices: Partial<Record<NoticeEvent, number>> = {}
/** The notifications waiting their kind's gap, to go out merged (notices.ts). */
let noticeQueue: NoticeQueue = {}
/** Whether the session is interactive: a `claude -p` run sounds nothing (the review of 2026-11-20). */
let interactive = false
/** The power-up sounds once a process, at the pane's first opening; kept across a reload ($.state `start`). */
let poweredUp = false
/** The pane was opened at this process's start (`openOnStart`), or that was decided: a reload does not open it again. */
let startedOpen = false
/** When the HUD's boot sequence started (plan 08, F3): the pane's first opening in the process, with motion on. */
let bootAt: number | undefined
/** When a panel last opened: the HUD unfolds it (F2). */
let panelAt: number | undefined
/**
 * The pane's last drawing showed the whole tree while a page of it was asked
 * for (plan 13): the ticker goes back to the rows that matter most, so a page
 * shown later never hides a waiting or a failed agent.
 */
let pageFits = false

/** What this process's start did, into the session's state: a reload reads it back, a session swap carries it over. */
async function keepStart($: EngineInterface): Promise<void> {
  const value: TreeStart = { opened: startedOpen || undefined, poweredUp: poweredUp || undefined }
  await update($, startAtom, () => value).catch(() => undefined)
}

/** Whether an event sounds: the Sound option on (on by default), and the event's own (on by default, but the advisor's call and a new agent's). */
function soundOn(options: Options, event: SoundEvent): boolean {
  return flagOf(options, 'sound') && flagOf(options, SOUND_OPTION[event])
}

/** Whether an event is notified: the Notifications option on, and the event's own (all on by default, the user's decision of 2026-11-20). */
function noticeOn(options: Options, event: NoticeEvent): boolean {
  return flagOf(options, 'notify') && flagOf(options, NOTICE_OPTION[event])
}

/** A switch as set, else its default (the engine fills them in; the defaults stand where it did not). */
function flagOf(options: Options, field: OptionField): boolean {
  const v = options[field]
  return typeof v === 'boolean' ? v : DEFAULT_SETTINGS[field] === true
}

/**
 * The plugin's own folder, where its sounds are: `$.plugin.root`, the engine's
 * own word for it (an installed copy's and a `--plugin-dir` copy's alike).
 * It replaced `CLAUDE_PLUGIN_ROOT` from `$.process.hookEnv()`, which was never
 * shown to name a `--plugin-dir` copy (the user's request of 2026-11-20).
 * None where it is not a folder's path.
 */
function rootOf($: EngineInterface): string | null {
  const root = $.plugin.root
  return typeof root === 'string' && root.trim() !== '' ? root : null
}

/** The system the session runs on, read once (`Darwin`, `Windows_NT`, `Linux`; empty where it could not be read). */
async function systemOf($: EngineInterface): Promise<string> {
  sysname ??= (await $.session.machine().catch(() => undefined))?.sysname ?? ''
  return sysname
}

/**
 * Plays an event's sound (plan 09). macOS through the engine's player; a
 * Windows terminal has none, so PowerShell plays the file (its SoundPlayer),
 * else beeps the event's tune; Linux through paplay, else aplay. Nothing here
 * is awaited by what raised it.
 */
async function playSound($: EngineInterface, event: SoundEvent): Promise<void> {
  const sysname = await systemOf($)
  if (sysname === 'Darwin') {
    await $.audio.play({ asset: soundFile(event) }).catch(() => undefined)
    return
  }
  const root = rootOf($)
  if (sysname.startsWith('Windows')) {
    if (root) {
      const file = `${root.replace(/[\\/]+$/, '')}\\${soundFile(event).replace('/', '\\')}`
      const play = `(New-Object System.Media.SoundPlayer '${file.replace(/'/g, "''")}').PlaySync()`
      const played = await $.process.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', play], { timeoutMs: 8000 }).catch(() => undefined)
      if (played?.exitCode === 0) return
    }
    const beeps = SOUND_BEEPS[event].map(([hz, ms]) => `[console]::beep(${hz},${ms})`).join('; ')
    await $.process.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', beeps], { timeoutMs: 5000 }).catch(() => undefined)
    return
  }
  if (!root) return
  const file = `${root.replace(/\/+$/, '')}/${soundFile(event)}`
  for (const argv of [['paplay', file], ['aplay', '-q', file]]) {
    const played = await $.process.run(argv, { timeoutMs: 5000 }).catch(() => undefined)
    if (played?.exitCode === 0) return
  }
}

/**
 * The events the last change of state raised (sounds.ts): they wait their
 * turn, and the one whose turn it is sounds now, unawaited. Only in an
 * interactive session.
 */
function listen($: EngineInterface, now: number): void {
  if (!mem) return
  const thresholds = thresholdsOf(current)
  const before = heard
  heard = heardOf(mem, thresholds, now)
  if (!before || !interactive) return
  // One hearing for both: what changed sounds, and is notified.
  const changes = heardChanges(before, mem, thresholds)
  // The compaction's hint sounds as the ruling profile says (plan 34 §12): the session's own, or its snapshot of the
  // global one, not the /config value another session may have changed since.
  const state = mem
  const on = (e: SoundEvent): boolean => (e === 'compact' ? flagOf(current, 'sound') && compactValues(state, settingsOf(current).values, lockedOptions).sound : soundOn(current, e))
  const next = nextSound(soundQueue, soundEventsOf(changes), on, lastSounds, now)
  soundQueue = next.queue
  const event = next.play
  if (event) {
    lastSounds[event] = now
    lastSounds.any = now
    void playSound($, event).catch(() => undefined)
  }
  const gapMs = noticeGapOf(current) * 1000
  const notices = nextNotices(noticeQueue, noticesOf(changes, mem, wordsFor(lang), thresholds), e => noticeOn(current, e), lastNotices, now, gapMs)
  noticeQueue = notices.queue
  for (const n of notices.send) {
    lastNotices[n.event] = now
    sendNotice($, n, noticeDelay(gapMs))
  }
}

/**
 * Sends a notification through the person's own channel (plan 12), never
 * awaited: a host (the desktop app, a remote client) holds it `delayMs` (20 s,
 * or the gap where that is shorter: `noticeDelay`) and drops it if they come
 * back first; a terminal sends it now. One key a kind, so a host's newer one
 * replaces the older. One not sent says nothing (the notifications page shows
 * it); a refusal rejects, and that is caught.
 */
function sendNotice($: EngineInterface, n: Notice, delayMs: number): void {
  void deliver($, noticeText(n, wordsFor(lang)), { title: TITLE, key: `forge:${n.event}`, delayMs, untilBack: true }, n.event).catch(() => undefined)
}

/**
 * Delivers a notification and keeps what came of it for the notifications
 * page (plan 14): through Claude Code's channel; where it has none in this
 * terminal (`no-channel`: Windows Terminal is none of those its `auto`
 * knows), on Windows as a Windows notification, one per `kind` in the
 * notification center. Never where the person turned notifications off
 * (`disabled`), a hook refused one, or chose the bell.
 */
async function deliver($: EngineInterface, text: string, options: NotifyOptions, kind: string): Promise<TreeNotice> {
  const sent = await $.ui.notify(text, options).catch((err: unknown) => ({ isSent: false as const, reason: String(err) }))
  let outcome: TreeNotice = sent.isSent ? { kind: 'sent', channel: sent.channel } : { kind: 'not', reason: sent.reason }
  if (!sent.isSent && sent.reason === 'no-channel' && (await windowsToast($, text, kind))) outcome = { kind: 'windows' }
  const at = await $.clock.now().catch(() => undefined)
  await update($, noticeAtom, (): TreeNotice => ({ ...outcome, ...(at !== undefined ? { at } : {}) })).catch(() => undefined)
  return outcome
}

/**
 * A Windows notification through Windows PowerShell (plan 14): its WinRT
 * toast, the script free of double quotes, as plain `-Command`. Whether
 * Windows took it (it may still hold the banner back: do not disturb);
 * elsewhere than on Windows, never.
 */
async function windowsToast($: EngineInterface, text: string, kind: string): Promise<boolean> {
  if (!(await systemOf($)).startsWith('Windows')) return false
  const argv = ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', toastScript(TITLE, text, kind)]
  const ran = await $.process.run(argv, { timeoutMs: 15_000 }).catch(() => undefined)
  return ran?.exitCode === 0
}

/** The HUD's boot sequence, from now: once a process, with the HUD on and motion on. */
async function startBoot($: EngineInterface, options: Options): Promise<void> {
  if (poweredUp || bootAt !== undefined || !animate || options.hud === false) return
  bootAt = await $.clock.now().catch(() => undefined)
}

/** The power-up, at the pane's first opening in this process (a reload keeps that it was). */
function powerUp($: EngineInterface, options: Options): void {
  if (poweredUp) return
  poweredUp = true
  void keepStart($)
  if (interactive && soundOn(options, 'boot')) void playSound($, 'boot').catch(() => undefined)
}

/** Claude Code's theme as the HUD reads it: a dark one, a light one, or one of ANSI colors only. */
let theme: ThemeKind = 'dark'
/** Claude Code's `prefersReducedMotion`: every motion off, as the Motion option does. */
let reduced = false
/** The mod's own version, from its manifest: the help shows it. */
let ownVersion: string | undefined

/** The mod's own version, read from its manifest (`plugin.json` under `$.plugin.root`); none where it cannot be read. */
async function readVersion($: EngineInterface): Promise<string | undefined> {
  return manifestVersion(await $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`).catch(() => undefined))
}

/** Whether the pane moves: the Motion option, unless Claude Code asks for reduced motion. */
function motionOf(options: Options, look: { reduced: boolean } = { reduced }): boolean {
  return options.animate !== false && !look.reduced
}

/**
 * The theme and reduced motion, read again (at the start and every 10 s):
 * into the module for the ticker, and into $.state for the pane, which draws
 * again when they change, and keeps them across a reload.
 */
async function readLook($: EngineInterface): Promise<void> {
  theme = themeKind(await $.settings.read({ key: 'theme' }).catch(() => undefined))
  reduced = (await $.settings.read({ key: 'prefersReducedMotion' }).catch(() => undefined)) === true
  animate = motionOf(current)
  await keepLook($)
}

/** The look as the module holds it, into $.state where it changed. */
async function keepLook($: EngineInterface): Promise<void> {
  const value: TreeLook = { theme, reduced, locked: [...lockedOptions], ...(ownVersion ? { version: ownVersion } : {}) }
  const was = await read($, lookAtom).catch(() => undefined)
  if (was && JSON.stringify(was) === JSON.stringify(value)) return
  await update($, lookAtom, () => value).catch(() => undefined)
}

/**
 * The mod's own update (plan 07): with the Auto-update option on (the
 * default), at an interactive start, unless a switch that turns updates off
 * is set. The check itself keeps to once a day (update.ts). Never awaited by
 * the start. A toast says when a newer version was installed, and when it
 * could not be, with the command to run by hand.
 */
async function autoUpdate($: EngineInterface, isInteractive: boolean, options: Options): Promise<void> {
  if (!isInteractive || options.autoUpdate === false) return
  const off = [
    await $.env.get('DO_NOT_TRACK').catch(() => undefined),
    await $.env.get('DISABLE_AUTOUPDATER').catch(() => undefined),
    await $.env.get('DISABLE_UPDATES').catch(() => undefined),
    await $.env.get('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC').catch(() => undefined),
  ]
  if (switchedOff(off)) return
  // How `claude` starts here: by itself, or through cmd.exe (Windows, an npm install's
  // `claude.cmd`). The first, read-only command finds out; the update runs with what worked.
  let shell = false
  const claude = (argv: readonly string[]): string[] => {
    if (!shell) return [...argv]
    const through = viaShell(argv)
    if (!through) throw new Error('an argument cmd.exe would not read as itself')
    return through
  }
  const list = ['claude', 'plugin', 'list', '--json']
  const host: UpdateHost = {
    load: () => $.store.get(UPDATE_KEY),
    save: async record => {
      await $.store.set(UPDATE_KEY, record)
    },
    list: async () => {
      try {
        return (await $.process.run(claude(list), { timeoutMs: 30_000 })).stdout
      } catch (err) {
        // `claude` would not start: on Windows once more through cmd.exe (the list only reads).
        if (shell || !(await systemOf($)).startsWith('Windows')) throw err
        shell = true
        return (await $.process.run(claude(list), { timeoutMs: 30_000 })).stdout
      }
    },
    // The one request the mod makes: the repository's plugin.json, for its version.
    manifest: async () => {
      const answer = await $.http.fetch('https://raw.githubusercontent.com/JZO001/forge-agent-tree/main/.claude-plugin/plugin.json')
      return answer.ok ? answer.text : undefined
    },
    run: async argv => (await $.process.run(claude(argv), { timeoutMs: 120_000 })).exitCode,
  }
  const result = await checkForUpdate(host, await $.clock.now())
  const w = wordsFor(lang)
  if (result.kind === 'updated') $.ui.toast(w.updated(result.to))
  else if (result.kind === 'failed') $.ui.toast(w.updateFailed(result.to, result.command))
}

/** The mod's options in the /config rows: each one's key, and which a policy locks. */
async function readOptionLocks($: EngineInterface): Promise<void> {
  const rows = await $.config.list()
  const mine = rows.filter(r => r.provider?.plugin === PLUGIN || r.key.startsWith(`${PLUGIN}.`))
  const fieldOf = (key: string): OptionField | undefined => OPTION_FIELDS.find(f => key === f || key.endsWith(`.${f}`))
  const keys: Partial<Record<OptionField, string>> = {}
  const locked: OptionField[] = []
  for (const r of mine) {
    const field = fieldOf(r.key)
    if (field === undefined) continue
    keys[field] = r.key
    if (r.isLocked) locked.push(field)
  }
  optionKeys = keys
  lockedOptions = locked
  // The page draws the locks from $.state: right after a reload too.
  await keepLook($)
}

/** The options as in effect, for the options page; the locks as the pane last read them. */
function settingsOf(options: Options, locked: readonly string[] = lockedOptions): Settings {
  const t = thresholdsOf(options)
  // A switch as set, else its default.
  const flag = (f: OptionField): boolean => flagOf(options, f)
  return {
    values: {
      openOnStart: flag('openOnStart'),
      animate: flag('animate'),
      hud: flag('hud'),
      columns: columnsOf(options),
      logRows: logRowsOf(options),
      limitWarnAt: t.warn,
      limitAlertAt: t.alert,
      bandLine: bandOn(options),
      sound: flag('sound'),
      advisorSound: flag('advisorSound'),
      soundSpawn: flag('soundSpawn'),
      soundDone: flag('soundDone'),
      soundFailed: flag('soundFailed'),
      soundWaiting: flag('soundWaiting'),
      soundTurn: flag('soundTurn'),
      soundAlert: flag('soundAlert'),
      soundCompact: flag('soundCompact'),
      soundBoot: flag('soundBoot'),
      notify: flag('notify'),
      notifyWaiting: flag('notifyWaiting'),
      notifyFailed: flag('notifyFailed'),
      notifyRun: flag('notifyRun'),
      notifyTurn: flag('notifyTurn'),
      notifyAlert: flag('notifyAlert'),
      noticeGap: noticeGapOf(options),
      autoUpdate: flag('autoUpdate'),
      kbCheck: kbWayOf(options),
      kbAuto: flag('kbAuto'),
      kbAutoMinutes: kbMinutesOf(options),
      kbAutoModel: flag('kbAutoModel'),
      kbAutoLearn: flag('kbAutoLearn'),
      tokenDiet: flag('tokenDiet'),
      dietLoops: flag('dietLoops'),
      dietTools: flag('dietTools'),
      compactAt: compactAtOf(options),
      compactAuto: flag('compactAuto'),
      compactToast: flag('compactToast'),
    },
    locked: OPTION_FIELDS.filter(f => locked.includes(f)),
  }
}

/** How the knowledge base check counts (`kbCheck`, plan 22 §4): the skill's script by default. */
function kbWayOf(options: Options): KbCheckWay {
  return KB_WAYS.find(x => x === options.kbCheck) ?? 'script'
}

/** The knowledge base automation's timer, in minutes (0 is off; 10 by default; plan 22 §4). */
function kbMinutesOf(options: Options): number {
  return whole(options.kbAutoMinutes, Number(DEFAULT_SETTINGS.kbAutoMinutes), 0, 600)
}

/** Whether the line above the prompt is drawn while the pane is closed (on by default). */
function bandOn(options: Options): boolean {
  return options.bandLine !== false
}

/** A whole number from an option, held between `lo` and `hi`; `fallback` where it is none. */
function whole(value: unknown, fallback: number, lo: number, hi: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(hi, Math.max(lo, Math.round(value))) : fallback
}

/** How many log rows the pane shows (0 to 20). */
function logRowsOf(options: Options): number {
  return whole(options.logRows, 5, 0, 20)
}

/** One notification of a kind at most this often, in seconds (0 to 600; 0 sends each at once; plan 19 §4). */
function noticeGapOf(options: Options): number {
  return whole(options.noticeGap, NOTICE_GAP_S, 0, 600)
}

/** Where the limit bars turn yellow and red; red at least one point above yellow. */
function thresholdsOf(options: Options): LimitThresholds {
  const warn = whole(options.limitWarnAt, LIMIT_THRESHOLDS.warn, 1, 99)
  const alert = whole(options.limitAlertAt, LIMIT_THRESHOLDS.alert, warn + 1, 100)
  return { warn, alert }
}

function columnsOf(options: Options): number {
  return typeof options.columns === 'number' && options.columns >= 24 ? Math.floor(options.columns) : 56
}

async function boot($: EngineInterface, isInteractive: boolean, options: Options): Promise<void> {
  interactive = isInteractive
  const now = await $.clock.now()
  const stored = await read($, tree).catch(() => undefined)
  const sessionId = await $.session.id().catch(() => undefined)
  // The copy goes in place as soon as it can (the review of 2026-11-20): until
  // then a subagent's spawn and requests found no choices to apply. No await
  // between taking what queued up and installing it.
  let s = stored && stored.startedAt > 0 && (stored.sessionId === undefined || stored.sessionId === sessionId) ? stored : emptyTree(now)
  for (const fn of pending) s = fn(s)
  pending = []
  mem = { ...s, sessionId }
  dirty = true
  // The locks as the last load read them, until they are read again below.
  const look = await read($, lookAtom).catch(() => undefined)
  lockedOptions = OPTION_FIELDS.filter(f => look?.locked.includes(f) === true)
  const model = await $.session.model().catch(() => undefined)
  const advisor = await advisorSetting($)
  const effort = await configuredEffort($, model)
  change(t => advisorSet(configured(t, { model, effort }), advisor))
  // The mod's own version (the help shows it), the theme and reduced motion (and so the motion), before anything is drawn from them.
  ownVersion = await readVersion($)
  await readLook($)
  // A change of options reloads the plugin and this runs again: what this process's start already did stays done.
  const begun = await read($, startAtom).catch(() => undefined)
  startedOpen ||= begun?.opened === true
  poweredUp ||= begun?.poweredUp === true
  lastSettings = now
  await readContext($, now).catch(() => undefined)
  await readOffer($)
  await readLocks($)
  // A change of options reloads the plugin, and this runs again: the page's locks and keys, fresh.
  await readOptionLocks($).catch(() => undefined)
  await restoreRecord($)
  await pruneRecords($, now)
  await recallLimits($, now).catch(() => undefined)
  await flush($, now, true)

  lang = await readLang($)
  await restorePrefs($)
  // A hint the options no longer back (plan 34): the threshold off or raised, or the mod compacting on its own.
  if (compactHintStale(mem)) change(compactUnhinted)
  // What the session already holds when the mod starts sounds nothing.
  heard = heardOf(mem, thresholdsOf(options), now)

  commandName = await registerCommand($)
  if (isInteractive) {
    const before = await $.ui.panes().catch(() => [])
    const pane = before.find(p => p.id === PANE)
    const shown = pane?.isShown === true
    // Seen: shown and placed. A pane opened unasked that waits for room has not been seen yet.
    const seen = shown && pane?.isPlaced === true
    // Opened at the process's start only (openOnStart). A reload (a change of
    // options) opens it again only where it shows, so a new width applies; one
    // the person closed stays closed (the review of 2026-11-20).
    if (shown || (!startedOpen && options.openOnStart !== false)) {
      // The power-up and the boot only for a pane not seen before.
      if (!seen) await startBoot($, options)
      void $.ui
        .open({ id: PANE, title: TITLE, columns: columnsOf(options) })
        .then(opened => {
          if (opened.isPlaced && !seen) powerUp($, options)
          // Not placed: no boot is under way; the next opening boots.
          if (!opened.isPlaced && !poweredUp) bootAt = undefined
          return paneMoved($)
        })
        .catch(() => undefined)
    }
    startedOpen = true
    await keepStart($)
  }

  // The knowledge base page's own state starts over with the module's start (a run a reload found still waiting goes
  // on being waited for); its automation reads once at an interactive start (plan 22 §5).
  kbEpoch += 1
  kbReading = undefined
  const kept = await read($, kbAtom).catch(() => undefined)
  kbWaiting = Object.keys(kept?.runs ?? {}).length > 0
  kbEdited = false
  learnDue = undefined
  lastKbRead = now
  if (isInteractive && kbAutoOn(options)) void readKb($, true).catch(() => undefined)
  // A change of `kbCheck` reloads the plugin with the page open: facts counted the other way are read again.
  else if (countedOtherwise(kept?.facts, kbWayOf(options) !== 'off')) void readKb($).catch(() => undefined)

  // The Token Diet (plan 33): its last measurement shows at once; at an interactive start, one a day, a little after.
  dietEpoch += 1
  givenBack.clear()
  dietRunning = undefined
  const dietKept = await loadDiet($).catch(() => undefined)
  dietDueAt = isInteractive && flagOf(options, 'tokenDiet') && (!dietKept || now - dietKept.at >= DIET_DAY_MS) ? now + DIET_DELAY_MS : undefined
  // With tools left out, a start or a reload (a switch changed on the page) asks Claude Code for the session's tools
  // again, so what the switches say holds at once: a reload alone left the last answer standing until a later turn
  // (the live check of 2026-11-28). The mod's own read sets the asking off; the same answer moves nothing.
  if ((await read($, dietAtom)).out?.length) {
    $.ui.invalidate('tool.list')
    void $.tool.list().catch(() => undefined)
  }

  ticker?.cancel()
  ticker = $.clock.every(TICK_MS, () => {
    void tick($).catch(() => undefined)
  })
}

async function treeCommand($: EngineInterface, args: string, options: Options): Promise<{ text: string }> {
  const word = args.trim().toLowerCase()
  if (word === 'close' || word === 'off' || word === 'hide') {
    await $.ui.close({ id: PANE }).catch(() => undefined)
    // Closed, it draws nothing more: the idle pace stops until it is drawn again.
    // The mod's own close does not reach its ui.close hook (re-entry).
    shimmering = false
    await paneMoved($)
    return { text: wordsFor(lang).command.closed }
  }
  const before = await $.ui.panes().catch(() => [])
  const pane = before.find(p => p.id === PANE)
  // Seen: shown and placed; a pane that waited for room is seen first now.
  const seen = pane?.isShown === true && pane.isPlaced === true
  if (!seen) await startBoot($, options)
  const opened = await $.ui
    .open({ id: PANE, title: TITLE, columns: columnsOf(options), focus: true })
    .catch((err: unknown) => ({ isPlaced: false as const, reason: String(err) }))
  if (opened.isPlaced && !seen) powerUp($, options)
  if (!opened.isPlaced && !poweredUp) bootAt = undefined
  await paneMoved($)
  const said = wordsFor(lang).command
  return { text: opened.isPlaced ? said.opened : said.waits(String(opened.reason)) }
}

function mine(name: string): boolean {
  return commandName === undefined ? name === 'tree' : commandName === name
}

async function pressed($: EngineInterface, press: Press): Promise<void> {
  switch (press.kind) {
    case 'agent': {
      const shown = await $.ui.view({ agentId: press.id }).catch((err: unknown) => ({ deny: String(err) }))
      if (shown.deny) $.ui.toast(`${NAME}: ${shown.deny}`)
      return
    }
    case 'main': {
      await $.ui.view({}).catch(() => undefined)
      return
    }
    case 'finished': {
      // `f` shows or folds every finished agent, every run's too: what the run rows were pressed to goes.
      const u = await update($, uiState, (x: TreeUi): TreeUi => ({ ...x, showFinished: !x.showFinished, openRuns: undefined, closedRuns: undefined }))
      await savePrefs($, u)
      return
    }
    case 'run': {
      const id = press.id
      // The opposite of what it shows now, whatever `f` says.
      await update($, uiState, (u: TreeUi): TreeUi => {
        const opened = (u.openRuns ?? []).filter(x => x !== id)
        const closed = (u.closedRuns ?? []).filter(x => x !== id)
        return runOpen(u, id) ? { ...u, openRuns: opened, closedRuns: [...closed, id] } : { ...u, openRuns: [...opened, id], closedRuns: closed }
      })
      return
    }
    case 'log': {
      const u = await update($, uiState, x => ({ ...x, showLog: !x.showLog }))
      await savePrefs($, u)
      return
    }
    case 'help': {
      // The help of the page it is pressed on (plan 23); on the help, back to that page.
      await update($, uiState, (u: TreeUi): TreeUi =>
        u.view === 'help'
          ? { ...u, view: u.helpFrom ?? 'tree', helpFrom: undefined, picker: undefined, pickerFor: undefined, pageAt: undefined }
          : { ...u, view: 'help', helpFrom: u.view, picker: undefined, pickerFor: undefined, pageAt: undefined },
      )
      return
    }
    case 'options': {
      // The locks read first, so the page draws them at once. The sounds page goes back to the options page.
      await readOptionLocks($).catch(() => undefined)
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: u.view === 'options' ? 'tree' : 'options', picker: undefined, pickerFor: undefined, pageAt: undefined }))
      return
    }
    case 'sounds': {
      await readOptionLocks($).catch(() => undefined)
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: u.view === 'sounds' ? 'options' : 'sounds', picker: undefined, pickerFor: undefined, pageAt: undefined }))
      return
    }
    case 'testSound': {
      // To hear it: it plays whatever the switches say.
      void playSound($, press.event).catch(() => undefined)
      return
    }
    case 'notices': {
      await readOptionLocks($).catch(() => undefined)
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: u.view === 'notices' ? 'options' : 'notices', picker: undefined, pickerFor: undefined, pageAt: undefined }))
      return
    }
    case 'treeAt': {
      // The whole tree a page at a time from this row (plan 13); none, back to the rows that matter most.
      const at = press.at
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, treeAt: at }))
      // The redraw hands the buttons new handles, and the engine matches the ring
      // by handle: it would land elsewhere. It goes where the press says, as the
      // message field's does, not awaited (plan 19 §3).
      const focus = press.focus
      if (focus !== undefined) {
        void $.ui.focus({ requestId: PANE, key: focus }).catch(() => undefined)
        // Asked at once, the ring can land on the button the page is about to
        // replace: where the key is drawn before and after (`▼` to `▼`), the
        // engine does not wait for the new drawing (the live check of 2026-11-23:
        // `moved`, then the ring fell to a row's ✎). Asked again once it is drawn.
        focusSoon = { key: focus, at: ticks + FOCUS_AGAIN_TICKS }
      }
      return
    }
    case 'pageAt': {
      // A help or a page taller than the pane, a page at a time (plan 27); the focus ring kept as the tree's.
      const at = press.at
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, pageAt: at }))
      const focus = press.focus
      if (focus !== undefined) {
        void $.ui.focus({ requestId: PANE, key: focus }).catch(() => undefined)
        focusSoon = { key: focus, at: ticks + FOCUS_AGAIN_TICKS }
      }
      return
    }
    case 'optimize': {
      // The optimizations page (plan 22): from the tree, and back; from the knowledge base page, back to it. Its facts read first.
      const was = (await read($, uiState)).view
      const to = was === 'knowledge' || was === 'diet' || was === 'compact' ? 'optimize' : was === 'optimize' ? 'tree' : 'optimize'
      if (to === 'optimize') await readKb($)
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: to, picker: undefined, pickerFor: undefined, pageAt: undefined }))
      return
    }
    case 'knowledge': {
      // The locks and the facts read first, so the page draws them at once.
      await readOptionLocks($).catch(() => undefined)
      await readKb($)
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: u.view === 'knowledge' ? 'optimize' : 'knowledge', picker: undefined, pickerFor: undefined, pageAt: undefined }))
      return
    }
    case 'diet': {
      // The Token Diet page (plan 33): from the optimizations page, and back; it measures again as it opens.
      await readOptionLocks($).catch(() => undefined)
      const opening = (await read($, uiState)).view !== 'diet'
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: opening ? 'diet' : 'optimize', picker: undefined, pickerFor: undefined, pageAt: undefined }))
      if (opening) {
        await dietSeen($).catch(() => undefined)
        void measureDiet($).catch(() => undefined)
      }
      return
    }
    case 'compactPage': {
      // The compaction's settings page (plan 34): from the optimizations page, and back.
      await readOptionLocks($).catch(() => undefined)
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, view: u.view === 'compact' ? 'optimize' : 'compact', picker: undefined, pickerFor: undefined, pageAt: undefined }))
      return
    }
    case 'compactProfile': {
      await chooseCompactProfile($, press.value)
      return
    }
    case 'compactSet': {
      await setCompact($, press.field, press.value)
      return
    }
    case 'dietTool': {
      await dietToolPressed($, press.act, press.name, press.group)
      return
    }
    case 'kbRun': {
      await runSkill($, press.skill, press.args)
      return
    }
    case 'kbMode': {
      await switchMode($, press.mode)
      return
    }
    case 'kbLimit': {
      await switchLimit($, press.which, press.kb)
      return
    }
    case 'testNotice': {
      // To see it: sent whatever the switches say, and now, with no delay: the person is right
      // here, and a host would hold a delayed one and drop it (`untilBack`). What came of it
      // shows in a toast, in words no one takes for the notification itself (plan 14).
      const w = wordsFor(lang)
      const outcome = await deliver($, noticeText({ event: press.event, items: [w.notices.test] }, w), { title: TITLE, key: `forge:test:${press.event}` }, 'test')
      $.ui.toast(testSaid(outcome, w))
      return
    }
    case 'option': {
      // As the /config menu would: the engine writes it, and the plugin reloads with it.
      // What the tree holds goes into $.state first: the reload starts from there.
      // The hint's sound from the sounds page (plan 34 §12): this session's global profile follows the person's own change.
      if (press.field === 'soundCompact' && typeof press.value === 'boolean') {
        const sound = press.value
        change(s => withChoices(s, { compact: withCompactValue(s.choices?.compact ?? profilesOf(settingsOf(current).values), 'global', 'soundCompact', sound) }))
        await saveRecord($)
      }
      await flush($, await $.clock.now(), true)
      const key = optionKeys[press.field] ?? `${PLUGIN}.${press.field}`
      const result = await $.config.set({ key, value: press.value }).catch((err: unknown) => ({ deny: String(err) }))
      const deny = (result as { deny?: string }).deny
      if (deny) $.ui.toast(`${NAME}: ${deny}`)
      return
    }
    case 'picker': {
      // The HUD unfolds a panel as it opens: its time set before the drawing that brings it.
      const before = await read($, uiState).catch(() => undefined)
      if (!(before?.picker === press.id && before?.pickerFor === press.agentId)) panelAt = await $.clock.now().catch(() => undefined)
      await update($, uiState, (u: TreeUi): TreeUi => {
        const open = u.picker === press.id && u.pickerFor === press.agentId
        // One panel at a time: a choice panel closes the message panel; what was typed stays a draft.
        return { ...u, picker: open ? undefined : press.id, pickerFor: open ? undefined : press.agentId, compose: undefined, composeEffort: undefined }
      })
      return
    }
    case 'close': {
      await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, picker: undefined, pickerFor: undefined, compose: undefined, composeEffort: undefined }))
      return
    }
    case 'compose': {
      const agentId = press.agentId
      composeValue = drafts.get(agentId)
      // The HUD unfolds the message panel as it opens: its time set before the drawing that brings it.
      const before = await read($, uiState).catch(() => undefined)
      if (before?.compose !== agentId) panelAt = await $.clock.now().catch(() => undefined)
      let opened = false
      await update($, uiState, (u: TreeUi): TreeUi => {
        opened = u.compose !== agentId
        // One panel at a time: the message panel closes a choice panel.
        return { ...u, compose: opened ? agentId : undefined, composeEffort: undefined, picker: undefined, pickerFor: undefined }
      })
      // The pane's focus ring onto the field, so typing can start at once:
      // `autoFocus` alone leaves the ring on the ✎ that was pressed. The engine
      // waits for the drawing that brings the field, so nothing is awaited here.
      if (opened) void $.ui.focus({ requestId: PANE, key: fieldKey(agentId) }).catch(() => undefined)
      return
    }
    case 'choose': {
      const chosen = press.value
      if (press.id === 'lang' && isLang(chosen)) await chooseLanguage($, chosen)
      if (press.id === 'model' && offerOf().includes(chosen)) await switchMain($, 'model', chosen)
      if (press.id === 'effort' && (EFFORT_LEVELS as readonly string[]).includes(chosen)) await switchMain($, 'effort', chosen)
      if (press.id === 'advisor' && (chosen === 'off' || ADVISOR_OFFER.includes(chosen))) await switchMain($, 'advisor', chosen)
      if (press.id === 'agentModel' && mem && (chosen === 'auto' || agentOffer(mem).includes(chosen))) await chooseAgents($, { agentModel: chosen })
      if (press.id === 'agentEffort' && (chosen === 'auto' || (EFFORT_LEVELS as readonly string[]).includes(chosen))) {
        await chooseAgents($, { agentEffort: chosen })
      }
      if (press.id === 'runModel') {
        const agentId = (await read($, uiState)).pickerFor
        if (agentId !== undefined && mem && (chosen === 'auto' || agentOffer(mem).includes(chosen))) await chooseRun($, agentId, chosen)
      }
      if (press.id === 'msgEffort' && (chosen === 'auto' || (EFFORT_LEVELS as readonly string[]).includes(chosen))) {
        await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, composeEffort: chosen }))
      }
      if (press.id === 'compact' && chosen === 'now') await askCompact($)
      return
    }
  }
}

/** The compaction's threshold (plan 34): 50% by default; 0 is off; above 90% Claude Code compacts on its own. */
function compactAtOf(options: Options): number {
  return whole(options.compactAt, COMPACT_AT, 0, COMPACT_CEILING)
}

/**
 * The end of a main turn, its context read (plan 34 §2): where the context reached its point, the mod compacts on its
 * own (`compactAuto`, or this session's choice), or gives the hint once a cycle (the header's `▾` pulses, the
 * optimizations page says what it saves, a sound and a toast, each with its own switch). Only in an interactive session.
 */
async function compactCheck($: EngineInterface): Promise<void> {
  if (!mem || !interactive) return
  const now = await $.clock.now()
  const cv = compactValues(mem, settingsOf(current).values, lockedOptions)
  const at = cv.at
  if (!compactDue(mem, at, now, compactPending(mem, now))) return
  if (cv.auto) {
    await askCompact($, Math.round(mem.main.contextPercent ?? at))
    return
  }
  if (mem.main.compactHint !== undefined) return
  // The sound comes from the hearing (sounds.ts), as every sound; the toast here.
  change(s => compactHinted(s, now))
  await flush($, now, true)
  if (cv.toast) {
    const saving = compactSaving(mem)
    $.ui.toast(wordsFor(lang).compact.toast(Math.round(mem.main.contextPercent ?? at), saving !== undefined ? `$${saving.toFixed(2)}` : '?'))
  }
}

/**
 * The hint no longer holds where the options changed under it (plan 34): the threshold off or raised past the context,
 * or the mod compacting on its own. An options change reloads the plugin, so the start checks it.
 */
function compactHintStale(s: TreeState): boolean {
  if (s.main.compactHint === undefined) return false
  const cv = compactValues(s, settingsOf(current).values, lockedOptions)
  return !(cv.at > 0) || cv.auto || (s.main.contextPercent ?? 0) < cv.at
}

/** Which compaction settings rule in this session (plan 34 §12): the global ones, or its own; kept with the session. */
async function chooseCompactProfile($: EngineInterface, value: 'global' | 'local'): Promise<void> {
  if (!mem) return
  const values = settingsOf(current).values
  change(s => {
    const next = withChoices(s, { compact: { ...(s.choices?.compact ?? profilesOf(values)), active: value } })
    return compactHintStale(next) ? compactUnhinted(next) : next
  })
  await saveRecord($)
  await flush($, await $.clock.now(), true)
}

/**
 * A compaction setting pressed on its page (plan 34 §12): the ruling profile's value. The session's own stays with
 * the session; the global one goes into /config as well, for new sessions (the plugin reloads with it, and this
 * session goes on with the value it just took).
 */
async function setCompact($: EngineInterface, field: CompactField, value: boolean | number): Promise<void> {
  if (!mem) return
  const values = settingsOf(current).values
  const profiles = mem.choices?.compact ?? profilesOf(values)
  change(s => {
    const next = withChoices(s, { compact: withCompactValue(profiles, profiles.active, field, value) })
    return compactHintStale(next) ? compactUnhinted(next) : next
  })
  await saveRecord($)
  await flush($, await $.clock.now(), true)
  if (profiles.active === 'local') return
  const key = optionKeys[field] ?? `${PLUGIN}.${field}`
  const result = await $.config.set({ key, value }).catch((err: unknown) => ({ deny: String(err) }))
  const deny = (result as { deny?: string }).deny
  if (deny) $.ui.toast(`${NAME}: ${deny}`)
}

/**
 * The person asked for a compaction in its panel (plan 26): `/compact` runs as if typed (`$.command.run`), queued
 * while a turn runs. The header and the optimizations page say it waits, then runs, until the compaction is seen
 * (`compacted`) or the command answers with no turn holding it; one asked while another waits or runs is not sent.
 */
async function askCompact($: EngineInterface, auto?: number): Promise<void> {
  if (auto === undefined) await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, picker: undefined }))
  const now = await $.clock.now()
  if (!mem || compactPending(mem, now)) return
  change(s => askedCompact(s, now, auto))
  await flush($, now, true)
  const failed = await $.command.run({ command: 'compact' }).then(
    () => undefined,
    (err: unknown) => String(err instanceof Error ? err.message : err),
  )
  // Answered: over, unless a turn still holds it queued (then its compaction, seen, ends it).
  if (failed !== undefined || !mem?.main.isBusy) change(compactOver)
  if (failed !== undefined) change(compactAutoDropped)
  if (failed !== undefined) $.ui.toast(afterStop(failed) ? wordsFor(lang).stoppedHint : wordsFor(lang).compact.failed(failed))
  await flush($, await $.clock.now(), true)
}

/**
 * The person switched a running subagent's model: its requests from the next
 * one on go with it (turn.step); `auto` gives it back its own. There is no
 * such switch for the effort: a level set mid-run is not carried by the
 * requests that only bring tool results (checked live, plan 02 §7.1).
 */
async function chooseRun($: EngineInterface, agentId: string, value: string): Promise<void> {
  await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, picker: undefined, pickerFor: undefined }))
  change(s => {
    const runModels = { ...(s.choices?.runModels ?? {}) }
    if (value === 'auto') delete runModels[agentId]
    else runModels[agentId] = value
    return withChoices(s, { runModels })
  })
  await flush($, await $.clock.now(), true)
}

/** What the person has typed into the message panel, by agent: kept while the panel is closed. */
const drafts = new Map<string, string>()
/** The drafts kept: the latest typed this many, so a long session's do not pile up. */
const DRAFTS_KEPT = 20

function keepDraft(agentId: string, text: string): void {
  drafts.delete(agentId)
  drafts.set(agentId, text)
  for (const oldest of drafts.keys()) {
    if (drafts.size <= DRAFTS_KEPT) break
    drafts.delete(oldest)
  }
}
/** The text the message field starts from when its panel opens; held while it is open, so a redraw never undoes typing. */
let composeValue: string | undefined

/**
 * The person sent an agent a message from the pane: the effort chosen with it
 * becomes the agent's pin (`auto` gives it back its own), then the message goes
 * ($.session.send). A running agent reads it at its next request; a finished
 * one is resumed with it. Delivered: a log row, the panel closes. Not
 * delivered: a toast says why, and the panel stays open with the text.
 */
async function sendMessage($: EngineInterface, agentId: string, text: string): Promise<void> {
  const message = text.trim()
  if (!message) return
  const ui = await read($, uiState)
  const effort = ui.compose === agentId ? ui.composeEffort : undefined
  // The pin is set before the message goes, so the request that carries it
  // already goes with the level (checked live, plan 03).
  let before: PinBefore | undefined
  if (effort !== undefined) {
    change(s => {
      const set = messagePin(s.choices, agentId, effort)
      before = set.before
      return withChoices(s, set.patch)
    })
  }
  const sent = await $.session.send({ to: { agentId }, text: message }).catch((err: unknown) => ({ isDelivered: false as const, reason: String(err) }))
  if (!sent.isDelivered) {
    // Nothing went: the agent's effort goes back to where it stood.
    const back = before
    if (back) change(s => withChoices(s, pinBack(s.choices, agentId, back)))
    // The text stays in the field, a redraw included.
    keepDraft(agentId, text)
    composeValue = text
    $.ui.toast(wordsFor(lang).messageFailed(sent.reason ?? '?'))
    await flush($, await $.clock.now(), true)
    return
  }
  drafts.delete(agentId)
  composeValue = undefined
  note($, (s, now) => messaged(s, agentId, now), true)
  await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, compose: undefined, composeEffort: undefined }))
  await flush($, await $.clock.now(), true)
}

/** What the environment locks: a subagent model forced over every hook, an advisor turned off. */
async function readLocks($: EngineInterface): Promise<void> {
  const forced = await $.env.get('CLAUDE_CODE_SUBAGENT_MODEL').catch(() => undefined)
  const disabled = await $.env.get('CLAUDE_CODE_DISABLE_ADVISOR_TOOL').catch(() => undefined)
  const advisorLocked = disabled !== undefined && disabled !== '' && disabled !== '0' && disabled.toLowerCase() !== 'false'
  change(s => withChoices(s, { agentModelForced: forced || undefined, advisorLocked: advisorLocked || undefined }))
}

/**
 * The person picked what new subagents get, for this session: the model
 * their spawn is given, the effort their requests carry (`auto` clears it).
 * Agents already at work keep their own effort. The choice is kept under the
 * session's id, so a /resume brings it back.
 */
async function chooseAgents($: EngineInterface, chosen: { agentModel?: string; agentEffort?: string }): Promise<void> {
  if (!mem) return
  await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, picker: undefined }))
  const working = mem.agents.map(a => a.id)
  change(s => {
    const c = s.choices ?? {}
    const patch: Partial<NonNullable<TreeState['choices']>> = {}
    if (chosen.agentModel !== undefined) patch.agentModel = chosen.agentModel === 'auto' ? undefined : chosen.agentModel
    if (chosen.agentEffort !== undefined) {
      patch.agentEffort = chosen.agentEffort === 'auto' ? undefined : chosen.agentEffort
      patch.exempt = [...new Set([...(c.exempt ?? []), ...working])]
    }
    return withChoices(s, patch)
  })
  await saveRecord($)
  await flush($, await $.clock.now(), true)
}

/** This session's subagent choices into the store, under its id. */
async function saveRecord($: EngineInterface): Promise<void> {
  const id = mem?.sessionId
  if (!mem || id === undefined) return
  const c = mem.choices ?? {}
  const at = await $.clock.now()
  if (c.agentModel === undefined && c.agentEffort === undefined && c.compact === undefined) {
    await $.store.delete(`${RECORD_PREFIX}${id}`).catch(() => undefined)
    return
  }
  await $.store.set(`${RECORD_PREFIX}${id}`, { agentModel: c.agentModel, agentEffort: c.agentEffort, compact: c.compact, at }).catch(() => undefined)
}

/**
 * The subagent choices kept for the session now in place (a /resume, a
 * restart with --resume): back in force. Agents already listed keep their own
 * effort. A new session has none, so it starts on `auto`.
 */
async function restoreRecord($: EngineInterface): Promise<void> {
  const id = mem?.sessionId
  if (!mem || id === undefined) return
  const record = recordOf(await $.store.get(`${RECORD_PREFIX}${id}`).catch(() => undefined))
  const working = mem.agents.map(a => a.id)
  // The pins a reload kept stay: agents at work keep the effort they started with.
  change(s =>
    withChoices(s, {
      agentModel: record?.agentModel,
      agentEffort: record?.agentEffort,
      // The compaction's profiles (plan 34 §12): a resume goes on with what the session had; a new session takes both
      // from the options as they stand, kept at once, so a change made elsewhere later never reaches it.
      compact: record?.compact ?? s.choices?.compact ?? profilesOf(settingsOf(current).values),
      exempt: [...new Set([...(s.choices?.exempt ?? []), ...working])],
    }),
  )
  if (!record?.compact) await saveRecord($)
}

/** Session records older than a month, or past the newest hundred, are let go. */
async function pruneRecords($: EngineInterface, now: number): Promise<void> {
  const keys = (await $.store.keys().catch(() => [] as string[])).filter(k => k.startsWith(RECORD_PREFIX))
  const records: Array<{ key: string; at: number }> = []
  for (const key of keys) {
    const record = recordOf(await $.store.get(key).catch(() => undefined))
    records.push({ key, at: record?.at ?? 0 })
  }
  for (const key of staleRecords(records, now, RECORD_MS, RECORDS_KEPT)) await $.store.delete(key).catch(() => undefined)
}

/** What `/model` offers: the settings menu's model row, else the plain families. */
function offerOf(): string[] {
  const offer = mem?.choices?.offer
  return offer && offer.length > 0 ? offer : ['default', 'opus', 'sonnet', 'haiku']
}

/**
 * A /model or /effort has run (its hook, once `next(e)` returned): one the pane
 * asked for with these arguments is no longer pending. The pane's own run is
 * not heard here (Claude Code skips a plugin's hooks for what the plugin itself
 * raised: re-entry), so this catches the person typing the same command; the
 * pane's own run lands through the read-back (settle).
 */
function ran(command: 'model' | 'effort', args: string): void {
  const c = mem?.choices
  const asked = command === 'model' ? c?.pendingModel : c?.pendingEffort
  if (asked === undefined || asked !== args.trim()) return
  change(s => withChoices(s, command === 'model' ? { pendingModel: undefined } : { pendingEffort: undefined }))
}

/** The settings menu's model row: what `/model` offers, the model in use as an alias, and whether a policy locks it. */
async function readOffer($: EngineInterface): Promise<void> {
  const rows = await $.config.list().catch(() => undefined)
  const row = rows?.find(r => r.key === 'model')
  if (!row || !mem) return
  const offer = (row.options ?? []).filter((o): o is string => typeof o === 'string' && o.length > 0)
  const next = {
    offer: offer.length > 0 ? offer : undefined,
    modelSetting: typeof row.value === 'string' && row.value ? row.value : undefined,
    modelLocked: row.isLocked || undefined,
  }
  const c = mem.choices ?? {}
  if (JSON.stringify([c.offer, c.modelSetting, c.modelLocked]) !== JSON.stringify([next.offer, next.modelSetting, next.modelLocked])) {
    change(s => withChoices(s, next))
  }
}

/**
 * The person picked the session's model or effort: its command runs as if
 * typed (`/model sonnet`, `/effort high`), which Claude Code also saves as the
 * default for new sessions. Until it has taken effect the header shows it
 * pending (`→ Sonnet`); a command that does not run says so in a toast.
 */
type Switch = 'model' | 'effort' | 'advisor'

/** The pending field of each switch. */
const PENDING_FIELD = { model: 'pendingModel', effort: 'pendingEffort', advisor: 'pendingAdvisor' } as const satisfies Record<Switch, keyof NonNullable<TreeState['choices']>>

/** The switches whose command has not answered yet: Claude Code holds it until it is idle, so none is given up meanwhile. */
const asking: Record<Switch, number> = { model: 0, effort: 0, advisor: 0 }

/** No longer pending: unless a later pick of the same switch has taken its place (the review of 2026-11-20). */
function unpend(s: TreeState, command: Switch, value: string): TreeState {
  const field = PENDING_FIELD[command]
  return s.choices?.[field] === value ? withChoices(s, { [field]: undefined }) : s
}

async function switchMain($: EngineInterface, command: Switch, value: string): Promise<void> {
  const now = await $.clock.now()
  const field = PENDING_FIELD[command]
  await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, picker: undefined }))
  change(s => withChoices(s, { [field]: value, pendingSince: now }))
  await flush($, now, true)
  asking[command] += 1
  const answer = await $.command
    .run({ command, args: value })
    .then(
      r => ({ ran: true, text: r.text }),
      (err: unknown) => ({ ran: false, text: undefined, stopped: afterStop(err) }),
    )
    .finally(() => {
      asking[command] -= 1
    })
  if (!answer.ran) {
    change(s => unpend(s, command, value))
    $.ui.toast('stopped' in answer && answer.stopped ? wordsFor(lang).stoppedHint : wordsFor(lang).switchFailed(command, value))
  } else if (answer.text && LANDED[command].test(answer.text)) {
    // Its own answer says it took effect: shown now, whatever the settings read back.
    await landed($, command, value)
  } else if (answer.text && REFUSED.test(answer.text)) {
    // It ran, and said why it changed nothing (`opus can't be used as an advisor`).
    change(s => unpend(s, command, value))
    $.ui.toast(wordsFor(lang).said(answer.text.split('\n')[0] ?? answer.text))
  } else {
    // It ran at last and said nothing that tells: the read-back has its time from now.
    const ran = await $.clock.now()
    change(s => (s.choices?.[field] === value ? withChoices(s, { pendingSince: ran }) : s))
  }
  await settle($)
  await flush($, await $.clock.now(), true)
}

/** A switch the command's own answer says took effect: no longer pending, the header shows it. */
async function landed($: EngineInterface, command: Switch, value: string): Promise<void> {
  if (command === 'model') {
    const model = await $.session.model().catch(() => undefined)
    const effort = await configuredEffort($, model)
    await readOffer($)
    change(s => unpend(mainChanged(s, { model, effort }), command, value))
  } else if (command === 'effort') {
    change(s => unpend(mainChanged(s, { effort: value }), command, value))
  } else {
    change(s => unpend(advisorSet(s, value === 'off' ? { off: true } : { model: value }), command, value))
  }
}

/**
 * Whether a pending /model or /effort has taken effect: the model and the
 * effort read back; what has landed is shown and no longer pending. One still
 * pending after PENDING_MS is given up, with a toast.
 */
async function settle($: EngineInterface): Promise<void> {
  if (!mem) return
  const before = mem.choices ?? {}
  if (before.pendingModel === undefined && before.pendingEffort === undefined && before.pendingAdvisor === undefined) return
  const now = await $.clock.now()
  const model = await $.session.model().catch(() => undefined)
  await readOffer($)
  const effort = await configuredEffort($, model)
  const saved = await $.settings.read({ key: 'advisorModel' }).catch(() => undefined)
  const advisor = typeof saved === 'string' && saved ? saved : null
  const c = mem.choices ?? {}
  const shown = mem.main.effort
  // A command Claude Code still holds (it runs a queued one when idle) may yet land: none of those is given up.
  const held = new Set((['model', 'effort', 'advisor'] as const).filter(k => asking[k] > 0))
  const verdict = pendingSettled(
    c,
    { modelSetting: c.modelSetting, modelAlias: aliasOf(model), effortSaved: effort, effortShown: typeof shown === 'string' ? shown : undefined, advisor },
    now,
    PENDING_MS,
    held,
  )
  if (verdict.advisorDone) {
    change(s => withChoices(advisorSet(s, advisor === null ? { off: true } : { model: advisor }), { pendingAdvisor: undefined }))
  }
  if (verdict.modelDone) change(s => withChoices(mainChanged(s, { model, effort }), { pendingModel: undefined }))
  const landed = c.pendingEffort
  if (verdict.effortDone) change(s => withChoices(mainChanged(s, { effort: landed }), { pendingEffort: undefined }))
  // Given up: only it, not a later pick of the same switch nor another switch still pending.
  const givenUp = verdict.givenUp
  if (givenUp.length > 0) {
    const w = wordsFor(lang)
    for (const g of givenUp) $.ui.toast(w.notApplied(g.command, g.value))
    change(s => givenUp.reduce((t, g) => unpend(t, g.command, g.value), s))
  }
}

/** The person picked a language: the pane speaks it now, and every session after (the store). */
async function chooseLanguage($: EngineInterface, chosen: Lang): Promise<void> {
  lang = chosen
  await update($, uiState, (u: TreeUi): TreeUi => ({ ...u, lang: chosen, picker: undefined }))
  await $.store.set('language', chosen).catch(() => undefined)
  if (commandName !== undefined) {
    const description = wordsFor(chosen).command.description
    await $.command.register({ name: commandName, description, argumentHint: '[close]' }).catch(() => undefined)
  }
}

// ── the knowledge base page (plan 22) ───────────────────────────────────

/** The skills the page starts, by their names in the plugin (`forge-agent-tree:forge-kb-check`). */
const KB_SKILL: Readonly<Record<KbSkill, string>> = { check: 'forge-kb-check', learn: 'forge-kb-learn', init: 'forge-kb-init', optimize: 'forge-kb-optimize' }
/** While a run the page started waits for its result, the page's facts are read again this often (plan 22 §3). */
const KB_POLL_MS = 10_000
/** The tools whose file a turn may write into the knowledge base (plan 22 §5). */
const KB_WRITERS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit'])
/**
 * The project's folder, as the session started in it (`projectRoot`): a written file is the knowledge base's only under
 * it, and the Token Diet's records and transcripts are keyed by it.
 */
let cwd = ''

/**
 * The session's project folder: its root (`$.session.root()`), which a shell `cd` does not move, else the folder
 * given. A start's `cwd` is where the shell stands then: an options change reloads the mod and starts it again, and
 * after a `cd` into a sub-folder that start named the sub-folder, so the Token Diet read no sessions and put the
 * tools left out back (the live case of 2026-11-30).
 */
async function projectRoot($: EngineInterface, given: string): Promise<string> {
  const root = await $.session.root().catch(() => '')
  return typeof root === 'string' && root !== '' ? root : given
}
/** The page's own start: each boot's (a session's start, a reload's) reads are its own, a lost one's never block it. */
let kbEpoch = 0
/** A read of the page's facts under way, of which start and since when: another waits, unless this one hangs (`KB_READ_MS`). */
let kbReading: { epoch: number; since: number } | undefined
/** A read of the page's facts that has not ended in this long is taken as lost: the next may begin. */
const KB_READ_MS = 30_000
/** When the page's facts were last read. */
let lastKbRead = 0
/** A run the page started waits for its result: the ticker reads the facts every 10 s. */
let kbWaiting = false
/** A turn wrote a knowledge-base file: its end reads the facts again (with the automation on). */
let kbEdited = false
/** A compaction of the main conversation, for the learning on its own (`kbAutoLearn`): its end of turn starts it. */
let learnDue: number | undefined

/** The mod's host over `$.fs` (plan 22 §3): read and list in the project's folder, a file over 4 MiB in ranges. */
function kbHost($: EngineInterface): Host {
  return fsHost({
    read: async path => $.fs.read(await inProject($, path)),
    readRange: async (path, offset, length) => $.fs.read(await inProject($, path), { offset, length }),
    size: async path => (await $.fs.stat(await inProject($, path))).size,
    list: async dir => (await $.fs.list(await inProject($, dir))).map(e => ({ name: e.name, kind: e.kind })),
  })
}

/** A path of the knowledge base under the project's root, never the folder a shell `cd` moved to (`projectPath`). */
async function inProject($: EngineInterface, path: string): Promise<string> {
  return projectPath(cwd || (await projectRoot($, await $.session.cwd().catch(() => ''))), path)
}

/** Whether the automation runs: switched on, with a check that counts (`kbCheck` not `off`; plan 22 §4). */
function kbAutoOn(options: Options): boolean {
  return flagOf(options, 'kbAuto') && kbWayOf(options) !== 'off'
}

/** The check's arguments: `thorough` for its thorough way, `model` where the model counts (`kbCheck`). */
function checkArgsOf(options: Options, thorough: boolean): string {
  return [thorough ? 'thorough' : '', kbWayOf(options) === 'model' ? 'model' : ''].filter(Boolean).join(' ')
}

/**
 * The page's facts, read through `$.fs` and kept in `$.state` from an event (a press, the ticker, a turn's end),
 * never from a drawing. A run whose skill wrote its file is over. `auto`: a read of the automation, which may start
 * a check on its own (`kbAutoModel`).
 */
async function readKb($: EngineInterface, auto = false): Promise<KbFacts | undefined> {
  const epoch = kbEpoch
  const begun = await $.clock.now().catch(() => 0)
  if (kbReading && kbReading.epoch === epoch && begun - kbReading.since < KB_READ_MS) return undefined
  kbReading = { epoch, since: begun }
  try {
    const facts = await kbPage(kbHost($), { live: kbWayOf(current) !== 'off' })
    const now = await $.clock.now()
    // A boot since (a new session's start) owns the page now.
    if (epoch !== kbEpoch) return undefined
    lastKbRead = now
    const after = await update($, kbAtom, (k: TreeKb): TreeKb => kbRead(k, facts, now, mem?.main.costUsd))
    kbWaiting = Object.keys(after.runs ?? {}).length > 0
    if (auto) await autoCheck($, facts).catch(() => undefined)
    return facts
  } catch {
    return undefined
  } finally {
    if (kbReading?.epoch === epoch) kbReading = undefined
  }
}

// ── the Token Diet (plan 33) ─────────────────────────────────────────────

/** A measurement a day at an interactive start, this long after it (the start's own work first). */
const DIET_DAY_MS = 24 * 3600 * 1000
const DIET_DELAY_MS = 30_000
/** A measurement that has run this long is taken as lost, and another may start. */
const DIET_RUN_MS = 10 * 60_000
let dietEpoch = 0
/** The loop sign's windows (plan 33 §4): each agent's last calls, main's under `main`. Lost on a reload, as it may be. */
const loopWindows = new Map<string, Mark[]>()
/** The loop sign watches with the Token Diet and its own switch on. */
const loopsOn = (): boolean => flagOf(current, 'tokenDiet') && flagOf(current, 'dietLoops')
/** Tools are proposed and left out with the Token Diet and its tools part on (plan 33 §5). */
const toolsOn = (): boolean => flagOf(current, 'tokenDiet') && flagOf(current, 'dietTools')
let dietRunning: { epoch: number; since: number } | undefined
let dietDueAt: number | undefined
/**
 * What the person gave back in this process (plan 33 §5): the running session may go without it until Claude Code asks
 * for its tools again (once a turn), so the page shows it from here meanwhile. A reload or a new process asks again.
 */
const givenBack = new Map<string, DietOut>()

/** The store's key of the project's record. */
const dietKey = (): string => `diet:${cwd}`

/** What the person chose for the project's tools (plan 33 §5): left out, kept, and the proposals seen on the page. */
type DietTools = { out: DietOut[]; kept: string[]; seen: string[] }

/** The store's key of the project's tools record (its folder as the session names it). */
const dietToolsKey = (dir: string): string => `diet-tools:${dir}`

/** The project's tools record from the store; an empty one where there is none. */
async function dietToolsOf($: EngineInterface, dir = cwd): Promise<DietTools> {
  const r = (dir ? await $.store.get(dietToolsKey(dir)).catch(() => undefined) : undefined) as Partial<DietTools> | undefined
  return { out: Array.isArray(r?.out) ? r.out : [], kept: Array.isArray(r?.kept) ? r.kept : [], seen: Array.isArray(r?.seen) ? r.seen : [] }
}

/** The last measurement and the tools record, from the store, into the pane's state (at a start). */
async function loadDiet($: EngineInterface): Promise<DietRecord['measure']> {
  const rec = (await $.store.get(dietKey()).catch(() => undefined)) as DietRecord | undefined
  const m = rec?.measure
  const t = await dietToolsOf($)
  await update($, dietAtom, (): TreeDiet => ({ ...(m ? { measure: m } : {}), out: t.out, kept: t.kept, seen: t.seen }))
  return m
}

/** The proposals on the page now count as seen (plan 33 §2): they no longer put `▲` beside `t`. */
async function dietSeen($: EngineInterface): Promise<void> {
  const d = await read($, dietAtom)
  const names = (d.measure?.items ?? []).filter(i => i.proposed).map(i => i.name)
  const t = await dietToolsOf($)
  if (names.every(n => t.seen.includes(n))) return
  const seen = [...new Set([...t.seen, ...names])]
  await $.store.set(dietToolsKey(cwd), { ...t, seen }).catch(() => undefined)
  await update($, dietAtom, (x: TreeDiet): TreeDiet => ({ ...x, seen }))
}

/**
 * A press on the Token Diet page's tools (plan 33 §5): `► leave out` one proposal or one kept (none named: every
 * proposal of the group, not the kept ones, `► leave out all` beside its name), `✕ keep` one (never proposed again),
 * `↺ give back` one left out (kept from then on, so not proposed again; its `► leave out` stays: the live check of
 * 2026-11-28; none named: every one, `↺ give back all`; the user's request of 2026-11-30). Kept in the store for
 * the project; the session's tool list is asked again, which a running conversation takes from its next compaction
 * (it keeps what it declared, so its cache holds), a new session at once. The page is measured again.
 */
async function dietToolPressed($: EngineInterface, act: 'out' | 'keep' | 'back', name: string | undefined, group?: DietGroup): Promise<void> {
  if (!toolsOn() || !cwd) return
  const items = (await read($, dietAtom)).measure?.items ?? []
  const t = await dietToolsOf($)
  let next: DietTools
  if (act === 'out') {
    const kept = (i: { name: string; kept?: true }): boolean => i.kept === true || t.kept.includes(i.name)
    const chosen = items.filter(
      i =>
        !t.out.some(o => o.name === i.name) &&
        (name === undefined ? i.proposed === true && !kept(i) && (group === undefined || i.group === group) : i.name === name && (i.proposed === true || kept(i))),
    )
    if (chosen.length === 0) return
    const names = new Set(chosen.map(i => i.name))
    next = {
      ...t,
      out: [...t.out, ...chosen.map((i): DietOut => ({ name: i.name, group: i.group, tokens: i.tokens, ...(i.tools !== undefined ? { tools: i.tools } : {}) }))],
      kept: t.kept.filter(k => !names.has(k)),
    }
  } else if (name !== undefined) {
    const kept = [...new Set([...t.kept, name])]
    next = act === 'keep' ? { ...t, kept } : { ...t, out: t.out.filter(o => o.name !== name), kept }
    const was = t.out.find(o => o.name === name)
    if (act === 'back' && was) givenBack.set(name, was)
  } else if (act === 'back') {
    if (t.out.length === 0) return
    next = { ...t, out: [], kept: [...new Set([...t.kept, ...t.out.map(o => o.name)])] }
    for (const o of t.out) givenBack.set(o.name, o)
  } else return
  for (const o of next.out) givenBack.delete(o.name)
  await $.store.set(dietToolsKey(cwd), next).catch(() => undefined)
  await update($, dietAtom, (x: TreeDiet): TreeDiet => ({ ...x, out: next.out, kept: next.kept }))
  if (act !== 'keep') $.ui.invalidate('tool.list')
  void measureDiet($).catch(() => undefined)
}

/** Claude Code's folder of this project's transcripts: `CLAUDE_CONFIG_DIR`, else `.claude` in the home folder. */
async function transcriptsDir($: EngineInterface): Promise<string | undefined> {
  const config = await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)
  const home = (await $.env.get('USERPROFILE').catch(() => undefined)) || (await $.env.get('HOME').catch(() => undefined))
  const base = config || (home ? `${home.replace(/[\\/]+$/, '')}/.claude` : undefined)
  return base && cwd ? `${base.replace(/\\/g, '/')}/projects/${projectFolder(cwd)}` : undefined
}

/** `$.fs` as the scan's host: a listing with sizes and times, a range read. */
function dietHost($: EngineInterface): DietHost {
  return {
    list: async dir => (await $.fs.list(dir)).map(e => ({ name: e.name, kind: e.kind, size: e.size, mtimeMs: e.mtimeMs })),
    readRange: (path, offset, length) => $.fs.read(path, { offset, length }),
  }
}

/**
 * The Token Diet's measurement (plan 33 §3): the project's transcripts read on from where the last one stopped, the
 * context's breakdown and the session's tool list (both free and local), measured; kept in the store and in the
 * pane's state. Only with its option on; one at a time.
 */
async function measureDiet($: EngineInterface): Promise<void> {
  if (!flagOf(current, 'tokenDiet')) return
  const epoch = dietEpoch
  const begun = await $.clock.now()
  if (dietRunning && dietRunning.epoch === epoch && begun - dietRunning.since < DIET_RUN_MS) return
  dietRunning = { epoch, since: begun }
  await update($, dietAtom, (d: TreeDiet): TreeDiet => ({ ...d, measuring: true }))
  try {
    const dir = await transcriptsDir($)
    const prev = (await $.store.get(dietKey()).catch(() => undefined)) as DietRecord | undefined
    const rec = dir ? await scanProject(dietHost($), dir, prev) : { sessions: {} }
    const usage = await $.session.usage({ breakdown: 'summary' }).catch(() => undefined)
    // The session's tools. The mod's own call skips its own `tool.list` hook (re-entry, the live check of 2026-11-28),
    // so the ones left out are among them: the measurement leaves them out by the record (plan 33 §5).
    const tools = await $.tool.list().catch(() => [])
    const chose = await dietToolsOf($)
    const now = await $.clock.now()
    if (epoch !== dietEpoch) return
    const measured = measure({
      breakdown: usage?.context.breakdown,
      tools: tools.map(t => ({ name: t.name, mcp: t.mcp })),
      ...usesOf(rec),
      now,
      out: new Set(chose.out.map(o => o.name)),
      kept: new Set(chose.kept),
    })
    // Given back this process, and the session still without it: shown kept, where it belongs (the live check).
    const present = new Set(tools.flatMap(t => (t.mcp ? [t.name, serverOf(t.name)] : [t.name])))
    const m = withGivenBack(measured, [...givenBack.values()].filter(b => chose.kept.includes(b.name)), present)
    await $.store.set(dietKey(), { ...rec, measure: m }).catch(() => undefined)
    await update($, dietAtom, (d: TreeDiet): TreeDiet => ({ ...d, measure: m, out: chose.out, kept: chose.kept, seen: chose.seen }))
    // Measured with its page open: what it proposes is seen.
    if ((await read($, uiState)).view === 'diet') await dietSeen($)
  } finally {
    if (dietRunning?.epoch === epoch) dietRunning = undefined
    await update($, dietAtom, (d: TreeDiet): TreeDiet => ({ ...d, measuring: false })).catch(() => undefined)
  }
}

/**
 * The check on its own (`kbAutoModel`, plan 22 §5): where the automation shows trouble in a state of the knowledge
 * base no check of the mod's has seen (once a state: its hash, kept in the store for the project, so a new session
 * does not run it again). Only in an interactive session; Claude Code runs it when idle. The session's cost before
 * it is kept, so the page can say what it cost.
 */
async function autoCheck($: EngineInterface, facts: KbFacts): Promise<void> {
  if (!interactive || current.kbAutoModel !== true || !kbAutoOn(current)) return
  if (facts.core.files.length === 0 || troubles(facts).length === 0) return
  const key = `kb:auto:${cwd}`
  if ((await $.store.get(key).catch(() => undefined)) === facts.hash) return
  const kb = await read($, kbAtom)
  if (kb.runs?.check) return
  await $.store.set(key, facts.hash).catch(() => undefined)
  const now = await $.clock.now()
  const before = mem?.main.costUsd
  await update($, kbAtom, (k: TreeKb): TreeKb => ({ ...k, auto: { hash: facts.hash, at: now, ...(before !== undefined ? { before } : {}) } }))
  await runSkill($, 'check', checkArgsOf(current, false), true)
}

/**
 * Starts a knowledge-base skill (plan 22 §2.4) through `$.command.run`, exactly as if typed: Claude Code queues it
 * and runs it when idle. The page shows it queued, then started; a skill runs once at a time. Not awaited beyond
 * the asking: the command answers when it runs.
 */
async function runSkill($: EngineInterface, skill: KbSkill, args: string, auto = false): Promise<void> {
  const kb = await read($, kbAtom).catch(() => undefined)
  if (kb?.runs?.[skill]) return
  const now = await $.clock.now()
  await update($, kbAtom, (k: TreeKb): TreeKb => kbAsked(k, skill, args, now, auto))
  kbWaiting = true
  const command = `${PLUGIN}:${KB_SKILL[skill]}`
  void $.command.run({ command, args }).then(
    async () => {
      const at = await $.clock.now()
      await update($, kbAtom, (k: TreeKb): TreeKb => kbStarted(k, skill, at))
      await readKb($)
    },
    async (err: unknown) => {
      await update($, kbAtom, (k: TreeKb): TreeKb => kbDropped(k, skill)).catch(() => undefined)
      // Claude Code's own reason, as it gave it (an unknown name, a Stop, a limit): the live check of plan 32 could
      // not tell why without it.
      const why = (err instanceof Error ? err.message : String(err ?? '')).replace(/\s+/g, ' ').trim().slice(0, 160)
      $.ui.toast(afterStop(err) ? wordsFor(lang).stoppedHint : wordsFor(lang).switchFailed(command, args).replace(/ {2,}/g, ' ') + (why ? ` (${why})` : ''))
    },
  )
}

/**
 * Switches the project's learning mode (plan 22 §2.5): only the highlighted value in the policy's line, the policy
 * backed up under `AI/.kb/` first. The one file the mod writes; a policy whose line it does not know is not written.
 */
/**
 * Sets one of the project's size limits (plan 28): only the two numbers of the policy's line, the policy backed up under
 * `AI/.kb/` first, as the learning's mode is switched. A policy whose line it does not know is not written.
 */
async function switchLimit($: EngineInterface, which: 'core' | 'topic', kb: number): Promise<void> {
  const policy = await kbHost($).read(POLICY)
  if (policy === undefined) return
  const now = limitsOf(policy)
  if (!now.set) return
  const core = which === 'core' ? kb : Math.round(now.core / 1024)
  const topic = which === 'topic' ? kb : Math.round(now.topic / 1024)
  const next = withLimits(policy, core, topic)
  if (next === undefined || next === policy) return
  try {
    await $.fs.write(await inProject($, `AI/.kb/backup-${stamp(new Date(await $.clock.now()))}/${POLICY}`), policy)
    await $.fs.write(await inProject($, POLICY), next)
  } catch (err) {
    $.ui.toast(`${NAME}: ${String(err)}`)
  }
  await readKb($)
}

async function switchMode($: EngineInterface, mode: 'writes' | 'proposes'): Promise<void> {
  const policy = await kbHost($).read(POLICY)
  const next = policy === undefined ? undefined : withLearnMode(policy, mode)
  if (policy === undefined || next === undefined || next === policy) return
  try {
    await $.fs.write(await inProject($, `AI/.kb/backup-${stamp(new Date(await $.clock.now()))}/${POLICY}`), policy)
    await $.fs.write(await inProject($, POLICY), next)
  } catch (err) {
    $.ui.toast(`${NAME}: ${String(err)}`)
  }
  await readKb($)
}

/**
 * The main conversation's turn ended (plan 22 §5): a run that started is over; with the automation on, a turn that
 * wrote a knowledge-base file reads the facts again; after a compaction, the learning on its own starts once.
 */
async function kbTurnEnded($: EngineInterface): Promise<void> {
  const kb = await read($, kbAtom)
  if (Object.values(kb.runs ?? {}).some(r => r?.started !== undefined)) {
    // The facts first: a run whose file changed ends there; the rest end here, a `write` that wrote nothing offering
    // its `► write` again (the live check of plan 32).
    await readKb($)
    await update($, kbAtom, (k: TreeKb): TreeKb => kbTurnDone(k, mem?.main.costUsd))
  }
  if (kbEdited) {
    kbEdited = false
    if (kbAutoOn(current)) await readKb($, true)
  }
  const due = learnDue
  if (due === undefined) return
  learnDue = undefined
  if (!interactive || current.kbAutoLearn !== true) return
  const facts = (await read($, kbAtom)).facts ?? (await readKb($))
  const state = await read($, kbAtom)
  if (!facts || facts.core.files.length === 0 || state.learnedFor === due || state.runs?.learn) return
  await update($, kbAtom, (k: TreeKb): TreeKb => ({ ...k, learnedFor: due }))
  await runSkill($, 'learn', '', true)
}

/**
 * The main conversation compacted (plan 22 §5): with a knowledge base, the learning starts on its own at the end of
 * the turn (`kbAutoLearn`), or the page and the keys row show the hint until the learning runs.
 */
async function kbCompacted($: EngineInterface, now: number): Promise<void> {
  const facts = (await read($, kbAtom)).facts ?? (await readKb($))
  if (!facts || facts.core.files.length === 0) return
  if (current.kbAutoLearn === true) learnDue = now
  else await update($, kbAtom, (k: TreeKb): TreeKb => ({ ...k, compacted: now }))
}

/** The cells a run of parts takes, as the layout counted them. */
function cellsOf(parts: readonly Seg[]): number {
  return parts.reduce((n, seg) => n + width(seg.text), 0)
}

/** A row's parts in runs: a run of parts with one `key` is one Button, the rest plain text. */
function runs(segs: readonly Seg[]): Array<{ key?: string; press?: Press; segs: Seg[] }> {
  const out: Array<{ key?: string; press?: Press; segs: Seg[] }> = []
  for (const seg of segs) {
    const last = out[out.length - 1]
    if (last && last.key !== undefined && last.key === seg.key) last.segs.push(seg)
    else if (seg.press && seg.key !== undefined) out.push({ key: seg.key, press: seg.press, segs: [seg] })
    else if (last && last.key === undefined) last.segs.push(seg)
    else out.push({ segs: [seg] })
  }
  return out
}

function style(seg: Seg): TextProps {
  const props: TextProps = {}
  if (seg.color !== undefined) props.color = seg.color
  if (seg.dim) props.dimColor = true
  if (seg.bold) props.bold = true
  if (seg.bg !== undefined) props.backgroundColor = seg.bg
  return props
}

export const register: Register = (on, options: Options) => {
  current = options
  on('session.start', async ($, e, next) => {
    cwd = await projectRoot($, typeof e.cwd === 'string' ? e.cwd : '')
    const result = await next(e)
    await boot($, e.isInteractive, options).catch(() => undefined)
    // After boot, so its toasts speak the pane's language; not awaited.
    void autoUpdate($, e.isInteractive, options).catch(() => undefined)
    return result
  }).catch(($, e, next) => next(e))

  on('session.end', async ($, e, next) => {
    // Another session takes this one's place: watch for it (see adopt).
    if (e.reason === 'clear' || e.reason === 'resume') {
      watchSwapUntil = (await $.clock.now().catch(() => 0)) + SWAP_WATCH_MS
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.start', ($, e, next) => {
    // `turn.start` carries no origin: on main, the prompt.submit just before it
    // says who woke the turn (plan 19 §6). A turn with none before it is not the person's.
    const byPerson = e.agentId === undefined ? wokeByPerson : undefined
    if (e.agentId === undefined) wokeByPerson = false
    note($, (s, now) => turnStarted(s, e.agentId, e.text, now, byPerson))
    return next(e)
  }).catch(($, e, next) => next(e))

  // A new subagent's requests carry the effort chosen for new subagents: decided
  // from memory, nothing awaited before the request goes on; the agent keeps
  // that level (its pin) whatever is chosen later. A running agent switched in
  // its panel: its model on every request from then on.
  on('turn.step', async function* ($, e, next) {
    const decided = stepEffort(mem?.choices, e.agentId, e.effort)
    const agentId = e.agentId
    const pin = decided.pin
    if (pin !== undefined && agentId !== undefined) change(s => withChoices(s, { pins: { ...(s.choices?.pins ?? {}), [agentId]: pin } }))
    const model = stepModel(mem?.choices, e.agentId, e.model)
    const sent =
      decided.effort !== undefined || model !== undefined
        ? { ...e, ...(decided.effort !== undefined ? { effort: decided.effort as typeof e.effort } : {}), ...(model !== undefined ? { model } : {}) }
        : e
    const result = yield* next(sent)
    try {
      const advisor = (result.serverToolUses ?? [])
        .filter(use => use.name === 'advisor')
        .map(use => ({ startedAt: use.startedAt, endedAt: use.endedAt }))
      const facts = { agentId: e.agentId, model: model !== undefined ? (result.usage?.model ?? model) : e.model, effort: effortText(sent.effort), advisor }
      note($, (s, now) => stepped(s, facts, now), advisor.length > 0)
      // An agent's request with fewer messages than its last: its conversation was compacted (plan 18 §8).
      if (agentId !== undefined) {
        const before = stepMessages.get(agentId)
        stepMessages.set(agentId, e.messageCount)
        if (messagesShrank(before, e.messageCount)) note($, (s, now) => compacted(s, agentId, now))
      }
    } catch {
      // The stream went on whatever the note did.
    }
    return result
  }).catch(async function* ($, e, next) {
    // Replay-safe: hands on what the stream beneath settled to, running nothing twice.
    return yield* next(e)
  })

  on('turn.complete', ($, e, next) => {
    note($, (s, now) => turnCompleted(s, { agentId: e.agentId, reason: e.reason }, now), e.agentId !== undefined)
    // A main turn that reached the API: read the context against the turn before.
    // Then the compaction at a threshold (plan 34): the hint, or the mod's own compaction, at the turn's end.
    if (e.agentId === undefined && e.usage !== undefined) void recordTurn($).then(() => compactCheck($)).catch(() => undefined)
    // The knowledge base page: a run over, the automation's read, the learning after a compaction (plan 22 §5).
    if (e.agentId === undefined) void kbTurnEnded($).catch(() => undefined)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', ($, e, next) => {
    const ran = next(e)
    const input = e as unknown as Readonly<Record<string, unknown>>
    note($, (s, now) => toolCalled(s, e.agentId, String(e.tool), input, now))
    // A knowledge-base file written (plan 22 §5): the turn's end reads the page's facts again. Read after `next`.
    const target = input.file_path ?? input.notebook_path
    if (KB_WRITERS.has(String(e.tool)) && typeof target === 'string' && isKbFile(target, cwd)) kbEdited = true
    // A workflow run: the tool answers at once (it runs in the background) with
    // the run's id, name, description and task id. Read after `next`, unawaited.
    if (String(e.tool) === 'Workflow') {
      const callerId = e.agentId
      const toolUseId = typeof input.tool_use_id === 'string' && input.tool_use_id ? input.tool_use_id : undefined
      void Promise.resolve(ran).then(
        r => {
          const out = (r as { result?: unknown }).result as { status?: string; runId?: string; taskId?: string; workflowName?: string; summary?: string } | undefined
          if (!out || out.status !== 'async_launched' || !out.runId) return
          const facts: RunFacts = { runId: out.runId, name: out.workflowName, about: out.summary, taskId: out.taskId, toolUseId, callerId }
          note($, (st, now) => runLaunched(st, facts, now), true)
        },
        () => undefined,
      )
    }
    // The loop sign (plan 33 §4): the call's result folded into its agent's window (main's under `main`), after `next`,
    // unawaited. Only with the Token Diet and its loop sign on; it only watches.
    if (loopsOn()) {
      const who = e.agentId ?? 'main'
      const agentId = e.agentId
      const tool = String(e.tool)
      void Promise.resolve(ran).then(
        r => {
          const res = r as { isError?: boolean; text?: string }
          const w = pushMark(loopWindows.get(who) ?? [], markOf(tool, input, res.isError === true, typeof res.text === 'string' ? res.text : ''))
          loopWindows.set(who, w)
          const read = readLoop(w)
          const loop = read.level === 'none' ? undefined : { repeat: read.repeat, ...(read.level === 'stuck' ? { stuck: true as const } : {}) }
          note($, st => looped(st, agentId, loop))
        },
        () => undefined,
      )
    }
    // A subagent's call settled (ran, or the person refused it: an error result):
    // whatever waited on the person's answer to it is over (plan 19 §7).
    const callId = typeof input.tool_use_id === 'string' && input.tool_use_id ? input.tool_use_id : undefined
    if (e.agentId !== undefined && callId !== undefined) {
      const over = (): void => answeredOf($, callId)
      void Promise.resolve(ran).then(over, over)
    }
    return ran
  }).catch(($, e, next) => next(e))

  // The Token Diet's tools left out (plan 33 §5): only what the person chose with `► leave out`, read from the store
  // (the raise may come before the session's start); with nothing chosen, or its part off, the very list it got.
  on('tool.list', async ($, e, next) => {
    const listed = await next(e)
    if (listed.value === undefined || !toolsOn()) return listed
    const dir = cwd || (await projectRoot($, await $.session.cwd().catch(() => '')))
    const out = (await dietToolsOf($, dir)).out
    if (out.length === 0) return listed
    const drop = leftOutNames(listed.value, new Set(out.map(o => o.name)))
    return drop.size === 0 ? listed : { ...listed, value: listed.value.filter(t => !drop.has(t.name)) }
  }).catch(($, e, next) => next(e))

  // A subagent's call put to the person (plan 19 §7): the verdict `ask` where a
  // person answers. The list says `running` through the dialog (measured live,
  // 2026-11-23), so the agent shows as waiting from here, after a short grace
  // in which auto mode's classifier may take the ask over. Read after `next`,
  // unawaited; passed on unchanged.
  on('tool.check', ($, e, next) => {
    const verdict = next(e)
    const agentId = e.agentId
    const callId = e.tool_use_id
    if (agentId !== undefined && callId !== undefined && e.approver === 'person') {
      void Promise.resolve(verdict).then(
        r => {
          if (r.decision === 'ask') askedOf(agentId, callId, ticks)
        },
        () => undefined,
      )
    }
    return verdict
  }).catch(($, e, next) => next(e))

  // Auto mode's classifier judges the call: no wait for the person, unless it
  // gives no verdict (`ask`) and the call goes to them after all. Passed on unchanged.
  on('tool.judge', ($, e, next) => {
    const verdict = next(e)
    const agentId = e.agentId
    const callId = e.tool_use_id
    if (agentId !== undefined) {
      judged.add(callId)
      asks.delete(callId)
      if (waitsOn(callId)) note($, (s, now) => answered(s, callId, now))
      void Promise.resolve(verdict).then(
        r => {
          if (r.decision !== 'ask' || !judged.has(callId)) return
          judged.delete(callId)
          askedOf(agentId, callId, ticks - ASK_GRACE_TICKS)
        },
        () => undefined,
      )
    }
    return verdict
  }).catch(($, e, next) => next(e))

  // The call was allowed and runs: the person answered (or nobody had to).
  // `next(e)` first, nothing after it may throw: a second `next(e)` would refuse the call.
  on('tool.run', ($, e, next) => {
    const ran = next(e)
    try {
      const input = e as unknown as Readonly<Record<string, unknown>>
      const callId = typeof input.tool_use_id === 'string' && input.tool_use_id ? input.tool_use_id : undefined
      if (e.agentId !== undefined && callId !== undefined && (asks.has(callId) || judged.has(callId) || waitsOn(callId))) answeredOf($, callId)
    } catch {
      // The call runs whatever became of the tree.
    }
    return ran
  }).catch(($, e, next) => next(e))

  // A workflow run's end: its notification, as the main conversation takes it in
  // (when it goes idle, or into its running turn). Passed on unchanged.
  on('prompt.submit', ($, e, next) => {
    // The person's own prompt (typed, from Remote Control, or -p's), not a
    // command's line nor a hidden one: the main row shows it at once, though one
    // typed while a turn runs starts no turn of its own.
    const own = e.origin?.kind === 'composer' || e.origin?.kind === 'bridge' || e.origin?.kind === 'sdk'
    // Who wakes main's next turn: every wake (a task's notification, a scheduled
    // prompt, another session) comes through here first. A command the person
    // typed counts as theirs: they wait for its answer (plan 19 §6, question 7).
    // One sent while a turn runs goes into it: that turn is theirs from now.
    wokeByPerson = own
    if (own) note($, st => personInTurn(st))
    if (own && e.command === undefined && e.isMeta !== true) {
      const text = e.text
      note($, st => prompted(st, text))
      // The person's new prompt: main's loop sign starts over (plan 33 §4).
      loopWindows.delete('main')
      note($, st => looped(st, undefined, undefined))
    }
    if (e.origin?.kind === 'task-notification') {
      const notices = taskNotices(e.text)
      if (notices.length > 0) note($, (st, now) => notices.reduce((x, n) => runNoticed(x, n, now), st), true)
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  // A new subagent is given the model chosen for new subagents (spawnModel says
  // where a spawn takes one); nothing awaited before the spawn goes on.
  on('agent.spawn', async ($, e, next) => {
    const model = spawnModel(mem?.choices, e)
    const result = await next(model !== undefined ? { ...e, model } : e)
    if (result.agentId !== undefined) {
      const facts: SpawnFacts = {
        agentId: result.agentId,
        parentId: e.parentAgentId,
        description: e.description,
        type: e.subagentType,
        name: e.name ?? result.teammateId,
        model: result.model ?? e.model,
        background: e.background,
        fork: e.fork,
        teammate: e.isTeammate === true,
        workflow: e.workflow !== undefined,
        run: e.workflow?.runId || undefined,
        toolUseId: e.tool_use_id || undefined,
      }
      note($, (s, now) => spawned(s, facts, now), true)
    }
    return result
  }).catch(($, e, next) => next(e))

  on('session.measure', ($, e, next) => {
    const facts = {
      percent: e.context.percent,
      tokens: e.context.tokens,
      window: e.context.window,
      costUsd: e.cost?.usd,
      hasUnknownPrice: e.cost?.hasUnknownPrice === true,
      limits: e.rateLimits.map(r => ({ kind: r.kind, percent: r.percentUsed, resetsAt: r.resetsAt })),
    }
    note($, (s, now) => measured(s, facts, now))
    return next(e)
  }).catch(($, e, next) => next(e))

  // The person's /effort and /model: watched, passed on unchanged, drawn at once.
  // The /effort picker sends no argument: the level is read back from where it
  // was saved, the session model's own entry first.
  on('command.run', { command: 'effort' }, async ($, e, next) => {
    const result = await next(e)
    ran('effort', e.args)
    const model = (await $.session.model().catch(() => undefined)) ?? mem?.main.model
    const effort = effortLevel(e.args) ?? (await configuredEffort($, model))
    if (effort) note($, s => mainChanged(s, { effort }))
    return result
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'advisor' }, async ($, e, next) => {
    const result = await next(e)
    const arg = e.args.trim().toLowerCase()
    // A model it does not take, a word it does not know (`Usage:`): it changed
    // nothing, so the settings say what stands (the review of 2026-11-20).
    const said = typeof result?.text === 'string' ? result.text : ''
    const refused = said !== '' && !LANDED.advisor.test(said) && REFUSED.test(said)
    // `/advisor off`, `/advisor fable`; the picker (no argument) saves to the settings.
    const advisor = refused || !arg ? await advisorSetting($) : arg === 'off' ? { off: true } : { model: arg }
    note($, s => advisorSet(s, advisor))
    return result
  }).catch(($, e, next) => next(e))

  // A new model brings the effort saved for it.
  on('command.run', { command: 'model' }, async ($, e, next) => {
    const result = await next(e)
    ran('model', e.args)
    const model = await $.session.model().catch(() => undefined)
    const effort = model ? await configuredEffort($, model) : undefined
    if (model) note($, s => mainChanged(s, { model, effort }))
    await readOffer($)
    return result
  }).catch(($, e, next) => next(e))

  const failed = () => ({ text: wordsFor(lang).command.failed })
  on('command.run', { command: 'tree' }, async ($, e, next) => (mine('tree') ? treeCommand($, e.args, options) : next(e))).catch(
    ($, e, next) => (next.called ? next(e) : failed()),
  )
  on('command.run', { command: 'forge-tree' }, async ($, e, next) =>
    mine('forge-tree') ? treeCommand($, e.args, options) : next(e),
  ).catch(($, e, next) => (next.called ? next(e) : failed()))

  // The person closes the pane: the line above the prompt takes over.
  on('ui.close', async ($, e, next) => {
    const result = await next(e)
    if (e.id === PANE) {
      // Closed, it draws nothing more: the idle pace stops until it is drawn again.
      shimmering = false
      await paneMoved($)
    }
    return result
  }).catch(($, e, next) => next(e))

  // While the pane is closed, the line above the prompt (bandLine): the context
  // as token-weather draws it, with the pane's own bar, and the agents at work
  // (plan 19 §2). It yields to a survey and to an agent's transcript, as
  // token-weather does.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!bandOn(options) || e.props.hasSurvey || e.props.view.agentId !== undefined) return next(e)
    await read($, paneAtom)
    const panes = await $.ui.panes().catch(() => [])
    if (panes.some(p => p.id === PANE && p.isShown && p.isPlaced)) return next(e)
    const s = await read($, tree)
    const ui = await read($, uiState)
    const f = await read($, frameAtom)
    const look = await read($, lookAtom)
    const line = bandLine(s, e.props.bodyColumns, { frame: f, animate: motionOf(options, look), lang: ui.lang, weatherShown, theme })
    if (line.length === 0) return next(e)
    const { Text } = $.ui.resolve(e)
    return (
      <Text wrap="truncate-end">
        {line.map((part, i) => [
          i > 0 && BAND_GAP,
          <Text {...part.style}>{part.runs?.map(run => <Text {...run.style}>{run.text}</Text>) ?? part.text}</Text>,
        ])}
      </Text>
    )
  }).catch(($, e, next) => next(e))

  // The band as it settled: where token-weather's own row is in it, ours keeps
  // only the agents' part, so the two never say the same twice (plan 19 §2,
  // question 3). The rows pass on as they came: no other plugin's row is
  // touched. A change draws the band again, once.
  on('ui.render', { component: 'AbovePromptList' }, async ($, e, next) => {
    const shown = e.props.rows.some(r => r.plugin !== $.plugin.name && WEATHER_PLUGIN.test(r.plugin))
    if (shown !== weatherShown) {
      weatherShown = shown
      $.ui.invalidate('ui.render')
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Input, Link } = $.ui.resolve(e)
    const s = await read($, tree)
    const ui = await read($, uiState)
    const f = await read($, frameAtom)
    // The theme, reduced motion and the locks as last read: a reload's first drawing too, and a change draws again.
    const look = await read($, lookAtom)
    const notice = await read($, noticeAtom)
    const kb = await read($, kbAtom)
    const diet = await read($, dietAtom)
    const now = await $.clock.now()
    const rows: Row[] = layout(s, ui, {
      kb,
      diet,
      cols: e.props.bodyColumns,
      rows: e.props.scroll.bodyRows,
      placement: e.props.placement,
      now,
      frame: f,
      animate: motionOf(options, look),
      logRows: logRowsOf(options),
      draft: composeValue,
      limits: thresholdsOf(options),
      settings: settingsOf(options, look.locked),
      look: options.hud !== false ? 'hud' : 'classic',
      theme: look.theme,
      ...(look.version ? { version: look.version } : {}),
      ...(notice.at !== undefined ? { lastNotice: notice } : {}),
      ...(bootAt !== undefined ? { bootAt } : {}),
      ...(panelAt !== undefined ? { openedAt: panelAt } : {}),
    })
    shimmering = hasLiveCell(rows)
    // The whole tree fits again (the pane grew, agents folded) while a page was asked
    // for: the ticker forgets the page (plan 13), as a drawing may not write the state.
    // Not while a panel takes the tree's room: the page comes back when it closes.
    pageFits = ui.treeAt !== undefined && ui.view === 'tree' && !ui.picker && ui.compose === undefined && !rows.some(r => r.kind !== 'keys' && r.kind !== 'input' && r.segs.some(x => x.key === 'tree:close'))
    const act = (press: Press) => () => {
      void pressed($, press).catch(() => undefined)
    }
    // A part with an `href` is a link (the repository's, in the help view): a click opens it.
    const texts = (parts: readonly Seg[]) =>
      parts.map(seg =>
        seg.href !== undefined ? (
          <Text {...style(seg)}>
            <Link href={seg.href}>{seg.text}</Link>
          </Text>
        ) : (
          <Text {...style(seg)}>{seg.text}</Text>
        ),
      )
    // The terminal draws the rows as they always were; the cells below are for the other surfaces.
    const onTerminal = e.surface === 'terminal'
    // Off the terminal: whether a run holds one of the pane's signs (a dot, a triangle, an arrow,
    // the radar's braille), and the run with each sign in a Box of its cells. A desktop's
    // monospaced face may lack them, and a sign it lacks keeps its own width (seen live: the
    // header's ◢◤ ◉ pushed it past the frame); a link stays whole.
    const signed = (parts: readonly Seg[]) => parts.some(seg => seg.href === undefined && cellPieces(seg.text).some(piece => piece.cell))
    const celled = (parts: readonly Seg[]) => (
      <Box flexDirection="row">
        {parts.flatMap(seg =>
          seg.href !== undefined
            ? texts([seg])
            : cellPieces(seg.text).map(piece =>
                piece.cell ? (
                  // `relative`: drawn over the text after it, whose plate would hide the part of
                  // a sign wider than its cell (seen live: the advisor's ◆ showed as half of it).
                  <Box width={width(piece.text)} flexShrink={0} position="relative">
                    <Text {...style(seg)}>{piece.text}</Text>
                  </Box>
                ) : (
                  <Text {...style(seg)} wrap="clip">
                    {piece.text}
                  </Text>
                ),
              ),
        )}
      </Box>
    )
    const line = (parts: readonly Seg[]) =>
      onTerminal || !signed(parts) ? <Text wrap="truncate">{texts(parts)}</Text> : celled(parts)
    // A part to press. The terminal draws a plain Button as its text alone. A desktop draws its
    // native button, its label in its own, larger type and padded (seen live, 2026-12-03): in the
    // flow it pushes the rest of the row off the cells, in a Box of the text's cells it cuts the
    // text, floating it runs past the frame. So there the text is the row's own, on its cells
    // (`clip`: a sign a little wider than its cell loses a sliver, never letters to an ellipsis),
    // and a Button of blank cells lies over it, cut to them: the press and the hover only. The
    // Button itself gets room to spare, or it shortens its blank label with an ellipsis, which
    // showed as three dots under the text.
    const pressable = (key: string, press: Press, parts: readonly Seg[]) => {
      if (onTerminal) {
        return (
          <Button key={key} plain onPress={act(press)}>
            {texts(parts)}
          </Button>
        )
      }
      const cells = cellsOf(parts)
      const said = parts.map(seg => seg.text).join('').replace(/\s+/g, ' ').trim()
      return (
        <Box width={cells} height={1} flexShrink={0}>
          {signed(parts) ? celled(parts) : <Text wrap="clip">{texts(parts)}</Text>}
          <Box position="absolute" top={0} left={0} width={cells} height={1} overflow="hidden">
            <Box width={cells * 2 + 8} flexShrink={0}>
              <Button key={key} label={said === '' ? key : said} plain onPress={act(press)}>
                {' '.repeat(cells)}
              </Button>
            </Box>
          </Box>
        </Box>
      )
    }
    // `mono`: the layout counts in monospaced cells; a desktop draws in its own face without it (the terminal ignores it).
    return (
      <Box flexDirection="column" mono>
        {rows.map(row => {
          // A line the field above draws.
          if (row.kind === 'text' && row.covered) return null
          // The message field under the panel's frame, the pane's width, as many
          // lines tall as the row says, its label before it.
          if (row.kind === 'input') {
            const agentId = row.agentId
            return (
              <Box flexDirection="row">
                <Input
                  key={row.key}
                  label={row.label}
                  rows={row.lines}
                  // Blank, the field's width: the engine sizes the field's
                  // clickable box to what it shows, and an empty field with
                  // no placeholder is no cells wide (the hint is in the frame).
                  placeholder={' '.repeat(row.placeholder)}
                  // No word for Enter beside the field (the user's request): the engine still draws its ⏎ while the field has focus.
                  submitLabel=""
                  {...(row.value !== undefined ? { value: row.value } : {})}
                  autoFocus
                  onInput={value => {
                    keepDraft(agentId, value)
                  }}
                  onSubmit={value => {
                    void sendMessage($, agentId, value).catch(() => undefined)
                  }}
                />
              </Box>
            )
          }
          if (row.kind === 'keys') {
            // A desktop's native buttons make the row wider than the terminal's: a key that does
            // not fit goes whole to the next line there, rather than squeezing a word in two.
            return (
              <Box flexDirection="row" columnGap={2} {...(onTerminal ? {} : { flexWrap: 'wrap' as const })}>
                {row.items.map(item =>
                  isButton(item) ? (
                    <Button key={item.key} plain hotkey={item.hotkey} label={item.label} onPress={act(item.press)} />
                  ) : item.color !== undefined ? (
                    <Text color={item.color}>{item.text}</Text>
                  ) : (
                    <Text dimColor>{item.text}</Text>
                  ),
                )}
              </Box>
            )
          }
          if (row.kind === 'press') return pressable(row.key, row.press, row.segs)
          // A row of text with a part to press (the language sign, a choice): its runs side by side.
          if (row.segs.some(seg => seg.press !== undefined)) {
            return (
              <Box flexDirection="row">
                {runs(row.segs).map(run =>
                  run.press !== undefined && run.key !== undefined ? pressable(run.key, run.press, run.segs) : line(run.segs),
                )}
              </Box>
            )
          }
          return line(row.segs)
        })}
      </Box>
    )
  }).catch(($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text dimColor>{wordsFor(lang).command.drawFailed}</Text>
  })
}
