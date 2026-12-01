// The pane's words in each language it speaks: English, the default and the
// source, Hungarian, and the others (langs-eu.ts, langs-asia.ts,
// langs-nordic.ts, langs-south.ts, langs-slavic.ts). Model names, effort levels (low … max), `main`, `advisor`
// and the signs (ctx, ≈$, ◆) are Claude Code's own terms and stay as they are
// in every language.
import type { DietGroup, KbMissing, Lang } from '../types'
import type { WeatherKey } from './format'
import { asianWords } from './langs-asia'
import { europeanWords } from './langs-eu'
import { nordicWords } from './langs-nordic'
import { slavicWords } from './langs-slavic'
import { southernWords } from './langs-south'

/** The pane's name, its top row; the same in every language. */
export const NAME = 'Agent Tree // Forge'

/** The languages the pane speaks, each in its own name, in the order the picker offers them. */
export const LANGS: readonly { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'hu', name: 'Magyar' },
  { code: 'cs', name: 'Čeština' },
  { code: 'da', name: 'Dansk' },
  { code: 'de', name: 'Deutsch' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'hr', name: 'Hrvatski' },
  { code: 'it', name: 'Italiano' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'no', name: 'Norsk' },
  { code: 'pl', name: 'Polski' },
  { code: 'pt', name: 'Português' },
  { code: 'ro', name: 'Română' },
  { code: 'sk', name: 'Slovenčina' },
  { code: 'sl', name: 'Slovenščina' },
  { code: 'sr', name: 'Srpski' },
  { code: 'fi', name: 'Suomi' },
  { code: 'sv', name: 'Svenska' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'el', name: 'Ελληνικά' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'zh', name: '中文' },
]

export function isLang(value: unknown): value is Lang {
  return LANGS.some(l => l.code === value)
}

export type Words = {
  lang: Lang
  /** Time units: `38s`, `1m12s`, `1h04m`, `2d4h`, and the decimal sign of `4.1s`. */
  units: { s: string; m: string; h: string; d: string; decimal: string }
  ago: (d: string) => string
  in: (d: string) => string
  now: string
  /** Sunday first, as `Date.getDay()` counts. */
  days: readonly string[]
  /** The same by their full names (`Friday`, `péntek`), where there is room. */
  daysLong: readonly string[]
  date: (month: number, day: number) => string
  lastTurn: string
  /** The context's weather on the line above the prompt (plan 19 §2): token-weather's words in English. */
  weather: Record<WeatherKey, string>
  /**
   * The compaction the pane runs (plan 26): its panel's title, its button, the note with the tokens it reads, its row
   * on the optimizations page and the line about it, its word while it runs, the toast when it did not run.
   */
  compact: CompactWords
  /** The Token Diet (plan 33): its row on the optimizations page, its page and its option. */
  diet: DietWords
  session: string
  /** The seven-day window's label: it counts every model's use (the user's word: `összes`). */
  allModels: string
  fiveHour: string
  sevenDay: string
  resets: string
  team: string
  off: string
  on: string
  calls: (n: number) => string
  callsBefore: (n: number) => string
  noCallsYet: string
  noCalls: string
  split: (main: number, agents: number) => string
  thisTurn: (n: number) => string
  lastCall: string
  avg: string
  max: string
  total: string
  starting: string
  waiting: string
  refused: string
  interrupted: string
  endedWithError: string
  failed: string
  idle: string
  tools: (n: number) => string
  intro: string
  more: (n: number) => string
  finished: (n: number) => string
  show: string
  keys: { finished: string; log: string; help: string; back: string; focusWide: string; focus: string; open: string; options: string }
  legend: {
    title: string
    running: string
    done: string
    failed: string
    stopped: string
    starting: string
    waiting: string
    idle: string
    context: string
    estimated: string
    delta: string
    effort: string
    cost: string
    advisor: readonly [string, string, string]
    lang: string
    pickers: string
    agents: string
    /** The `▣` line: a workflow run, its agents under it. */
    workflow: string
    /** How to close and open the pane from the prompt: `/tree close`, `/tree`. */
    commands: string
    keys: readonly [string, string, string]
  }
  glance: { running: (n: number) => string; waiting: (n: number) => string; done: (n: number) => string; failed: (n: number) => string }
  log: {
    resumed: string
    /** A workflow run started. */
    started: string
    spawned: (model: string) => string
    found: (model: string) => string
    calledBy: (who: string) => string
    context: (percent: number) => string
    compacted: string
    compactedAuto: (percent: number) => string
    waiting: string
    done: (tools: number) => string
    interrupted: string
    refused: string
    error: string
    stopped: string
    failed: string
  }
  chooseLanguage: string
  sessionModel: string
  sessionEffort: string
  /** Under a session panel: the choice is saved as Claude Code's default too. */
  savedAsDefault: string
  /** The `default` model alias, as the model panel names it. */
  defaultModel: string
  /** In place of the effort while it is unknown. */
  effortWord: string
  advisorTitle: string
  offLabel: string
  auto: string
  agents: string
  modelLabel: string
  effortLabel: string
  forced: string
  agentModelTitle: string
  agentEffortTitle: string
  agentModelNote: string
  agentEffortNote: string
  runModelTitle: (who: string) => string
  runModelNote: string
  /** The message panel: its title, the field's hint, Enter's label, the note for a finished agent, the log text, the failure toast, the legend line. */
  messageTo: (who: string) => string
  messageHint: string
  /**
   * The field's label (`üzenet: `), five cells or more: a label that long keeps
   * the engine's ` · shift+⏎ new line` from the default 56-column pane.
   */
  messageLabel: string
  /** The options page: its title, the note under it, the language row, each option's name and a line about it. */
  options: {
    title: string
    note: string
    language: string
    labels: Record<PageOption, string>
    about: Record<PageOption, string>
  }
  /** The sounds page (plan 09): its title, the options page's row that opens it, the note under it. */
  sounds: { title: string; open: string; note: string }
  /**
   * The notifications page (plan 12): its title, the options page's row that
   * opens it, the note under it; the word a test notification carries. What
   * came of one (plan 14), for a test's toast and the page's last line: sent
   * through Claude Code's channel (`sent` the toast, `lastSent` the line),
   * sent as a Windows notification, or not shown, and the two reasons told
   * in words (no channel in this terminal; turned off in Claude Code).
   */
  notices: {
    title: string
    open: string
    note: string
    test: string
    sent: (channel: string) => string
    lastSent: (channel: string) => string
    viaWindows: string
    notShown: string
    noChannel: string
    offInClaude: string
  }
  /** The Forge HUD's own words (plan 08): the rails' labels and the status lamp's, drawn in capitals. */
  hud: { core: string; limits: string; crew: string; nominal: string; caution: string; critical: string }
  /** The optimizations page and the knowledge base page under it (plan 22). */
  kb: KbWords
  /** Each page's own help (plan 23), and the tree help's two lines about the optimizations key. */
  pageHelp: HelpWords
  messageLog: string
  messageFailed: (reason: string) => string
  messageLegend: string
  /** The help's label for the mod's own version. */
  version: string
  said: (text: string) => string
  switchFailed: (command: string, value: string) => string
  /** A run Claude Code refused after an interrupt until the person types (plan 32 §15): what to do. */
  stoppedHint: string
  notApplied: (command: string, value: string) => string
  /** The mod's own update (plan 07): the toast after it installed a newer version, and the one when it could not, with the command to run by hand. */
  updated: (version: string) => string
  updateFailed: (version: string, command: string) => string
  command: {
    description: string
    closed: string
    opened: string
    waits: (reason: string) => string
    none: string
    failed: string
    drawFailed: string
  }
}

/** The mod's options (`userConfig` in plugin.json), as the options page lists them. */
export type OptionField =
  | 'openOnStart'
  | 'animate'
  | 'hud'
  | 'columns'
  | 'logRows'
  | 'limitWarnAt'
  | 'limitAlertAt'
  | 'bandLine'
  | 'sound'
  | 'advisorSound'
  | 'soundSpawn'
  | 'soundDone'
  | 'soundFailed'
  | 'soundWaiting'
  | 'soundTurn'
  | 'soundAlert'
  | 'soundCompact'
  | 'soundBoot'
  | 'notify'
  | 'notifyWaiting'
  | 'notifyFailed'
  | 'notifyRun'
  | 'notifyTurn'
  | 'notifyAlert'
  | 'noticeGap'
  | 'autoUpdate'
  | KbOption
  | DietOption
  | CompactOption

/** The knowledge base page's options (plan 22 §4): at the page's foot, and in /config. */
export type KbOption = 'kbCheck' | 'kbAuto' | 'kbAutoMinutes' | 'kbAutoModel' | 'kbAutoLearn'

/** The Token Diet's options (plan 33): the switch for the whole of it; the Token Diet page shows them. */
export type DietOption = 'tokenDiet' | 'dietLoops' | 'dietTools'

/** The compaction's options (plan 34): its settings page shows them; its sound is the sounds page's `soundCompact`. */
export type CompactOption = 'compactAt' | 'compactAuto' | 'compactToast'

/** The options the options page and the sounds and notifications pages list. */
export type PageOption = Exclude<OptionField, KbOption | DietOption | CompactOption>

/** How the knowledge base check counts (`kbCheck`): the skill's Node script, the model, or no live numbers at all. */
export type KbCheckWay = 'script' | 'model' | 'off'

/**
 * The optimizations page and the knowledge base page (plan 22). Each text in the pane's language; the file names,
 * `KB`, the signs and the skills' own names (`► Check`, `► Learn`, `► Init`) are words of the page too.
 */
export type KbWords = {
  /** The keys row's button that opens the optimizations page (`t`). */
  key: string
  /** The optimizations page: its title, the knowledge base's row and the line about it, the note. */
  optimize: { title: string; row: string; about: string; note: string }
  title: string
  /** The status rows' labels. */
  loaded: string
  topics: string
  lastCheck: string
  saving: string
  changed: string
  /** `14 in AI/`: how many topic files, and where. */
  topicsIn: (n: number, folder: string) => string
  /** A trouble line: the core over its size limit, topic files over theirs, a section new at the core's end. */
  coreOver: (kb: number) => string
  /**
   * The project's size limits (plan 28; "size limit", never "budget": the user's word): the two rows' labels, the line
   * about them, and what the rows say where the policy has no such line.
   */
  coreLimit: string
  topicLimit: string
  limitsAbout: string
  limitsDefault: string
  topicsOver: (n: number, kb: number) => string
  appended: (heading: string) => string
  /** No check yet; nothing changed; nothing loaded into every session. */
  noCheck: string
  nothingChanged: string
  nothingLoaded: string
  /** The check's verdict, as the page names it: its sign shows beside it; `leaveOver` over the size limit (plan 28). */
  verdict: { leave: string; leaveOver: string; tidy: string; byHand: string; split: string; further: string; /** After the optimizer wrote what the check asked for: `✓ tidy it · done` (plan 32 §15). */ done: string }
  /** The estimated saving: its share of the recorded work (`~12%`, `≈$4.10`), or the tokens a request where none is recorded. */
  savingShare: (share: string, net: string) => string
  savingTokens: (tokens: string) => string
  /**
   * A contradiction the last check found (plan 36 §4.3): the tidy only lists it, the person decides; where a side of it
   * is the policy's learning line, the Learning row below settles it in one press.
   */
  decide: (n: number) => string
  decideLearning: string
  /** The rule evidence under the last check (plan 33 §7): its label, the rules watched, those lately contradicted. */
  rules: string
  rulesWatched: (n: number) => string
  rulesContradicted: (n: number) => string
  /** The skills' rows: their names, their buttons, a line about each. */
  check: string
  quick: string
  thorough: string
  checkAbout: string
  learn: string
  now: string
  propose: string
  learnAbout: string
  init: string
  initAbout: string
  /**
   * The optimizer's row (plan 32): its label, its buttons (`► plan`, `► tidy`, `► full`; `► go` runs the full pass where
   * it stopped for its estimate), the line about it, the full pass's line with its estimate in dollars, why its buttons
   * wait before a first check, and its last step under it (`planned`, `keep`: a plan; `split`: one written; `edits`,
   * `written`, `clean`: a tidy; `waits`: the full pass waiting for its word).
   */
  opt: {
    label: string
    plan: string
    tidy: string
    full: string
    go: string
    about: string
    fullAbout: (usd: string) => string
    afterCheck: string
    planned: (from: string, to: string, gain: string) => string
    keep: (gain: string) => string
    split: (from: string, to: string) => string
    edits: (n: number) => string
    written: (n: number) => string
    clean: string
    waits: (size: string, usd: string) => string
    /** A plan, or its write, of the topic files over their size limit (plan 36 §3): how many, and the new files in all. */
    plannedTopics: (n: number, files: number) => string
    splitTopics: (n: number, files: number) => string
    /** A tidy's findings kept as they are, to approve, then recorded; a tidy that left only contradictions (plan 36 §4). */
    keeps: (n: number) => string
    recorded: (n: number) => string
    forYou: (n: number) => string
  }
  /** The approval of what the init or a proposing learning listed (`► write`). */
  write: string
  /** A run started from the page: asked for (Claude Code holds it until it is idle), then started; one the mod started itself. */
  queued: string
  started: string
  byItself: string
  /** The learning's last entries (`last: 3 entries`), or a harvest that kept nothing. */
  last: string
  entries: (n: number) => string
  nothingKept: string
  /** The compaction's hint at `► Learn` (plan 22 §5). */
  compacted: string
  /** The init's note: the frame whole, what it lacks, or no knowledge base at all. */
  complete: string
  missing: (items: string) => string
  missingItem: Record<KbMissing, string>
  noKb: string
  /**
   * The guided start (plan 30): the block that stands in the skills' place until the frame is set up.
   * - `startHere`, `next`, `whenProposed`: the cues beside the step to take; the page puts `← ` before them.
   * - `afterInit`: why a later step cannot be pressed yet.
   * - `initNew`, `initFill`: what the init does, in a project with no knowledge base, and in one whose frame lacks parts;
   *   each names the language's own `► write`.
   * - `working`, `waiting`: while the init runs, and once its turn has ended (questions or a proposal in the conversation).
   * - `notSetUp`: the optimizations page's row where the frame is not set up.
   */
  start: {
    title: string
    startHere: string
    next: string
    afterInit: string
    whenProposed: string
    initNew: string
    initFill: string
    working: string
    waiting: string
    notSetUp: string
  }
  /** The learning's mode: its row's label, the two modes, a line about it; a policy the page cannot switch, none at all. */
  mode: string
  writes: string
  proposes: string
  modeAbout: string
  modeElsewhere: string
  noPolicy: string
  /** A core without the learning rule (plan 37): it learns only when asked, which may be the person's choice. */
  noLearnRule: string
  /** The page's options: each one's label and a line about it; `kbCheck`'s three ways by name, each with its own line. */
  labels: Record<KbOption, string>
  about: Record<Exclude<KbOption, 'kbCheck'>, string>
  ways: Record<KbCheckWay, string>
  wayAbout: Record<KbCheckWay, string>
  /** Under the options: what a run costs, and that it never commits. */
  note: readonly [string, string]
}

/**
 * Each page's own help (plan 23): what its rows, signs and buttons mean. The page draws each entry's label itself
 * (its own word or sign, in its colors), so only the explanations are here; the pane wraps them to its width.
 */
/** The Token Diet (plan 33): its row, its page's tools part and its option, in the pane's language. */
export type DietWords = {
  /** Its name: the optimizations page's row and the page's heading. */
  row: string
  /** The optimizations page's line about it. */
  about: string
  /** The row's state: the unused part, a measurement under way, none yet. */
  unusedShort: (tokens: string) => string
  measuring: string
  notMeasured: string
  /** The tools part: its heading, the unused part and its week's cost, the groups, the window it rests on. */
  tools: string
  unused: string
  perRequest: (tokens: string) => string
  weekly: (usd: string) => string
  groups: Record<DietGroup, string>
  measureOnly: string
  window: string
  sessions: (n: number, days: number) => string
  tooFew: (n: number, min: number) => string
  nothing: string
  estimate: string
  /** The page's note, and its option's label and the line about it. */
  note: string
  option: string
  optionAbout: string
  /**
   * The loop sign (plan 33 §4): an agent's second line (`same failure 4×`, `looks stuck`), the tree help's legend line,
   * and its option on the page with the line about it.
   */
  loop: (n: number) => string
  stuck: string
  legend: string
  loopsOption: string
  loopsAbout: string
  /**
   * Leaving tools out (plan 33 §5): the buttons (`► leave out`, `► leave out all`, `✕ keep`, `↺ give back`), a kept
   * tool's word, the part of what is left out and when it takes effect, the optimizations row's `▲ 2 new`, and the
   * option with the line about it.
   */
  leaveOut: string
  leaveAll: string
  keep: string
  kept: string
  giveBack: string
  giveBackAll: string
  leftOut: string
  nextSession: string
  fresh: (n: number) => string
  toolsOption: string
  toolsAbout: string
}

/**
 * The compaction the pane runs (plan 26): its panel's title, its button, the note with the tokens it reads, its row on
 * the optimizations page and the line about it, its word while it runs, the toast when it did not run. Then the
 * compaction at a threshold (plan 34): the Context row's hint and the toast, the settings' row and page.
 */
export type CompactWords = {
  title: string
  now: string
  note: (tokens: string) => string
  row: string
  about: string
  running: string
  failed: (reason: string) => string
  /** The hint (plan 34 §2.2): the Context row's line under it (`▲` before it), and the toast, once a cycle. */
  worth: (saving: string) => string
  toast: (percent: number, saving: string) => string
  /** The line about the context's row on the optimizations page (it opens the page titled `row`), its state's words. */
  settingsAbout: string
  hint: string
  auto: string
  /** The page's state rows: the floor, where the next can come, the last compaction. */
  floor: string
  /** The floor not yet measured (a session's start, or a compaction since): the next request's measurement sets it. */
  floorDue: string
  next: string
  nextAt: (tokens: string) => string
  nextOwn: string
  /** Already at the point: at the turn's end the compaction (on its own, or the one asked), or the hint; reached once the hint came. */
  nextCompact: string
  nextHint: string
  nextReached: string
  last: string
  none: string
  /** Which settings rule (plan 34 §12): the row's label, the two profiles, the optimizations row's mark for the session's. */
  profile: string
  profileGlobal: string
  profileLocal: string
  localMark: string
  /** The page's options, each with the line about it. */
  threshold: string
  thresholdAbout: string
  autoOption: string
  autoAbout: string
  toastOption: string
  toastAbout: string
  pageNote: string
}

export type HelpWords = {
  /** The help's heading: `Help · Knowledge base`. */
  title: (page: string) => string
  /** The tree help's legend: the `t` key, and the `▲` beside it. */
  optimizeKey: string
  optimizeFlag: string
  /** Every help's line on paging (plan 27): `j k`, and the `▲ ▼` above the keys. */
  paging: string
  /** `context`: the compaction's row (plan 26); `notSetUp`: the knowledge base's row before its frame (plan 30). */
  optimize: { intro: string; row: string; size: string; verdict: string; when: string; over: (kb: number) => string; notSetUp: string; compactSettings: string; diet: string; note: string }
  /** The compaction settings page's help (plan 34): every row, and what the hint does. */
  compact: { intro: string; context: string; worth: string; floor: string; next: string; last: string; profile: string; threshold: string; auto: string; sound: string; toast: string; hint: string; waits: string; cost: string }
  /** The Token Diet page's help (plan 33): what each of its rows and signs means. */
  diet: {
    intro: string
    unused: string
    weekly: string
    builtin: string
    mcp: string
    instructions: string
    skill: string
    agent: string
    item: string
    window: string
    estimate: string
    option: string
    loops: string
    leaveOut: string
    leaveAll: string
    keep: string
    leftOut: string
    giveBack: string
    giveBackAll: string
    fresh: string
    tools: string
    note: string
  }
  /** `loaded`, `topics`: with the project's own size limits in KB (plan 28). */
  knowledge: {
    loaded: (kb: number) => string
    topics: (kb: number) => string
    lastCheck: string
    saving: string
    rules: string
    changed: string
    /** The radio signs of a choice (plan 25): `●` the value in use, `○` another. */
    pick: string
    /** `► Check` (its name a button too: the quick way), and its two buttons. */
    check: string
    quick: string
    thorough: string
    /** `► Learn` (its name a button too: now), and its two buttons. */
    learn: string
    now: string
    propose: string
    init: string
    write: string
    runs: string
    trouble: string
    /** The guided start (plan 30): the block, the cue beside the next step, a step not open yet. */
    guide: string
    cue: string
    locked: string
    /** The optimizer's row and its buttons (plan 32); `full` says when the full pass is worth it, what it costs, what to watch. */
    optimize: string
    plan: string
    tidy: string
    full: string
    go: string
    /** The size limits' rows (plan 28). */
    limits: string
    mode: string
    way: string
    auto: string
    autoModel: string
    autoLearn: string
    note: string
  }
  options: { intro: string; toggle: string; number: string; page: string; locked: string; lang: string }
  sounds: { intro: string; master: string; play: string; event: string }
  notices: { intro: string; master: string; test: string; last: string; gap: string }
}

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`

const EN: Words = {
  lang: 'en',
  units: { s: 's', m: 'm', h: 'h', d: 'd', decimal: '.' },
  ago: d => `${d} ago`,
  in: d => `in ${d}`,
  now: 'now',
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  daysLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  date: (month, day) => `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][month]} ${day}`,
  lastTurn: 'last turn',
  weather: { clear: 'Clear', cloudy: 'Cloudy', showers: 'Showers', storm: 'Storm', compact: 'Compact soon' },
  compact: {
    title: 'Compact the conversation',
    now: 'compact now',
    note: tokens => `reads the conversation once (~${tokens} tokens); a summary stays, the details are gone`,
    row: 'Context',
    about: 'compacts the conversation: a summary call',
    running: 'compacting',
    failed: reason => `${NAME}: /compact did not run: ${reason}`,
    worth: saving => `worth compacting: ~${saving} a request less`,
    toast: (percent, saving) => `Context ${percent}%: compacting now saves ~${saving} a request · ▾ in the header`,
    settingsAbout: 'the conversation’s context: compact it now, or let the pane say when it pays',
    hint: 'hint',
    auto: 'on its own',
    floor: 'Floor',
    floorDue: 'measured at the next request',
    next: 'Next',
    nextAt: tokens => `from ~${tokens}`,
    nextOwn: 'Claude Code’s own, near the limit',
    nextCompact: 'at the turn’s end: compaction',
    nextHint: 'at the turn’s end: hint',
    nextReached: 'reached',
    last: 'Last compaction',
    none: 'none yet',
    profile: 'Settings',
    profileGlobal: 'Global',
    profileLocal: 'This session',
    localMark: 'this session',
    threshold: 'Threshold',
    thresholdAbout: 'the context’s share from which compacting pays; 20–90%, or off',
    autoOption: 'On its own',
    autoAbout: 'runs /compact at a turn’s end at the threshold; costs a summary call',
    toastOption: 'Toast',
    toastAbout: 'a toast at the threshold, once a cycle; none while it compacts on its own',
    pageNote: 'Claude Code also compacts on its own near the window’s limit and after about an hour’s pause. A compaction keeps a summary; the details are gone.',
  },
  diet: {
    row: 'Token Diet',
    about: 'what every request carries that this project never uses',
    unusedShort: tokens => `~${tokens} a request unused`,
    measuring: 'measuring',
    notMeasured: 'not measured yet',
    tools: 'Tools',
    unused: 'Unused here',
    perRequest: tokens => `~${tokens} tokens a request`,
    weekly: usd => `≥ ${usd} a week · estimate`,
    groups: { builtin: 'Built-in tools', mcp: 'MCP servers', instructions: 'MCP instructions', skill: 'Skills', agent: 'Agent types' },
    measureOnly: 'measured only',
    window: 'Measured on',
    sessions: (n, days) => `${plural(n, 'session', 'sessions')} · ${plural(days, 'day', 'days')}`,
    tooFew: (n, min) => `too few sessions yet: ${n} of ${min}`,
    nothing: 'nothing unused: every loaded tool ran here',
    estimate: '~ some sizes are estimates',
    note: 'Measured from this project’s sessions on this machine; nothing leaves it, and it costs no tokens.',
    option: 'Token Diet',
    optionAbout: 'measures what requests carry unused; reads local transcripts, spends no tokens',
    loop: n => `same failure ${n}×`,
    stuck: 'looks stuck',
    legend: 'the same failure came back n times',
    loopsOption: 'Loop sign',
    loopsAbout: '↻ beside an agent that keeps running into the same failure; it only watches',
    leaveOut: 'leave out',
    leaveAll: 'leave out all',
    keep: 'keep',
    kept: 'kept',
    giveBack: 'give back',
    giveBackAll: 'give back all',
    leftOut: 'Left out',
    nextSession: 'from the next session or compaction: the conversation now keeps its tools, so its cache holds',
    fresh: n => `${n} new`,
    toolsOption: 'Leave out tools',
    toolsAbout: 'proposes the tools and MCP servers this project never uses; leaves one out only on a press',
  },
  session: 'session',
  allModels: 'all',
  fiveHour: '5h',
  sevenDay: '7d',
  resets: 'resets ',
  team: 'team',
  off: ' · off',
  on: ' · on',
  calls: n => plural(n, 'call', 'calls'),
  callsBefore: n => `${plural(n, 'call', 'calls')} before`,
  noCallsYet: 'no calls yet',
  noCalls: 'no calls',
  split: (main, agents) => ` · main ${main} · agents ${agents}`,
  thisTurn: n => ` · this turn ${n}`,
  lastCall: '  last: ',
  avg: 'avg ',
  max: ' · max ',
  total: ' · total ',
  starting: ' · starting…',
  waiting: 'waiting',
  refused: 'refused',
  interrupted: 'interrupted',
  endedWithError: 'ended with error',
  failed: 'failed',
  idle: '○ idle',
  tools: n => plural(n, 'tool', 'tools'),
  intro: 'No subagents yet.',
  more: n => `+ ${n} more`,
  finished: n => `+ ${n} finished`,
  show: 'f: show',
  keys: { finished: 'finished', log: 'log', help: 'help', back: 'back', focusWide: 'ctrl+x ⇥ focus', focus: '⇥ focus', open: '↵ open', options: 'options' },
  legend: {
    title: 'Legend',
    running: 'running',
    done: 'done',
    failed: 'failed',
    stopped: 'stopped',
    starting: 'starting',
    waiting: 'waiting',
    idle: 'idle',
    context: 'share of the context window, as weather:',
    estimated: 'estimated until the first reply measures it',
    delta: 'the context grew or shrank over the last turn',
    effort: 'low med high xhigh max; narrow: lo md hi xh mx',
    cost: 'client-side estimate, not the bill',
    advisor: ['advisor call: a server-side tool; ◆2 on an', 'agent: it asked the advisor twice;', 'Claude decides when to call it'],
    lang: "the pane's language; press to change",
    pickers: 'and ▾xhigh: the model and the effort; press to change',
    agents: 'new subagents get these; this session only',
    workflow: 'a workflow run: its agents below it; press to show all',
    commands: '/tree close closes the pane; /tree opens it again',
    keys: ['ctrl+x tab: focus the pane', '↑ ↓ move · ↵ or click: open transcript', 'main row: back to the conversation'],
  },
  glance: { running: n => `${n} running`, waiting: n => `${n} waiting`, done: n => `${n} done`, failed: n => `${n} failed` },
  log: {
    resumed: 'resumed',
    started: 'started',
    spawned: model => `spawned · ${model}`,
    found: model => `found · ${model}`,
    calledBy: who => `called by ${who}`,
    context: p => `context ${p}%`,
    compacted: 'context compacted',
    compactedAuto: percent => `context compacted (auto · ${percent}%)`,
    waiting: 'waiting',
    done: tools => `done · ${plural(tools, 'tool', 'tools')}`,
    interrupted: 'interrupted',
    refused: 'refused',
    error: 'error',
    stopped: 'stopped',
    failed: 'failed',
  },
  chooseLanguage: 'Choose language',
  sessionModel: 'Session model',
  sessionEffort: 'Session effort',
  savedAsDefault: 'also saved as the default for new sessions',
  defaultModel: 'Default',
  effortWord: 'effort',
  advisorTitle: 'Advisor',
  offLabel: 'Off',
  auto: 'auto',
  agents: 'agents',
  modelLabel: 'model: ',
  effortLabel: 'effort: ',
  forced: '(env)',
  agentModelTitle: 'Model for new subagents',
  agentEffortTitle: 'Effort for new subagents',
  agentModelNote: "this session only, even over Claude's own pick",
  agentEffortNote: 'this session only; agents at work keep their own',
  runModelTitle: who => `${who} · model`,
  runModelNote: 'from its next request; context re-read at new price',
  messageTo: who => `Message to ${who}`,
  messageHint: 'Type your message below',
  messageLabel: 'message',
  options: {
    title: 'Options',
    note: 'Saved in Claude Code\'s settings (/config), every session',
    language: 'Language',
    labels: { openOnStart: 'Open on start', animate: 'Motion', columns: 'Width', logRows: 'Log rows', limitWarnAt: 'Limits: yellow from', limitAlertAt: 'Limits: red from', bandLine: 'Line above the prompt', advisorSound: 'Advisor call', autoUpdate: 'Auto-update', hud: 'Forge HUD', sound: 'Sound', soundSpawn: 'Agent deployed', soundDone: 'Agent done', soundFailed: 'Agent failed', soundWaiting: 'Agent waiting', soundTurn: 'Turn complete', soundAlert: 'Red alert', soundCompact: 'Compaction', soundBoot: 'Power-up', notify: 'Notifications', notifyWaiting: 'Agent waiting', notifyFailed: 'Failure', notifyRun: 'Workflow done', notifyTurn: 'Turn complete', notifyAlert: 'Red alert', noticeGap: 'Gap' },
    about: { openOnStart: 'open the pane when an interactive session starts', animate: 'the spinner, the bars\' light, the pulse on the tree', columns: 'the docked pane\'s columns, from its next opening', logRows: '0 hides the log', limitWarnAt: 'a limit bar turns yellow from this share', limitAlertAt: 'and red from this one', bandLine: 'while the pane is closed', advisorSound: 'uplink chirp at each advisor call', autoUpdate: 'daily, from GitHub; marketplace installs only', hud: 'the sci-fi look; off: the classic one', sound: 'every sound of the pane; each one on the sounds page', soundSpawn: 'rising bloop when a subagent starts', soundDone: 'two rising chimes when one finishes', soundFailed: 'falling tones when one fails', soundWaiting: 'sonar ping when one waits for you', soundTurn: 'bell arpeggio when the main answer is done', soundAlert: 'klaxon at 90% context or a red limit', soundCompact: 'falling chime at the compaction threshold, once a cycle', soundBoot: 'when the pane first opens', notify: 'every notification; each on the notifications page', notifyWaiting: 'when an agent waits for you', notifyFailed: 'when an agent or a workflow run fails', notifyRun: 'when a workflow run finishes well', notifyTurn: 'when the main answer is done', notifyAlert: 'at 90% context or a red limit', noticeGap: 'one of a kind at most this often; the rest merged' },
  },
  sounds: { title: 'Sounds', open: 'Sound events', note: '► plays it now' },
  notices: { title: 'Notifications', open: 'Notification events', note: '► sends a test now', test: 'test', sent: channel => `${NAME}: test notification sent (${channel})`, lastSent: channel => `sent (${channel})`, viaWindows: 'sent as a Windows notification', notShown: 'no notification was shown', noChannel: 'Claude Code has no notification channel in this terminal', offInClaude: 'notifications are off in Claude Code' },
  hud: { core: 'core', limits: 'limits', crew: 'crew', nominal: 'nominal', caution: 'caution', critical: 'critical' },
  kb: {
    key: 'optimize',
    optimize: { title: 'Optimizations', row: 'Knowledge base', about: 'what every session loads, kept small', note: 'Optimizations save tokens. Each runs only when you ask.' },
    title: 'Knowledge base',
    loaded: 'Always loaded',
    topics: 'Topic files',
    lastCheck: 'Last check',
    saving: 'saving',
    changed: 'Changed since',
    topicsIn: (n, folder) => `${n} in ${folder}/`,
    coreOver: kb => `over the ${kb} KB size limit`,
    coreLimit: 'Core size limit',
    topicLimit: 'Topic file size limit',
    limitsAbout: 'this project’s size limits, in AI/README.md',
    limitsDefault: 'the default; ► Init adds the line',
    topicsOver: (n, kb) => `${n} over ${kb} KB`,
    appended: heading => `a new section at the end: ${heading}`,
    noCheck: 'none yet',
    nothingChanged: 'nothing',
    nothingLoaded: 'Nothing is loaded into every session yet.',
    verdict: { leaveOver: 'leave it, over the limit', leave: 'leave it', tidy: 'tidy it', byHand: 'tidy it by hand', split: 'split it', further: 'split it further', done: 'done' },
    savingShare: (share, net) => `${share} of the recorded work, ${net}`,
    savingTokens: tokens => `${tokens} tokens a request`,
    rules: 'rules',
    rulesWatched: n => `${n} watched`,
    rulesContradicted: n => `${n} contradicted`,
    decide: n => `${plural(n, 'contradiction', 'contradictions')} · yours to decide`,
    decideLearning: 'the Learning row below settles it in one press',
    check: 'Check',
    quick: 'quick',
    thorough: 'thorough',
    checkAbout: 'only reads: size, repeats, stale text; a verdict',
    learn: 'Learn',
    now: 'now',
    propose: 'propose',
    learnAbout: 'writes to AGENTS.md or AI/; ► propose asks first',
    init: 'Init',
    initAbout: 'proposes, writes after ► write; never overwrites',
    opt: {
      label: 'Optimize',
      plan: 'plan',
      tidy: 'tidy',
      full: 'full',
      go: 'go',
      about: 'splits files over their limit, or tidies; ► write',
      fullAbout: usd => `► full: rewording only · ${usd} · rarely worth it`,
      afterCheck: 'after a check',
      planned: (from, to, gain) => `plan: split it · ${from} → ${to} · ${gain}`,
      keep: gain => `plan: keep it · ${gain}`,
      split: (from, to) => `split · ${from} → ${to}`,
      edits: n => `${plural(n, 'edit', 'edits')} to approve`,
      written: n => `${plural(n, 'edit', 'edits')} written`,
      clean: 'nothing to fix',
      waits: (size, usd) => `full pass waits · ${size} · ${usd}`,
      plannedTopics: (n, files) => `plan: split ${plural(n, 'topic file', 'topic files')} · ${files} new`,
      splitTopics: (n, files) => `split ${plural(n, 'topic file', 'topic files')} · ${files} new`,
      keeps: n => `${n} kept as they are, to approve`,
      recorded: n => `${n} kept as they are, recorded`,
      forYou: n => `nothing to fix · ${plural(n, 'contradiction', 'contradictions')} yours`,
    },
    write: 'write',
    queued: 'queued',
    started: 'started',
    byItself: 'on its own',
    last: 'last:',
    entries: n => plural(n, 'entry', 'entries'),
    nothingKept: 'nothing kept',
    compacted: 'the session compacted: harvest what came before',
    complete: 'the frame is complete',
    missing: items => `missing: ${items}`,
    missingItem: { limits: 'the size limits', core: 'AGENTS.md', import: 'its import', map: 'the map', policy: 'the policy', policyNamed: 'the policy’s name', learningRule: 'the learning rule', unmapped: 'map rows', ignored: 'AI/.kb/ ignored' },
    noKb: 'no knowledge base yet',
    start: {
      title: 'Getting started',
      startHere: 'start here',
      next: 'next: a first verdict',
      afterInit: 'after Init',
      whenProposed: 'when Claude has proposed',
      initNew: 'Claude looks at the project, asks a few questions in the conversation, then proposes the files. Nothing is written until you press ► write.',
      initFill: 'Claude fills in what the frame lacks, after a few questions in the conversation; it never overwrites. Nothing is written until you press ► write.',
      working: 'Claude works on it in the conversation.',
      waiting: 'Claude is waiting for you in the conversation: answer its questions; once it proposes the files, read them and press ► write.',
      notSetUp: 'not set up',
    },
    mode: 'Learning',
    writes: 'writes on its own',
    proposes: 'proposes first',
    modeAbout: 'this project’s setting, in AI/README.md',
    modeElsewhere: 'set in AI/README.md',
    noPolicy: 'no policy yet: ► Init sets one up',
    noLearnRule: 'no learning rule in the core: Claude learns only when asked; ► Init adds it',
    labels: { kbCheck: 'Check with', kbAuto: 'Automation', kbAutoMinutes: 'Timer', kbAutoModel: 'Auto check', kbAutoLearn: 'Auto learn' },
    about: {
      kbAuto: 'recounts at start and after edits; no tokens',
      kbAutoMinutes: 'also every few minutes, for edits made elsewhere',
      kbAutoModel: 'runs ► quick on new trouble; costs tokens (~$0.2–0.6)',
      kbAutoLearn: 'learns by itself after a compaction; costs tokens',
    },
    ways: { script: 'script', model: 'model', off: 'off' },
    wayAbout: { script: 'Node counts: exact, fewer tokens', model: 'the model counts: no Node, more tokens, less exact', off: 'no live numbers: the last report only' },
    note: ['A run starts when Claude is idle, on this session’s', 'model, and costs tokens. It never commits.'],
  },
  pageHelp: {
    title: page => `Help · ${page}`,
    optimizeKey: 'the optimizations page: ways to spend fewer tokens',
    optimizeFlag: 'beside t: one of its pages needs a look',
    paging: 'page through a help or a page taller than the pane; the ▲ ▼ above the keys do the same',
    optimize: {
      intro: 'Ways to spend fewer tokens. A row opens its page.',
      row: 'what Claude Code loads into every session, kept small; the rest waits in topic files until a task needs them',
      size: 'what every session loads now',
      verdict: 'the last check’s verdict; ▲ when it asks for work: tidy it, split it',
      when: 'when that check ran',
      over: kb => `over its ${kb} KB size limit`,
      notSetUp: 'no knowledge base yet: the row opens its page, which starts there',
      compactSettings: 'the conversation’s context: its page compacts it now, and holds the threshold, the hint and compacting on its own; ▲ with the hint',
      diet: 'what every request carries that this project never uses: unused tools, MCP servers, skills',
      note: 'Nothing that costs tokens runs on its own unless an option of its page says so.',
    },
    compact: {
      intro: 'At a turn’s end, once the context reaches the threshold, the pane says compacting pays, or compacts on its own.',
      context: 'the context now: its share and tokens over the window; the row opens the compaction’s confirmation (► compact now); ▲ from 75% or at the threshold',
      worth: 'the context reached the threshold: compacting now saves this much a request',
      floor: 'what a request carried after the last compaction (tools, instructions, the summary); no compaction goes below it',
      next: 'where the next hint or compaction can come: the threshold, but at least 200k tokens over the floor; above 90% Claude Code compacts on its own; once there: at the turn’s end a hint or a compaction; reached once the hint came',
      last: 'when the conversation was last compacted, by anyone',
      profile: 'which settings rule here: Global, the same in every session (as in /config), or This session, its own, kept on a resume; a session starts on This session, both alike, and keeps what it started with: a change made in another session reaches only new ones',
      threshold: '− and + walk 20–90% by 5, then off; the default is 50%',
      auto: 'on (the default): at a turn’s end the pane runs /compact, as ► compact now does; no sound or toast then',
      sound: 'the hint’s sound, once a cycle; on the sounds page too, under Sound',
      toast: 'the hint’s toast, once a cycle',
      hint: 'the hint, with On its own off: the header’s ▾ pulses, the Context row says what compacting saves, a sound and a toast once; it ends with a compaction; the threshold off turns it off',
      waits: 'it waits while a subagent or a workflow run works, while a compaction runs, and for 10 minutes after one',
      cost: 'a compaction costs a summary call (about $1 on a 1M window) and loses details: Claude may read files again',
    },
    diet: {
      intro: 'What every request carries that this project’s sessions never used: every request pays for it, from the cache.',
      unused: 'all of it, in tokens a request; the groups below add up to it',
      weekly: 'what that costs in a week at the cache’s read price; a lower bound, as only the main conversation counts',
      builtin: 'Claude Code’s own tools never called here; a deferred one costs only its line in the listing',
      mcp: 'MCP servers none of whose tools was called here: their tools’ lines in the listing',
      instructions: 'those servers’ instructions, sent with every request; measured only',
      skill: 'skills never started here: their lines in the skill listing; measured only',
      agent: 'agent types never started here: their descriptions; measured only',
      item: 'a tool or a server, and its tokens a request',
      window: 'the interactive sessions it rests on, and the days they span',
      estimate: 'a size Claude Code does not itemize, estimated from the name',
      option: 'off: nothing is read or measured',
      loops: '↻n beside an agent, main too, when the same failure came back n times in its last 40 calls; a refusal, an Esc or a search that found nothing is no failure',
      leaveOut: 'leaves the tool, or every tool of the MCP server, out of this project’s sessions; proposed only where at least 10 sessions over 14 days never used it (NotebookEdit three times that); no file is written',
      leaveAll: 'beside a group’s name: leaves all its proposals out at once',
      keep: 'keeps it, and never proposes it again; its ► leave out stays, should you change your mind',
      leftOut: 'what the pane leaves out of this project’s sessions, and what that saves a request; from the next session or compaction, as a running conversation keeps the tools it has',
      giveBack: 'brings it back, from the next session or compaction; it is not proposed again, but its ► leave out stays',
      giveBackAll: 'brings every one back at once, from the next session or compaction; none is proposed again',
      fresh: 'proposals you have not seen yet: ▲ beside the row and beside t, until this page is opened',
      tools: 'off: nothing is proposed or left out; what was left out comes back from the next session',
      note: 'It reads files only on this machine and calls no model; it leaves a tool out only when you press ► leave out.',
    },
    knowledge: {
      loaded: kb => `CLAUDE.md and its @ imports: every session reads them; keep them under ${kb} KB`,
      topics: kb => `read only when a task needs them; each under ${kb} KB`,
      lastCheck: 'the check’s verdict: leave it (over the limit too), tidy it (by hand), split it (further); ✓ · done: the optimizer has done it since',
      saving: 'what moving the splittable part into topic files would have saved of the recorded work',
      rules: 'the rules about commands or the environment the learning watches with a detector; ▲ those the sessions lately contradicted, which may be out of date (from 10 sessions on); from the last check',
      changed: 'edited, or new (+), since the knowledge base was recorded',
      pick: '● the value in use; ○ another: a press chooses it',
      check: 'checks the knowledge base and gives a verdict',
      quick: 'sizes, repeats, stale text, dead references',
      thorough: 'the same, and checks statements against the code',
      learn: 'keeps what this session taught, by the bar, with evidence',
      now: 'writes it, or lists it first, as the project’s mode says',
      propose: 'lists it first and writes nothing, whatever the mode; ► write approves it',
      init: 'sets up the frame: the core, its map, the policy, the learning rule; never overwrites',
      write: 'approves what was proposed: the files of ► Init, the list of ► propose, the optimizer’s plan or edits',
      runs: 'Claude Code runs a skill when it is idle; the row says so until its result shows',
      trouble: 'needs a look: a size limit passed, a new section at the core’s end, a verdict asking for work, a contradiction only you can decide, a compaction to learn from',
      guide: 'until the knowledge base is set up: the steps in order; Check and Learn open once Init has written the frame',
      cue: 'the next step; it pulses until you take it',
      optimize: 'splits the core where it pays, judged from this project’s own tasks, and each topic file over its size limit; or tidies what the check found; writes only after ► write, with a backup',
      plan: 'the core: estimates what a split saves against what the tasks read back, and splits only where that pays. A topic file over its size limit: its sections move word for word into new topic files beside it, each named in the core’s map, the heading left with a pointer at the old place; one that does not divide is kept whole. ► write approves it',
      tidy: 'proposes an edit for each finding of the last check, or keeps one as it is, saying why; ► write applies the edits you keep and records the kept findings, which the check then stops counting',
      full: 'rewords every line of every file with care: repeats, stale text, wrong references, wordy text; it splits nothing, adds no rule and removes no decision. Worth it only after a large rework (many documents merged, an old project’s first tidy, a big split): on a knowledge base kept up by hand it gains little (measured: 0.6% smaller, a few fixes). About $3–6 for 115 KB, more for a larger one; over 200 KB it stops with its estimate first. Read the numbered list before ► write: it rewrites text, and the contradictions are yours to decide',
      go: 'runs the full pass that stopped for its estimate',
      locked: 'not yet: it opens once Init has set up the frame',
      limits: 'the size limits of the core and of a topic file, this project’s own, in AI/README.md; − + change them',
      mode: 'writes on its own, or proposes first: the project’s own setting, in AI/README.md',
      way: 'script: Node counts, exact; model: no Node, more tokens; off: the last report only',
      auto: 'recounts at start, after edits and on its timer; reads only, no tokens',
      autoModel: 'starts ► quick by itself on new trouble, once a state; costs tokens',
      autoLearn: 'starts the learning by itself after a compaction, as ► now does; costs tokens',
      note: 'A run uses this session’s model and costs tokens; it never commits.',
    },
    options: {
      intro: 'Each row is one of the mod’s options: press its value to change it. It goes into Claude Code’s settings (/config), for every session, and the plugin reloads.',
      toggle: 'a switch: ● on, ○ off; a press flips it',
      number: 'a number: a step a press, held to its bounds',
      page: 'opens a page of its own',
      locked: 'a value with no button: a policy locks it',
      lang: 'the pane’s language; press to choose',
    },
    sounds: {
      intro: 'Each event has a sound of its own. They play only in an interactive session.',
      master: 'every sound at once',
      play: 'plays it now, whatever the switches say',
      event: 'this event’s own switch',
    },
    notices: {
      intro: 'Notifications go through Claude Code’s own channel; where this terminal has none, on Windows as a Windows notification.',
      master: 'every notification at once',
      test: 'sends a test now, whatever the switches say',
      last: 'under the title: what came of the last one',
      gap: 'one of a kind at most this often; the ones between are merged',
    },
  },
  messageLog: 'message sent',
  messageFailed: reason => `${NAME}: the message was not delivered: ${reason}`,
  messageLegend: 'message an agent; a finished one resumes',
  version: 'Version',
  said: text => `${NAME}: ${text}`,
  switchFailed: (command, value) => `${NAME}: /${command} ${value} did not run`,
  stoppedHint: `${NAME}: Claude was stopped (Esc). Send it any message, then try again.`,
  notApplied: (command, value) => `${NAME}: /${command} ${value} has not taken effect`,
  updated: version => `${NAME}: updated to ${version}; /reload-plugins or a restart loads it`,
  updateFailed: (version, command) => `${NAME}: could not update to ${version}; by hand: ${command}`,
  command: {
    description: `Show the ${NAME} pane; add "close" to hide it`,
    closed: `${NAME} closed.`,
    opened: `${NAME} opened.`,
    waits: reason => `${NAME} waits: ${reason}`,
    none: `${NAME}: no slash command could be registered; the pane still opens on start.`,
    failed: `${NAME}: the command failed; see claude --debug.`,
    drawFailed: `${NAME} could not draw this frame.`,
  },
}

const HU: Words = {
  lang: 'hu',
  units: { s: 'mp', m: 'p', h: 'ó', d: 'n', decimal: ',' },
  ago: d => `${d} ezelőtt`,
  in: d => `${d} múlva`,
  now: 'most',
  days: ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'],
  daysLong: ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'],
  date: (month, day) => `${['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'][month]} ${day}.`,
  lastTurn: 'előző kör',
  weather: { clear: 'Derült', cloudy: 'Felhős', showers: 'Záporok', storm: 'Vihar', compact: 'Tömörítés közel' },
  compact: {
    title: 'A beszélgetés tömörítése',
    now: 'tömörítés most',
    note: tokens => `egyszer végigolvassa a beszélgetést (~${tokens} token); egy összefoglaló marad, a részletek elvesznek`,
    row: 'Kontextus',
    about: 'tömöríti a beszélgetést: egy összefoglaló hívás',
    running: 'tömörít',
    failed: reason => `${NAME}: a /compact nem futott le: ${reason}`,
    worth: saving => `érdemes tömöríteni: ~${saving} megtakarítás kérésenként`,
    toast: (percent, saving) => `Kontextus ${percent}%: tömörítéssel most ~${saving} a megtakarítás kérésenként · ▾ a fejlécben`,
    settingsAbout: 'a beszélgetés kontextusa: tömörítsd most, vagy hagyd, hogy a panel szóljon, mikor éri meg',
    hint: 'jelzés',
    auto: 'automatika',
    floor: 'Padló',
    floorDue: 'a következő kérés méri',
    next: 'Következő',
    nextAt: tokens => `~${tokens} fölött`,
    nextOwn: 'a Claude Code sajátja, a határ közelében',
    nextCompact: 'a kör végén: tömörítés',
    nextHint: 'a kör végén: jelzés',
    nextReached: 'elérve',
    last: 'Utolsó tömörítés',
    none: 'még nem volt',
    profile: 'Beállítások',
    profileGlobal: 'Globális',
    profileLocal: 'Helyi munkamenet',
    localMark: 'helyi',
    threshold: 'Küszöb',
    thresholdAbout: 'a kontextus aránya, ahonnan megéri tömöríteni; 20–90%, vagy ki',
    autoOption: 'Automatika',
    autoAbout: 'a kör végén lefuttatja a /compact-ot a küszöbnél; egy összefoglaló hívásba kerül',
    toastOption: 'Buborék',
    toastAbout: 'buborék a küszöbnél, ciklusonként egyszer; automatikus tömörítéskor nincs',
    pageNote: 'A Claude Code maga is tömörít az ablak határa közelében és kb. egy óra szünet után. A tömörítés összefoglalót hagy, a részletek elvesznek.',
  },
  diet: {
    row: 'Tokendiéta',
    about: 'amit minden kérés visz, de a projekt sosem használ',
    unusedShort: tokens => `~${tokens} kérésenként fölösleges`,
    measuring: 'mérés',
    notMeasured: 'még nincs mérve',
    tools: 'Eszközök',
    unused: 'Itt nem használt',
    perRequest: tokens => `~${tokens} token kérésenként`,
    weekly: usd => `≥ ${usd} hetente · becslés`,
    groups: { builtin: 'Beépített eszközök', mcp: 'MCP-szerverek', instructions: 'MCP-utasítások', skill: 'Skillek', agent: 'Ügynöktípusok' },
    measureOnly: 'csak mérve',
    window: 'Mérve',
    sessions: (n, days) => `${n} munkamenet · ${days} nap`,
    tooFew: (n, min) => `még kevés munkamenet: ${n}, ${min} kell`,
    nothing: 'nincs fölösleg: minden betöltött eszköz futott itt',
    estimate: '~ egyes méretek becsültek',
    note: 'A projekt e gépen rögzített munkamenetein mérve; semmi nem hagyja el a gépet, és tokenbe sem kerül.',
    option: 'Tokendiéta',
    optionAbout: 'méri, mit visznek a kérések fölöslegesen; helyi naplókat olvas, tokent nem költ',
    loop: n => `ugyanaz a hiba ${n}×`,
    stuck: 'beragadtnak tűnik',
    legend: 'ugyanaz a hiba n-szer jött vissza',
    loopsOption: 'Hurokjel',
    loopsAbout: '↻ annál az ügynöknél, amely újra és újra ugyanabba a hibába fut; csak figyel',
    leaveOut: 'kihagy',
    leaveAll: 'mindet kihagy',
    keep: 'megtart',
    kept: 'megtartva',
    giveBack: 'visszaad',
    giveBackAll: 'mindet visszaad',
    leftOut: 'Kihagyva',
    nextSession: 'a következő munkamenettől vagy tömörítéstől: a mostani beszélgetés megtartja az eszközeit, így a cache-e megmarad',
    fresh: n => `${n} új`,
    toolsOption: 'Eszközök kihagyása',
    toolsAbout: 'javasolja a projektben sosem használt eszközöket és MCP-szervereket; csak gombnyomásra hagy ki',
  },
  session: 'munkamenet',
  allModels: 'összes',
  fiveHour: '5ó',
  sevenDay: '7n',
  resets: 'újraindul ',
  team: 'csapat',
  off: ' · ki',
  on: ' · be',
  calls: n => `${n} hívás`,
  callsBefore: n => `${n} hívás korábban`,
  noCallsYet: 'még nincs hívás',
  noCalls: 'nincs hívás',
  split: (main, agents) => ` · main ${main} · agentek ${agents}`,
  thisTurn: n => ` · e körben ${n}`,
  lastCall: '  utolsó: ',
  avg: 'átl. ',
  max: ' · max ',
  total: ' · össz. ',
  starting: ' · indul…',
  waiting: 'vár',
  refused: 'elutasította',
  interrupted: 'megszakítva',
  endedWithError: 'hibával leállt',
  failed: 'sikertelen',
  idle: '○ tétlen',
  tools: n => `${n} eszköz`,
  intro: 'Még nincs subagent.',
  more: n => `+ ${n} további`,
  finished: n => `+ ${n} befejezett`,
  show: 'f: mutat',
  keys: { finished: 'befejezett', log: 'napló', help: 'súgó', back: 'vissza', focusWide: 'ctrl+x ⇥ fókusz', focus: '⇥ fókusz', open: '↵ megnyit', options: 'beállítások' },
  legend: {
    title: 'Jelmagyarázat',
    running: 'fut',
    done: 'kész',
    failed: 'hiba',
    stopped: 'leállítva',
    starting: 'indul',
    waiting: 'vár',
    idle: 'tétlen',
    context: 'a kontextusablak telítettsége, időjárásként:',
    estimated: 'becslés, amíg az első válasz meg nem méri',
    delta: 'a kontextus nőtt vagy csökkent az előző körben',
    effort: 'low med high xhigh max; keskeny: lo md hi xh mx',
    cost: 'helyi becslés, nem a számla',
    advisor: ['advisor-hívás: szerveroldali eszköz; ◆2 egy', 'agentnél: kétszer kérdezte az advisort;', 'Claude dönti el, mikor hívja'],
    lang: 'a panel nyelve; megnyomva váltható',
    pickers: 'és ▾xhigh: a modell és az effort; megnyomva váltható',
    agents: 'az új subagentek ezt kapják; csak ebben a sessionben',
    workflow: 'egy workflow futása: alatta az agentjei; megnyomva mind látszik',
    commands: '/tree close bezárja a panelt; /tree újra megnyitja',
    keys: ['ctrl+x tab: a panel fókuszba kerül', '↑ ↓ mozgás · ↵ vagy kattintás: átirat', 'main sor: vissza a beszélgetéshez'],
  },
  glance: { running: n => `${n} fut`, waiting: n => `${n} vár`, done: n => `${n} kész`, failed: n => `${n} hibás` },
  log: {
    resumed: 'folytatva',
    started: 'elindult',
    spawned: model => `indult · ${model}`,
    found: model => `észlelve · ${model}`,
    calledBy: who => `hívta: ${who}`,
    context: p => `kontextus ${p}%`,
    compacted: 'kontextus tömörítve',
    compactedAuto: percent => `tömörítve (automatika · ${percent}%)`,
    waiting: 'vár',
    done: tools => `kész · ${tools} eszköz`,
    interrupted: 'megszakítva',
    refused: 'elutasította',
    error: 'hiba',
    stopped: 'leállítva',
    failed: 'sikertelen',
  },
  chooseLanguage: 'Válassz nyelvet',
  sessionModel: 'A session modellje',
  sessionEffort: 'A session effortja',
  savedAsDefault: 'az új sessionök alapja is lesz',
  defaultModel: 'Alapértelmezett',
  effortWord: 'effort',
  advisorTitle: 'Advisor',
  offLabel: 'Ki',
  auto: 'auto',
  agents: 'agentek',
  modelLabel: 'modell: ',
  effortLabel: 'effort: ',
  forced: '(env)',
  agentModelTitle: 'Új subagentek modellje',
  agentEffortTitle: 'Új subagentek effortja',
  agentModelNote: 'csak ebben a sessionben, Claude kérése helyett is',
  agentEffortNote: 'csak ebben a sessionben; a már dolgozók maradnak',
  runModelTitle: who => `${who} · modell`,
  runModelNote: 'következő kéréstől; kontextus új áron újraolvasva',
  messageTo: who => `Üzenet: ${who}`,
  messageHint: 'Írd be alább az üzenetet',
  messageLabel: 'üzenet',
  options: {
    title: 'Beállítások',
    note: 'A Claude Code beállításai közé kerül (/config), minden sessionre',
    language: 'Nyelv',
    labels: { openOnStart: 'Megnyitás induláskor', animate: 'Mozgás', columns: 'Szélesség', logRows: 'Naplósorok', limitWarnAt: 'Limit: sárga ettől', limitAlertAt: 'Limit: piros ettől', bandLine: 'Sor a prompt fölött', advisorSound: 'Advisor-hívás', autoUpdate: 'Automatikus frissítés', hud: 'Forge HUD', sound: 'Hang', soundSpawn: 'Új agent', soundDone: 'Agent kész', soundFailed: 'Agent hiba', soundWaiting: 'Agent vár', soundTurn: 'Kör vége', soundAlert: 'Vörös riasztás', soundCompact: 'Tömörítés', soundBoot: 'Indulás', notify: 'Értesítések', notifyWaiting: 'Agent vár', notifyFailed: 'Hiba', notifyRun: 'Workflow kész', notifyTurn: 'Kör vége', notifyAlert: 'Vörös riasztás', noticeGap: 'Szünet' },
    about: { openOnStart: 'interaktív session indulásakor megnyílik a panel', animate: 'a pörgő jel, a sávok fénye, a fa fénye', columns: 'a dokkolt panel szélessége, a következő megnyitástól', logRows: '0 elrejti a naplót', limitWarnAt: 'ettől a résztől sárga a limit sávja', limitAlertAt: 'ettől pedig piros', bandLine: 'amíg a panel zárva van', advisorSound: 'uplink-csippanás minden advisor-hívásnál', autoUpdate: 'naponta, a GitHubról; csak telepített példányon', hud: 'a sci-fi megjelenés; ki: a klasszikus', sound: 'a panel minden hangja; egyenként a hangok oldalán', soundSpawn: 'emelkedő hang, amikor egy subagent indul', soundDone: 'két emelkedő csengés, amikor egy végez', soundFailed: 'ereszkedő hangok, amikor egy hibával áll le', soundWaiting: 'szonárcsippanás, amikor egy téged vár', soundTurn: 'harangjáték, amikor a main válasza kész', soundAlert: 'sziréna 90% kontextusnál vagy piros limitnél', soundCompact: 'ereszkedő csengés a tömörítés küszöbénél, ciklusonként egyszer', soundBoot: 'a panel első megnyitásakor', notify: 'minden értesítés; egyenként az értesítések oldalán', notifyWaiting: 'ha egy agent rád vár', notifyFailed: 'ha egy agent vagy workflow-futás hibázik', notifyRun: 'ha egy workflow-futás jól végződik', notifyTurn: 'ha elkészült a main válasza', notifyAlert: '90% kontextusnál vagy piros limitnél', noticeGap: 'egy fajtából legfeljebb ilyen gyakran; a többi összevonva' },
  },
  sounds: { title: 'Hangok', open: 'Hangesemények', note: '► most lejátssza' },
  notices: { title: 'Értesítések', open: 'Értesítés-események', note: '► most küld egy próbát', test: 'próba', sent: channel => `${NAME}: próbaértesítés elküldve (${channel})`, lastSent: channel => `elküldve (${channel})`, viaWindows: 'Windows-értesítésként elküldve', notShown: 'nem jelent meg értesítés', noChannel: 'a Claude Code-nak nincs értesítési csatornája ebben a terminálban', offInClaude: 'az értesítések ki vannak kapcsolva a Claude Code-ban' },
  hud: { core: 'mag', limits: 'limitek', crew: 'legénység', nominal: 'rendben', caution: 'figyelem', critical: 'kritikus' },
  kb: {
    key: 'optimalizálás',
    optimize: { title: 'Optimalizálás', row: 'Tudásbázis', about: 'amit minden session betölt, kicsiben tartva', note: 'Az optimalizálás tokent spórol. Mind csak kérésre fut.' },
    title: 'Tudásbázis',
    loaded: 'Mindig betöltve',
    topics: 'Témafájlok',
    lastCheck: 'Utolsó felmérés',
    saving: 'megtakarítás',
    changed: 'Azóta változott',
    topicsIn: (n, folder) => `${n} itt: ${folder}/`,
    coreOver: kb => `a ${kb} KB-os méretkorlát fölött`,
    coreLimit: 'A mag méretkorlátja',
    topicLimit: 'Témafájl méretkorlátja',
    limitsAbout: 'a projekt méretkorlátjai, az AI/README.md-ben',
    limitsDefault: 'alapérték; az ► Init beírja a sort',
    topicsOver: (n, kb) => `${n} a ${kb} KB fölött`,
    appended: heading => `új szakasz a végén: ${heading}`,
    noCheck: 'még nincs',
    nothingChanged: 'semmi',
    nothingLoaded: 'Még semmi nem töltődik be minden sessionbe.',
    verdict: { leaveOver: 'hagyd így, a korlát fölött', leave: 'hagyd így', tidy: 'tegyél rendet', byHand: 'kézzel rendet tenni', split: 'bontsd szét', further: 'bontsd tovább', done: 'kész' },
    savingShare: (share, net) => `${share} a rögzített munkából, ${net}`,
    savingTokens: tokens => `${tokens} token kérésenként`,
    rules: 'szabályok',
    rulesWatched: n => `${n} figyelve`,
    rulesContradicted: n => `${n} ellentmondva`,
    decide: n => `${n} ellentmondás · a te döntésed`,
    decideLearning: 'a lenti Tanulás sor egy nyomással eldönti',
    check: 'Felmérés',
    quick: 'gyors',
    thorough: 'alapos',
    checkAbout: 'csak olvas: méret, ismétlés, elavulás; ítélet',
    learn: 'Tanulás',
    now: 'most',
    propose: 'javasol',
    learnAbout: 'AGENTS.md-be vagy AI/-ba ír; ► javasol előbb kérdez',
    init: 'Init',
    initAbout: 'javasol, a ► beír után ír; sosem ír felül',
    opt: {
      label: 'Optimalizálás',
      plan: 'terv',
      tidy: 'rendez',
      full: 'teljes',
      go: 'indul',
      about: 'bontja a korlát fölötti fájlokat, vagy rendez; ► beír',
      fullAbout: usd => `► teljes: csak átfogalmaz · ${usd} · ritkán éri meg`,
      afterCheck: 'felmérés után',
      planned: (from, to, gain) => `terv: bontsd · ${from} → ${to} · ${gain}`,
      keep: gain => `terv: hagyd így · ${gain}`,
      split: (from, to) => `bontva · ${from} → ${to}`,
      edits: n => `${n} javítás jóváhagyásra`,
      written: n => `${n} javítás beírva`,
      clean: 'nincs mit javítani',
      waits: (size, usd) => `a teljes átnézés vár · ${size} · ${usd}`,
      plannedTopics: (n, files) => `terv: ${n} témafájl bontása · ${files} új`,
      splitTopics: (n, files) => `${n} témafájl bontva · ${files} új`,
      keeps: n => `${n} marad így, jóváhagyásra`,
      recorded: n => `${n} marad így, rögzítve`,
      forYou: n => `nincs mit javítani · ${n} ellentmondás a tiéd`,
    },
    write: 'beír',
    queued: 'sorban',
    started: 'elindult',
    byItself: 'magától',
    last: 'utolsó:',
    entries: n => `${n} bejegyzés`,
    nothingKept: 'semmi nem maradt',
    compacted: 'a session tömörült: érdemes betakarítani a korábbit',
    complete: 'a keret teljes',
    missing: items => `hiányzik: ${items}`,
    missingItem: { limits: 'a méretkorlátok', core: 'AGENTS.md', import: 'az importja', map: 'a térkép', policy: 'a szabályzat', policyNamed: 'a szabályzat neve', learningRule: 'a tanulási szabály', unmapped: 'térképsorok', ignored: 'az AI/.kb/ kizárása' },
    noKb: 'még nincs tudásbázis',
    start: {
      title: 'Első lépések',
      startHere: 'itt kezdd',
      next: 'következő: egy első ítélet',
      afterInit: 'az Init után',
      whenProposed: 'ha Claude javasolt',
      initNew: 'Claude megnézi a projektet, a beszélgetésben feltesz néhány kérdést, aztán javasolja a fájlokat. Semmi nem íródik, amíg meg nem nyomod a ► beír gombot.',
      initFill: 'Claude néhány kérdés után a beszélgetésben pótolja, ami a keretből hiányzik; sosem ír felül. Semmi nem íródik, amíg meg nem nyomod a ► beír gombot.',
      working: 'Claude a beszélgetésben dolgozik rajta.',
      waiting: 'Claude a beszélgetésben vár rád: válaszolj a kérdéseire; ha javasolta a fájlokat, olvasd el őket, és nyomd meg a ► beír gombot.',
      notSetUp: 'nincs beállítva',
    },
    mode: 'Tanulás',
    writes: 'magától ír',
    proposes: 'előbb javasol',
    modeAbout: 'a projekt beállítása, az AI/README.md-ben',
    modeElsewhere: 'az AI/README.md-ben állítható',
    noPolicy: 'még nincs szabályzat: a ► Init létrehozza',
    noLearnRule: 'nincs tanulási szabály a magban: Claude csak kérésre tanul; a ► Init beteszi',
    labels: { kbCheck: 'Felmérés módja', kbAuto: 'Automatika', kbAutoMinutes: 'Időzítő', kbAutoModel: 'Magától felmér', kbAutoLearn: 'Magától tanul' },
    about: {
      kbAuto: 'induláskor és szerkesztés után újraszámol; ingyenes',
      kbAutoMinutes: 'pár percenként is, a máshol végzett módosításért',
      kbAutoModel: 'új bajnál magától indul a ► gyors; tokenbe kerül (~$0,2–0,6)',
      kbAutoLearn: 'tömörítés után magától tanul; tokenbe kerül',
    },
    ways: { script: 'szkript', model: 'modell', off: 'ki' },
    wayAbout: { script: 'a Node számol: pontos, kevesebb token', model: 'a modell számol: Node nélkül, több token, pontatlanabb', off: 'nincs élő szám: csak a legutóbbi jelentés' },
    note: ['A futás akkor indul, amikor a Claude tétlen, a session', 'modelljével, és tokenbe kerül. Sosem commitol.'],
  },
  pageHelp: {
    title: page => `Súgó · ${page}`,
    optimizeKey: 'az optimalizálások oldala: így kell kevesebb token',
    optimizeFlag: 'a t mellett: valamelyik lapját érdemes megnézni',
    paging: 'lapoz a panelnél magasabb súgóban vagy oldalon; a gombsor fölötti ▲ ▼ ugyanezt teszi',
    optimize: {
      intro: 'Módok, hogy kevesebb token fogyjon. Egy sor a saját oldalát nyitja.',
      row: 'amit a Claude Code minden sessionbe betölt, kicsiben tartva; a többi témafájlokban vár, amíg egy feladatnak kell',
      size: 'amit most minden session betölt',
      verdict: 'a legutóbbi felmérés ítélete; ▲, ha munkát kér: rendet tenni, szétbontani',
      when: 'mikor futott az a felmérés',
      over: kb => `a ${kb} KB-os méretkorlát fölött`,
      notSetUp: 'még nincs tudásbázis: a sor megnyitja az oldalát, ott kezdődik',
      compactSettings: 'a beszélgetés kontextusa: az oldala most tömöríti, és ott a küszöb, a jelzés és az automatikus tömörítés; ▲ a jelzéssel',
      diet: 'amit minden kérés visz, de a projekt sosem használ: nem használt eszközök, MCP-szerverek, skillek',
      note: 'Ami tokenbe kerül, magától nem fut, hacsak az oldala egy opciója nem kéri.',
    },
    compact: {
      intro: 'A kör végén, ha a kontextus elérte a küszöböt, a panel szól, hogy megéri tömöríteni, vagy automatikusan tömörít.',
      context: 'a kontextus most: az aránya és a tokenjei az ablakhoz képest; a sor megnyitja a tömörítés megerősítését (► tömörítés most); ▲ 75%-tól vagy a küszöbnél',
      worth: 'a kontextus elérte a küszöböt: egy tömörítés most ennyit spórol kérésenként',
      floor: 'amit egy kérés az utolsó tömörítés után vitt (eszközök, utasítások, az összefoglaló); egyik tömörítés sem megy ez alá',
      next: 'ahonnan a következő jelzés vagy tömörítés jöhet: a küszöb, de legalább 200k tokennel a padló fölött; 90% fölött a Claude Code maga tömörít; ha már ott van: a kör végén jelzés vagy tömörítés; elérve, ha a jelzés megvolt',
      last: 'mikor tömörült utoljára a beszélgetés, bárki indította',
      profile: 'melyik beállítás él itt: Globális, minden munkamenetben ugyanaz (ahogy a /config-ban), vagy Helyi munkamenet, csak ennek a sajátja, resume után is; egy munkamenet a Helyi munkamenettel indul, a kettő kezdetben egyforma, és azt viszi tovább, amivel indult: egy másik munkamenetben tett változtatás csak az új munkamenetekben jelenik meg',
      threshold: 'a − és a + 5-ösével lépked 20 és 90% között, aztán ki; alapból 50%',
      auto: 'be (alapból): a kör végén a panel lefuttatja a /compact-ot, ahogy a ► tömörítés most; ilyenkor nincs hang és buborék',
      sound: 'a jelzés hangja, ciklusonként egyszer; a hangok oldalán is, a Hang alatt',
      toast: 'a jelzés buboréka, ciklusonként egyszer',
      hint: 'a jelzés, kikapcsolt Automatikával: lüktet a fejléc ▾ jele, a Kontextus sor megmondja, mennyit spórol a tömörítés, egyszer hang és buborék; egy tömörítéssel véget ér; a küszöb „ki” állása kikapcsolja',
      waits: 'vár, amíg egy subagent vagy workflow-futás dolgozik, amíg tömörítés fut, és utána 10 percig',
      cost: 'egy tömörítés egy összefoglaló hívásba kerül (1M-s ablakon kb. $1), és részletek vesznek el: Claude újraolvashat fájlokat',
    },
    diet: {
      intro: 'Amit minden kérés visz, de a projekt munkamenetei sosem használtak: minden kérés fizet érte, a cache-ből.',
      unused: 'az egész, kérésenként tokenben; az alábbi csoportok összege',
      weekly: 'ennyibe kerül egy hét alatt a cache olvasási árán; alsó becslés, mert csak a fő beszélgetés számít',
      builtin: 'a Claude Code itt sosem hívott saját eszközei; egy halasztott csak a listasorába kerül',
      mcp: 'MCP-szerverek, amelyeknek egyik eszközét sem hívták itt: az eszközeik listasorai',
      instructions: 'ezeknek a szervereknek az utasításai, minden kéréssel; csak mérve',
      skill: 'itt sosem indított skillek: a soraik a skill-listában; csak mérve',
      agent: 'itt sosem indított ügynöktípusok: a leírásaik; csak mérve',
      item: 'egy eszköz vagy egy szerver, és a kérésenkénti tokenje',
      window: 'az interaktív munkamenetek, amelyekre épül, és hány napot fognak át',
      estimate: 'egy méret, amelyet a Claude Code nem tételez: a nevéből becsülve',
      option: 'kikapcsolva: semmit nem olvas és nem mér',
      loops: '↻n egy ügynöknél, a main-nél is, ha ugyanaz a hiba n-szer jött vissza az utolsó 40 hívásában; egy elutasítás, egy Esc vagy egy találat nélküli keresés nem hiba',
      leaveOut: 'kihagyja az eszközt, vagy az MCP-szerver minden eszközét, a projekt munkameneteiből; csak akkor javasolja, ha legalább 10 munkamenet 14 nap alatt sosem használta (a NotebookEdit-et ennek háromszorosa után); fájlt nem ír',
      leaveAll: 'egy csoport neve mellett: egyszerre kihagyja a csoport összes javaslatát',
      keep: 'megtartja, és többé nem javasolja; a ► kihagy gombja megmarad, ha meggondolnád magad',
      leftOut: 'amit a pane kihagy a projekt munkameneteiből, és mennyit spórol ez kérésenként; a következő munkamenettől vagy tömörítéstől, mert egy futó beszélgetés megtartja a meglévő eszközeit',
      giveBack: 'visszahozza, a következő munkamenettől vagy tömörítéstől; többé nem javasolja, de a ► kihagy gombja megmarad',
      giveBackAll: 'egyszerre visszahozza mindet, a következő munkamenettől vagy tömörítéstől; egyiket sem javasolja többé',
      fresh: 'még nem látott javaslatok: ▲ a sor mellett és a t mellett, amíg ezt a lapot meg nem nyitod',
      tools: 'kikapcsolva: semmit nem javasol és nem hagy ki; ami ki volt hagyva, a következő munkamenettől visszajön',
      note: 'Csak ezen a gépen olvas fájlokat, és modellt nem hív; eszközt csak akkor hagy ki, ha megnyomod a ► kihagy gombot.',
    },
    knowledge: {
      loaded: kb => `a CLAUDE.md és az @ importjai: minden session beolvassa; maradjon ${kb} KB alatt`,
      topics: kb => `csak a feladat kérésére olvasódnak be; egyenként ${kb} KB alatt`,
      lastCheck: 'a felmérés ítélete: hagyd így (a korlát fölött is), tegyél rendet (kézzel), bontsd szét (tovább); ✓ · kész: az optimalizálás azóta elvégezte',
      saving: 'mennyit spórolt volna a rögzített munkán, ha a szétbontható rész témafájlokba kerül',
      rules: 'a parancsokról vagy a környezetről szóló szabályok, amelyeket a tanulás detektorral figyel; ▲ amelyeknek a munkamenetek mostanában ellentmondtak, így elavultak lehetnek (10 munkamenettől); a legutóbbi felmérésből',
      changed: 'módosult vagy új (+), mióta a tudásbázist rögzítették',
      pick: '● a használt érték; ○ egy másik: egy nyomás azt választja',
      check: 'felméri a tudásbázist, és ítéletet mond',
      quick: 'méret, ismétlés, elavulás, halott hivatkozás',
      thorough: 'ugyanez, és állításokat is ellenőriz a kódon',
      learn: 'megtartja, amit a session tanított, a mérce szerint, bizonyítékkal',
      now: 'beírja, vagy előbb listát ad, ahogy a projekt módja szól',
      propose: 'előbb listát ad, és nem ír semmit, a módtól függetlenül; a ► beír hagyja jóvá',
      init: 'felállítja a keretet: a magot, a térképet, a szabályzatot, a tanulási szabályt; sosem ír felül',
      write: 'jóváhagyja, amit javasolt: a ► Init fájljait, a ► javasol listáját, az optimalizálás tervét vagy javításait',
      runs: 'a Claude Code tétlenkor futtatja a skillt; a sor az eredményig jelzi',
      trouble: 'érdemes megnézni: túllépett méretkorlát, új szakasz a mag végén, munkát kérő ítélet, csak általad eldönthető ellentmondás, tömörítés, amiből tanulni lehet',
      guide: 'amíg a tudásbázis nincs beállítva: a lépések sorrendben; a Felmérés és a Tanulás akkor nyílik, ha az Init megírta a keretet',
      cue: 'a következő lépés; lüktet, amíg meg nem teszed',
      optimize: 'felosztja a magot, ahol megéri (a projekt saját feladataiból becsülve), és minden témafájlt, amely a méretkorlátja fölött van; vagy rendbe teszi, amit a felmérés talált; csak a ► beír után ír, mentéssel',
      plan: 'a mag: megbecsüli, mennyit spórol a felosztás ahhoz képest, amit a feladatok visszaolvasnak, és csak ott bont, ahol megéri. A méretkorlátja fölötti témafájl: a szakaszai szó szerint új témafájlokba kerülnek mellé, mindegyiket a mag térképe nevezi meg, a régi helyen a címsor és egy mutató marad; ami nem osztható, egészben marad. A ► beír hagyja jóvá',
      tidy: 'a legutóbbi felmérés minden találatára javítást javasol, vagy indokkal meghagyja; a ► beír a megtartott javításokat írja be, a meghagyott találatokat pedig rögzíti, így a felmérés nem számolja őket tovább',
      full: 'minden fájl minden sorát gondosan átfogalmazza: ismétlés, elavult szöveg, rossz hivatkozás, bőbeszédű mondat; nem bont, új szabályt nem talál ki, döntést nem vesz ki. Csak nagy átalakítás után éri meg (sok dokumentum egybeolvasztása, egy régi projekt első rendrakása, egy nagy felosztás): egy rendszeresen karbantartott tudásbázison keveset hoz (mérve: 0,6%-kal kisebb, néhány javítás). Kb. $3–6 egy 115 KB-osnál, nagyobbnál több; 200 KB fölött előbb megáll a becsléssel. A ► beír előtt olvasd át a számozott listát: szöveget ír át, és az ellentmondásokról te döntesz',
      go: 'elindítja a teljes átnézést, amely a becslésénél megállt',
      locked: 'még nem: akkor nyílik, ha az Init beállította a keretet',
      limits: 'a mag és egy témafájl méretkorlátja, a projekt sajátja, az AI/README.md-ben; a − + módosítja',
      mode: 'magától ír, vagy előbb javasol: a projekt saját beállítása, az AI/README.md-ben',
      way: 'szkript: a Node számol, pontosan; modell: Node nélkül, több token; ki: csak a legutóbbi jelentés',
      auto: 'induláskor, szerkesztés után és az időzítőjére újraszámol; csak olvas, ingyenes',
      autoModel: 'új bajnál magától elindítja a ► gyors felmérést, állapotonként egyszer; tokenbe kerül',
      autoLearn: 'tömörítés után magától elindítja a tanulást, mint a ► most; tokenbe kerül',
      note: 'Egy futás a session modelljével megy, és tokenbe kerül; sosem commitol.',
    },
    options: {
      intro: 'Egy sor a mod egy beállítása: az értékére nyomva változik. A Claude Code beállításai közé kerül (/config), minden sessionre, és a plugin újratöltődik.',
      toggle: 'kapcsoló: ● be, ○ ki; egy nyomás átváltja',
      number: 'szám: egy nyomás egy lépés, a határain belül',
      page: 'saját oldalt nyit',
      locked: 'gomb nélküli érték: szabályzat zárja',
      lang: 'a panel nyelve; megnyomva választható',
    },
    sounds: {
      intro: 'Minden eseménynek saját hangja van. Csak interaktív sessionben szólnak.',
      master: 'minden hang egyszerre',
      play: 'most lejátssza, a kapcsolóktól függetlenül',
      event: 'az esemény saját kapcsolója',
    },
    notices: {
      intro: 'Az értesítések a Claude Code saját csatornáján mennek; ahol ennek a terminálnak nincs, Windowson Windows-értesítésként.',
      master: 'minden értesítés egyszerre',
      test: 'most küld egy próbát, a kapcsolóktól függetlenül',
      last: 'a cím alatt: mi lett a legutóbbival',
      gap: 'egy fajtából legfeljebb ilyen gyakran; a közben jöttek összevonva mennek',
    },
  },
  messageLog: 'üzenet elküldve',
  messageFailed: reason => `${NAME}: az üzenet nem érkezett meg: ${reason}`,
  messageLegend: 'üzenet egy agentnek; a befejezett újraindul',
  version: 'Verzió',
  said: text => `${NAME}: ${text}`,
  switchFailed: (command, value) => `${NAME}: a /${command} ${value} nem futott le`,
  stoppedHint: `${NAME}: Claude megállt (Esc). Írj neki bármit, aztán próbáld újra.`,
  notApplied: (command, value) => `${NAME}: a /${command} ${value} nem lépett életbe`,
  updated: version => `${NAME}: frissítve erre: ${version}; a /reload-plugins vagy egy újraindítás tölti be`,
  updateFailed: (version, command) => `${NAME}: nem sikerült frissíteni erre: ${version}; kézzel: ${command}`,
  command: {
    description: `Az ${NAME} panel megnyitása; a "close" bezárja`,
    closed: `${NAME} bezárva.`,
    opened: `${NAME} megnyitva.`,
    waits: reason => `${NAME} vár: ${reason}`,
    none: `${NAME}: nem sikerült perjeles parancsot regisztrálni; a panel induláskor így is megnyílik.`,
    failed: `${NAME}: a parancs nem sikerült; lásd claude --debug.`,
    drawFailed: `${NAME} nem tudta kirajzolni ezt a képkockát.`,
  },
}

const WORDS: Readonly<Record<Lang, Words>> = {
  en: EN,
  hu: HU,
  ...europeanWords(NAME),
  ...nordicWords(NAME),
  ...southernWords(NAME),
  ...slavicWords(NAME),
  ...asianWords(NAME),
}

export function wordsFor(lang: Lang | undefined): Words {
  return WORDS[lang ?? 'en'] ?? EN
}

/**
 * How a free text names each language: its code (`de`, `de-DE`,
 * `de_DE.UTF-8`, the three-letter ones too), or its name in English or in
 * itself (`German`, `Deutsch`).
 */
const NAMED: ReadonlyArray<readonly [Lang, RegExp]> = [
  ['hu', /^(hu|hun)([-_.\s]|$)|^(hungarian|magyar)/],
  ['en', /^(en|eng)([-_.\s]|$)|^(english|angol)/],
  ['cs', /^(cs|cz|ces|cze)([-_.\s]|$)|^(czech|čeština|cestina)/],
  ['de', /^(de|deu|ger)([-_.\s]|$)|^(german|deutsch)/],
  ['es', /^(es|spa)([-_.\s]|$)|^(spanish|español|espanol)/],
  ['fr', /^(fr|fra|fre)([-_.\s]|$)|^(french|français|francais)/],
  ['nl', /^(nl|nld|dut)([-_.\s]|$)|^(dutch|nederlands)/],
  ['pl', /^(pl|pol)([-_.\s]|$)|^(polish|polski)/],
  ['tr', /^(tr|tur)([-_.\s]|$)|^(turkish|türkçe|turkce)/],
  ['da', /^(da|dan)([-_.\s]|$)|^(danish|dansk)/],
  ['it', /^(it|ita)([-_.\s]|$)|^(italian|italiano)/],
  ['no', /^(no|nb|nn|nor|nob|nno)([-_.\s]|$)|^(norwegian|norsk|bokmål|bokmal|nynorsk)/],
  ['pt', /^(pt|por)([-_.\s]|$)|^(portuguese|português|portugues)/],
  ['ro', /^(ro|ron|rum)([-_.\s]|$)|^(romanian|română|romana)/],
  ['sk', /^(sk|slk|slo)([-_.\s]|$)|^(slovak|slovenčina|slovencina)/],
  ['sl', /^(sl|slv)([-_.\s]|$)|^(slovenian|slovene|slovenščina|slovenscina)/],
  ['sr', /^(sr|srp)([-_.\s]|$)|^(serbian|srpski|српски)/],
  ['hr', /^(hr|hrv)([-_.\s]|$)|^(croatian|hrvatski)/],
  ['fi', /^(fi|fin)([-_.\s]|$)|^(finnish|suomi)/],
  ['sv', /^(sv|swe)([-_.\s]|$)|^(swedish|svenska)/],
  ['el', /^(el|ell|gre)([-_.\s]|$)|^(greek|ελληνικά)/],
  ['ja', /^(ja|jpn)([-_.\s]|$)|^(japanese|日本語)/],
  ['ko', /^(ko|kor)([-_.\s]|$)|^(korean|한국어)/],
  ['zh', /^(zh|zho|chi)([-_.\s]|$)|^(chinese|中文|简体中文)/],
]

/** A language a free text names: `hu`, `hu-HU`, `hu_HU.UTF-8`, `Hungarian`, `magyar`, `Deutsch`, `日本語`; else none. */
export function langOf(text: unknown): Lang | undefined {
  if (typeof text !== 'string') return undefined
  const t = text.trim().toLowerCase()
  return NAMED.find(([, pattern]) => pattern.test(t))?.[0]
}

/**
 * The pane's language: the person's own choice, else what can be read off
 * Claude Code's `language` setting, the runtime's locale (the system's display
 * language) or `LANG`, else English. Only a choice is ever saved.
 */
export function chooseLang(hints: { saved?: unknown; setting?: unknown; locale?: unknown; env?: unknown }): Lang {
  if (isLang(hints.saved)) return hints.saved
  return langOf(hints.setting) ?? langOf(hints.locale) ?? langOf(hints.env) ?? 'en'
}
