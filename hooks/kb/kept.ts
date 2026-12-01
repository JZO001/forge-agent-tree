// What the tidy left as it is on purpose (plan 36 §4.2): a repeat or a stale text the model looked at and kept, with
// why (two entries of one form about different things, a heading a split left behind, a repeat the text needs).
// `tidy write` records them in AI/.kb/kept.json; the check lists them apart and leaves them out of the verdict while
// their quotes stand as they were, so that one tidy settles the verdict. Pure: no file is read or written here.
import { flat } from './text'

/** Where the kept findings are recorded, relative to the project's root. */
export const KEPT = 'AI/.kb/kept.json'

export type KeptQuote = { file: string; quote: string }
/**
 * A finding kept on purpose, why, and when (ISO 8601): a repeat (two quotes) or a stale text (one), kept by a tidy; a
 * reference through a moved section's old place (`moved`, its line; plan 36 §12/12); a topic file a plan kept whole
 * over its size limit (`whole`, its path and its `bytes` then: a candidate again once it grew by a tenth; plan 36 §3.5).
 */
export type Kept = { kind: 'repeat' | 'stale' | 'moved' | 'whole'; a: KeptQuote; b?: KeptQuote; bytes?: number; why: string; at: string }

const isQuote = (q: unknown): q is KeptQuote =>
  !!q && typeof q === 'object' && typeof (q as KeptQuote).file === 'string' && typeof (q as KeptQuote).quote === 'string'

/** The kept findings in a kept.json's text; none where it is missing or not of the form, and an entry not of it left out. */
export function keptOf(raw: string | undefined): Kept[] {
  if (raw === undefined) return []
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return []
  }
  const list = (value as { kept?: unknown } | null)?.kept
  if (!Array.isArray(list)) return []
  return list.filter(
    (k): k is Kept =>
      !!k &&
      typeof k === 'object' &&
      (k.kind === 'repeat' ? isQuote(k.b) : k.kind === 'whole' ? typeof k.bytes === 'number' : k.kind === 'stale' || k.kind === 'moved') &&
      isQuote(k.a) &&
      typeof k.why === 'string' &&
      typeof k.at === 'string',
  )
}

const side = (q: KeptQuote) => flat(q.quote)

/**
 * A finding's identity: its quotes, Markdown's marks and spacing aside, a repeat's two sides in either order; a file
 * kept whole, its path. Lines and files are left out: they change as the files change, and a split moves the text word
 * for word to another file (plan 36 §3). A quote that changed is a new finding, which counts again.
 */
export function keptKey(k: Pick<Kept, 'kind' | 'a' | 'b'>): string {
  if (k.kind === 'whole') return 'whole\u0001' + k.a.file
  if (k.kind === 'moved') return 'moved\u0001' + side(k.a)
  if (k.kind === 'stale' || !k.b) return 'stale\u0001' + side(k.a)
  return 'repeat\u0001' + [side(k.a), side(k.b)].sort().join('\u0001')
}

/** The list with the new ones added; a finding kept again takes its newer reason and date. */
export function mergeKept(old: Kept[], add: Kept[]): Kept[] {
  const byKey = new Map(old.map(k => [keptKey(k), k]))
  for (const k of add) byKey.set(keptKey(k), k)
  return [...byKey.values()]
}

/** kept.json's text. */
export function keptJson(list: Kept[]): string {
  return JSON.stringify({ kind: 'forge-kb-kept', version: 1, kept: list }, null, 1) + '\n'
}

/** Findings parted into those that count and those kept, each kept one with its record. */
export function partKept<T>(items: T[], keyOf: (t: T) => string, kept: Kept[]): { counted: T[]; kept: Array<{ item: T; k: Kept }> } {
  const byKey = new Map(kept.map(k => [keptKey(k), k]))
  const counted: T[] = []
  const out: Array<{ item: T; k: Kept }> = []
  for (const item of items) {
    const k = byKey.get(keyOf(item))
    if (k) out.push({ item, k })
    else counted.push(item)
  }
  return { counted, kept: out }
}
