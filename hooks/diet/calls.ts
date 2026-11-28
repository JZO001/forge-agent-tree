// Token Diet (plan 33 §2): one transcript's tool calls with their results, and its turns, read line by line (a file can be
// far larger than one read). Pure: the caller lists and reads the files. A result's text is kept only for an error, cut
// short, and only in memory: what the Token Diet keeps is counts, signatures and forms under the word grammar.

/** An error result's text is cut to this many characters: its first lines tell its class and signature. */
export const ERROR_CHARS = 1500

export type Call = {
  ts: string
  tool: string
  input: Record<string, unknown>
  /** The engine marked the result an error (a failure, a refusal or an interrupt: see `isRefusal`). */
  isError: boolean
  /** The error's text, cut to ERROR_CHARS; '' for a result that was no error. */
  text: string
}
export type Turn = { start: string; calls: number; interrupted: boolean }
export type SessionCalls = { entrypoint?: string; start: string; calls: Call[]; turns: Turn[] }

type Block = { type?: string; text?: string; name?: string; id?: string; input?: Record<string, unknown>; tool_use_id?: string; is_error?: boolean; content?: unknown }
type Line = { type?: string; timestamp?: string; entrypoint?: string; isMeta?: boolean; isSidechain?: boolean; isCompactSummary?: boolean; message?: { content?: unknown } }

const textOf = (content: unknown): string =>
  typeof content === 'string' ? content : Array.isArray(content) ? (content as Block[]).map(b => (b && typeof b.text === 'string' ? b.text : '')).join('\n') : ''

/** Whether a user line's text is the person's prompt: not a command's echo, a notification or a local command's output. */
export function isPrompt(raw: string): boolean {
  const t = raw.trim()
  if (!t) return false
  return !/^<(command-name|command-message|local-command-stdout|local-command-caveat|task-notification|bash-input|bash-stdout|system-reminder)/.test(t) && !/^\[Request interrupted/.test(t)
}

/**
 * Reads one transcript. `agent` is true for a subagent's own file (all its lines are the agent's); for a session's file
 * the side chains an older Claude Code kept in it are left out, as they are another agent's.
 */
export function callReader(o: { agent?: boolean } = {}): { line(text: string): void; done(): SessionCalls } {
  let entrypoint: string | undefined
  let start = ''
  const calls: Call[] = []
  const pending = new Map<string, Call>()
  const seen = new Set<string>()
  const turns: Turn[] = []
  let turn: Turn | null = null
  return {
    line(text) {
      if (!text.includes('"user"') && !text.includes('"assistant"') && (entrypoint !== undefined || !text.includes('"entrypoint"'))) return
      if (text.startsWith('{"type":"api-request') || text.startsWith('{"type":"file-history')) return
      let d: Line
      try {
        d = JSON.parse(text) as Line
      } catch {
        return
      }
      if (!d || typeof d !== 'object') return
      entrypoint ??= d.entrypoint || undefined
      if (!start && d.timestamp) start = d.timestamp
      if (!o.agent && d.isSidechain) return
      if (d.isMeta || d.isCompactSummary) return
      const ts = d.timestamp ?? ''
      const content = d.message?.content
      if (d.type === 'user') {
        const said = textOf(content)
        if (/^\s*\[Request interrupted/.test(said) && turn) turn.interrupted = true
        if (typeof content === 'string' ? isPrompt(content) : Array.isArray(content) && (content as Block[]).some(b => b?.type === 'text') && isPrompt(said)) {
          turn = { start: ts, calls: 0, interrupted: false }
          turns.push(turn)
        }
        if (!Array.isArray(content)) return
        for (const b of content as Block[]) {
          if (!b || b.type !== 'tool_result' || !b.tool_use_id) continue
          const call = pending.get(b.tool_use_id)
          if (!call) continue
          pending.delete(b.tool_use_id)
          call.isError = !!b.is_error
          call.text = b.is_error ? textOf(b.content).slice(0, ERROR_CHARS) : ''
        }
        return
      }
      if (d.type !== 'assistant' || !Array.isArray(content)) return
      for (const b of content as Block[]) {
        if (!b || b.type !== 'tool_use' || !b.id || seen.has(b.id)) continue
        seen.add(b.id)
        const call: Call = { ts, tool: b.name ?? '', input: b.input ?? {}, isError: false, text: '' }
        calls.push(call)
        pending.set(b.id, call)
        if (turn) turn.calls++
      }
    },
    done() {
      return { entrypoint, start, calls, turns }
    },
  }
}
