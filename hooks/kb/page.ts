// The pane's knowledge base page (plan 22 §3): what it shows of the project's knowledge base, read through the same
// host as the skills' code, without walking the project. It reads the instruction files Claude Code loads, lists the
// folders they name Markdown files in (and `.claude/`, `AI/`, `AI/.kb/`), and reads the topic files, the policy, the
// state and what the skills leave for the pane: the last check's summary, the learning's log and harvest marks. Dead
// references are not counted live: the last check's report names them. It writes nothing, but for one line the
// person switches from the page: the learning's mode in the policy (`withLearnMode`).
import type { KbFacts, KbMissing } from '../../types'
import type { Summary } from './check'
import type { Entry, Host, Snapshot } from './files'
import { ROOTS, STATE, imports, stateFiles, topicFiles } from './files'
import { KEPT, keptOf } from './kept'
import { LEARN_LOG, POLICY } from './guard'
import { learnMode } from './learn'
import type { LearnMode } from './learn'
import { change, size } from './measure'
import type { Limits } from './limits'
import { DEFAULT_LIMITS, limitsOf } from './limits'
import { survey } from './survey'
import { keptWhole } from './topics'
import { dirOf, norm, sha256, spans } from './text'

/** The file calls the page's host stands on: the mod's `$.fs` (its paths relative to the working directory). */
export type FsLike = {
  read(path: string): Promise<string>
  readRange(path: string, offset: number, length: number): Promise<string>
  size(path: string): Promise<number>
  list(dir: string): Promise<Entry[]>
}

/** What `$.fs` reads at once: a larger file is read in ranges this long (plan 22 §3). */
export const READ_MAX = 4 * 1024 * 1024

/**
 * The mod's host over `$.fs` (plan 22 §3): a file that is not there, or cannot be read, is none; one over 4 MiB is
 * read in ranges. A range that cuts a character gives U+FFFD at that edge, which a knowledge-base file over 4 MiB can
 * bear (a rare case).
 */
export function fsHost(fs: FsLike): Host {
  return {
    read: async path => {
      try {
        return await fs.read(path)
      } catch {
        const total = await fs.size(path).catch(() => undefined)
        if (total === undefined || total <= READ_MAX) return undefined
        const parts: string[] = []
        for (let at = 0; at < total; at += READ_MAX) {
          const part = await fs.readRange(path, at, Math.min(READ_MAX, total - at)).catch(() => undefined)
          if (part === undefined) return undefined
          parts.push(part)
        }
        return parts.join('')
      }
    },
    list: async dir => (await fs.list(dir === '' ? '.' : dir)).map(e => ({ name: e.name, kind: e.kind })),
  }
}

/** What the check leaves for the pane (plan 20 §4). */
export const CHECK_LATEST = 'AI/.kb/check-latest.json'
/** What the optimizer leaves for the pane (plan 32): its last step. */
export const OPTIMIZE_LATEST = 'AI/.kb/optimize-latest.json'
/** How far each session was harvested (plan 21 §4): the learning writes it at its end, a proposing one too. */
export const LEARN_STATE = 'AI/.kb/learn-state.json'
/** At most this many folders the core names Markdown files in are listed: a core that names many is read in part. */
const MAX_DIRS = 12

/**
 * The page's snapshot: the files the instruction files load, the topic files and what the page shows, from listing
 * the root, `.claude/`, `AI/`, `AI/.kb/` and the folders the core names Markdown files in, never the whole project.
 */
export async function glimpse(host: Host): Promise<Snapshot> {
  const texts = new Map<string, string>()
  const read = async (path: string): Promise<string | undefined> => {
    if (texts.has(path)) return texts.get(path)
    const text = await host.read(path).catch(() => undefined)
    if (text !== undefined) texts.set(path, text)
    return text
  }
  const listed = new Map<string, Entry[]>()
  const files = new Set<string>()
  const list = async (dir: string): Promise<Entry[]> => {
    let entries = listed.get(dir)
    if (!entries) {
      entries = await host.list(dir).catch(() => [] as Entry[])
      listed.set(dir, entries)
      for (const e of entries) if (e.kind === 'file') files.add(dir ? `${dir}/${e.name}` : e.name)
    }
    return entries
  }
  const hasDir = (entries: Entry[], name: string) => entries.some(e => e.name === name && e.kind === 'dir')
  const root = await list('')
  if (hasDir(root, '.claude')) await list('.claude')
  if (hasDir(root, 'AI') && hasDir(await list('AI'), '.kb')) await list('AI/.kb')
  // What Claude Code loads: the root's instruction files and their imports, as `gather` follows them.
  const loaded: string[] = []
  const visit = async (path: string, depth: number) => {
    if (loaded.includes(path) || depth > 5) return
    const text = await read(path)
    if (text === undefined) return
    loaded.push(path)
    files.add(path)
    for (const ref of imports(text)) await visit(norm(dirOf(path) + '/' + ref), depth + 1)
  }
  for (const r of ROOTS) await visit(r, 0)
  if (loaded.length === 0 && (await read('AGENTS.md')) !== undefined) {
    loaded.push('AGENTS.md')
    files.add('AGENTS.md')
  }
  // The folders the core names Markdown files in: where its topic files are.
  const dirs = new Set<string>()
  for (const f of loaded) {
    for (const { span } of spans(texts.get(f) ?? '')) {
      const p = norm(span)
      if (p.endsWith('.md') && !/^[~/]|^[a-z]:/i.test(span.trim())) dirs.add(dirOf(p))
    }
  }
  for (const d of [...dirs].slice(0, MAX_DIRS)) await list(d)
  const all = [...files].sort()
  for (const f of topicFiles(all, loaded, texts)) await read(f)
  for (const f of ['.gitignore', STATE, POLICY, CHECK_LATEST, OPTIMIZE_LATEST, LEARN_STATE, LEARN_LOG, KEPT]) if (files.has(f)) await read(f)
  for (const p of Object.keys(stateFiles(texts.get(STATE)))) await read(p)
  const hashes = new Map<string, string>()
  for (const [path, text] of texts) hashes.set(path, await sha256(text))
  return { files: all, loaded, topics: topicFiles(all, loaded, texts), texts, hashes }
}

/** The last check's summary, when the file holds one of this version. */
export function summaryOf(raw: string | undefined): Summary | undefined {
  if (raw === undefined) return undefined
  try {
    const s = JSON.parse(raw) as Partial<Summary>
    return s.kind === 'forge-kb-check' && s.version === 1 && typeof s.at === 'string' && typeof s.verdict === 'string' ? (s as Summary) : undefined
  } catch {
    return undefined
  }
}

/** The optimizer's last step, when the file holds one of this version (plan 32). */
export function optimizeOf(raw: string | undefined): KbFacts['optimize'] {
  if (raw === undefined) return undefined
  try {
    const s = JSON.parse(raw) as { kind?: unknown; version?: unknown; at?: unknown; step?: unknown } & Record<string, unknown>
    if (s.kind !== 'forge-kb-optimize' || s.version !== 1 || typeof s.at !== 'string' || typeof s.step !== 'string') return undefined
    if (!['plan', 'write', 'tidy', 'tidy-write', 'full-wait'].includes(s.step)) return undefined
    const at = Date.parse(s.at)
    const num = (k: string) => (typeof s[k] === 'number' ? { [k]: s[k] as number } : {})
    const wait = s['wait'] as { bytes?: unknown; low?: unknown; high?: unknown } | undefined
    return {
      at: Number.isFinite(at) ? at : 0,
      step: s.step as NonNullable<KbFacts['optimize']>['step'],
      ...(s['verdict'] === 'split' || s['verdict'] === 'keep' ? { verdict: s['verdict'] } : {}),
      ...num('coreBefore'), ...num('coreAfter'), ...num('ratio'), ...num('edits'), ...num('applied'),
      // plan 36: the topic files a plan or its write splits, the findings a tidy keeps, the contradictions it left
      ...num('topics'), ...num('files'), ...num('kept'), ...num('contradictions'),
      ...(s['full'] === true ? { full: true } : {}),
      ...(s['learning'] === true ? { learning: true as const } : {}),
      ...(wait && typeof wait.bytes === 'number' && typeof wait.low === 'number' && typeof wait.high === 'number' ? { wait: { bytes: wait.bytes, low: wait.low, high: wait.high } } : {}),
    }
  } catch {
    return undefined
  }
}

/** The newest section of the learning's log (`## 2026-03-02 14:05: the task`, newest first): when, in local time, and how many entries. */
export function newestLog(text: string | undefined): { at: number; entries: number } | undefined {
  const lines = (text ?? '').split('\n').map(l => l.replace(/\r$/, ''))
  const at = lines.findIndex(l => /^##\s+\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}/.test(l))
  if (at < 0) return undefined
  const m = /^##\s+(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})/.exec(lines[at]!)!
  const when = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])).getTime()
  let entries = 0
  for (const l of lines.slice(at + 1)) {
    if (/^##\s/.test(l)) break
    if (/^[-*]\s/.test(l)) entries++
  }
  return { at: when, entries }
}

/** The newest harvest the learning recorded (any session's), from `learn-state.json`. */
export function lastHarvest(raw: string | undefined): number | undefined {
  try {
    const sessions = (JSON.parse(raw ?? '{}') as { sessions?: Record<string, { at?: unknown }> }).sessions ?? {}
    const times = Object.values(sessions)
      .map(s => (typeof s.at === 'string' ? Date.parse(s.at) : NaN))
      .filter(t => Number.isFinite(t))
    return times.length ? Math.max(...times) : undefined
  } catch {
    return undefined
  }
}

/** What the frame lacks, as codes the page words in its language: the survey's `missing`, item by item. */
function missingOf(v: ReturnType<typeof survey>, core: string): KbMissing[] {
  const out: KbMissing[] = []
  if (v.case !== 'none') {
    if (v.agents === null) out.push('core')
    else if (!v.agents.loaded) out.push('import')
    // A core with its policy but no topic file yet is set up: an existing core's init adds the rules beside it and
    // leaves the splitting to the optimizer (live check, plan 32 §15); the learning rule is no condition (plan 37).
    if (v.topics.length === 0 && !(v.policy && core.includes(POLICY))) out.push('map')
    if (!v.policy) out.push('policy')
    else if (!core.includes(POLICY)) out.push('policyNamed')
    if (!v.learningRule) out.push('learningRule')
    if (v.limitsLine === false) out.push('limits')
    if (v.unmapped.length) out.push('unmapped')
  }
  if (!v.kbIgnored) out.push('ignored')
  return out
}

/** A short hash of a text, where there is one: a change of it says a skill's run finished. */
function mark(s: Snapshot, path: string): string | undefined {
  return s.hashes.get(path)?.slice(0, 12)
}

/**
 * The page's facts. `live` false (the `kbCheck` option `off`): the sizes and the changes are not counted, the last
 * check's summary gives what it holds.
 */
export async function kbPage(host: Host, o: { live: boolean } = { live: true }): Promise<KbFacts> {
  const s = await glimpse(host)
  const v = survey(s)
  const summary = summaryOf(s.texts.get(CHECK_LATEST))
  const coreText = s.loaded.map(p => s.texts.get(p) ?? '').join('\n')
  const topicSize = size(s, v.topics)
  const folders = [...new Set(v.topics.map(dirOf))]
  const policy = s.texts.get(POLICY)
  const ch = o.live ? change(s) : null
  const log = newestLog(s.texts.get(LEARN_LOG))
  const harvested = lastHarvest(s.texts.get(LEARN_STATE))
  const mode = learnMode(policy)
  // The project's own size limits (plan 28): its policy's line, else the defaults.
  const limits = limitsOf(policy)
  const state = [...new Set([...s.loaded, ...v.topics, POLICY])]
    .sort()
    .map(p => `${p}:${s.hashes.get(p) ?? '-'}`)
    .join('\n')
  const saving = summary?.saving
  // A file a plan kept whole is no trouble until it grows by a tenth (plan 36 §3.5), as in the check's report.
  const kept = keptOf(s.texts.get(KEPT))
  const over = topicSize.files.filter(f => f.bytes > limits.topic && !keptWhole(kept, f.path, f.bytes)).length
  const facts: KbFacts = {
    case: v.case,
    live: o.live,
    core: o.live
      ? { files: [...s.loaded], bytes: v.coreBytes, tokens: v.coreTokens }
      : { files: [...s.loaded], ...(summary ? { bytes: summary.bytes, tokens: summary.tokens } : {}) },
    topics: o.live
      ? { count: v.topics.length, bytes: topicSize.bytes, ...(folders.length === 1 ? { folder: folders[0] } : {}), over }
      : summary
        ? { count: summary.topicFiles, bytes: summary.topicBytes, over: summary.oversized, ...(folders.length === 1 ? { folder: folders[0] } : {}) }
        : {},
    learn: {
      ...(mode ? { mode } : {}),
      policy: policy !== undefined,
      ...(log ? { last: log } : {}),
      ...(harvested !== undefined ? { harvested } : {}),
    },
    limits,
    missing: missingOf(v, coreText),
    hash: (await sha256(state)).slice(0, 16),
    marks: {
      ...(mark(s, CHECK_LATEST) ? { check: mark(s, CHECK_LATEST) } : {}),
      ...(mark(s, LEARN_STATE) ? { learn: mark(s, LEARN_STATE) } : {}),
      ...(mark(s, STATE) ? { state: mark(s, STATE) } : {}),
      ...(mark(s, OPTIMIZE_LATEST) ? { optimize: mark(s, OPTIMIZE_LATEST) } : {}),
    },
  }
  const optimize = optimizeOf(s.texts.get(OPTIMIZE_LATEST))
  if (optimize) facts.optimize = optimize
  if (summary) {
    const at = Date.parse(summary.at)
    facts.check = {
      at: Number.isFinite(at) ? at : 0,
      verdict: summary.verdict,
      byHand: summary.byHand === true,
      further: summary.further === true,
      ...(summary.over === true ? { over: true as const, ...(typeof summary.raiseTo === 'number' ? { raiseTo: summary.raiseTo } : {}) } : {}),
      mode: summary.mode === 'thorough' ? 'thorough' : 'quick',
      ...(saving && saving.kind === 'replay' && saving.share !== null
        ? { saving: { share: saving.share, ...(saving.net !== null ? { net: saving.net } : {}) } }
        : saving && saving.kind === 'no-work' && saving.delta > 0
          ? { saving: { tokens: saving.delta } }
          : {}),
      ...(summary.rules && typeof summary.rules.watched === 'number' && summary.rules.watched > 0
        ? { rules: { watched: summary.rules.watched, contradicted: typeof summary.rules.contradicted === 'number' ? summary.rules.contradicted : 0 } }
        : {}),
      ...(typeof summary.contradictions === 'number' && summary.contradictions > 0
        ? {
            contradictions: summary.contradictions,
            others: [summary.verbatim, summary.repeats, summary.stale, summary.dead, summary.drift].reduce((n: number, x) => n + (typeof x === 'number' ? x : 0), 0),
            ...(summary.learning === true ? { learning: true as const } : {}),
          }
        : {}),
      report: summary.report,
    }
  }
  if (ch) facts.changed = { files: ch.files.filter(f => f.edited).map(f => f.path), added: ch.added, appended: ch.appended.map(a => a.heading.replace(/^#+\s*/, '')) }
  return facts
}

/**
 * What the page marks with a yellow `▲` (plan 22 §5): the core or a topic file over its size limit (the project's own,
 * plan 28; a file a plan kept whole aside, plan 36), a new section at the core's end, a verdict but "leave it".
 */
export type KbTrouble = 'core' | 'topics' | 'appended' | 'verdict'

/**
 * Whether kept facts were counted the other way than the `kbCheck` option says now: a change of it reloads the plugin
 * with the page open, and its facts, kept in `$.state`, are read again (plan 24, the live check's point 8).
 */
export function countedOtherwise(f: KbFacts | undefined, live: boolean): boolean {
  return f !== undefined && f.live !== live
}

export function troubles(f: KbFacts | undefined): KbTrouble[] {
  if (!f) return []
  const out: KbTrouble[] = []
  if ((f.core.bytes ?? 0) > limitsOfFacts(f).core) out.push('core')
  if ((f.topics.over ?? 0) > 0) out.push('topics')
  if ((f.changed?.appended.length ?? 0) > 0) out.push('appended')
  if (f.check && f.check.verdict !== 'leave' && !actedOn(f)) out.push('verdict')
  return out
}

/**
 * The last check's verdict carried out (plan 32 §15, the user's decision of 2026-11-28): the optimizer wrote what it
 * asked for after it, the split for "split it", a list of edits for "tidy it". A plan that said keep it, edits still to
 * approve, or the other step leave the verdict open; so does a contradiction, which only the person settles (plan 36
 * §4.3).
 */
export function actedOn(f: KbFacts | undefined): boolean {
  const c = f?.check
  const o = f?.optimize
  if (!c || !o || o.at < c.at || (c.contradictions ?? 0) > 0) return false
  return (c.verdict === 'split' && o.step === 'write') || (c.verdict === 'tidy' && o.step === 'tidy-write')
}

/**
 * The policy with the learning's mode switched (plan 22 §2.5): only the highlighted value of the line that sets it
 * ("This project's setting is **writes on its own**") changes. Undefined where no such line is recognized (another
 * language, no setting): the page then only says where it is set.
 */
export function withLearnMode(policy: string, mode: LearnMode): string | undefined {
  if (learnMode(policy) === undefined) return undefined
  const lines = policy.split('\n')
  const at = lines.findIndex(l => /setting is \*\*[^*]+\*\*/i.test(l) && learnMode(l) !== undefined)
  if (at < 0) return undefined
  const word = mode === 'writes' ? 'writes on its own' : 'proposes first'
  lines[at] = lines[at]!.replace(/(setting is \*\*)[^*]+(\*\*)/i, `$1${word}$2`)
  return lines.join('\n')
}

/**
 * A project path under the project's root: `$.fs` reads a relative path under the session's working directory, which
 * follows the shell's `cd`, so a skill that stood in `AI/` made the page read `AI/CLAUDE.md` and show no knowledge base
 * (the live case of 2026-12-01). An absolute path stays; no root known, the path stays as given.
 */
export function projectPath(root: string, path: string): string {
  if (/^([a-z]:)?[\\/]/i.test(path) || root === '') return path
  const rel = path.replace(/^\.(?:[\\/]|$)/, '')
  const base = root.replace(/[\\/]+$/, '')
  // The root itself: a drive's or the file system's root keeps its slash (`C:` alone is the drive's current folder).
  if (rel === '') return /^([a-z]:)?$/i.test(base) ? `${base}/` : base
  return `${base}/${rel}`
}

/**
 * Whether a file a tool writes belongs to the knowledge base (plan 22 §5): the instruction files at the project's
 * root and the topic files under `AI/`. `cwd` is the project's root; a path outside it is none.
 */
export function isKbFile(path: string, cwd: string): boolean {
  const p = path.replace(/\\/g, '/')
  // The folder with one slash at its end: `/` where the project is the file system's root; none where unknown.
  const root = cwd === '' ? '' : cwd.replace(/\\/g, '/').replace(/\/+$/, '') + '/'
  let rel = p
  if (root !== '' && p.toLowerCase().startsWith(root.toLowerCase())) rel = p.slice(root.length)
  else if (/^([a-z]:)?\//i.test(p)) return false
  rel = norm(rel)
  return ['CLAUDE.md', 'AGENTS.md', '.claude/CLAUDE.md', 'CLAUDE.local.md'].includes(rel) || /^AI\/[^/]+\.md$/.test(rel)
}

/** The facts' size limits (plan 28); facts kept in `$.state` from before it have none: the defaults. */
export function limitsOfFacts(f: KbFacts | undefined): Limits {
  return f?.limits ?? DEFAULT_LIMITS
}
