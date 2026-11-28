// The optimizer's commands (plan 32 §2), started through kb.mjs:
//   optimize plan <project>                       the model's task: the blocks, the sample of tasks, the answer's form
//   optimize plan <project> --answer <file>       the rules and the balance over the model's plan: the report
//   optimize write <project>                      the last plan, if it says split: a backup, the verbatim move, the
//                                                 line check (restored on a miss), the guard, the state
//   optimize tidy <project>                       the edits' task, from the last check's findings
//   optimize tidy-full <project> [--go] [--file <path>]
//                                                 the full pass: its estimate (a stop over 200 KB without --go), the
//                                                 files, and the task each file's subagent gets
//   optimize tidy <project> --answer <file> [--full]
//                                                 the edits tried on copies: the numbered list to approve
//   optimize tidy-write <project> [--keep 1,2,5]  the last list (all, or the numbers kept): a backup, the edits, the
//                                                 log's replay (restored on a miss), the guard, the change log, the state
// Thin on purpose: it reads files and transcripts, and writes only the knowledge base on `write` and `tidy-write`, and
// its reports under AI/.kb/; every decision is in hooks/kb/optimize.ts and reads.ts. It starts no process.
import { readFileSync, rmSync, statSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { machine, stamp } from '../hooks/kb/check.ts'
import type { Findings, Machine, Summary } from '../hooks/kb/check.ts'
import { STATE, gather } from '../hooks/kb/files.ts'
import type { Snapshot } from '../hooks/kb/files.ts'
import { POLICY, guardText } from '../hooks/kb/guard.ts'
import { limitsOf } from '../hooks/kb/limits.ts'
import { stateOf } from '../hooks/kb/measure.ts'
import {
  OPTIMIZE_LATEST, applyEdits, applyRules, balance, changeLog, draft, findingCount, fullEstimate, fullPrompt, lineCheck,
  optimizePaths, parsePlan, parseTidy, planPrompt, planReport, replay, split, tidyPrompt, tidyReport, unaccounted, workOf,
} from '../hooks/kb/optimize.ts'
import type { Draft, DraftFile, Edit, OptimizeSummary, Target, TidyAnswer } from '../hooks/kb/optimize.ts'
import { MODEL_TASKS, SAMPLE_MIN, sample, topicReads } from '../hooks/kb/reads.ts'
import type { Task } from '../hooks/kb/reads.ts'
import { bytesOf } from '../hooks/kb/text.ts'
import { backup, check as guarded, flag, write } from './kb-write.ts'
import { nodeHost } from './node-host.ts'
import { readSessions, readWork } from './transcripts.ts'

export const OPTIMIZE_USAGE = [
  'usage: node kb.mjs optimize plan <project> [--answer <file>] | optimize write <project>',
  '       node kb.mjs optimize tidy <project> [--answer <file> [--full]] | optimize tidy-full <project> [--go] [--file <path>]',
  '       node kb.mjs optimize tidy-write <project> [--keep 1,2,5]',
].join('\n')

const SAMPLE = 'AI/.kb/optimize-sample.json'
const CHECK_LATEST = 'AI/.kb/check-latest.json'
const NO_KB = 'There is no knowledge base here: no CLAUDE.md, .claude/CLAUDE.md, CLAUDE.local.md or AGENTS.md. Nothing to optimize; the forge-kb-init skill can set one up.'

type Ctx = { root: string; snap: Snapshot; m: Machine }

async function context(root: string): Promise<Ctx> {
  const host = nodeHost(root)
  const snap = await gather(host)
  return { root, snap, m: machine(snap, limitsOf(await host.read(POLICY))) }
}

/** The knowledge base's files and their hashes: what a later step compares, to stop where they changed. */
function hashes(c: Ctx): Record<string, string> {
  return Object.fromEntries([...c.m.loaded, ...c.m.topics].map(p => [p, c.snap.hashes.get(p) ?? '']))
}

function changedSince(c: Ctx, then: Record<string, string>): string[] {
  const now = hashes(c)
  return [...new Set([...Object.keys(then), ...Object.keys(now)])].filter(p => then[p] !== now[p]).sort()
}

function readJson<T>(path: string): T | undefined {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as T
  } catch {
    return undefined
  }
}

function answerOf(root: string, flags: string[]): { raw?: string; file?: string; error?: string } {
  const file = flag(flags, '--answer')
  if (!file) return { error: 'Give the answer in a file: --answer <file>.' }
  try {
    return { raw: readFileSync(resolve(root, file), 'utf8'), file: resolve(root, file) }
  } catch {
    return { error: `The answer file ${file} cannot be read.` }
  }
}

function formErrors(errors: string[]): string {
  return ['The answer was not used, because of its form:', ...errors.map(e => '- ' + e), 'Fix these and write the whole answer again.'].join('\n')
}

const latest = (root: string) => readJson<OptimizeSummary>(join(root, OPTIMIZE_LATEST))
const jsonOf = (report: string) => report.replace(/\.md$/, '.json')

/** Puts the backed-up texts back, removes the files the write added, and the backup: nothing changed. */
function restore(root: string, before: Map<string, string>, added: string[], st: string) {
  for (const [p, t] of before) write(join(root, p), t)
  for (const p of added) if (!before.has(p)) rmSync(join(root, p), { force: true })
  rmSync(join(root, 'AI', '.kb', 'backup-' + st), { recursive: true, force: true })
}

/** The recorded state after a write: the hashes of the knowledge base's files now (as the init records it). */
async function record(root: string, by: string) {
  const c = await context(root)
  write(join(root, STATE), JSON.stringify(stateOf(c.snap, [...c.m.loaded, ...c.m.topics], new Date().toISOString(), by), null, 1) + '\n')
  return c
}

// ---- plan ----

type SampleFile = { at: string; source: 'transcripts' | 'model'; tasks: Task[]; hashes: Record<string, string> }

async function plan(c: Ctx, flags: string[]): Promise<number> {
  const { root, m } = c
  if (!flags.includes('--answer')) {
    const check = readJson<Summary>(join(root, CHECK_LATEST))
    if (m.size.bytes <= m.limits.core && check?.verdict !== 'split') {
      console.log(`The core is ${(m.size.bytes / 1024).toFixed(1)} KB, within its ${m.limits.core / 1024} KB size limit, and the last check did not say split: there is nothing to split.${check && findingCount(findingsOf(root, check)) ? ' The check found things to tidy: run this skill with `tidy`.' : ''}`)
      return 0
    }
    const sessions = await readSessions(root)
    const tasks = sample(sessions)
    const enough = tasks.length >= SAMPLE_MIN
    const s: SampleFile = { at: new Date().toISOString(), source: enough ? 'transcripts' : 'model', tasks: enough ? tasks.map(t => ({ ts: t.ts, text: t.text })) : [], hashes: hashes(c) }
    write(join(root, SAMPLE), JSON.stringify(s, null, 1) + '\n')
    // The last check's labels are a first sketch, while the core is the one it labelled.
    let labels: Target[] | undefined
    if (check && check.bytes === m.size.bytes) {
      const a = readJson<{ answer?: { labels?: Array<{ from: number; to: number; topic: string }> } }>(join(root, jsonOf(check.report)))
      labels = a?.answer?.labels?.map(l => ({ from: l.from, to: l.to, target: l.topic }))
    }
    const topics = m.topics.map(p => ({ path: p, bytes: bytesOf(m.texts.get(p) ?? '') }))
    console.log(planPrompt({ loaded: m.loaded, blocks: m.blocks, topics, limits: m.limits, tasks: enough ? s.tasks : null, ...(labels ? { labels } : {}) }))
    console.log(`\n---\nWrite the answer with the Write tool to AI/.kb/optimize-answer.json, then run: optimize plan . --answer AI/.kb/optimize-answer.json`)
    return 0
  }
  const s = readJson<SampleFile>(join(root, SAMPLE))
  if (!s) {
    console.log('There is no sample: run `optimize plan .` first, then answer it.')
    return 1
  }
  const changed = changedSince(c, s.hashes)
  if (changed.length) {
    console.log(`The knowledge base changed since the plan's task was given (${changed.join(', ')}): run \`optimize plan .\` again.`)
    return 1
  }
  const ans = answerOf(root, flags)
  if (ans.error) {
    console.log(ans.error)
    return 1
  }
  const written = s.source === 'model'
  const parsed = parsePlan(ans.raw!, { blocks: m.blocks, tasks: written ? MODEL_TASKS : s.tasks.length, topics: m.topics, files: m.files, written })
  if (!parsed.answer) {
    console.log(formErrors(parsed.errors))
    return 2
  }
  // An existing topic file's real share, where enough sessions are recorded (plan 32 §5).
  const sessions = await readSessions(root)
  const reads = m.topics.length ? topicReads(sessions, m.topics) : undefined
  const measured = reads && reads.sessions >= SAMPLE_MIN ? new Map(reads.files.map(f => [f.path, f.share])) : undefined
  const raw = draft(m.blocks, parsed.answer, measured ? { measured } : {})
  const d = applyRules(raw)
  const work = workOf(await readWork(root))
  const b = balance(d, m.size.bytes, work)
  const at = new Date()
  const r = planReport({ title: basename(root), at, d, b, work, source: s.source, limits: m.limits })
  const paths = optimizePaths(at, 'plan')
  write(join(root, paths.md), r.md + '\n')
  // What `write` needs: the targets after the rules, the files, and the hashes it must find. No task's text.
  const files = d.files.map(f => ({ path: f.path, title: f.title, trigger: f.trigger, existing: f.existing, blocks: f.blocks }))
  write(join(root, paths.json), JSON.stringify({ summary: r.summary, hashes: s.hashes, files, target: [...d.target], notes: d.notes, balance: { ...b, files: b.files }, work, sample: { source: s.source, tasks: d.tasks, unclear: d.unclear }, answer: { files: parsed.answer.files, targets: parsed.answer.targets } }, null, 1) + '\n')
  write(join(root, OPTIMIZE_LATEST), JSON.stringify(r.summary, null, 1) + '\n')
  rmSync(ans.file!, { force: true })
  rmSync(join(root, SAMPLE), { force: true })
  console.log([r.md, '', '---', `The plan: ${paths.md} (with ${paths.json}; ${OPTIMIZE_LATEST} for the pane).`].join('\n'))
  return 0
}

// ---- write ----

type PlanFile = { summary: OptimizeSummary; hashes: Record<string, string>; files: Array<{ path: string; title: string; trigger: string; existing: boolean; blocks: number[] }>; target: Array<[number, string]> }

async function writeSplit(c: Ctx): Promise<number> {
  const { root, m } = c
  const last = latest(root)
  if (!last || last.step !== 'plan') {
    console.log('There is no plan to write: run this skill first (`plan`), and approve the plan it gives.')
    return 1
  }
  if (last.verdict !== 'split') {
    console.log(`The last plan (${last.report}) says keep it as it is: there is nothing to write.`)
    return 1
  }
  const p = readJson<PlanFile>(join(root, jsonOf(last.report)))
  if (!p) {
    console.log(`The plan's file ${jsonOf(last.report)} cannot be read: run the plan again.`)
    return 1
  }
  const changed = changedSince(c, p.hashes)
  if (changed.length) {
    console.log(`The knowledge base changed since the plan (${changed.join(', ')}): nothing was written. Run the plan again.`)
    return 1
  }
  const files: DraftFile[] = p.files.map(f => ({ ...f, bytes: 0, readers: new Set<number>() }))
  const d: Draft = { files, target: new Map(p.target), tasks: 0, unclear: 0, notes: [] }
  const man = await backup(root, 'split', {})
  const before = new Map(man.files.map(f => [f, readFileSync(join(root, 'AI', '.kb', 'backup-' + man.stamp, f), 'utf8')]))
  const out = split(m.texts, m.loaded, m.topics, m.blocks, d)
  for (const [path, text] of out) write(join(root, path), text)
  const old = m.loaded.map(f => m.texts.get(f) ?? '')
  const now = [...m.loaded.filter(f => !out.has(f)).map(f => m.texts.get(f) ?? ''), ...out.values()]
  const lc = lineCheck(old, now)
  const { g } = await guarded(root, before, 'split')
  if (lc.missing.length || g.errors) {
    restore(root, before, [...out.keys()], man.stamp)
    console.log([
      '✗ The split was undone: the knowledge base is as it was.',
      lc.missing.length ? `The line check: ${lc.missing.length} of ${lc.lines} line(s) of the old core are missing:` : '',
      ...lc.missing.slice(0, 20).map(l => `- ${l}`),
      g.errors ? guardText(g, 'split') : '',
    ].filter(Boolean).join('\n'))
    return 2
  }
  const after = await record(root, 'forge-kb-optimize')
  const at = new Date()
  const paths = optimizePaths(at, 'write')
  const L = [
    `# Knowledge base split: ${basename(root)}`, '',
    `Written from the plan ${last.report}. The backup: AI/.kb/backup-${man.stamp}/.`, '',
    `- **The core:** ${(m.size.bytes / 1024).toFixed(1)} → ${(after.m.size.bytes / 1024).toFixed(1)} KB (its size limit ${m.limits.core / 1024} KB).`,
    `- **The line check:** ${lc.lines - lc.missing.length}/${lc.lines} line(s) of the old core are in the new files word for word.`,
    `- **The files written:** ${[...out.keys()].map(f => `\`${f}\` ${(bytesOf(out.get(f)!) / 1024).toFixed(1)} KB`).join(', ')}.`, '',
    guardText(g, 'split'), '',
    `The state is recorded (${STATE}). Next: run the forge-kb-check skill on the new layout; after some days of work its "Topic file reads" section shows the real reads. Nothing is committed.`,
  ]
  write(join(root, paths.md), L.join('\n') + '\n')
  const summary: OptimizeSummary = { kind: 'forge-kb-optimize', version: 1, at: at.toISOString(), step: 'write', verdict: 'split', coreBefore: m.size.bytes, coreAfter: after.m.size.bytes, files: files.filter(f => !f.existing).length, report: paths.md }
  write(join(root, OPTIMIZE_LATEST), JSON.stringify(summary, null, 1) + '\n')
  console.log(L.join('\n'))
  return 0
}

// ---- tidy ----

function findingsOf(root: string, check: Summary): Findings {
  const none: Findings = { contradictions: [], repeats: [], stale: [], dead: [], notCounted: [], drift: [], oversized: [] }
  return readJson<{ findings?: Findings }>(join(root, jsonOf(check.report)))?.findings ?? none
}

type TidyFile = { summary: OptimizeSummary; hashes: Record<string, string>; full: boolean; edits: Edit[]; applied: number[]; failed: unknown[]; contradictions: TidyAnswer['contradictions'] }

const kbBytes = (m: Machine, texts?: Map<string, string>) => [...m.loaded, ...m.topics].reduce((s, p) => s + bytesOf(texts?.get(p) ?? m.texts.get(p) ?? ''), 0)

async function tidy(c: Ctx, flags: string[]): Promise<number> {
  const { root, m } = c
  if (!flags.includes('--answer')) {
    const check = readJson<Summary>(join(root, CHECK_LATEST))
    if (!check) {
      console.log('There is no check yet: run the forge-kb-check skill first; the tidy works from its findings.')
      return 0
    }
    // A check older than the knowledge base's last change may point at text that moved.
    const newest = Math.max(...[...m.loaded, ...m.topics].map(p => statSync(join(root, p)).mtimeMs))
    if (newest > Date.parse(check.at)) {
      console.log(`The knowledge base changed after the last check (${check.at.slice(0, 16).replace('T', ' ')} UTC): run the forge-kb-check skill again first, then tidy.`)
      return 0
    }
    const f = findingsOf(root, check)
    if (!findingCount(f)) {
      console.log('The last check found nothing to tidy.')
      return 0
    }
    console.log(tidyPrompt({ at: check.at.slice(0, 16).replace('T', ' ') + ' UTC', findings: f }))
    console.log('\n---\nWrite the answer with the Write tool to AI/.kb/tidy-answer.json, then run: optimize tidy . --answer AI/.kb/tidy-answer.json')
    return 0
  }
  const full = flags.includes('--full')
  const ans = answerOf(root, flags)
  if (ans.error) {
    console.log(ans.error)
    return 1
  }
  const kb = [...m.loaded, ...m.topics]
  const parsed = parseTidy(ans.raw!, kb)
  if (!parsed.answer) {
    console.log(formErrors(parsed.errors))
    return 2
  }
  const { edits, contradictions } = parsed.answer
  let dry = applyEdits(m.texts, edits)
  // The full pass's check: a file whose edits leave an old line unaccounted for keeps none of them.
  const lost = new Map<string, string[]>()
  if (full) {
    for (const [f, t] of dry.texts) {
      const mine = dry.applied.filter(n => edits[n - 1]!.file === f).map(n => edits[n - 1]!)
      lost.set(f, unaccounted(m.texts.get(f) ?? '', t, mine))
    }
    const bad = new Set([...lost].filter(([, ls]) => ls.length).map(([f]) => f))
    if (bad.size) dry = applyEdits(m.texts, edits, dry.applied.filter(n => !bad.has(edits[n - 1]!.file)))
  }
  const at = new Date()
  const r = tidyReport({ title: basename(root), at, full, edits, dry, contradictions, unaccounted: lost, bytes: { before: kbBytes(m), after: kbBytes(m, new Map([...m.texts, ...dry.texts])) } })
  const paths = optimizePaths(at, 'tidy')
  write(join(root, paths.md), r.md + '\n')
  const file: TidyFile = { summary: r.summary, hashes: hashes(c), full, edits, applied: dry.applied, failed: dry.failed, contradictions }
  write(join(root, paths.json), JSON.stringify(file, null, 1) + '\n')
  write(join(root, OPTIMIZE_LATEST), JSON.stringify(r.summary, null, 1) + '\n')
  rmSync(ans.file!, { force: true })
  console.log([r.md, '', '---', `The list: ${paths.md} (with ${paths.json}; ${OPTIMIZE_LATEST} for the pane).`].join('\n'))
  return 0
}

async function tidyFull(c: Ctx, flags: string[]): Promise<number> {
  const { root, m } = c
  const kb = [...m.loaded, ...m.topics]
  const one = flag(flags, '--file')
  if (one) {
    console.log(fullPrompt(one, kb))
    return 0
  }
  const bytes = kbBytes(m)
  const est = fullEstimate(bytes)
  const cost = `about $${est.low.toFixed(est.low < 10 ? 1 : 0)}–${est.high.toFixed(est.high < 10 ? 1 : 0)}`
  if (est.stop && !flags.includes('--go')) {
    const at = new Date()
    const summary: OptimizeSummary = { kind: 'forge-kb-optimize', version: 1, at: at.toISOString(), step: 'full-wait', full: true, wait: { bytes, low: +est.low.toFixed(2), high: +est.high.toFixed(2) }, report: '' }
    write(join(root, OPTIMIZE_LATEST), JSON.stringify(summary, null, 1) + '\n')
    console.log(`The knowledge base is ${est.kb.toFixed(0)} KB: a full pass reads every line of it, ${cost} (measured: $5.56 on 113 KB). It stops here for the user's word: run this skill again with \`tidy full go\`, or press ► go on the knowledge base page. Nothing was read or changed.`)
    return 0
  }
  const sizes = kb.map(p => ({ p, b: bytesOf(m.texts.get(p) ?? '') })).sort((a, b) => b.b - a.b)
  console.log([
    `# The full pass: ${sizes.length} file(s), ${est.kb.toFixed(0)} KB, ${cost}`,
    '',
    'For each file below, give a subagent of its own the task between the lines, with <FILE> replaced by the file\'s path, and ask it to answer with the JSON alone. Up to five at a time. Collect their edits and contradictions into one object of the same form, and write it with the Write tool to AI/.kb/tidy-answer.json; then run: optimize tidy . --answer AI/.kb/tidy-answer.json --full',
    '',
    ...sizes.map(s => `- \`${s.p}\` (${(s.b / 1024).toFixed(1)} KB)`),
    '',
    '-----',
    fullPrompt('<FILE>', kb),
    '-----',
  ].join('\n'))
  return 0
}

async function tidyWrite(c: Ctx, flags: string[]): Promise<number> {
  const { root, m } = c
  const last = latest(root)
  if (!last || last.step !== 'tidy') {
    console.log('There is no list of edits to write: run this skill with `tidy` (or `tidy full`) first.')
    return 1
  }
  const t = readJson<TidyFile>(join(root, jsonOf(last.report)))
  if (!t) {
    console.log(`The list's file ${jsonOf(last.report)} cannot be read: run the tidy again.`)
    return 1
  }
  const changed = changedSince(c, t.hashes)
  if (changed.length) {
    console.log(`The knowledge base changed since the list was made (${changed.join(', ')}): nothing was written. Run the tidy again.`)
    return 1
  }
  if (!t.applied.length) {
    console.log(`The last list (${last.report}) has no edit to write: nothing was written.`)
    return 0
  }
  const asked = flag(flags, '--keep')
  const keep = asked ? asked.split(/[,\s]+/).map(Number).filter(n => t.applied.includes(n)) : t.applied
  if (!keep.length) {
    console.log(`None of the numbers given is on the list (${t.applied.join(', ')}): nothing was written.`)
    return 1
  }
  const man = await backup(root, 'tidy', {})
  const before = new Map(man.files.map(f => [f, readFileSync(join(root, 'AI', '.kb', 'backup-' + man.stamp, f), 'utf8')]))
  const r = applyEdits(m.texts, t.edits, keep)
  for (const [p, text] of r.texts) write(join(root, p), text)
  // The log's replay: each file's edits applied to its old text give its new text exactly.
  const off = [...r.texts].filter(([f, text]) => !replay(m.texts.get(f) ?? '', text, r.applied.filter(n => t.edits[n - 1]!.file === f).map(n => t.edits[n - 1]!)).exact).map(([f]) => f)
  const { g } = await guarded(root, before, 'tidy')
  if (r.failed.length || off.length || g.errors) {
    restore(root, before, [], man.stamp)
    console.log([
      '✗ The edits were undone: the knowledge base is as it was.',
      ...r.failed.map(f => `- edit ${f.n}: its old text ${f.why === 'not found' ? 'is no longer there' : 'stands more than once'}`),
      ...off.map(f => `- ${f}: the log's replay does not give the new text`),
      g.errors ? guardText(g, 'tidy') : '',
    ].filter(Boolean).join('\n'))
    return 2
  }
  const at = new Date()
  const log = `AI/.kb/changes-${stamp(at)}.md`
  write(join(root, log), changeLog(t.edits, r.applied, { at: at.toISOString().slice(0, 16).replace('T', ' ') + ' UTC', mode: t.full ? 'tidy full' : 'tidy' }) + '\n')
  const after = await record(root, 'forge-kb-optimize')
  const paths = optimizePaths(at, 'tidy-write')
  const L = [
    `# Knowledge base ${t.full ? 'full pass' : 'tidy'} written: ${basename(root)}`, '',
    `${r.applied.length} edit(s) from ${last.report}, replayed exactly; the knowledge base ${(kbBytes(m) / 1024).toFixed(1)} → ${(kbBytes(after.m) / 1024).toFixed(1)} KB. The change log: ${log}. The backup: AI/.kb/backup-${man.stamp}/.`, '',
    guardText(g, 'tidy'), '',
    `The state is recorded (${STATE}). Nothing is committed.`,
  ]
  write(join(root, paths.md), L.join('\n') + '\n')
  const summary: OptimizeSummary = { kind: 'forge-kb-optimize', version: 1, at: at.toISOString(), step: 'tidy-write', full: t.full, edits: t.edits.length, applied: r.applied.length, report: paths.md }
  write(join(root, OPTIMIZE_LATEST), JSON.stringify(summary, null, 1) + '\n')
  console.log(L.join('\n'))
  return 0
}

export async function optimizeMain(argv: string[]): Promise<number> {
  const [, cmd, project, ...flags] = argv
  if (!cmd || !project) {
    console.log(OPTIMIZE_USAGE)
    return 1
  }
  const root = resolve(project)
  const c = await context(root)
  if (!c.m.loaded.length) {
    console.log(NO_KB)
    return 0
  }
  if (cmd === 'plan') return plan(c, flags)
  if (cmd === 'write') return writeSplit(c)
  if (cmd === 'tidy') return tidy(c, flags)
  if (cmd === 'tidy-full') return tidyFull(c, flags)
  if (cmd === 'tidy-write') return tidyWrite(c, flags)
  console.log(OPTIMIZE_USAGE)
  return 1
}
