// Rule evidence (plan 33 §7): a detector watches whether a knowledge-base rule about a command or the environment
// holds in the project's sessions. The learning writes one beside such a rule (`learn detect`); the check counts, in
// the newest interactive sessions, how often each came up, held, or was contradicted. Pure: the caller reads the
// transcripts and hands in their lines; nothing leaves the machine, and only counts reach a report.

/** Where the detectors live: local, beside the other tools' state. */
export const DETECTORS = 'AI/.kb/detectors.json'
/** A detector's pattern is at most this long, and its rule's quote at most QUOTE_CHARS. */
export const REGEX_MAX = 200
export const QUOTE_CHARS = 80
/** A detector is taken only where its `confirm` held in at least this many sessions; those sessions are its `cites`. */
export const MIN_CITES = 2
/** Of them, the newest this many are kept, enough to find the evidence again. */
export const CITES_KEPT = 5
/** The check counts the newest this many interactive sessions; a finding needs at least EVIDENCE_MIN of them. */
export const WINDOW = 30
export const EVIDENCE_MIN = 10
/** A command's output is kept to this many characters; a detector may spend this long on one session. */
export const OUTPUT_CHARS = 4000
export const SESSION_BUDGET_MS = 250

export type Detector = {
  id: string
  /** The knowledge-base file that holds the rule, and the rule's first words, as they stand there. */
  file: string
  quote: string
  /** On the commands: when the rule matters. */
  scope: string
  /** On a relevant command and its output: when the rule held. */
  confirm: string
  /**
   * On a relevant command and its output: when the rule did not hold (the way it warns against worked); the failure that
   * taught the rule confirms it. The one field that may change later.
   */
  contradict?: string
  /** The sessions its `confirm` held in when it was taken (set by the script, never by the model). */
  cites: string[]
  /** When it was taken, ISO 8601. */
  added: string
}

/** A shell command of a session's main thread and what it printed. */
export type ShellCall = { command: string; output: string }
export type ShellSession = { id: string; entrypoint?: string; start: string; calls: ShellCall[] }

/** A pattern a group's quantifier repeats while something inside it repeats too (`(a+)+`): it can run for ever. */
const NESTED = /\((?:[^()\\]|\\.)*[+*}](?:[^()\\]|\\.)*\)\s*[+*{]/

/** Why a detector's pattern cannot be taken; none where it can. */
export function regexProblem(src: unknown): string | undefined {
  if (typeof src !== 'string' || !src) return 'missing'
  if (src.length > REGEX_MAX) return `longer than ${REGEX_MAX} characters`
  if (NESTED.test(src)) return 'a repeated group with a repeat inside: it can take for ever'
  try {
    new RegExp(src, 'i')
  } catch (e) {
    return `does not compile (${String((e as Error).message)})`
  }
  return undefined
}

const SHELLS = new Set(['Bash', 'PowerShell'])
type Block = { type?: string; id?: string; name?: string; input?: Record<string, unknown>; tool_use_id?: string; content?: unknown; text?: string }
type Line = { type?: string; timestamp?: string; entrypoint?: string; isSidechain?: boolean; message?: { content?: unknown } }

const textOf = (content: unknown): string =>
  typeof content === 'string'
    ? content
    : Array.isArray(content)
      ? (content as Block[])
          .filter(b => b && b.type === 'text' && typeof b.text === 'string')
          .map(b => b.text)
          .join('\n')
      : ''

/** Reads a session's transcript line by line: its main thread's shell commands with their output, cut to OUTPUT_CHARS. */
export function shellReader(): { line(text: string): void; done(): Omit<ShellSession, 'id'> } {
  let entrypoint: string | undefined
  let start = ''
  const calls: ShellCall[] = []
  const open = new Map<string, ShellCall>()
  return {
    line(text) {
      const tool = text.includes('"tool_use"')
      const result = text.includes('"tool_result"')
      if (!tool && !result && (entrypoint !== undefined || !text.includes('"entrypoint"'))) return
      let d: Line
      try {
        d = JSON.parse(text) as Line
      } catch {
        return
      }
      if (!d || typeof d !== 'object') return
      entrypoint ??= d.entrypoint || undefined
      if (!start && d.timestamp) start = d.timestamp
      if (d.isSidechain || !Array.isArray(d.message?.content)) return
      for (const b of d.message!.content as Block[]) {
        if (!b) continue
        if (d.type === 'assistant' && b.type === 'tool_use' && b.id && SHELLS.has(b.name ?? '') && typeof b.input?.['command'] === 'string') {
          const call = { command: b.input['command'] as string, output: '' }
          open.set(b.id, call)
          calls.push(call)
        } else if (d.type === 'user' && b.type === 'tool_result' && b.tool_use_id) {
          const call = open.get(b.tool_use_id)
          if (!call) continue
          open.delete(b.tool_use_id)
          call.output = textOf(b.content).slice(0, OUTPUT_CHARS)
        }
      }
    },
    done() {
      return { entrypoint, start, calls }
    },
  }
}

/** What a session showed of a detector: whether the rule came up, held, was contradicted; or took too long to tell. */
export type Seen = { relevant: boolean; confirmed: boolean; contradicted: boolean; slow: boolean }

/** A detector over one session's commands, within SESSION_BUDGET_MS (a pattern that takes longer is left, `slow`). */
export function seenIn(d: Pick<Detector, 'scope' | 'confirm' | 'contradict'>, calls: readonly ShellCall[], budgetMs = SESSION_BUDGET_MS, now: () => number = Date.now): Seen {
  const scope = new RegExp(d.scope, 'i')
  const confirm = new RegExp(d.confirm, 'i')
  const contradict = d.contradict ? new RegExp(d.contradict, 'i') : undefined
  const seen: Seen = { relevant: false, confirmed: false, contradicted: false, slow: false }
  const from = now()
  for (const c of calls) {
    if (now() - from > budgetMs) return { ...seen, slow: true }
    if (!scope.test(c.command)) continue
    seen.relevant = true
    const all = `${c.command}\n${c.output}`
    if (!seen.confirmed && confirm.test(all)) seen.confirmed = true
    if (contradict && !seen.contradicted && contradict.test(all)) seen.contradicted = true
  }
  return seen
}

const newest = (sessions: readonly ShellSession[], max: number): ShellSession[] =>
  [...sessions].sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : 0)).slice(0, max)

const ID = /^[a-z0-9][a-z0-9-]{1,47}$/
const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

export type Admitted = { detectors: Detector[]; accepted: string[]; rejected: Array<{ id: string; why: string }>; errors: string[] }

/**
 * The learning's proposed detectors (`{ "detectors": [...] }`), taken or not (plan 33 §7): each names its rule (a
 * knowledge-base file, and the rule's first words as they stand there), its patterns pass `regexProblem`, and its
 * `confirm` holds in at least MIN_CITES of the project's newest sessions, which become its `cites`. A detector already
 * taken may change only its `contradict`: a fix can only take a rule out of the evidence, never make it up. A form
 * error leaves everything as it was.
 */
export function admit(raw: unknown, sessions: readonly ShellSession[], existing: readonly Detector[], files: ReadonlyMap<string, string>, at: string): Admitted {
  const list = (raw as { detectors?: unknown } | null)?.detectors
  if (!Array.isArray(list)) return { detectors: [...existing], accepted: [], rejected: [], errors: ['the answer is not { "detectors": [ ... ] }'] }
  const errors: string[] = []
  list.forEach((d, i) => {
    if (!d || typeof d !== 'object') errors.push(`detectors[${i}] is not an object`)
    else for (const k of ['id', 'file', 'quote', 'scope', 'confirm']) if (typeof (d as Record<string, unknown>)[k] !== 'string') errors.push(`detectors[${i}].${k} is not a string`)
  })
  if (errors.length) return { detectors: [...existing], accepted: [], rejected: [], errors }
  const out = [...existing]
  const accepted: string[] = []
  const rejected: Array<{ id: string; why: string }> = []
  const window = newest(sessions, WINDOW)
  for (const p of list as Array<Record<string, string>>) {
    const id = p['id']!
    const reject = (why: string) => rejected.push({ id, why })
    const old = out.find(d => d.id === id)
    if (old) {
      if (old.file !== p['file'] || old.quote !== p['quote'] || old.scope !== p['scope'] || old.confirm !== p['confirm']) {
        reject('a detector taken already may change only its contradict: give a new detector a new id')
        continue
      }
      const problem = p['contradict'] ? regexProblem(p['contradict']) : undefined
      if (problem) {
        reject(`contradict: ${problem}`)
        continue
      }
      out[out.indexOf(old)] = { ...old, ...(p['contradict'] ? { contradict: p['contradict'] } : {}) }
      accepted.push(id)
      continue
    }
    if (!ID.test(id)) {
      reject('the id is lowercase letters, digits and dashes, 2–48 of them')
      continue
    }
    const text = files.get(p['file']!)
    if (text === undefined) {
      reject(`${p['file']} is not a file of the knowledge base`)
      continue
    }
    const quote = squash(p['quote']!)
    if (!quote || quote.length > QUOTE_CHARS) {
      reject(`the quote is the rule's first words, at most ${QUOTE_CHARS} characters`)
      continue
    }
    if (!squash(text).includes(quote)) {
      reject(`the quote does not stand in ${p['file']}`)
      continue
    }
    const problem = (['scope', 'confirm', 'contradict'] as const).map(k => (k === 'contradict' && !p[k] ? undefined : regexProblem(p[k]) && `${k}: ${regexProblem(p[k])}`)).find(Boolean)
    if (problem) {
      reject(problem)
      continue
    }
    const d = { scope: p['scope']!, confirm: p['confirm']!, ...(p['contradict'] ? { contradict: p['contradict'] } : {}) }
    const cites = window.filter(s => seenIn(d, s.calls).confirmed).map(s => s.id)
    if (cites.length < MIN_CITES) {
      reject(`its confirm held in ${cites.length} of the newest ${window.length} session(s); it needs ${MIN_CITES}`)
      continue
    }
    out.push({ id, file: p['file']!, quote, ...d, cites: cites.slice(0, CITES_KEPT), added: at })
    accepted.push(id)
  }
  return { detectors: out, accepted, rejected, errors: [] }
}

/** The detectors in their file's form; none where it cannot be read. */
export function detectorsOf(raw: string | undefined): Detector[] {
  if (!raw) return []
  try {
    const d = JSON.parse(raw) as { detectors?: unknown }
    return Array.isArray(d.detectors) ? (d.detectors as Detector[]).filter(x => x && typeof x.id === 'string' && !regexProblem(x.scope) && !regexProblem(x.confirm)) : []
  } catch {
    return []
  }
}

export type RuleRow = {
  id: string
  file: string
  quote: string
  /** In how many of the counted sessions it came up, held, was contradicted; how many it took too long on. */
  watched: number
  confirmed: number
  contradicted: number
  slow: number
  /** The start of the newest session it held in, and of the newest it was contradicted in. */
  lastConfirmed: string | null
  lastContradicted: string | null
}
export type RuleEvidence = { sessions: number; from: string; to: string; rows: RuleRow[] }

/** Each detector over the newest `max` interactive sessions (plan 33 §7): a measurement, listed in the check's report. */
export function ruleEvidence(detectors: readonly Detector[], sessions: readonly ShellSession[], max = WINDOW, now: () => number = Date.now): RuleEvidence {
  const counted = newest(
    sessions.filter(s => s.entrypoint === 'cli'),
    max,
  )
  const rows = detectors.map((d): RuleRow => {
    const row: RuleRow = { id: d.id, file: d.file, quote: d.quote, watched: 0, confirmed: 0, contradicted: 0, slow: 0, lastConfirmed: null, lastContradicted: null }
    for (const s of counted) {
      const seen = seenIn(d, s.calls, SESSION_BUDGET_MS, now)
      if (seen.slow) row.slow++
      if (!seen.relevant) continue
      row.watched++
      if (seen.confirmed) {
        row.confirmed++
        if (!row.lastConfirmed || s.start > row.lastConfirmed) row.lastConfirmed = s.start
      }
      if (seen.contradicted) {
        row.contradicted++
        if (!row.lastContradicted || s.start > row.lastContradicted) row.lastContradicted = s.start
      }
    }
    return row
  })
  const starts = counted.map(s => s.start).filter(Boolean).sort()
  return { sessions: counted.length, from: starts[0] ?? '', to: starts[starts.length - 1] ?? '', rows }
}

/** A rule the sessions contradicted lately: its last contradiction newer than its last confirmation. */
const lately = (r: RuleRow): boolean => r.lastContradicted !== null && (r.lastConfirmed === null || r.lastContradicted > r.lastConfirmed)

/** The rules contradicted lately, once there are EVIDENCE_MIN sessions: listed, not in the verdict. */
export function ruleFindings(r: RuleEvidence): string[] {
  if (r.sessions < EVIDENCE_MIN) return []
  return r.rows.filter(lately).map(x => `"${x.quote}" (${x.file}): contradicted in a session of ${x.lastContradicted!.slice(0, 10)}, not held since: it may be out of date`)
}

/** What the pane shows of it: how many rules are watched, and how many the sessions lately contradicted. */
export function rulesSummary(r: RuleEvidence): { watched: number; contradicted: number } {
  return { watched: r.rows.length, contradicted: r.sessions < EVIDENCE_MIN ? 0 : r.rows.filter(lately).length }
}

/** The report's section, in Markdown lines; none without detectors. */
export function rulesSection(r: RuleEvidence | undefined): string[] {
  if (!r || !r.rows.length) return []
  const L = ['## Rule evidence', '']
  if (!r.sessions) return [...L, `${r.rows.length} rule(s) have a detector, but no interactive session of this project is recorded on this machine yet.`, '']
  L.push(
    `A measurement from Claude Code's local transcripts: of the newest ${r.sessions} interactive session(s) (${r.from.slice(0, 10)} – ${r.to.slice(0, 10)}), in how many each rule's detector saw it come up, hold, or be contradicted. Listed only: the verdict does not depend on it.`,
    '',
  )
  L.push('| Rule | File | Came up | Held | Contradicted | Last contradicted |', '|---|---|---|---|---|---|')
  for (const x of r.rows) L.push(`| ${x.quote.replace(/\|/g, '\\|')} | \`${x.file}\` | ${x.watched} | ${x.confirmed} | ${x.contradicted} | ${x.lastContradicted ? x.lastContradicted.slice(0, 10) : '–'} |`)
  L.push('')
  const never = r.rows.filter(x => x.watched === 0)
  if (never.length) L.push(`Never came up: ${never.map(x => `\`${x.id}\``).join(', ')}.`, '')
  const slow = r.rows.filter(x => x.slow > 0)
  if (slow.length) L.push(`Left out where a detector took too long on a session: ${slow.map(x => `\`${x.id}\` (${x.slow})`).join(', ')}.`, '')
  const found = ruleFindings(r)
  if (found.length) L.push(...found.map(f => `- ${f}`), '')
  else if (r.sessions < EVIDENCE_MIN) L.push(`Too few sessions (fewer than ${EVIDENCE_MIN}) to call a rule contradicted.`, '')
  return L
}

// ── forgotten rules (plan 33 §7) ─────────────────────────────────────────

/** The entries the learning log says were added (`- added to <file>: "<text>"`), and the old texts it corrected. */
export function loggedEntries(log: string): { added: Array<{ file: string; text: string }>; corrected: string[] } {
  const added: Array<{ file: string; text: string }> = []
  const corrected: string[] = []
  for (const line of log.split(/\r?\n/)) {
    const a = /^\s*-\s*added to ([^:]+):\s*"(.+?)"/.exec(line)
    if (a) added.push({ file: a[1]!.trim(), text: a[2]! })
    const c = /^\s*-\s*corrected in [^:]+:\s*"(.+?)"\s*(?:→|->)/.exec(line)
    if (c) corrected.push(c[1]!)
  }
  return { added, corrected }
}

/**
 * The entries the person removed since the learning added them (plan 33 §7): an added text no knowledge-base file holds
 * any more, that the learning did not correct, and that the optimizer's logs do not hold (a split moves a line, a tidy
 * rewrites one: neither is a removal). The learning does not add them again. The earlier list stays.
 */
export function forgotten(log: string, texts: Iterable<string>, optimizerLogs: string, before: readonly string[] = []): string[] {
  // Compared without Markdown's marks and case: a log quotes an entry's words, its file may set them in bold.
  const plain = (s: string) => squash(s.replace(/[*`_]/g, '')).toLowerCase()
  const { added, corrected } = loggedEntries(log)
  const all = plain([...texts].join('\n'))
  const opt = plain(optimizerLogs)
  const out = [...before]
  for (const a of added) {
    const t = squash(a.text)
    const p = plain(t)
    if (!p || out.includes(t) || all.includes(p) || corrected.some(c => plain(c) === p) || opt.includes(p)) continue
    out.push(t)
  }
  return out
}
