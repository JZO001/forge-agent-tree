// Token Diet, the loop sign (plan 33 §4): whether an agent keeps running into the same failure. Pure and free: a mark a
// call, a sliding window of the agent's last calls, two levels. It only watches; the draft it offers is the person's to
// send. A subagent's run is one turn (the engine's types), so the window slides instead of resetting at a turn.
import { isQuietExit, isRefusal, signature } from './shell'

/** The window: an agent's last this many calls. */
export const WINDOW = 40
/** `↻n` from this many returns of one failure in the window. */
export const REPEAT_MIN = 3
/** "Looks stuck" (plan 33 §4.1): all of these in the window, or a main turn past `overUsual` times its usual length. */
export const STUCK = { calls: 20, editsOneFile: 4, files: 3, errors: 6, repeatShare: 0.2, overUsual: 2.5 } as const
/** The usual turn length needs this many finished main turns, and is their 90th percentile. */
export const USUAL_MIN_TURNS = 30

export type Mark = {
  /** A failure: an error result that is no refusal, no interrupt and no quiet exit (`grep` that found nothing). */
  failed: boolean
  /** The failure's signature, with the tool's name in front, so an edit's failure and a command's never match. */
  sig?: string
  /** The file an edit wrote, by its base name (a successful edit only). */
  file?: string
}

const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])
const SHELLS = new Set(['Bash', 'PowerShell'])

const baseName = (p: string) => p.replace(/\\/g, '/').split('/').pop() ?? p

/** One call's mark, from what `tool.call` settled with (or a transcript's result). */
export function markOf(tool: string, input: Record<string, unknown>, isError: boolean, text: string): Mark {
  const cmd = typeof input['command'] === 'string' ? (input['command'] as string) : ''
  const failed = isError && !isRefusal(text) && !(SHELLS.has(tool) && isQuietExit(cmd, text))
  if (failed) return { failed, sig: `${tool}: ${signature(text)}` }
  const path = input['file_path'] ?? input['notebook_path']
  return !isError && EDIT_TOOLS.has(tool) && typeof path === 'string' ? { failed: false, file: baseName(path) } : { failed: false }
}

/** The window after one more call. */
export function pushMark(w: readonly Mark[], m: Mark, size = WINDOW): Mark[] {
  const out = [...w, m]
  return out.length > size ? out.slice(out.length - size) : out
}

export type Level = 'none' | 'repeat' | 'stuck'
export type LoopRead = {
  level: Level
  /** How many times the most frequent failure came in the window. */
  repeat: number
  sig?: string
  calls: number
  errors: number
  /** The edited files, and the one edited most with its count. */
  files: number
  busiest?: string
  busiestEdits: number
  /** The main turn's length over its usual one, where both are known. */
  overUsual?: number
}

/** The window's reading: `repeat` from REPEAT_MIN returns of one failure, `stuck` by STUCK. */
export function readLoop(w: readonly Mark[], o: { turnCalls?: number; usual?: number } = {}): LoopRead {
  const sigs = new Map<string, number>()
  const edits = new Map<string, number>()
  let errors = 0
  let repeats = 0
  for (const m of w) {
    if (m.failed && m.sig) {
      errors++
      const c = sigs.get(m.sig) ?? 0
      if (c > 0) repeats++
      sigs.set(m.sig, c + 1)
    }
    if (m.file) edits.set(m.file, (edits.get(m.file) ?? 0) + 1)
  }
  let repeat = 0
  let sig: string | undefined
  for (const [s, c] of sigs) if (c > repeat) [repeat, sig] = [c, s]
  let busiest: string | undefined
  let busiestEdits = 0
  for (const [f, c] of edits) if (c > busiestEdits) [busiestEdits, busiest] = [c, f]
  const overUsual = o.usual && o.turnCalls !== undefined ? o.turnCalls / o.usual : undefined
  const ruled =
    w.length >= STUCK.calls && (busiestEdits >= STUCK.editsOneFile || edits.size >= STUCK.files) && errors >= STUCK.errors && repeats / errors >= STUCK.repeatShare
  const long = overUsual !== undefined && overUsual > STUCK.overUsual && repeat >= REPEAT_MIN
  const level: Level = ruled || long ? 'stuck' : repeat >= REPEAT_MIN ? 'repeat' : 'none'
  return { level, repeat, sig, calls: w.length, errors, files: edits.size, busiest, busiestEdits, overUsual }
}

/** The usual length of a main turn here, in calls: the 90th percentile of the finished ones, from USUAL_MIN_TURNS. */
export function usualTurn(turns: ReadonlyArray<{ calls: number; interrupted: boolean }>): number | undefined {
  const xs = turns.filter(t => !t.interrupted && t.calls > 0).map(t => t.calls).sort((a, b) => a - b)
  if (xs.length < USUAL_MIN_TURNS) return undefined
  return xs[Math.min(xs.length - 1, Math.ceil(0.9 * xs.length) - 1)]
}

/** How many times a stream of marks rose to each level (an episode ends when the window falls back to none). */
export function episodes(marks: readonly Mark[], size = WINDOW): { repeat: number; stuck: number } {
  let w: Mark[] = []
  let level: Level = 'none'
  const out = { repeat: 0, stuck: 0 }
  for (const m of marks) {
    w = pushMark(w, m, size)
    const now = readLoop(w).level
    if (now === 'stuck' && level !== 'stuck') out.stuck++
    if (now !== 'none' && level === 'none') out.repeat++
    level = now
  }
  return out
}

/** A name from the model's own words, made safe for a line: no control or direction signs, at most 60 characters. */
function clean(s: string): string {
  return s.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩`]/g, '').slice(0, 60)
}

/**
 * The draft the message panel opens with for an agent that looks stuck (plan 33 §4.3). English, as it goes to the
 * model; the agent's own steps mirrored back, and it never asks the agent to stop.
 */
export function draftFor(r: LoopRead): string {
  const failure = `the same failure has come back ${r.repeat} times`
  const did = r.busiest && r.busiestEdits > 1 ? `you have edited \`${clean(r.busiest)}\` ${r.busiestEdits} times and ${failure}` : failure
  return (
    `Process check from the pane: in this task ${did}. ` +
    'Before the next attempt, step back: read the failing message again, consider a different cause or file than the ones you have been changing, and test that idea before editing.'
  )
}
