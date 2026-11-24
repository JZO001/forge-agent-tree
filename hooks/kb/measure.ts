// The knowledge base's size and changes (plan 15 §16.2, M1 and M2; plan 20 §2.1): the budgets, the always-loaded
// bytes and tokens, the topic files over their budget, and what changed since the last recorded state.
import type { Snapshot } from './files'
import { STATE, stateFiles } from './files'
import { bytesOf } from './text'

// Measured on this repository (plan 15 §13): 78 600 bytes of instructions were 29 931 tokens.
export const BYTES_PER_TOKEN = 78600 / 29931
/** The always-loaded part's budget (plan 15 §11/4). */
export const BUDGET = 15 * 1024
/** A topic file's budget (plan 15 §11/4). */
export const TOPIC_BUDGET = 25 * 1024

export type Size = { files: Array<{ path: string; bytes: number }>; bytes: number; tokens: number; times: number }

export function size(s: Snapshot, paths: string[] = s.loaded): Size {
  const files = paths.map(path => ({ path, bytes: bytesOf(s.texts.get(path) ?? '') }))
  const bytes = files.reduce((sum, f) => sum + f.bytes, 0)
  return { files, bytes, tokens: Math.round(bytes / BYTES_PER_TOKEN), times: bytes / BUDGET }
}

/** Topic files over their budget, the largest first (plan 20 §10/8: listed, not counted in the verdict). */
export function oversized(s: Snapshot): Array<{ path: string; bytes: number }> {
  return size(s, s.topics).files.filter(f => f.bytes > TOPIC_BUDGET).sort((a, b) => b.bytes - a.bytes)
}

export type Change = { since: string; files: Array<{ path: string; then: number; now: number | null; edited: boolean }> } | null

/** What changed since the state the init or the optimizer recorded last (AI/.kb/state.json). */
export function change(s: Snapshot): Change {
  const raw = s.texts.get(STATE)
  if (raw === undefined) return null
  let stamp: unknown
  try {
    stamp = (JSON.parse(raw) as { stamp?: unknown }).stamp
  } catch {
    return null
  }
  const files = Object.entries(stateFiles(raw)).map(([path, then]) => {
    const text = s.texts.get(path)
    return { path, then: then.bytes, now: text === undefined ? null : bytesOf(text), edited: text === undefined || s.hashes.get(path) !== then.sha256 }
  })
  return { since: typeof stamp === 'string' ? stamp : '?', files }
}

export type State = { stamp: string; files: Record<string, { bytes: number; sha256: string }> }

/** The state to record for these files, as the init and the optimizer write it; a file the snapshot did not read is left out. */
export function stateOf(s: Snapshot, paths: string[], stamp: string): State {
  const files: State['files'] = {}
  for (const path of paths) {
    const text = s.texts.get(path)
    const hash = s.hashes.get(path)
    if (text !== undefined && hash !== undefined) files[path] = { bytes: bytesOf(text), sha256: hash }
  }
  return { stamp, files }
}
