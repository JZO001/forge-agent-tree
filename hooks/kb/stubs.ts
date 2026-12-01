// A split's stubs (plan 36 §3.3): where a section moved out of a topic file, its heading stays, and under it a pointer,
// "Moved word for word to `X.md` on …", so that an old reference (`FRONTEND.md` §22) still leads to it. This finds
// the stubs, and the references that reach a moved section through its old place: the next tidy may point them at the
// file that holds it now (plan 36 §12, question 12). Pure: imports only the text helpers.
import { MOVED, dirOf, norm, prose } from './text'

/** A moved section's old place: the file, the heading's line, its number ("22", "2.5") or none, its title, and where it went. */
export type Stub = { file: string; line: number; number?: string; title: string; home: string }

/** A heading's number and title: "## 22. The component detail dialog" → 22, "The component detail dialog". */
export function headingParts(line: string): { level: number; number?: string; title: string } | undefined {
  const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
  if (!m) return undefined
  const n = /^(\d+(?:\.\d+)*)\.?\s+(.*)$/.exec(m[2]!)
  return n ? { level: m[1]!.length, number: n[1]!, title: n[2]! } : { level: m[1]!.length, title: m[2]! }
}

/** The stubs of one file: a heading whose next line with text is a pointer naming a Markdown file. */
export function stubsOf(file: string, text: string): Stub[] {
  const out: Stub[] = []
  const lines = prose(text)
  for (let i = 0; i < lines.length; i++) {
    const [n, line] = lines[i]!
    const h = headingParts(line)
    if (!h) continue
    const next = lines.slice(i + 1).find(([, l]) => l.trim() !== '')
    if (!next || !MOVED.test(next[1])) continue
    const m = /`([^`]+\.md)`/.exec(next[1])
    if (!m) continue
    const home = m[1]!.includes('/') ? norm(m[1]!) : norm(dirOf(file) + '/' + m[1]!)
    out.push({ file, line: n, ...(h.number ? { number: h.number } : {}), title: h.title, home })
  }
  return out
}

/** A reference to a moved section through its old place: where it stands, the line's text, and where the section is now. */
export type MovedRef = { file: string; line: number; quote: string; ref: string; home: string }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const base = (p: string) => p.slice(p.lastIndexOf('/') + 1)

// A list of section numbers after the first: "§22, §24 and §25", "sections 3.1 and 3.2", "§22–23" (the model's tidy
// found such references the first numbers alone missed, plan 36 §15).
const NUM = '\\d+(?:\\.\\d+)*'
// a later item is a section number, not a year or a date: at most three digits before its dot
const ITEM = '\\d{1,3}(?:\\.\\d+)*(?!\\d)'
const LIST = `${NUM}(?:\\s*(?:,|\\band\\b|\\bor\\b|&|[–-])\\s*(?:§\\s*|sections?\\s+)?${ITEM})*`
const numbersIn = (list: string) => [...list.matchAll(new RegExp(NUM, 'g'))].map(m => m[0])

/**
 * The lines of these texts that name a moved section by its number through the file it left: "`FRONTEND.md` §22",
 * "AI/FRONTEND.md section 22", a list after either ("§22, §24 and §25"), or in that file itself "§22". A stub's own
 * pointer is none.
 */
export function movedRefs(texts: Map<string, string>, stubs: Stub[]): MovedRef[] {
  const out: MovedRef[] = []
  const numbered = stubs.filter(s => s.number)
  if (!numbered.length) return out
  const byFile = new Map<string, Map<string, Stub>>()
  for (const s of numbered) byFile.set(s.file, (byFile.get(s.file) ?? new Map()).set(s.number!, s))
  for (const [file, text] of texts) {
    for (const [n, line] of prose(text)) {
      if (MOVED.test(line) || /^#{1,6}\s/.test(line)) continue
      for (const [left, nums] of byFile) {
        // the name whole ("SUB_FRONTEND.md" is not "FRONTEND.md"); in the file itself a bare "§14", not another file's
        // "`FRONTEND_GRIDS.md` §14" (thirteen of those were counted after the second project's tidy, plan 36 §15)
        const named = new RegExp(`(?<![\\w.-])${esc(base(left))}\`?\\)?,?\\s*(?:§\\s*|sections?\\s+)(${LIST})`, 'gi')
        const own = file === left ? new RegExp(`(?:^|[\\s(])(?<!\\.md\`?[\\s,)]*)§\\s*(${LIST})`, 'g') : null
        for (const re of [named, own]) {
          if (!re) continue
          for (const m of line.matchAll(re)) {
            for (const num of numbersIn(m[1]!)) {
              const s = nums.get(num)
              if (s) out.push({ file, line: n, quote: line.trim().slice(0, 160), ref: `${base(left)} §${s.number}`, home: s.home })
            }
          }
        }
      }
    }
  }
  // one finding a line and a section
  return [...new Map(out.map(r => [`${r.file}:${r.line}:${r.ref}`, r])).values()]
}
