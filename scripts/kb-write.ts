// The init's and the learning's commands (plan 21 §2–§4), started through kb.mjs:
//   init survey <project>                      what knowledge base there is, and what its frame lacks
//   init templates                             the init's four templates, printed
//   init begin <project>                       back up the knowledge base's files; prints the stamp
//   init end <project> --since <stamp>         the guard; then the recorded state (AI/.kb/state.json)
//   learn begin <project> [--session <id|file>] [--whole] [--propose]
//                                              the mode, the policy, the sizes, what of the session is left to read; a backup
//   learn digest <project> --since <stamp> [--part <n>]
//                                              that part of the session, cut to what a lesson can come from
//   learn end <project> --since <stamp>        the guard; then the harvest's mark (AI/.kb/learn-state.json)
//   learn detect <project> --answer <file>     the learning's detectors (plan 33 §7), checked on the project's
//                                              sessions and kept in AI/.kb/detectors.json; the file is removed once used
// Thin on purpose: it reads files and transcripts, and writes only under the project's AI/.kb/; every decision is in
// hooks/kb/. The only processes it starts are two read-only git commands (the history's size and age, no names).
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { stamp as stampOf } from '../hooks/kb/check.ts'
import { STATE, gather } from '../hooks/kb/files.ts'
import type { Snapshot } from '../hooks/kb/files.ts'
import { LEARN_LOG, POLICY, guard, guardText, kbPaths, readTexts } from '../hooks/kb/guard.ts'
import type { Guard, Writer } from '../hooks/kb/guard.ts'
import { digestParts, forgottenOf, learnMode, markOf, window, withForgotten, withMark } from '../hooks/kb/learn.ts'
import { DETECTORS, admit, detectorsOf, forgotten } from '../hooks/kb/detectors.ts'
import type { DigestEntry } from '../hooks/kb/learn.ts'
import { oversized, size, stateOf } from '../hooks/kb/measure.ts'
import { limitsOf } from '../hooks/kb/limits.ts'
import { surveyOf, surveyText } from '../hooks/kb/survey.ts'
import { sha256 } from '../hooks/kb/text.ts'
import { nodeHost } from './node-host.ts'
import { readDigest, readShellSessions, sessionFile } from './transcripts.ts'

const TEMPLATES = join(import.meta.dirname, '..', 'skills', 'forge-kb-init', 'templates')
const TEMPLATE_FILES: Array<[string, string]> = [
  ['AGENTS.md', 'AGENTS.template.md'],
  ['CLAUDE.md', 'CLAUDE.template.md'],
  ['AI/README.md', 'AI-README.template.md'],
  ['AI/<topic>.md', 'AI-topic.template.md'],
]
const LEARN_STATE = 'AI/.kb/learn-state.json'

export const WRITE_USAGE = [
  'usage: node kb.mjs init survey|begin <project> | init end <project> --since <stamp> | init templates',
  '       node kb.mjs learn begin <project> [--session <id|file>] [--whole] [--propose]',
  '       node kb.mjs learn digest <project> --since <stamp> [--part <n>] | learn end <project> --since <stamp>',
  '       node kb.mjs learn detect <project> --answer <file>',
].join('\n')

type Session = { file: string; id: string; whole: boolean; after: string | null; last: string | null; bounds: number; parts: number; bytes: number }
export type Manifest = { by: Writer; stamp: string; at: string; files: string[]; log?: number; session?: Session }

export function flag(flags: string[], name: string): string | undefined {
  const i = flags.indexOf(name)
  return i >= 0 ? flags[i + 1] : undefined
}

function git(root: string, args: string[]): string | null {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
  return r.status === 0 ? r.stdout.trim() : null
}

/** The history's size and age: two read-only commands, no names or addresses. */
function history(root: string): { commits: number; first: string } | null {
  const count = git(root, ['rev-list', '--count', 'HEAD'])
  const firsts = git(root, ['log', '--max-parents=0', '--format=%as', 'HEAD'])
  if (!count || !firsts) return null
  return { commits: Number(count), first: firsts.split('\n').sort()[0] ?? '?' }
}

export const kbDir = (root: string, ...rest: string[]) => join(root, 'AI', '.kb', ...rest)

export function write(path: string, text: string) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}

const logBytes = (root: string) => (existsSync(join(root, LEARN_LOG)) ? statSync(join(root, LEARN_LOG)).size : 0)

/** Backs up the knowledge base's files under AI/.kb/backup-<stamp>/, with what the end will need. */
export async function backup(root: string, by: Writer, extra: Partial<Manifest>): Promise<Manifest> {
  const host = nodeHost(root)
  const snap = await gather(host)
  const texts = await readTexts(host, kbPaths(snap, by))
  const base = stampOf(new Date())
  let st = base
  for (let n = 2; existsSync(kbDir(root, 'backup-' + st)); n++) st = `${base}-${n}`
  for (const [p, t] of texts) write(kbDir(root, 'backup-' + st, p), t)
  const manifest: Manifest = { by, stamp: st, at: new Date().toISOString(), files: [...texts.keys()], ...extra }
  write(kbDir(root, 'backup-' + st, 'backup.json'), JSON.stringify(manifest, null, 1) + '\n')
  return manifest
}

export function readBackup(root: string, st: string | undefined, by: Writer): { manifest: Manifest; before: Map<string, string> } | string {
  if (!st) return `Give the stamp the ${by} begin printed: --since <stamp>.`
  const dir = kbDir(root, 'backup-' + st)
  let manifest: Manifest
  try {
    manifest = JSON.parse(readFileSync(join(dir, 'backup.json'), 'utf8')) as Manifest
  } catch {
    return `There is no backup ${st} under AI/.kb/: run the ${by} begin first.`
  }
  const before = new Map<string, string>()
  for (const p of manifest.files) before.set(p, readFileSync(join(dir, p), 'utf8'))
  return { manifest, before }
}

/** The guard over the backup and the project now. */
export async function check(root: string, before: Map<string, string>, by: Writer): Promise<{ g: Guard; snap: Snapshot; texts: Map<string, string> }> {
  const host = nodeHost(root)
  const snap = await gather(host)
  const texts = await readTexts(host, [...new Set([...kbPaths(snap, by), ...before.keys()])])
  return { g: guard(before, snap, texts, by), snap, texts }
}

async function init(cmd: string, root: string, flags: string[]): Promise<number> {
  if (cmd === 'survey') {
    const { survey } = await surveyOf(nodeHost(root))
    console.log(surveyText(survey, history(root)))
    return 0
  }
  if (cmd === 'begin') {
    const m = await backup(root, 'init', {})
    console.log(`Backed up ${m.files.length} file(s) to AI/.kb/backup-${m.stamp}/. When the files are written, run: init end . --since ${m.stamp}`)
    return 0
  }
  if (cmd !== 'end') {
    console.log(WRITE_USAGE)
    return 1
  }
  const b = readBackup(root, flag(flags, '--since'), 'init')
  if (typeof b === 'string') {
    console.log(b)
    return 1
  }
  const { g, snap, texts } = await check(root, b.before, 'init')
  const out = [guardText(g, 'init')]
  if (!g.changes.length) rmSync(kbDir(root, 'backup-' + b.manifest.stamp), { recursive: true, force: true })
  else if (g.errors) out.push('', `The state (${STATE}) is written once the guard finds no error.`)
  else {
    // The starting state: the hashes and the core's headings, so that the check sees what changes from here.
    const full: Snapshot = { ...snap, texts: new Map(snap.texts), hashes: new Map(snap.hashes) }
    for (const [p, t] of texts) {
      full.texts.set(p, t)
      full.hashes.set(p, await sha256(t))
    }
    const paths = [...new Set([...snap.loaded, ...snap.topics, ...[...texts.keys()].filter(p => p.startsWith('AI/'))])]
    write(join(root, STATE), JSON.stringify(stateOf(full, paths, new Date().toISOString(), 'forge-kb-init'), null, 1) + '\n')
    out.push('', `The state is recorded (${STATE}); the backup stays in AI/.kb/backup-${b.manifest.stamp}/.`)
  }
  console.log(out.join('\n'))
  return g.errors ? 2 : 0
}

function kb(n: number): string {
  return `${(n / 1024).toFixed(1)} KB`
}

/** The optimizer's logs under AI/.kb/ (its plans, splits and tidies), as one text: a line found there moved or was rewritten. */
function optimizerLogs(root: string): string {
  const dir = join(root, 'AI', '.kb')
  if (!existsSync(dir)) return ''
  return readdirSync(dir)
    .filter(n => /^(optimize|tidy|split)/i.test(n) && /\.(json|md)$/i.test(n))
    .map(n => {
      try {
        return readFileSync(join(dir, n), 'utf8')
      } catch {
        return ''
      }
    })
    .join('\n')
}

/**
 * The learning's detectors (plan 33 §7): the answer file's `{ "detectors": [...] }`, each checked against the knowledge
 * base and the project's sessions (`admit`), kept in AI/.kb/detectors.json. A form error exits 2 and changes nothing.
 */
async function detect(root: string, flags: string[]): Promise<number> {
  const host = nodeHost(root)
  const file = flag(flags, '--answer')
  if (!file) {
    console.log(WRITE_USAGE)
    return 1
  }
  let raw: unknown
  try {
    raw = JSON.parse(readFileSync(resolve(file), 'utf8'))
  } catch (e) {
    console.log(`The answer file ${file} cannot be read as JSON: ${String((e as Error).message)}. Write it again with Write.`)
    return 2
  }
  const snap = await gather(host)
  const files = new Map([...snap.loaded, ...snap.topics].flatMap(p => (snap.texts.has(p) ? [[p, snap.texts.get(p)!] as [string, string]] : [])))
  const r = admit(raw, await readShellSessions(root), detectorsOf(await host.read(DETECTORS)), files, new Date().toISOString())
  if (r.errors.length) {
    console.log(['The detectors were not used, because of their form:', ...r.errors.map(e => '- ' + e), 'Fix these and write the whole answer again.'].join('\n'))
    return 2
  }
  write(join(root, DETECTORS), JSON.stringify({ kind: 'forge-kb-detectors', version: 1, detectors: r.detectors }, null, 1) + '\n')
  rmSync(resolve(file), { force: true })
  const out = ['# Detectors', '']
  for (const id of r.accepted) out.push(`- ✓ \`${id}\`: taken`)
  for (const x of r.rejected) out.push(`- ✗ \`${x.id}\`: ${x.why}`)
  if (!r.accepted.length && !r.rejected.length) out.push('- none given')
  out.push('', `${r.detectors.length} detector(s) in \`${DETECTORS}\`. A rejected one is left out; the rule stays as written.`)
  console.log(out.join('\n'))
  return 0
}

async function learn(cmd: string, root: string, flags: string[]): Promise<number> {
  const host = nodeHost(root)
  if (cmd === 'detect') return detect(root, flags)
  if (cmd === 'begin') {
    const snap = await gather(host)
    if (!snap.loaded.length) {
      console.log('There is no knowledge base here: no CLAUDE.md or AGENTS.md. Nothing to learn into; the forge-kb-init skill sets one up.')
      return 0
    }
    const policy = await host.read(POLICY)
    const set = learnMode(policy)
    const mode = flags.includes('--propose') ? 'proposes first (asked for this run)' : set ? (set === 'writes' ? 'writes on its own' : 'proposes first') + ` (${POLICY})` : policy !== undefined ? `read it in ${POLICY} ("Learning on your own"); writes on its own unless it says otherwise` : 'writes on its own (the default: the project has no policy)'
    const L = ['# Learning', '', `- **Mode:** ${mode}.`]
    L.push(policy !== undefined ? `- **Policy:** \`${POLICY}\`: read it before you write.` : `- **Policy:** the project has none. Use the bar of the template: \`${join(TEMPLATES, 'AI-README.template.md')}\` (the init's).`)
    // The project's own size limits, from its policy's line (plan 28).
    const limits = limitsOf(policy)
    const core = size(snap, snap.loaded, limits.core)
    const over = oversized(snap, limits.topic)
    L.push(`- **Core:** ${core.bytes} B of its ${limits.core} B size limit${limits.set ? ` (${POLICY})` : ''}${core.bytes > limits.core ? ' (over)' : ''}; topic files over their ${limits.topic} B size limit: ${over.length ? over.map(f => `\`${f.path}\` ${f.bytes} B`).join(', ') : 'none'}.`)
    // What the person removed since the learning added it (plan 33 §7): never added again.
    const logPath = join(root, LEARN_LOG)
    if (existsSync(logPath)) {
      const stateRaw = await host.read(LEARN_STATE)
      const before = forgottenOf(stateRaw)
      const gone = forgotten(readFileSync(logPath, 'utf8'), [...snap.texts.values()], optimizerLogs(root), before)
      if (gone.length > before.length) write(join(root, LEARN_STATE), withForgotten(stateRaw, gone))
      if (gone.length) L.push(`- **Forgotten:** the user removed these entries since they were added; never add them again: ${gone.map(t => `"${t.length > 100 ? t.slice(0, 99) + '…' : t}"`).join('; ')}.`)
    }
    const whole = flags.includes('--whole')
    const file = sessionFile(root, flag(flags, '--session'))
    let session: Session | undefined
    if (!file) L.push('- **Session:** no transcript of this project found; learn from what is in your context.')
    else {
      const id = basename(file, '.jsonl')
      const after = markOf(await host.read(LEARN_STATE), id)
      const entries = await readDigest(file)
      const w = window(entries, { after, whole })
      const parts = digestParts(w.entries)
      const bytes = parts.reduce((s, p) => s + Buffer.byteLength(p), 0)
      session = { file, id, whole, after, last: w.last, bounds: w.bounds, parts: w.entries.length ? parts.length : 0, bytes }
      const head = `- **Session:** \`${id}\`${whole ? ' (a past session: read it to its end)' : ''}; ${w.bounds} compaction(s) or /clear; ${after ? `harvested up to ${after}` : 'not harvested before'}.`
      L.push(head)
      if (!w.entries.length) L.push(whole ? '  - Nothing left to read in it.' : '  - Nothing to read: what is not harvested yet is in your context.')
      else L.push(`  - **To read:** ${kb(bytes)} in ${session.parts} part(s), ${w.from} to ${w.to} (UTC): \`learn digest . --since <stamp> --part <n>\`${session.parts > 1 ? '. Hand each part to a subagent and ask it for candidates with their evidence; judge them yourself' : ''}.`)
    }
    const m = await backup(root, 'learn', { log: logBytes(root), ...(session ? { session } : {}) })
    L.push(`- **Backup:** \`AI/.kb/backup-${m.stamp}/\`. The stamp: ${m.stamp}. When you are done: \`learn end . --since ${m.stamp}\`.`)
    console.log(L.join('\n').replace(/<stamp>/g, m.stamp))
    return 0
  }
  const b = readBackup(root, flag(flags, '--since'), 'learn')
  if (typeof b === 'string') {
    console.log(b)
    return 1
  }
  const s = b.manifest.session
  if (cmd === 'digest') {
    if (!s) {
      console.log('This run read no session: learn from your context.')
      return 0
    }
    const all: DigestEntry[] = await readDigest(s.file)
    const w = window(s.last ? all.filter(e => e.ts <= s.last!) : all, { after: s.after, whole: s.whole })
    const parts = digestParts(w.entries)
    const n = Number(flag(flags, '--part') ?? '1')
    const part = parts[n - 1]
    if (!part) {
      console.log(`There are ${parts.length} part(s); there is no part ${n}.`)
      return 1
    }
    console.log([`# Session ${s.id}, part ${n} of ${parts.length}`, '', 'One line a tool call (→), an error (✗), a subagent\'s answer (← agent), a compaction (———). Long texts are cut.', '', part].join('\n'))
    return 0
  }
  if (cmd !== 'end') {
    console.log(WRITE_USAGE)
    return 1
  }
  const { g } = await check(root, b.before, 'learn')
  const out = [guardText(g, 'learn')]
  if (g.changes.length && logBytes(root) === (b.manifest.log ?? 0)) out.push('', `✗ The writes are not in the log: add them to \`${LEARN_LOG}\` (newest first: the task, then what was written where, with its evidence).`)
  if (!g.changes.length) rmSync(kbDir(root, 'backup-' + b.manifest.stamp), { recursive: true, force: true })
  if (s?.last) {
    write(join(root, LEARN_STATE), withMark(await host.read(LEARN_STATE), s.id, s.last, new Date().toISOString()))
    out.push('', `The session \`${s.id}\` is harvested up to ${s.last}.`)
  }
  console.log(out.join('\n'))
  return g.errors ? 2 : 0
}

export async function writeMain(argv: string[]): Promise<number> {
  const [group, cmd, project, ...flags] = argv
  if (group === 'init' && cmd === 'templates') {
    for (const [as, file] of TEMPLATE_FILES) console.log([`## ${as}`, '', '~~~~markdown', readFileSync(join(TEMPLATES, file), 'utf8').trimEnd(), '~~~~', ''].join('\n'))
    return 0
  }
  if (!cmd || !project) {
    console.log(WRITE_USAGE)
    return 1
  }
  const root = resolve(project)
  return group === 'init' ? init(cmd, root, flags) : learn(cmd, root, flags)
}
