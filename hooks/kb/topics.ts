// The topic files' split (plan 36 §3): a topic file over its size limit is split word for word into new topic files of
// the same level, the scheme of the second project's hand split (2026-12-01): a moved section's heading stays in its
// file with a pointer under it, so that an old reference still leads to it; the new file says in its header where its
// sections came from and when to read it; and the core's map names each new file in its parent's row, with its trigger,
// so that every topic file stays one step from the core (the user: "ne fastruktúrát hozzunk létre, hanem csak az
// AGENTS.md alatti réteg bomoljon"). The size limit decides what is a candidate; the balance only informs (plan 36 §2).
// Pure: the script reads the files and the model's answer, and writes what these functions return.
import type { Kept } from './kept'
import { keptKey } from './kept'
import { BYTES_PER_TOKEN } from './measure'
import { MIN_FILE, TURN } from './optimize'
import type { Work } from './optimize'
import { price } from './savings'
import { headingParts } from './stubs'
import { bytesOf, dirOf, isFence } from './text'

// ---- the outline ----

/**
 * A unit of a topic file's outline: a section whole, or where a section is over the size limit, its opening part (its
 * heading and what stands before its first subsection) and then its subsections, each a unit of its own. The units
 * cover the file's lines in order. `opening`: the file's start, up to its first section, which always stays.
 */
export type Unit = { n: number; from: number; to: number; level: number; heading: string; opening: boolean; intro: boolean; bytes: number; head: string }

const linesOf = (text: string) => text.split('\n').map(l => l.replace(/\r$/, ''))
const eolOf = (text: string) => (text.includes('\r\n') ? '\r\n' : '\n')
const squeeze = (lines: string[]) => lines.join('\n').replace(/\n{3,}/g, '\n\n')
const tokens = (bytes: number) => bytes / BYTES_PER_TOKEN
const base = (p: string) => p.slice(p.lastIndexOf('/') + 1)
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`

type Head = { line: number; level: number }

function headsOf(lines: string[]): Head[] {
  const out: Head[] = []
  let fence = false
  lines.forEach((l, i) => {
    if (isFence(l)) fence = !fence
    else if (!fence) {
      const m = /^(#{1,6})\s/.exec(l)
      if (m) out.push({ line: i + 1, level: m[1]!.length })
    }
  })
  return out
}

/** A topic file in units, each section split into its subsections only where it is over `limit` bytes. */
export function outline(text: string, limit: number): Unit[] {
  const lines = linesOf(text)
  const heads = headsOf(lines)
  const units: Unit[] = []
  const bytesIn = (from: number, to: number) => bytesOf(lines.slice(from - 1, to).join('\n') + '\n')
  const words = (from: number, to: number) => {
    const body = lines.slice(from - 1, to).filter(l => l.trim() && !/^#{1,6}\s/.test(l) && !/^\s*>/.test(l))
    return (body[0] ?? '').trim().replace(/\s+/g, ' ').slice(0, 70)
  }
  const add = (from: number, to: number, level: number, o: { opening?: boolean; intro?: boolean } = {}) => {
    if (to < from) return
    const heading = /^#{1,6}\s/.test(lines[from - 1] ?? '') ? (lines[from - 1] ?? '').trim() : ''
    units.push({ n: units.length + 1, from, to, level, heading, opening: !!o.opening, intro: !!o.intro, bytes: bytesIn(from, to), head: words(from, to) })
  }
  // A range that opens with heading `h` (or the file's start): whole where it fits, else its opening and its children.
  const take = (from: number, to: number, h: Head | null, opening: boolean) => {
    const inside = heads.filter(x => x.line > (h ? h.line : from - 1) && x.line <= to && (!h || x.level > h.level))
    if (!inside.length || bytesIn(from, to) <= limit) return add(from, to, h?.level ?? 0, { opening })
    const top = Math.min(...inside.map(x => x.level))
    const kids = inside.filter(x => x.level === top)
    add(from, kids[0]!.line - 1, h?.level ?? 0, { opening, intro: !opening })
    kids.forEach((k, i) => take(k.line, (kids[i + 1]?.line ?? to + 1) - 1, k, false))
  }
  // The file's start up to its first section is its opening: a level-1 title opens the whole file.
  const title = heads[0]?.level === 1 && heads.filter(x => x.level === 1).length === 1 ? heads[0] : null
  const first = heads.find(x => x.level > (title ? 1 : 0) && x.line > (title?.line ?? 0))
  if (!first) {
    add(1, lines.length, 0, { opening: true })
    return units
  }
  add(1, first.line - 1, 0, { opening: true })
  const top = Math.min(...heads.filter(x => x.line >= first.line).map(x => x.level))
  const kids = heads.filter(x => x.line >= first.line && x.level === top)
  kids.forEach((k, i) => take(k.line, (kids[i + 1]?.line ?? lines.length + 1) - 1, k, false))
  return units
}

// ---- the candidates and what is kept whole ----

/** A file kept whole by a plan (plan 36 §3.5): a candidate again once it grew by more than a tenth. */
export function keptWhole(kept: Kept[], file: string, bytes: number): Kept | undefined {
  const k = kept.find(x => keptKey(x) === keptKey({ kind: 'whole', a: { file, quote: '' } }))
  return k && bytes <= (k.bytes ?? 0) * 1.1 ? k : undefined
}

/** The topic files to plan: over their size limit and not kept whole; the largest first. */
export function candidates(oversized: Array<{ path: string; bytes: number }>, kept: Kept[]): Array<{ path: string; bytes: number }> {
  return oversized.filter(f => !keptWhole(kept, f.path, f.bytes)).sort((a, b) => b.bytes - a.bytes)
}

// ---- the model's task ----

export type TopicOutline = { file: string; bytes: number; units: Unit[]; /** Its measured read share, where enough sessions are recorded. */ read?: number }

const TOPIC_FORM = [
  '  "topics": [',
  '    { "file": "AI/FRONTEND.md", "files": [{ "path": "AI/FRONTEND_DIALOGS.md", "title": "Dialogs", "trigger": "changing a dialog or its buttons", "share": 0.3 }],',
  '      "targets": [{ "from": 4, "to": 6, "target": "AI/FRONTEND_DIALOGS.md" }], "map": "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." },',
  '    { "file": "AI/PLANS_ARCHIVE.md", "keep": "an archive of finished plans that no task reads" }',
  '  ]',
]

/**
 * The topic files' part of the plan's task (plan 36 §3.2): each candidate's outline, and what to answer. `alone`: no
 * core part asked, so the task opens and closes here.
 */
export function topicPrompt(o: { outlines: TopicOutline[]; limit: number; mapFile: string; alone: boolean; core?: { bytes: number; limit: number } }): string {
  const L: string[] = []
  if (o.alone) L.push(`Plan a split of this project's topic files over their ${o.limit / 1024} KB size limit. Change no file. A script moves the text word for word afterwards, once the user approves the plan.`, '')
  else L.push('', `## The topic files over their ${o.limit / 1024} KB size limit`, '', 'Add to the same JSON object the key `topics`, as below.', '')
  L.push(
    `Split each file below into new topic files of the same level: the core's map (\`${o.mapFile}\`) will name each new file in its parent's row, with when to read it beside the parent. Work from the outline; read a part of a file only where its heading does not say enough, never a whole file.`,
    '',
    '1. **Units.** Each file is listed in units: a section, or where a section is over the size limit, its opening part and its subsections. Give each unit that moves a new file (`targets`: ranges of unit numbers, `from` to `to`, each to one `target`); a unit you do not name stays. A moved unit\'s heading stays in its file with a pointer to the new file, so old references still lead to it. The file\'s opening, marked so, always stays.',
    '   - Keep what every reader of the file needs: its opening, the topic\'s common rules and terms. Move what a task needs only for one kind of work: one dialog, one feature, one module, the record of finished work.',
    `2. **New files.** A path in the file's folder, beginning with the file's own name, in the folder's naming style (\`AI/FRONTEND_DIALOGS.md\`); a short title; a \`trigger\`: before which tasks it must be read besides the file, by topic, in the knowledge base's language; and \`share\`: of the sessions that read the file, the share you expect to need this new file too (0 to 1). Few files, each of at least ${MIN_FILE / 1024} KB and under the size limit where its units allow.${o.core ? ` The core is ${kb(o.core.bytes)} of its ${o.core.limit / 1024} KB size limit, and every new file its map names adds to it on every request: prefer few, broad files to many narrow ones.` : ''}`,
    '3. **The map\'s sentence** (`map`): one sentence in the knowledge base\'s language, added to the file\'s row in the core\'s map, that names every new file of it with its trigger, as "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well, before a data grid `AI/FRONTEND_GRIDS.md`."',
    '4. **Kept whole** (`keep`, a reason, instead of files, targets and map): an archive no task reads, or one topic that does not divide. It is not proposed again until it grows by a tenth.',
    `5. **What a split leaves over the limit** (\`wholeAfter\`, a reason): add up the units' sizes. Where the file or one of its new files would still be over the ${o.limit / 1024} KB size limit after your split, move more units into more files, or say in \`wholeAfter\` why what stays over it is kept whole (one section with no subsection, read whole). The write then keeps it whole like a file under \`keep\`, so the next plan does not propose it again; without the reason the script refuses the answer.`,
    '',
  )
  if (o.alone) L.push('Answer with one JSON object of this form (the values are examples), one entry for each file below, and nothing else:', '```json', '{', ...TOPIC_FORM, '}', '```', '')
  else L.push('Its form, one entry for each file below (the values are examples):', '```json', ...TOPIC_FORM, '```', '')
  for (const t of o.outlines) {
    L.push(`### \`${t.file}\` (${kb(t.bytes)}${t.read !== undefined ? `; read by ${Math.round(t.read * 100)}% of the recorded sessions` : ''})`, '')
    for (const u of t.units) L.push(`[${u.n}] L${u.from}-${u.to} ${kb(u.bytes)}${u.bytes > o.limit ? ' (over the limit, no subsection)' : ''} ${u.opening ? '(the opening, stays)' : u.heading}${u.intro ? ' (its opening part; its subsections follow)' : ''}${u.head ? ` | ${u.head}` : ''}`)
    L.push('')
  }
  return L.join('\n')
}

// ---- the answer ----

export type TopicNewFile = { path: string; title: string; trigger: string; share: number }
export type TopicAnswer = {
  file: string
  keep?: string
  files: TopicNewFile[]
  targets: Array<{ from: number; to: number; target: string }>
  map: string
  /** Why what the split leaves over the size limit (the file or a new one) is kept whole (plan 36 §18.3). */
  wholeAfter?: string
}

const isStr = (x: unknown): x is string => typeof x === 'string' && x.trim() !== ''

/**
 * The topics part of the model's answer, or what is wrong with its form. `outlines`: the candidates as the task listed
 * them; `files`: the project's files, so that a new path is new.
 */
export function parseTopics(value: unknown, outlines: TopicOutline[], files: string[]): { answer?: TopicAnswer[]; errors: string[] } {
  const errors: string[] = []
  const err = (s: string) => errors.length < 20 && errors.push(s)
  const list = (value as { topics?: unknown } | null)?.topics
  if (!Array.isArray(list)) return { errors: ['topics: an array is expected, one entry for each file listed'] }
  const exist = new Set(files)
  const taken = new Set<string>()
  const out: TopicAnswer[] = []
  for (const t of outlines) {
    const i = list.findIndex(x => (x as { file?: unknown })?.file === t.file)
    const e = list[i] as Partial<TopicAnswer> | undefined
    if (!e) {
      err(`topics: no entry for ${t.file}`)
      continue
    }
    const at = `topics[${i}]`
    if (isStr(e.keep)) {
      out.push({ file: t.file, keep: e.keep, files: [], targets: [], map: '' })
      continue
    }
    if (!Array.isArray(e.files) || !e.files.length) {
      err(`${at}.files: the new files are expected (or "keep" with a reason)`)
      continue
    }
    const paths = new Set<string>()
    e.files.forEach((f, k) => {
      if (!f || !isStr(f.path) || !isStr(f.title) || !isStr(f.trigger) || typeof f.share !== 'number' || f.share < 0 || f.share > 1) return err(`${at}.files[${k}]: path, title and trigger are strings, share a number from 0 to 1`)
      if (!f.path.endsWith('.md') || dirOf(f.path) !== dirOf(t.file)) err(`${at}.files[${k}].path: ${f.path} is to be a Markdown file in ${dirOf(t.file) || 'the root'}/, beside ${t.file}`)
      if (exist.has(f.path) || taken.has(f.path)) err(`${at}.files[${k}].path: ${f.path} exists already; a new file is expected`)
      paths.add(f.path)
      taken.add(f.path)
    })
    if (!Array.isArray(e.targets) || !e.targets.length) err(`${at}.targets: the units that move are expected`)
    const used = new Set<string>()
    const seen = new Set<number>()
    for (const [k, r] of (Array.isArray(e.targets) ? e.targets : []).entries()) {
      if (!r || !Number.isInteger(r.from) || !Number.isInteger(r.to) || r.to < r.from || !isStr(r.target)) {
        err(`${at}.targets[${k}]: from and to are unit numbers (from ≤ to), target a new file`)
        continue
      }
      if (!paths.has(r.target)) err(`${at}.targets[${k}].target: ${r.target} is not one of this entry's new files`)
      for (let n = r.from; n <= r.to; n++) {
        const u = t.units[n - 1]
        if (!u) err(`${at}.targets[${k}]: unit ${n} is not in ${t.file}'s outline (1–${t.units.length})`)
        else if (u.opening) err(`${at}.targets[${k}]: unit ${n} is the file's opening, which stays`)
        else if (seen.has(n)) err(`${at}.targets[${k}]: unit ${n} is given a target twice`)
        seen.add(n)
      }
      used.add(r.target)
    }
    for (const p of paths) if (!used.has(p)) err(`${at}.files: ${p} gets no unit`)
    if (!isStr(e.map)) err(`${at}.map: the map's sentence is expected`)
    else for (const p of paths) if (!e.map.includes('`' + p + '`')) err(`${at}.map: it is to name \`${p}\` in backticks`)
    if (e.wholeAfter !== undefined && !isStr(e.wholeAfter)) err(`${at}.wholeAfter: a reason is expected, as a string`)
    out.push({ file: t.file, files: e.files as TopicNewFile[], targets: e.targets as TopicAnswer['targets'], map: e.map ?? '', ...(isStr(e.wholeAfter) ? { wholeAfter: e.wholeAfter } : {}) })
  }
  return errors.length ? { errors } : { answer: out, errors }
}

// ---- the plan ----

/** Where the core's map names a file: the line its sentence is added to (a list item's last line, or a table row). */
export type MapLine = { file: string; line: number; kind: 'list' | 'table' }

/** The map's row of a topic file in the core: the first table row or list item of a loaded file that names it. */
export function mapLine(texts: Map<string, string>, loaded: string[], path: string): MapLine | null {
  for (const file of loaded) {
    const lines = linesOf(texts.get(file) ?? '')
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i]!
      if (!l.includes('`' + path + '`') && !l.includes(`(${path})`)) continue
      if (/^\s*\|/.test(l)) return { file, line: i + 1, kind: 'table' }
      if (!/^\s*([-*+]|\d+[.)])\s/.test(l)) continue
      // a list item ends at its last continuation line
      let j = i
      while (j + 1 < lines.length && lines[j + 1]!.trim() !== '' && !/^\s*([-*+]|\d+[.)])\s|^#{1,6}\s|^\s*\|/.test(lines[j + 1]!)) j++
      return { file, line: j + 1, kind: 'list' }
    }
  }
  return null
}

/**
 * A line of the map with the sentence added: at a list item's end, or in a table row's last cell. Text that does not
 * end a sentence gets a full stop first: this repository's map row ended "… or running one headless" and read "headless
 * Before the optimizer read …" (the split of AI/kb-skills.md, 2026-12-01).
 */
export function withSentence(line: string, kind: MapLine['kind'], sentence: string): string {
  const closed = (s: string) => (/[.!?;:]$/.test(s) ? s : `${s}.`)
  return kind === 'table' ? line.replace(/^(.*\S)\s*\|\s*$/, (_, cell: string) => `${closed(cell)} ${sentence} |`) : `${closed(line.replace(/\s+$/, ''))} ${sentence}`
}

export type TopicPlan = {
  file: string
  bytes: number
  keep?: string
  files: Array<TopicNewFile & { bytes: number; units: number[] }>
  /** Unit number → new file. */
  target: Array<[number, string]>
  map: string
  at: MapLine | null
  /** The file after the split, in bytes, and what the map's sentence adds to the core. */
  after: number
  mapBytes: number
  read?: number
  /** The estimate a session, in tokens (plan 36 §3.4): only with a measured read share. */
  estimate?: { gain: number; cost: number; map: number; net: number; usd: number }
  /** Why it cannot be split as answered (no map row names it); then it is left as it is. */
  blocked?: string
  /** What the person should know: a new file small, or still over the limit with no reason given. */
  problems: string[]
  /** What the split leaves over the size limit, the file or a new one, with its size after it (plan 36 §18.3). */
  overAfter: Array<{ path: string; bytes: number }>
  /** Why those are kept whole: the write records them so, and no later plan proposes them until they grow by a tenth. */
  wholeAfter?: string
}

/** A new file's header and a stub's pointer, as written (to size the plan as the write will). */
function pointer(home: string, u: Unit, date: string): string {
  return `Moved word for word to \`${base(home)}\` on ${date}, under the same ${headingParts(u.heading)?.number ? 'number' : 'heading'}.`
}

function label(u: Unit): string {
  const h = headingParts(u.heading)
  return h?.number ?? `"${h?.title ?? u.heading}"`
}

const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : (xs[0] ?? ''))

function header(o: { title: string; trigger: string; parent: string; mapFile: string; moved: Unit[]; date: string }): string[] {
  const labels = o.moved.map(label)
  const numbered = o.moved.every(u => headingParts(u.heading)?.number)
  const what = numbered ? `${labels.length > 1 ? 'Sections' : 'Section'} ${and(labels)}` : `The section${labels.length > 1 ? 's' : ''} ${and(labels)}`
  return [
    `# ${o.title}`,
    '',
    `> Part of the project's knowledge base (the map is in \`${o.mapFile}\`). ${what} of \`${base(o.parent)}\`, moved here word for word on ${o.date} under ${labels.length > 1 ? 'their headings' : 'its heading'}; a section named below without a file is \`${base(o.parent)}\`'s. Read this file before ${o.trigger.replace(/\.$/, '')}.`,
    '',
  ]
}

/** The headings above a unit, outermost first, of level 2 and deeper: what a moved subsection keeps around it. */
function ancestors(heads: Head[], u: Unit): Head[] {
  const out: Head[] = []
  let lv = u.level
  for (let j = heads.length - 1; j >= 0; j--) {
    const h = heads[j]!
    if (h.line >= u.from || h.level >= lv) continue
    if (h.level < 2) break
    out.unshift(h)
    lv = h.level
  }
  return out
}

/**
 * The split of one topic file (plan 36 §3.3): its new text, with a moved unit's heading and a pointer under it in its
 * place; each new file, its header, then the moved units in their order under the headings above them; and the core's
 * file with the map's sentence. Each file keeps its line ends; a new one takes its parent's.
 */
export function splitTopic(o: {
  text: string
  file: string
  units: Unit[]
  plan: Pick<TopicPlan, 'files' | 'target' | 'map' | 'at'>
  core: string | undefined
  mapFile: string
  date: string
}): Map<string, string> {
  const lines = linesOf(o.text)
  const heads = headsOf(lines)
  const eol = eolOf(o.text)
  const target = new Map(o.plan.target)
  const keep: string[] = []
  const bodies = new Map<string, string[]>(o.plan.files.map(f => [f.path, []]))
  const moved = new Map<string, Unit[]>(o.plan.files.map(f => [f.path, []]))
  const shown = new Map<string, Set<number>>(o.plan.files.map(f => [f.path, new Set()]))
  for (const u of o.units) {
    const src = lines.slice(u.from - 1, u.to)
    const t = target.get(u.n)
    if (!t || u.opening) {
      keep.push(...src)
      continue
    }
    keep.push(src[0]!, '', pointer(t, u, o.date), '')
    const dest = bodies.get(t)!
    const seen = shown.get(t)!
    for (const h of ancestors(heads, u)) if (!seen.has(h.line)) {
      dest.push(lines[h.line - 1]!, '')
      seen.add(h.line)
    }
    // every moved unit is named in the header: a section's opening part may go elsewhere than its subsections
    moved.get(t)!.push(u)
    dest.push(...src, '')
    seen.add(u.from)
  }
  const out = new Map<string, string>()
  out.set(o.file, squeeze(keep).replace(/\s+$/, '').split('\n').join(eol) + eol)
  // a new file takes its parent's line ends, and its byte order mark where it has one
  const bom = o.text.startsWith('﻿') ? '﻿' : ''
  for (const f of o.plan.files) {
    const text = [...header({ title: f.title, trigger: f.trigger, parent: o.file, mapFile: o.mapFile, moved: moved.get(f.path)!, date: o.date }), ...bodies.get(f.path)!]
    out.set(f.path, bom + squeeze(text).replace(/\s+$/, '').split('\n').join(eol) + eol)
  }
  if (o.plan.at && o.core !== undefined) {
    const cl = linesOf(o.core)
    cl[o.plan.at.line - 1] = withSentence(cl[o.plan.at.line - 1] ?? '', o.plan.at.kind, o.plan.map)
    out.set(o.plan.at.file, cl.join(eolOf(o.core)))
  }
  return out
}

/**
 * One file's plan from the model's entry (plan 36 §3.4): the new files' sizes, the file after, the map's sentence and
 * where it goes, and the estimate where the file's reads were measured. A problem (no map row names it) keeps it whole.
 */
export function topicPlan(o: { outline: TopicOutline; answer: TopicAnswer; texts: Map<string, string>; loaded: string[]; mapFile: string; limit: number; work: Work; date: string }): TopicPlan {
  const { outline: t, answer: a } = o
  const plan: TopicPlan = { file: t.file, bytes: t.bytes, files: [], target: [], map: a.map, at: null, after: t.bytes, mapBytes: 0, ...(t.read !== undefined ? { read: t.read } : {}), problems: [], overAfter: [] }
  if (a.keep) return { ...plan, keep: a.keep }
  const target: Array<[number, string]> = []
  for (const r of a.targets) for (let n = r.from; n <= r.to; n++) target.push([n, r.target])
  plan.target = target
  plan.files = a.files.map(f => ({ ...f, bytes: 0, units: target.filter(([, p]) => p === f.path).map(([n]) => n) }))
  plan.at = mapLine(o.texts, o.loaded, t.file)
  if (!plan.at) plan.blocked = `no row of the core's map names \`${t.file}\`, so its new files would have no trigger`
  const out = splitTopic({ text: o.texts.get(t.file) ?? '', file: t.file, units: t.units, plan, core: plan.at ? o.texts.get(plan.at.file) : undefined, mapFile: o.mapFile, date: o.date })
  plan.after = bytesOf(out.get(t.file) ?? '')
  if (plan.after > o.limit) plan.overAfter.push({ path: t.file, bytes: plan.after })
  for (const f of plan.files) {
    f.bytes = bytesOf(out.get(f.path) ?? '')
    if (f.bytes < MIN_FILE) plan.problems.push(`\`${f.path}\` would be ${kb(f.bytes)}, under the ${MIN_FILE / 1024} KB a new file should have`)
    if (f.bytes > o.limit) plan.overAfter.push({ path: f.path, bytes: f.bytes })
  }
  if (plan.overAfter.length && a.wholeAfter) plan.wholeAfter = a.wholeAfter
  else for (const x of plan.overAfter) plan.problems.push(`\`${x.path}\` would be ${kb(x.bytes)}, still over the ${o.limit / 1024} KB size limit`)
  plan.mapBytes = plan.at ? bytesOf(' ' + a.map) : 0
  if (t.read !== undefined) {
    // A session that reads the file keeps out what it does not need for the rest of its requests (half of them, a
    // typical read's place), and pays TURN turns for each new file it reads; the map's sentence costs every request.
    const R = o.work.requests
    const gain = t.read * plan.files.reduce((s, f) => s + (1 - f.share) * tokens(f.bytes) * (R / 2), 0)
    const cost = t.read * plan.files.reduce((s, f) => s + f.share * TURN * o.work.ctx, 0)
    const map = tokens(plan.mapBytes) * R
    const net = gain - cost - map
    plan.estimate = { gain, cost, map, net, usd: net * price(o.work.model).r }
  }
  return plan
}

/** Whether a plan splits the file: new files, and no problem that keeps it whole. */
export const splits = (p: TopicPlan) => !p.keep && !p.blocked && p.files.length > 0

/**
 * A split that leaves a file over the size limit with no reason to keep it whole (plan 36 §18.3): an error of the
 * answer's form, so the model divides further or says why, once. Unanswered, the next check would light `► plan` again
 * for the same file, and the plan would take two rounds or more (the live check of 2026-12-01).
 */
export function afterErrors(plans: TopicPlan[], limit: number): string[] {
  return plans
    .filter(p => splits(p) && p.overAfter.length && !p.wholeAfter)
    .map(p => `topics (${p.file}).wholeAfter: ${p.overAfter.map(x => `\`${x.path}\` would be ${kb(x.bytes)}`).join(', ')} after this split, over the ${limit / 1024} KB size limit: move more of its units into new files, or say in "wholeAfter" why it is kept whole`)
}

// ---- the report ----

const sk = (x: number) => `${x >= 0 ? '+' : '−'}${Math.round(Math.abs(x) / 1000)}k`
const dollars = (x: number) => `${x >= 0 ? '+' : '−'}$${Math.abs(x).toFixed(2)}`

/**
 * What Claude Code's Read tool returns at most in one call, in tokens. A file larger than this is never in a session's
 * context whole, so what its split keeps out is an upper bound (the second project's 657 KB file, plan 36 §15).
 */
export const READ_TOKENS = 25000

/** The topic files' part of the plan's report (plan 36 §3.5): numbered from `first`, and the lines for each. */
export function topicLines(plans: TopicPlan[], o: { first: number; limit: number }): { md: string[]; items: string[] } {
  const items: string[] = []
  const md: string[] = ['## The topic files over their size limit', '', `Each is split word for word: a moved section's heading stays with a pointer to its new file, and the core's map names each new file in the file's row. The size limit (${o.limit / 1024} KB) decides what is proposed; the estimate only informs. It counts tokens summed over a session's requests (a text in the context is paid again on every request), averaged over the recorded sessions, and prices them at the cache-read price of the session's model.`, '']
  plans.forEach((p, i) => {
    const n = o.first + i
    if (p.keep) {
      items.push(`${n}. \`${p.file}\` ${kb(p.bytes)}: kept whole, ${p.keep}.`)
      return
    }
    if (!splits(p)) {
      items.push(`${n}. \`${p.file}\` ${kb(p.bytes)}: left as it is, ${p.blocked ?? 'no new file'}.`)
      return
    }
    const upper = p.estimate && p.estimate.net >= 0 && tokens(p.bytes) > READ_TOKENS ? 'at most ' : ''
    const est = p.estimate ? `; estimated ${upper}${sk(p.estimate.net)} tokens a session (${dollars(p.estimate.usd)})${p.estimate.net < 0 ? ', which does not pay in tokens: proposed for the size limit' : ''}` : ''
    const whole = p.wholeAfter ? `; then kept whole: ${p.overAfter.map(x => `\`${x.path}\` ${kb(x.bytes)}`).join(', ')}, ${p.wholeAfter.replace(/\.$/, '')}` : ''
    items.push(`${n}. \`${p.file}\` ${kb(p.bytes)} → ${kb(p.after)}, ${p.files.length} new file(s)${est}${whole}.`)
    md.push(`### ${n}. \`${p.file}\``, '', '| New file | Size | Units | Readers of the file who need it | Read it before |', '|---|---|---|---|---|')
    for (const f of p.files) md.push(`| \`${f.path}\` | ${kb(f.bytes)} | ${f.units.join(', ')} | ${Math.round(f.share * 100)}% (the model's estimate) | ${f.trigger.replace(/\|/g, '\\|')} |`)
    md.push('', `- **The file:** ${kb(p.bytes)} → ${kb(p.after)}.`)
    md.push(`- **The core's map** (\`${p.at!.file}\`:${p.at!.line}) gains: "${p.map}" (${p.mapBytes} B on every request).`)
    if (p.estimate) md.push(`- **The estimate a session:** ${p.read !== undefined ? `read by ${Math.round(p.read * 100)}% of the sessions; ` : ''}${sk(p.estimate.gain)} tokens kept out, ${sk(-p.estimate.cost)} for the new files' reads (${TURN} turns each), ${sk(-p.estimate.map)} for the map's sentence: ${sk(p.estimate.net)} net, ${dollars(p.estimate.usd)}.${tokens(p.bytes) > READ_TOKENS ? ` The file is more than the Read tool returns at once (about ${READ_TOKENS / 1000}k tokens), so no session held it whole: what is kept out is an upper bound.` : ''}`)
    else md.push('- **The estimate:** not made, fewer than 10 recorded sessions read files here.')
    if (p.wholeAfter) md.push(`- **Kept whole after it:** ${p.overAfter.map(x => `\`${x.path}\` ${kb(x.bytes)}`).join(', ')}, over the size limit: ${p.wholeAfter.replace(/\.$/, '')}. The write records ${p.overAfter.length > 1 ? 'them' : 'it'}, so no plan proposes ${p.overAfter.length > 1 ? 'them' : 'it'} again until ${p.overAfter.length > 1 ? 'they grow' : 'it grows'} by a tenth.`)
    for (const x of p.problems) md.push(`- ▲ ${x}.`)
    md.push('')
  })
  return { md, items }
}
