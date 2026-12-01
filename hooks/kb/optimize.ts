// The optimizer (plan 32): a split of the always-loaded part with its balance estimated first, the verbatim move with its
// line check, and the tidy's edits with the log's replay. Pure: the script reads the files, the transcripts and the
// model's answer, and writes what these functions return.
//
// The balance (plan 32 §4, the F1c lesson): a block moved out of the core saves its tokens on every request of a
// session that does not read its file, and costs about TURN extra turns, each re-reading the session's context, in a
// session that does. What nearly every task reads stays in the core; small files read together are one file.
import type { Findings } from './check'
import { stamp, when } from './check'
import type { Block } from './files'
import { POLICY } from './files'
import type { Kept } from './kept'
import type { Limits } from './limits'
import { BYTES_PER_TOKEN } from './measure'
import type { Task } from './reads'
import { learningSide } from './learn'
import { MODEL_TASKS } from './reads'
import type { Workload } from './savings'
import { price } from './savings'
import { bytesOf, flat } from './text'

// ---- the thresholds (plan 32 §11/3; TURN calibrated on the F1c runs, plan 32 §7 (a)) ----

/** A new file read by at least this share of the sample's tasks stays in the core. */
export const CORE_SHARE = 0.5
/** Two files, one of them small, read together by at least this share of the tasks reading either, are one file. */
export const MERGE_TOGETHER = 0.7
/** A file under this many bytes is small (for MERGE_TOGETHER). */
export const SMALL = 3 * 1024
/** A file under this many bytes goes to the file it is read with most, or back to the core. */
export const MIN_FILE = 2 * 1024
/** A split is proposed when its net saving is at least this share of what the always-loaded part costs a session. */
export const MIN_GAIN = 0.1
/**
 * The extra turns a topic file's read takes. Calibrated on the F1c runs (plan 32 §7 (a)): measured 1.8 and 2.9 extra
 * turns a read; 4 is the least whole number at which the balance gives both projects' measured sign (this repository
 * +57% of its core, the second project −4.7%).
 */
export const TURN = 4
/** A session without recorded work: 40 requests, an 80 000-token context. */
export const DEFAULT_WORK: Work = { requests: 40, ctx: 80000, sessions: 0, model: 'claude-opus-5-5' }
/**
 * The fewest recorded sessions the balance takes as the project's own. Below it the defaults stand: a new project's
 * one session is mostly the knowledge base tools' own run, short and with a large context, and turned a clear split
 * into a −76% "keep" (live check, plan 32 §15).
 */
export const WORK_MIN = 3

// ---- the plan's answer ----

export type NewFile = { path: string; title: string; trigger: string }
export type Target = { from: number; to: number; target: string }
/** A task's row: the files it would read; `unclear` where its text does not say what it is about; `text` for a task the model wrote. */
export type TaskRow = { id: number; reads: string[]; unclear?: boolean; text?: string }
export type PlanAnswer = { files: NewFile[]; targets: Target[]; tasks: TaskRow[] }

function jsonOf(raw: string): { value?: unknown; error?: string } {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(raw)
  const body = (fenced ? fenced[1] ?? '' : raw).trim()
  try {
    return { value: JSON.parse(body.slice(Math.max(0, body.indexOf('{')), body.lastIndexOf('}') + 1)) }
  } catch (e) {
    return { error: `the answer is not JSON: ${e instanceof Error ? e.message : String(e)}` }
  }
}

const isStr = (x: unknown): x is string => typeof x === 'string' && x.trim() !== ''
const isInt = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x)

/**
 * The model's plan, or what is wrong with it, each with its place. `blocks`: the always-loaded blocks; `tasks`: how many
 * tasks the sample has (numbered from 1); `topics`: the topic files there are; `files`: every file of the project;
 * `written`: the model wrote the tasks itself (no recorded work), so each row carries its text.
 */
export function parsePlan(raw: string, o: { blocks: Block[]; tasks: number; topics: string[]; files: string[]; written?: boolean }): { answer?: PlanAnswer; errors: string[] } {
  const { value, error } = jsonOf(raw)
  if (error) return { errors: [error] }
  const v = value as Partial<PlanAnswer> | null
  const errors: string[] = []
  const err = (s: string) => errors.length < 20 && errors.push(s)
  if (!v || typeof v !== 'object') return { errors: ['the answer is not a JSON object'] }
  if (!Array.isArray(v.files)) err('files: an array is expected')
  if (!Array.isArray(v.targets)) err('targets: an array is expected')
  if (!Array.isArray(v.tasks)) err('tasks: an array is expected')
  if (errors.length) return { errors }
  const exists = new Set(o.files)
  const newPaths = new Set<string>()
  v.files!.forEach((f, i) => {
    if (!f || !isStr(f.path) || !isStr(f.title) || !isStr(f.trigger)) return err(`files[${i}]: path, title and trigger are strings`)
    if (!/^[^/\\][^\\]*\.md$/.test(f.path) || f.path.includes('..')) err(`files[${i}].path: a relative Markdown path is expected, not ${f.path}`)
    else if (exists.has(f.path)) err(`files[${i}].path: ${f.path} exists already; name it as a target instead`)
    else if (newPaths.has(f.path)) err(`files[${i}].path: ${f.path} is named twice`)
    newPaths.add(f.path)
  })
  const topics = new Set(o.topics)
  const known = (t: string) => t === 'core' || newPaths.has(t) || topics.has(t)
  const ids = new Set(o.blocks.map(b => b.id))
  v.targets!.forEach((t, i) => {
    if (!t || !isInt(t.from) || !isInt(t.to) || !isStr(t.target)) return err(`targets[${i}]: from and to are integers, target a string`)
    if (t.to < t.from || !ids.has(t.from) || !ids.has(t.to)) err(`targets[${i}]: ${t.from}-${t.to} are not listed block ids`)
    if (!known(t.target)) err(`targets[${i}].target: ${t.target} is neither core, a new file nor a topic file`)
  })
  const seen = new Set<number>()
  v.tasks!.forEach((t, i) => {
    if (!t || !isInt(t.id) || !Array.isArray(t.reads)) return err(`tasks[${i}]: id is an integer, reads an array`)
    if (t.id < 1 || t.id > o.tasks || seen.has(t.id)) err(`tasks[${i}].id: ${t.id} is not a task of the sample (1-${o.tasks}) or is given twice`)
    if (t.unclear !== undefined && typeof t.unclear !== 'boolean') err(`tasks[${i}].unclear: true or false`)
    if (o.written && !isStr(t.text)) err(`tasks[${i}].text: each task you write needs its text`)
    seen.add(t.id)
    for (const r of t.reads) if (!isStr(r) || (!newPaths.has(r) && !topics.has(r))) err(`tasks[${i}].reads: ${String(r)} is neither a new file nor a topic file`)
  })
  if (seen.size !== o.tasks && !errors.length) err(`tasks: every task of the sample (1-${o.tasks}) needs its row, ${seen.size} were given`)
  return errors.length ? { errors } : { answer: v as PlanAnswer, errors }
}

// ---- where each block goes ----

function level(b: Block): number {
  return b.kind === 'heading' ? (/^(#+)/.exec(b.text)?.[1]?.length ?? 9) : 99
}

/**
 * Every block's target: the first target given wins, a block not given stays in the core. A heading goes where its
 * whole section goes; a section split between places keeps its heading in the core, and each file gets a copy.
 */
export function resolveTargets(all: Block[], targets: Target[]): Map<number, string> {
  const out = new Map<number, string>()
  for (const t of targets) for (let id = t.from; id <= t.to; id++) if (!out.has(id)) out.set(id, t.target)
  for (const b of all) if (!out.has(b.id)) out.set(b.id, 'core')
  for (const [i, b] of all.entries()) {
    if (b.kind !== 'heading') continue
    const dest = new Set<string>()
    for (const c of all.slice(i + 1)) {
      if (c.file !== b.file || level(c) <= level(b)) break
      if (c.kind !== 'heading') dest.add(out.get(c.id) ?? 'core')
    }
    out.set(b.id, dest.size === 1 && !dest.has('core') ? [...dest][0]! : 'core')
  }
  return out
}

// ---- the draft and its rules ----

export type DraftFile = NewFile & {
  /** The blocks moved into it. */
  blocks: number[]
  bytes: number
  /** The sample's tasks that would read it (numbers from 1). */
  readers: Set<number>
  /** A topic file there is already, which takes blocks. */
  existing: boolean
  /** Its share measured in the recorded sessions (an existing file, plan 32 §5): used instead of the sample's. */
  measured?: number
}
/** `tasks`: the sample's tasks that say what they are about; `unclear`: those that do not, left out of the shares. */
export type Draft = { files: DraftFile[]; target: Map<number, string>; tasks: number; unclear: number; notes: string[] }

const HEADER_BYTES = 160

/**
 * The plan as the model gave it: each target with its blocks, its size and the tasks that would read it. A task the
 * model marked unclear counts for no share. `measured`: the shares of existing topic files in the recorded sessions.
 */
export function draft(all: Block[], a: PlanAnswer, o: { measured?: Map<string, number> } = {}): Draft {
  const target = resolveTargets(all, a.targets)
  const real = a.tasks.filter(t => !t.unclear)
  const readers = (path: string) => new Set(real.filter(t => t.reads.includes(path)).map(t => t.id))
  const files: DraftFile[] = a.files.map(f => ({ ...f, blocks: [], bytes: HEADER_BYTES, readers: readers(f.path), existing: false }))
  for (const b of all) {
    const t = target.get(b.id)!
    if (t === 'core') continue
    let f = files.find(x => x.path === t)
    if (!f) {
      const m = o.measured?.get(t)
      files.push((f = { path: t, title: t, trigger: '', blocks: [], bytes: 0, readers: readers(t), existing: true, ...(m === undefined ? {} : { measured: m }) }))
    }
    f.blocks.push(b.id)
    f.bytes += b.bytes + 1
  }
  return { files: files.filter(f => f.blocks.length), target, tasks: real.length, unclear: a.tasks.length - real.length, notes: [] }
}

/** The share of the sample's tasks that reads a file; an existing file's measured share where there is one. */
export function share(f: Pick<DraftFile, 'readers' | 'measured'>, tasks: number): number {
  if (f.measured !== undefined) return f.measured
  return tasks > 0 ? f.readers.size / tasks : 0
}

function together(a: DraftFile, b: DraftFile): number {
  let both = 0
  for (const x of a.readers) if (b.readers.has(x)) both++
  const either = a.readers.size + b.readers.size - both
  return either ? both / either : 0
}

const pct = (x: number) => `${Math.round(100 * x)}%`

/**
 * The rules over the model's plan (plan 32 §2.1/4): a new file most tasks read goes back to the core; two files read
 * together, one of them small, become one; a file too small joins the file it is read with most, or the core. Repeated
 * until nothing changes; each change is noted.
 */
export function applyRules(d: Draft): Draft {
  let files = d.files.map(f => ({ ...f, blocks: [...f.blocks], readers: new Set(f.readers) }))
  const target = new Map(d.target)
  const notes = [...d.notes]
  const toCore = (f: DraftFile, why: string) => {
    for (const id of f.blocks) target.set(id, 'core')
    files = files.filter(x => x !== f)
    notes.push(`${f.path}: ${why}; its blocks stay in the core`)
  }
  const merge = (into: DraftFile, f: DraftFile, why: string) => {
    for (const id of f.blocks) target.set(id, into.path)
    into.blocks.push(...f.blocks)
    into.bytes += f.bytes - HEADER_BYTES
    for (const r of f.readers) into.readers.add(r)
    into.trigger = `${into.trigger}; ${f.trigger}`
    files = files.filter(x => x !== f)
    notes.push(`${f.path} joins ${into.path}: ${why}`)
  }
  for (let changed = true; changed; ) {
    changed = false
    const common = files.find(f => !f.existing && share(f, d.tasks) >= CORE_SHARE)
    if (common) {
      toCore(common, `read by ${common.readers.size} of ${d.tasks} tasks (${pct(share(common, d.tasks))})`)
      changed = true
      continue
    }
    const fresh = files.filter(f => !f.existing).sort((a, b) => a.bytes - b.bytes)
    let pair: [DraftFile, DraftFile] | undefined
    for (const a of fresh) {
      if (a.bytes >= SMALL) break
      const b = fresh.filter(x => x !== a && together(a, x) >= MERGE_TOGETHER).sort((x, y) => together(a, y) - together(a, x))[0]
      if (b) {
        pair = [b, a]
        break
      }
    }
    if (pair) {
      merge(pair[0], pair[1], `read together by ${pct(together(pair[0], pair[1]))} of the tasks reading either`)
      changed = true
      continue
    }
    const tiny = fresh.find(f => f.bytes < MIN_FILE)
    if (tiny) {
      const best = fresh.filter(x => x !== tiny && together(tiny, x) > 0).sort((x, y) => together(tiny, y) - together(tiny, x))[0]
      if (best) merge(best, tiny, `under ${MIN_FILE / 1024} KB, read most with it`)
      else toCore(tiny, `under ${MIN_FILE / 1024} KB and read with no other file`)
      changed = true
    }
  }
  return { files, target, tasks: d.tasks, unclear: d.unclear, notes }
}

// ---- the balance ----

export type Work = {
  /** Requests in a session, and the session's median context in tokens. */
  requests: number
  ctx: number
  /** How many recorded sessions these come from: 0 for the defaults. */
  sessions: number
  /** With the defaults: the sessions recorded, too few to count (fewer than `WORK_MIN`). */
  few?: number
  model: string
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  const h = s.length >> 1
  return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2
}

/**
 * A typical session of this project from its recorded work (its main sessions between compactions), else the
 * defaults: with none, or with fewer than `WORK_MIN`.
 */
export function workOf(w: Workload | null): Work {
  const main = (w?.segments ?? []).filter(s => s.kind === 'main' && s.iters.length > 1)
  if (!main.length) return DEFAULT_WORK
  if (main.length < WORK_MIN) return { ...DEFAULT_WORK, few: main.length }
  const models = main.map(s => s.model)
  const model = models.sort((a, b) => models.filter(m => m === b).length - models.filter(m => m === a).length)[0] ?? DEFAULT_WORK.model
  return { requests: Math.round(median(main.map(s => s.iters.length))), ctx: Math.round(median(main.map(s => s.ctxMedian))), sessions: main.length, model }
}

export type FileBalance = { path: string; bytes: number; share: number; gain: number; cost: number }
export type Balance = {
  files: FileBalance[]
  /** In tokens a session: the gain, the reads' cost, the map rows' cost, the net, and what the core costs today. */
  gain: number
  cost: number
  rows: number
  net: number
  base: number
  /** The net as a share of the base. */
  ratio: number
  /** The same in dollars, at the cache-read price of the session's model. */
  usd: { net: number; base: number }
  coreBefore: number
  coreAfter: number
  verdict: 'split' | 'keep'
}

const tokens = (bytes: number) => bytes / BYTES_PER_TOKEN

/** The map row a new file adds to the core: in every session, so the file and its trigger only (F1b). */
export function mapRow(f: NewFile, cols = 2): string {
  return cols >= 3 ? `| \`${f.path}\` | ${f.title} | ${f.trigger} |` : `| \`${f.path}\` | ${f.trigger} |`
}

/**
 * The estimated balance a session (plan 32 §4): each moved part saves its tokens on every request of a session that
 * does not read it, and costs `turn` turns of the session's context in one that does; each new file's map row costs
 * its tokens on every request. A split is proposed when the net reaches MIN_GAIN of what the core costs today.
 */
export function balance(d: Draft, coreBytes: number, work: Work, turn = TURN): Balance {
  const R = work.requests
  const files = d.files.map(f => {
    const p = share(f, d.tasks)
    return { path: f.path, bytes: f.bytes, share: p, gain: (1 - p) * tokens(f.bytes) * R, cost: p * turn * work.ctx }
  })
  const rowBytes = d.files.filter(f => !f.existing).reduce((s, f) => s + bytesOf(mapRow(f)) + 1, 0)
  const gain = files.reduce((s, f) => s + f.gain, 0)
  const cost = files.reduce((s, f) => s + f.cost, 0)
  const rows = tokens(rowBytes) * R
  const net = gain - cost - rows
  const base = tokens(coreBytes) * R
  const moved = d.files.reduce((s, f) => s + f.bytes - (f.existing ? 0 : HEADER_BYTES), 0)
  const r = price(work.model).r
  const ratio = base > 0 ? net / base : 0
  return {
    files, gain, cost, rows, net, base, ratio,
    usd: { net: net * r, base: base * r },
    coreBefore: coreBytes,
    coreAfter: Math.max(0, coreBytes - moved + rowBytes),
    verdict: d.files.some(f => !f.existing) && net > 0 && ratio >= MIN_GAIN ? 'split' : 'keep',
  }
}

// ---- the verbatim move ----

/**
 * Where the core's map is: the last table row or list item of a loaded file that names a topic file. A core without
 * topic files yet has the policy's row alone, the one an existing core's init writes: then the row that starts with
 * the policy (a table row whose first cell names it, or a list item that begins with it), never a rule that only
 * mentions it (live check, plan 32 §15: the new rows went to a table of their own at the end of the core).
 */
export type MapAt = { file: string; line: number; kind: 'table' | 'list'; cols: number }

export function mapAt(texts: Map<string, string>, loaded: string[], topics: string[]): MapAt | null {
  const last = (names: (l: string) => boolean): MapAt | null => {
    let found: MapAt | null = null
    for (const file of loaded) {
      ;(texts.get(file) ?? '').split('\n').forEach((raw, i) => {
        const l = raw.replace(/\r$/, '')
        if (!names(l)) return
        if (/^\s*\|/.test(l)) found = { file, line: i + 1, kind: 'table', cols: l.split('|').length - 2 }
        else if (/^\s*([-*+]|\d+[.)])\s/.test(l)) found = { file, line: i + 1, kind: 'list', cols: 0 }
      })
    }
    return found
  }
  const policy = POLICY.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const policyRow = new RegExp(`^\\s*(\\|\\s*|([-*+]|\\d+[.)])\\s+)(\`${policy}\`|\\[[^\\]]*\\]\\(${policy}\\))`)
  return last(l => topics.some(t => l.includes('`' + t + '`') || l.includes(`(${t})`))) ?? last(l => policyRow.test(l))
}

function row(f: NewFile, at: MapAt | null): string {
  if (at?.kind === 'list') return `- \`${f.path}\`: ${f.trigger}`
  return mapRow(f, at?.cols ?? 2)
}

const eolOf = (text: string) => (text.includes('\r\n') ? '\r\n' : '\n')
const linesOf = (text: string) => text.split('\n').map(l => l.replace(/\r$/, ''))
const squeeze = (lines: string[]) => lines.join('\n').replace(/\n{3,}/g, '\n\n')

/**
 * The split, word for word (plan 32 §2.2): the moved blocks leave their files and go to their targets under the
 * headings they stood under, a new file opens with its title and a line saying when to read it, and the map gets a row
 * for each new file. Each file keeps its line ends; a new one takes the core's. Returns every file to write.
 */
export function split(texts: Map<string, string>, loaded: string[], topics: string[], all: Block[], d: Draft): Map<string, string> {
  const at = mapAt(texts, loaded, topics)
  const mapFile = at?.file ?? loaded[loaded.length - 1] ?? 'AGENTS.md'
  const coreEol = eolOf(texts.get(mapFile) ?? '')
  const lines = new Map(loaded.map(f => [f, linesOf(texts.get(f) ?? '')]))
  const target = d.target
  const fresh = d.files.filter(f => !f.existing)
  // The targets' new text: a new file's header, an existing file's own text, then the moved blocks.
  const out = new Map<string, string[]>()
  for (const f of fresh) out.set(f.path, [`# ${f.title}`, '', `> Part of the project's knowledge base (the map is in \`${mapFile}\`). Read this file before ${f.trigger.replace(/\.$/, '')}.`, ''])
  for (const f of d.files.filter(x => x.existing)) out.set(f.path, [...linesOf(texts.get(f.path) ?? '').join('\n').replace(/\s+$/, '').split('\n'), ''])
  const shown = new Map<string, Set<number>>()
  const ends = new Map<string, string>()
  for (const [i, b] of all.entries()) {
    const t = target.get(b.id) ?? 'core'
    if (t === 'core' || b.kind === 'heading') continue
    const dest = out.get(t)
    if (!dest) continue
    const seen = shown.get(t) ?? new Set<number>()
    shown.set(t, seen)
    // The headings above this block in its file, outermost first, up to its level-2 one: a heading that moved with its
    // whole section is written here once, and one that stays in the core is copied. The file's title stays, unless
    // its whole file moved.
    const heads: Block[] = []
    let lv = level(b)
    for (let j = i - 1; j >= 0 && lv > 2; j--) {
      const h = all[j]!
      if (h.file !== b.file) break
      if (h.kind === 'heading' && level(h) < lv && (level(h) > 1 || target.get(h.id) === t)) {
        heads.unshift(h)
        lv = level(h)
      }
    }
    const src = lines.get(b.file) ?? []
    for (const h of heads) if (!seen.has(h.id)) {
      dest.push(...src.slice(h.from - 1, h.to), '')
      seen.add(h.id)
    }
    // A block right after the last one written (two items of one list) keeps its place: no blank line between them.
    if (ends.get(t) === `${b.file}:${b.from - 1}` && dest[dest.length - 1] === '') dest.pop()
    dest.push(...src.slice(b.from - 1, b.to), '')
    ends.set(t, `${b.file}:${b.to}`)
  }
  const written = new Map<string, string>()
  for (const [path, body] of out) {
    const eol = fresh.some(f => f.path === path) ? coreEol : eolOf(texts.get(path) ?? '')
    written.set(path, squeeze(body).replace(/\s+$/, '').split('\n').join(eol) + eol)
  }
  // The core: every line not moved, and the new files' map rows after the map's last row.
  for (const f of loaded) {
    const src = lines.get(f) ?? []
    const gone = new Set<number>()
    for (const b of all) if (b.file === f && (target.get(b.id) ?? 'core') !== 'core') for (let n = b.from; n <= b.to; n++) gone.add(n)
    const keep: string[] = []
    src.forEach((l, k) => {
      if (!gone.has(k + 1)) keep.push(l)
      if (f === mapFile && at && k + 1 === at.line) for (const nf of fresh) keep.push(row(nf, at))
    })
    if (f === mapFile && !at && fresh.length) keep.push('', '| File | Read it before |', '|---|---|', ...fresh.map(nf => row(nf, null)))
    if (!gone.size && !(f === mapFile && fresh.length)) continue
    const old = texts.get(f) ?? ''
    const eol = eolOf(old)
    written.set(f, squeeze(keep).replace(/\s+$/, '').split('\n').join(eol) + (/\n$/.test(old) ? eol : ''))
  }
  return written
}

export type LineCheck = { lines: number; missing: string[] }

/** Every non-empty line of the old texts, word for word (its indent aside), somewhere in the new texts. */
export function lineCheck(before: string[], after: string[]): LineCheck {
  const have = new Set(after.flatMap(t => linesOf(t)).map(l => l.trim()))
  const old = before.flatMap(t => linesOf(t)).map(l => l.trim()).filter(Boolean)
  return { lines: old.length, missing: old.filter(l => !have.has(l)) }
}

// ---- the tidy's edits ----

export type EditKind = 'repeat' | 'stale' | 'reference' | 'verbose' | 'code'
export const EDIT_KINDS: EditKind[] = ['repeat', 'stale', 'reference', 'verbose', 'code']
export type Edit = { file: string; kind: EditKind; old: string; new: string; why: string }
type Quote = { file: string; quote: string }
/** `kept`: the findings, by their number in the tidy's task, the model leaves as they are on purpose (plan 36 §4.2). */
export type TidyAnswer = { edits: Edit[]; contradictions: Array<{ a: Quote; b: Quote; note: string }>; kept: Array<{ n: number; why: string }> }

/**
 * The model's edits, or what is wrong with their form; `files`: the knowledge base's files it may edit; `keepable`: the
 * numbers of the findings it may keep (a repeat or stale text). Without them (the full pass) a `kept` list is ignored.
 */
export function parseTidy(raw: string, files: string[], keepable?: Set<number>): { answer?: TidyAnswer; errors: string[] } {
  const { value, error } = jsonOf(raw)
  if (error) return { errors: [error] }
  const v = value as Partial<TidyAnswer> | null
  const errors: string[] = []
  const err = (s: string) => errors.length < 20 && errors.push(s)
  if (!v || typeof v !== 'object' || !Array.isArray(v.edits)) return { errors: ['edits: an array is expected'] }
  const kb = new Set(files)
  v.edits.forEach((e, i) => {
    if (!e || !isStr(e.file) || !isStr(e.old) || typeof e.new !== 'string' || !isStr(e.why)) return err(`edits[${i}]: file, old, new and why are strings (new may be empty)`)
    if (!kb.has(e.file)) err(`edits[${i}].file: ${e.file} is not a file of the knowledge base`)
    if (!EDIT_KINDS.includes(e.kind)) err(`edits[${i}].kind: one of ${EDIT_KINDS.join(', ')}`)
  })
  const cs = v.contradictions ?? []
  if (!Array.isArray(cs)) err('contradictions: an array is expected')
  const ks = keepable ? (v.kept ?? []) : []
  if (!Array.isArray(ks)) err('kept: an array is expected')
  else
    ks.forEach((k, i) => {
      if (!k || !Number.isInteger(k.n) || !isStr(k.why)) return err(`kept[${i}]: n (a finding's number) and why (a sentence) are expected`)
      if (!keepable!.has(k.n)) err(`kept[${i}].n: ${k.n} is not a repeat, stale text or reference of the list; only those can be kept`)
    })
  const kept = Array.isArray(ks) ? [...new Map(ks.map(k => [k.n, k])).values()] : []
  return errors.length ? { errors } : { answer: { edits: v.edits, contradictions: cs as TidyAnswer['contradictions'], kept }, errors }
}

export type Applied = {
  texts: Map<string, string>
  /** The edits applied, by their number in the answer (from 1). */
  applied: number[]
  failed: Array<{ n: number; why: 'not found' | 'more than once' }>
}

function count(hay: string, needle: string): number {
  let n = 0
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + needle.length)) n++
  return n
}

/**
 * The edits kept (`keep`, numbers from 1; all when left out), each where its old text stands exactly once in its file.
 * An old text removed whole takes its line with it. Each file keeps its line ends.
 */
export function applyEdits(texts: Map<string, string>, edits: Edit[], keep?: number[]): Applied {
  const work = new Map<string, string>()
  const applied: number[] = []
  const failed: Applied['failed'] = []
  edits.forEach((e, i) => {
    const n = i + 1
    if (keep && !keep.includes(n)) return
    const text = work.get(e.file) ?? (texts.get(e.file) ?? '').replace(/\r\n/g, '\n')
    const old = e.old.replace(/\r\n/g, '\n')
    const times = count(text, old)
    if (times !== 1) return failed.push({ n, why: times ? 'more than once' : 'not found' })
    const at = text.indexOf(old)
    const whole = e.new === '' && (at === 0 || text[at - 1] === '\n') && text[at + old.length] === '\n'
    work.set(e.file, whole ? text.slice(0, at) + text.slice(at + old.length + 1) : text.slice(0, at) + e.new.replace(/\r\n/g, '\n') + text.slice(at + old.length))
    applied.push(n)
  })
  const out = new Map<string, string>()
  for (const [f, t] of work) out.set(f, t.replace(/\n{3,}/g, '\n\n').split('\n').join(eolOf(texts.get(f) ?? '')))
  return { texts: out, applied, failed }
}

/**
 * The log's replay (plan 15 §18.5): the logged edits applied to the old text give the new text exactly (white space and
 * Markdown marks aside). Exact means no change went unlogged.
 */
export function replay(before: string, after: string, edits: Array<Pick<Edit, 'old' | 'new'>>): { exact: boolean; oldNotFound: number } {
  let t = flat(before)
  let oldNotFound = 0
  for (const e of edits) {
    const o = flat(e.old)
    if (o && t.includes(o)) t = t.replace(o, flat(e.new))
    else oldNotFound++
  }
  return { exact: t.replace(/\s+/g, ' ').trim() === flat(after).replace(/\s+/g, ' ').trim(), oldNotFound }
}

/**
 * The old text's content lines that the new text does not account for (the full pass's check): a line is accounted
 * for when it is in the new text as it was, or with the edits that touch it applied, or inside an edit's old text.
 */
export function unaccounted(before: string, after: string, edits: Array<Pick<Edit, 'old' | 'new'>>): string[] {
  const pairs = edits.map(e => [flat(e.old), flat(e.new)] as const).filter(([o]) => o)
  const now = flat(after)
  return linesOf(before).filter(l => {
    const t = flat(l)
    if (t.length < 4 || /^[|\s:-]+$/.test(t) || now.includes(t) || pairs.some(([o]) => o.includes(t))) return false
    let x = t
    for (const [o, n] of pairs) if (x.includes(o)) x = x.replace(o, n)
    return x === t || !now.includes(x.replace(/\s+/g, ' ').trim())
  })
}

/** The change log (plan 15 §17.2): what changed, where, of what kind and why; the model's reasons in the knowledge base's language. */
export function changeLog(edits: Edit[], applied: number[], o: { at: string; mode: 'tidy' | 'tidy full' }): string {
  const L = [`# Change log: ${o.mode}, ${o.at}`, '', `${applied.length} change(s), each applied where its old text stood once, and replayed exactly.`, '']
  for (const n of applied) {
    const e = edits[n - 1]!
    L.push(`## ${n}. ${e.file} (${e.kind})`, '', `Why: ${e.why}`, '', 'Old:', '', '~~~~', e.old, '~~~~', '', e.new ? 'New:' : 'New: (removed)', '')
    if (e.new) L.push('~~~~', e.new, '~~~~', '')
  }
  return L.join('\n')
}

// ---- the full pass's estimate ----

/** Above this many bytes, `tidy full` first stops with its estimate (plan 32 §2.4/6). */
export const FULL_STOP = 200 * 1024
/** Dollars a KB of knowledge base, low and high: $3–6 on 115 KB (plan 15 §17.3; $5.56 measured on 113 KB). */
export const FULL_RATE = { low: 3 / 115, high: 6 / 115 }

export function fullEstimate(bytes: number): { kb: number; low: number; high: number; stop: boolean } {
  const kb = bytes / 1024
  return { kb, low: kb * FULL_RATE.low, high: kb * FULL_RATE.high, stop: bytes > FULL_STOP }
}

// ---- what the model is asked ----

const headOf = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, 80)

const PLAN_FORM = [
  '{',
  '  "files": [{ "path": "AI/release.md", "title": "Releases", "trigger": "bumping the version, writing release notes, or before a push" }],',
  '  "targets": [{ "from": 1, "to": 12, "target": "core" }, { "from": 13, "to": 20, "target": "AI/release.md" }],',
  '  "tasks": [{ "id": 1, "reads": ["AI/release.md"] }, { "id": 2, "reads": [], "unclear": true }]',
  '}',
]
const PLAN_FORM_WRITTEN = [
  '{',
  PLAN_FORM[1]!,
  PLAN_FORM[2]!,
  '  "tasks": [{ "id": 1, "text": "Bump the version and write the release notes", "reads": ["AI/release.md"] }]',
  '}',
]

/**
 * The plan's task (plan 32 §2.1/3): a target for every always-loaded block, the new files with their triggers, and for
 * each task of the sample the files it would read. `tasks` null: no recorded work, the model writes MODEL_TASKS itself.
 */
export function planPrompt(o: {
  loaded: string[]
  blocks: Block[]
  topics: Array<{ path: string; bytes: number }>
  limits: Limits
  tasks: Task[] | null
  labels?: Target[]
}): string {
  const index = o.blocks.map(b => `[${b.id}] ${b.file}:${b.from}${b.to > b.from ? '-' + b.to : ''} ${b.kind} ${b.bytes}B | ${headOf(b.text)}`).join('\n')
  const total = o.blocks.reduce((s, b) => s + b.bytes, 0)
  const L = [
    `Plan a split of this project's knowledge base: the instruction files Claude Code loads into every session here (${o.loaded.join(', ')}), ${kb(total)} against its ${o.limits.core / 1024} KB size limit. Their text is already in your context. Change nothing, and use a tool only if a block's text is missing from your context. A script moves the text word for word afterwards, and estimates the balance from your answer: what leaves the core against what the tasks read back, each read costing turns. So move out only what most tasks do not need.`,
    '',
    `1. **Targets.** Give every block below one target: \`core\`, a new topic file, or an existing one (only while it stays under its ${o.limits.topic / 1024} KB size limit). Give consecutive blocks with one target as one range (from, to), and cover every block once.`,
    "   - Keep in the core what a typical task needs, whatever the task: the project in brief, the way of working, the knowledge base's map and rules, the rules every task follows, and a person's decisions that apply to all work (a \"won't do\" list).",
    '   - Prefer moving a whole section. Split a section only where it plainly mixes rules for every task with detail for some.',
    `2. **New files.** A path in the folder of the existing topic files and in its naming style, a short title, and a trigger: before which tasks the file must be read, by topic and not only by paths, in the knowledge base's language. Few files, each of at least ${MIN_FILE / 1024} KB: what the same tasks need belongs in one file.`,
    o.tasks === null
      ? `3. **Tasks.** No work of this project is recorded on this machine, so write ${MODEL_TASKS} typical tasks of it yourself (from the knowledge base and the code's layout: the kinds of change it is made for), each with its \`text\` and the files (new or existing topic files) you would read before starting it, given the triggers.`
      : '3. **Tasks.** For each task of the sample below (this project\'s own recent requests), the files (new or existing topic files) you would read before starting it, given the triggers. Read none you would not. If a task\'s text does not say what it is about (an approval, a "go on", a question about the last answer), give `"unclear": true` and no reads.',
    '',
    'Answer with one JSON object of this form (the values are examples), and nothing else:',
    '```json',
    ...(o.tasks === null ? PLAN_FORM_WRITTEN : PLAN_FORM),
    '```',
    '',
    `The existing topic files: ${o.topics.length ? o.topics.map(t => `\`${t.path}\` ${kb(t.bytes)}`).join(', ') : 'none'}.`,
  ]
  if (o.labels?.length) L.push('', `The last check labelled the blocks by topic, a first sketch you may follow or change: ${o.labels.map(r => `${r.from}-${r.to} ${r.target}`).join(', ')}.`)
  if (o.tasks !== null) L.push('', `Tasks (${o.tasks.length}, the newest first):`, ...o.tasks.map((t, i) => `[${i + 1}] ${t.text}`))
  L.push('', 'Blocks (id, file:lines, kind, size | first words):', index)
  return L.join('\n')
}

const EDIT_FORM = (file: string, kept = false) => [
  '{',
  `  "edits": [{ "file": "${file}", "kind": "repeat", "old": "- Run the tests after every change.", "new": "", "why": "said in full in AGENTS.md" }],`,
  `  "contradictions": [{ "a": { "file": "AGENTS.md", "quote": "…" }, "b": { "file": "AI/pages.md", "quote": "…" }, "note": "…" }]${kept ? ',' : ''}`,
  ...(kept ? ['  "kept": [{ "n": 3, "why": "two log entries of one form about different releases" }]'] : []),
  '}',
]

const CAREFUL = [
  "**Never:** invent a rule; change a number; weaken a must, a \"never\" or a condition; remove or reword a person's decision or a line of a \"won't do\" list; remove a design decision because the code carries it out (the code does not show that it is a requirement). When unsure, leave the text.",
  '**A contradiction is not yours to settle:** list it in `contradictions` for the user, and edit neither side.',
  "Each edit: `file`; `kind` (repeat, stale, reference, verbose, code); `old`: an exact span of the file, copied character for character, a whole sentence, list item or table row, that stands once in the file; `new`: its replacement (\"\" to remove it); `why`: one sentence, in the knowledge base's language.",
]

/**
 * The findings as the tidy's task numbers them, from 1: the repeats, the stale text, the dead references, the code's
 * contradictions, the contradictions. A repeat or stale text carries what kept.json would record for it (plan 36 §4.2).
 */
export function numbered(f: Findings): Array<{ text: string; keep?: Pick<Kept, 'kind' | 'a' | 'b'> }> {
  const at = (p: { file: string; line: number }) => `${p.file}:${p.line}`
  const quote = (p: { file: string; quote: string }) => ({ file: p.file, quote: p.quote })
  return [
    ...f.repeats.map(x => ({ text: `repeat: ${at(x.a)} ↔ ${at(x.b)}: ${headOf(x.a.quote)}${x.note ? ` (${x.note})` : ''}`, keep: { kind: 'repeat' as const, a: quote(x.a), b: quote(x.b) } })),
    ...f.stale.map(x => ({ text: `stale: ${at(x)}: ${headOf(x.quote)} (${x.note})`, keep: { kind: 'stale' as const, a: quote(x) } })),
    ...f.dead.map(x => ({ text: x.kind === 'section' ? `dead reference: ${x.file}:${x.line} see "${x.ref}", a section now in \`${x.home}\`` : `dead reference: ${x.file}:${x.line} \`${x.ref}\`` })),
    ...f.drift.map(x => ({ text: `the code contradicts: ${at(x)}: ${headOf(x.quote)}, the code at \`${x.code}\` (${x.note})` })),
    ...(f.moved ?? []).map(x => ({ text: `through a moved section's old place: ${at(x)} names ${x.ref}, now in \`${x.home}\`: ${headOf(x.quote)}`, keep: { kind: 'moved' as const, a: quote(x) } })),
    ...f.contradictions.map(x => ({ text: `contradiction (list it, do not edit): ${at(x.a)} ↔ ${at(x.b)} (${x.note})` })),
  ]
}

/** The numbers of the findings a tidy may keep: the repeats, the stale text, the references through a moved section's old place. */
export function keepable(f: Findings): Set<number> {
  return new Set(numbered(f).flatMap((x, i) => (x.keep ? [i + 1] : [])))
}

/** What kept.json records for the findings the model kept, by their numbers; `at` the approval's time, ISO 8601. */
export function keptFrom(f: Findings, picks: TidyAnswer['kept'], at: string): Kept[] {
  const list = numbered(f)
  return picks.flatMap(p => {
    const keep = list[p.n - 1]?.keep
    return keep ? [{ ...keep, why: p.why, at }] : []
  })
}

/** The tidy's task (plan 32 §2.3): an edit for each finding of the last check, or none; plan 36 §4.2 the ones kept. */
export function tidyPrompt(o: { at: string; findings: Findings }): string {
  const L = [
    `Tidy this project's knowledge base from its last check (${o.at}). Change no file: write the edits as JSON; a script applies them once the user approves the list, and logs them. Read the files around each place first.`,
    '',
    '- A repeat: keep the fuller statement where a reader of its topic stands; replace the other with a short pointer that names the file, or remove it where the pointer adds nothing.',
    '- Stale text: remove it, or bring it to the later decision the knowledge base states.',
    '- A dead reference: name the file that holds it now, or remove the reference. A section named by its title alone keeps its title and gains its file: `see "Sounds" in `AI/sounds.md``.',
    '- A reference through a moved section\'s old place (`FRONTEND.md` §22, where the section now stands in another file): name the file that holds it now, with the same number (`FRONTEND_COMPONENT_DETAIL.md` §22). Keep it where the line records what was true then (a plan\'s log entry).',
    '- **Kept as it is:** a repeat, stale text or reference you leave on purpose (two entries of one form about different things, a line the text needs in both places, a numbered step whose removal would renumber what others cite, a record of the past) goes into `kept`, with its number and one sentence why. The check then stops counting it while its text stays as it is. Only these can be kept; a finding you neither edit nor keep counts again in the next check.',
    ...CAREFUL.map(l => '- ' + l),
    '',
    'Answer with one JSON object of this form, and nothing else (empty lists are a fine answer):',
    '```json',
    ...EDIT_FORM('AI/testing.md', true),
    '```',
    '',
    'The findings:',
    ...numbered(o.findings).map((x, i) => `${i + 1}. ${x.text}`),
  ]
  return L.join('\n')
}

/** How many findings a tidy works from. */
export function findingCount(f: Findings): number {
  return f.repeats.length + f.stale.length + f.dead.length + f.drift.length + f.contradictions.length + (f.moved?.length ?? 0)
}

/** The full pass's task for one file (plan 32 §2.4; plan 15 §17.2's careful mode), for a subagent of its own. */
export function fullPrompt(file: string, files: string[]): string {
  return [
    `Read \`${file}\`, one file of this project's knowledge base (${files.map(f => `\`${f}\``).join(', ')}): the instruction text Claude Code loads into every session, and the topic files it reads when a task's trigger matches. Change no file, and run no command: read with the Read, Grep and Glob tools. Find what in this file can be made right or shorter without losing knowledge, and answer with the edits as JSON.`,
    '',
    '- A repeat: the same rule twice in this file, or a rule it repeats in full from another file of the knowledge base (read that file to be sure): keep a short pointer that names the file.',
    '- Stale text: a decision a later one in the knowledge base overrides, or a description of an earlier state.',
    '- A reference to a section by its title alone (`see "…"`): name the file that holds it.',
    '- Verbose wording: the same in fewer words, without dropping a fact, a number, a name, a condition or a reason.',
    '- A description of how the code works that nobody decided and the code shows plainly. When unsure, keep it.',
    '- In a topic file, keep its title and its header line (the quoted "Part of the project\'s knowledge base … Read this file before …") word for word.',
    "- In the core (the files loaded into every session), keep the map's rows and triggers, the \"Always\" list, the \"won't do\" list and the rules for working with the knowledge base word for word.",
    ...CAREFUL.map(l => '- ' + l),
    '',
    'Answer with one JSON object of this form, and nothing else; a file that needs nothing gives an empty list:',
    '```json',
    ...EDIT_FORM(file),
    '```',
  ].join('\n')
}

// ---- the reports and what the pane reads ----

/** What the pane reads (AI/.kb/optimize-latest.json): the optimizer's last step. */
export type OptimizeSummary = {
  kind: 'forge-kb-optimize'
  version: 1
  at: string
  step: 'plan' | 'write' | 'tidy' | 'tidy-write' | 'full-wait'
  /** A plan's verdict, and the core before and after in bytes. */
  verdict?: Balance['verdict']
  coreBefore?: number
  coreAfter?: number
  files?: number
  /** The plan's net saving as a share of the core's cost, and in dollars a session. */
  ratio?: number
  usd?: number
  /** A tidy: the edits proposed and applied; whether it was the full pass. */
  edits?: number
  applied?: number
  full?: boolean
  /** A tidy: the findings it keeps as they are, to record on approval; its write: those recorded (plan 36 §4.2). */
  kept?: number
  /** A plan or its write: the topic files over their size limit it splits (plan 36 §3). */
  topics?: number
  /**
   * A tidy or its write: the contradictions it listed for the person to decide, and whether the policy's learning line
   * is a side of one, which the page's Learning row settles in one press (plan 36 §4.3).
   */
  contradictions?: number
  learning?: true
  /** The full pass waiting to be confirmed: the knowledge base's size and the estimate in dollars. */
  wait?: { bytes: number; low: number; high: number }
  report: string
}

export const OPTIMIZE_LATEST = 'AI/.kb/optimize-latest.json'

/** Where a step's report goes, relative to the project's root. */
export function optimizePaths(at: Date, step: 'plan' | 'write' | 'tidy' | 'tidy-write'): { md: string; json: string } {
  const base = `AI/.kb/${step}-${stamp(at)}`.replace('/plan-', '/optimize-').replace('/write-', '/optimize-write-')
  return { md: base + '.md', json: base + '.json' }
}

function kb(n: number): string {
  return `${(n / 1024).toFixed(1)} KB`
}
const sgn = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(100 * x).toFixed(1)}%`
const usd = (x: number) => `${x < 0 ? '−' : ''}$${Math.abs(x) < 0.01 ? Math.abs(x).toFixed(4) : Math.abs(x).toFixed(2)}`
const code = (s: string) => '`' + headOf(s).replace(/`/g, "'") + '`'

/**
 * What an edit changes, for a person to review: a short text whole; in a long one, the part that differs with a few
 * words around it, so that a change in the middle of a line shows.
 */
export function changed(old: string, now: string, room = 80): { old: string; new: string } {
  const a = old.replace(/\s+/g, ' ').trim()
  const b = now.replace(/\s+/g, ' ').trim()
  if (a.length <= room && b.length <= room) return { old: a, new: b }
  let p = 0
  while (p < a.length && p < b.length && a[p] === b[p]) p++
  let s = 0
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++
  const from = Math.max(0, p - 24)
  const cut = (t: string) => {
    const end = Math.min(t.length, t.length - s + 24)
    const mid = t.slice(from, end)
    return (from > 0 ? '…' : '') + (mid.length > room + 48 ? mid.slice(0, room + 47) + '…' : mid) + (end < t.length ? '…' : '')
  }
  return { old: cut(a), new: b ? cut(b) : '' }
}

const quoted = (s: string) => '`' + s.replace(/`/g, "'") + '`'

/**
 * The topic files' part of a plan (plan 36 §3.5), from topics.ts: its report lines and numbered items, how many files
 * it splits and keeps whole, the new files, and what the map's sentences add to the core in bytes.
 */
export type TopicPart = { md: string[]; items: string[]; split: number; whole: number; files: number; mapBytes: number }

/**
 * The plan's report (plan 32 §2.1/5): no task's text, only counts and shares. The core's part where the core was
 * planned (`d`, `b`), the topic files' part where any is over its size limit (`topics`, plan 36); with both, a
 * numbered list says what `write` and its numbers approve, the core first.
 */
export function planReport(o: { title: string; at: Date; d?: Draft; b?: Balance; work: Work; source: 'transcripts' | 'model'; limits: Limits; topics?: TopicPart; coreBytes?: number }): { md: string; summary: OptimizeSummary } {
  const tp = o.topics
  const coreSplit = o.b?.verdict === 'split'
  const topicSplit = (tp?.split ?? 0) > 0
  const L = [`# Knowledge base split plan: ${o.title}`, '', `Planned on ${when(o.at)}.`, '']
  if (tp) {
    const what = [coreSplit ? `the core, an estimated net saving of ${sgn(o.b!.ratio)} of what it costs a session` : '', topicSplit ? `${tp.split} topic file(s) over their size limit` : ''].filter(Boolean)
    L.push(what.length
      ? `**▲ SPLIT IT:** ${what.join('; and ')}.`
      : `**✓ KEEP IT AS IT IS:** ${o.b ? `the core's estimated net saving, ${sgn(o.b.ratio)}, is under the ${Math.round(MIN_GAIN * 100)}% a split needs` : 'the core needs no split'}, and no topic file is to be split${tp.whole ? ` (${tp.whole} kept whole)` : ''}.`, '')
    L.push(what.length || tp.whole
      ? `Next: approve it by running this skill again with \`write\`, and the numbers to keep (none: all). It backs up the knowledge base, moves the text word for word and checks every line${tp.whole ? '; a file kept whole is recorded, so that it is not proposed again until it grows by a tenth' : ''}. Nothing is committed.`
      : 'Next: nothing to split; tidy it if the check found anything.', '')
    L.push('## What it does', '', ...(o.b ? [`1. The core: ${coreSplit ? `${kb(o.b.coreBefore)} → ${kb(o.b.coreAfter)}, ${o.d!.files.filter(f => !f.existing).length} new file(s)` : `kept as it is (${sgn(o.b.ratio)})`}.`] : []), ...tp.items, '')
    // The core with every item written: the map's sentences add to it (plan 36 §12, question 11; the second project's
    // plan of 62 new files took it past its limit, and the report did not say so, plan 36 §15).
    const before = o.b ? o.b.coreBefore : (o.coreBytes ?? 0)
    const after = (coreSplit ? o.b!.coreAfter : before) + tp.mapBytes
    if (topicSplit) {
      const over = after > o.limits.core
      L.push(`${over ? '▲ ' : ''}**The core with every item:** ${kb(before)} → ${kb(after)}, its size limit ${o.limits.core / 1024} KB${over ? ': over it. Approve fewer items (each one\'s map sentence is below), or raise the limit (the knowledge base page\'s Core size limit row, or the line in AI/README.md)' : ''}.`, '')
    }
    if (!o.b) {
      L.push(...tp.md)
      return {
        md: L.join('\n'),
        summary: {
          kind: 'forge-kb-optimize', version: 1, at: o.at.toISOString(), step: 'plan', verdict: topicSplit || tp.whole ? 'split' : 'keep',
          coreBefore: before, coreAfter: after, files: tp.files, topics: tp.split, report: optimizePaths(o.at, 'plan').md,
        },
      }
    }
    L.push('## The core', '')
  }
  const d = o.d!
  const b = o.b!
  const split = b.verdict === 'split'
  if (!tp) {
    L.push(split
      ? `**▲ SPLIT IT:** the estimated net saving is ${sgn(b.ratio)} of what the always-loaded part costs a session (a split is proposed from ${Math.round(MIN_GAIN * 100)}%).`
      : `**✓ KEEP IT AS IT IS:** the estimated net saving is ${sgn(b.ratio)} of what the always-loaded part costs a session, under the ${Math.round(MIN_GAIN * 100)}% a split needs.`, '')
    L.push(split
      ? 'Next: approve it by running this skill again with `write`. It backs up the knowledge base, moves the text word for word and checks every line. Nothing is committed.'
      : b.coreBefore > o.limits.core
        ? `Next: the core stays over its ${o.limits.core / 1024} KB size limit; raise the limit instead (the knowledge base page's Core size limit row, or the line in AI/README.md), and tidy it if the check found anything.`
        : 'Next: nothing to split; tidy it if the check found anything.', '')
  }
  L.push('| Measure | Value |', '|---|---|')
  L.push(`| The core | ${kb(b.coreBefore)} → ${kb(b.coreAfter)} (its size limit ${o.limits.core / 1024} KB) |`)
  L.push(`| A session | ${o.work.requests} requests, a context of ${Math.round(o.work.ctx / 1000)}k tokens (${o.work.sessions ? `the median of ${o.work.sessions} recorded session(s)` : o.work.few ? `only ${o.work.few} recorded session(s), fewer than ${WORK_MIN}: the defaults` : 'no recorded work: the defaults'}) |`)
  L.push(`| The sample | ${d.tasks + d.unclear} task(s) ${o.source === 'model' ? 'the model wrote (no recorded work, so an estimate of an estimate)' : "from this project's local transcripts"}${d.unclear ? `, ${d.unclear} unclear and left out of the shares` : ''} |`)
  L.push(`| Saved a session | ~${Math.round(b.gain / 1000)}k tokens on the requests of sessions that do not read the moved parts |`)
  L.push(`| Paid back a session | ~${Math.round(b.cost / 1000)}k tokens for the reads (${TURN} turns each), ~${Math.round(b.rows / 1000)}k for the map's new rows |`)
  L.push(`| Net, a session | ~${Math.round(b.net / 1000)}k tokens, ${usd(b.usd.net)} at the cache-read price, ${sgn(b.ratio)} of the core's ${usd(b.usd.base)} |`)
  L.push('')
  if (d.files.length) {
    L.push('## The files', '', '| File | Size | Read by | Read it before |', '|---|---|---|---|')
    for (const f of d.files) L.push(`| \`${f.path}\`${f.existing ? ' (there already)' : ''} | ${kb(f.bytes)} | ${Math.round(100 * share(f, d.tasks))}%${f.measured !== undefined ? ' (measured)' : ''} | ${f.existing ? '' : f.trigger.replace(/\|/g, '\\|')} |`)
    L.push('')
  }
  if (d.notes.length) L.push('## Kept in the core, or merged', '', ...d.notes.map(n => `- ${n}`), '')
  L.push('## How this is estimated', '', `A projection, not a measurement. A moved part saves its tokens on every request of a session that does not read its file, and costs ${TURN} turns of the session's context in one that does; each new file's map row costs its tokens on every request. ${TURN} turns a read was calibrated on measured runs of two projects. After a split, the check's "Topic file reads" section counts the real reads.`, '')
  if (tp) L.push(...tp.md)
  const summary: OptimizeSummary = {
    kind: 'forge-kb-optimize', version: 1, at: o.at.toISOString(), step: 'plan', verdict: split || topicSplit || (tp?.whole ?? 0) > 0 ? 'split' : 'keep',
    coreBefore: b.coreBefore, coreAfter: tp ? (split ? b.coreAfter : b.coreBefore) + tp.mapBytes : b.coreAfter, files: d.files.filter(f => !f.existing).length + (tp?.files ?? 0),
    ratio: +b.ratio.toFixed(4), usd: +b.usd.net.toFixed(4), ...(tp ? { topics: tp.split } : {}), report: optimizePaths(o.at, 'plan').md,
  }
  return { md: L.join('\n'), summary }
}

/** The tidy's numbered list (plan 32 §2.3/3, §2.4/4): what each edit changes, where and why, and what did not apply. */
export function tidyReport(o: {
  title: string
  at: Date
  full: boolean
  edits: Edit[]
  dry: Applied
  contradictions: TidyAnswer['contradictions']
  unaccounted: Map<string, string[]>
  bytes: { before: number; after: number }
  /** The findings kept as they are (plan 36 §4.2): their number in the task, where they stand, why. */
  kept?: Array<{ n: number; text: string; why: string }>
  /** The policy's text: a contradiction with its learning line names the page's Learning row (plan 36 §4.3). */
  policy?: string
}): { md: string; summary: OptimizeSummary } {
  const kept = o.kept ?? []
  const learning = o.contradictions.some(c => learningSide([c.a, c.b], o.policy))
  const L = [`# Knowledge base ${o.full ? 'full pass' : 'tidy'}: ${o.title}`, '', `Proposed on ${when(o.at)}. Nothing is changed yet.`, '']
  L.push(`**${o.dry.applied.length} edit(s)** ready; the knowledge base ${kb(o.bytes.before)} → ${kb(o.bytes.after)}.${o.dry.failed.length ? ` ${o.dry.failed.length} left out: their old text did not stand once in its file.` : ''}${kept.length ? ` **${kept.length} finding(s) kept as they are.**` : ''}`, '')
  const keepNote = kept.length ? ` It also records the ${kept.length} finding(s) kept as they are in AI/.kb/kept.json, so that the check stops counting them while their text stays.` : ''
  L.push(o.dry.applied.length
    ? `Next: approve them by running this skill again with \`tidy write\` and the numbers to keep (none: all). It backs up the knowledge base, applies them, replays the log and checks the result.${keepNote} Nothing is committed.`
    : kept.length
      ? `Next: no edit to apply. Approve the findings kept as they are by running this skill again with \`tidy write\`: it records them in AI/.kb/kept.json, so that the check stops counting them while their text stays. The knowledge base does not change.`
      : 'Next: nothing to apply.', '')
  for (const n of o.dry.applied) {
    const e = o.edits[n - 1]!
    const c = changed(e.old, e.new)
    L.push(`${n}. **${e.file}** (${e.kind}): ${e.why}`, `   - old: ${quoted(c.old)}`, `   - new: ${e.new ? quoted(c.new) : '(removed)'}`)
  }
  if (o.dry.failed.length) L.push('', '## Left out', '', ...o.dry.failed.map(f => `- ${f.n}. ${o.edits[f.n - 1]!.file}: ${f.why === 'not found' ? 'the old text was not found word for word' : 'the old text stands more than once'}`))
  const lost = [...o.unaccounted].filter(([, ls]) => ls.length)
  if (lost.length) L.push('', '## Lines no edit accounts for', '', "The full pass's check: these old lines would change without an edit saying so; the file's edits are left out.", ...lost.flatMap(([f, ls]) => ls.map(l => `- ${f}: ${code(l)}`)))
  if (kept.length) L.push('', '## Kept as they are', '', 'The check stops counting these once approved, and counts each again when its text changes.', '', ...kept.map(k => `- finding ${k.n}, ${k.text}: ${k.why}`))
  if (o.contradictions.length) {
    L.push('', '## Contradictions: yours to decide', '', ...o.contradictions.map(c => `- ${c.a.file} ${code(c.a.quote)} ↔ ${c.b.file} ${code(c.b.quote)}: ${c.note}${learningSide([c.a, c.b], o.policy) ? ' One side is the policy\'s learning line: the knowledge base page\'s Learning row settles it in one press (writes on its own, or proposes first); then reword the other side to match.' : ''}`))
    L.push('', 'The tidy changes neither side: the check counts a contradiction until one side is changed.')
  }
  L.push('')
  const summary: OptimizeSummary = {
    kind: 'forge-kb-optimize', version: 1, at: o.at.toISOString(), step: 'tidy', full: o.full,
    edits: o.edits.length, applied: o.dry.applied.length, ...(kept.length ? { kept: kept.length } : {}),
    ...(o.contradictions.length ? { contradictions: o.contradictions.length } : {}), ...(learning ? { learning: true as const } : {}), report: optimizePaths(o.at, 'tidy').md,
  }
  return { md: L.join('\n'), summary }
}
