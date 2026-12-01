// The knowledge-base check (plan 15 §16; plan 20): the machine part (M1–M4), what the model is asked (Q1–Q5, and Q6
// in the thorough mode), how its answer is checked, the verdict and the report. Pure: the caller hands in a snapshot
// and the time, and writes the report where it belongs (AI/.kb/). The verdict comes from the structure, never from the
// model's own judgment: the model labels and finds, with quotes; the code checks the quotes and counts.
import type { Block, Snapshot } from './files'
import { POLICY, blocks } from './files'
import type { Change, Size } from './measure'
import { BUDGET, change, oversized, size } from './measure'
import type { Limits } from './limits'
import { DEFAULT_LIMITS, proposedLimit } from './limits'
import type { TopicReads } from './reads'
import { readsSection } from './reads'
import { rulesSection, rulesSummary } from './detectors'
import type { RuleEvidence } from './detectors'
import type { DeadRef } from './refs'
import { deadRefs, sectionRefs } from './refs'
import type { Estimate, Workload } from './savings'
import { estimate, estimateRow, estimateSection, typical } from './savings'
import { firstLine, framing, jaccard, locateAll, norm, prose, shingles, words } from './text'
import type { Kept } from './kept'
import { learningSide } from './learn'
import { keptKey, partKept } from './kept'
import type { MovedRef } from './stubs'
import { movedRefs, stubsOf } from './stubs'

export type Place = { file: string; line: number; quote: string }
export type Repeat = { a: Place; b: Place; similarity: number; note?: string }

/** Findings that still mean "leave it". */
export const FEW = 5
/** From this share of always-loaded bytes that belong to one topic only, a split pays. */
export const SPLITTABLE = 0.5
// This many findings (repeats, stale text, dead references, contradictions, code drift) are fixed by hand from the
// report's list: the paid tidying phase is not worth it (the user's decision of 2026-11-24, plan 15 §16.12); over the
// size limit too where a split would gain little (plan 28).
export const BY_HAND = 10
/** The thorough mode checks at most this many statements against the code (plan 15 §16.11/4). */
export const MAX_DRIFT = 10

// ---- M3 word for word ----

/**
 * Near-identical blocks (word 3-grams, Jaccard ≥ 0.8), then identical lines outside those pairs. What a file's frame
 * repeats by design is no finding (`framing`: headings, a topic file's header note, a moved section's pointer; plan 36
 * §4.1): after a split those kept the verdict at "tidy it" for ever, and no tidy removes them.
 */
export function verbatim(texts: Map<string, string>, all: Block[], threshold = 0.8): Repeat[] {
  const out: Repeat[] = []
  const covered = new Set<string>()
  const frames = new Map([...texts].map(([f, t]) => [f, framing(t)]))
  const framed = (file: string, n: number) => frames.get(file)?.has(n) ?? false
  const long = all.filter(b => b.kind !== 'heading' && b.kind !== 'code' && !framed(b.file, b.from)).map(b => ({ b, ws: words(b.text) })).filter(x => x.ws.length >= 12)
  const sets = long.map(x => shingles(x.ws))
  for (let i = 0; i < long.length; i++) {
    for (let j = i + 1; j < long.length; j++) {
      const s = jaccard(sets[i]!, sets[j]!)
      if (s < threshold) continue
      const a = long[i]!.b
      const b = long[j]!.b
      out.push({ a: { file: a.file, line: a.from, quote: firstLine(a.text) }, b: { file: b.file, line: b.from, quote: firstLine(b.text) }, similarity: s })
      for (const blk of [a, b]) for (let n = blk.from; n <= blk.to; n++) covered.add(`${blk.file}:${n}`)
    }
  }
  const seen = new Map<string, Place>()
  for (const [file, text] of texts) {
    const lines = text.split('\n')
    // A table's header row repeats by design: two tables with the same columns.
    const header = (n: number) => /^\s*\|[\s|:-]+\|\s*$/.test(lines[n] ?? '')
    for (const [n, raw] of prose(text)) {
      const key = raw.trim().replace(/\s+/g, ' ')
      if (key.length < 30 || /^[|\s:-]+$/.test(key) || header(n) || covered.has(`${file}:${n}`) || framed(file, n)) continue
      const first = seen.get(key)
      if (!first) seen.set(key, { file, line: n, quote: key.slice(0, 160) })
      else if (first.file !== file || first.line !== n) out.push({ a: first, b: { file, line: n, quote: key.slice(0, 160) }, similarity: 1 })
    }
  }
  return out
}

// ---- the machine part ----

export type Machine = {
  loaded: string[]
  topics: string[]
  topicBytes: number
  size: Size
  change: Change
  oversized: Array<{ path: string; bytes: number }>
  /** The always-loaded text in blocks, numbered from 1: what the model labels. */
  blocks: Block[]
  verbatim: Repeat[]
  dead: DeadRef[]
  /** The knowledge base's texts: the loaded files and the topic files. */
  texts: Map<string, string>
  files: string[]
  /** The project's size limits (plan 28): its policy's line, else the defaults. */
  limits: Limits
}

// The topic files' blocks are numbered apart, so that the always-loaded ones keep the numbers the model labels.
const TOPIC_IDS = 100000

export function machine(s: Snapshot, limits: Limits = DEFAULT_LIMITS): Machine {
  const texts = new Map<string, string>()
  for (const f of [...s.loaded, ...s.topics]) texts.set(f, s.texts.get(f) ?? '')
  const core: Block[] = []
  for (const f of s.loaded) core.push(...blocks(f, texts.get(f) ?? '', core.length + 1))
  const rest: Block[] = []
  for (const f of s.topics) rest.push(...blocks(f, texts.get(f) ?? '', TOPIC_IDS + rest.length))
  return {
    loaded: s.loaded,
    topics: s.topics,
    topicBytes: size(s, s.topics).bytes,
    size: size(s, s.loaded, limits.core),
    change: change(s),
    oversized: oversized(s, limits.topic),
    blocks: core,
    verbatim: verbatim(texts, [...core, ...rest]),
    dead: [...deadRefs(s, [...s.loaded, ...s.topics]), ...sectionRefs(s, [...s.loaded, ...s.topics])],
    texts,
    files: s.files,
    limits,
  }
}

// ---- what the model is asked ----

function head(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, 90)
}

const FORM = [
  '{',
  '  "topics": [{ "name": "testing", "about": "how the tests are written and run" }],',
  '  "labels": [{ "from": 1, "to": 3, "topic": "core" }, { "from": 4, "to": 9, "topic": "testing" }],',
  '  "repeats": [{ "a": { "file": "AGENTS.md", "quote": "…" }, "b": { "file": "AI/testing.md", "quote": "…" }, "note": "…" }],',
  '  "stale": [{ "file": "AGENTS.md", "quote": "…", "note": "…" }],',
  '  "contradictions": [{ "a": { "file": "…", "quote": "…" }, "b": { "file": "…", "quote": "…" }, "note": "…" }]',
]

/** The model's task over the blocks of the always-loaded text; the thorough one adds the code drift (Q6). */
export function prompt(loaded: string[], all: Block[], thorough = false): string {
  const index = all.map(b => `[${b.id}] ${b.file}:${b.from}${b.to > b.from ? '-' + b.to : ''} ${b.kind} | ${head(b.text)}`).join('\n')
  const form = thorough
    ? [...FORM.slice(0, -1), FORM[FORM.length - 1] + ',', '  "checked": 10,', '  "drift": [{ "file": "AGENTS.md", "quote": "…", "code": "src/app.ts:42", "note": "…" }]', '}']
    : [...FORM, '}']
  return [
    `Check this project's knowledge base: the instruction files Claude Code loads into every session here (${loaded.join(', ')}). Their text is already in your context. Change nothing, and use a tool only if a block's text is missing from your context${thorough ? ', and for step 5' : ''}.`,
    '',
    '1. **Labels.** Give every block listed below exactly one label:',
    '   - `core` if a typical task in this project needs it, whatever the task is;',
    '   - otherwise the one topic it belongs to, as a short lowercase hyphenated name (for example `testing`, `release`), so that it could move to a file read only for tasks of that topic.',
    '   Use few topics (about 5 to 15), each with a one-line description. Give consecutive blocks with the same label as one range (from, to). Cover every block id once.',
    '2. **Repeats:** the same rule or fact stated in two places in different words. A one-line summary that the text itself presents as a summary of a rule kept in full elsewhere is not a repeat.',
    '3. **Stale text:** a decision that a later one in these files overrides, a description of an old version, or a feature described as present that the files elsewhere say is gone.',
    '4. **Contradictions:** two rules that cannot both be followed.',
    ...(thorough
      ? [`5. **Code drift:** choose up to ${MAX_DRIFT} statements in these files that the project's code can confirm or refute (a path, a name, a number, a default, a behavior), check each one with Read, Grep or Glob, and report each one the code plainly contradicts: the quote, where the code shows it (\`path:line\`), and what the code does instead. A statement you could not check is not a finding. Give in \`checked\` how many statements you checked.`]
      : []),
    '',
    `For 2 to ${thorough ? 5 : 4}, give each place as its file and an exact quote: a short span copied character for character from the file (no line numbers, no ellipsis). A quote that is not found word for word in the file is discarded. Report only what you are sure of; an empty list is a fine answer.`,
    '',
    'Answer with one JSON object of this form (the values are examples), and nothing else:',
    '```json',
    ...form,
    '```',
    '',
    'Blocks (id, file:lines, kind | first words):',
    index,
  ].join('\n')
}

// ---- the model's answer: its form ----

type Quote = { file: string; quote: string }

export type Answer = {
  topics: Array<{ name: string; about: string }>
  labels: Array<{ from: number; to: number; topic: string }>
  repeats: Array<{ a: Quote; b: Quote; note: string }>
  stale: Array<Quote & { note: string }>
  contradictions: Array<{ a: Quote; b: Quote; note: string }>
  /** The thorough mode only: statements the code contradicts, and how many were checked. */
  drift?: Array<Quote & { code: string; note: string }>
  checked?: number
}

type Rule = 'string' | 'integer' | { [field: string]: Rule } | [Rule]

const QUOTE: Rule = { file: 'string', quote: 'string' }
const PAIR: Rule = { a: QUOTE, b: QUOTE, note: 'string' }
const RULES: Record<string, Rule> = {
  topics: [{ name: 'string', about: 'string' }],
  labels: [{ from: 'integer', to: 'integer', topic: 'string' }],
  repeats: [PAIR],
  stale: [{ file: 'string', quote: 'string', note: 'string' }],
  contradictions: [PAIR],
}
const THOROUGH: Record<string, Rule> = { checked: 'integer', drift: [{ file: 'string', quote: 'string', code: 'string', note: 'string' }] }

function errorsOf(value: unknown, rule: Rule, at: string, out: string[]) {
  if (out.length >= 20) return
  if (rule === 'string') {
    if (typeof value !== 'string') out.push(`${at}: a string is expected`)
  } else if (rule === 'integer') {
    if (typeof value !== 'number' || !Number.isInteger(value)) out.push(`${at}: an integer is expected`)
  } else if (Array.isArray(rule)) {
    if (!Array.isArray(value)) out.push(`${at}: an array is expected`)
    else value.forEach((x, i) => errorsOf(x, rule[0], `${at}[${i}]`, out))
  } else if (typeof value !== 'object' || value === null || Array.isArray(value)) out.push(`${at}: an object is expected`)
  else for (const [field, r] of Object.entries(rule)) errorsOf((value as Record<string, unknown>)[field], r, at ? `${at}.${field}` : field, out)
}

/** The model's answer from its text (a fenced block is fine), or what is wrong with its form, each with its place. */
export function parseAnswer(raw: string, thorough = false): { answer?: Answer; errors: string[] } {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(raw)
  const body = (fenced ? fenced[1] ?? '' : raw).trim()
  let value: unknown
  try {
    value = JSON.parse(body.slice(Math.max(0, body.indexOf('{')), body.lastIndexOf('}') + 1))
  } catch (e) {
    return { errors: [`the answer is not JSON: ${e instanceof Error ? e.message : String(e)}`] }
  }
  const errors: string[] = []
  errorsOf(value, { ...RULES, ...(thorough ? THOROUGH : {}) }, '', errors)
  const drift = (value as { drift?: unknown[] } | null)?.drift
  if (thorough && Array.isArray(drift) && drift.length > MAX_DRIFT) errors.push(`drift: at most ${MAX_DRIFT} statements are checked, ${drift.length} were given`)
  const checked = (value as { checked?: unknown } | null)?.checked
  if (thorough && typeof checked === 'number' && checked > MAX_DRIFT) errors.push(`checked: at most ${MAX_DRIFT}, not ${checked}`)
  if (errors.length) return { errors }
  const answer = value as Answer
  if (!thorough) {
    delete answer.drift
    delete answer.checked
  }
  return { answer, errors }
}

/** What the labels leave out or say twice, named by block id; the report is still made (the first label wins). */
export function labelWarnings(all: Block[], answer: Answer): string[] {
  const ids = new Set(all.map(b => b.id))
  const seen = new Map<number, number>()
  const unknown: number[] = []
  const twice: number[] = []
  answer.labels.forEach((r, i) => {
    if (r.to < r.from) unknown.push(r.from)
    for (let id = r.from; id <= r.to; id++) {
      if (!ids.has(id)) unknown.push(id)
      else if (seen.has(id)) twice.push(id)
      else seen.set(id, i)
    }
  })
  const missing = all.map(b => b.id).filter(id => !seen.has(id))
  const out: string[] = []
  if (unknown.length) out.push(`labels name block ids that are not listed: ${ranges(unknown)}`)
  if (twice.length) out.push(`blocks labelled twice (the first label counts): ${ranges(twice)}`)
  if (missing.length) out.push(`blocks without a label (counted as core): ${ranges(missing)}`)
  return out
}

function ranges(ids: number[]): string {
  const xs = [...new Set(ids)].sort((a, b) => a - b)
  const out: string[] = []
  for (let i = 0; i < xs.length; i++) {
    let j = i
    while (j + 1 < xs.length && xs[j + 1] === xs[j]! + 1) j++
    out.push(i === j ? String(xs[i]) : `${xs[i]}-${xs[j]}`)
    i = j
  }
  return out.join(', ')
}

// ---- the model's answer: its quotes ----

export type Checked = {
  labels: Map<number, string>
  missing: number[]
  topics: Array<{ name: string; about: string }>
  repeats: Repeat[]
  stale: Array<Place & { note: string }>
  contradictions: Array<{ a: Place; b: Place; note: string }>
  drift: Array<Place & { code: string; note: string }>
  /** How many statements the thorough mode checked; null in the quick mode. */
  checked: number | null
  /** Findings left out: a quote not found word for word, or a drift's code place that is not in the project. */
  discarded: number
}

const LINE_AT = /:\d+(-\d+)?$/

export function check(m: Machine, answer: Answer): Checked {
  const labels = new Map<number, string>()
  const ids = new Set(m.blocks.map(b => b.id))
  for (const r of answer.labels) for (let id = r.from; id <= r.to; id++) if (ids.has(id) && !labels.has(id)) labels.set(id, r.topic.trim().toLowerCase())
  const missing = m.blocks.map(b => b.id).filter(id => !labels.has(id))
  let discarded = 0
  const places = (p: Quote): Place[] => {
    const file = norm(p.file)
    const text = m.texts.get(file)
    return (text === undefined ? [] : locateAll(text, p.quote)).map(line => ({ file, line, quote: p.quote }))
  }
  const place = (p: Quote): Place | null => places(p)[0] ?? null
  // The two sides of a pair have to be two places: the same sentence found twice is still two.
  const pairs = (xs: Answer['repeats']) => xs.flatMap(x => {
    const bs = places(x.b)
    for (const pa of places(x.a)) {
      const pb = bs.find(b => b.file !== pa.file || b.line !== pa.line)
      if (pb) return [{ a: pa, b: pb, note: x.note }]
    }
    discarded++
    return []
  })
  const one = <T extends Quote>(xs: T[], ok: (x: T) => boolean = () => true) => xs.flatMap(x => {
    const p = place(x)
    if (!p || !ok(x)) {
      discarded++
      return []
    }
    return [{ ...x, ...p }]
  })
  const files = new Set(m.files)
  const inProject = (code: string) => files.has(norm(code.replace(LINE_AT, '')))
  return {
    labels,
    missing,
    topics: answer.topics,
    repeats: pairs(answer.repeats).map(x => ({ a: x.a, b: x.b, similarity: 0, note: x.note })),
    stale: one(answer.stale).map(x => ({ file: x.file, line: x.line, quote: x.quote, note: x.note })),
    contradictions: pairs(answer.contradictions),
    drift: one(answer.drift ?? [], x => inProject(x.code)).map(x => ({ file: x.file, line: x.line, quote: x.quote, code: x.code, note: x.note })),
    checked: answer.checked ?? null,
    discarded,
  }
}

// ---- Q1, Q2 and the verdict ----

export type Shape = { splittable: number; fragmented: Array<{ topic: string; pieces: number }>; meanPieces: number }

export function shape(all: Block[], labels: Map<number, string>): Shape {
  const total = all.reduce((s, b) => s + b.bytes, 0) || 1
  const off = all.filter(b => (labels.get(b.id) ?? 'core') !== 'core').reduce((s, b) => s + b.bytes, 0)
  const pieces = new Map<string, number>()
  let prev = ''
  for (const b of all) {
    const t = labels.get(b.id) ?? 'core'
    if (t !== 'core' && t !== prev) pieces.set(t, (pieces.get(t) ?? 0) + 1)
    prev = t
  }
  const counts = [...pieces.entries()].map(([topic, n]) => ({ topic, pieces: n })).sort((a, b) => b.pieces - a.pieces)
  return {
    splittable: off / total,
    fragmented: counts.filter(c => c.pieces >= 3),
    meanPieces: counts.length ? counts.reduce((s, c) => s + c.pieces, 0) / counts.length : 0,
  }
}

/**
 * The verdict. `over`: "leave it" though the core is over its size limit, where a split would gain little and there is
 * little to fix (plan 28); `raiseTo` the core's size limit it proposes then, in KB.
 */
export type Verdict = { verdict: 'leave' | 'tidy' | 'split'; byHand: boolean; further: boolean; over?: true; raiseTo?: number; why: string[] }

/** `limit`: the core's size limit in bytes, the project's own (plan 28); the default where it is left out. */
export type VerdictInput = {
  size: Size
  split: boolean
  findings: number
  dead: number
  contradictions: number
  drift: number
  splittable: number
  limit?: number
  /** Repeats and stale text the tidy kept on purpose (plan 36 §4.2): named in the why, never counted. */
  kept?: number
}

export function verdict(o: VerdictInput): Verdict {
  const limit = o.limit ?? BUDGET
  const within = o.size.bytes <= limit
  // A fault whatever the size: a dead reference, a contradiction, a statement the code contradicts (plan 20 §10/7).
  const bad = o.dead > 0 || o.contradictions > 0 || o.drift > 0
  const why: string[] = []
  why.push(within ? `the always-loaded part is within the ${limit / 1024} KB size limit` : `the always-loaded part is ${o.size.times.toFixed(1)}× the ${limit / 1024} KB size limit`)
  if (o.split) why.push('it is already split into topic files')
  if (o.contradictions) why.push(`${o.contradictions} contradiction(s)`)
  if (o.dead) why.push(`${o.dead} dead reference(s)`)
  if (o.drift) why.push(`${o.drift} statement(s) the code contradicts`)
  why.push(`${o.findings} repeat or stale finding(s) (${FEW} or fewer is fine${o.kept ? `; ${o.kept} more kept on purpose, not counted` : ''})`)
  if (!within) why.push(`${Math.round(o.splittable * 100)}% splittable (from ${Math.round(SPLITTABLE * 100)}% a split pays)`)
  // Over the size limit and mostly splittable: split, and split further when topic files exist already (plan 15 §16.12).
  if (!within && o.splittable >= SPLITTABLE) return { verdict: 'split', byHand: false, further: o.split, why }
  const clean = o.findings <= FEW && !bad
  if (within && clean) return { verdict: 'leave', byHand: false, further: false, why }
  // Over it, but a split would gain little and there is little to fix (plan 28): leave it, and raise the limit.
  if (clean) return { verdict: 'leave', byHand: false, further: false, over: true, raiseTo: proposedLimit(o.size.bytes), why }
  // Within it, or over it with a split not worth it: a few findings are fixed by hand (plan 28 question 6).
  const byHand = o.findings + o.dead + o.contradictions + o.drift <= BY_HAND
  return { verdict: 'tidy', byHand, further: false, why }
}

/** The verdict as one key: leave, tidy, tidy-by-hand, split, split-further. */
export function verdictKey(v: Pick<Verdict, 'verdict' | 'byHand' | 'further' | 'over'>): string {
  return v.verdict + (v.over ? '-over' : '') + (v.byHand ? '-by-hand' : '') + (v.further ? '-further' : '')
}

/** The verdict in words, with a sign of its own, so that it never rests on a color. */
export function verdictText(v: Verdict): { sign: string; title: string; text: string; next: string } {
  if (v.verdict === 'leave' && v.over) {
    return {
      sign: '✓',
      title: 'LEAVE IT, OVER THE SIZE LIMIT',
      text: 'the always-loaded part is over its size limit, but a split would gain little and there is little to fix',
      next: `raise the core's size limit to ${v.raiseTo ?? '?'} KB: the knowledge base page's Core size limit row, or the line in AI/README.md`,
    }
  }
  if (v.verdict === 'leave') {
    return { sign: '✓', title: 'LEAVE IT', text: 'a few superfluous lines at most', next: 'nothing is needed; the findings below, if any, can be fixed by hand' }
  }
  if (v.verdict === 'split') {
    return {
      sign: '▲',
      title: v.further ? 'SPLIT IT FURTHER' : 'SPLIT IT',
      text: v.further ? 'split it further, then tidy it' : 'split it, then tidy it',
      next: 'run the forge-kb-optimize skill: it estimates first what a split saves against what the tasks read back, and moves the text word for word only where that pays',
    }
  }
  return v.byHand
    ? { sign: '▲', title: 'TIDY IT BY HAND', text: 'the few findings below are quicker to fix by hand; the tidying phase is not needed', next: 'fix the findings below by hand, or ask Claude to fix them' }
    : { sign: '▲', title: 'TIDY IT', text: 'remove repeats, stale text and errors; splitting would gain little', next: 'run the forge-kb-optimize skill with `tidy`: it proposes an edit for each finding below, and applies them once you approve' }
}

// ---- the report ----

export type Mode = 'quick' | 'thorough'

/** What the pane reads (AI/.kb/check-latest.json), and the head of each dated report's JSON. */
export type Summary = {
  kind: 'forge-kb-check'
  version: 1
  /** When the check ran, ISO 8601. */
  at: string
  mode: Mode
  /** Who counted the machine part: the script, or the model when there was no Node (plan 20 §3.2). */
  counted: 'script' | 'model'
  verdict: Verdict['verdict']
  byHand: boolean
  further: boolean
  /** "Leave it" over the size limit, and the core's size limit it proposes, in KB (plan 28). */
  over?: true
  raiseTo?: number
  bytes: number
  tokens: number
  times: number
  topicFiles: number
  topicBytes: number
  oversized: number
  splittable: number
  fragmented: number
  meanPieces: number
  verbatim: number
  repeats: number
  stale: number
  contradictions: number
  dead: number
  drift: number
  /** Statements checked against the code; null in the quick mode. */
  checked: number | null
  bareMissing: number
  discarded: number
  unlabeled: number
  blocks: number
  topics: number
  /**
   * M5, the estimated saving (plan 15 §15): the splittable part's tokens; for a replay of the recorded work, the typical
   * case's net in dollars, its share of the work's cost, and the work's first and last day. Null where not estimated.
   */
  saving: { kind: Estimate['kind']; delta: number; net: number | null; share: number | null; from: string | null; to: string | null } | null
  /** The rule evidence (plan 33 §7): how many rules have a detector, and how many the sessions lately contradicted; absent without detectors. */
  rules?: { watched: number; contradicted: number }
  /** Repeats and stale text the tidy kept on purpose (plan 36 §4.2), not in `verbatim`, `repeats` or `stale`; absent with none. */
  kept?: number
  /** A contradiction has the policy's learning line on one side, which the page's Learning row settles (plan 36 §4.3). */
  learning?: true
  /** The dated report this summary heads, relative to the project's root. */
  report: string
}

/** Where a check's report goes, relative to the project's root (plan 15 §16.11/3; plan 20 §4). */
export function reportPaths(at: Date): { md: string; json: string; latest: string } {
  const base = `AI/.kb/check-${stamp(at)}`
  return { md: base + '.md', json: base + '.json', latest: 'AI/.kb/check-latest.json' }
}

export type Findings = {
  contradictions: Checked['contradictions']
  repeats: Repeat[]
  stale: Checked['stale']
  dead: DeadRef[]
  notCounted: DeadRef[]
  drift: Checked['drift']
  oversized: Machine['oversized']
  /** References through a moved section's old place (plan 36 §12/12): for the tidy, never in the verdict; absent before plan 36. */
  moved?: MovedRef[]
}

export type Report = { md: string; summary: Summary; findings: Findings; verdict: Verdict }

function kb(n: number): string {
  return (n / 1024).toFixed(1) + ' KB'
}

function q(s: string): string {
  return '`' + s.replace(/`/g, "'").slice(0, 140) + '`'
}

function two(n: number): string {
  return String(n).padStart(2, '0')
}

/** A local date and time, 2026-11-24 13:05. */
export function when(at: Date): string {
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ${two(at.getHours())}:${two(at.getMinutes())}`
}

/** A file name's time stamp, 20261124-130512 (local time). */
export function stamp(at: Date): string {
  return `${at.getFullYear()}${two(at.getMonth() + 1)}${two(at.getDate())}-${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`
}

/**
 * The report. `work` is the project's recorded work for the estimated saving (M5): null where none is recorded, left
 * out where the transcripts were not read. `reads`: the topic files' reads in the recorded sessions (plan 32 §5).
 * `kept`: the findings the tidy kept on purpose (AI/.kb/kept.json, plan 36 §4.2), listed apart and never counted.
 */
export function report(m: Machine, c: Checked, o: { title: string; at: Date; mode: Mode; work?: Workload | null; reads?: TopicReads; rules?: RuleEvidence; kept?: Kept[] }): Report {
  const sh = shape(m.blocks, c.labels)
  // M5: the splittable part moved out, over the topics the model named for it.
  const est = o.work === undefined ? undefined : estimate(Math.round(sh.splittable * m.size.tokens), new Set([...c.labels.values()].filter(t => t !== 'core')).size, o.work)
  const repeatKey = (r: Repeat) => keptKey({ kind: 'repeat', a: r.a, b: r.b })
  const vb = partKept(m.verbatim, repeatKey, o.kept ?? [])
  const rp = partKept(c.repeats, repeatKey, o.kept ?? [])
  const st = partKept(c.stale, s => keptKey({ kind: 'stale', a: s }), o.kept ?? [])
  const keptRepeats = vb.kept.length + rp.kept.length
  const kept = keptRepeats + st.kept.length
  // A topic file a plan kept whole is no trouble until it grows by a tenth (plan 36 §3.5).
  const whole = (f: { path: string; bytes: number }) => (o.kept ?? []).find(k => k.kind === 'whole' && k.a.file === f.path && f.bytes <= (k.bytes ?? 0) * 1.1)
  const over = m.oversized.filter(f => !whole(f))
  const keptWhole = m.oversized.flatMap(f => (whole(f) ? [{ f, k: whole(f)! }] : []))
  // References through a moved section's old place (plan 36 §12/12): listed, for the tidy, never in the verdict.
  const mv = partKept(movedRefs(m.texts, [...m.texts].flatMap(([f, t]) => stubsOf(f, t))), r => keptKey({ kind: 'moved', a: r }), o.kept ?? [])
  const findings = vb.counted.length + rp.counted.length + st.counted.length
  // A path named in several places is one finding; a section named by its title, one in each place (each needs its file).
  const dead = [...new Map(m.dead.filter(d => d.kind === 'dead' || d.kind === 'section').map(d => [d.kind === 'section' ? `${d.file}:${d.line}:${d.ref}` : d.ref.replace(/\/$/, ''), d])).values()]
  const notCounted = m.dead.filter(d => d.kind !== 'dead' && d.kind !== 'section')
  const sections = dead.filter(d => d.kind === 'section').length
  const v = verdict({ size: m.size, split: m.topics.length >= 3, findings, dead: dead.length, contradictions: c.contradictions.length, drift: c.drift.length, splittable: sh.splittable, limit: m.limits.core, kept })
  const t = verdictText(v)
  const at = (p: { file: string; line: number }) => `${p.file}:${p.line}`
  const L: string[] = []
  L.push(`# Knowledge base check: ${o.title}`, '')
  L.push(`Checked on ${when(o.at)}, ${o.mode} mode.`, '')
  L.push(`**${t.sign} ${t.title}:** ${t.text}.`, '')
  L.push('Why: ' + v.why.join('; ') + '.', '')
  L.push(`Next: ${t.next}${over.length && v.verdict === 'leave' ? `; then the ${over.length} topic file(s) over their size limit: run the forge-kb-optimize skill to split them` : ''}.`, '')
  if (c.contradictions.length) L.push(`**▲ ${c.contradictions.length} contradiction(s): a fault whatever the verdict.**`, '')
  L.push('| Measure | Value |', '|---|---|')
  L.push(`| Always loaded | ${kb(m.size.bytes)}, ~${(m.size.tokens / 1000).toFixed(1)}k tokens, ${m.size.times.toFixed(1)}× the ${m.limits.core / 1024} KB size limit${m.limits.set ? ', this project\'s own' : ''} (${m.size.files.map(f => `${f.path} ${kb(f.bytes)}`).join(', ')}) |`)
  L.push(`| Topic files | ${m.topics.length}${m.topics.length ? `, ${kb(m.topicBytes)}, read only for their topics` : ''} |`)
  const keptWholeText = keptWhole.length ? `; kept whole: ${keptWhole.map(({ f, k }) => `${f.path} ${kb(f.bytes)} (${k.why})`).join(', ')}; to plan one again, run the forge-kb-optimize skill with \`plan <its path>\`` : ''
  L.push(`| Topic files over their ${m.limits.topic / 1024} KB size limit | ${over.length ? `▲ ${over.length}: ${over.map(f => `${f.path} ${kb(f.bytes)}`).join(', ')} (not in the verdict; the forge-kb-optimize skill splits them)` : 'none'}${keptWholeText} |`)
  L.push(`| Splittable | ${Math.round(sh.splittable * 100)}% of the always-loaded bytes belong to one topic only |`)
  L.push(`| Fragmentation | ${sh.fragmented.length} topic(s) in 3 or more pieces${sh.fragmented.length ? ' (' + sh.fragmented.map(f => `${f.topic} ${f.pieces}`).join(', ') + ')' : ''}; ${sh.meanPieces.toFixed(1)} pieces a topic on average |`)
  L.push(`| Repeats | ${vb.counted.length} word for word (machine), ${rp.counted.length} in other words (model)${keptRepeats ? `; ${keptRepeats} more kept on purpose, not counted (below)` : ''} |`)
  L.push(`| Stale text | ${st.counted.length}${st.kept.length ? `; ${st.kept.length} more kept on purpose, not counted (below)` : ''} |`)
  L.push(`| Contradictions | ${c.contradictions.length} |`)
  const nBare = notCounted.filter(d => d.kind === 'bare').length
  L.push(`| Dead references | ${dead.length}${sections ? `, ${sections} of them a section named by its title that stands in another file` : ''}${notCounted.length ? ` (not counted: ${nBare} file name(s) without a folder, ${notCounted.length - nBare} path(s) outside this project)` : ''} |`)
  L.push(`| Code drift | ${c.checked === null ? 'not checked (the quick mode)' : `${c.drift.length} of ${c.checked} statement(s) checked against the code`} |`)
  const appended = m.change?.appended.length ? `; a new section at the end of the core: ${m.change.appended.map(a => `${a.heading.replace(/\|/g, '\\|')} (${a.path})`).join(', ')}` : ''
  const changes = m.change ? [...m.change.files.filter(f => f.edited).map(f => `${f.path} ${f.then}→${f.now ?? 'gone'} B`), ...m.change.added.map(p => `+${p} (new)`)] : []
  L.push(`| Changed since the last recorded state | ${m.change ? (changes.join(', ') || 'nothing') + appended : 'no state on record'} |`)
  L.push(`| Estimated saving | ${estimateRow(est)} |`)
  L.push(`| Model pass | labels cover ${m.blocks.length - c.missing.length}/${m.blocks.length} blocks; ${c.discarded} finding(s) discarded for a quote or a code place not found |`)
  L.push('')
  if (c.topics.length) {
    L.push('## Topics the model named', '')
    for (const x of c.topics) L.push(`- **${x.name}:** ${x.about}`)
    L.push('')
  }
  if (c.contradictions.length) {
    L.push('## Contradictions', '')
    for (const x of c.contradictions) L.push(`- ${at(x.a)} ${q(x.a.quote)} ↔ ${at(x.b)} ${q(x.b.quote)}: ${x.note}`)
    L.push('')
  }
  if (c.drift.length) {
    L.push('## Code drift', '')
    for (const x of c.drift) L.push(`- ${at(x)} ${q(x.quote)}, the code at \`${x.code}\`: ${x.note}`)
    L.push('')
  }
  if (vb.counted.length || rp.counted.length) {
    L.push('## Repeats', '')
    for (const x of vb.counted) L.push(`- word for word${x.similarity < 1 ? ` (${Math.round(x.similarity * 100)}%)` : ''}: ${at(x.a)} ↔ ${at(x.b)} ${q(x.a.quote)}`)
    for (const x of rp.counted) L.push(`- ${at(x.a)} ${q(x.a.quote)} ↔ ${at(x.b)} ${q(x.b.quote)}: ${x.note ?? ''}`)
    L.push('')
  }
  if (st.counted.length) {
    L.push('## Stale text', '')
    for (const x of st.counted) L.push(`- ${at(x)} ${q(x.quote)}: ${x.note}`)
    L.push('')
  }
  if (mv.counted.length) {
    L.push('## References through a moved section\'s old place', '', 'Each still leads to its section by the pointer left where it stood; the tidy can point it at the file that holds it now. Not in the verdict.', '')
    for (const x of mv.counted) L.push(`- ${x.file}:${x.line} ${x.ref}, now in \`${x.home}\`: ${q(x.quote)}`)
    L.push('')
  }
  if (kept) {
    L.push('## Kept on purpose', '', 'A tidy looked at these and left them as they are (`AI/.kb/kept.json`); they are not counted, and count again once a quote of theirs changes.', '')
    const day = (k: Kept) => k.at.slice(0, 10)
    for (const { item: x, k } of [...vb.kept, ...rp.kept]) L.push(`- repeat: ${at(x.a)} ↔ ${at(x.b)} ${q(x.a.quote)}: ${k.why} (kept ${day(k)})`)
    for (const { item: x, k } of st.kept) L.push(`- stale: ${at(x)} ${q(x.quote)}: ${k.why} (kept ${day(k)})`)
    L.push('')
  }
  if (m.dead.length) {
    L.push('## Dead references', '')
    for (const x of dead) L.push(x.kind === 'section' ? `- ${x.file}:${x.line} see "${x.ref}": the section is in \`${x.home}\`` : `- ${x.file}:${x.line} \`${x.ref}\``)
    for (const x of notCounted) L.push(`- not counted: ${x.file}:${x.line} \`${x.ref}\` (${x.kind === 'bare' ? 'a file name without a folder' : 'outside this project'})`)
    L.push('')
  }
  L.push(...estimateSection(est))
  // The topic files' real reads (plan 32 §5): listed, not in the verdict.
  L.push(...readsSection(o.reads))
  // The rule evidence (plan 33 §7): listed, not in the verdict.
  L.push(...rulesSection(o.rules))
  const replay = est?.kind === 'replay' ? { c: typical(est.saving), total: est.work.actual + est.work.actualAdvisor, w: est.work } : null
  const summary: Summary = {
    kind: 'forge-kb-check',
    version: 1,
    at: o.at.toISOString(),
    mode: o.mode,
    counted: 'script',
    verdict: v.verdict,
    byHand: v.byHand,
    further: v.further,
    ...(v.over ? { over: true as const, raiseTo: v.raiseTo } : {}),
    bytes: m.size.bytes,
    tokens: m.size.tokens,
    times: +m.size.times.toFixed(2),
    topicFiles: m.topics.length,
    topicBytes: m.topicBytes,
    oversized: over.length,
    splittable: +sh.splittable.toFixed(3),
    fragmented: sh.fragmented.length,
    meanPieces: +sh.meanPieces.toFixed(2),
    verbatim: vb.counted.length,
    repeats: rp.counted.length,
    stale: st.counted.length,
    contradictions: c.contradictions.length,
    ...(c.contradictions.some(x => learningSide([x.a, x.b], m.texts.get(POLICY))) ? { learning: true as const } : {}),
    dead: dead.length,
    drift: c.drift.length,
    checked: c.checked,
    bareMissing: notCounted.length,
    discarded: c.discarded,
    unlabeled: c.missing.length,
    blocks: m.blocks.length,
    topics: c.topics.length,
    saving: !est
      ? null
      : {
          kind: est.kind,
          delta: est.kind === 'nothing' ? 0 : est.delta,
          net: replay ? +replay.c.net.toFixed(2) : null,
          share: replay && replay.total > 0 ? +(replay.c.net / replay.total).toFixed(4) : null,
          from: replay ? replay.w.from : null,
          to: replay ? replay.w.to : null,
        },
    ...(o.rules && o.rules.rows.length ? { rules: rulesSummary(o.rules) } : {}),
    ...(kept ? { kept } : {}),
    report: reportPaths(o.at).md,
  }
  // The tidy works from these: what counts, the kept ones left out (plan 36 §4.2).
  const toTidy: Findings = { contradictions: c.contradictions, repeats: [...vb.counted, ...rp.counted], stale: st.counted, dead, notCounted, drift: c.drift, oversized: over, ...(mv.counted.length ? { moved: mv.counted } : {}) }
  return { md: L.join('\n'), summary, findings: toTidy, verdict: v }
}
