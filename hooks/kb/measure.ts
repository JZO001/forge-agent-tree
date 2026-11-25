// The knowledge base's size and changes (plan 15 §16.2, M1 and M2; plan 20 §2.1): the default size limits, the
// always-loaded bytes and tokens, the topic files over their limit, and what changed since the last recorded state.
// A project's own limits are a line of its policy (plan 28, `limits.ts`); these are the defaults.
import type { Snapshot } from './files'
import { STATE, stateFiles } from './files'
import { bytesOf } from './text'

// Measured on this repository (plan 15 §13): 78 600 bytes of instructions were 29 931 tokens.
export const BYTES_PER_TOKEN = 78600 / 29931
/** The always-loaded part's default size limit (plan 15 §11/4). */
export const BUDGET = 15 * 1024
/** A topic file's default size limit (plan 15 §11/4). */
export const TOPIC_BUDGET = 25 * 1024

export type Size = { files: Array<{ path: string; bytes: number }>; bytes: number; tokens: number; times: number }

/** The files' sizes; `times`: how many times `limit` that is (the core's size limit, the default unless given). */
export function size(s: Snapshot, paths: string[] = s.loaded, limit = BUDGET): Size {
  const files = paths.map(path => ({ path, bytes: bytesOf(s.texts.get(path) ?? '') }))
  const bytes = files.reduce((sum, f) => sum + f.bytes, 0)
  return { files, bytes, tokens: Math.round(bytes / BYTES_PER_TOKEN), times: bytes / limit }
}

/** Topic files over their size limit, the largest first (plan 20 §10/8: listed, not counted in the verdict). */
export function oversized(s: Snapshot, limit = TOPIC_BUDGET): Array<{ path: string; bytes: number }> {
  return size(s, s.topics).files.filter(f => f.bytes > limit).sort((a, b) => b.bytes - a.bytes)
}

export type Change = {
  since: string
  files: Array<{ path: string; then: number; now: number | null; edited: boolean }>
  /** Files of the knowledge base (the core, the topic files) the state did not record: new since (plan 24). */
  added: string[]
  /** Sections that appeared at the end of a core file since the state was recorded (plan 15 §16.2, M2): new
   * knowledge put there instead of in its topic file. Only where the state recorded the core's headings. */
  appended: Array<{ path: string; heading: string }>
} | null

/** A Markdown text's headings, outside code fences, in order. */
export function headings(text: string): string[] {
  const out: string[] = []
  let fence = false
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\s+$/, '')
    if (/^\s*(```|~~~)/.test(line)) fence = !fence
    else if (!fence && /^#{1,6}\s/.test(line)) out.push(line)
  }
  return out
}

/** What changed since the state the init or the optimizer recorded last (AI/.kb/state.json). */
export function change(s: Snapshot): Change {
  const raw = s.texts.get(STATE)
  if (raw === undefined) return null
  let parsed: { stamp?: unknown; headings?: unknown }
  try {
    parsed = JSON.parse(raw) as { stamp?: unknown; headings?: unknown }
  } catch {
    return null
  }
  const kept = stateFiles(raw)
  const files = Object.entries(kept).map(([path, then]) => {
    const text = s.texts.get(path)
    return { path, then: then.bytes, now: text === undefined ? null : bytesOf(text), edited: text === undefined || s.hashes.get(path) !== then.sha256 }
  })
  const known = new Set(Object.keys(kept))
  const added = [...new Set([...s.loaded, ...s.topics])].filter(p => !known.has(p)).sort()
  const appended: Array<{ path: string; heading: string }> = []
  const recorded = parsed.headings && typeof parsed.headings === 'object' ? (parsed.headings as Record<string, unknown>) : {}
  for (const path of s.loaded) {
    const then = recorded[path]
    const text = s.texts.get(path)
    if (!Array.isArray(then) || text === undefined) continue
    const now = headings(text)
    // After the last recorded heading still there: a heading the state did not know is a new section at the end.
    const last = now.reduce((at, h, i) => (then.includes(h) ? i : at), -1)
    if (last < 0) continue
    for (const h of now.slice(last + 1)) if (!then.includes(h)) appended.push({ path, heading: h })
  }
  return { since: typeof parsed.stamp === 'string' ? parsed.stamp : '?', files, added, appended }
}

export type State = { stamp: string; by?: string; files: Record<string, { bytes: number; sha256: string }>; headings?: Record<string, string[]> }

/**
 * The state to record for these files, as the init and the optimizer write it; a file the snapshot did not read is
 * left out. With the core's headings, so that the check sees a section added at its end (`change`).
 */
export function stateOf(s: Snapshot, paths: string[], stamp: string, by?: string): State {
  const files: State['files'] = {}
  for (const path of paths) {
    const text = s.texts.get(path)
    const hash = s.hashes.get(path)
    if (text !== undefined && hash !== undefined) files[path] = { bytes: bytesOf(text), sha256: hash }
  }
  const heads: Record<string, string[]> = {}
  for (const path of s.loaded) {
    const text = s.texts.get(path)
    if (text !== undefined) heads[path] = headings(text)
  }
  return { stamp, ...(by ? { by } : {}), files, headings: heads }
}
