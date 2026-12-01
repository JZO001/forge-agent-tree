// The learning's pure part (plan 21 §4): the mode the project's policy sets, a session's transcript cut to what a
// lesson can come from (the person's and the model's words, one line a tool call, the errors, the subagents'
// answers), the window still to read, and the mark of how far a session was harvested. The transcript is fed line by
// line, as Claude Code writes it, so that the mod can feed one in range reads too.
import { POLICY } from './files'
import { bytesOf, locate } from './text'

export type LearnMode = 'writes' | 'proposes'

/** The policy's setting ("This project's setting is **writes on its own**"); undefined where it does not say. */
export function learnMode(policy: string | undefined): LearnMode | undefined {
  for (const line of (policy ?? '').split('\n')) {
    const at = line.search(/setting is \*\*/i)
    if (at < 0) continue
    const value = (/\*\*([^*]+)\*\*/.exec(line.slice(at))?.[1] ?? '').toLowerCase()
    if (value.includes('propos')) return 'proposes'
    if (value.includes('writes')) return 'writes'
  }
  return undefined
}

/**
 * Whether one of these places is the policy's learning line ("This project's setting is **writes on its own**"): the
 * knowledge base page's Learning row switches it in one press (plan 36 §4.3; the second project's contradiction of
 * 2026-12-01 was one). Without the policy's text, the quote's own words tell it.
 */
export function learningSide(sides: Array<{ file: string; quote: string }>, policy?: string): boolean {
  return sides.some(s => {
    if (s.file !== POLICY) return false
    const at = policy === undefined ? null : locate(policy, s.quote)
    if (at !== null) return learnMode(policy!.split(/\r?\n/)[at - 1]) !== undefined
    return /writes on its own|proposes first/i.test(s.quote)
  })
}

export type DigestKind = 'user' | 'assistant' | 'tool' | 'error' | 'agent' | 'note' | 'bound'
export type DigestEntry = { ts: string; kind: DigestKind; text: string }

// How much of one entry a digest keeps: a pasted log or a long answer is cut, its start kept.
const CAP: Record<DigestKind, number> = { user: 3000, assistant: 3000, agent: 1500, error: 300, tool: 160, note: 300, bound: 80 }

function cap(text: string, n: number): string {
  const t = text.trim()
  return t.length > n ? t.slice(0, n - 1) + '…' : t
}

/** A message's text without what the harness adds to it (reminders, a command's wrapping). */
export function bareText(text: string): string {
  return text
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<local-command-caveat>[\s\S]*?<\/local-command-caveat>/g, '')
    .trim()
}

type Block = { type?: string; text?: string; name?: string; id?: string; input?: Record<string, unknown>; tool_use_id?: string; is_error?: boolean; content?: unknown }
type Line = {
  type?: string; subtype?: string; timestamp?: string; cwd?: string; isMeta?: boolean; isCompactSummary?: boolean; isSidechain?: boolean
  message?: { id?: string; content?: unknown }; attachment?: { type?: string; prompt?: unknown }; compactMetadata?: { trigger?: string }
}

function textOf(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return (content as Block[]).filter(b => b && b.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n')
}

/** A tool call in one line: its name and what it works on. */
export function toolLine(name: string, input: Record<string, unknown> | undefined, cwd: string | undefined): string {
  const i = input ?? {}
  const str = (k: string) => (typeof i[k] === 'string' ? (i[k] as string) : '')
  const rel = (p: string) => {
    if (!cwd || !p) return p
    const a = p.replace(/\\/g, '/')
    const b = cwd.replace(/\\/g, '/').replace(/\/$/, '')
    return a.toLowerCase().startsWith(b.toLowerCase() + '/') ? a.slice(b.length + 1) : p
  }
  let what = ''
  if (str('file_path') || str('notebook_path')) what = rel(str('file_path') || str('notebook_path'))
  else if (str('command')) what = str('command').split('\n')[0] ?? ''
  else if (str('pattern')) what = str('pattern') + (str('path') ? ' in ' + rel(str('path')) : '')
  else if (str('skill')) what = str('skill') + (str('args') ? ' ' + str('args') : '')
  else if (str('description')) what = str('description')
  else if (str('url') || str('query')) what = str('url') || str('query')
  else what = Object.values(i).find((v): v is string => typeof v === 'string') ?? ''
  return cap(what ? `${name}: ${what.replace(/\s+/g, ' ')}` : name, CAP.tool)
}

const AGENT_TOOLS = new Set(['Agent', 'Task'])

/** Reads a session's transcript line by line into the entries a lesson can come from. */
export function digestReader(): { line(text: string): void; done(): DigestEntry[] } {
  const out: DigestEntry[] = []
  const names = new Map<string, string>()
  const seen = new Set<string>()
  const push = (ts: string, kind: DigestKind, text: string) => {
    const t = cap(text, CAP[kind])
    if (t) out.push({ ts, kind, text: t })
  }
  const userText = (ts: string, raw: string) => {
    const command = /<command-name>([^<]*)<\/command-name>/.exec(raw)
    if (command) {
      const args = /<command-args>([^<]*)<\/command-args>/.exec(raw)?.[1]?.trim() ?? ''
      const name = (command[1] ?? '').trim()
      push(ts, 'user', `${name}${args ? ' ' + args : ''}`)
      if (name === '/clear') push(ts, 'bound', '/clear')
      return
    }
    if (/^\s*<local-command-stdout>/.test(raw)) return
    const notice = /^\s*<task-notification>[\s\S]*?<summary>([\s\S]*?)<\/summary>/.exec(raw)
    if (notice) {
      push(ts, 'note', 'notification: ' + (notice[1] ?? '').trim())
      // A background agent's answer comes in its notification.
      const result = /<result>([\s\S]*?)<\/result>/.exec(raw)?.[1]?.trim()
      if (result) push(ts, 'agent', result)
      return
    }
    push(ts, 'user', bareText(raw))
  }
  return {
    line(text) {
      // Only the conversation's own lines matter: skip parsing the rest (the request copies, the snapshots).
      if (text.startsWith('{"type":"api-request') || text.startsWith('{"type":"file-history')) return
      if (!text.includes('"user"') && !text.includes('"assistant"') && !text.includes('compact_boundary') && !text.includes('queued_command')) return
      let d: Line
      try {
        d = JSON.parse(text) as Line
      } catch {
        return
      }
      if (!d || typeof d !== 'object' || d.isSidechain) return
      const ts = d.timestamp ?? ''
      if (d.type === 'system' && d.subtype === 'compact_boundary') return push(ts, 'bound', `compaction${d.compactMetadata?.trigger ? ` (${d.compactMetadata.trigger})` : ''}`)
      if (d.type === 'attachment' && d.attachment?.type === 'queued_command' && typeof d.attachment.prompt === 'string') return userText(ts, d.attachment.prompt)
      if (d.isMeta || d.isCompactSummary) return
      const content = d.message?.content
      if (d.type === 'user') {
        if (typeof content === 'string') return userText(ts, content)
        if (!Array.isArray(content)) return
        const said = bareText(textOf(content))
        if (said) userText(ts, said)
        for (const b of content as Block[]) {
          if (!b || b.type !== 'tool_result') continue
          const name = names.get(b.tool_use_id ?? '') ?? 'a tool'
          const body = textOf(b.content).trim()
          if (b.is_error) push(ts, 'error', `${name}: ${body.split('\n').slice(0, 2).join(' ')}`)
          // A background agent's launch says only that it started: its answer comes in a notification.
          else if (AGENT_TOOLS.has(name) && body && !/^Async agent launched/.test(body)) push(ts, 'agent', body)
        }
        return
      }
      if (d.type !== 'assistant' || !Array.isArray(content)) return
      for (const b of content as Block[]) {
        if (!b) continue
        if (b.type === 'tool_use' && b.id && !seen.has(b.id)) {
          seen.add(b.id)
          names.set(b.id, b.name ?? 'a tool')
          push(ts, 'tool', toolLine(b.name ?? 'a tool', b.input, d.cwd))
        } else if (b.type === 'text' && b.text) {
          const key = `${d.message?.id}\u0000${b.text}`
          if (seen.has(key)) continue
          seen.add(key)
          push(ts, 'assistant', b.text)
        }
      }
    },
    done() {
      return out
    },
  }
}

export type Window = { entries: DigestEntry[]; from: string | null; to: string | null; bounds: number; last: string | null }

/**
 * What is still to read of a session: after the last harvest (`after`), and for the session in progress only up to
 * its last compaction or /clear, since the rest is in the model's context; a past session (`whole`) to its end.
 * `last` is the session's last time, where the next harvest starts.
 */
export function window(entries: DigestEntry[], o: { after?: string | null; whole: boolean }): Window {
  const last = entries.length ? (entries[entries.length - 1]?.ts ?? null) : null
  const bounds = entries.filter(e => e.kind === 'bound').length
  let end = entries.length
  if (!o.whole) {
    end = 0
    entries.forEach((e, i) => {
      if (e.kind === 'bound') end = i
    })
  }
  const picked = entries.slice(0, end).filter(e => !o.after || e.ts > o.after)
  return { entries: picked, from: picked[0]?.ts ?? null, to: picked[picked.length - 1]?.ts ?? null, bounds, last }
}

const LABEL: Record<DigestKind, string> = { user: 'user', assistant: 'assistant', tool: '  →', error: '  ✗', agent: '  ← agent', note: '  •', bound: '———' }

function entryLine(e: DigestEntry): string {
  const time = e.ts.slice(11, 16)
  if (e.kind === 'bound') return `——— ${e.text} ———`
  if (e.kind === 'tool' || e.kind === 'error' || e.kind === 'note') return `${LABEL[e.kind]} ${e.text}`
  return `[${time}] ${LABEL[e.kind]}: ${e.text}`
}

/** The entries as text, in parts of at most `max` bytes; an entry is never split. Times are UTC. */
export function digestParts(entries: DigestEntry[], max = 100 * 1024): string[] {
  const parts: string[] = []
  let cur: string[] = []
  let bytes = 0
  let day = ''
  for (const e of entries) {
    const lines: string[] = []
    const d = e.ts.slice(0, 10)
    if (d && d !== day) {
      day = d
      lines.push(`## ${d} (UTC)`)
    }
    lines.push(entryLine(e))
    const b = bytesOf(lines.join('\n')) + 1
    if (cur.length && bytes + b > max) {
      parts.push(cur.join('\n'))
      cur = [`## ${d} (UTC)`]
      bytes = bytesOf(cur[0]!) + 1
      if (lines[0]?.startsWith('## ')) lines.shift()
    }
    cur.push(...lines)
    bytes += b
  }
  if (cur.length) parts.push(cur.join('\n'))
  return parts
}

/** How far each session was harvested (AI/.kb/learn-state.json): its last time read. */
export function markOf(raw: string | undefined, session: string): string | null {
  try {
    const v = (JSON.parse(raw ?? '{}') as { sessions?: Record<string, { upto?: unknown }> }).sessions?.[session]?.upto
    return typeof v === 'string' ? v : null
  } catch {
    return null
  }
}

/** The entries the person removed since the learning added them (learn-state.json's `forgotten`, plan 33 §7). */
export function forgottenOf(raw: string | undefined): string[] {
  try {
    const v = (JSON.parse(raw ?? '{}') as { forgotten?: unknown }).forgotten
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** The harvest state with its list of forgotten entries. */
export function withForgotten(raw: string | undefined, forgotten: readonly string[]): string {
  let state: Record<string, unknown> = {}
  try {
    state = JSON.parse(raw ?? '{}') as Record<string, unknown>
  } catch {
    state = {}
  }
  return JSON.stringify({ ...state, forgotten: [...forgotten] }, null, 1) + '\n'
}

/** The harvest state with this session read up to `upto`. */
export function withMark(raw: string | undefined, session: string, upto: string, at: string): string {
  let state: { sessions?: Record<string, { upto: string; at: string }> } = {}
  try {
    state = JSON.parse(raw ?? '{}') as typeof state
  } catch {
    state = {}
  }
  const sessions = { ...(state.sessions ?? {}), [session]: { upto, at } }
  return JSON.stringify({ ...state, sessions }, null, 1) + '\n'
}
