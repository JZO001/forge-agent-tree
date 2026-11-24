// The knowledge-base tools' text and path helpers (plan 20 §2.1): pure, with no import, so that the mod, the tests and
// the skills' Node script (`scripts/kb.mjs`) run the very same code. Nothing here reads or writes a file.

/** A path with forward slashes, without `.`, `..` or empty parts. */
export function norm(path: string): string {
  const out: string[] = []
  for (const part of path.replace(/\\/g, '/').split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return out.join('/')
}

export function dirOf(path: string): string {
  const i = path.lastIndexOf('/')
  return i < 0 ? '' : path.slice(0, i)
}

/** The UTF-8 bytes of a text. */
export function bytesOf(text: string): number {
  return new TextEncoder().encode(text).length
}

/** The SHA-256 of a text's UTF-8 bytes, in hex: what a file's bytes give when it is read as UTF-8 text. */
export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}

const FENCE = /^\s*(```|~~~)/

export function isFence(line: string): boolean {
  return FENCE.test(line)
}

/** Lines outside code fences, with their 1-based numbers. */
export function prose(text: string): Array<[number, string]> {
  const out: Array<[number, string]> = []
  let fence = false
  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\r$/, '')
    if (isFence(line)) {
      fence = !fence
      return
    }
    if (!fence) out.push([i + 1, line])
  })
  return out
}

/** Backticked spans of a text outside code fences, with their lines. */
export function spans(text: string): Array<{ line: number; span: string }> {
  const out: Array<{ line: number; span: string }> = []
  for (const [n, line] of prose(text)) for (const m of line.matchAll(/`([^`\n]+)`/g)) out.push({ line: n, span: m[1] ?? '' })
  return out
}

// ---- word for word: repeats (M3) and quotes ----

export function words(text: string): string[] {
  return text.toLowerCase().replace(/[`*_>#|]/g, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []
}

export function shingles(ws: string[]): Set<string> {
  const out = new Set<string>()
  for (let i = 0; i + 3 <= ws.length; i++) out.add(ws.slice(i, i + 3).join(' '))
  return out
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  let both = 0
  for (const x of a) if (b.has(x)) both++
  return both / (a.size + b.size - both || 1)
}

export function firstLine(text: string): string {
  return (text.split('\n').find(l => l.trim()) ?? '').trim().slice(0, 160)
}

/** A text without Markdown's emphasis and code marks, its white space folded: how quotes are compared. */
export function flat(s: string): string {
  return s.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim()
}

/** The 1-based lines where a quote starts, none when the quote is not in the text word for word (marks and spacing aside). */
export function locateAll(text: string, quote: string): number[] {
  const q = flat(quote)
  if (q.length < 8) return []
  const starts: number[] = []
  let acc = ''
  for (const l of text.split('\n')) {
    starts.push(acc.length)
    acc += flat(l) + ' '
  }
  const out: number[] = []
  for (let at = acc.indexOf(q); at >= 0; at = acc.indexOf(q, at + 1)) {
    let line = 0
    while (line + 1 < starts.length && (starts[line + 1] ?? Infinity) <= at) line++
    if (!out.includes(line + 1)) out.push(line + 1)
  }
  return out
}

export function locate(text: string, quote: string): number | null {
  return locateAll(text, quote)[0] ?? null
}
