// The guard of a write to the knowledge base (plan 21 §2.2): the files are backed up before the init or the learning
// writes, and compared after. The init never removes or replaces a line (a CLAUDE.md's text moved word for word into
// AGENTS.md aside), leaves no placeholder, maps every topic file and leaves the frame whole; the learning may correct
// a line, and the guard lists each one, singling out a person's decision, which it must never take out on its own.
// The optimizer's split (plan 32) is held as the init is (a line moves word for word, never goes), without the frame's
// checks; its tidy as the learning is (a logged correction, never a person's decision).
import type { Host, Snapshot } from './files'
import { POLICY } from './files'
import { limitsOf } from './limits'
import { deadRefs, ignores } from './refs'
import { bytesOf } from './text'

export type Writer = 'init' | 'learn' | 'split' | 'tidy'

/** A write that may only move lines, never change them: the init and the optimizer's split. */
const strict = (by: Writer) => by === 'init' || by === 'split'

export { POLICY }
export const LEARN_LOG = 'AI/.kb/learn-log.md'

/** The knowledge base's files a write may touch: what is backed up before it, and compared after. */
export function kbPaths(s: Snapshot, by: Writer): string[] {
  const out = new Set<string>([...s.loaded, ...s.topics])
  for (const p of ['AGENTS.md', 'CLAUDE.md', '.claude/CLAUDE.md']) if (s.files.includes(p)) out.add(p)
  for (const f of s.files) if (/^AI\/[^/]+\.md$/.test(f)) out.add(f)
  if (by === 'init' && s.files.includes('.gitignore')) out.add('.gitignore')
  return [...out].sort()
}

/** Reads the texts of these files; a file that is not there is left out. */
export async function readTexts(host: Host, paths: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  for (const p of paths) {
    const t = await host.read(p)
    if (t !== undefined) out.set(p, t)
  }
  return out
}

export type FileChange = { path: string; status: 'new' | 'changed' | 'gone'; added: number; removed: number; bytes: [number | null, number | null] }

export type GuardKind = 'removed' | 'correction' | 'person' | 'gone' | 'placeholder' | 'unmapped' | 'frame' | 'budget' | 'dead'

export type GuardFinding = { kind: GuardKind; error: boolean; file: string; text: string }

/** `extended`: lines a split kept whole and added a sentence to, the map's row of a topic file split (plan 36 §3.3). */
export type Guard = { changes: FileChange[]; moved: number; extended?: number; findings: GuardFinding[]; errors: number }

const lines = (t: string) => t.split('\n').map(l => l.replace(/\s+$/, ''))
// A line that says something: not blank, not a table's frame or a rule.
const meaningful = (l: string) => l.trim() !== '' && !/^\s*(\|[\s|:-]*\||-{3,}|\*{3,}|_{3,})\s*$/.test(l)

/** The lines of `a` that `b` lacks, each as often as `a` has it more. */
function minus(a: string[], b: string[]): string[] {
  const left = new Map<string, number>()
  for (const l of b) left.set(l, (left.get(l) ?? 0) + 1)
  const out: string[] = []
  for (const l of a) {
    const n = left.get(l) ?? 0
    if (n > 0) left.set(l, n - 1)
    else out.push(l)
  }
  return out
}

// A person's decision: a line under a "won't do" heading, or one that says who decided.
const DECISION_HEADING = /won.?t do|not (to )?build|declined/i
const DECIDED = /\bdecided by\b|\bdecision\b|\bdecided\b/i

/**
 * A line's words without its references to files and sections (`AI/FRONTEND.md` §22, §24 and §25; section 13): a
 * decision whose line differs from a new one only there was re-pointed, its words kept. On the second project a tidy's
 * 115 re-pointed references were undone for five such lines (plan 36 §15).
 */
export function refless(line: string): string {
  return line
    .replace(/`/g, '')
    .replace(/[\w./-]*\.md\b/g, ' ')
    .replace(/§+\s*\d+(?:\.\d+)*(?:\s*[–-]\s*\d+(?:\.\d+)*)?/g, ' ')
    .replace(/\bsections?\s+\d+(?:\.\d+)*(?:\s*[–-]\s*\d+(?:\.\d+)*)?/gi, ' ')
    .replace(/\b(?:and|or)\b|[,;]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function headingAbove(text: string, line: string): string {
  let heading = ''
  for (const l of lines(text)) {
    if (/^#{1,6}\s/.test(l)) heading = l
    if (l === line) return heading
  }
  return heading
}

function cut(s: string, n = 160): string {
  const t = s.trim()
  return t.length > n ? t.slice(0, n - 1) + '…' : t
}

/**
 * Compares the backed-up texts with the project now. `after` is the project's snapshot now, `texts` the knowledge
 * base's files now (`kbPaths` of it, read): the snapshot alone does not read a topic file the core does not name.
 */
export function guard(before: Map<string, string>, after: Snapshot, texts: Map<string, string>, by: Writer): Guard {
  const all = new Map(after.texts)
  for (const [p, t] of texts) all.set(p, t)
  const paths = [...new Set([...before.keys(), ...texts.keys()])].sort()
  const added = new Map<string, string[]>()
  const removed = new Map<string, string[]>()
  const changes: FileChange[] = []
  for (const p of paths) {
    const a = before.get(p)
    const b = texts.get(p)
    if (a === b) continue
    const la = a === undefined ? [] : lines(a)
    const lb = b === undefined ? [] : lines(b)
    const plus = minus(lb, la).filter(meaningful)
    const less = minus(la, lb).filter(meaningful)
    if (a !== undefined && b !== undefined && !plus.length && !less.length) continue // line endings or blank lines only
    added.set(p, plus)
    removed.set(p, less)
    changes.push({ path: p, status: a === undefined ? 'new' : b === undefined ? 'gone' : 'changed', added: plus.length, removed: less.length, bytes: [a === undefined ? null : bytesOf(a), b === undefined ? null : bytesOf(b)] })
  }
  const findings: GuardFinding[] = []
  const add = (kind: GuardKind, error: boolean, file: string, text: string) => findings.push({ kind, error, file, text })
  // A removed line found among another file's new lines was moved there (a CLAUDE.md's text into AGENTS.md).
  const elsewhere = (p: string, l: string) => [...added.entries()].some(([q, ls]) => q !== p && ls.some(x => x.trim() === l.trim()))
  // A split may add a sentence to the map's row of a file it split: the old line whole, then more (a table row's last
  // cell keeps its text, more before its closing bar). Only the split: the init and the learning add rows of their own.
  const stem = (l: string) => l.replace(/\s*\|\s*$/, '').trimEnd()
  const grown = (p: string, l: string) => by === 'split' && (added.get(p) ?? []).some(x => x.startsWith(stem(l)) && x.length > stem(l).length + 1)
  // A line whose replacement in the same file differs only in its references (a tidy pointing them at a split's file).
  const repointed = (p: string, l: string) => {
    const w = refless(l)
    return w.length > 0 && (added.get(p) ?? []).some(x => x !== l && refless(x) === w)
  }
  let moved = 0
  let extended = 0
  for (const [p, ls] of removed) {
    const old = before.get(p) ?? ''
    for (const l of ls) {
      if (elsewhere(p, l)) {
        moved++
        continue
      }
      if (grown(p, l)) {
        extended++
        continue
      }
      if (!texts.has(p)) continue // a file gone is said once, below
      if (strict(by)) add('removed', true, p, `a line that was there is gone: "${cut(l)}"`)
      else if (repointed(p, l)) add('correction', false, p, `"${cut(l)}": a decision's references re-pointed, its words kept; the log keeps the old text`)
      else if (DECIDED.test(l) || DECISION_HEADING.test(headingAbove(old, l))) add('person', true, p, `a person's decision was changed or removed: "${cut(l)}"; restore it and list it for the user instead`)
      else add('correction', false, p, `"${cut(l)}": a correction, so the log must keep this old text`)
    }
  }
  for (const c of changes) if (c.status === 'gone') add('gone', strict(by), c.path, 'the file is gone')
  // A line moved word for word from another file is not new: one that talks about placeholders keeps its `{{…}}`.
  const gone = new Set([...removed.values()].flat().map(l => l.trim()))
  for (const [p, ls] of added) for (const l of ls) if (/\{\{[^}]*\}\}/.test(l) && !gone.has(l.trim())) add('placeholder', strict(by), p, `a placeholder is left: "${cut(l)}"`)
  // Every topic file under AI/ is named in the core; a new one unnamed is the guard's to say.
  const core = after.loaded.map(f => all.get(f) ?? '').join('\n')
  for (const f of [...texts.keys()].filter(f => /^AI\/[^/]+\.md$/.test(f) && f !== POLICY && !core.includes(f))) {
    const isNew = !before.has(f)
    if (isNew || strict(by)) add('unmapped', isNew, f, isNew ? 'a new topic file the core\'s map does not name' : 'a topic file the core\'s map does not name (it was so before)')
  }
  if (by === 'init') {
    if (!texts.has(POLICY)) add('frame', true, POLICY, 'there is no policy')
    else if (!core.includes(POLICY)) add('frame', true, POLICY, 'the core does not name the policy')
    if (!core.includes('learn-log.md')) add('frame', true, after.loaded[0] ?? 'AGENTS.md', 'the core has no learning rule (it names AI/.kb/learn-log.md)')
    if (!ignores(after)('AI/.kb/state.json')) add('frame', true, '.gitignore', 'AI/.kb/ is not ignored')
  }
  const coreBytes = after.loaded.reduce((sum, f) => sum + bytesOf(all.get(f) ?? ''), 0)
  const touched = new Set(changes.map(c => c.path))
  // The project's own size limits, from its policy's line (plan 28).
  const limits = limitsOf(texts.get(POLICY))
  if (after.loaded.some(f => touched.has(f)) && coreBytes > limits.core) add('budget', false, after.loaded.join(' + '), `the core is ${coreBytes} B, over its ${limits.core} B size limit: suggest the forge-kb-check skill`)
  for (const c of changes) {
    const now = c.bytes[1]
    if (now !== null && !after.loaded.includes(c.path) && c.path.startsWith('AI/') && c.path.endsWith('.md') && now > limits.topic) add('budget', false, c.path, `${now} B, over a topic file's ${limits.topic} B size limit: suggest the forge-kb-check skill`)
  }
  // A dead reference counts only on a line this write added.
  const snap: Snapshot = { ...after, texts: all }
  for (const d of deadRefs(snap, [...touched].filter(p => p.endsWith('.md') && texts.has(p)))) {
    if (d.kind !== 'dead') continue
    const l = lines(all.get(d.file) ?? '')[d.line - 1] ?? ''
    if ((added.get(d.file) ?? []).includes(l)) add('dead', false, d.file, `line ${d.line} names \`${d.ref}\`, which is not in the project`)
  }
  return { changes, moved, ...(extended ? { extended } : {}), findings, errors: findings.filter(f => f.error).length }
}

const SIGN: Record<GuardKind, string> = { removed: '✗', person: '✗', gone: '✗', placeholder: '✗', unmapped: '✗', frame: '✗', correction: '•', budget: '▲', dead: '▲' }

/** The guard's answer, as the skill's model reads it. */
export function guardText(g: Guard, by: Writer): string {
  const L = ['# The guard', '']
  if (!g.changes.length) L.push('Nothing in the knowledge base changed.')
  for (const c of g.changes) {
    const size = c.status === 'gone' ? 'gone' : c.status === 'new' ? `new, ${c.bytes[1]} B` : `${c.bytes[0]} → ${c.bytes[1]} B`
    L.push(`- \`${c.path}\`: ${size}; +${c.added} line(s)${c.removed ? `, −${c.removed}` : ''}.`)
  }
  if (g.moved) L.push(`- ${g.moved} line(s) moved word for word to another file.`)
  if (g.extended) L.push(`- ${g.extended} line(s) of the map kept whole, with a sentence added about the new files.`)
  const errors = g.findings.filter(f => f.error)
  const notes = g.findings.filter(f => !f.error)
  if (errors.length) {
    L.push('', `**${errors.length} error(s): fix them${strict(by) ? ' (a line that was there comes back from the backup)' : ''}, then run the guard again, once.**`)
    for (const f of errors) L.push(`- ${SIGN[f.kind]} \`${f.file}\`: ${f.text}`)
  }
  if (notes.length) {
    L.push('', '**Notes:**')
    for (const f of notes) L.push(`- ${SIGN[f.kind]} \`${f.file}\`: ${f.text}`)
  }
  if (!errors.length) L.push('', 'The guard found no error.')
  return L.join('\n')
}
