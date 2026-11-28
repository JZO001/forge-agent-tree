// The project's own tasks and the topic files its sessions read (plan 32 §3 and §5), from Claude Code's local
// transcripts. Pure: the caller lists the transcripts and hands in their lines; nothing leaves the machine. The sample's
// text goes only to the session's own model (the optimizer's plan); a report shows counts and shares, never the tasks.
import { bareText } from './learn'

/** The sample: the newest tasks, at most this many; with fewer than SAMPLE_MIN the model writes MODEL_TASKS of its own. */
export const SAMPLE_MAX = 30
export const SAMPLE_MIN = 10
export const MODEL_TASKS = 15
/** A task's text is cut to this many characters. */
export const TASK_CHARS = 400
/** A prompt after this long a pause starts a new task, as a `/clear` does. */
export const GAP_MS = 30 * 60 * 1000
/** A topic file read in at least this share of the sessions may belong in the core (plan 32 §5; CORE_SHARE). */
export const READ_SHARE = 0.5

export type Task = { ts: string; text: string }
export type SessionRead = {
  entrypoint?: string
  start: string
  tasks: Task[]
  /** The project's files the session's main thread read (`Read`), relative, with how many times. */
  reads: Map<string, number>
}

/** A path under the working directory, relative and with `/`; null for one outside it. Case aside, as on Windows. */
export function relTo(path: string, cwd: string | undefined): string | null {
  if (!cwd || !path) return null
  const a = path.replace(/\\/g, '/')
  const b = cwd.replace(/\\/g, '/').replace(/\/$/, '')
  return a.toLowerCase().startsWith(b.toLowerCase() + '/') ? a.slice(b.length + 1) : null
}

type Block = { type?: string; text?: string; name?: string; id?: string; input?: Record<string, unknown> }
type Line = {
  type?: string; timestamp?: string; cwd?: string; entrypoint?: string; isMeta?: boolean; isCompactSummary?: boolean; isSidechain?: boolean
  message?: { content?: unknown }; attachment?: { type?: string; prompt?: unknown }
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length

/** Reads a session's transcript line by line: its tasks (plan 32 §3) and the files its main thread read. */
export function sessionReader(): { line(text: string): void; done(): SessionRead } {
  let entrypoint: string | undefined
  let start = ''
  const tasks: Task[] = []
  const reads = new Map<string, number>()
  const seen = new Set<string>()
  let fresh = true
  let last = 0
  const said = (ts: string, raw: string) => {
    const command = /<command-name>([^<]*)<\/command-name>/.exec(raw)
    if (command) {
      if ((command[1] ?? '').trim() === '/clear') fresh = true
      return
    }
    if (/^\s*<(local-command-stdout|task-notification|bash-input|bash-stdout)/.test(raw)) return
    // A pasted text's wrapping goes; what was pasted stays, as the person's request.
    const text = bareText(raw).replace(/<\/?pasted_content[^>]*>/g, '').replace(/\s+/g, ' ').trim()
    const at = Date.parse(ts)
    const gap = last > 0 && at - last >= GAP_MS
    if (!Number.isNaN(at)) last = at
    // A short answer ("yes", "go on") continues the task in hand.
    if (words(text) < 4 || text.length < 20) return
    if (fresh || gap) tasks.push({ ts, text: text.length > TASK_CHARS ? text.slice(0, TASK_CHARS - 1) + '…' : text })
    fresh = false
  }
  return {
    line(text) {
      if (!text.includes('"user"') && !text.includes('"assistant"') && !text.includes('queued_command') && (entrypoint !== undefined || !text.includes('"entrypoint"'))) return
      let d: Line
      try {
        d = JSON.parse(text) as Line
      } catch {
        return
      }
      if (!d || typeof d !== 'object') return
      entrypoint ??= d.entrypoint || undefined
      if (!start && d.timestamp) start = d.timestamp
      if (d.isSidechain) return
      const ts = d.timestamp ?? ''
      if (d.type === 'attachment' && d.attachment?.type === 'queued_command' && typeof d.attachment.prompt === 'string') return said(ts, d.attachment.prompt)
      if (d.isMeta || d.isCompactSummary) return
      const content = d.message?.content
      if (d.type === 'user') {
        if (typeof content === 'string') return said(ts, content)
        if (!Array.isArray(content)) return
        const text = (content as Block[]).filter(b => b && b.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n')
        if (text.trim()) said(ts, text)
        return
      }
      if (d.type !== 'assistant' || !Array.isArray(content)) return
      for (const b of content as Block[]) {
        if (!b || b.type !== 'tool_use' || b.name !== 'Read' || !b.id || seen.has(b.id)) continue
        seen.add(b.id)
        const rel = relTo(typeof b.input?.['file_path'] === 'string' ? (b.input['file_path'] as string) : '', d.cwd)
        if (rel) reads.set(rel, (reads.get(rel) ?? 0) + 1)
      }
    },
    done() {
      return { entrypoint, start, tasks, reads }
    },
  }
}

export type Session = SessionRead & { id: string }

const interactive = (s: Session) => s.entrypoint === 'cli'

/** The sample (plan 32 §3): the newest tasks of the interactive sessions, at most `max`, the newest first. */
export function sample(sessions: Session[], max = SAMPLE_MAX): Array<Task & { session: string }> {
  return sessions
    .filter(interactive)
    .flatMap(s => s.tasks.map(t => ({ ...t, session: s.id })))
    .sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0))
    .slice(0, max)
}

export type TopicReads = {
  /** The interactive sessions with a task counted, the newest at most `max`. */
  sessions: number
  from: string
  to: string
  files: Array<{ path: string; sessions: number; share: number }>
}

/** How many of the newest interactive sessions read each topic file (plan 32 §5): a measurement, after a split. */
export function topicReads(sessions: Session[], topics: string[], max = SAMPLE_MAX): TopicReads {
  const counted = sessions
    .filter(s => interactive(s) && s.tasks.length > 0)
    .sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : 0))
    .slice(0, max)
  const n = counted.length
  const files = topics
    .map(path => {
      const k = counted.filter(s => s.reads.has(path)).length
      return { path, sessions: k, share: n ? k / n : 0 }
    })
    .sort((a, b) => b.sessions - a.sessions || (a.path < b.path ? -1 : 1))
  const starts = counted.map(s => s.start).filter(Boolean).sort()
  return { sessions: n, from: starts[0] ?? '', to: starts[starts.length - 1] ?? '', files }
}

/** The files read in at least READ_SHARE of the sessions, once there are SAMPLE_MIN sessions: listed, not in the verdict. */
export function readFindings(r: TopicReads): string[] {
  if (r.sessions < SAMPLE_MIN) return []
  return r.files.filter(f => f.share >= READ_SHARE).map(f => `${f.path}: read in ${f.sessions} of ${r.sessions} sessions: it may belong in the core`)
}

/** The report's section, in Markdown lines. */
export function readsSection(r: TopicReads | undefined): string[] {
  if (!r || !r.files.length) return []
  const L = ['## Topic file reads', '']
  if (!r.sessions) return [...L, 'No interactive session of this project is recorded on this machine yet, so no read is counted.', '']
  L.push(`A measurement from Claude Code's local transcripts: of the newest ${r.sessions} interactive session(s) with a task (${r.from.slice(0, 10)} – ${r.to.slice(0, 10)}), how many read each topic file in their main thread. Subagents' reads are not counted. Listed only: the verdict does not depend on it.`, '')
  L.push('| Topic file | Sessions | Share |', '|---|---|---|')
  for (const f of r.files) L.push(`| \`${f.path}\` | ${f.sessions} | ${Math.round(100 * f.share)}% |`)
  L.push('')
  const found = readFindings(r)
  if (found.length) L.push(...found.map(f => `- ${f}`), '')
  else if (r.sessions < SAMPLE_MIN) L.push(`Too few sessions (fewer than ${SAMPLE_MIN}) to say which file may belong in the core.`, '')
  return L
}
