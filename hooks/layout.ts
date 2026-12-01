// The pane as data: rows of styled segments sized to the pane's columns and
// chosen to fit its rows. No engine access, so every width is tested alone.
import type { DietGroup, HelpPage, KbFacts, KbSkill, Lang, LogEntry, PickerId, TreeAgent, TreeChoices, TreeDiet, TreeKb, TreeNotice, TreeRun, TreeState, TreeUi, TreeView } from '../types'
import {
  FAMILY_COLOR,
  NAME_COLORS,
  PULSE_COLOR,
  TIME_COLOR,
  TITLE_COLOR,
  TITLE_TEXT,
  TRUNK_COLOR,
  ago,
  at,
  bar,
  brighter,
  runLight,
  clock,
  clusters,
  cost,
  cut,
  duration,
  EFFORT_LEVELS,
  EMOJI_ROOM,
  age,
  effortName,
  effortShort,
  kilobytes,
  LIMIT_THRESHOLDS,
  limitColor,
  modelColor,
  modelName,
  padStartCells,
  percent,
  seconds,
  spark,
  tokenDelta,
  tokens,
  tokensFine,
  until,
  weatherFor,
  windowSize,
  width,
} from './format'
import { anyActive, compactPending, compactable, isActive, isEnded, isMember, runEnded, runFailed, runOf, runTally, stepModel, whoOf } from './model'
import type { LimitThresholds, ThemeKind } from './format'
import { LANGS, wordsFor } from './words'
import type { CompactOption, KbCheckWay, KbOption, OptionField, PageOption, Words } from './words'
import { SOUND_EVENTS, SOUND_OPTION } from './sounds'
import { COMPACT_AT, COMPACT_CEILING, COMPACT_STEPS, compactHinting, compactLocal, compactPoint, compactSaving, compactValues } from './compact'
import type { CompactField } from './compact'
import type { SoundEvent } from './sounds'
import { NOTICE_EVENTS, NOTICE_GAPS, NOTICE_GAP_S, NOTICE_OPTION } from './notices'
import type { NoticeEvent } from './notices'
import { RADAR, skin } from './hud'
import { LIMIT_BOUNDS, LIMIT_STEP } from './kb/limits'
import { actedOn, limitsOfFacts, troubles } from './kb/page'
import { fullEstimate } from './kb/optimize'
import { MIN_MEASURE } from './diet/tools'

export type Seg = {
  text: string
  color?: string
  dim?: boolean
  bold?: boolean
  /** The light cell running along a bar: the pane keeps redrawing while one is drawn. */
  live?: true
  /**
   * A part that can be pressed, inside a row of text: the language sign, a
   * choice in a panel. Neighbouring parts with the same `key` are one Button.
   */
  press?: Press
  key?: string
  /** A link: drawn as the surface's `Link` (a terminal's OSC 8 span), the text its label. */
  href?: string
  /** The cells' background (the Forge HUD's navy plate, a lit key). */
  bg?: string
  /** What the part is, for the Forge HUD skin (`hud.ts`): it draws each kind its own way. */
  part?: SegPart
  /** A bar's share (0 to 1), on each of its parts: the HUD draws the bar as LED segments. */
  fill?: number
  /** A bar's color on its unlit rest: an empty bar keeps its color in the HUD (the classic look draws the rest dim). */
  hue?: string
  /** A name inside the text (an agent's, in a panel's title) that keeps its case where the HUD writes the rest in capitals. */
  keep?: string
}

/** The kinds of part the HUD skin draws its own way. */
export type SegPart =
  | 'label'
  | 'bar'
  | 'barRest'
  | 'guide'
  | 'name'
  | 'prompt'
  | 'picked'
  | 'title'
  | 'heading'
  /** An agent's state sign: the HUD flashes it when the agent ends, blinks it while it waits. */
  | 'sign'
  /** The advisor's `◆` in the header: the HUD lights it at a call. */
  | 'advisor'
  /** The empty tree's `◌`: the HUD blinks it beside the radar. */
  | 'blink'
  /** What the HUD itself draws as the frame's lines (a rail, a bracket, the title's rule): the scan line lights them. */
  | 'rail'
  | 'frame'
  | 'rule'
  /** The title's status lamp and its word; the main row's core `⬢`. */
  | 'lamp'
  | 'core'

/**
 * Where a rail stands (an empty row or a separator in the classic look, a
 * labelled line in the HUD's): the group it opens, what it tells on its
 * right, whether it closes the frame.
 */
export type Rail = { label?: 'core' | 'limits' | 'crew' | 'log'; info?: 'agents' | 'clock'; close?: true }

/** What a row is, for the HUD skin. */
export type RowTags = {
  role?: 'title' | 'rail' | 'main' | 'frame-top' | 'frame-side' | 'frame-bottom' | 'log' | 'about' | 'radar'
  rail?: Rail
  /** A log row's time as the pane learnt of it (`seen`, else when it happened): the HUD types a fresh one in. */
  at?: number
  /** The agent an agent's first row is: the HUD plays its events (it starts, ends, fails, waits). */
  agent?: string
  /** The workflow run a run's row or its description is: the HUD draws its squad bar. */
  run?: string
}

export type Press =
  | { kind: 'agent'; id: string }
  | { kind: 'main' }
  | { kind: 'finished' }
  | { kind: 'log' }
  | { kind: 'help' }
  /** Opens a choice panel, or closes it when it is the one open; `agentId` for a running agent's. */
  | { kind: 'picker'; id: PickerId; agentId?: string }
  /** Picks a value in a choice panel; the panel closes. */
  | { kind: 'choose'; id: PickerId; value: string }
  /** Closes the open choice panel, choosing nothing. */
  | { kind: 'close' }
  /** Opens the message panel for an agent at the pane's foot, or closes it when it is the one open. */
  | { kind: 'compose'; agentId: string }
  /** Opens a workflow run's row to show all of its agents, or closes it. */
  | { kind: 'run'; id: string }
  /** Opens the options page, or goes back from it. */
  | { kind: 'options' }
  /** Sets one of the mod's options (as `/config` does). */
  | { kind: 'option'; field: OptionField; value: boolean | number | string }
  /** Opens the sounds page from the options page, or goes back from it. */
  | { kind: 'sounds' }
  /** Plays an event's sound now, to hear it (the sounds page's `►`). */
  | { kind: 'testSound'; event: SoundEvent }
  /** Opens the notifications page from the options page, or goes back from it. */
  | { kind: 'notices' }
  /** Sends an event's notification now, to see it (the notifications page's `►`). */
  | { kind: 'testNotice'; event: NoticeEvent }
  /**
   * The whole tree a page at a time from this row (`+ n more`, `▲`, `▼`); none
   * goes back to the rows that matter most (`×`). `focus`: the button the focus
   * ring goes to after it, as the redraw hands out new handles (plan 19 §3).
   */
  | { kind: 'treeAt'; at?: number; focus?: string }
  /** A help or a page taller than the pane from this row (plan 27); `focus` as the tree's. */
  | { kind: 'pageAt'; at: number; focus?: string }
  /** Opens the optimizations page (plan 22), or goes back from it, and from the knowledge base page to it. */
  | { kind: 'optimize' }
  /** Opens the knowledge base page from the optimizations page. */
  | { kind: 'knowledge' }
  /** Opens the Token Diet page from the optimizations page (plan 33), or goes back to it. */
  | { kind: 'diet' }
  /**
   * The Token Diet's tools (plan 33 §5): `out` leaves a proposal out (none named: every proposal), `keep` keeps one
   * (never proposed again), `back` gives one left out back. Without a name: `out` every proposal of `group` (`► leave
   * out all` beside its name), `back` every one left out (`↺ give back all`; the user's request of 2026-11-30).
   */
  | { kind: 'dietTool'; act: 'out' | 'keep' | 'back'; name?: string; group?: DietGroup }
  /** Opens the compaction's settings page from the optimizations page (plan 34), or goes back to it. */
  | { kind: 'compactPage' }
  /** Which compaction settings rule in this session (plan 34 §12): the global ones, or the session's own. */
  | { kind: 'compactProfile'; value: 'global' | 'local' }
  /** Sets the ruling compaction profile's value (plan 34 §12); the global one's goes into /config too. */
  | { kind: 'compactSet'; field: CompactField; value: boolean | number }
  /** Starts a knowledge-base skill (plan 22 §2.4), with its arguments: `thorough`, `propose`, `write`. */
  | { kind: 'kbRun'; skill: KbSkill; args: string }
  /** Switches the project's learning mode in its policy (plan 22 §2.5). */
  | { kind: 'kbMode'; mode: 'writes' | 'proposes' }
  /** Sets one of the project's size limits in its policy's line, in KB (plan 28): the knowledge base page's rows. */
  | { kind: 'kbLimit'; which: 'core' | 'topic'; kb: number }

export type KeyButton = { key: string; hotkey: string; label: string; press: Press }
/** A word in the keys row (a hint, dim), or a sign in its own color (the knowledge base's `▲` beside `t`, plan 22 §5). */
export type KeyItem = { text: string; color?: string } | KeyButton

export type Row =
  /** `covered`: a line a field above draws (its second): the row holds its edges for measuring, nothing more is drawn for it. */
  | ({ kind: 'text'; segs: Seg[]; covered?: true } & RowTags)
  | ({ kind: 'press'; key: string; press: Press; segs: Seg[] } & RowTags)
  | { kind: 'keys'; items: KeyItem[] }
  /**
   * A text field (the message panel's) between the frame's edges: `segs` are
   * the edges with the field's room between them as spaces, so the row is
   * measured and drawn as text where no field can be; `agentId` is whom it
   * writes to.
   */
  | { kind: 'input'; key: string; agentId: string; value?: string; label: string; lines: number; room: number; placeholder: number; segs: Seg[] }

export type Mode = 'narrow' | 'normal' | 'wide'

export type LayoutOptions = {
  cols: number
  /** The rows the pane's body shows; undefined draws everything. */
  rows?: number
  placement?: string
  now: number
  frame: number
  animate: boolean
  /** How many log rows the normal and wide views show (the narrow one at most one); 0 hides the log. Five by default. */
  logRows?: number
  /** Where the limit bars turn yellow and red; 50% and 80% by default. */
  limits?: LimitThresholds
  /** What the person had typed into the message panel, given back when it opens again. */
  draft?: string
  /** The mod's options as in effect, for the options page; their defaults when absent. */
  settings?: Settings
  /** The look: the Forge HUD (plan 08) or the classic one (the default here, so the classic rules stay tested as they were). */
  look?: Look
  /** Claude Code's theme as the HUD reads it: its own colors on a dark one, the named ones on a light or an ANSI one. */
  theme?: ThemeKind
  /** When the HUD's boot sequence started (the pane's first opening in the process); none, no boot. */
  bootAt?: number
  /** When a panel last opened: the HUD unfolds it. */
  openedAt?: number
  /** Whether the empty tree gets the HUD's radar: decided by `layout`, where nothing else has to give way for it. */
  radar?: boolean
  /** The mod's own version, from its manifest: the help shows it. */
  version?: string
  /** What came of the last notification (plan 14): the notifications page shows it under its heading. */
  lastNotice?: TreeNotice
  /** The knowledge base page's state (plan 22): its facts, the runs it started, its approvals and hints. */
  kb?: TreeKb
  /** The Token Diet's state (plan 33): its last measurement, and whether one runs. */
  diet?: TreeDiet
}

export type Look = 'hud' | 'classic'
export type { ThemeKind } from './format'

/**
 * Claude Code's theme setting as the HUD reads it: `light`, `light-daltonized`
 * and `light-ansi` are light (the effects keep to named colors there, dark on
 * a light ground), `dark-ansi` is ANSI, the rest dark.
 */
export function themeKind(name: unknown): ThemeKind {
  const t = typeof name === 'string' ? name.toLowerCase() : ''
  return t.startsWith('light') ? 'light' : t.includes('ansi') ? 'ansi' : 'dark'
}

/** The mod's options as in effect, and which of them a policy locks (shown with no buttons). */
export type Settings = { values: Record<OptionField, boolean | number | string>; locked?: readonly OptionField[] }

/** The options' defaults, as plugin.json declares them. */
export const DEFAULT_SETTINGS: Settings['values'] = {
  openOnStart: true,
  animate: true,
  hud: true,
  columns: 56,
  logRows: 5,
  limitWarnAt: 60,
  limitAlertAt: 90,
  bandLine: true,
  // The sounds (plan 09; the user's defaults of 2026-11-20): on together, each event on but the advisor's call and a new agent's.
  sound: true,
  advisorSound: false,
  soundSpawn: false,
  soundDone: true,
  soundFailed: true,
  soundWaiting: true,
  soundTurn: true,
  soundAlert: true,
  // The compaction's hint (plan 34; the user's request of 2026-11-29: a sound, on by default).
  soundCompact: true,
  soundBoot: true,
  // The notifications (plan 12; the user's defaults of 2026-11-20): on together, every event on.
  notify: true,
  notifyWaiting: true,
  notifyFailed: true,
  notifyRun: true,
  notifyTurn: true,
  notifyAlert: true,
  // One kind at most this often, in seconds (plan 19 §4; the user's default of 2026-11-23).
  noticeGap: NOTICE_GAP_S,
  autoUpdate: true,
  // The knowledge base (plan 22 §4): the check by the skill's script; the automation on, with its timer at 10 minutes
  // (the user's request of 2026-11-24: it only reads); the model's runs off.
  kbCheck: 'script',
  kbAuto: true,
  kbAutoMinutes: 10,
  kbAutoModel: false,
  kbAutoLearn: false,
  // The Token Diet (plan 33): it only measures, from local files, so it is on; its loop sign only watches; its tools
  // part only proposes, and leaves a tool out on a press alone.
  tokenDiet: true,
  dietLoops: true,
  dietTools: true,
  // The compaction at a threshold (plan 34, the user's decisions of 2026-11-29): at 50%, its toast on; the mod
  // compacts on its own unless the person turns it off (the user's decision of 2026-11-30, 0.2.1).
  compactAt: COMPACT_AT,
  compactAuto: true,
  compactToast: true,
}

/** The compaction settings page's options (plan 34), in its order; its sound is the sounds page's `soundCompact`. */
export const COMPACT_OPTIONS: readonly CompactOption[] = ['compactAt', 'compactAuto', 'compactToast']

/** The knowledge base page's options, in its order (plan 22 §4). */
export const KB_OPTIONS: readonly KbOption[] = ['kbCheck', 'kbAuto', 'kbAutoMinutes', 'kbAutoModel', 'kbAutoLearn']
/** How the check counts (`kbCheck`). */
export const KB_WAYS: readonly KbCheckWay[] = ['script', 'model', 'off']
/** The timer's steps in minutes (`kbAutoMinutes`; 0 is off). */
export const KB_MINUTES: readonly number[] = [0, 5, 10, 30]

/** The options page's rows, in this order: the sounds page's row after `sound`, the notifications page's after `notify`, the language last. */
export const OPTION_ORDER: readonly PageOption[] = ['openOnStart', 'animate', 'hud', 'columns', 'logRows', 'limitWarnAt', 'limitAlertAt', 'bandLine', 'sound', 'notify', 'autoUpdate']

/** Every option of the mod: the options page's, the sounds page's and the notifications page's (its events, then the gap). */
export const OPTION_FIELDS: readonly OptionField[] = [...OPTION_ORDER, ...SOUND_EVENTS.map(e => SOUND_OPTION[e]), ...NOTICE_EVENTS.map(e => NOTICE_OPTION[e]), 'noticeGap', ...KB_OPTIONS, 'tokenDiet', 'dietLoops', 'dietTools', ...COMPACT_OPTIONS]

export const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'] as const
/** The mod's repository, shown in the help view. */
export const REPO_URL = 'https://github.com/JZO001/forge-agent-tree'
export const KEY_GAP = 2
/** The log rows a view shows by default; the narrow one never more than one. */
const LOG_ROWS = 5
/** A flexible part is cut down to this before the right side is dropped. */
const MIN_FLEX = 6
/** In a short pane the header gives way first, so the tree keeps this many rows. */
const MIN_TREE = 4
/** A bar's fill this long or longer gets the light that runs along it. */
const SHIMMER_MIN = 3
/** Frames the trunk's pulse rests at the bottom before it starts again from `main`. */
const PULSE_REST = 3

type Part = Seg & { flex?: boolean }
/**
 * How much of each agent a short pane keeps: 0 everything; 1 no command lines;
 * 2 the status line only for waiting and failed agents; 3 one line an agent.
 */
type Detail = 0 | 1 | 2 | 3

export function modeOf(cols: number): Mode {
  if (cols < 44) return 'narrow'
  return cols >= 72 ? 'wide' : 'normal'
}

/** Whether a drawn pane holds a light running along a bar, so the ticker keeps it moving while idle. */
export function hasLiveCell(rows: readonly Row[]): boolean {
  return rows.some(r => r.kind !== 'keys' && r.segs.some(s => s.live === true))
}

export function isButton(item: KeyItem): item is KeyButton {
  return 'hotkey' in item
}

/** The cells a row takes; a hotkey Button draws as `f: label`. */
export function rowWidth(row: Row): number {
  if (row.kind === 'keys') {
    return row.items.reduce(
      (w, item, i) => w + (i > 0 ? KEY_GAP : 0) + (isButton(item) ? width(item.hotkey) + 2 + width(item.label) : width(item.text)),
      0,
    )
  }
  return sum(row.segs)
}

function sum(parts: readonly Seg[]): number {
  return parts.reduce((n, p) => n + width(p.text), 0)
}

function plain(p: Part): Seg {
  const seg: Seg = { text: p.text }
  if (p.color !== undefined) seg.color = p.color
  if (p.dim) seg.dim = true
  if (p.bold) seg.bold = true
  if (p.live) seg.live = true
  if (p.press) seg.press = p.press
  if (p.key !== undefined) seg.key = p.key
  if (p.href !== undefined) seg.href = p.href
  if (p.bg !== undefined) seg.bg = p.bg
  if (p.part !== undefined) seg.part = p.part
  if (p.fill !== undefined) seg.fill = p.fill
  if (p.hue !== undefined) seg.hue = p.hue
  if (p.keep !== undefined) seg.keep = p.keep
  return seg
}

function attempt(left: readonly Part[], right: readonly Part[], cols: number): Part[] | undefined {
  const rightCells = right.length > 0 ? sum(right) + 1 : 0
  const at = left.findIndex(p => p.flex)
  const room = cols - rightCells - sum(left.filter(p => !p.flex))
  if (at < 0) return room >= 0 ? [...left] : undefined
  const flex = left[at]!
  const cells = width(flex.text)
  if (cells <= room) return [...left]
  if (room < Math.min(cells, MIN_FLEX)) return undefined
  const out = [...left]
  out[at] = { ...flex, text: cut(flex.text, room) }
  return out
}

function hardCut(parts: readonly Part[], cols: number): Part[] {
  const out: Part[] = []
  let used = 0
  for (const p of parts) {
    const cells = width(p.text)
    if (used + cells <= cols) {
      out.push(p)
      used += cells
      continue
    }
    if (cols - used > 0) out.push({ ...p, text: cut(p.text, cols - used) })
    break
  }
  return out
}

/**
 * `left … right` on `cols` cells: the flexible part is cut first, then the
 * right side dropped, then the left cut hard. `pad` fills the row, so a
 * focused row is highlighted across the pane.
 */
export function fit(left: readonly Part[], right: readonly Part[], cols: number, pad = false): Seg[] {
  let l = attempt(left, right, cols)
  let r: readonly Part[] = right
  if (!l) {
    r = []
    l = attempt(left, [], cols) ?? hardCut(left, cols)
  }
  const gap = cols - sum(l) - sum(r)
  const segs = l.map(plain)
  if (r.length > 0) segs.push({ text: ' '.repeat(Math.max(1, gap)) }, ...r.map(plain))
  else if (pad && gap > 0) segs.push({ text: ' '.repeat(gap) })
  return segs.filter(s => s.text.length > 0)
}

function text(segs: Seg[]): Row {
  return { kind: 'text', segs }
}

/** A separator: a dim line in the classic look, a rail in the HUD's (`rail` says which). */
function sep(cols: number, rail: Rail = {}): Row {
  return { kind: 'text', segs: [{ text: '─'.repeat(cols), dim: true }], role: 'rail', rail }
}

function spin(o: LayoutOptions): string {
  return o.animate ? SPINNER[o.frame % SPINNER.length]! : '●'
}

// ── header ──────────────────────────────────────────────────────────────

/** The first right side that fits beside `left`, or none. */
function firstFit(left: readonly Part[], candidates: readonly (readonly Part[])[], cols: number): Part[] {
  for (const right of candidates) {
    if (right.length === 0 || sum(left) + 1 + sum(right) <= cols) return [...right]
  }
  return []
}

/**
 * A bar's parts in `color`: with motion on (`motion`, the frame; idle too)
 * and a fill of at least three cells, one cell of the fill, lit (`runLight`:
 * a very light shade of the bar's hue), runs along it from left to right, its
 * last part cell too, then starts again at the left (never right to left: the
 * user's rule); the rest of the bar dim.
 */
function barParts(fraction: number, cells: number, color: string | undefined, motion: number | undefined, theme?: ThemeKind): Part[] {
  const b = bar(fraction, cells)
  const full = b.fill.replace(/[^█]/g, '').length
  const tail = b.fill.slice(full)
  const parts: Part[] = []
  // Each part says it is a bar and its share, so the HUD can draw it as LED segments.
  const tag: Partial<Part> = { part: 'bar', fill: Math.max(0, Math.min(1, fraction)) }
  // The light walks the whole fill, the part cell at its end too (the user's request of 2026-11-27: it skipped it).
  const at = motion !== undefined && full >= SHIMMER_MIN ? motion % (full + (tail ? 1 : 0)) : -1
  const lit: Partial<Part> = { color: runLight(color, theme), live: true }
  if (at >= 0 && at < full) {
    parts.push({ text: '█'.repeat(at), color, ...tag }, { text: '█', ...lit, ...tag }, { text: '█'.repeat(full - at - 1), color, ...tag })
  } else {
    parts.push({ text: '█'.repeat(full), color, ...tag })
  }
  parts.push({ text: tail, color, ...tag, ...(at === full ? lit : {}) }, { text: b.rest, dim: true, ...tag, part: 'barRest', ...(color ? { hue: color } : {}) })
  return parts.filter(p => p.text.length > 0)
}

/**
 * The context row: the weather sign, bar and share, then as token-weather
 * shows them the tokens over the window and the change over the last turn.
 * What does not fit goes in that order from the end: `last turn`, the change,
 * the tokens. Absent while the window's fill is unknown.
 */
function contextRow(s: TreeState, mode: Mode, cols: number, motion: number | undefined, w: Words, gauge: Gauge, now: number, theme: ThemeKind | undefined): Seg[] | undefined {
  const p = s.main.contextPercent
  if (p === undefined) return undefined
  const { icon, color } = weatherFor(p)
  const guess = s.main.contextEstimated === true
  // The weather sign right before the bar; the room up to the column where the
  // limit bars start goes between `ctx` and the sign (the user's request).
  const lead = Math.max(1, gauge.ctxAt - width(CTX_LABEL) - width(icon) - 1)
  // The compaction's `▾` right before the share it lowers (plan 26): it opens its panel; while one the pane asked for
  // waits or runs, it stays, dim, and opens nothing. The shares' column has a cell for it (`gaugeOf`).
  const pending = compactPending(s, now)
  const share = percent(p, guess).trim()
  // The compaction's hint (plan 34 §2.2): the `▾` pulses, as the next step's pulse does, until a compaction; its words
  // are the optimizations page's Context row and the toast.
  const lit = compactHinting(s, pending) && motion !== undefined && Math.floor(motion / 4) % 2 === 0
  const hintLook: Partial<Part> = compactHinting(s, pending) ? { bold: true, ...(motion !== undefined ? { live: true as const } : {}) } : {}
  const sign: Part[] = !compactable(s)
    ? []
    : pending
      ? [{ text: '▾', dim: true }]
      : [{ text: '▾', color: lit ? (theme === 'light' ? 'blue' : PULSE_COLOR) : TITLE_COLOR, ...hintLook, press: { kind: 'picker', id: 'compact' }, key: 'picker:compact' }]
  const shareParts: Part[] =
    sign.length > 0
      ? [{ text: ' '.repeat(Math.max(1, (gauge.share ?? share.length + 2) - share.length - 1)) }, ...sign, { text: share, color, bold: true, ...(pending ? {} : { press: sign[0]!.press, key: sign[0]!.key }) }]
      : [{ text: gauge.share === undefined ? percent(p, guess) : share.padStart(gauge.share), color, bold: true }]
  const left: Part[] = [
    { text: CTX_LABEL, dim: true, part: 'label' },
    { text: ' '.repeat(lead) },
    { text: `${icon} `, color },
    ...barParts(p / 100, mode === 'narrow' ? 6 : mode === 'wide' ? 20 : 10, color, motion, theme),
    ...shareParts,
  ]
  const candidates: Part[][] = []
  if (pending) {
    // A compaction the pane asked for (plan 26): waiting while a turn runs (`‖` yellow), then running (the spinner in
    // the session model's color, moving with the motion), in the token count's place.
    candidates.push(
      s.main.isBusy
        ? [{ text: '‖', color: 'warning' }, { text: ` ${w.kb.queued}` }]
        : [{ text: motion !== undefined ? SPINNER[motion % SPINNER.length]! : '◌', color: modelColor(s.main.model), ...(motion !== undefined ? { live: true as const } : {}) }, { text: ` ${w.compact.running}` }],
    )
  } else {
    const used = s.main.contextTokens
    const window = s.main.contextWindow
    const amount: Part | undefined =
      used !== undefined && window ? { text: `${guess ? '~' : ''}${tokensFine(used)} / ${windowSize(window)}` } : undefined
    const delta = !guess && s.main.turnDelta !== undefined ? tokenDelta(s.main.turnDelta) : undefined
    if (amount && delta) {
      candidates.push([amount, { text: '  ' }, { text: `${delta} ${w.lastTurn}`, dim: true }])
      candidates.push([amount, { text: '  ' }, { text: delta, dim: true }])
    }
    if (amount) candidates.push([amount])
  }
  candidates.push([])
  return fit(left, firstFit(left, candidates, cols), cols)
}

/**
 * The main model and effort, each led by a `▾` that opens its panel
 * (`▾Opus 5.5`, `▾xhigh`), as the language sign is (`▾en`); a change the pane
 * asked for shows as `→ Sonnet` until it has taken effect. A model a policy
 * locks has no `▾`. The cost on the right, as fits.
 */
function modelRow(s: TreeState, cols: number, w: Words): Seg[] {
  const model = modelName(s.main.model)
  const color = modelColor(s.main.model)
  const effort = effortName(s.main.effort)
  const c = s.choices ?? {}
  const modelSign: Partial<Part> = c.modelLocked ? {} : { press: { kind: 'picker', id: 'model' }, key: 'picker:model' }
  const effortSign: Partial<Part> = { press: { kind: 'picker', id: 'effort' }, key: 'picker:effort' }
  const left: Part[] = [{ text: '● ', color }]
  if (!c.modelLocked) left.push({ text: '▾', color: TITLE_COLOR, ...modelSign })
  left.push({ text: model?.long ?? 'main', color, bold: true, ...modelSign })
  if (c.pendingModel) left.push({ text: ` → ${modelChoiceLabel(c.pendingModel, w)}`, color: TITLE_COLOR, ...modelSign })
  left.push({ text: ' · ', dim: true }, { text: '▾', color: TITLE_COLOR, ...effortSign })
  left.push(effort ? { text: effort, ...effortSign } : { text: w.effortWord, dim: true, ...effortSign })
  if (c.pendingEffort) left.push({ text: ` → ${effortName(c.pendingEffort) ?? c.pendingEffort}`, color: TITLE_COLOR, ...effortSign })
  const spent = cost(s.main.costUsd, s.main.hasUnknownPrice)
  return fit(left, firstFit(left, [spent ? [{ text: spent, dim: true }] : [], []], cols), cols)
}

const MODEL_NAMES: Readonly<Record<string, string>> = { opus: 'Opus', sonnet: 'Sonnet', haiku: 'Haiku', fable: 'Fable', best: 'Best', opusplan: 'Opus Plan' }

/** How a model panel names a `/model` alias: `Opus`, `Sonnet 1M`, `Opus Plan`, `Default`. */
export function modelChoiceLabel(alias: string, w: Words): string {
  if (alias === 'default') return w.defaultModel
  const m = /^([a-z]+)(\[1m\])?$/.exec(alias)
  if (!m) return alias
  return `${MODEL_NAMES[m[1]!] ?? alias}${m[2] ? ' 1M' : ''}`
}

/** What `/model` offers when the settings menu cannot be read. */
const FALLBACK_OFFER = ['default', 'opus', 'sonnet', 'haiku']

/** A model id as the `/model` alias of its family: `claude-opus-5-5[1m]` → `opus[1m]`. */
export function aliasOf(model: string | undefined): string | undefined {
  const m = modelName(model)
  if (!m || m.family === 'other') return undefined
  return `${m.family}${/\[1m\]$/i.test(model ?? '') ? '[1m]' : ''}`
}

/** The session's window first, then the week's, then any other. */
function limitOrder(kind: string): number {
  if (kind === 'five_hour') return 0
  if (kind === 'seven_day') return 1
  return 2
}

/** `session` / `all` (every model's use; narrow: `5h` / `7d`, which are times and drawn so), or a gateway's own name. */
function limitLabel(kind: string, mode: Mode, w: Words): { text: string; isTime: boolean } {
  if (kind === 'five_hour') return mode === 'narrow' ? { text: w.fiveHour, isTime: true } : { text: w.session, isTime: false }
  if (kind === 'seven_day') return mode === 'narrow' ? { text: w.sevenDay, isTime: true } : { text: w.allModels, isTime: false }
  return { text: kind.replace(/_/g, ' '), isTime: false }
}

/**
 * The plan's usage, a row a window: the session's (5 hours) and the week's,
 * as Claude Desktop shows them: a bar and the share in traffic-light colors,
 * then when it resets, the clock time and how long until, in the time color.
 * Absent while no response has reported the limits (or off a subscription).
 */
function limitRows(s: TreeState, mode: Mode, cols: number, now: number, motion: number | undefined, w: Words, gauge: Gauge, theme: ThemeKind | undefined, thresholds?: LimitThresholds): HeadRow[] {
  const limits = [...(s.main.limits ?? [])].sort((a, b) => limitOrder(a.kind) - limitOrder(b.kind))
  return limits.map(l => {
    const label = limitLabel(l.kind, mode, w)
    const color = limitColor(l.percent, thresholds)
    const left: Part[] = [
      { text: label.text, ...(label.isTime ? { color: TIME_COLOR } : { dim: true }), part: 'label' },
      { text: ' '.repeat(Math.max(1, gauge.limitAt - width(label.text))) },
      ...barParts(l.percent / 100, mode === 'narrow' ? 6 : mode === 'wide' ? 20 : 10, color, motion, theme),
      { text: gauge.share === undefined ? percent(l.percent, s.main.limitsEstimated === true) : percent(l.percent, s.main.limitsEstimated === true).trim().padStart(gauge.share), color, bold: true },
    ]
    const resets = l.resetsAt ? Date.parse(l.resetsAt) : Number.NaN
    const right: Part[][] = []
    if (!Number.isNaN(resets)) {
      if (resets > now) {
        // When it resets, the day by its full name (`péntek 13:10`, the user's
        // request), then how long until; with little room the word `resets` goes
        // first, then the countdown, then the day's full name; the countdown alone last.
        const left_: Part = { text: w.in(until(resets - now, w.lang)), color: TIME_COLOR }
        const long: Part = { text: at(resets, now, w.lang, true), color: TIME_COLOR }
        const short: Part = { text: at(resets, now, w.lang), color: TIME_COLOR }
        const dot: Part = { text: ' · ', dim: true }
        // (As AGENTS.md says: no short day kept with the countdown; the review of 2026-11-20 found it tried before the full day alone.)
        right.push([{ text: w.resets, dim: true }, long, dot, left_])
        right.push([long, dot, left_])
        right.push([long])
        right.push([short])
        right.push([left_])
      } else {
        // Past its reset, until the next response brings the new window.
        right.push([{ text: w.resets, dim: true }, { text: w.now, color: TIME_COLOR }])
      }
    }
    right.push([])
    const stay = l.kind === 'five_hour' ? 6 : l.kind === 'seven_day' ? 4 : 3.5
    return { row: text(fit(left, firstFit(left, right, cols), cols)), stay }
  })
}

type TeamEntry = { key: string; title: string; color?: string; count: number }

/** The models at work this session, the main one first, by family. */
export function team(s: TreeState): TeamEntry[] {
  const entries: TeamEntry[] = []
  const add = (id: string | undefined): void => {
    const m = modelName(id)
    if (!m) return
    const key = m.family === 'other' ? m.long : m.family
    const found = entries.find(e => e.key === key)
    if (found) found.count += 1
    else entries.push({ key, title: m.family === 'other' ? m.long : m.long.split(' ')[0]!, color: FAMILY_COLOR[m.family], count: 1 })
  }
  add(s.main.model)
  for (const a of s.agents) add(a.model)
  return entries
}

function teamRow(s: TreeState, mode: Mode, cols: number, w: Words): Seg[] {
  const entries = team(s)
  const build = (short: boolean): Part[] => {
    const parts: Part[] = short ? [] : [{ text: w.team, dim: true, part: 'label' }]
    const gap = short ? ' ' : '  '
    for (const e of entries) {
      if (parts.length > 0) parts.push({ text: gap })
      parts.push({ text: `${short ? e.title[0] : e.title} × ${e.count}`, color: e.color })
    }
    if (s.advisor.total > 0) {
      if (parts.length > 0) parts.push({ text: gap })
      parts.push({ text: `◆ × ${s.advisor.total}`, color: FAMILY_COLOR.fable })
    }
    return parts
  }
  const long = build(mode === 'narrow')
  return fit(sum(long) <= cols ? long : build(true), [], cols)
}

type AdvisorStats = { main: number; agents: number; avg?: number; max?: number; total?: number }

/** Who asked the advisor and how long its calls took; from the running counts, else from the calls kept. */
function advisorStats(s: TreeState): AdvisorStats {
  const adv = s.advisor
  const timedCalls = adv.calls.filter(c => c.ms !== undefined)
  const timed = adv.timed ?? timedCalls.length
  const totalMs = adv.totalMs ?? timedCalls.reduce((n, c) => n + (c.ms ?? 0), 0)
  const maxMs = adv.maxMs ?? timedCalls.reduce((n, c) => Math.max(n, c.ms ?? 0), 0)
  return {
    main: adv.fromMain ?? adv.calls.filter(c => c.by === undefined).length,
    agents: adv.fromAgents ?? adv.calls.filter(c => c.by !== undefined).length,
    ...(timed > 0 ? { avg: totalMs / timed, max: maxMs, total: totalMs } : {}),
  }
}

/**
 * The advisor's block under the team row. Its first row: the model (or
 * `on` while no source names it) and how many calls, by whom; its second, the
 * last call (who, how long ago, how long) and the calls' average length. The
 * second row gives way first in a short pane.
 */
function advisorRows(s: TreeState, mode: Mode, cols: number, now: number, w: Words): HeadRow[] {
  const adv = s.advisor
  const c = s.choices ?? {}
  // `▾` before the name opens the advisor panel; none where the environment turns the advisor off.
  const sign: Partial<Part> = c.advisorLocked ? {} : { press: { kind: 'picker', id: 'advisor' }, key: 'picker:advisor' }
  const lead: Part[] = [{ text: '◆', color: FAMILY_COLOR.fable, part: 'advisor' }, { text: ' ' }, ...(c.advisorLocked ? [] : [{ text: '▾', color: TITLE_COLOR, ...sign }])]
  const pending: Part[] = c.pendingAdvisor
    ? [{ text: ` → ${c.pendingAdvisor === 'off' ? w.offLabel : modelChoiceLabel(c.pendingAdvisor, w)}`, color: TITLE_COLOR, ...sign }]
    : []
  // Off, or never named nor called: one row, so it can be turned on; it gives way first unless it was in use.
  if (adv.off || (!adv.model && adv.total === 0)) {
    const off: Part[] = [...lead, { text: 'advisor', color: FAMILY_COLOR.fable, ...sign }, ...pending, { text: w.off, dim: true }]
    const stay = adv.off || adv.total > 0 || c.pendingAdvisor ? 5 : 1.5
    return [{ row: text(fit(off, adv.total > 0 ? [{ text: w.callsBefore(adv.total), dim: true }] : [], cols)), stay }]
  }
  const am = modelName(adv.model)
  const color = FAMILY_COLOR[am?.family ?? 'fable']
  const stats = advisorStats(s)
  const total = adv.total
  const calls = w.calls(total)

  const left: Part[] = [...lead]
  if (am) left.push({ text: am.long, color, bold: true, ...sign }, ...pending, ...(mode === 'narrow' ? [] : [{ text: ' advisor', dim: true }]))
  else left.push({ text: 'advisor', color, ...sign }, ...pending, { text: w.on, dim: true })
  const right: Part[][] = []
  if (total === 0) right.push([{ text: mode === 'narrow' ? w.noCalls : w.noCallsYet, dim: true }])
  else {
    const split: Part[] = [{ text: w.split(stats.main, stats.agents), dim: true }]
    const thisTurn = s.main.turnStartedAt === undefined ? 0 : adv.calls.filter(c => c.at >= (s.main.turnStartedAt ?? 0)).length
    if (mode === 'wide' && thisTurn > 0) right.push([{ text: calls }, ...split, { text: w.thisTurn(thisTurn), dim: true }])
    if (mode !== 'narrow') right.push([{ text: calls }, ...split])
    right.push([{ text: calls }])
  }
  right.push([])
  const rows: HeadRow[] = [{ row: text(fit(left, firstFit(left, right, cols), cols)), stay: 5 }]

  const last = adv.calls[adv.calls.length - 1]
  if (!last) return rows
  const when: Part[] = [{ text: ago(now - last.at, w.lang), color: TIME_COLOR }]
  if (last.ms !== undefined) when.push({ text: ' · ', dim: true }, { text: seconds(last.ms, w.lang), color: TIME_COLOR })
  const timing: Part[][] = []
  if (stats.avg !== undefined) {
    const avg: Part[] = [{ text: w.avg, dim: true }, { text: seconds(stats.avg, w.lang), color: TIME_COLOR }]
    if (mode === 'wide') {
      timing.push([
        ...avg,
        { text: w.max, dim: true },
        { text: seconds(stats.max ?? 0, w.lang), color: TIME_COLOR },
        { text: w.total, dim: true },
        { text: seconds(stats.total ?? 0, w.lang), color: TIME_COLOR },
      ])
    }
    timing.push(avg)
  }
  timing.push([])
  const second: Part[] =
    mode === 'narrow'
      ? [{ text: '  ' }, ...when]
      : [{ text: w.lastCall, dim: true }, { text: whoOf(s, last.by), dim: true, flex: true }, { text: ' · ', dim: true }, ...when]
  rows.push({ row: text(fit(second, firstFit(second, timing, cols), cols)), stay: 2 })
  return rows
}

/**
 * The pane's name; at its end, given `lang`, the language sign: `▾en`, three
 * cells that open the language panel.
 */
/**
 * What new subagents get, this session: `agents  model: ▾auto   effort: ▾low`.
 * Each `▾` opens its panel. A model the environment forces shows as such, with
 * no `▾`. A choice keeps the row in a short pane (a choice costs or saves
 * money); `auto` gives way early.
 */
function agentsRow(s: TreeState, mode: Mode, cols: number, w: Words): HeadRow {
  const c = s.choices ?? {}
  const modelSign: Partial<Part> = { press: { kind: 'picker', id: 'agentModel' }, key: 'picker:agentModel' }
  const effortSign: Partial<Part> = { press: { kind: 'picker', id: 'agentEffort' }, key: 'picker:agentEffort' }
  const model: Part[] = c.agentModelForced
    ? [{ text: `${modelName(c.agentModelForced)?.long ?? c.agentModelForced} ${w.forced}`, color: modelColor(c.agentModelForced) }]
    : [
        { text: '▾', color: TITLE_COLOR, ...modelSign },
        c.agentModel
          ? { text: modelChoiceLabel(c.agentModel, w), color: modelColor(c.agentModel), bold: true, ...modelSign }
          : { text: w.auto, dim: true, ...modelSign },
      ]
  const effort: Part[] = [
    { text: '▾', color: TITLE_COLOR, ...effortSign },
    c.agentEffort ? { text: effortName(c.agentEffort) ?? c.agentEffort, bold: true, ...effortSign } : { text: w.auto, dim: true, ...effortSign },
  ]
  const left: Part[] =
    mode === 'narrow'
      ? [{ text: w.agents, dim: true, part: 'label' }, { text: ' ' }, ...model, { text: ' · ', dim: true }, ...effort]
      : [{ text: w.agents, dim: true, part: 'label' }, { text: '  ' }, { text: w.modelLabel, dim: true }, ...model, { text: '   ' }, { text: w.effortLabel, dim: true }, ...effort]
  return { row: text(fit(left, [], cols)), stay: c.agentModel || c.agentEffort ? 6.5 : 2.5 }
}

function titleRow(cols: number, lang?: Lang): Row {
  const press: Press = { kind: 'picker', id: 'lang' }
  const sign: Part[] =
    lang === undefined
      ? []
      : [
          { text: '▾', color: TITLE_COLOR, press, key: 'picker:lang' },
          { text: lang, press, key: 'picker:lang' },
        ]
  return { kind: 'text', segs: fit([{ text: TITLE_TEXT, bold: true, color: TITLE_COLOR, part: 'title' }], sign, cols), role: 'title' }
}

/** A header row and how late it gives way in a short pane: higher stays longer; `gap`, an empty row between its groups. */
type HeadRow = { row: Row; stay: number; gap?: true }

/**
 * An empty row parting the header's groups (the user's request of 2026-11-19):
 * after the title, after the advisor, before the team. They give way first in
 * a short pane (`stay` under every row's). The HUD draws it as a rail named
 * for the group it opens.
 */
function gapRow(stay: number, label: NonNullable<Rail['label']>): HeadRow {
  return { row: { kind: 'text', segs: [{ text: ' ' }], role: 'rail', rail: { label } }, stay, gap: true }
}

/** The header's rows as drawn: no empty row first, last, or right after another; none at all without `gaps`. */
function tidy(rows: readonly HeadRow[], gaps = true): Row[] {
  const out: HeadRow[] = []
  for (const r of rows) {
    if (r.gap && (!gaps || out.length === 0)) continue
    // Two gaps together: the later stays, the one before the group that follows (the HUD names its rail for it).
    if (r.gap && out[out.length - 1]!.gap) {
      out[out.length - 1] = r
      continue
    }
    out.push(r)
  }
  while (out.length > 0 && out[out.length - 1]!.gap) out.pop()
  return out.map(r => r.row)
}

const CTX_LABEL = 'ctx'

/**
 * Where the header's bars start and how wide their shares are, so the context
 * bar and the limit bars begin in one column and their shares end in one (the
 * user's request of 2026-11-19): the column after the widest of `ctx` with its
 * sign (room for an emoji included) and the limit labels; the share as wide as
 * the widest of them, a space before it.
 */
type Gauge = { ctxAt: number; limitAt: number; share?: number }

function gaugeOf(s: TreeState, mode: Mode, w: Words): Gauge {
  const limits = s.main.limits ?? []
  const labels = limits.reduce((n, l) => Math.max(n, width(limitLabel(l.kind, mode, w).text) + 1), 0)
  // `ctx`, a space, the sign with its emoji room (two cells), a space
  const ctx = width(CTX_LABEL) + 1 + 2 + 1
  const p = s.main.contextPercent
  const shares = [
    ...(p === undefined ? [] : [percent(p, s.main.contextEstimated === true).trim()]),
    ...limits.map(l => percent(l.percent, s.main.limitsEstimated === true).trim()),
  ]
  // The narrow view keeps its room: no common column there (its limit labels are two cells).
  if (mode === 'narrow') return { ctxAt: ctx, limitAt: labels }
  const at = Math.max(ctx, labels)
  // A cell more for the compaction's `▾` before the context's share (plan 26), so every share still ends in one column.
  return { ctxAt: at, limitAt: at, share: shares.reduce((n, t) => Math.max(n, width(t) + 1), 4) + (compactable(s) ? 1 : 0) }
}

function header(s: TreeState, mode: Mode, cols: number, now: number, motion: number | undefined, w: Words, theme: ThemeKind | undefined, thresholds?: LimitThresholds): HeadRow[] {
  // Drawn: title, model, context, the advisor, the limits, the team.
  // In a short pane higher stays longer: title, model, context, the session's
  // limit, the advisor, the weekly limit, the team, the advisor's last call.
  const rows: HeadRow[] = [
    { row: titleRow(cols, w.lang), stay: 9 },
    gapRow(0.3, 'core'),
    { row: text(modelRow(s, cols, w)), stay: 8 },
  ]
  const gauge = gaugeOf(s, mode, w)
  const ctx = contextRow(s, mode, cols, motion, w, gauge, now, theme)
  if (ctx) rows.push({ row: text(ctx), stay: 7 })
  const limits = limitRows(s, mode, cols, now, motion, w, gauge, theme, thresholds)
  rows.push(
    ...advisorRows(s, mode, cols, now, w),
    // The limits' gap only with limits to open: else, left alone in a short pane, the HUD named the team's rail LIMITS.
    ...(limits.length > 0 ? [gapRow(0.2, 'limits')] : []),
    ...limits,
    gapRow(0.1, 'crew'),
    { row: text(teamRow(s, mode, cols, w)), stay: 3 },
    agentsRow(s, mode, cols, w),
  )
  return rows
}

/** A header row that stays this long or longer never goes: the title, the model, the context. */
const NEVER_GOES = 7

/** The header's rows that fit in `room`, the ones that stay longest, in their own order; never fewer than those that never go. */
function trimHeader(rows: readonly HeadRow[], room: number, gaps = true): Row[] {
  const all = gaps ? rows : rows.filter(r => !r.gap)
  if (all.length <= room) return tidy(all, gaps)
  const must = all.filter(r => r.stay >= NEVER_GOES).length
  const kept = new Set([...all].sort((a, b) => b.stay - a.stay).slice(0, Math.max(must, room)))
  return tidy(all.filter(r => kept.has(r)), gaps)
}

// ── tree ────────────────────────────────────────────────────────────────

/** A node of the tree: an agent, or a workflow run with its agents under it. */
type Node = { kind: 'agent'; agent: TreeAgent } | { kind: 'run'; run: TreeRun }
type Vis = { node: Node; children: Vis[] }
/** `kids`: nodes hang under it, so its own line starts beside its detail lines. */
type Item = { node: Node; guides: string; last: boolean; kids: boolean }

function nodeId(n: Node): string {
  return n.kind === 'agent' ? n.agent.id : `run:${n.run.id}`
}

function contains(root: Vis, target: Vis): boolean {
  return root === target || root.children.some(c => contains(c, target))
}

/** Where a node hangs: a run's agent under its run, a run under the agent that called it, any other agent under its parent. */
function parentKey(n: Node, vis: ReadonlyMap<string, Vis>): string | undefined {
  if (n.kind === 'run') return n.run.parentId
  const a = n.agent
  if (a.run !== undefined && vis.has(`run:${a.run}`)) return `run:${a.run}`
  return a.parentId
}

/**
 * The agents and the workflow runs as a forest, in the order they started. A
 * run's row stands where its first agent would (one whose agents the tree no
 * longer holds, by its start), its agents under it.
 */
function forest(s: TreeState): Vis[] {
  const vis = new Map<string, Vis>()
  const order: Vis[] = []
  const add = (node: Node): void => {
    const v: Vis = { node, children: [] }
    vis.set(nodeId(node), v)
    order.push(v)
  }
  const used = new Set(s.agents.map(a => a.run))
  const alone = (s.runs ?? []).filter(r => !used.has(r.id))
  let next = 0
  for (const a of s.agents) {
    while (next < alone.length && alone[next]!.startedAt <= a.startedAt) add({ kind: 'run', run: alone[next++]! })
    const run = runOf(s, a.run)
    if (run && !vis.has(`run:${run.id}`)) add({ kind: 'run', run })
    add({ kind: 'agent', agent: a })
  }
  while (next < alone.length) add({ kind: 'run', run: alone[next++]! })
  const roots: Vis[] = []
  for (const v of order) {
    const key = parentKey(v.node, vis)
    const parent = key !== undefined ? vis.get(key) : undefined
    // A parent that is already below this node would close a loop: the node stays a root.
    if (parent && !contains(v, parent)) parent.children.push(v)
    else roots.push(v)
  }
  return roots
}

/** What becomes of a node that folds away: `count` adds it to the `+ n` row, `quiet` leaves it to its run's counts. */
type Fold = 'show' | 'count' | 'quiet'

function prune(nodes: readonly Vis[], fold: (n: Node) => Fold): { kept: Vis[]; hidden: number } {
  let hidden = 0
  const kept: Vis[] = []
  for (const n of nodes) {
    const sub = prune(n.children, fold)
    hidden += sub.hidden
    const f = fold(n.node)
    if (f !== 'show' && sub.kept.length === 0) {
      if (f === 'count') hidden += 1
      continue
    }
    kept.push({ node: n.node, children: sub.kept })
  }
  return { kept, hidden }
}

function flatten(nodes: readonly Vis[], guides: string, lastAtEnd: boolean, out: Item[]): Item[] {
  nodes.forEach((n, i) => {
    const last = lastAtEnd && i === nodes.length - 1
    out.push({ node: n.node, guides, last, kids: n.children.length > 0 })
    flatten(n.children, guides + (last ? '   ' : '│  '), true, out)
  })
  return out
}

/** Each node's parent in a forest, by id. */
function parentsOf(nodes: readonly Vis[], parent: string | undefined, out: Map<string, string | undefined>): Map<string, string | undefined> {
  for (const n of nodes) {
    out.set(nodeId(n.node), parent)
    parentsOf(n.children, nodeId(n.node), out)
  }
  return out
}

function ancestors(id: string, parents: ReadonlyMap<string, string | undefined>): string[] {
  const chain: string[] = []
  let parent = parents.get(id)
  while (parent !== undefined && !chain.includes(parent)) {
    chain.unshift(parent)
    parent = parents.get(parent)
  }
  return chain
}

/** Which nodes matter most when not all fit: waiting, working, failed, the rest. */
function rank(s: TreeState, n: Node): number {
  if (n.kind === 'run') return runFailed(s, n.run) ? 2 : runEnded(n.run) ? 4 : 1
  switch (n.agent.state) {
    case 'waiting':
      return 0
    case 'running':
    case 'starting':
      return 1
    case 'failed':
      return 2
    case 'idle':
      return 3
    default:
      return 4
  }
}

/** When a node last changed, for the order among equals. */
function changed(n: Node): number {
  return n.kind === 'agent' ? n.agent.since : (n.run.endedAt ?? n.run.startedAt)
}

/**
 * An agent's state sign, in the colors the run's counts use (the user's request
 * of 2026-11-19, no gray): at work, starting or idle in its model's color, done
 * green, waiting and stopped yellow, failed red.
 */
function glyph(a: TreeAgent, o: LayoutOptions): Part {
  const color = modelColor(a.model)
  const own: Partial<Part> = color ? { color } : {}
  switch (a.state) {
    case 'running':
      return { text: spin(o), ...own }
    case 'starting':
      return { text: '◌', ...own }
    case 'waiting':
      return { text: '‖', color: 'warning' }
    case 'idle':
      return { text: '○', ...own }
    case 'done':
      return { text: '✓', color: 'success' }
    case 'failed':
      return { text: '✗', color: 'error' }
    case 'stopped':
      return { text: '■', color: 'warning' }
  }
}

function typeTag(a: TreeAgent, member = false): string {
  // Under its run's row a workflow agent needs no `wf`, nor its default type's name.
  const base = a.teammate ? `@${a.name ?? a.type}` : a.fork ? 'fork' : member && a.type === 'workflow-subagent' ? '' : a.type
  return `${base}${a.background ? ' bg' : ''}${a.workflow && !member ? ' wf' : ''}`.trim()
}

function reasonText(a: TreeAgent, w: Words): string {
  switch (a.endReason) {
    case 'refusal':
      return w.refused
    case 'aborted':
      return w.interrupted
    case 'error':
      return w.endedWithError
    default:
      return w.failed
  }
}

function usageParts(a: TreeAgent, mode: Mode, withContext: boolean, motion?: number, theme?: ThemeKind): Part[] {
  const parts: Part[] = []
  const gap: Part = { text: '  ' }
  if (mode === 'wide') {
    if (a.samples && a.samples.length > 1) parts.push({ text: spark(a.samples, 6), color: modelColor(a.model) }, gap)
    if (a.tokens !== undefined) parts.push({ text: tokens(a.tokens), dim: true }, gap)
    const spent = cost(a.costUsd)
    if (spent) parts.push({ text: spent, dim: true }, gap)
  }
  const p = a.tokens !== undefined && a.window ? (a.tokens / a.window) * 100 : undefined
  if (withContext && p !== undefined) {
    const { icon, color } = weatherFor(p)
    parts.push(
      { text: 'ctx', dim: true, part: 'label' },
      { text: ' ' },
      { text: `${icon} `, color },
      ...barParts(p / 100, mode === 'wide' ? 7 : 5, color, motion, theme),
      { text: percent(p), color, bold: true },
    )
  }
  while (parts.length > 0 && parts[parts.length - 1] === gap) parts.pop()
  return parts.filter(p => p.text.length > 0)
}

type Line = { left: Part[]; right: Part[] }

/**
 * An agent's status line: its type and what state it is in, the ctx at the
 * end. A working agent's line gives way at detail 2, a waiting or failed one's
 * only at 3.
 */
function statusLine(a: TreeAgent, mode: Mode, detail: Detail, w: Words, motion?: number, member = false, theme?: ThemeKind): Line | undefined {
  const tag = typeTag(a, member)
  // A workflow agent of the default type has no type to name: its state alone.
  const lead: Part[] = tag ? [{ text: `${tag} · `, dim: true }] : []
  switch (a.state) {
    case 'starting':
    case 'running': {
      if (detail >= 2) return undefined
      const right = usageParts(a, mode, true, motion, theme)
      const starting: Part[] = a.state === 'starting' ? [{ text: tag ? w.starting : w.starting.replace(/^ · /, ''), dim: true }] : []
      // The loop sign's words (plan 33 §4): how many times the same failure came back, and whether it looks stuck.
      const loop: Part[] = a.loop ? [{ text: `${tag || starting.length > 0 ? ' · ' : ''}${a.loop.stuck ? `${w.diet.stuck} · ` : ''}${w.diet.loop(a.loop.repeat)}`, color: 'warning' }] : []
      if (!tag && starting.length === 0 && right.length === 0 && loop.length === 0) return undefined
      return { left: [...(tag ? [{ text: tag, dim: true, flex: true }] : []), ...starting, ...loop], right }
    }
    case 'waiting':
      if (detail >= 3) return undefined
      return {
        left: [...lead, { text: a.label ? `${w.waiting} · ${a.label}` : w.waiting, color: 'warning', flex: true }],
        right: usageParts(a, mode, true, motion, theme),
      }
    case 'failed':
      if (detail >= 3) return undefined
      return {
        left: [...lead, { text: reasonText(a, w), color: 'error', flex: true }],
        right: mode === 'wide' ? usageParts(a, mode, false) : [],
      }
    default:
      return undefined
  }
}

/** The command a working or waiting agent runs now (`Grep src/auth/**`), on a line of its own. */
function commandLine(a: TreeAgent, detail: Detail): Line | undefined {
  if (detail > 0 || !isActive(a)) return undefined
  const what = a.activity ?? a.label
  return what ? { left: [{ text: what, dim: true, flex: true }], right: [] } : undefined
}

/**
 * An agent's model and effort: `Haiku 5.5 · low`, narrow `H5.5 lo`. An agent
 * at work leads its model with a `▾` that opens its panel (`▾Haiku 5.5 · low`);
 * a switch the pane asked for shows as its target (`▾→Sonnet`) until a request
 * has gone with it. Its effort has no sign: a level set mid-run is not carried
 * by the requests that only bring tool results (checked live), so it would
 * change nothing until the agent got a new message.
 */
function agentLabel(a: TreeAgent, mode: Mode, c: TreeChoices | undefined, w: Words, member = false): Part[] {
  const m = modelName(a.model)
  const ended = isEnded(a)
  const color = modelColor(a.model)
  // A workflow's agent takes no message and no switch (checked live: a message
  // reached a second run outside the workflow), so its model has no signs.
  const live = isActive(a) && !member
  const model = mode === 'narrow' ? (m?.short ?? '') : (m?.long ?? '')
  const effort = mode === 'narrow' ? effortShort(a.effort) : effortName(a.effort)
  const modelSign: Partial<Part> = live ? { press: { kind: 'picker', id: 'runModel', agentId: a.id }, key: `picker:runModel:${a.id}` } : {}
  const parts: Part[] = member ? [] : [{ text: mode === 'narrow' ? '✎' : '✎ ', color: TITLE_COLOR, press: { kind: 'compose', agentId: a.id }, key: `compose:${a.id}` }]
  if (model) {
    const target = c?.runModels?.[a.id]
    const pending = live && target !== undefined && stepModel(c, a.id, a.model ?? '') !== undefined
    if (live) parts.push({ text: '▾', color: TITLE_COLOR, ...modelSign })
    parts.push(
      pending
        ? { text: `→${modelChoiceLabel(target, w)}`, color: TITLE_COLOR, ...modelSign }
        : { text: model, color, dim: ended && a.state !== 'failed' && !color ? true : undefined, ...modelSign },
    )
  }
  if (effort) {
    if (model) parts.push({ text: mode === 'narrow' ? ' ' : ' · ', dim: ended || undefined })
    parts.push({ text: effort, dim: ended || undefined })
  }
  return parts
}

/** The width of the model column: the widest label among the agents drawn, so the times line up. */
function modelColumn(s: TreeState, items: readonly Item[], mode: Mode, c: TreeChoices | undefined, w: Words, o: LayoutOptions): number {
  return items.reduce(
    (n, item) => Math.max(n, sum(item.node.kind === 'agent' ? agentLabel(item.node.agent, mode, c, w, isMember(s, item.node.agent)) : runCounts(s, item.node.run, mode, o))),
    0,
  )
}

/**
 * What leads a node's detail lines: the lines of the levels above, and where
 * nodes hang under it, its own line already (`│`), so the tree's line does not
 * break between the node and its first child (the user's request).
 */
function detailIndent(item: Item): string {
  return `${item.guides}${item.last ? '   ' : '│  '}${item.kids ? '│ ' : '  '}`
}

function agentRows(a: TreeAgent, item: Item, mode: Mode, cols: number, o: LayoutOptions, detail: Detail, column: number, w: Words, c: TreeChoices | undefined, member: boolean, nameColor?: string): Row[] {
  const m = modelName(a.model)
  const color = modelColor(a.model)
  const ended = isEnded(a)
  const time = duration((ended ? a.endedAt ?? o.now : o.now) - a.startedAt, w.lang)
  const left: Part[] = [
    { text: `${item.guides}${item.last ? '└─ ' : '├─ '}`, dim: true },
    { ...glyph(a, o), part: 'sign' },
    { text: ' ' },
    { text: a.description || a.type || a.id, flex: true, part: 'name', ...(nameColor ? { color: nameColor } : {}) },
    ...(a.advisorCalls ? [{ text: ` ◆${a.advisorCalls}`, color: FAMILY_COLOR.fable }] : []),
    // The loop sign (plan 33 §4): yellow, its number beside it, so the color is never the only sign.
    ...(a.loop ? [{ text: ` ↻${a.loop.repeat}`, color: 'warning' }] : []),
  ]
  const clock: Part = { text: '', color: TIME_COLOR }
  const label = agentLabel(a, mode, c, w, member)
  // Padded by cells: in Japanese, Korean and Chinese a time's units are two cells wide, and the times stay in one column.
  const right: Part[] = [{ text: ' '.repeat(Math.max(0, column - sum(label))) }, ...label, { ...clock, text: ` ${padStartCells(time, mode === 'narrow' ? 5 : 7)}` }]
  // An agent at work: its signs open its panels, the rest of its row its transcript.
  const press: Press = { kind: 'agent', id: a.id }
  const segs = fit(left, right, cols, true)
  const sign = segs.findIndex(x => x.press !== undefined)
  // A workflow's agent opens nothing: the engine shows no transcript of it (`$.ui.view` takes a listed agent).
  const rows: Row[] = member
    ? [{ kind: 'text', segs, agent: a.id }]
    : sign >= 0
      ? [{ kind: 'text', segs: segs.map((x, i) => (i < sign ? { ...x, press, key: `agent:${a.id}` } : x)), agent: a.id }]
      : [{ kind: 'press', key: `agent:${a.id}`, press, segs, agent: a.id }]
  if (mode === 'narrow' || detail === 3) return rows
  const indent: Part = { text: detailIndent(item), dim: true }
  for (const line of [statusLine(a, mode, detail, w, o.animate ? o.frame : undefined, member, o.theme), commandLine(a, detail)]) {
    if (line) rows.push(text(fit([indent, ...line.left], line.right, cols)))
  }
  return rows
}

function mainRows(s: TreeState, mode: Mode, cols: number, o: LayoutOptions, below: boolean, detail: Detail, w: Words): Row[] {
  const busy = s.main.isBusy
  const color = modelColor(s.main.model)
  const right: Part[] = busy
    ? [{ text: spin(o), ...(color ? { color } : {}) }, { text: ` ${duration(o.now - (s.main.turnStartedAt ?? o.now), w.lang)}`, color: TIME_COLOR }]
    : idleParts(w.idle, color)
  const left: Part[] = [{ text: 'main', bold: true, color: TRUNK_COLOR }]
  // The loop sign of the main conversation (plan 33 §4).
  if (s.main.loop) left.push({ text: ` ↻${s.main.loop.repeat}`, color: 'warning' })
  if (s.main.prompt) left.push({ text: mode === 'narrow' ? ' “' : '  “' }, { text: s.main.prompt, flex: true, part: 'prompt' }, { text: '”' })
  const rows: Row[] = [{ kind: 'press', key: 'main', press: { kind: 'main' }, segs: fit(left, right, cols, true), role: 'main' }]
  if (mode !== 'narrow' && detail === 0 && busy && s.main.activity) {
    const tools: Part[] = mode === 'wide' ? [{ text: w.tools(s.main.tools), dim: true }] : []
    rows.push(text(fit([{ text: below ? '│  ' : '   ', dim: true }, { text: s.main.activity, dim: true, flex: true }], tools, cols)))
  }
  return rows
}

/**
 * The main row idle: its `○` in the main model's color, as an idle agent's
 * (no gray signs; the user's choice of 2026-11-20), the word after it dim.
 * Every language writes it `○ <word>`.
 */
function idleParts(said: string, color: string | undefined): Part[] {
  if (!said.startsWith('○')) return [{ text: said, dim: true }]
  return [{ text: '○', ...(color ? { color } : {}) }, { text: said.slice(1), dim: true }]
}

function introRows(mode: Mode, cols: number, w: Words, radar = false): Row[] {
  if (radar) {
    // The HUD's radar (plan 08, F3): rows as tall as it, the words on the third, cut short of it.
    const blank = (): Row => ({ kind: 'text', segs: [{ text: ' ' }], role: 'radar' })
    const room = Math.max(8, cols - RADAR.w - 3)
    const words: Row = { kind: 'text', segs: fit([{ text: '   ' }, { text: '◌', part: 'blink' }, { text: ' ' }, { text: w.intro, dim: true, flex: true }], [], room), role: 'radar' }
    return Array.from({ length: RADAR.h }, (_, i) => (i === 2 ? words : blank()))
  }
  const intro = text(fit([{ text: `   ${w.intro}`, dim: true }], [], cols))
  return mode === 'narrow' ? [intro] : [text([{ text: ' ' }]), intro]
}

/** The newest finished node that is no run's agent: an agent, or a run that ended well. */
function latestFinished(s: TreeState): string | undefined {
  let best: { id: string; at: number } | undefined
  for (const a of s.agents) {
    if ((a.state === 'done' || a.state === 'stopped') && !isMember(s, a) && (!best || (a.endedAt ?? 0) >= best.at)) best = { id: a.id, at: a.endedAt ?? 0 }
  }
  for (const r of s.runs ?? []) {
    if (runEnded(r) && !runFailed(s, r) && (!best || (r.endedAt ?? 0) >= best.at)) best = { id: `run:${r.id}`, at: r.endedAt ?? 0 }
  }
  return best?.id
}

// ── workflow runs ───────────────────────────────────────────────────────

/**
 * A run's counts, as the team row counts: `× 6  4✓ 1⠹ 1✗` (narrow `×6 4✓1⠹1✗`),
 * the agents the tree no longer holds included; the noughts left out.
 */
function runCounts(s: TreeState, r: TreeRun, mode: Mode, o: LayoutOptions): Part[] {
  const t = runTally(s, r)
  const narrow = mode === 'narrow'
  // The total in the run's own color, its sign's (the user's request: no gray).
  const parts: Part[] = [{ text: narrow ? `×${t.total}` : `× ${t.total}`, color: TRUNK_COLOR }]
  const counts: Part[] = []
  // Each in a color of its own, none gray (the user's request): done green, at
  // work in its agents' model color (as their spinners), waiting and stopped
  // yellow, failed red; the sign tells waiting from stopped.
  const working = s.agents.find(a => a.run === r.id && (a.state === 'running' || a.state === 'starting'))
  const workColor = modelColor(working?.model)
  if (t.done > 0) counts.push({ text: `${t.done}✓`, color: 'success' })
  if (t.active > 0) counts.push({ text: `${t.active}${spin(o)}`, ...(workColor ? { color: workColor } : {}) })
  if (t.waiting > 0) counts.push({ text: `${t.waiting}‖`, color: 'warning' })
  if (t.failed > 0) counts.push({ text: `${t.failed}✗`, color: 'error' })
  if (t.stopped > 0) counts.push({ text: `${t.stopped}■`, color: 'warning' })
  counts.forEach((c, i) => parts.push({ text: narrow ? (i === 0 ? ' ' : '') : i === 0 ? '  ' : ' ' }, c))
  return parts
}

/**
 * A workflow run's row: `▣`, its name, its counts in the model column, its
 * time; under it (normal and wide, while nothing has to give way) its
 * description. Pressing it shows all of its agents, or folds them again.
 */
function runRows(r: TreeRun, item: Item, s: TreeState, mode: Mode, cols: number, o: LayoutOptions, detail: Detail, column: number, w: Words, nameColor?: string): Row[] {
  const ended = runEnded(r)
  const failed = runFailed(s, r)
  // A node the tree branches from: in the trunk's color, as its lines (the user's request); red when the run failed.
  const sign: Part = failed ? { text: '▣', color: 'error' } : { text: '▣', color: TRUNK_COLOR }
  const time = duration((ended ? (r.endedAt ?? o.now) : o.now) - r.startedAt, w.lang)
  const left: Part[] = [
    { text: `${item.guides}${item.last ? '└─ ' : '├─ '}`, dim: true },
    sign,
    { text: ' ' },
    { text: r.name || 'workflow', flex: true, part: 'name', ...(nameColor ? { color: nameColor } : {}) },
  ]
  const counts = runCounts(s, r, mode, o)
  const right: Part[] = [{ text: ' '.repeat(Math.max(0, column - sum(counts))) }, ...counts, { text: ` ${padStartCells(time, mode === 'narrow' ? 5 : 7)}`, color: TIME_COLOR }]
  // When it started, beside its name, where the name keeps its whole length
  // with it (the user's request: two runs of one workflow told apart).
  const started: Part[] = [{ text: '  ' }, { text: at(r.startedAt, o.now, w.lang), color: TIME_COLOR }]
  const withStart = mode !== 'narrow' && sum(left) + sum(started) + sum(right) < cols ? [...left, ...started] : left
  const rows: Row[] = [{ kind: 'press', key: `run:${r.id}`, press: { kind: 'run', id: r.id }, segs: fit(withStart, right, cols, true), run: r.id }]
  if (mode !== 'narrow' && detail === 0 && r.about) {
    const indent: Part = { text: detailIndent(item), dim: true }
    rows.push({ kind: 'text', segs: fit([indent, { text: r.about, dim: true, flex: true }], [], cols), role: 'about', run: r.id })
  }
  return rows
}

/**
 * Whether a workflow run shows all of its agents: as its row was last pressed
 * to (`openRuns`, `closedRuns`), else as `f` says (`showFinished`). The row's
 * press wins over `f` (the user's report of 2026-11-19: with `f` on, a run
 * could not be folded any more); `f` clears what the rows were pressed to.
 */
export function runOpen(ui: TreeUi, id: string): boolean {
  if ((ui.closedRuns ?? []).includes(id)) return false
  if ((ui.openRuns ?? []).includes(id)) return true
  return ui.showFinished
}

function treeRows(s: TreeState, ui: TreeUi, mode: Mode, cols: number, o: LayoutOptions, detail: Detail, w: Words, limit?: number): Row[] {
  // The light runs on the lines idle too, whenever motion is on (the user's request of 2026-11-19).
  return trunk(treeList(s, ui, mode, cols, o, detail, w, limit), o.animate ? o.frame : undefined)
}

/** The tree's rows, its lines not yet in the trunk's color nor lit. */
function treeList(s: TreeState, ui: TreeUi, mode: Mode, cols: number, o: LayoutOptions, detail: Detail, w: Words, limit?: number): Row[] {
  // The HUD's radar where nothing has to give way; a shorter pane gets the words alone.
  if (s.agents.length === 0 && (s.runs ?? []).length === 0)
    return [...mainRows(s, mode, cols, o, false, detail, w), ...introRows(mode, cols, w, o.radar === true && detail === 0 && mode !== 'narrow')]
  const keep = latestFinished(s)
  const open = (r: TreeRun): boolean => runOpen(ui, r.id)
  // Finished agents fold into `+ n finished`, but the newest; a run's finished
  // agents into its own counts, while it is not opened (its row's press wins
  // over `f`, the user's report of 2026-11-19); a run that ended well as one
  // finished node.
  const fold = (n: Node): Fold => {
    if (n.kind === 'run') return ui.showFinished || !runEnded(n.run) || runFailed(s, n.run) || nodeId(n) === keep ? 'show' : 'count'
    const a = n.agent
    if (a.state !== 'done' && a.state !== 'stopped') return 'show'
    const run = runOf(s, a.run)
    if (run) return open(run) ? 'show' : 'quiet'
    if (ui.showFinished) return 'show'
    return a.id === keep ? 'show' : 'count'
  }
  const pruned = prune(forest(s), fold)
  let kept = pruned.kept
  let more = 0
  if (limit !== undefined) {
    const items = flatten(kept, '', true, [])
    const room = Math.max(0, limit - 2)
    if (items.length > room) {
      const parents = parentsOf(kept, undefined, new Map())
      const ranked = [...items].sort((x, y) => rank(s, x.node) - rank(s, y.node) || changed(y.node) - changed(x.node))
      const chosen = new Set<string>()
      for (const item of ranked) {
        const id = nodeId(item.node)
        const chain = ancestors(id, parents).filter(x => !chosen.has(x))
        if (chosen.size + chain.length + 1 > room) continue
        for (const x of chain) chosen.add(x)
        chosen.add(id)
      }
      const cutDown = prune(kept, n => (chosen.has(nodeId(n)) ? 'show' : 'count'))
      kept = cutDown.kept
      more = cutDown.hidden
    }
  }
  const summary = pruned.hidden + more
  const rows = mainRows(s, mode, cols, o, kept.length > 0 || summary > 0, detail, w)
  const items = flatten(kept, '', summary === 0, [])
  const column = modelColumn(s, items, mode, s.choices, w, o)
  // The names each in a color of their own, one row after the other (the user's request).
  items.forEach((item, i) => {
    const n = item.node
    const name = NAME_COLORS[i % NAME_COLORS.length]
    rows.push(...(n.kind === 'run' ? runRows(n.run, item, s, mode, cols, o, detail, column, w, name) : agentRows(n.agent, item, mode, cols, o, detail, column, w, s.choices, isMember(s, n.agent), name)))
  })
  if (summary > 0) {
    const label = more > 0 ? w.more(summary) : w.finished(summary)
    const right: Part[] = more > 0 || mode === 'narrow' ? [] : [{ text: w.show, dim: true }]
    const segs = fit([{ text: '└─ ', dim: true }, { text: label, dim: true }], right, cols, true)
    // `+ n more` opens the whole tree a page at a time (plan 13); `+ n finished` shows the finished agents, as `f` does.
    // From `+ n more` the ring goes on to `▼`, the next page (plan 19 §3).
    rows.push(
      more > 0
        ? { kind: 'press', key: 'more', press: { kind: 'treeAt', at: 0, focus: 'tree:down' }, segs }
        : { kind: 'press', key: 'finished', press: { kind: 'finished' }, segs },
    )
  }
  return rows
}

/**
 * The whole tree a page at a time (plan 13, the user's decisions of
 * 2026-11-20), where `+ n more` was pressed: its full list in the tree's
 * order, a row a node (its most compact view), as many as the tree's room
 * holds, and under them a row to page through it: `▲  ▼  9–16 / 34  ×`. A page
 * is the rows shown less one, so the last row of one is the first of the
 * next. `▲` or `▼` with nowhere to go is dim and does nothing; `×` goes back
 * to the rows that matter most. The lines keep their place in the tree, and
 * their light runs within the window.
 */
function pagedTree(s: TreeState, ui: TreeUi, mode: Mode, cols: number, o: LayoutOptions, w: Words, room: number): Row[] {
  const all = treeList(s, ui, mode, cols, o, 3, w)
  const size = Math.max(1, room - 1)
  const at = Math.min(Math.max(0, ui.treeAt ?? 0), Math.max(0, all.length - size))
  const shown = all.slice(at, at + size)
  const step = Math.max(1, size - 1)
  const up = at > 0 ? Math.max(0, at - step) : undefined
  const down = at + size < all.length ? Math.min(all.length - size, at + step) : undefined
  // After a press the focus ring stays on the arrow pressed while it still leads
  // somewhere, else goes to the other one; `×` hands it back to `+ n more` (plan 19 §3).
  const upFocus = up !== undefined && up > 0 ? 'tree:up' : 'tree:down'
  const downFocus = down !== undefined && down + size < all.length ? 'tree:down' : 'tree:up'
  const arrow = (sign: string, to: number | undefined, key: string, focus: string): Part =>
    to === undefined ? { text: sign, dim: true } : { text: sign, color: TITLE_COLOR, press: { kind: 'treeAt', at: to, focus }, key }
  const left: Part[] = [
    arrow('▲', up, 'tree:up', upFocus),
    { text: '  ' },
    arrow('▼', down, 'tree:down', downFocus),
    { text: '  ' },
    { text: `${at + 1}–${at + shown.length} / ${all.length}` },
  ]
  const close: Part[] = [{ text: '×', color: TITLE_COLOR, press: { kind: 'treeAt', focus: 'more' }, key: 'tree:close' }]
  return [...trunk(shown, o.animate ? o.frame : undefined), text(fit(left, close, cols, true))]
}

/**
 * The tree's lines in the trunk color. While things work a light runs down
 * each of them, a row a frame, and turns into each branch it passes, as the
 * dots run along the lines in the plan's video: the trunk from `main`, and
 * every line inside the tree too (a run's, an agent's with agents of its own),
 * each with a light of its own (the user's rule, 2026-11-19).
 */
function trunk(rows: Row[], motion: number | undefined): Row[] {
  const isGuide = (seg: Seg | undefined): boolean => seg !== undefined && /^[ │├└─]+$/.test(seg.text) && /[│├└─]/.test(seg.text)
  const heads = rows.map(r => (r.kind === 'keys' ? '' : (r.segs[0]?.text ?? '')))
  // The lit cells, by row: a line's own column, and the dash after it where it turns into a branch.
  const lit = new Map<number, Set<number>>()
  if (motion !== undefined) {
    const widest = heads.reduce((n, h) => Math.max(n, h.length), 0)
    // A line runs down one column (a level is three cells), over the rows that
    // hold `│`, `├` or `└` there one after another; each line has its own light.
    for (let col = 0; col < widest; col += 3) {
      let start = -1
      for (let i = 0; i <= rows.length; i++) {
        const on = i < rows.length && /[│├└]/.test(heads[i]![col] ?? '')
        if (on && start < 0) start = i
        if (on || start < 0) continue
        const length = i - start
        const step = motion % (length + PULSE_REST)
        if (step < length) {
          const row = start + step
          const cells = lit.get(row) ?? new Set<number>()
          cells.add(col)
          if (heads[row]![col + 1] === '─') cells.add(col + 1)
          lit.set(row, cells)
        }
        start = -1
      }
    }
  }
  return rows.map((r, i) => {
    if (r.kind === 'keys' || !isGuide(r.segs[0])) return r
    const first = r.segs[0]!
    const guide = first.text
    // On an agent at work's row the guide is part of the button that opens its transcript.
    const keep: Partial<Seg> = first.press ? { press: first.press, key: first.key } : {}
    const cells = lit.get(i)
    // While the light runs, the lines say so (`live`): an idle pane keeps redrawing for them, as for a bar's light.
    const moving: Partial<Seg> = motion !== undefined ? { live: true } : {}
    const head: Seg[] = []
    for (let c = 0; c < guide.length; c++) {
      const on = cells?.has(c) === true
      const last = head[head.length - 1]
      if (last && (last.color === PULSE_COLOR) === on) last.text += guide[c]
      else
        head.push(
          on
            ? { text: guide[c]!, color: PULSE_COLOR, bold: true, part: 'guide', ...moving, ...keep }
            : { text: guide[c]!, color: TRUNK_COLOR, part: 'guide', ...moving, ...keep },
        )
    }
    return { ...r, segs: [...head, ...r.segs.slice(1)] }
  })
}

// ── log, keys, help, glance ─────────────────────────────────────────────

function logGlyph(entry: LogEntry, s: TreeState): Part {
  switch (entry.kind) {
    case 'spawn': {
      const a = entry.agentId === undefined ? undefined : s.agents.find(x => x.id === entry.agentId)
      return { text: '●', color: modelColor(a?.model) }
    }
    case 'done':
      return { text: '✓', color: 'success' }
    case 'failed':
      return { text: '✗', color: 'error' }
    case 'stopped':
      return { text: '■', color: 'warning' }
    case 'waiting':
      return { text: '‖', color: 'warning' }
    case 'advisor':
      return { text: '◆', color: FAMILY_COLOR.fable }
    case 'context': {
      const weather = weatherFor(entry.percent ?? 75)
      return { text: weather.icon, color: weather.color }
    }
    case 'compact':
      return { text: '⇣', dim: true }
    case 'model':
      return { text: '⇄', dim: true }
    case 'message':
      return { text: '✎', color: TITLE_COLOR }
    case 'run': {
      // A run's start plain, its end in the color of how it ended.
      const phrase = entry.say?.phrase
      if (phrase === 'runDone') return { text: '▣', color: 'success' }
      if (phrase === 'failed') return { text: '▣', color: 'error' }
      if (phrase === 'stopped') return { text: '▣', color: 'warning' }
      return { text: '▣' }
    }
  }
}

/** What a log entry says, in the pane's language; an older entry's own text where it has no phrase. */
function logText(entry: LogEntry, w: Words): string {
  const say = entry.say
  if (!say) return entry.text
  const t = w.log
  switch (say.phrase) {
    case 'spawned':
      return t.spawned(String(say.value ?? ''))
    case 'found':
      return t.found(String(say.value ?? ''))
    case 'calledBy':
      return t.calledBy(String(say.value ?? ''))
    case 'context':
      return t.context(Number(say.value ?? 0))
    case 'compactedAuto':
      return t.compactedAuto(Number(say.value ?? 0))
    case 'done':
      return t.done(Number(say.value ?? 0))
    case 'messaged':
      return w.messageLog
    case 'runDone':
      return `${w.legend.done} · × ${Number(say.value ?? 0)}`
    default:
      return t[say.phrase]
  }
}

/** A log entry's length on the right, in the pane's language: an advisor call's in tenths of a second. */
function logRight(entry: LogEntry, w: Words): string | undefined {
  if (entry.ms === undefined) return entry.right
  return entry.kind === 'advisor' ? seconds(entry.ms, w.lang) : duration(entry.ms, w.lang)
}

function logRows(s: TreeState, mode: Mode, cols: number, n: number, w: Words): Row[] {
  return s.log.slice(0, n).map(entry => {
    const g = logGlyph(entry, s)
    const said = logText(entry, w)
    const right = logRight(entry, w)
    if (mode === 'narrow') {
      const what = [entry.label, said, right].filter(Boolean).join(' · ')
      return { kind: 'text', segs: fit([g, { text: ' ' }, { text: what, flex: true }], [{ text: clock(entry.at), color: TIME_COLOR }], cols), role: 'log', at: entry.seen ?? entry.at }
    }
    const cells = mode === 'wide' ? 21 : 16
    const label = cut(entry.label, cells)
    const left: Part[] = [
      { text: clock(entry.at), color: TIME_COLOR },
      { text: ' ' },
      g,
      { text: ' ' },
      { text: `${label}${' '.repeat(Math.max(0, cells - width(label)))} ` },
      { text: said, dim: true, flex: true },
    ]
    return { kind: 'text', segs: fit(left, right ? [{ text: right, color: TIME_COLOR }] : [], cols), role: 'log', at: entry.seen ?? entry.at }
  })
}

/**
 * The keys row: on the tree `f`, `l`, `t` (the optimizations page, plan 22), `o` and `h`, the hints before them where
 * they fit; on a page its way back and the help. `flag`: the knowledge base's `▲` beside `t` (plan 22 §5). Where the
 * buttons do not fit with the hints gone, `t` shows its key alone first, then every button (`f:`), which still press.
 */
function keysRow(mode: Mode, cols: number, view: TreeView, w: Words, flag = false, from?: HelpPage): Row {
  const k = w.keys
  const options: KeyButton = { key: 'key-options', hotkey: 'o', label: view === 'options' || view === 'sounds' || view === 'notices' ? k.back : k.options, press: { kind: 'options' } }
  const optimize: KeyButton = { key: 'key-optimize', hotkey: 't', label: view === 'optimize' || view === 'knowledge' || view === 'diet' || view === 'compact' ? k.back : w.kb.key, press: { kind: 'optimize' } }
  const help: KeyButton = { key: 'key-help', hotkey: 'h', label: view === 'help' ? k.back : k.help, press: { kind: 'help' } }
  const mark: KeyItem[] = flag && view === 'tree' ? [{ text: '▲', color: 'warning' }] : []
  const row = (t: KeyButton): KeyItem[] =>
    view === 'tree'
      ? [{ key: 'key-finished', hotkey: 'f', label: k.finished, press: { kind: 'finished' } }, { key: 'key-log', hotkey: 'l', label: k.log, press: { kind: 'log' } }, t, ...mark, options, help]
      : view === 'optimize' || view === 'knowledge' || view === 'diet' || view === 'compact'
        ? [t, help]
        : view === 'help' && from !== undefined && from !== 'tree'
          ? [help]
          : [options, help]
  const buttons = row(optimize)
  const hints: KeyItem[] = view !== 'tree' || mode === 'narrow' ? [] : mode === 'wide' ? [{ text: k.focusWide }, { text: k.open }] : [{ text: k.focus }, { text: k.open }]
  let items: KeyItem[] = [...hints, ...buttons]
  while (items.length > buttons.length && rowWidth({ kind: 'keys', items }) > cols) items = items.slice(1)
  // Too wide even so: the newest button, `t`, shows its key alone; then every button (the narrow view, a long language).
  if (rowWidth({ kind: 'keys', items }) > cols && view === 'tree') items = row({ ...optimize, label: '' })
  if (rowWidth({ kind: 'keys', items }) > cols) items = items.map(i => (isButton(i) ? { ...i, label: '' } : i))
  return { kind: 'keys', items }
}

/**
 * The tree's keys row in two rows where its buttons do not fit on one with their labels (the user's request of
 * 2026-11-28, plan 32 §15: in Hungarian `t:` stood alone at 56 columns): they break after the last that fits, so no
 * label is lost, and `t`'s `▲` stays beside it. One row where it fits with its labels, or where even two rows do not
 * (then `keysRow`'s keys alone). The hints give way to the second row.
 */
function treeKeysRows(mode: Mode, cols: number, w: Words, flag = false): Row[] {
  const one = keysRow(mode, cols, 'tree', w, flag)
  if (one.kind !== 'keys' || one.items.every(i => !isButton(i) || i.label !== '')) return [one]
  const full = keysRow(mode, Number.MAX_SAFE_INTEGER, 'tree', w, flag)
  if (full.kind !== 'keys') return [one]
  // The buttons, each with what stands beside it (the `▲` after `t`); the hints left out.
  const units: KeyItem[][] = []
  for (const item of full.items) {
    if (isButton(item)) units.push([item])
    else if (item.text === '▲' && units.length > 0) units[units.length - 1]!.push(item)
  }
  const rows: KeyItem[][] = [[]]
  for (const u of units) {
    const last = rows[rows.length - 1]!
    if (last.length > 0 && rowWidth({ kind: 'keys', items: [...last, ...u] }) > cols) rows.push([...u])
    else last.push(...u)
  }
  if (rows.length !== 2 || rows.some(r => rowWidth({ kind: 'keys', items: r }) > cols)) return [one]
  return rows.map(items => ({ kind: 'keys', items }))
}

function helpRows(mode: Mode, cols: number, w: Words, look?: Look, version?: string, rows?: number, at?: number): Row[] {
  const l = w.legend
  const legend: Part[][] = [
    [{ text: SPINNER[2] }, { text: ` ${l.running}  ` }, { text: '✓', color: 'success' }, { text: ` ${l.done}  ` }, { text: '✗', color: 'error' }, { text: ` ${l.failed}  ` }, { text: '■', color: 'warning' }, { text: ` ${l.stopped}` }],
    [{ text: '◌' }, { text: ` ${l.starting}  ` }, { text: '‖', color: 'warning' }, { text: ` ${l.waiting}  ` }, { text: '○' }, { text: ` ${l.idle}` }],
    [
      { text: '●', color: FAMILY_COLOR.opus },
      { text: ' Opus  ' },
      { text: '●', color: FAMILY_COLOR.sonnet },
      { text: ' Sonnet  ' },
      { text: '●', color: FAMILY_COLOR.haiku },
      { text: ' Haiku  ' },
      { text: '◆', color: FAMILY_COLOR.fable },
      { text: ' Fable' },
    ],
    [{ text: 'ctx  ', dim: true }, { text: l.context, flex: true }],
    [
      { text: '     ' },
      { text: weatherFor(0).icon, color: weatherFor(0).color },
      { text: ' <25  ' },
      { text: weatherFor(25).icon, color: weatherFor(25).color },
      { text: ' <50  ' },
      { text: weatherFor(50).icon, color: weatherFor(50).color },
      { text: ' <75  ' },
      { text: '☇', color: weatherFor(75).color },
      { text: ' <90  ' },
      { text: '↯', color: weatherFor(90).color },
      { text: ' 90+' },
    ],
    [{ text: '~    ', dim: true }, { text: l.estimated, flex: true }],
    [{ text: '▲ ▼  ', dim: true }, { text: l.delta, flex: true }],
    [{ text: 'effort ', dim: true }, { text: l.effort, flex: true }],
    [{ text: '≈$   ', dim: true }, { text: l.cost, flex: true }],
    [{ text: '◆    ', color: FAMILY_COLOR.fable }, { text: l.advisor[0], flex: true }],
    [{ text: '     ' }, { text: l.advisor[1], flex: true }],
    [{ text: '     ' }, { text: l.advisor[2], flex: true }],
    [{ text: '▾', color: TITLE_COLOR }, { text: `${w.lang}  `, dim: true }, { text: l.lang, flex: true }],
    [{ text: '▾', color: TITLE_COLOR }, { text: 'Opus ', dim: true }, { text: l.pickers, flex: true }],
    [{ text: `${w.agents} `, dim: true }, { text: l.agents, flex: true }],
    [{ text: '✎    ', color: TITLE_COLOR }, { text: w.messageLegend, flex: true }],
    [{ text: '▣', color: TRUNK_COLOR }, { text: '    ' }, { text: l.workflow, flex: true }],
    // The loop sign (plan 33 §4).
    [{ text: '↻n', color: 'warning' }, { text: '   ' }, { text: w.diet.legend, flex: true }],
    // The optimizations key and its sign (plan 23).
    [{ text: 't', color: TITLE_COLOR }, { text: '    ' }, { text: w.pageHelp.optimizeKey, flex: true }],
    [{ text: '▲', color: 'warning' }, { text: '    ' }, { text: w.pageHelp.optimizeFlag, flex: true }],
    // The Forge HUD's own signs (plan 08): the core at the tree's root, the lamp and its three states.
    ...(look === 'hud'
      ? [
          [{ text: '⬢', color: 'merged' }, { text: '    main' }],
          [
            { text: '◉', color: 'success' },
            { text: `    ${w.hud.nominal}`, color: 'success' },
            { text: ' · ' },
            { text: w.hud.caution, color: 'warning' },
            { text: ' · ' },
            { text: w.hud.critical, color: 'error', flex: true },
          ],
        ]
      : []),
  ]
  // Taller than the pane, it pages (plan 27): nothing left out.
  return pagedRows(
    [titleRow(cols), text(fit([{ text: l.title, bold: true, part: 'heading' }], [], cols)), sep(cols)],
    [
      ...legend.map(parts => text(fit(parts, [], cols))),
      // Paging a help or a page taller than the pane (plan 27).
      text(fit([{ text: 'j k  ', color: TITLE_COLOR }, { text: w.pageHelp.paging, flex: true }], [], cols)),
      sep(cols, { close: true }),
      ...l.keys.map(line => text(fit([{ text: line, dim: true, flex: true }], [], cols))),
      // How to close the pane and open it again from the prompt (the user's request of 2026-11-19).
      text(fit([{ text: l.commands, dim: true, flex: true }], [], cols)),
      // The mod's own version (the user's request of 2026-11-20), then where it lives (2026-11-19): a link a click opens.
      ...aboutRows(cols, w, version),
    ],
    keysRow(mode, cols, 'help', w, false, 'tree'),
    rows,
    at,
    cols,
  )
}

// ── each page's own help (plan 23) ─────────────────────────────────────

/** A help's label column is at most this wide: a wider label stands on a row of its own, its text under it. */
const HELP_COLUMN = 20

/**
 * A text on lines of at most `cells` cells, broken between words; a word wider than a line (a Japanese or Chinese
 * sentence has no spaces) is broken between its characters.
 */
export function wrapText(said: string, cells: number): string[] {
  const out: string[] = []
  let line = ''
  // A sign stays with the word after it (`► Check`), a number with its unit (`15 KB`).
  const words: string[] = []
  for (const word of said.split(/\s+/).filter(Boolean)) {
    const last = words[words.length - 1]
    if (last !== undefined && (/^[►▲▸▾~]$/.test(last) || (/^[~$≈]*\d[\d.,–-]*$/.test(last) && /^(KB|MB|k|%|s|m|h)\b/.test(word)))) words[words.length - 1] = `${last} ${word}`
    else words.push(word)
  }
  for (const word of words) {
    const gap = line ? ' ' : ''
    if (width(line + gap + word) <= cells) {
      line += gap + word
      continue
    }
    if (width(word) <= cells) {
      out.push(line)
      line = word
      continue
    }
    let first = true
    for (const ch of clusters(word)) {
      const piece = (first && line ? ' ' : '') + ch
      if (line && width(line + piece) > cells) {
        out.push(line)
        line = ch
      } else line += piece
      first = false
    }
  }
  if (line || out.length === 0) out.push(line)
  return out
}

/** A help entry: its label, as the page draws it (its own word or sign, in its colors), and what it means. */
type HelpEntry = { label: Part[]; said: string }

/**
 * A help entry's rows: the label in its column (one for the whole page), the text wrapped beside it; a label wider
 * than the column, and every label in the narrow view, on a row of its own, its text indented under it.
 */
function entryRows(e: HelpEntry, column: number, mode: Mode, cols: number): Row[] {
  const cells = sum(e.label)
  if (mode === 'narrow' || cells + 2 > column) {
    return [text(fit(e.label, [], cols)), ...wrapText(e.said, cols - 2).map(line => text(fit([{ text: `  ${line}` }], [], cols)))]
  }
  return wrapText(e.said, cols - column).map((line, i) =>
    text(fit([...(i === 0 ? [...e.label, { text: ' '.repeat(column - cells) }] : [{ text: ' '.repeat(column) }]), { text: line }], [], cols)),
  )
}

/** A text wrapped to the pane's width, a row a line. */
function wrapRows(said: string, cols: number, dim = false): Row[] {
  return wrapText(said, cols).map(line => text(fit([{ text: line, ...(dim ? { dim: true } : {}) }], [], cols)))
}

/**
 * A help or a page in a pane `rows` tall (plan 27): its head and its keys always; nothing between them is left out.
 * Where it does not fit, the rows between show a window, the tree's way (plan 13): a page is the rows shown less one,
 * so the last row of one page is the first of the next; the paging row under it (`▲  ▼  9–16 / 34`, a dim arrow where
 * there is nowhere to go; no `×`, there is no other view to go back to), and `j` / `k` in the keys row while they
 * lead somewhere. A position past the end shows the last page.
 */
function pagedRows(head: Row[], body: Row[], keys: Row, rows: number | undefined, at: number | undefined, cols: number): Row[] {
  if (rows === undefined || head.length + body.length + 1 <= rows) return [...head, ...body, keys]
  const size = Math.max(1, rows - head.length - 2)
  const last = Math.max(0, body.length - size)
  const start = Math.min(Math.max(0, at ?? 0), last)
  const shown = body.slice(start, start + size)
  const step = Math.max(1, size - 1)
  const up = start > 0 ? Math.max(0, start - step) : undefined
  const down = start < last ? Math.min(last, start + step) : undefined
  // After a press the focus ring stays on the arrow pressed while it still leads somewhere, else goes to the other one.
  const upFocus = up !== undefined && up > 0 ? 'page:up' : 'page:down'
  const downFocus = down !== undefined && down < last ? 'page:down' : 'page:up'
  const arrow = (sign: string, to: number | undefined, key: string, focus: string): Part =>
    to === undefined ? { text: sign, dim: true } : { text: sign, color: TITLE_COLOR, press: { kind: 'pageAt', at: to, focus }, key }
  const paging = text(fit([arrow('▲', up, 'page:up', upFocus), { text: '  ' }, arrow('▼', down, 'page:down', downFocus), { text: '  ' }, { text: `${start + 1}–${start + shown.length} / ${body.length}`, flex: true }], [], cols))
  return [...head, ...shown, paging, pagingKeys(keys, up, down, cols)]
}

/**
 * The keys row of a help or a page that pages (plan 27): `j: ▼` while there is more below, `k: ▲` while there is more
 * above, before its own keys; where they do not fit with their labels, every key alone, as the keys row does.
 */
function pagingKeys(keys: Row, up: number | undefined, down: number | undefined, cols: number): Row {
  if (keys.kind !== 'keys') return keys
  const paging: KeyButton[] = [
    ...(down !== undefined ? [{ key: 'key-page-down', hotkey: 'j', label: '▼', press: { kind: 'pageAt', at: down } as Press }] : []),
    ...(up !== undefined ? [{ key: 'key-page-up', hotkey: 'k', label: '▲', press: { kind: 'pageAt', at: up } as Press }] : []),
  ]
  const items: KeyItem[] = [...paging, ...keys.items]
  const row: Row = { kind: 'keys', items }
  return rowWidth(row) <= cols ? row : { kind: 'keys', items: items.map(i => (isButton(i) ? { ...i, label: '' } : i)) }
}

/** A word of the page, as the help's label: bold, as the page's labels (plan 25); a sign in its color. */
function label(word: string): Part[] {
  return [{ text: word, bold: true }]
}

/** A `►` button's look, as a label: the sign and its word in cyan (plan 25). */
function playLabel(word: string): Part[] {
  return signLabel('►', word)
}

/** A button's look with its sign (`✕ keep`, `↺ give back`), as a label: the sign and its word in cyan (plan 25). */
function signLabel(sign: string, word: string): Part[] {
  return [{ text: sign, color: TITLE_COLOR }, { text: ` ${word}`, color: TITLE_COLOR }]
}

/**
 * A page's own help (plan 23): its heading (`Help · Knowledge base`), what its rows, signs and buttons mean in
 * parts, a note, the mod's version and its repository; only `h: back`, to the page.
 */
function pageHelpRows(page: Exclude<HelpPage, 'tree'>, mode: Mode, cols: number, w: Words, o: LayoutOptions, at?: number): Row[] {
  const h = w.pageHelp
  const t = w.kb
  // The project's own size limits (plan 28), as the pages measure against them.
  const limits = limitsOfFacts(o.kb?.facts)
  // A switch's and a choice's signs as the pages draw them (plan 25): `●` lit, `○` cyan; the text says the rest, so
  // the label stays narrow and the page's one column with it.
  const radio: Part[] = [{ text: '●', color: PICKED_COLOR, bold: true }, { text: ' ' }, { text: '○', color: TITLE_COLOR }]
  const toggle = radio
  let name = ''
  let intro: string | undefined
  let parts: HelpEntry[][] = []
  let note: string | undefined
  switch (page) {
    case 'optimize': {
      const k = h.optimize
      name = t.optimize.title
      intro = k.intro
      const sample = { at: 0, verdict: 'leave', byHand: false, further: false, mode: 'quick', report: '' } as const
      parts = [
        [
          { label: label(t.optimize.row), said: k.row },
          { label: [{ text: kilobytes(14_643, w.lang) }], said: k.size },
          { label: verdictParts(sample, w), said: k.verdict },
          { label: [{ text: age(2 * 3_600_000, w.lang), color: TIME_COLOR }], said: k.when },
          { label: [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: kilobytes(limits.core + 5_120, w.lang) }], said: k.over(limits.core / 1024) },
          // Before the frame is set up (plan 30).
          { label: [{ text: t.start.notSetUp, color: INFO_COLOR }], said: k.notSetUp },
        ],
        // The context's row (plan 34 §13): its page compacts and holds the threshold.
        [{ label: label(w.compact.row), said: k.compactSettings }],
        // The Token Diet's row (plan 33), and its new proposals.
        [
          { label: label(w.diet.row), said: k.diet },
          { label: [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: w.diet.fresh(2), color: 'warning' }], said: h.diet.fresh },
        ],
      ]
      note = k.note
      break
    }
    case 'compact': {
      // The compaction's settings page (plan 34): each row as the page draws it, and what the hint does.
      const k = h.compact
      const c = w.compact
      name = c.row
      intro = k.intro
      parts = [
        [
          { label: label(c.row), said: k.context },
          { label: [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: '~$0.08', color: 'warning' }], said: k.worth },
          { label: label(c.floor), said: k.floor },
          { label: label(c.next), said: k.next },
          { label: label(c.last), said: k.last },
        ],
        [
          { label: label(c.profile), said: k.profile },
          { label: label(c.threshold), said: k.threshold },
          { label: label(c.autoOption), said: k.auto },
          { label: label(w.options.labels.sound), said: k.sound },
          { label: label(c.toastOption), said: k.toast },
        ],
        [
          { label: [{ text: '▾', color: TITLE_COLOR, bold: true }], said: k.hint },
          { label: [{ text: '‖', color: 'warning' }], said: k.waits },
          { label: [{ text: '≈$', color: INFO_COLOR }], said: k.cost },
        ],
      ]
      note = c.pageNote
      break
    }
    case 'diet': {
      // The Token Diet page (plan 33): what each of its rows means, as the page draws them.
      const k = h.diet
      const d = w.diet
      name = d.row
      intro = k.intro
      parts = [
        // The switches first, as the page draws them (the user's request of 2026-11-28).
        [
          { label: label(d.option), said: k.option },
          { label: label(d.loopsOption), said: k.loops },
          { label: label(d.toolsOption), said: k.tools },
        ],
        [
          { label: label(d.unused), said: k.unused },
          { label: [{ text: d.weekly('$1.20'), color: INFO_COLOR }], said: k.weekly },
          { label: label(d.groups.builtin), said: k.builtin },
          { label: label(d.groups.mcp), said: k.mcp },
          { label: label(d.groups.instructions), said: k.instructions },
          { label: label(d.groups.skill), said: k.skill },
          { label: label(d.groups.agent), said: k.agent },
          { label: [{ text: '  ' }, { text: '~1.4k', color: INFO_COLOR }], said: k.item },
          { label: label(d.window), said: k.window },
          { label: [{ text: '~', color: INFO_COLOR }], said: k.estimate },
        ],
        // Leaving tools out (plan 33 §5): the buttons as the page draws them.
        [
          { label: playLabel(d.leaveAll), said: k.leaveAll },
          { label: playLabel(d.leaveOut), said: k.leaveOut },
          { label: signLabel('✕', d.keep), said: k.keep },
          { label: label(d.leftOut), said: k.leftOut },
          { label: signLabel('↺', d.giveBackAll), said: k.giveBackAll },
          { label: signLabel('↺', d.giveBack), said: k.giveBack },
          { label: [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: d.fresh(2), color: 'warning' }], said: k.fresh },
        ],
      ]
      note = k.note
      break
    }
    case 'knowledge': {
      const k = h.knowledge
      name = t.title
      parts = [
        [
          { label: label(t.loaded), said: k.loaded(limits.core / 1024) },
          { label: label(t.topics), said: k.topics(limits.topic / 1024) },
          { label: label(t.lastCheck), said: k.lastCheck },
          { label: label(t.saving), said: k.saving },
          { label: label(t.rules), said: k.rules },
          { label: label(t.changed), said: k.changed },
        ],
        [
          // The init first, as the work starts with it (the user's request of 2026-11-28), a group of its own: what it
          // sets up, its button, and `► write`, the approval every skill's proposal waits for.
          { label: label(t.init), said: k.init },
          { label: [{ text: '  ' }, ...playLabel(t.init)], said: t.start.initNew },
          { label: [{ text: '  ' }, ...playLabel(t.write)], said: k.write },
          // Each skill's name: what it does; its two buttons under it, indented.
          { label: label(t.check), said: k.check },
          { label: [{ text: '  ' }, ...playLabel(t.quick)], said: k.quick },
          { label: [{ text: '  ' }, ...playLabel(t.thorough)], said: k.thorough },
          { label: label(t.learn), said: k.learn },
          { label: [{ text: '  ' }, ...playLabel(t.now)], said: k.now },
          { label: [{ text: '  ' }, ...playLabel(t.propose)], said: k.propose },
          // The optimizer (plan 32): its name, its buttons, and `► go` for the full pass that stopped at its estimate.
          { label: label(t.opt.label), said: k.optimize },
          { label: [{ text: '  ' }, ...playLabel(t.opt.plan)], said: k.plan },
          { label: [{ text: '  ' }, ...playLabel(t.opt.tidy)], said: k.tidy },
          { label: [{ text: '  ' }, ...playLabel(t.opt.full)], said: k.full },
          { label: [{ text: '  ' }, ...playLabel(t.opt.go)], said: k.go },
          // The run's words in the pages' blue; its signs (`‖`, the spinner) would widen the help's one column.
          { label: [{ text: `${t.queued} · ${t.started}`, color: INFO_COLOR }], said: k.runs },
          { label: [{ text: '▲', color: 'warning' }], said: k.trouble },
          // The guided start (plan 30): the block, the cue beside the next step, a step that waits.
          { label: [{ text: t.start.title, bold: true }], said: k.guide },
          { label: [{ text: `← ${t.start.startHere}`, color: INFO_COLOR }], said: k.cue },
          { label: [{ text: t.start.afterInit, dim: true }], said: k.locked },
        ],
        [
          { label: radio, said: k.pick },
          { label: label(t.mode), said: k.mode },
          // The size limits' rows (plan 28), as the page draws them.
          { label: [{ text: '−', color: TITLE_COLOR }, { text: ` ${limits.core / 1024} KB ` }, { text: '+', color: TITLE_COLOR }], said: k.limits },
          { label: label(t.labels.kbCheck), said: k.way },
          { label: label(t.labels.kbAuto), said: k.auto },
          { label: label(t.labels.kbAutoModel), said: k.autoModel },
          { label: label(t.labels.kbAutoLearn), said: k.autoLearn },
        ],
      ]
      note = k.note
      break
    }
    case 'options': {
      const k = h.options
      name = w.options.title
      intro = k.intro
      parts = [
        [
          { label: toggle, said: k.toggle },
          { label: [{ text: '−', color: TITLE_COLOR }, { text: ' 56 ' }, { text: '+', color: TITLE_COLOR }], said: k.number },
          { label: [{ text: '▸', color: TITLE_COLOR }], said: k.page },
          { label: [{ text: '56' }], said: k.locked },
          { label: [{ text: '▾', color: TITLE_COLOR }, { text: LANGS.find(l => l.code === w.lang)?.name ?? w.lang }], said: k.lang },
        ],
      ]
      break
    }
    case 'sounds': {
      const k = h.sounds
      name = w.sounds.title
      intro = k.intro
      parts = [
        [
          { label: label(w.options.labels.sound), said: k.master },
          { label: [{ text: '►', color: TITLE_COLOR }], said: k.play },
          { label: toggle, said: k.event },
        ],
      ]
      break
    }
    case 'notices': {
      const k = h.notices
      name = w.notices.title
      intro = k.intro
      parts = [
        [
          { label: label(w.options.labels.notify), said: k.master },
          { label: [{ text: '►', color: TITLE_COLOR }], said: k.test },
          { label: [{ text: '✓', color: 'success' }, { text: ' ' }, { text: '✗', color: 'error' }], said: k.last },
          { label: label(w.options.labels.noticeGap), said: k.gap },
        ],
      ]
      break
    }
  }
  const head: Row[] = [titleRow(cols), text(fit([{ text: h.title(name), bold: true, part: 'heading' }], [], cols)), sep(cols)]
  // Paging a help or a page taller than the pane (plan 27), on every help.
  parts = [...parts, [{ label: [{ text: 'j k', color: TITLE_COLOR }], said: h.paging }]]
  // One label column for the whole page; the parts apart by a separator, the intro before them.
  const column = Math.min(HELP_COLUMN, Math.max(0, ...parts.flat().map(e => sum(e.label))) + 2)
  const body: Row[] = [
    ...(intro ? [...wrapRows(intro, cols), sep(cols)] : []),
    ...parts.flatMap((entries, i) => [...(i > 0 ? [sep(cols)] : []), ...entries.flatMap(e => entryRows(e, column, mode, cols))]),
    sep(cols, { close: true }),
    ...(note ? wrapRows(note, cols, true) : []),
    // The page's guide beside the repository: its file's name, a language's own word.
    ...aboutRows(cols, w, o.version, guideOf(page, w.lang)),
  ]
  // Taller than the pane, it pages (plan 27): nothing left out.
  return pagedRows(head, body, keysRow(mode, cols, 'help', w, false, page), o.rows, at, cols)
}

/**
 * The guide a page's help links under the repository's, in `docs/`: the Token Diet's (plan 33,
 * question 27), the knowledge base's and the context page's (the user's requests of 2026-11-29).
 */
const GUIDES: Partial<Record<HelpPage, string>> = { diet: 'TOKEN_DIET', knowledge: 'KNOWLEDGE_BASE', compact: 'CONTEXT' }

/**
 * A page's guide in the pane's language (the user's request of 2026-11-29): every guide has a
 * translation in each of the pane's languages, `TOKEN_DIET.hu.md`; English is `TOKEN_DIET.md`.
 * The file's name is the label.
 */
export function guideOf(page: HelpPage, lang: Lang): { label: string; url: string } | undefined {
  const name = GUIDES[page]
  if (name === undefined) return undefined
  const file = lang === 'en' ? `${name}.md` : `${name}.${lang}.md`
  return { label: file, url: `${REPO_URL}/blob/main/docs/${file}` }
}

/**
 * The help's last lines, about the mod: its version, where it could be read
 * (the user's request of 2026-11-20), and its repository, a link a click opens.
 * The labels in one column.
 */
function aboutRows(cols: number, w: Words, version: string | undefined, guide?: { label: string; url: string }): Row[] {
  const pad = Math.max(width(w.version), width('GitHub'), guide ? width(guide.label) : 0) + 2
  const label = (t: string): Part => ({ text: `${t}${' '.repeat(pad - width(t))}`, dim: true })
  const link = (t: string, url: string): Row => text(fit([label(t), { text: url, href: url, color: TITLE_COLOR, flex: true }], [], cols))
  return [...(version ? [text(fit([label(w.version), { text: version, flex: true }], [], cols))] : []), link('GitHub', REPO_URL), ...(guide ? [link(guide.label, guide.url)] : [])]
}

// ── options page ────────────────────────────────────────────────────────

/**
 * A number option's bounds and step; the limit thresholds bound each other (red
 * stays above yellow). `steps`: the values it walks instead of a step; `seconds`:
 * a time, drawn as one (0 as off).
 */
type NumberSpec = { min: number; max: number; step: number; percent?: true; steps?: readonly number[]; seconds?: true; minutes?: true; offAtZero?: true }

function numberSpec(field: OptionField, v: Settings['values']): NumberSpec | undefined {
  switch (field) {
    case 'noticeGap':
      return { min: 0, max: 60, step: 0, steps: NOTICE_GAPS, seconds: true }
    case 'kbAutoMinutes':
      return { min: 0, max: 30, step: 0, steps: KB_MINUTES, minutes: true }
    case 'compactAt':
      return { min: 0, max: 90, step: 0, steps: COMPACT_STEPS, percent: true, offAtZero: true }
    case 'columns':
      return { min: 36, max: 120, step: 4 }
    case 'logRows':
      return { min: 0, max: 20, step: 1 }
    case 'limitWarnAt':
      return { min: 5, max: Math.min(95, Number(v.limitAlertAt) - 5), step: 5, percent: true }
    case 'limitAlertAt':
      return { min: Math.max(10, Number(v.limitWarnAt) + 5), max: 100, step: 5, percent: true }
    default:
      return undefined
  }
}

/**
 * An option's value as the page's buttons: `on` / `off`, a press switching it
 * (on in the chosen color); a number between `−` and `+`, each a step, held
 * to its bounds (a bound's sign dim and still). A locked one shows its value alone.
 */
function optionValue(field: OptionField, value: boolean | number | string, v: Settings['values'], locked: boolean, w: Words, dim = false): Part[] {
  const key = `option:${field}`
  if (typeof value === 'string') return [{ text: value }]
  if (typeof value === 'boolean') {
    // A switch as a radio sign and its value (plan 25): `● on` lit, `○ off` cyan, a press flips it. One that cannot be
    // pressed (a policy locks it, or it waits on another: the knowledge base's automation, plan 22 §4) is dim.
    const shown = `${value ? '●' : '○'} ${(value ? w.on : w.off).replace(/^\s*·\s*/, '')}`
    if (locked || dim) return [{ text: shown, dim: true }]
    const look: Partial<Part> = value ? { color: PICKED_COLOR, bold: true } : { color: TITLE_COLOR }
    return [{ text: shown, ...look, press: { kind: 'option', field, value: !value }, key }]
  }
  const spec = numberSpec(field, v)
  // A time is a time value: in the times' color, as every one (0 is off, no time).
  const shown: Part = spec?.seconds || spec?.minutes
    ? value > 0
      ? { text: spec.minutes ? `${value}${w.units.m}` : duration(value * 1000, w.lang), color: TIME_COLOR }
      : { text: w.off.replace(/^\s*·\s*/, ''), ...(dim ? { dim: true } : {}) }
    : spec?.offAtZero && value === 0
      ? { text: w.off.replace(/^\s*·\s*/, ''), ...(dim ? { dim: true } : {}) }
      : { text: `${value}${spec?.percent ? '%' : ''}` }
  if (locked || !spec) return [shown]
  // The next value down and up: a step, or the next of the values it walks.
  const down = spec.steps ? ([...spec.steps].reverse().find(x => x < value) ?? value) : Math.max(spec.min, value - spec.step)
  const up = spec.steps ? (spec.steps.find(x => x > value) ?? value) : Math.min(spec.max, value + spec.step)
  const minus: Part = down < value ? { text: '−', color: TITLE_COLOR, press: { kind: 'option', field, value: down }, key: `${key}:down` } : { text: '−', dim: true }
  const plus: Part = up > value ? { text: '+', color: TITLE_COLOR, press: { kind: 'option', field, value: up }, key: `${key}:up` } : { text: '+', dim: true }
  return [minus, { text: ' ' }, shown, { text: ' ' }, plus]
}

/**
 * The options page (`o`, the user's request of 2026-11-19, plan 06): each of
 * the mod's options a row, its name on the left and its value as buttons on
 * the right, a dim line about it under it (normal and wide views); the
 * language by its own name, its `▾` opening the language panel; a note that
 * the choices go into Claude Code's settings. In a short pane the lines about
 * the options go first, then the note.
 */
function optionsRows(s: TreeState, ui: TreeUi, mode: Mode, cols: number, w: Words, o: LayoutOptions): Row[] {
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const locked = new Set(o.settings?.locked ?? [])
  const t = w.options
  const lines: Array<{ row: Row }> = []
  for (const field of OPTION_ORDER) {
    lines.push({ row: text(fit([{ text: t.labels[field], flex: true }], optionValue(field, v[field], v, locked.has(field), w), cols, true)) })
    if (mode !== 'narrow') lines.push({ row: text(fit([{ text: `  ${t.about[field]}`, dim: true, flex: true }], [], cols)) })
    // The sounds page (plan 09) and the notifications page (plan 12): how many events are on, and `▸` to open it.
    if (field === 'sound') lines.push({ row: pageRow('sounds', w.sounds.open, SOUND_EVENTS.filter(e => v[SOUND_OPTION[e]] !== false).length, SOUND_EVENTS.length, cols) })
    if (field === 'notify') lines.push({ row: pageRow('notices', w.notices.open, NOTICE_EVENTS.filter(e => v[NOTICE_OPTION[e]] !== false).length, NOTICE_EVENTS.length, cols) })
  }
  const press: Press = { kind: 'picker', id: 'lang' }
  const name = LANGS.find(l => l.code === w.lang)?.name ?? w.lang
  lines.push({
    row: text(fit([{ text: t.language, flex: true }], [{ text: '▾', color: TITLE_COLOR, press, key: 'picker:lang' }, { text: name, press, key: 'picker:lang' }], cols, true)),
  })
  const panel = ui.picker === 'lang' ? panelRows('lang', s, ui, cols, w) : []
  // The heading, and at its right the mod's own version, dim, where it fits beside the heading
  // whole (the user's choice of 2026-11-20: the page that also holds the Auto-update switch).
  const heading: Part[] = [{ text: t.title, bold: true, part: 'heading' }]
  const version = firstFit(heading, o.version ? [[{ text: `v${o.version}`, dim: true }], []] : [[]], cols)
  const head: Row[] = [titleRow(cols), ...panel, text(fit(heading, version, cols)), sep(cols)]
  const note: Row[] = [sep(cols, { close: true }), text(fit([{ text: t.note, dim: true, flex: true }], [], cols))]
  // Taller than the pane, it pages (plan 27): nothing left out, the lines about the options and the note neither.
  return pagedRows(head, [...lines.map(l => l.row), ...note], keysRow(mode, cols, 'options', w), o.rows, ui.pageAt, cols)
}

/** The options page's row to a page of events: its name, how many of them are on, `▸`; the whole row opens it. */
function pageRow(page: 'sounds' | 'notices', name: string, on: number, all: number, cols: number): Row {
  const press: Press = page === 'sounds' ? { kind: 'sounds' } : { kind: 'notices' }
  // The whole row is a button: its name cyan (plan 25).
  return { kind: 'press', key: page, press, segs: fit([{ text: name, color: TITLE_COLOR, flex: true }], [{ text: `${on}/${all} ` }, { text: '▸', color: TITLE_COLOR }], cols, true) }
}

/**
 * A page of events under the options page, the sounds' (plan 09) or the
 * notifications' (plan 12): the switch for them all first, then each event
 * with `►` to try it now and its own switch, a line about it under it (normal
 * and wide views). In a short pane the lines about them go first, then the note.
 */
function eventRows(
  view: 'sounds' | 'notices',
  rows: ReadonlyArray<{ field: PageOption; test?: Press; key?: string }>,
  title: string,
  noteText: string,
  mode: Mode,
  cols: number,
  w: Words,
  o: LayoutOptions,
  status?: Row,
  at?: number,
): Row[] {
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const locked = new Set(o.settings?.locked ?? [])
  const t = w.options
  const lines: Row[] = []
  for (const { field, test, key } of rows) {
    const tryIt: Part[] = test ? [{ text: '►', color: TITLE_COLOR, press: test, key }, { text: '  ' }] : []
    lines.push(text(fit([{ text: t.labels[field], flex: true }], [...tryIt, ...optionValue(field, v[field], v, locked.has(field), w)], cols, true)))
    if (mode !== 'narrow') lines.push(text(fit([{ text: `  ${t.about[field]}`, dim: true, flex: true }], [], cols)))
  }
  // The line under the heading (the notifications' last outcome) stays with it.
  const head: Row[] = [titleRow(cols), text(fit([{ text: title, bold: true, part: 'heading' }], [], cols)), ...(status ? [status] : []), sep(cols)]
  const note: Row[] = [sep(cols, { close: true }), text(fit([{ text: noteText, dim: true, flex: true }], [], cols))]
  // Taller than the pane, it pages (plan 27): nothing left out.
  return pagedRows(head, [...lines, ...note], keysRow(mode, cols, view, w), o.rows, at, cols)
}

/** The sounds page (plan 09, the user's request of 2026-11-19): `►` plays the event's sound now. */
function soundsRows(mode: Mode, cols: number, w: Words, o: LayoutOptions, at?: number): Row[] {
  const rows = [{ field: 'sound' as const }, ...SOUND_EVENTS.map(e => ({ field: SOUND_OPTION[e], test: { kind: 'testSound', event: e } as Press, key: `test:${e}` }))]
  return eventRows('sounds', rows, w.sounds.title, w.sounds.note, mode, cols, w, o, undefined, at)
}

/** The notifications page (plan 12, the user's decisions of 2026-11-20), as the sounds page: `►` sends the event's notification now. */
function noticesRows(mode: Mode, cols: number, w: Words, o: LayoutOptions, at?: number): Row[] {
  const rows = [
    { field: 'notify' as const },
    ...NOTICE_EVENTS.map(e => ({ field: NOTICE_OPTION[e], test: { kind: 'testNotice', event: e } as Press, key: `notice:${e}` })),
    // How often one kind at most (plan 19 §4): after the events, before the note.
    { field: 'noticeGap' as const },
  ]
  const last = o.lastNotice
  return eventRows('notices', rows, w.notices.title, w.notices.note, mode, cols, w, o, last?.at !== undefined ? noticeStatus(last, last.at, cols, w) : undefined, at)
}

/**
 * What came of the last notification, under the notifications page's heading
 * (plan 14): `last: ✓ sent as a Windows notification  15:35`, `last: ✗ no
 * notification was shown (no-channel)`; the sign green or red, the time in
 * the times' color.
 */
function noticeStatus(last: TreeNotice, at: number, cols: number, w: Words): Row {
  const n = w.notices
  const shown = last.kind === 'sent' || last.kind === 'windows'
  const said = last.kind === 'sent' ? n.lastSent(last.channel ?? '') : last.kind === 'windows' ? n.viaWindows : `${n.notShown} (${last.reason ?? '?'})`
  const left: Part[] = [{ text: `${w.lastCall.trim()} `, dim: true }, shown ? { text: '✓', color: 'success' } : { text: '✗', color: 'error' }, { text: ' ' }, { text: said, flex: true }]
  return text(fit(left, [{ text: ` ${clock(at)}`, color: TIME_COLOR }], cols))
}

function glance(s: TreeState, cols: number, o: LayoutOptions, w: Words): Row {
  const count = (states: readonly string[]): number => s.agents.filter(a => states.includes(a.state)).length
  const running = count(['running', 'starting'])
  const waiting = count(['waiting'])
  const done = count(['done'])
  const failed = count(['failed'])
  const what = [
    modelName(s.main.model)?.long ?? 'main',
    running > 0 ? w.glance.running(running) : '',
    waiting > 0 ? w.glance.waiting(waiting) : '',
    done > 0 ? w.glance.done(done) : '',
    failed > 0 ? w.glance.failed(failed) : '',
  ]
    .filter(Boolean)
    .join(' · ')
  const right = [s.advisor.total > 0 ? `◆${s.advisor.total}` : '', cost(s.main.costUsd, s.main.hasUnknownPrice)].filter(Boolean).join(' · ')
  const lead: Part = anyActive(s) ? { text: spin(o), color: modelColor(s.main.model) } : { text: '○', dim: true }
  return text(fit([lead, { text: ' ' }, { text: what, flex: true }], right ? [{ text: right, dim: true }] : [], cols))
}

// ── the optimizations page and the knowledge base page (plan 22) ─────────

/**
 * A check's verdict: its sign and its word in one color (`✓` green, `▲` yellow: never the color alone; plan 25). One
 * the optimizer has carried out since (`done`, `actedOn`) is green with its word: `✓ tidy it · done` (plan 32 §15).
 */
function verdictParts(c: NonNullable<KbFacts['check']>, w: Words, done = false): Part[] {
  const v = w.kb.verdict
  const word = c.verdict === 'leave' ? (c.over ? v.leaveOver : v.leave) : c.verdict === 'split' ? (c.further ? v.further : v.split) : c.byHand ? v.byHand : v.tidy
  const color = c.verdict === 'leave' || done ? 'success' : 'warning'
  const sign = c.verdict === 'leave' || done ? '✓' : '▲'
  return [{ text: sign, color }, { text: ' ' }, { text: word, color }, ...(done ? [{ text: ` · ${v.done}`, color }] : [])]
}

/**
 * Whether the keys row's `t` carries the knowledge base's `▲` (plan 22 §5): its trouble only with the automation on
 * (and a check that counts); the compaction's hint whenever the learning does not run on its own after one. Never
 * without a knowledge base.
 */
export function kbFlag(kb: TreeKb | undefined, v: Settings['values']): boolean {
  const f = kb?.facts
  if (!f || f.core.files.length === 0) return false
  if (v.kbAuto === true && v.kbCheck !== 'off' && troubles(f).length > 0) return true
  return v.kbAutoLearn !== true && kb?.compacted !== undefined
}

/**
 * A run the page started (plan 25): `‖ queued 14:03` (yellow, waiting) while Claude Code holds it, then the spinner in
 * the session model's color, `started 14:03`; one the mod started itself says so. The words in the pages' blue.
 */
function runParts(kb: TreeKb | undefined, skill: KbSkill, w: Words, o: LayoutOptions, model: string | undefined): Part[] {
  const run = kb?.runs?.[skill]
  if (!run) return []
  const t = w.kb
  const sign: Part = run.started !== undefined ? { text: o.animate ? spin(o) : '◌', color: modelColor(model), ...(o.animate ? { live: true as const } : {}) } : { text: '‖', color: 'warning' }
  return [
    ...(run.auto ? [{ text: `${t.byItself} · `, color: INFO_COLOR }] : []),
    sign,
    { text: ` ${run.started !== undefined ? t.started : t.queued} `, color: INFO_COLOR },
    { text: clock(run.started ?? run.at), color: TIME_COLOR },
  ]
}

/** An estimate in dollars, `≈ $3–6` (`≈ $0.3–0.5` under a dollar); one number where both round alike. */
function dollarRange(low: number, high: number): string {
  const d = (x: number): string => (x < 1 ? x.toFixed(1) : String(Math.round(x)))
  return d(low) === d(high) ? `≈ $${d(low)}` : `≈ $${d(low)}–${d(high)}`
}

/** A `►` button: the sign and its word in cyan, one button (plan 25: what can be pressed is cyan). */
function playButton(word: string, press: Press, key: string): Part[] {
  return signButton('►', word, press, key)
}

/** A button with its sign (`✕ keep`, `↺ give back`): the sign and its word cyan, both pressing it (plan 25). */
function signButton(sign: string, word: string, press: Press, key: string): Part[] {
  return [
    { text: sign, color: TITLE_COLOR, press, key },
    { text: ` ${word}`, color: TITLE_COLOR, press, key },
  ]
}

/** Buttons side by side, three spaces apart, under what they act on; one a row where they do not fit: never cut. */
function buttonRows(buttons: Part[][], cols: number, indent = '    '): Row[] {
  const all = buttons.flatMap((b, i): Part[] => (i > 0 ? [{ text: '   ' }, ...b] : b))
  if (width(indent) + sum(all) <= cols) return [text(fit([{ text: indent }, ...all], [], cols))]
  return buttons.map(b => text(fit([{ text: width(indent) + sum(b) <= cols ? indent : '  ' }, ...b], [], cols)))
}

/**
 * The Token Diet's new proposals (plan 33 §2): tools or servers it would leave out that the person has not yet seen
 * on its page. They put `▲ n new` on the optimizations page's row and a `▲` beside `t`; none with the Token Diet or
 * its tools part off.
 */
export function dietFresh(diet: TreeDiet | undefined, v: Settings['values']): number {
  if (v.tokenDiet === false || v.dietTools === false || !diet?.measure) return 0
  const skip = new Set([...(diet.out ?? []).map(x => x.name), ...(diet.kept ?? []), ...(diet.seen ?? [])])
  return diet.measure.items.filter(i => i.proposed && !skip.has(i.name)).length
}

/**
 * The knowledge base's frame set up (plan 30): a core with a policy. Until then the page leads through the init, and
 * the check and the learning wait for it. A core without topic files counts once the policy is there: an existing
 * core's init adds the rules beside it, and the optimizer splits it (live check, plan 32 §15). The learning rule is no
 * condition (plan 37): a person may leave it out, and the page then said nothing but the init, whose write had nothing
 * to write (the second project, 2026-12-01).
 */
export function frameReady(f: KbFacts): boolean {
  return (f.case === 'kb' || f.case === 'core-without-map') && !f.missing.includes('policy')
}

/**
 * The next step's button (plan 30): cyan and bright cyan by turns, four frames each (a second a round at work, the
 * ticker's pace), its parts live so an idle pane keeps drawing it. Without motion it stands still, bold; its cue's
 * words say the rest, so the color is never the only sign.
 */
function pulsed(parts: Part[], o: LayoutOptions): Part[] {
  if (!o.animate) return parts.map(p => ({ ...p, bold: true }))
  const lit = Math.floor(o.frame / 4) % 2 === 0
  // A loud light the eye catches (the user's request of 2026-11-27: bright cyan was too close to cyan):
  // the tree's pulse white, on a light theme blue, where white would wipe the word out.
  const flash = o.theme === 'light' ? 'blue' : PULSE_COLOR
  return parts.map(p => ({ ...p, color: lit ? flash : TITLE_COLOR, bold: true, live: true }))
}

/** A label padded to its column, at least a space after it: bold (plan 25), or dim where it cannot be used. */
function column(label: string, cells: number, dim = false): Part {
  return { text: `${label}${' '.repeat(Math.max(1, cells - width(label)))}`, ...(dim ? { dim: true } : { bold: true }) }
}

/**
 * Choices side by side, as radio buttons (plan 25): `● script` the chosen one (`PICKED_COLOR`, bold), `○ model` each
 * other, cyan where it may be pressed and dim where it may not; two spaces between them.
 */
function choiceParts(choices: ReadonlyArray<{ word: string; press?: Press; key: string; picked: boolean }>): Part[] {
  return choices.flatMap((c, i): Part[] => [
    ...(i > 0 ? [{ text: '  ' }] : []),
    c.picked
      ? { text: `● ${c.word}`, color: PICKED_COLOR, bold: true }
      : c.press
        ? { text: `○ ${c.word}`, color: TITLE_COLOR, press: c.press, key: c.key }
        : { text: `○ ${c.word}`, dim: true },
  ])
}

/**
 * A label (bold, plan 25) and its value on the right; where the two do not fit whole side by side (a narrow pane, a
 * long language), the value on a row of its own under it: a label is never cut for a choice (plan 25, `Tanul…`).
 */
function valueRows(label: string, value: readonly Part[], cols: number): Row[] {
  if (cols - (sum(value) + 1) >= width(label)) return [text(fit([{ text: label, bold: true, flex: true }], value, cols, true))]
  const head = text(fit([{ text: label, bold: true, flex: true }], [], cols))
  if (sum(value) + 2 <= cols) return [head, text(fit([{ text: '  ' }, ...value], [], cols))]
  // Choices too wide for a row of their own as well: one a row, never a choice cut (plan 25, 36 columns).
  const groups: Part[][] = [[]]
  for (const p of value) {
    if (p.text === '  ' && p.press === undefined) groups.push([])
    else groups[groups.length - 1]!.push(p)
  }
  return [head, ...groups.map(g => text(fit([{ text: '  ' }, ...g], [], cols)))]
}

/**
 * A label (bold) with a button beside it, two spaces after it, and its value on the right: the Token Diet's `► leave
 * out all` beside a group and `↺ give back all` beside `Left out` (the user's request of 2026-11-30). Where the three
 * do not fit side by side, the label and its value as `valueRows` puts them, the button on a row of its own under
 * them: never cut.
 */
function labelButtonRows(label: string, button: Part[], value: readonly Part[], cols: number): Row[] {
  const left: Part[] = [{ text: label, bold: true }, { text: '  ' }, ...button]
  if (sum(left) + 1 + sum(value) <= cols) return [text(fit(left, value, cols, true))]
  return [...valueRows(label, value, cols), ...buttonRows([button], cols, '  ')]
}

/**
 * The optimizations page (plan 22 §2.2): a row a technique, the whole row a button to its page, with a short state:
 * the knowledge base's size, the last verdict and when; a line about it; the note. In a short pane the line about it
 * goes first, then the note.
 */
function optimizeRows(mode: Mode, cols: number, w: Words, o: LayoutOptions, s: TreeState, ui: TreeUi): Row[] {
  const t = w.kb
  const f = o.kb?.facts
  const c = f?.check
  const size: Part[] =
    f?.core.bytes !== undefined && f.core.files.length > 0
      ? f.core.bytes > limitsOfFacts(f).core
        ? [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: kilobytes(f.core.bytes, w.lang), color: 'warning' }]
        : [{ text: kilobytes(f.core.bytes, w.lang), color: INFO_COLOR }]
      : []
  const verdict = c ? verdictParts(c, w, actedOn(f)) : []
  const when: Part[] = c ? [{ text: age(o.now - c.at, w.lang), color: TIME_COLOR }] : []
  const join = (...groups: Part[][]): Part[] => groups.filter(g => g.length > 0).flatMap((g, i) => (i > 0 ? [{ text: ' · ' }, ...g] : g))
  // Before the frame is set up (plan 30): `not set up · ← start here ▸`, its `▸` pulsing toward the page.
  const fresh = f !== undefined && !frameReady(f)
  const arrow: Part[] = [{ text: ' ' }, ...(fresh ? pulsed([{ text: '▸', color: TITLE_COLOR }], o) : [{ text: '▸', color: TITLE_COLOR }])]
  // The whole row is a button: its name cyan (plan 25).
  const name: Part[] = [{ text: t.optimize.row, color: TITLE_COLOR }]
  const unset: Part[] = [{ text: t.start.notSetUp, color: INFO_COLOR }]
  const candidates: Part[][] = fresh
    ? [[...join(unset, [{ text: `← ${t.start.startHere}`, color: INFO_COLOR }]), ...arrow], [...unset, ...arrow], [arrow[1]!]]
    : [[...join(size, verdict, when), ...arrow], [...join(size, verdict), ...arrow], [...join(size, verdict.slice(0, 1)), ...arrow], [...join(size), ...arrow], [arrow[1]!]]
  const right = firstFit(name, candidates, cols)
  const row: Row = { kind: 'press', key: 'knowledge', press: { kind: 'knowledge' }, segs: fit([{ ...name[0]!, flex: true }], right, cols, true) }
  const head: Row[] = [titleRow(cols), text(fit([{ text: t.optimize.title, bold: true, part: 'heading' }], [], cols)), sep(cols)]
  // A line about a row, wrapped, never cut (plan 27): the Token Diet's is longer than the others.
  const aboutOf = (said: string): Row[] => (mode === 'narrow' ? [] : wrapText(said, Math.max(10, cols - 2)).map(l => text(fit([{ text: `  ${l}`, dim: true, flex: true }], [], cols))))
  const note: Row[] = [sep(cols, { close: true }), text(fit([{ text: t.optimize.note, dim: true, flex: true }], [], cols))]
  // One thing pulses at a time (plan 33 §2): the knowledge base's start before the Token Diet's news.
  const diet = dietRow(cols, w, o, fresh)
  // The context's row (plan 34 §13, the user's request of 2026-11-29): it opens the context's page, where the
  // compaction runs now (plan 26) and its threshold is set.
  const settings: Row[] = [compactSettingsRow(s, cols, w, o), ...aboutOf(w.compact.settingsAbout)]
  const body: Row[] = [row, ...aboutOf(t.optimize.about), ...settings, diet, ...aboutOf(w.diet.about), ...note]
  // Taller than the pane, it pages (plan 27): nothing left out.
  return pagedRows(head, body, keysRow(mode, cols, 'optimize', w), o.rows, ui.pageAt, cols)
}

/**
 * The optimizations page's row for the compaction (plan 26): `Context`, the share and the tokens in the pages' blue,
 * a yellow `▲` from 75% (where the HUD's lamp says CAUTION); the whole row opens the compaction's panel (`▾`). While
 * one the pane asked for waits or runs, its state instead, and no button. None while the context is unknown.
 */
function compactRow(s: TreeState, cols: number, w: Words, o: LayoutOptions): Row | undefined {
  const p = s.main.contextPercent
  if (p === undefined) return undefined
  const motion = o.animate ? o.frame : undefined
  const pending = compactPending(s, o.now)
  // From 75%, or where the compaction's hint stands (plan 34): `▲` and a yellow share.
  const high = p >= 75 || compactHinting(s, pending)
  const open = compactable(s) && !pending
  const used = s.main.contextTokens
  const window = s.main.contextWindow
  // An estimate (a session's start, a compaction since) with its `~`, as the header's (the live check of 2026-11-29).
  const est = s.main.contextEstimated ? '~' : ''
  const share: Part[] = high ? [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: `${est}${Math.round(p)}%`, color: 'warning' }] : [{ text: `${est}${Math.round(p)}%`, color: INFO_COLOR }]
  const amount: Part[] = used !== undefined && window ? [{ text: ' · ' }, { text: `${est}${tokensFine(used)} / ${windowSize(window)}`, color: INFO_COLOR }] : []
  const state: Part[] = pending
    ? s.main.isBusy
      ? [{ text: '‖', color: 'warning' }, { text: ` ${w.kb.queued}`, color: INFO_COLOR }]
      : [{ text: motion !== undefined ? SPINNER[motion % SPINNER.length]! : '◌', color: modelColor(s.main.model), ...(motion !== undefined ? { live: true as const } : {}) }, { text: ` ${w.compact.running}`, color: INFO_COLOR }]
    : []
  const sign: Part[] = open ? [{ text: ' ' }, { text: '▾', color: TITLE_COLOR }] : []
  const name: Part = { text: w.compact.row, ...(open ? { color: TITLE_COLOR } : {}), flex: true }
  const right = pending ? firstFit([name], [state, []], cols) : firstFit([name], [[...share, ...amount, ...sign], [...share, ...sign], sign], cols)
  const segs = fit([name], right, cols, true)
  return open ? { kind: 'press', key: 'picker:compact', press: { kind: 'picker', id: 'compact' }, segs } : text(segs)
}

/**
 * The optimizations page's row for the Token Diet (plan 33 §2): its name in cyan, the last measurement's unused part
 * a request in the pages' blue, `▸`; while one runs, the spinner; before the first, `not measured yet`; with the option
 * off, `off`. New proposals add a yellow `▲ 2 new`, and the `▸` pulses unless `quiet` (another row pulses). The whole
 * row opens its page.
 */
function dietRow(cols: number, w: Words, o: LayoutOptions, quiet = false): Row {
  const d = w.diet
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const m = o.diet?.measure
  const name: Part = { text: d.row, color: TITLE_COLOR, flex: true }
  const fresh = dietFresh(o.diet, v)
  const news: Part[] = fresh > 0 ? [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: d.fresh(fresh), color: 'warning' }] : []
  const sign: Part = { text: '▸', color: TITLE_COLOR }
  const arrow: Part[] = [{ text: ' ' }, ...(fresh > 0 && !quiet ? pulsed([sign], o) : [sign])]
  const state: Part[] =
    v.tokenDiet === false
      ? [{ text: w.off.replace(/^\s*·\s*/, ''), dim: true }]
      : o.diet?.measuring
        ? [{ text: o.animate ? spin(o) : '◌', color: TITLE_COLOR, ...(o.animate ? { live: true as const } : {}) }, { text: ` ${d.measuring}`, color: INFO_COLOR }]
        : !m
          ? [{ text: d.notMeasured, color: INFO_COLOR }]
          : m.sessions < MIN_MEASURE
            ? [{ text: d.tooFew(m.sessions, MIN_MEASURE), color: INFO_COLOR }]
            : [{ text: d.unusedShort(tokensFine(m.tokens)), color: INFO_COLOR }]
  const short: Part[] = m && m.sessions >= MIN_MEASURE && v.tokenDiet !== false && !o.diet?.measuring ? [{ text: `~${tokensFine(m.tokens)}`, color: INFO_COLOR }] : []
  const join = (a: Part[], b: Part[]): Part[] => (a.length > 0 && b.length > 0 ? [...a, { text: ' · ' }, ...b] : [...a, ...b])
  const right = firstFit([name], [[...join(state, news), ...arrow], [...join(short, news), ...arrow], [...news, ...arrow], [...short, ...arrow], [arrow[1]!]], cols)
  return { kind: 'press', key: 'diet', press: { kind: 'diet' }, segs: fit([name], right, cols, true) }
}

/** A week's dollars as the Token Diet says them: `$0.84`, `$12`. */
function dollars(usd: number): string {
  return `$${usd < 100 ? usd.toFixed(2) : Math.round(usd)}`
}

/**
 * The Token Diet page (plan 33 §2, §3): its options first (the user's request of 2026-11-28, the live check: what can
 * be switched stands at the top), then what every request carries that this project's sessions never used, in tokens
 * a request and as a week's cost; by group (built-in tools and MCP servers one by one under theirs, a proposal with
 * its buttons; their instructions, skills and agent types measured only); what is left out; what it rests on; a note.
 * Taller than the pane, it pages (plan 27).
 */
function dietRows(mode: Mode, cols: number, w: Words, o: LayoutOptions, model: string | undefined, at?: number): Row[] {
  const d = w.diet
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const locked = new Set(o.settings?.locked ?? [])
  const m = o.diet?.measure
  const on = v.tokenDiet !== false
  const lines: Row[] = []
  const add = (...rows: Row[]): void => {
    for (const row of rows) lines.push(row)
  }
  // A line about something, wrapped, never cut (plan 27: nothing is left out).
  const wrapped = (said: string, indent = ''): Row[] => wrapText(said, Math.max(10, cols - width(indent))).map(l => text(fit([{ text: `${indent}${l}`, dim: true, flex: true }], [], cols)))
  const about = (said: string): void => {
    if (mode !== 'narrow') add(...wrapped(said, '  '))
  }
  const info = (said: string): Part => ({ text: said, color: INFO_COLOR })
  // The options at the top (the user's request of 2026-11-28), each with the line about it.
  add(...valueRows(d.option, optionValue('tokenDiet', v.tokenDiet, v, locked.has('tokenDiet'), w), cols))
  about(d.optionAbout)
  // The loop sign waits on the Token Diet: off with it, dim (plan 25).
  add(...valueRows(d.loopsOption, optionValue('dietLoops', on ? v.dietLoops : false, v, locked.has('dietLoops') || !on, w, !on), cols))
  about(d.loopsAbout)
  // Leaving tools out waits on the Token Diet too (plan 33 §5).
  add(...valueRows(d.toolsOption, optionValue('dietTools', on ? v.dietTools : false, v, locked.has('dietTools') || !on, w, !on), cols))
  about(d.toolsAbout)
  add(sep(cols))
  add(text(fit([{ text: d.tools, bold: true, flex: true }], [], cols)))
  // The unused part: its tokens a request, and what a week of it costs; else why there is none yet.
  const head: Part[] = !on
    ? [{ text: w.off.replace(/^\s*·\s*/, ''), dim: true }]
    : o.diet?.measuring && !m
      ? [{ text: o.animate ? spin(o) : '◌', color: modelColor(model), ...(o.animate ? { live: true as const } : {}) }, info(` ${d.measuring}`)]
      : !m
        ? [info(d.notMeasured)]
        : m.sessions < MIN_MEASURE
          ? [info(d.tooFew(m.sessions, MIN_MEASURE))]
          : m.tokens === 0
            ? [{ text: '✓', color: 'success' }, { text: ' ' }, { text: d.nothing, color: 'success' }]
            : [info(d.perRequest(tokensFine(m.tokens)))]
  add(...valueRows(d.unused, head, cols))
  // What the person chose (plan 33 §5): a tool left out shows under `Left out`, not among the unused; a kept one says so.
  const tools = on && v.dietTools !== false
  const outs = tools ? (o.diet?.out ?? []) : []
  const gone = new Set(outs.map(x => x.name))
  const kept = new Set(o.diet?.kept ?? [])
  const proposals = tools && m ? m.items.filter(i => i.proposed && !gone.has(i.name) && !kept.has(i.name)) : []
  if (on && m && m.sessions >= MIN_MEASURE && m.tokens > 0) {
    if (m.weekly !== undefined) add(text(fit([{ text: '', flex: true }], [info(d.weekly(dollars(m.weekly)))], cols, true)))
    const groups: DietGroup[] = ['builtin', 'mcp', 'instructions', 'skill', 'agent']
    for (const g of groups) {
      const x = m.groups[g]
      if (!x || x.n === 0) continue
      const value: Part[] = [info(`${x.n} · ~${tokensFine(x.tokens)}`), ...(g === 'builtin' || g === 'mcp' ? [] : [{ text: ` · ${d.measureOnly}`, dim: true }])]
      // `► leave out all` beside the group's name wherever it holds a proposal: its proposals, never a kept one (the
      // user's request of 2026-11-30; shown from one on, as the user asked after a live look). Only the tools' and the
      // servers' groups have proposals; the one button closing the last group read, under Skills, as leaving those out
      // (the live check of 2026-11-28).
      const mine = proposals.filter(p => p.group === g)
      add(...(mine.length > 0 ? labelButtonRows(d.groups[g], playButton(d.leaveAll, { kind: 'dietTool', act: 'out', group: g }, `diet:out-all:${g}`), value, cols) : valueRows(d.groups[g], value, cols)))
      // The tools and the servers one by one, the heaviest first: what a later step can leave out.
      for (const item of g === 'builtin' || g === 'mcp' ? m.items.filter(i => i.group === g && !gone.has(i.name)) : []) {
        const isKept = tools && (kept.has(item.name) || item.kept === true)
        const right: Part[] = [...(isKept ? [info(`${d.kept} · `)] : []), info(`${item.tools !== undefined ? `${w.tools(item.tools)} · ` : ''}~${tokensFine(item.tokens)}`)]
        add(text(fit([{ text: '  ' }, { text: item.name, flex: true }], right, cols, true)))
        // A kept one keeps `► leave out`, should the person change their mind (the live check of 2026-11-28); it is
        // never proposed again, so no `✕ keep`, no `▲ new`, and `► leave out all` leaves it be.
        if (isKept) add(...buttonRows([playButton(d.leaveOut, { kind: 'dietTool', act: 'out', name: item.name }, `diet:out:${item.name}`)], cols))
        // A proposal (plan 33 §5): its buttons under it, never cut.
        if (proposals.includes(item)) {
          add(
            ...buttonRows(
              [
                playButton(d.leaveOut, { kind: 'dietTool', act: 'out', name: item.name }, `diet:out:${item.name}`),
                signButton('✕', d.keep, { kind: 'dietTool', act: 'keep', name: item.name }, `diet:keep:${item.name}`),
              ],
              cols,
            ),
          )
        }
      }
    }
  }
  // What the person left out (plan 33 §5): its tokens a request, when that takes effect, `↺ give back all` beside its
  // name (the user's request of 2026-11-30, from one on) and `↺ give back` for each.
  if (outs.length > 0) {
    const saved = outs.reduce((n, x) => n + x.tokens, 0)
    const value = [info(`${outs.length} · ${d.perRequest(tokensFine(saved))}`)]
    add(...labelButtonRows(d.leftOut, signButton('↺', d.giveBackAll, { kind: 'dietTool', act: 'back' }, 'diet:back-all'), value, cols))
    add(...wrapped(d.nextSession, '  '))
    for (const x of outs) {
      add(text(fit([{ text: '  ' }, { text: x.name, flex: true }], [info(`${x.tools !== undefined ? `${w.tools(x.tools)} · ` : ''}~${tokensFine(x.tokens)}`)], cols, true)))
      add(...buttonRows([signButton('↺', d.giveBack, { kind: 'dietTool', act: 'back', name: x.name }, `diet:back:${x.name}`)], cols))
    }
  }
  if (on && m) {
    const when: Part[] = [{ text: age(o.now - m.at, w.lang), color: TIME_COLOR }]
    add(...valueRows(d.window, [info(d.sessions(m.sessions, m.days)), { text: ' · ' }, ...when], cols))
    if (m.estimated) add(...wrapped(d.estimate))
  }
  add(sep(cols, { close: true }), ...wrapped(d.note))
  const top: Row[] = [titleRow(cols), text(fit([{ text: d.row, bold: true, part: 'heading' }], [], cols)), sep(cols)]
  // Taller than the pane, it pages (plan 27): nothing left out.
  return pagedRows(top, lines, keysRow(mode, cols, 'diet', w), o.rows, at, cols)
}

/**
 * The compaction's settings page (plan 34 §2.5, §12; the user's requests of 2026-11-29): the state first (the context,
 * the floor, where the next can come, the last compaction), then which settings rule (`● Global  ○ This session`), and
 * the ruling profile's four, each with the line about it: the threshold, compacting on its own, the hint's sound and
 * toast; a note. A press sets the ruling profile's value. Taller than the pane, it pages (plan 27).
 */
function compactRows(mode: Mode, cols: number, w: Words, o: LayoutOptions, s: TreeState, ui: TreeUi): Row[] {
  const c = w.compact
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const locked = new Set(o.settings?.locked ?? [])
  const lines: Row[] = []
  const add = (...rows: Row[]): void => {
    for (const row of rows) lines.push(row)
  }
  const wrapped = (said: string, indent = ''): Row[] => wrapText(said, Math.max(10, cols - width(indent))).map(l => text(fit([{ text: `${indent}${l}`, dim: true, flex: true }], [], cols)))
  const about = (said: string): void => {
    if (mode !== 'narrow') add(...wrapped(said, '  '))
  }
  const info = (said: string): Part => ({ text: said, color: INFO_COLOR })
  const m = s.main
  const cv = compactValues(s, v, [...locked])
  const threshold = cv.at
  // The Context row first (plan 34 §13, the user's request of 2026-11-29; plan 26): the share and the tokens, the whole
  // row opening the compaction's confirmation (`► compact now`); the hint's line under it; the line about it.
  const context = compactRow(s, cols, w, o)
  add(context ?? text(fit([{ text: c.row, flex: true }], [info(c.none)], cols, true)))
  const saving = compactHinting(s, compactPending(s, o.now)) ? compactSaving(s) : undefined
  if (saving !== undefined) add(...wrapText(c.worth(dollars(saving)), Math.max(10, cols - 4)).map((l, i) => text(fit([{ text: i === 0 ? '  ▲ ' : '    ', color: 'warning' }, { text: l, color: 'warning', flex: true }], [], cols))))
  about(c.about)
  // Then the state: the floor, the next point, the last compaction.
  // Not yet measured (a session's start, or a compaction since; the live check of 2026-11-29): the next request sets it.
  add(...valueRows(c.floor, [info(m.compactFloor !== undefined ? tokensFine(m.compactFloor) : c.floorDue)], cols))
  const point = compactPoint(s, threshold)
  // Already at the point (the live check of 2026-11-29, the user's request): when it comes, not where. At the turn's
  // end the compaction (on its own, or the one asked) or the hint; reached once the hint came this cycle; past 90%
  // Claude Code's own.
  const over = point !== undefined && !m.contextEstimated && m.contextTokens !== undefined && m.contextTokens >= point
  const when = compactPending(s, o.now) || cv.auto ? c.nextCompact : m.compactHint !== undefined ? c.nextReached : c.nextHint
  const next: Part[] = !(threshold > 0)
    ? [{ text: w.off.replace(/^\s*·\s*/, ''), dim: true }]
    : point === undefined || (over && (m.contextPercent ?? 0) > COMPACT_CEILING)
      ? [info(c.nextOwn)]
      : over
        ? [info(when)]
        : [info(c.nextAt(tokensFine(Math.round(point))))]
  add(...valueRows(c.next, next, cols))
  add(...valueRows(c.last, m.lastCompactAt !== undefined ? [{ text: age(o.now - m.lastCompactAt, w.lang), color: TIME_COLOR }] : [info(c.none)], cols))
  add(sep(cols))
  // Which settings rule (plan 34 §12): the global ones, or this session's own; the one in force lit, the other a button.
  const local = compactLocal(s)
  const pick = (value: 'global' | 'local', said: string): Part[] =>
    (value === 'local') === local
      ? [{ text: `● ${said}`, color: PICKED_COLOR, bold: true }]
      : [{ text: `○ ${said}`, color: TITLE_COLOR, press: { kind: 'compactProfile', value }, key: `compact:profile:${value}` }]
  add(...valueRows(c.profile, [...pick('global', c.profileGlobal), { text: '  ' }, ...pick('local', c.profileLocal)], cols))
  // The ruling profile's four: a press sets its value (the global one's goes into /config too).
  const set = (parts: Part[]): Part[] => parts.map(x => (x.press?.kind === 'option' ? { ...x, press: { kind: 'compactSet', field: x.press.field as CompactField, value: x.press.value as boolean | number } } : x))
  add(...valueRows(c.threshold, set(optionValue('compactAt', threshold, v, locked.has('compactAt'), w)), cols))
  about(c.thresholdAbout)
  // With the threshold off the rest waits on it; compacting on its own, the hint's sound and toast wait: dim, each
  // with its own value (the live check of 2026-11-29: `off` read as switched off).
  const off = !(threshold > 0)
  add(...valueRows(c.autoOption, set(optionValue('compactAuto', cv.auto, v, locked.has('compactAuto') || off, w, off)), cols))
  about(c.autoAbout)
  const quiet = off || cv.auto
  // On this page it is the hint's sound: `Sound`; the sounds page names the event (`Compaction`).
  add(...valueRows(w.options.labels.sound, set(optionValue('soundCompact', cv.sound, v, locked.has('soundCompact') || quiet, w, quiet)), cols))
  about(w.options.about.soundCompact)
  add(...valueRows(c.toastOption, set(optionValue('compactToast', cv.toast, v, locked.has('compactToast') || quiet, w, quiet)), cols))
  about(c.toastAbout)
  add(sep(cols, { close: true }), ...wrapped(c.pageNote))
  // The compaction's panel, when open, under the title (plan 26), as the options page's language panel.
  const panel = context && ui.picker === 'compact' ? panelRows('compact', s, ui, cols, w) : []
  const top: Row[] = [titleRow(cols), ...panel, text(fit([{ text: c.row, bold: true, part: 'heading' }], [], cols)), sep(cols)]
  return pagedRows(top, lines, keysRow(mode, cols, 'compact', w), o.rows, ui.pageAt, cols)
}

/**
 * The optimizations page's row to the context's page (plan 34 §2.5, §13): `Context` in cyan, the threshold and what
 * happens there (`50% · hint`, `50% · on its own`), or off; with the hint, the share yellow and its ▲ first; `▸`. The
 * whole row opens the page.
 */
function compactSettingsRow(s: TreeState, cols: number, w: Words, o: LayoutOptions): Row {
  const c = w.compact
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const cv = compactValues(s, v, [...(o.settings?.locked ?? [])])
  // The ruling profile's threshold and what comes there; `· local` where the session's own rules (plan 34 §12).
  const mark = compactLocal(s) ? ` · ${c.localMark}` : ''
  const state: Part[] = cv.at > 0 ? [{ text: `${cv.at}% · ${cv.auto ? c.auto : c.hint}${mark}`, color: INFO_COLOR }] : [{ text: `${w.off.replace(/^\s*·\s*/, '')}${mark}`, dim: true }]
  // The hint (plan 34 §2.2): the share yellow with its ▲ before the state, as the page's Context row shows it.
  const p = s.main.contextPercent
  const hint: Part[] = compactHinting(s, compactPending(s, o.now)) && p !== undefined ? [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: `${Math.round(p)}%`, color: 'warning' }, { text: ' · ' }] : []
  const arrow: Part[] = [{ text: ' ' }, { text: '▸', color: TITLE_COLOR }]
  const name: Part = { text: c.row, color: TITLE_COLOR, flex: true }
  const right = firstFit([name], [[...hint, ...state, ...arrow], [...hint.slice(0, 3), ...arrow], arrow], cols)
  return { kind: 'press', key: 'compactPage', press: { kind: 'compactPage' }, segs: fit([name], right, cols, true) }
}

/**
 * The knowledge base page (plan 22 §2.3): its state (what every session loads, the topic files, the last check and
 * its saving, what changed), the three skills' buttons with a line about each, the learning's mode and the page's
 * options, a note. Taller than the pane, it pages (plan 27): nothing is left out.
 */
function knowledgeRows(mode: Mode, cols: number, w: Words, o: LayoutOptions, model: string | undefined, at?: number, working = false): Row[] {
  const t = w.kb
  // While Claude's turn runs, no button pulses: a press would only wait in line, and a check's file is written before
  // its turn ends (the live check of plan 36, 2026-12-01: ► plan pulsed while the check still wrote its summary).
  const beat = (parts: Part[]): Part[] => (working ? parts : pulsed(parts, o))
  const kb = o.kb
  const f = kb?.facts
  const v = o.settings?.values ?? DEFAULT_SETTINGS
  const locked = new Set(o.settings?.locked ?? [])
  const lines: Row[] = []
  const add = (...rows: Row[]): void => {
    for (const row of rows) lines.push(row)
  }
  const about = (said: string): void => {
    if (mode !== 'narrow') add(text(fit([{ text: `  ${said}`, dim: true, flex: true }], [], cols)))
  }
  // Trouble (plan 22 §5): its sign and its words in yellow (plan 25).
  const trouble = (said: string): Row => text(fit([{ text: '  ' }, { text: '▲', color: 'warning' }, { text: ' ' }, { text: said, color: 'warning', flex: true }], [], cols))
  const loaded = (f?.core.files.length ?? 0) > 0
  const ago = (at: number): Part => ({ text: age(o.now - at, w.lang), color: TIME_COLOR })
  // What a row reports, in the pages' blue (plan 25): the labels bold, the values blue, the good green, the trouble yellow.
  const info = (said: string, flex = true): Part => ({ text: said, color: INFO_COLOR, ...(flex ? { flex: true } : {}) })

  // The state: what every session loads, the topic files, the last check, what changed since the recorded state.
  if (f && !loaded) add(text(fit([info(t.nothingLoaded)], [], cols)))
  if (f && loaded) {
    const pad = Math.max(...[t.loaded, t.topics, t.lastCheck, ...(f.changed ? [t.changed] : [])].map(width)) + 2
    const core = f.core
    const coreSize: Part[] = core.bytes === undefined ? [] : [info(kilobytes(core.bytes, w.lang), false), { text: '  ' }, info(`~${tokensFine(core.tokens ?? 0)}`, false)]
    // The narrow view leaves the files' names out: the size is what the row is for.
    add(text(fit([column(t.loaded, pad), info(mode === 'narrow' ? '' : core.files.join(' + '))], coreSize, cols)))
    const limits = limitsOfFacts(f)
    if ((core.bytes ?? 0) > limits.core) add(trouble(t.coreOver(limits.core / 1024)))
    const tp = f.topics
    if (tp.count !== undefined) {
      const where = tp.folder ? t.topicsIn(tp.count, tp.folder) : String(tp.count)
      add(text(fit([column(t.topics, pad), info(where)], tp.bytes === undefined ? [] : [info(kilobytes(tp.bytes, w.lang), false)], cols)))
      if ((tp.over ?? 0) > 0) add(trouble(t.topicsOver(tp.over ?? 0, limits.topic / 1024)))
    }
    const c = f.check
    const verdict: Part[] = c ? verdictParts(c, w, actedOn(f)).map((p, i) => (i === 2 ? { ...p, flex: true } : p)) : [info(t.noCheck)]
    add(text(fit([column(t.lastCheck, pad), ...verdict], c ? [ago(c.at)] : [], cols)))
    // A contradiction (plan 36 §4.3): the tidy only lists it, the person settles it; where a side of it is the policy's
    // learning line, the Learning row below does in one press.
    if (c && (c.contradictions ?? 0) > 0) {
      add(trouble(t.decide(c.contradictions ?? 0)))
      if (c.learning) about(t.decideLearning)
    }
    // A check the mod started on its own (plan 22 §5): so said, with what it cost.
    const auto = kb?.auto
    if (c && auto && c.at >= auto.at - 60_000) add(text(fit([{ text: '  ' }, info(`${t.byItself}${auto.cost !== undefined ? ` · ${cost(auto.cost)}` : ''}`)], [], cols)))
    if (c?.saving) {
      const sv = c.saving
      const said = sv.share !== undefined ? t.savingShare(`~${Math.round(sv.share * 100)}%`, cost(sv.net ?? 0)) : t.savingTokens(`~${tokensFine(sv.tokens ?? 0)}`)
      add(text(fit([column(`  ${t.saving}`, pad), info(said)], [], cols)))
    }
    // The rule evidence (plan 33 §7): the rules watched, and `▲` those the sessions lately contradicted.
    if (c?.rules) {
      const r = c.rules
      const head: Part[] = [column(`  ${t.rules}`, pad), info(t.rulesWatched(r.watched))]
      const sign: Part[] = r.contradicted > 0 ? [{ text: '▲', color: 'warning' }, { text: ' ' }, { text: t.rulesContradicted(r.contradicted), color: 'warning' }] : []
      // Where the two do not fit on one row, the contradicted ones go on a row of their own: nothing is cut.
      if (!sign.length || sum(head) + 3 + sum(sign) <= cols) add(text(fit([...head, ...(sign.length ? [{ text: ' · ' }, ...sign] : [])], [], cols)))
      else add(text(fit(head, [], cols)), text(fit([{ text: '    ' }, ...sign], [], cols)))
    }
    if (f.changed) {
      // A file new since the recorded state with a `+` before it (plan 24).
      const changes = [...f.changed.files, ...(f.changed.added ?? []).map(p => `+${p}`)]
      add(text(fit([column(t.changed, pad), info(changes.join(', ') || t.nothingChanged)], [], cols)))
      if (f.changed.appended.length > 0) add(trouble(t.appended(f.changed.appended.join(', '))))
    }
  }
  if (f) add(sep(cols))

  // The skills: `► Check`, `► Learn`, `► Init`; the init first where the frame is not whole.
  // `Check` and `Learn` by name, a label: their buttons follow it (the user's choice of 2026-11-24); `► Init` is its own button.
  const pad = Math.max(width(t.check), width(t.learn), width(`► ${t.init}`)) + 2
  // A skill's name: a label, bold (plan 25), padded to the column; dim and alone where it cannot run.
  const name = (word: string): Part[] => (loaded ? [{ text: word, bold: true }, { text: ' '.repeat(Math.max(1, pad - width(word))) }] : [{ text: word, dim: true }])
  const run = (skill: KbSkill, args: string): Press => ({ kind: 'kbRun', skill, args })
  const gap: Part = { text: '  ' }
  // A skill's row: its name, its buttons, its run's state on the right. Where they do not fit together (a narrow
  // pane, a long language), the buttons go on a row of their own under it, which a very short pane takes back.
  const skill = (head: Part[], buttons: Part[], right: Part[]): void => {
    const joined = text(fit([...head, ...buttons], right, cols))
    if (buttons.length === 0 || sum(head) + sum(buttons) + (right.length > 0 ? sum(right) + 1 : 0) <= cols) return add(joined)
    add(text(fit(head, right, cols)), text(fit([{ text: '  ' }, ...buttons], [], cols)))
  }
  const approve = new Set(kb?.approve ?? [])
  // The frame set up (plan 30): until then the guided start stands in the skills' place.
  const ready = f !== undefined && frameReady(f)
  // A cue beside the step to take (plan 30): its words, so the pulse is never the only sign.
  const cue = (said: string): Part => ({ text: `← ${said}`, color: INFO_COLOR })
  // How the check counts: by the model, where the `kbCheck` option says so (plan 22 §4).
  const checkArgs = (thorough: boolean): string => [thorough ? 'thorough' : '', v.kbCheck === 'model' ? 'model' : ''].filter(Boolean).join(' ')
  const checkBlock = (): void => {
    // Set up, and no check yet: `► quick` pulses with its cue until a first verdict (plan 30); nothing waits on it.
    const first = ready && f?.check === undefined && kb?.runs?.check === undefined
    const quick = playButton(t.quick, run('check', checkArgs(false)), 'kb:check:quick')
    const buttons: Part[] = loaded ? [...(first ? beat(quick) : quick), gap, ...playButton(t.thorough, run('check', checkArgs(true)), 'kb:check:thorough')] : []
    skill(name(t.check), buttons, !loaded ? [] : first ? [cue(t.start.next)] : runParts(kb, 'check', w, o, model))
    about(t.checkAbout)
  }
  const learnBlock = (): void => {
    const buttons: Part[] = loaded
      ? [
          ...playButton(t.now, run('learn', ''), 'kb:learn:now'),
          gap,
          ...playButton(t.propose, run('learn', 'propose'), 'kb:learn:propose'),
          ...(approve.has('learn') ? [gap, ...playButton(t.write, run('learn', 'write'), 'kb:learn:write')] : []),
        ]
      : []
    // Its run's state on the right; the mode no longer (plan 25): the `Learning` row says it, and the two read alike.
    skill(name(t.learn), buttons, loaded ? runParts(kb, 'learn', w, o, model) : [])
    // The compaction's hint (plan 22 §5): until the learning runs, unless it runs on its own.
    if (loaded && kb?.compacted !== undefined && v.kbAutoLearn !== true) add(trouble(t.compacted))
    about(t.learnAbout)
    const last = f?.learn.last
    const harvested = f?.learn.harvested
    if (loaded && (last || harvested !== undefined)) {
      // A harvest well after the log's newest entry kept nothing.
      const kept = last !== undefined && (harvested === undefined || harvested <= last.at + 10 * 60_000)
      const when = kept ? last.at : (harvested ?? 0)
      // What it kept, green with its `✓`; nothing kept, the pages' blue (plan 25).
      const what: Part[] = kept ? [{ text: '✓', color: 'success' }, { text: ' ' }, { text: t.entries(last.entries), color: 'success', flex: true }] : [info(t.nothingKept)]
      add(text(fit([{ text: `  ${t.last} ` }, ...what], [ago(when)], cols)))
    }
  }
  // The optimizer's row (plan 32): `► plan`, `► tidy`, `► full`, and the approval its last step waits for: `► write`
  // for a plan that says split, a list of edits or of findings kept as they are, `► go` for the full pass that stopped
  // at its estimate. That approval pulses; otherwise `► plan` on a "split it" verdict, `► tidy` on "tidy it" unless only
  // contradictions are left (the person settles those), then `► plan` where a topic file is over its size limit (plan
  // 36 §5); `► full` never (it rarely pays). Before a first check the buttons wait, dim, with why.
  const optimizeBlock = (): void => {
    const op = t.opt
    const last = f?.optimize
    const checked = f?.check !== undefined
    const busy = kb?.runs?.optimize !== undefined
    const head: Part[] = loaded ? [{ text: op.label, bold: true }, { text: ' '.repeat(Math.max(2, pad - width(op.label))) }] : [{ text: op.label, dim: true }]
    const approval =
      last?.step === 'plan' && last.verdict === 'split'
        ? { args: 'write', word: t.write }
        : last?.step === 'tidy' && ((last.applied ?? 0) > 0 || (last.kept ?? 0) > 0)
          ? { args: 'tidy write', word: t.write }
          : last?.step === 'full-wait'
            ? { args: 'tidy full go', word: op.go }
            : undefined
    const waiting = approval !== undefined && !busy
    const verdict = f?.check?.verdict
    const button = (word: string, args: string, lit: boolean): Part[] => {
      const parts = playButton(word, run('optimize', args), `kb:optimize:${args.replace(/ /g, '-') || 'plan'}`)
      return lit ? beat(parts) : parts
    }
    const dimmed = (word: string): Part[] => [{ text: `► ${word}`, dim: true }]
    // The optimizer answered the latest check already (a plan, its write, a tidy): the verdict's button rests, so a
    // plan that said keep it does not ask for another (live check, plan 32 §15). A newer check lights it again.
    const answered = last !== undefined && f?.check !== undefined && last.at >= f.check.at
    const idle = !waiting && !busy && !answered
    const decideOnly = (f?.check?.contradictions ?? 0) > 0 && (f?.check?.others ?? 0) === 0
    const tidyBeats = idle && verdict === 'tidy' && !decideOnly
    const planBeats = idle && (verdict === 'split' || (!tidyBeats && (f?.topics.over ?? 0) > 0))
    const first: Part[] = !loaded
      ? []
      : !checked
        ? [...dimmed(op.plan), gap, ...dimmed(op.tidy), gap, ...dimmed(op.full)]
        : [...button(op.plan, '', planBeats), gap, ...button(op.tidy, 'tidy', tidyBeats), gap, ...button(op.full, 'tidy full', false)]
    const second: Part[] = loaded && checked && approval ? button(approval.word, approval.args, waiting) : []
    const right: Part[] = !loaded ? [] : !checked ? [{ text: op.afterCheck, dim: true }] : runParts(kb, 'optimize', w, o, model)
    const all = second.length ? [...first, gap, ...second] : first
    // One row where it all fits; else the buttons under the name, and the approval on a row of its own if need be.
    if (first.length === 0 || sum(head) + sum(all) + (right.length ? sum(right) + 1 : 0) <= cols) add(text(fit([...head, ...all], right, cols)))
    else {
      add(text(fit(head, right, cols)))
      if (sum(all) + 2 <= cols) add(text(fit([{ text: '  ' }, ...all], [], cols)))
      else {
        add(text(fit([{ text: '  ' }, ...first], [], cols)))
        if (second.length) add(text(fit([{ text: '  ' }, ...second], [], cols)))
      }
    }
    about(op.about)
    if (loaded) {
      const est = fullEstimate((f?.core.bytes ?? 0) + (f?.topics.bytes ?? 0))
      about(op.fullAbout(dollarRange(est.low, est.high)))
    }
    if (loaded && last) {
      const kbOf = (b: number | undefined): string => (b === undefined ? '?' : kilobytes(b, w.lang))
      const gain = last.ratio !== undefined ? `≈ ${last.ratio >= 0 ? '+' : '−'}${Math.round(Math.abs(last.ratio) * 100)}%` : ''
      // A step that waits for the person: `▲` yellow; one done or with nothing to do: `✓` green (plan 25). A tidy that
      // keeps findings waits for its write; one that left only contradictions, for the person (plan 36 §4).
      const applied = last.applied ?? 0
      const keeps = last.kept ?? 0
      const contradictions = last.contradictions ?? 0
      const done = last.step === 'write' || last.step === 'tidy-write' || (last.step === 'plan' && last.verdict !== 'split') || (last.step === 'tidy' && applied === 0 && keeps === 0 && contradictions === 0)
      // A plan or a write of the topic files alone: the core only grows by the map's sentences (plan 36 §3).
      const topicsOnly = (last.topics ?? 0) > 0 && (last.coreAfter ?? 0) >= (last.coreBefore ?? 0)
      const sign = done ? '✓' : '▲'
      const color = done ? 'success' : 'warning'
      // Its words, the fullest first; a narrow pane takes the shorter (the gain left out), then drops the time.
      const cut = (s: string): string => s.replace(/\s*·\s*$/, '')
      const words: string[] =
        last.step === 'plan'
          ? last.verdict === 'split'
            ? topicsOnly
              ? [op.plannedTopics(last.topics ?? 0, last.files ?? 0)]
              : [op.planned(kbOf(last.coreBefore), kbOf(last.coreAfter), gain), cut(op.planned(kbOf(last.coreBefore), kbOf(last.coreAfter), ''))]
            : [op.keep(gain)]
          : last.step === 'write'
            ? [topicsOnly ? op.splitTopics(last.topics ?? 0, last.files ?? 0) : op.split(kbOf(last.coreBefore), kbOf(last.coreAfter))]
            : last.step === 'tidy'
              ? [applied > 0 ? op.edits(applied) : keeps > 0 ? op.keeps(keeps) : contradictions > 0 ? op.forYou(contradictions) : op.clean]
              : last.step === 'tidy-write'
                ? [applied === 0 && keeps > 0 ? op.recorded(keeps) : op.written(applied)]
                : [op.waits(kbOf(last.wait?.bytes), dollarRange(last.wait?.low ?? 0, last.wait?.high ?? 0))]
      const lead = `  ${t.last} `
      const when = ago(last.at)
      const room = (said: string, timed: boolean): boolean => width(lead) + 2 + width(said) + (timed ? 1 + width(when.text) : 0) <= cols
      const pick = words.find(x => room(x, true)) ?? words.find(x => room(x, false)) ?? words[words.length - 1]!
      const parts: Part[] = [{ text: lead }, { text: sign, color }, { text: ' ' }, { text: pick, color, flex: true }]
      add(text(fit(parts, room(pick, true) || !room(pick, false) ? [when] : [], cols)))
    }
  }
  const initBlock = (): void => {
    // The frame's state (plan 25): whole, `✓` green; parts missing, yellow (its word `missing:` the sign: a `▲` would
    // push the list past 56 columns); none yet, the pages' blue.
    // The learning rule apart (plan 37): without it Claude learns only when asked, which may be the person's choice, so
    // it is said in the pages' blue on a line of its own, with what it means and the way back.
    const lacking = f ? f.missing.filter(m => m !== 'learningRule') : []
    const noLearn = f !== undefined && f.case !== 'none' && f.missing.includes('learningRule')
    const note: Part[] = !f
      ? []
      : f.case === 'none'
        ? [info(t.noKb)]
        : lacking.length > 0
          ? [{ text: t.missing(lacking.map(m => t.missingItem[m]).join(', ')), color: 'warning', flex: true }]
          : noLearn
            ? []
            : [{ text: '✓', color: 'success' }, { text: ' ' }, { text: t.complete, color: 'success', flex: true }]
    const left: Part[] = [
      ...playButton(t.init, run('init', ''), 'kb:init'),
      { text: ' '.repeat(Math.max(1, pad - width(`► ${t.init}`))) },
      ...(approve.has('init') ? [...playButton(t.write, run('init', 'write'), 'kb:init:write'), gap] : []),
      ...(note.length > 0 ? note : [{ text: '', flex: true }]),
    ]
    add(text(fit(left, runParts(kb, 'init', w, o, model), cols)))
    if (noLearn) for (const line of wrapText(t.noLearnRule, Math.max(1, cols - 2))) add(text(fit([{ text: `  ${line}`, color: INFO_COLOR }], [], cols)))
    about(t.initAbout)
  }
  // The guided start (plan 30, the user's request of 2026-11-27): until the frame is set up, the steps in order. The
  // init is the one to take, its button pulsing beside its cue; once its turn has ended, `► write` pulses instead,
  // as Claude waits in the conversation (the page cannot tell its questions from its proposal). The check and the
  // learning are named with why they wait and what they will do, and are no buttons yet; typed, they run as ever.
  const guideBlock = (facts: KbFacts): void => {
    const s = t.start
    const indent = '   '
    const say = (said: string, color?: string): void => {
      for (const line of wrapText(said, Math.max(1, cols - indent.length))) add(text(fit([{ text: `${indent}${line}`, ...(color ? { color } : {}) }], [], cols)))
    }
    add(text(fit([{ text: s.title, bold: true }], [], cols)))
    const running = kb?.runs?.init !== undefined
    const asked = approve.has('init')
    const init = playButton(t.init, run('init', ''), 'kb:init')
    const write = playButton(t.write, run('init', 'write'), 'kb:init:write')
    const head: Part[] = [{ text: '1  ', bold: true }, ...(running || asked ? init : beat(init)), ...(asked && !running ? [gap, ...beat(write)] : [])]
    const right = running ? runParts(kb, 'init', w, o, model) : []
    const hint = running ? undefined : cue(asked ? s.whenProposed : s.startHere)
    // The cue beside the buttons where it fits, else on a row of its own under them.
    if (hint && sum(head) + 2 + sum([hint]) <= cols) add(text(fit([...head, gap, hint], [], cols)))
    else {
      add(text(fit(head, right, cols)))
      if (hint) add(text(fit([{ text: indent }, { ...hint, flex: true }], [], cols)))
    }
    say(running ? s.working : asked ? s.waiting : facts.case === 'kb' ? s.initFill : s.initNew)
    if (facts.case !== 'none' && facts.missing.length > 0) say(t.missing(facts.missing.map(m => t.missingItem[m]).join(', ')), 'warning')
    // The steps that wait on the init: dim, with why (in the cue's column), and what each will do.
    for (const [n, label, said] of [[2, t.check, t.checkAbout], [3, t.learn, t.learnAbout], [4, t.opt.label, t.opt.about]] as const) {
      add(text(fit([{ text: `${n}  `, dim: true }, { text: `${label}${' '.repeat(Math.max(1, pad - width(label)))}`, dim: true }, { text: s.afterInit, dim: true, flex: true }], [], cols)))
      if (mode !== 'narrow') add(text(fit([{ text: `${indent}${said}`, dim: true, flex: true }], [], cols)))
    }
  }
  if (f && !ready) guideBlock(f)
  else {
    checkBlock()
    learnBlock()
    optimizeBlock()
    initBlock()
  }

  // The learning's mode and the page's options (plan 22 §2.5, §4): each a row, a line about it.
  add(sep(cols))
  // The policy's two settings only where there is a policy (plan 30): before it, the guided start names it as missing.
  if (f && f.learn.policy) {
    const modeParts: Part[] = !f.learn.policy
      ? [{ text: t.noPolicy, color: INFO_COLOR }]
      : !f.learn.mode
        ? [{ text: t.modeElsewhere, color: INFO_COLOR }]
        : choiceParts([
            { word: t.writes, press: { kind: 'kbMode', mode: 'writes' }, key: 'kb:mode:writes', picked: f.learn.mode === 'writes' },
            { word: t.proposes, press: { kind: 'kbMode', mode: 'proposes' }, key: 'kb:mode:proposes', picked: f.learn.mode === 'proposes' },
          ])
    add(...valueRows(t.mode, modeParts, cols))
    about(t.modeAbout)
    // The project's size limits (plan 28): `− 15 KB +`, a step of 5 KB within their bounds, each press only the
    // policy's line; where it has none (or there is no policy), the defaults, the whole stepper dim and no button, so it
    // still shows what it is (plan 25: what cannot be pressed is dim and keeps its signs; the live check of plan 28).
    const limits = limitsOfFacts(f)
    const stepper = (which: 'core' | 'topic'): Part[] => {
      const kb = Math.round(limits[which] / 1024)
      if (!f.learn.policy || !limits.set) return [{ text: '−', dim: true }, { text: ' ' }, { text: `${kb} KB`, dim: true }, { text: ' ' }, { text: '+', dim: true }]
      const bounds = LIMIT_BOUNDS[which]
      const sign = (said: string, to: number, key: string): Part =>
        to < bounds.min || to > bounds.max ? { text: said, dim: true } : { text: said, color: TITLE_COLOR, press: { kind: 'kbLimit', which, kb: to }, key }
      return [sign('−', kb - LIMIT_STEP, `kb:limit:${which}:down`), { text: ' ' }, { text: `${kb} KB`, color: INFO_COLOR }, { text: ' ' }, sign('+', kb + LIMIT_STEP, `kb:limit:${which}:up`)]
    }
    add(...valueRows(t.coreLimit, stepper('core'), cols))
    add(...valueRows(t.topicLimit, stepper('topic'), cols))
    about(f.learn.policy && limits.set ? t.limitsAbout : t.limitsDefault)
  }
  const way: KbCheckWay = KB_WAYS.find(x => x === v.kbCheck) ?? 'script'
  const ways = choiceParts(
    KB_WAYS.map(x => ({ word: t.ways[x], ...(locked.has('kbCheck') ? {} : { press: { kind: 'option', field: 'kbCheck', value: x } as Press }), key: `option:kbCheck:${x}`, picked: x === way })),
  )
  add(...valueRows(t.labels.kbCheck, ways, cols))
  about(t.wayAbout[way])
  // The automation waits on a check that counts; its timer and its model run on the automation.
  const countable = way !== 'off'
  const auto = countable && v.kbAuto === true
  const toggle = (field: KbOption, value: boolean | number | string, free: boolean): void => {
    add(...valueRows(t.labels[field], optionValue(field, value, v, locked.has(field) || !free, w, !free), cols))
    if (field !== 'kbCheck') about(t.about[field])
  }
  toggle('kbAuto', countable ? v.kbAuto : false, countable)
  toggle('kbAutoMinutes', v.kbAutoMinutes, auto)
  toggle('kbAutoModel', v.kbAutoModel, auto)
  toggle('kbAutoLearn', v.kbAutoLearn, true)
  add(sep(cols, { close: true }), ...t.note.map(line => text(fit([{ text: line, dim: true, flex: true }], [], cols))))

  const head: Row[] = [titleRow(cols), text(fit([{ text: t.title, bold: true, part: 'heading' }], [], cols)), sep(cols)]
  // Taller than the pane, it pages (plan 27): nothing left out.
  return pagedRows(head, lines, keysRow(mode, cols, 'knowledge', w), o.rows, at, cols)
}

// ── choice panel ────────────────────────────────────────────────────────

/** A choice panel's frame and title: the cyan of the pane's name and its `▾`. */
const PANEL_COLOR = TITLE_COLOR
/** The value chosen now, in a choice panel. */
export const PICKED_COLOR = 'cyanBright'
/**
 * The pages' neutral news and values (plan 25): what a row reports, neither good (`✓` green) nor asking for work
 * (`▲` yellow); Claude Code's theme blue, readable on a dark and a light ground.
 */
export const INFO_COLOR = 'ide'
/** The cells between two options side by side. */
const OPTION_GAP = 3

/**
 * One option of a panel: its value, its name, a short name where a pane is too short for the long ones, and a color of
 * its own (the compaction's `► compact now`, cyan as every `►`: plan 25).
 */
export type Choice = { value: string; label: string; short?: string; color?: string }

/**
 * A panel: its title (`keep`, a name in it that keeps its case in the HUD's capitals), its options, the one in use, a
 * note, and whether the note wraps (the compaction's says what it costs, whole) or is cut to a line.
 */
type Picker = { title: string; keep?: string; choices: Choice[]; current: string | undefined; note?: string; wrap?: boolean }

function pickerOf(id: PickerId, s: TreeState, ui: TreeUi, w: Words): Picker {
  switch (id) {
    case 'lang':
      return { title: w.chooseLanguage, choices: LANGS.map(l => ({ value: l.code, label: l.name, short: l.code })), current: ui.lang ?? 'en' }
    case 'model': {
      const offer = s.choices?.offer?.length ? s.choices.offer : FALLBACK_OFFER
      return {
        title: w.sessionModel,
        choices: offer.map(alias => ({ value: alias, label: modelChoiceLabel(alias, w) })),
        current: s.choices?.modelSetting ?? aliasOf(s.main.model),
        note: w.savedAsDefault,
      }
    }
    case 'effort':
      return {
        title: w.sessionEffort,
        choices: EFFORT_LEVELS.map(level => ({ value: level, label: level })),
        current: typeof s.main.effort === 'string' ? s.main.effort : undefined,
        note: w.savedAsDefault,
      }
    case 'advisor':
      return {
        title: w.advisorTitle,
        choices: [...ADVISOR_OFFER.map(alias => ({ value: alias, label: modelChoiceLabel(alias, w) })), { value: 'off', label: w.offLabel }],
        current: s.advisor.off || !s.advisor.model ? 'off' : (aliasOf(s.advisor.model) ?? s.advisor.model),
        note: w.savedAsDefault,
      }
    case 'agentModel':
      return {
        title: w.agentModelTitle,
        choices: [{ value: 'auto', label: w.auto }, ...agentOffer(s).map(alias => ({ value: alias, label: modelChoiceLabel(alias, w) }))],
        current: s.choices?.agentModel ?? 'auto',
        note: w.agentModelNote,
      }
    case 'agentEffort':
      return {
        title: w.agentEffortTitle,
        choices: [{ value: 'auto', label: w.auto }, ...EFFORT_LEVELS.map(level => ({ value: level, label: level }))],
        current: s.choices?.agentEffort ?? 'auto',
        note: w.agentEffortNote,
      }
    case 'msgEffort':
      return {
        title: w.messageTo(agentName(s, ui.compose)),
        choices: [{ value: 'auto', label: w.auto }, ...EFFORT_LEVELS.map(level => ({ value: level, label: level }))],
        current: ui.composeEffort ?? (ui.compose !== undefined ? s.choices?.pins?.[ui.compose] : undefined) ?? 'auto',
      }
    case 'runModel':
      return {
        title: w.runModelTitle(agentName(s, ui.pickerFor)),
        keep: agentName(s, ui.pickerFor),
        choices: [{ value: 'auto', label: w.auto }, ...agentOffer(s).map(alias => ({ value: alias, label: modelChoiceLabel(alias, w) }))],
        current: (ui.pickerFor !== undefined ? s.choices?.runModels?.[ui.pickerFor] : undefined) ?? 'auto',
        note: w.runModelNote,
      }
    case 'compact':
      // The confirmation (plan 26): one button that runs it, `×` that does not; the note what it reads and what it costs.
      return {
        title: w.compact.title,
        choices: [{ value: 'now', label: `► ${w.compact.now}`, color: TITLE_COLOR }],
        current: undefined,
        note: w.compact.note(tokensFine(s.main.contextTokens ?? 0)),
        wrap: true,
      }
  }
}

/** A running agent's name in its panels' titles: its description, else its type. */
function agentName(s: TreeState, id: string | undefined): string {
  const a = s.agents.find(x => x.id === id)
  return a ? a.description || a.type : (id ?? '?')
}

/** The models the advisor panel offers: what Claude Code takes as an advisor (opus, sonnet, fable), the strongest first. */
export const ADVISOR_OFFER: readonly string[] = ['fable', 'opus', 'sonnet']

/** The models new subagents can be given: the families `/model` offers, else the three. */
export function agentOffer(s: TreeState): string[] {
  const families = (s.choices?.offer ?? []).filter(alias => /^(opus|sonnet|haiku|fable)$/.test(alias))
  return families.length > 0 ? families : ['opus', 'sonnet', 'haiku']
}

/**
 * The open choice panel, framed under the header: its title in the top edge,
 * its options side by side on as many lines as they need, the chosen one
 * colored; `×` at the end closes it. Every line is `cols` cells.
 */
export function panelRows(id: PickerId, s: TreeState, ui: TreeUi, cols: number, w: Words, withNote = true, short = false): Row[] {
  const p = pickerOf(id, s, ui, w)
  const choices = short ? p.choices.map(c => ({ ...c, label: c.short ?? c.label })) : p.choices
  return frameRows(id, p.title, choices, p.current, cols, withNote ? p.note : undefined, { ...(p.keep !== undefined ? { keep: p.keep } : {}), ...(p.wrap ? { wrap: true } : {}) })
}

/**
 * A choice panel's rows for any options: the frame, the options wrapped to
 * `cols`, `×`, and under them a dim note when given (what a choice also does).
 */
export function frameRows(
  id: PickerId,
  title: string,
  choices: readonly Choice[],
  current: string | undefined,
  cols: number,
  note?: string,
  more: { lead?: Seg[]; after?: Row[]; foot?: string; keep?: string; wrap?: boolean } = {},
): Row[] {
  const inner = cols - 4
  const edge = (t: string): Seg => ({ text: t, color: PANEL_COLOR })
  const name = cut(title, Math.max(1, cols - 6))
  const top: Seg[] = [edge('╭─ '), { text: name, color: PANEL_COLOR, bold: true, part: 'title', ...(more.keep ? { keep: more.keep } : {}) }, edge(` ${'─'.repeat(Math.max(0, cols - 5 - width(name)))}╮`)]
  // A lead (the message panel's `effort:`) opens the first line.
  const lines: Seg[][] = [[...(more.lead ?? [])]]
  let used = sum(more.lead ?? [])
  // Options on the current line: the lead carries its own space, so the first option after it takes no gap.
  let onLine = 0
  for (const c of choices) {
    const label = cut(c.label, inner)
    const cells = width(label)
    if (used > 0 && used + (onLine > 0 ? OPTION_GAP : 0) + cells > inner) {
      lines.push([])
      used = 0
      onLine = 0
    }
    const line = lines[lines.length - 1]!
    const gap = onLine > 0 ? OPTION_GAP : 0
    if (gap > 0) line.push({ text: ' '.repeat(gap) })
    const picked = c.value === current
    line.push({
      text: label,
      press: { kind: 'choose', id, value: c.value },
      key: `choose:${id}:${c.value}`,
      ...(picked ? { color: PICKED_COLOR, bold: true, part: 'picked' as const } : c.color ? { color: c.color } : {}),
    })
    used += gap + cells
    onLine += 1
  }
  // `×` at the end of the last line, or on a line of its own.
  if (used > 0 && used + OPTION_GAP + 1 > inner) lines.push([])
  const close: Seg = { text: '×', press: { kind: 'close' }, key: `close:${id}` }
  const body = lines.map((line, i) => {
    const last = i === lines.length - 1
    const pad = inner - sum(line) - (last ? 1 : 0)
    const segs = [edge('│ '), ...line, { text: ' '.repeat(Math.max(0, pad)) }, ...(last ? [close] : []), edge(' │')].filter(s => s.text.length > 0)
    return { kind: 'text', segs, role: 'frame-side' } as Row
  })
  if (note) {
    // Cut to a line, or wrapped whole where the note says what a press costs (the compaction's, plan 26).
    for (const said of more.wrap ? wrapText(note, inner) : [cut(note, inner)]) {
      body.push({ kind: 'text', segs: [edge('│ '), { text: said, dim: true }, { text: ' '.repeat(Math.max(0, inner - width(said))) }, edge(' │')], role: 'frame-side' })
    }
  }
  // A word in the bottom edge (the message panel's hint), in the frame's color (the user's request).
  const said = more.foot ? cut(more.foot, Math.max(1, cols - 6)) : ''
  const bottom: Seg[] = said
    ? [edge('╰─ '), { text: said, color: PANEL_COLOR, part: 'title' }, edge(` ${'─'.repeat(Math.max(0, cols - 5 - width(said)))}╯`)]
    : [edge(`╰${'─'.repeat(cols - 2)}╯`)]
  return [{ kind: 'text', segs: top, role: 'frame-top' }, ...body, ...(more.after ?? []), { kind: 'text', segs: bottom, role: 'frame-bottom' }]
}

/**
 * The hint Claude Code draws after a focused field (2.1.328, its `Input`):
 * ` ⏎ ` and the submit label (none here), and for a field of two lines or more
 * ` · shift+⏎ new line` (or ` · \⏎ new line`) too, wherever the room after the
 * label less that still holds half the pane's columns. The longer form's two
 * widths: with `shift+⏎`, and with `\⏎`.
 */
const FIELD_HINT = { short: 3, long: 22, longNarrow: 17 } as const

/**
 * How wide the message field's blank placeholder is: the room after its label
 * less the hint the engine adds while the field has focus, and a cell for the
 * cursor. A placeholder as wide as the whole room pushed the label and the hint
 * onto two lines while the field was empty (the user's live check of
 * 2026-11-20, status.jpg); a typed character made it right again.
 */
export function placeholderCells(cols: number, room: number, lines: number): number {
  const long = lines > 1 && room - FIELD_HINT.longNarrow >= cols / 2
  return Math.max(1, room - (long ? FIELD_HINT.long : FIELD_HINT.short) - 1)
}

/** The message field's key: what the pane draws it under, and what the focus is moved onto. */
export function fieldKey(agentId: string): string {
  return `message:${agentId}`
}

/**
 * How many lines the message field is tall: three (the user's choice of
 * 2026-11-19, after a live check). A field of one line does not scroll, so a
 * longer text was not seen, and Up and Down walk only a field of two lines or
 * more; a short pane gets two. The engine's ` · shift+⏎ new line` beside a
 * field of several lines is kept off by the field's label (`messageLabel`).
 */
export const FIELD_LINES = 3

/**
 * The message panel at the pane's foot: its title (`Message to <agent>`) in
 * the top edge, `effort:` and the levels the message sets on the agent, the
 * hint in the bottom edge (`Type your message below`), then under the frame the
 * field, the pane's width, `lines` tall, its label before it (`üzenet: `). The
 * engine sizes a focused field to the pane's whole width, so no frame edge can
 * stand beside it (the user's live check of 2026-11-19). In a pane too short
 * for it, the field takes two lines.
 */
export function composeRows(s: TreeState, ui: TreeUi, cols: number, w: Words, draft?: string, lines = FIELD_LINES): Row[] {
  const agentId = ui.compose
  if (agentId === undefined) return []
  const p = pickerOf('msgEffort', s, ui, w)
  const label = w.messageLabel
  // what the engine draws before the field: the label and `: `
  const lead = `${label}: `
  const room = Math.max(1, cols - width(lead))
  const field: Row = {
    kind: 'input',
    key: fieldKey(agentId),
    agentId,
    ...(draft ? { value: draft } : {}),
    label,
    lines,
    // the cells after the label
    room,
    // the field's blank placeholder: as wide as it can be (a click anywhere on it reaches the field), short of the hint the engine adds while it has focus
    placeholder: placeholderCells(cols, room, lines),
    segs: [{ text: lead }, { text: ' '.repeat(room) }],
  }
  // The field's further lines: drawn by the field, counted here so the pane's height adds up.
  const covered: Row[] = Array.from({ length: lines - 1 }, () => ({ kind: 'text', segs: [{ text: ' '.repeat(cols) }], covered: true }))
  // No note for a finished agent any more (the user's request): the legend says a message resumes it.
  const frame = frameRows('msgEffort', `✎ ${p.title}`, p.choices, p.current, cols, undefined, {
    lead: [{ text: w.effortLabel, dim: true }],
    // The hint in the frame's bottom edge, over the field, in the frame's color (the user's request).
    foot: w.messageHint,
  })
  return [...frame, field, ...covered]
}

// ── the line above the prompt ───────────────────────────────────────────

/** A style of the band line, as token-weather's: Ink's Text props. */
export type BandStyle = { color?: string; bold?: boolean; dimColor?: boolean }

/** One part of the band line; a part of runs (the agents' signs) draws each run in its own style. */
export type BandPart = { text: string; style: BandStyle; runs?: Array<{ text: string; style: BandStyle }> }

/** What separates the parts, as in token-weather. */
export const BAND_GAP = '  '

/** The context bar's cells on the band line, as the header's in the normal view. */
const BAND_BAR = 10

/**
 * The context bar on the band line, where token-weather draws its chart: the
 * fill in the weather's color, with motion on (and a fill of at least three
 * cells) a lit cell (`runLight`) running left to right, the rest dim; as the
 * header's bar (`barParts`).
 */
function bandBar(fraction: number, color: string, motion: number | undefined, theme?: ThemeKind): BandPart {
  const b = bar(fraction, BAND_BAR)
  const full = b.fill.replace(/[^█]/g, '').length
  const tail = b.fill.slice(full)
  const runs: Array<{ text: string; style: BandStyle }> = []
  // As the header's bar: the light walks the whole fill, the part cell at its end too.
  const at = motion !== undefined && full >= SHIMMER_MIN ? motion % (full + (tail ? 1 : 0)) : -1
  const lit = runLight(color, theme)
  if (at >= 0 && at < full) {
    runs.push({ text: '█'.repeat(at), style: { color } }, { text: '█', style: { color: lit } }, { text: '█'.repeat(full - at - 1), style: { color } })
  } else {
    runs.push({ text: '█'.repeat(full), style: { color } })
  }
  runs.push({ text: tail, style: { color: at === full ? lit : color } }, { text: b.rest, style: { dimColor: true } })
  const kept = runs.filter(r => r.text.length > 0)
  return { text: kept.map(r => r.text).join(''), style: {}, runs: kept }
}

/**
 * The agents' part of the band line, only while some work or wait: the
 * spinner (or `‖` when none works) and the counts, bold (plan 19 §2, question 1).
 */
function bandAgents(s: TreeState, o: { frame: number; animate: boolean }, w: Words): BandPart | undefined {
  const working = s.agents.filter(a => a.state === 'running' || a.state === 'starting')
  const waiting = s.agents.filter(a => a.state === 'waiting').length
  if (working.length === 0 && waiting === 0) return undefined
  const color = modelColor(working[0]?.model)
  const sign = working.length > 0 ? { text: o.animate ? SPINNER[o.frame % SPINNER.length]! : '●', style: color ? { color } : {} } : { text: '‖', style: { color: 'warning' } }
  const said = [working.length > 0 ? w.glance.running(working.length) : '', waiting > 0 ? w.glance.waiting(waiting) : ''].filter(Boolean).join(' · ')
  const runs = [sign, { text: ` ${said}`, style: { bold: true } }]
  return { text: runs.map(r => r.text).join(''), style: {}, runs }
}

/**
 * The line above the prompt while the pane is closed, as token-weather's line
 * (the user's request of 2026-11-19, made exact on 2026-11-23, plan 19 §2):
 * `☀ Clear  11%  109.8k / 1M  <the context bar>  ▲ +722 last turn`, the bar
 * where token-weather draws its chart; then, only while agents work or wait,
 * their part. Fitted to `cols` as token-weather's: the agents' part goes
 * first, then the words "last turn", the bar, the change, the token count.
 * With token-weather's own row in the band (`weatherShown`) only the agents'
 * part is left, so the two do not say the same twice; nothing to say, no line.
 */
export function bandLine(s: TreeState, cols: number, o: { frame: number; animate: boolean; lang?: Lang; weatherShown?: boolean; theme?: ThemeKind }): BandPart[] {
  const w = wordsFor(o.lang)
  const agents = bandAgents(s, o, w)
  const p = s.main.contextPercent
  if (p === undefined || o.weatherShown) return agents ? [agents] : []
  const guess = s.main.contextEstimated === true
  const weather = weatherFor(p)
  // ☀ ☁ ☂ carry their space of their own (EMOJI_ROOM): it parts them from the word.
  const word = w.weather[weather.key]
  const sky: BandPart = { text: weather.icon.endsWith(EMOJI_ROOM) ? `${weather.icon}${word}` : `${weather.icon} ${word}`, style: { color: weather.color } }
  const share: BandPart = { text: percent(p, guess).trim(), style: { bold: true } }
  const used = s.main.contextTokens
  const window = s.main.contextWindow
  const amount: BandPart | undefined = used !== undefined && window ? { text: `${guess ? '~' : ''}${tokensFine(used)} / ${windowSize(window)}`, style: {} } : undefined
  const meter = bandBar(p / 100, weather.color, o.animate ? o.frame : undefined, o.theme)
  const change = !guess && s.main.turnDelta !== undefined ? tokenDelta(s.main.turnDelta) : undefined
  const told: BandPart | undefined = change ? { text: `${change} ${w.lastTurn}`, style: { dimColor: true } } : undefined
  const terse: BandPart | undefined = change ? { text: change, style: { dimColor: true } } : undefined
  const keep = (parts: ReadonlyArray<BandPart | undefined>): BandPart[] => parts.filter((x): x is BandPart => x !== undefined)
  const lines = [
    keep([sky, share, amount, meter, told, agents]),
    keep([sky, share, amount, meter, told]),
    keep([sky, share, amount, meter, terse]),
    keep([sky, share, amount, terse]),
    keep([sky, share, amount]),
  ]
  const cells = (parts: readonly BandPart[]): number => parts.reduce((n, x) => n + width(x.text), width(BAND_GAP) * (parts.length - 1))
  return lines.find(parts => cells(parts) <= cols) ?? [sky, share]
}

// ── the whole pane ──────────────────────────────────────────────────────

export function layout(s: TreeState, ui: TreeUi, o: LayoutOptions): Row[] {
  const cols = Math.max(24, Math.floor(o.cols))
  const w = wordsFor(ui.lang)
  if (o.placement === 'widget') return [glance(s, cols, o, w)]
  const rows = classic(s, ui, o, cols, w)
  // The Forge HUD (plan 08): the same rows, redrawn in its own look.
  return o.look === 'hud' ? skin(rows, { s, ui, o, w, cols, mode: modeOf(cols) }) : rows
}

function classic(s: TreeState, ui: TreeUi, o: LayoutOptions, cols: number, w: Words): Row[] {
  const mode = modeOf(cols)
  // The help of the page it was opened from (plan 23); the tree's, the legend.
  // A help or a page taller than the pane pages from `ui.pageAt` (plan 27); every change of view starts it over.
  if (ui.view === 'help') return ui.helpFrom !== undefined && ui.helpFrom !== 'tree' ? pageHelpRows(ui.helpFrom, mode, cols, w, o, ui.pageAt) : helpRows(mode, cols, w, o.look, o.version, o.rows, ui.pageAt)
  if (ui.view === 'options') return optionsRows(s, ui, mode, cols, w, o)
  if (ui.view === 'sounds') return soundsRows(mode, cols, w, o, ui.pageAt)
  if (ui.view === 'notices') return noticesRows(mode, cols, w, o, ui.pageAt)
  if (ui.view === 'optimize') return optimizeRows(mode, cols, w, o, s, ui)
  if (ui.view === 'knowledge') return knowledgeRows(mode, cols, w, o, s.main.model, ui.pageAt, s.main.isBusy)
  if (ui.view === 'diet') return dietRows(mode, cols, w, o, s.main.model, ui.pageAt)
  if (ui.view === 'compact') return compactRows(mode, cols, w, o, s, ui)
  let foot = 2 // a separator and the keys, or the message panel
  // The keys in two rows where one does not hold their labels (treeKeysRows). The second takes a row only the log would
  // fill: the header and the tree keep theirs, and where none is left the one row with keys alone stands.
  // `t`'s `▲`: the knowledge base's trouble, or the Token Diet's new proposals (plan 33 §2).
  const flag = kbFlag(o.kb, o.settings?.values ?? DEFAULT_SETTINGS) || dietFresh(o.diet, o.settings?.values ?? DEFAULT_SETTINGS) > 0 || compactHinting(s, compactPending(s, o.now))
  const keys = treeKeysRows(mode, cols, w, flag)
  // Bars shimmer whenever motion is on, idle too; the trunk's pulse only while things work (treeRows).
  const fullHead = header(s, mode, cols, o.now, o.animate ? o.frame : undefined, w, o.theme, o.limits)
  // The message panel takes the foot, the keys' place, under a separator; the tree and the log give it room.
  let compose = ui.compose !== undefined ? composeRows(s, ui, cols, w, o.draft) : []
  if (compose.length > 0) foot = compose.length + 1
  // An open choice panel goes under the header. The header gives it room down
  // to the rows that never go; the tree gives it all of its own, and comes back
  // when the panel closes. Where even then it does not fit, its note goes, then
  // its options take their short names.
  let panel = ui.picker ? panelRows(ui.picker, s, ui, cols, w) : []
  // The HUD's radar on an empty tree only where the header keeps its rails and the log every row it wants beside it.
  if (o.look === 'hud' && mode !== 'narrow' && s.agents.length === 0 && (s.runs ?? []).length === 0) {
    const wanted = ui.showLog && s.log.length > 0 ? Math.min(o.logRows ?? LOG_ROWS, s.log.length) : 0
    const tall = tidy(fullHead, true).length + panel.length + 1 + mainRows(s, mode, cols, o, false, 0, w).length + RADAR.h + (wanted > 0 ? wanted + 1 : 0) + foot
    o = { ...o, radar: o.rows === undefined || tall <= o.rows }
  }
  const headOf = (gaps: boolean): Row[] => (o.rows === undefined ? tidy(fullHead, gaps) : trimHeader(fullHead, o.rows - 1 - foot - MIN_TREE - panel.length, gaps))
  // The header's empty rows give way first: where the whole tree does not fit beside them, there are none.
  let head = headOf(true)
  if (o.rows !== undefined && head.length + panel.length + 1 + treeRows(s, ui, mode, cols, o, 0, w).length + (panel.length > 0 ? 0 : foot) > o.rows) head = headOf(false)
  if (ui.picker && o.rows !== undefined && head.length + panel.length > o.rows) panel = panelRows(ui.picker, s, ui, cols, w, false)
  // Still too tall (the languages): the options by their short names, the codes.
  if (ui.picker && o.rows !== undefined && head.length + panel.length > o.rows) panel = panelRows(ui.picker, s, ui, cols, w, false, true)
  // The message panel too tall for what the header leaves: its note goes.
  // Too tall for what the header leaves: the field two lines (it still scrolls, and Up and Down still walk it).
  if (compose.length > 0 && o.rows !== undefined && head.length + 1 + compose.length > o.rows) {
    compose = composeRows(s, ui, cols, w, o.draft, 2)
    foot = compose.length + 1
  }
  let tree = treeRows(s, ui, mode, cols, o, 0, w)
  if (o.rows !== undefined) {
    const below = o.rows - head.length - panel.length - 1
    // The message panel never goes, so the tree gives it all of its room; the keys row may go instead.
    const room = panel.length > 0 ? below : compose.length > 0 ? below - foot : Math.max(2, below - foot)
    if (room < 2) tree = []
    else {
      if (tree.length > room) tree = treeRows(s, ui, mode, cols, o, 1, w)
      if (tree.length > room) tree = treeRows(s, ui, mode, cols, o, 2, w)
      if (tree.length > room) tree = treeRows(s, ui, mode, cols, o, 3, w)
      // Still too tall: the whole tree a page at a time where `+ n more` was pressed (plan 13), else the rows that matter most and `+ n more`.
      if (tree.length > room) tree = ui.treeAt !== undefined ? pagedTree(s, ui, mode, cols, o, w, room) : treeRows(s, ui, mode, cols, o, 3, w, room)
    }
  }
  const out: Row[] = [...head, ...panel, ...(tree.length > 0 ? [sep(cols, { info: 'agents' }), ...tree] : [])]
  if (ui.showLog && s.log.length > 0) {
    const wanted = o.logRows ?? LOG_ROWS
    const most = mode === 'narrow' ? Math.min(1, wanted) : wanted
    const room = o.rows === undefined ? most : o.rows - out.length - (compose.length > 0 ? foot : 1 + keys.length) - 1
    const n = Math.min(most, s.log.length, room)
    if (n > 0) out.push(sep(cols, { label: 'log', info: 'clock' }), ...logRows(s, mode, cols, n, w))
  }
  if (compose.length > 0) {
    // A separator parts the panel from the log (the user's request). Docked,
    // the panel sits at the pane's very foot: blank rows fill the room between.
    // Inline the frame fits the tree, so nothing fills it there.
    out.push(sep(cols, { close: true }))
    if (o.rows !== undefined && o.placement !== 'inline') {
      for (let gap = o.rows - out.length - compose.length; gap > 0; gap--) out.push(text([{ text: ' ' }]))
    }
    out.push(...compose)
  } else if (o.rows === undefined || out.length + 1 + keys.length <= o.rows) out.push(sep(cols, { close: true }), ...keys)
  else if (keys.length > 1 && out.length + foot <= o.rows) out.push(sep(cols, { close: true }), keysRow(mode, cols, 'tree', w, flag))
  return out
}
