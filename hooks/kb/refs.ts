// Dead references (plan 15 §16.2, M4): backticked paths in the knowledge base that name nothing in the project.
// Tuned on a large real knowledge base (plan 18 §9/10), where a plain "does it exist" gave 447 false findings.
import type { Snapshot } from './files'
import { dirOf, norm, prose, spans } from './text'

// A missing path counts against the knowledge base only when it points into this project: its folder exists here, the
// item (a file with an extension, or a folder written with a closing slash) does not. The others are listed, not counted:
// - bare: a file name with no folder, perhaps a program or a per-user file;
// - outside: its folder is not shown to be here (another repository, a branch, a registry key), or it may be a route
//   or a member rather than a file.
//
// A section named by its title alone (`see "Language"`) whose heading stands in another file of the knowledge base, and
// not in the line's own, is dead too (kind `section`, its `home` the file that holds it): a split moves sections, and
// the title alone no longer leads there (live check, plan 32 §15: nine of them after a split).
export type DeadRef = { file: string; line: number; ref: string; kind: 'dead' | 'bare' | 'outside' | 'section'; home?: string }

const EXT = new Set(('md ts tsx js jsx mjs cjs json jsonc py cs csproj sln slnx props targets xaml razor cshtml html css scss ' +
  'yml yaml xml toml ini cfg conf config txt bat cmd ps1 psm1 sh wav mp3 mp4 gif png jpg jpeg svg ico pdf lock sql ' +
  'go rs java kt swift rb php c h cpp hpp').split(' '))

function extOf(name: string): string {
  return name.includes('.') ? (name.split('.').pop() ?? '').toLowerCase() : ''
}

export function looksLikePath(span: string): boolean {
  if (/\s/.test(span) || /^[a-z]+:\/\//i.test(span) || /^[A-Za-z]:[\\/]/.test(span)) return false
  if (/[*?<>{}|$@=(),;'"!]/.test(span) || /^[~/-]/.test(span) || span.startsWith('..')) return false
  const p = span.replace(/\\/g, '/').replace(/:\d+(-\d+)?$/, '')
  const last = p.split('/').filter(Boolean).pop() ?? ''
  if (EXT.has(extOf(last))) return true
  return /^[\w.-]+(\/[\w.-]+)+\/?$/.test(p) && p.includes('/') && !/^\d/.test(p)
}

/** A small .gitignore matcher: enough to leave out what each person keeps locally. */
export function ignorer(gitignore: string | undefined): (path: string) => boolean {
  const rules: Array<{ re: RegExp; negate: boolean }> = []
  for (let line of (gitignore ?? '').split('\n')) {
    line = line.trim()
    if (!line || line.startsWith('#')) continue
    const negate = line.startsWith('!')
    if (negate) line = line.slice(1)
    const dirOnly = line.endsWith('/')
    const body = line.replace(/^\//, '').replace(/\/$/, '')
    const anchored = line.startsWith('/') || body.includes('/')
    const glob = body.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0000/g, '.*')
    rules.push({ re: new RegExp((anchored ? '^' : '(^|/)') + glob + (dirOnly ? '(/|$)' : '(/.*)?$')), negate })
  }
  return path => {
    let out = false
    for (const r of rules) if (r.re.test(path)) out = !r.negate
    return out
  }
}

/** Every .gitignore of the project, each applied below its own folder. */
export function ignores(s: Snapshot): (path: string) => boolean {
  const sets = s.files.filter(f => f === '.gitignore' || f.endsWith('/.gitignore')).map(f => ({ base: dirOf(f), test: ignorer(s.texts.get(f)) }))
  return path => sets.some(x => (x.base === '' ? x.test(path) : path.startsWith(x.base + '/') && x.test(path.slice(x.base.length + 1))))
}

/**
 * Backticked paths in these files that name nothing in the project. A path counts as dead only when its folder is
 * shown to be here (from the root, from the file's own folder, or, for a folder of two or more levels, anywhere) and
 * the item itself is not, nor ignored by a .gitignore there: a file moved or renamed. See DeadRef for the rest.
 */
export function deadRefs(s: Snapshot, kb: string[]): DeadRef[] {
  const all = s.files
  const set = new Set(all)
  const dirs = new Set<string>()
  for (const f of all) {
    let d = dirOf(f)
    while (d && !dirs.has(d)) {
      dirs.add(d)
      d = dirOf(d)
    }
  }
  const names = new Set(all.map(f => f.slice(f.lastIndexOf('/') + 1)))
  const bySuffix = (q: string) => [...dirs].filter(d => d.endsWith('/' + q))
  const ignored = ignores(s)
  const out: DeadRef[] = []
  for (const file of kb) {
    for (const { line, span } of spans(s.texts.get(file) ?? '')) {
      if (!looksLikePath(span)) continue
      const p = norm(span.replace(/:\d+(-\d+)?$/, ''))
      if (!p || ignored(p)) continue
      const local = norm(dirOf(file) + '/' + p)
      const exists = (q: string) => set.has(q) || dirs.has(q)
      if (exists(p) || exists(local)) continue
      if (!p.includes('/')) {
        if (!names.has(p)) out.push({ file, line, ref: span, kind: 'bare' })
        continue
      }
      if (all.some(f => f.endsWith('/' + p)) || dirs.has(p) || bySuffix(p).length) continue
      if (/^(origin|upstream|features?|releases?|hotfix|bugfix|refs|heads|tags)\//.test(p) || /^HK(CU|LM|EY_)/i.test(p)) {
        out.push({ file, line, ref: span, kind: 'outside' })
        continue
      }
      const parent = dirOf(p)
      const leaf = p.slice(parent.length + 1)
      const homes = [
        ...(dirs.has(parent) ? [parent] : []),
        ...(dirs.has(norm(dirOf(file) + '/' + parent)) ? [norm(dirOf(file) + '/' + parent)] : []),
        ...(parent.includes('/') ? bySuffix(parent) : []),
      ]
      if (homes.some(h => ignored(h + '/' + leaf))) continue
      // Without a file extension or a closing slash, it may be a route, a namespace or a member, not a file.
      const explicit = span.endsWith('/') || EXT.has(extOf(leaf))
      out.push({ file, line, ref: span, kind: homes.length && explicit ? 'dead' : 'outside' })
    }
  }
  return out
}

/** A heading's or a quoted title's words, compared without case, marks or backticks. */
function titleKey(t: string): string {
  return t.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
}

/**
 * Sections these files name by their title alone (`see "Title"`) that stand in another of them: the title is no
 * heading of the line's own file, it is one of another, and the line does not name that file.
 */
export function sectionRefs(s: Snapshot, kb: string[]): DeadRef[] {
  const heads = new Map<string, Set<string>>()
  for (const file of kb) {
    const own = new Set<string>()
    for (const [, line] of prose(s.texts.get(file) ?? '')) {
      const m = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(line)
      if (m) own.add(titleKey(m[1]!))
    }
    heads.set(file, own)
  }
  const out: DeadRef[] = []
  for (const file of kb) {
    for (const [line, text] of prose(s.texts.get(file) ?? '')) {
      for (const m of text.matchAll(/\bsee\s+["\u201c]([^"\u201d\n]{2,80})["\u201d]/gi)) {
        const key = titleKey(m[1]!)
        if (heads.get(file)?.has(key)) continue
        const home = kb.find(f => f !== file && heads.get(f)?.has(key))
        if (!home || text.includes('`' + home + '`')) continue
        out.push({ file, line, ref: m[1]!, kind: 'section', home })
      }
    }
  }
  return out
}
