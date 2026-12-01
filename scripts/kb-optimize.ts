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
import { readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { machine, stamp } from '../hooks/kb/check.ts'
import type { Findings, Machine, Summary } from '../hooks/kb/check.ts'
import { STATE, gather } from '../hooks/kb/files.ts'
import type { Snapshot } from '../hooks/kb/files.ts'
import { POLICY, guardText } from '../hooks/kb/guard.ts'
import { limitsOf } from '../hooks/kb/limits.ts'
import { stateOf } from '../hooks/kb/measure.ts'
import { KEPT, keptJson, keptOf, mergeKept } from '../hooks/kb/kept.ts'
import type { Kept } from '../hooks/kb/kept.ts'
import {
  OPTIMIZE_LATEST, applyEdits, applyRules, balance, changeLog, draft, findingCount, fullEstimate, fullPrompt, keepable,
  keptFrom, lineCheck, mapAt, numbered, optimizePaths, parsePlan, parseTidy, planPrompt, planReport, replay, split, tidyPrompt,
  tidyReport, unaccounted, workOf,
} from '../hooks/kb/optimize.ts'
import type { Draft, DraftFile, Edit, OptimizeSummary, Target, TidyAnswer, TopicPart } from '../hooks/kb/optimize.ts'
import { movedRefs, stubsOf } from '../hooks/kb/stubs.ts'
import { afterErrors, candidates, mapLine, outline, parseTopics, splitTopic, splits, topicLines, topicPlan, topicPrompt, withSentence } from '../hooks/kb/topics.ts'
import type { TopicOutline, TopicPlan } from '../hooks/kb/topics.ts'
import { MODEL_TASKS, SAMPLE_MIN, sample, topicReads } from '../hooks/kb/reads.ts'
import type { Task } from '../hooks/kb/reads.ts'
import { bytesOf, numbersOf } from '../hooks/kb/text.ts'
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

/** `core`: the core is planned (with a sample of tasks); `topics`: the topic files over their size limit planned (plan 36). */
type SampleFile = { at: string; source: 'transcripts' | 'model'; tasks: Task[]; hashes: Record<string, string>; core?: boolean; topics?: string[] }

/** A local date, 2026-12-01: what a moved section's pointer and its new file's header say. */
const today = (at: Date) => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`

function keptNow(root: string): Kept[] {
  try {
    return keptOf(readFileSync(join(root, KEPT), 'utf8'))
  } catch {
    return []
  }
}

/** The topic files to plan, with their outlines and their measured read shares (plan 36 §3.1–3.2). */
async function topicOutlines(c: Ctx, paths?: string[]): Promise<TopicOutline[]> {
  const { root, m } = c
  const list = paths ? m.oversized.filter(f => paths.includes(f.path)) : candidates(m.oversized, keptNow(root))
  if (!list.length) return []
  const reads = topicReads(await readSessions(root), m.topics)
  const measured = reads.sessions >= SAMPLE_MIN ? new Map(reads.files.map(f => [f.path, f.share])) : undefined
  return list.map(f => ({ file: f.path, bytes: f.bytes, units: outline(m.texts.get(f.path) ?? '', m.limits.topic), ...(measured?.has(f.path) ? { read: measured.get(f.path)! } : {}) }))
}

const mapFileOf = (m: Machine) => mapAt(m.texts, m.loaded, m.topics)?.file ?? m.loaded[m.loaded.length - 1] ?? 'AGENTS.md'

/** The files a `--file` names, each given once or as a comma list (`--file AI/A.md --file AI/B.md`, `--file AI/A.md,AI/B.md`). */
export function namedFiles(flags: string[]): string[] {
  return [...new Set(flags.flatMap((f, i) => (flags[i - 1] === '--file' ? f.split(',').map(x => x.trim().replace(/\\/g, '/').replace(/^\.\//, '')).filter(Boolean) : [])))]
}

/** How the person plans a file kept whole again (plan 36 §18.5): named, the plan takes it whatever kept.json says. */
const planAgain = (file: string) => `to plan it again: \`/forge-agent-tree:forge-kb-optimize plan ${file}\``

async function plan(c: Ctx, flags: string[]): Promise<number> {
  const { root, m } = c
  if (!flags.includes('--answer')) {
    const check = readJson<Summary>(join(root, CHECK_LATEST))
    // Topic files named (`--file`, plan 36 §18.5): only those, a file kept whole too, and not the core.
    const named = namedFiles(flags)
    if (named.length) {
      const absent = named.filter(p => !m.oversized.some(f => f.path === p))
      if (absent.length) console.log(`Not a topic file over its ${m.limits.topic / 1024} KB size limit, so not planned: ${absent.join(', ')}.`)
      if (absent.length === named.length) {
        console.log('There is nothing to split.')
        return 0
      }
    }
    const core = !named.length && (m.size.bytes > m.limits.core || check?.verdict === 'split')
    const outlines = await topicOutlines(c, named.length ? named : undefined)
    if (!core && !outlines.length) {
      console.log(`The core is ${(m.size.bytes / 1024).toFixed(1)} KB, within its ${m.limits.core / 1024} KB size limit, the last check did not say split, and no topic file is over its ${m.limits.topic / 1024} KB size limit${m.oversized.length ? ' (but those kept whole)' : ''}: there is nothing to split.${check && findingCount(findingsOf(root, check)) ? ' The check found things to tidy: run this skill with `tidy`.' : ''}`)
      return 0
    }
    let tasks: Task[] = []
    let enough = false
    if (core) {
      tasks = sample(await readSessions(root))
      enough = tasks.length >= SAMPLE_MIN
    }
    const s: SampleFile = { at: new Date().toISOString(), source: enough ? 'transcripts' : 'model', tasks: enough ? tasks.map(t => ({ ts: t.ts, text: t.text })) : [], hashes: hashes(c), core, topics: outlines.map(t => t.file) }
    write(join(root, SAMPLE), JSON.stringify(s, null, 1) + '\n')
    if (core) {
      // The last check's labels are a first sketch, while the core is the one it labelled.
      let labels: Target[] | undefined
      if (check && check.bytes === m.size.bytes) {
        const a = readJson<{ answer?: { labels?: Array<{ from: number; to: number; topic: string }> } }>(join(root, jsonOf(check.report)))
        labels = a?.answer?.labels?.map(l => ({ from: l.from, to: l.to, target: l.topic }))
      }
      const topics = m.topics.map(p => ({ path: p, bytes: bytesOf(m.texts.get(p) ?? '') }))
      console.log(planPrompt({ loaded: m.loaded, blocks: m.blocks, topics, limits: m.limits, tasks: enough ? s.tasks : null, ...(labels ? { labels } : {}) }))
    }
    if (outlines.length) console.log(topicPrompt({ outlines, limit: m.limits.topic, mapFile: mapFileOf(m), alone: !core, core: { bytes: m.size.bytes, limit: m.limits.core } }))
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
  const core = s.core ?? true
  const errors: string[] = []
  let d: Draft | undefined
  let b: ReturnType<typeof balance> | undefined
  let coreAnswer: { files: unknown; targets: unknown } | undefined
  const work = workOf(await readWork(root))
  if (core) {
    const written = s.source === 'model'
    const parsed = parsePlan(ans.raw!, { blocks: m.blocks, tasks: written ? MODEL_TASKS : s.tasks.length, topics: m.topics, files: m.files, written })
    if (!parsed.answer) errors.push(...parsed.errors)
    else {
      // An existing topic file's real share, where enough sessions are recorded (plan 32 §5).
      const reads = m.topics.length ? topicReads(await readSessions(root), m.topics) : undefined
      const measured = reads && reads.sessions >= SAMPLE_MIN ? new Map(reads.files.map(f => [f.path, f.share])) : undefined
      d = applyRules(draft(m.blocks, parsed.answer, measured ? { measured } : {}))
      b = balance(d, m.size.bytes, work)
      coreAnswer = { files: parsed.answer.files, targets: parsed.answer.targets }
    }
  }
  const at = new Date()
  let plans: TopicPlan[] = []
  if (s.topics?.length) {
    const outlines = await topicOutlines(c, s.topics)
    let value: unknown
    try {
      value = JSON.parse(ans.raw!)
    } catch (e) {
      value = undefined
      if (!core) errors.push(`the answer is not JSON: ${(e as Error).message}`)
    }
    if (value !== undefined) {
      const tp = parseTopics(value, outlines, m.files)
      if (!tp.answer) errors.push(...tp.errors)
      else {
        plans = tp.answer.map((a, i) => topicPlan({ outline: outlines[i]!, answer: a, texts: m.texts, loaded: m.loaded, mapFile: mapFileOf(m), limit: m.limits.topic, work, date: today(at) }))
        errors.push(...afterErrors(plans, m.limits.topic))
      }
    }
  }
  if (errors.length) {
    console.log(formErrors(errors))
    return 2
  }
  const lines = topicLines(plans, { first: core ? 2 : 1, limit: m.limits.topic })
  const doing = plans.filter(splits)
  const part: TopicPart | undefined = s.topics?.length
    ? { ...lines, split: doing.length, whole: plans.filter(p => p.keep).length, files: doing.reduce((n, p) => n + p.files.length, 0), mapBytes: doing.reduce((n, p) => n + p.mapBytes, 0) }
    : undefined
  const r = planReport({ title: basename(root), at, ...(d && b ? { d, b } : {}), work, source: s.source, limits: m.limits, ...(part ? { topics: part } : {}), coreBytes: m.size.bytes })
  const paths = optimizePaths(at, 'plan')
  write(join(root, paths.md), r.md + '\n')
  // What `write` needs: the targets after the rules, the files, and the hashes it must find. No task's text.
  const files = d ? d.files.map(f => ({ path: f.path, title: f.title, trigger: f.trigger, existing: f.existing, blocks: f.blocks })) : []
  const topics = plans.map(p => ({ file: p.file, ...(p.keep ? { keep: p.keep } : {}), ...(p.blocked ? { blocked: p.blocked } : {}), bytes: p.bytes, files: p.files, target: p.target, map: p.map, ...(p.wholeAfter ? { wholeAfter: p.wholeAfter, overAfter: p.overAfter } : {}) }))
  write(join(root, paths.json), JSON.stringify({
    summary: r.summary, hashes: s.hashes, core: !!(d && b), coreSplit: b?.verdict === 'split', files, target: d ? [...d.target] : [], notes: d?.notes ?? [],
    ...(b ? { balance: { ...b, files: b.files } } : {}), work, sample: { source: s.source, tasks: d?.tasks ?? 0, unclear: d?.unclear ?? 0 }, topics, answer: coreAnswer ?? null,
  }, null, 1) + '\n')
  write(join(root, OPTIMIZE_LATEST), JSON.stringify(r.summary, null, 1) + '\n')
  rmSync(ans.file!, { force: true })
  rmSync(join(root, SAMPLE), { force: true })
  console.log([r.md, '', '---', `The plan: ${paths.md} (with ${paths.json}; ${OPTIMIZE_LATEST} for the pane).`].join('\n'))
  return 0
}

// ---- write ----

type PlanTopic = { file: string; keep?: string; blocked?: string; bytes: number; files: TopicPlan['files']; target: Array<[number, string]>; map: string; wholeAfter?: string; overAfter?: TopicPlan['overAfter'] }
type PlanFile = {
  summary: OptimizeSummary
  hashes: Record<string, string>
  /** Absent in plans from before plan 36: the core alone, split. */
  core?: boolean
  coreSplit?: boolean
  files: Array<{ path: string; title: string; trigger: string; existing: boolean; blocks: number[] }>
  target: Array<[number, string]>
  topics?: PlanTopic[]
}

async function writeSplit(c: Ctx, flags: string[]): Promise<number> {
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
  // The plan's numbered items (plan 36 §3.5): the core first where it was planned, then each topic file.
  const hasCore = p.core ?? true
  const coreSplit = p.coreSplit ?? hasCore
  const first = hasCore ? 2 : 1
  const asked = flag(flags, '--keep')
  const parsed = asked ? numbersOf(asked) : undefined
  if (parsed?.bad.length) {
    console.log(`Not a number or a range (1,2,5 or 1-5): ${parsed.bad.join(' ')}. Nothing was written.`)
    return 1
  }
  const chosen = parsed ? new Set(parsed.numbers) : undefined
  const pick = (n: number) => !chosen || chosen.has(n)
  const doCore = hasCore && coreSplit && pick(1)
  const topics = (p.topics ?? []).map((t, i) => ({ t, n: first + i })).filter(x => pick(x.n))
  const doTopics = topics.filter(x => !x.t.keep && !x.t.blocked && x.t.files.length)
  const wholes = topics.filter(x => x.t.keep)
  // A split the person left out of the numbers is theirs to keep whole (plan 36 §18.5): recorded, so the next plan does
  // not propose it again, and `► plan` rests after the next check.
  const leftOut = chosen ? (p.topics ?? []).map((t, i) => ({ t, n: first + i })).filter(x => !pick(x.n) && !x.t.keep && !x.t.blocked && x.t.files.length) : []
  if (!doCore && !doTopics.length && !wholes.length) {
    console.log(chosen ? `None of the numbers given is a split or a file kept whole of the plan ${last.report}: nothing was written.` : `The last plan (${last.report}) has nothing to write.`)
    return 1
  }
  const at = new Date()
  const date = today(at)
  const man = await backup(root, 'split', {})
  const before = new Map(man.files.map(f => [f, readFileSync(join(root, 'AI', '.kb', 'backup-' + man.stamp, f), 'utf8')]))
  const texts = new Map(m.texts)
  const out = new Map<string, string>()
  const put = (files: Map<string, string>) => {
    for (const [path, text] of files) {
      texts.set(path, text)
      out.set(path, text)
    }
  }
  if (doCore) {
    const files: DraftFile[] = p.files.map(f => ({ ...f, bytes: 0, readers: new Set<number>() }))
    put(split(m.texts, m.loaded, m.topics, m.blocks, { files, target: new Map(p.target), tasks: 0, unclear: 0, notes: [] }))
  }
  // Each topic file on the texts as they are now: its map row is found again, as the core's split may have moved it.
  const mapFile = mapFileOf(m)
  const extendedAt: Array<{ file: string; line: string; sentence: string; kind: 'list' | 'table' }> = []
  for (const { t } of doTopics) {
    const row = mapLine(texts, m.loaded, t.file)
    const core = row ? texts.get(row.file) : undefined
    if (row && core !== undefined) extendedAt.push({ file: row.file, line: core.split('\n').map(l => l.replace(/\r$/, ''))[row.line - 1] ?? '', sentence: t.map, kind: row.kind })
    put(splitTopic({ text: texts.get(t.file) ?? '', file: t.file, units: outline(texts.get(t.file) ?? '', m.limits.topic), plan: { files: t.files, target: t.target, map: t.map, at: row }, core, mapFile, date }))
  }
  for (const [path, text] of out) write(join(root, path), text)
  // The line check: every line of the files split is in the new texts word for word; a map row it added to is
  // compared with the sentence added.
  const touched = [...out.keys()].filter(f => m.texts.has(f))
  const old = touched.map(f => {
    let text = m.texts.get(f) ?? ''
    for (const x of extendedAt.filter(e => e.file === f)) text = text.split('\n').map(l => (l.replace(/\r$/, '') === x.line ? withSentence(x.line, x.kind, x.sentence) : l)).join('\n')
    return text
  })
  const lc = lineCheck(old, [...texts.values()])
  const { g } = await guarded(root, before, 'split')
  if (lc.missing.length || g.errors) {
    restore(root, before, [...out.keys()], man.stamp)
    console.log([
      '✗ The split was undone: the knowledge base is as it was.',
      lc.missing.length ? `The line check: ${lc.missing.length} of ${lc.lines} line(s) of the files split are missing:` : '',
      ...lc.missing.slice(0, 20).map(l => `- ${l}`),
      g.errors ? guardText(g, 'split') : '',
    ].filter(Boolean).join('\n'))
    return 2
  }
  // The files kept whole (plan 36 §3.5), and what a split left over the limit with a reason to keep it so (§18.3), at
  // its size after the write: not proposed again until they grow by a tenth.
  const leftWhole = doTopics.filter(x => x.t.wholeAfter).flatMap(({ t }) => (t.overAfter ?? []).map(o => ({ file: o.path, bytes: bytesOf(out.get(o.path) ?? '') || o.bytes, why: t.wholeAfter! })))
  const byYou = `left out of the split at the user's word on ${date}`
  // A file split now that was kept whole before (planned again by name) is kept no more; what stays over follows.
  const splitNow = new Set(doTopics.map(x => x.t.file))
  const was = keptNow(root)
  const freed = was.filter(k => k.kind === 'whole' && splitNow.has(k.a.file))
  if (wholes.length || leftWhole.length || leftOut.length || freed.length) {
    const add: Kept[] = [
      ...wholes.map(({ t }) => ({ kind: 'whole' as const, a: { file: t.file, quote: '' }, bytes: t.bytes, why: t.keep!, at: at.toISOString() })),
      ...leftWhole.map(x => ({ kind: 'whole' as const, a: { file: x.file, quote: '' }, bytes: x.bytes, why: x.why, at: at.toISOString() })),
      ...leftOut.map(({ t }) => ({ kind: 'whole' as const, a: { file: t.file, quote: '' }, bytes: t.bytes, why: byYou, at: at.toISOString() })),
    ]
    write(join(root, KEPT), keptJson(mergeKept(was.filter(k => !freed.includes(k)), add)))
  }
  const after = out.size ? await record(root, 'forge-kb-optimize') : c
  // Where an old reference reaches a moved section through its old place: the next tidy can point it at the new file.
  const kbTexts = new Map([...after.m.loaded, ...after.m.topics].map(f => [f, after.m.texts.get(f) ?? '']))
  const refs = movedRefs(kbTexts, [...kbTexts].flatMap(([f, t]) => stubsOf(f, t)))
  const outside = outsideRefs(root, doTopics.map(x => x.t.file))
  const paths = optimizePaths(at, 'write')
  const L = [
    `# Knowledge base split: ${basename(root)}`, '',
    `Written from the plan ${last.report}${chosen ? `, its items ${[...chosen].join(', ')}` : ''}.${out.size ? ` The backup: AI/.kb/backup-${man.stamp}/.` : ''}`, '',
    ...(doCore ? [`- **The core:** ${(m.size.bytes / 1024).toFixed(1)} → ${(after.m.size.bytes / 1024).toFixed(1)} KB (its size limit ${m.limits.core / 1024} KB).`] : []),
    ...doTopics.map(({ t, n }) => `- **${n}. \`${t.file}\`:** ${(t.bytes / 1024).toFixed(1)} → ${(bytesOf(out.get(t.file) ?? '') / 1024).toFixed(1)} KB; ${t.files.map(f => `\`${f.path}\` ${(bytesOf(out.get(f.path) ?? '') / 1024).toFixed(1)} KB`).join(', ')}${t.wholeAfter ? `; kept whole after it (${t.wholeAfter.replace(/\.$/, '')}), recorded in ${KEPT}: ${leftWhole.filter(x => (t.overAfter ?? []).some(o => o.path === x.file)).map(x => `\`${x.file}\`, ${planAgain(x.file)}`).join('; ')}` : ''}.`),
    ...(doTopics.length && !doCore ? [`- **The core:** ${(m.size.bytes / 1024).toFixed(1)} → ${(after.m.size.bytes / 1024).toFixed(1)} KB, the map's sentences (its size limit ${m.limits.core / 1024} KB).`] : []),
    ...wholes.map(({ t, n }) => `- **${n}. \`${t.file}\`:** kept whole (${t.keep}), recorded in ${KEPT}: not proposed again until it grows by a tenth; ${planAgain(t.file)}.`),
    ...leftOut.map(({ t, n }) => `- **${n}. \`${t.file}\`:** not split, as left out of the numbers: kept whole at your word, recorded in ${KEPT}, not proposed again until it grows by a tenth; ${planAgain(t.file)}.`),
    ...(out.size ? [`- **The line check:** ${lc.lines - lc.missing.length}/${lc.lines} line(s) of the files split are in the new files word for word.`] : []),
    '',
    ...(refs.length ? [`**${refs.length} reference(s) reach a moved section through its old place** (they still lead there by its pointer); the next \`tidy\`, after a check, offers to point each at its new file:`, ...refs.slice(0, 30).map(r => `- ${r.file}:${r.line} ${r.ref}, now in \`${r.home}\``), ...(refs.length > 30 ? [`- … and ${refs.length - 30} more`] : []), ''] : []),
    ...(outside.length ? ['**Outside the knowledge base, these files name a file split** (a command or an agent may read or write a moved section there); check them by hand:', ...outside.map(o => `- \`${o}\``), ''] : []),
    // a file this write kept whole over the limit is said above, not again as over it
    ...(out.size ? [guardText({ ...g, findings: g.findings.filter(f => !(f.kind === 'budget' && leftWhole.some(x => x.file === f.file))) }, 'split'), ''] : []),
    `${out.size ? `The state is recorded (${STATE}). ` : ''}Next: run the forge-kb-check skill on the new layout; after some days of work its "Topic file reads" section shows the real reads. Nothing is committed.`,
  ]
  write(join(root, paths.md), L.join('\n') + '\n')
  const summary: OptimizeSummary = {
    kind: 'forge-kb-optimize', version: 1, at: at.toISOString(), step: 'write', verdict: 'split', coreBefore: m.size.bytes, coreAfter: after.m.size.bytes,
    files: (doCore ? p.files.filter(f => !f.existing).length : 0) + doTopics.reduce((s, x) => s + x.t.files.length, 0), topics: doTopics.length, report: paths.md,
  }
  write(join(root, OPTIMIZE_LATEST), JSON.stringify(summary, null, 1) + '\n')
  console.log(L.join('\n'))
  return 0
}

/** The project's command, agent and skill files that name a split file by its name: listed, never changed. */
function outsideRefs(root: string, split: string[]): string[] {
  const names = split.map(f => f.slice(f.lastIndexOf('/') + 1))
  const out: string[] = []
  for (const dir of ['.claude/commands', '.claude/agents', '.claude/skills', '.github']) {
    let entries: string[] = []
    try {
      entries = readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
    } catch {
      continue
    }
    for (const e of entries) {
      const rel = `${dir}/${e.replace(/\\/g, '/')}`
      if (!/\.(md|ya?ml|json)$/i.test(rel)) continue
      try {
        const t = readFileSync(join(root, rel), 'utf8')
        if (names.some(n => t.includes(n))) out.push(rel)
      } catch {
        // a folder or an unreadable file
      }
    }
  }
  return out.sort()
}

// ---- tidy ----

function findingsOf(root: string, check: Summary): Findings {
  const none: Findings = { contradictions: [], repeats: [], stale: [], dead: [], notCounted: [], drift: [], oversized: [] }
  return readJson<{ findings?: Findings }>(join(root, jsonOf(check.report)))?.findings ?? none
}

/** `kept`: the findings kept as they are, recorded on approval (`at` filled then); absent in lists from before plan 36. */
type TidyFile = { summary: OptimizeSummary; hashes: Record<string, string>; full: boolean; edits: Edit[]; applied: number[]; failed: unknown[]; contradictions: TidyAnswer['contradictions']; kept?: Kept[] }

/** The policy's text, for a contradiction with its learning line (plan 36 §4.3). */
function policyOf(root: string): string | undefined {
  try {
    return readFileSync(join(root, POLICY), 'utf8')
  } catch {
    return undefined
  }
}

/** What the list left for the person to decide, carried to its write's summary for the pane (plan 36 §4.3). */
const decided = (t: TidyFile): Pick<OptimizeSummary, 'contradictions' | 'learning'> => ({
  ...(t.summary.contradictions ? { contradictions: t.summary.contradictions } : {}),
  ...(t.summary.learning ? { learning: true as const } : {}),
})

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
  // The findings the task numbered (plan 36 §4.2): a tidy from the check may keep a repeat or stale text as it is.
  const check = full ? undefined : readJson<Summary>(join(root, CHECK_LATEST))
  const found = check ? findingsOf(root, check) : undefined
  const parsed = parseTidy(ans.raw!, kb, found ? keepable(found) : undefined)
  if (!parsed.answer) {
    console.log(formErrors(parsed.errors))
    return 2
  }
  const { edits, contradictions } = parsed.answer
  const kept = found ? keptFrom(found, parsed.answer.kept, '') : []
  const list = found ? numbered(found) : []
  const keptRows = found ? parsed.answer.kept.map(k => ({ n: k.n, text: list[k.n - 1]?.text ?? '', why: k.why })) : []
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
  const r = tidyReport({ title: basename(root), at, full, edits, dry, contradictions, unaccounted: lost, bytes: { before: kbBytes(m), after: kbBytes(m, new Map([...m.texts, ...dry.texts])) }, kept: keptRows, policy: policyOf(root) })
  const paths = optimizePaths(at, 'tidy')
  write(join(root, paths.md), r.md + '\n')
  const file: TidyFile = { summary: r.summary, hashes: hashes(c), full, edits, applied: dry.applied, failed: dry.failed, contradictions, ...(kept.length ? { kept } : {}) }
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

/** The findings kept as they are added to kept.json, dated with the approval (plan 36 §4.2); how many it holds then. */
function recordKept(root: string, kept: Kept[], at: Date): number {
  let raw: string | undefined
  try {
    raw = readFileSync(join(root, KEPT), 'utf8')
  } catch {
    raw = undefined
  }
  const all = mergeKept(keptOf(raw), kept.map(k => ({ ...k, at: at.toISOString() })))
  write(join(root, KEPT), keptJson(all))
  return all.length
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
  const kept = t.kept ?? []
  if (!t.applied.length && !kept.length) {
    console.log(`The last list (${last.report}) has no edit to write: nothing was written.`)
    return 0
  }
  if (!t.applied.length) {
    // Only findings kept as they are (plan 36 §4.2): recorded; the knowledge base does not change.
    const at = new Date()
    const all = recordKept(root, kept, at)
    const paths = optimizePaths(at, 'tidy-write')
    const L = [
      `# Knowledge base tidy written: ${basename(root)}`, '',
      `No edit to apply. ${kept.length} finding(s) from ${last.report} kept as they are, recorded in ${KEPT} (${all} in all): the check stops counting them while their text stays. The knowledge base did not change. Nothing is committed.`,
    ]
    write(join(root, paths.md), L.join('\n') + '\n')
    const summary: OptimizeSummary = { kind: 'forge-kb-optimize', version: 1, at: at.toISOString(), step: 'tidy-write', full: t.full, edits: t.edits.length, applied: 0, kept: kept.length, ...decided(t), report: paths.md }
    write(join(root, OPTIMIZE_LATEST), JSON.stringify(summary, null, 1) + '\n')
    console.log(L.join('\n'))
    return 0
  }
  const asked = flag(flags, '--keep')
  const parsed = asked ? numbersOf(asked) : undefined
  if (parsed?.bad.length) {
    console.log(`Not a number or a range (1,2,5 or 1-5): ${parsed.bad.join(' ')}. Nothing was written.`)
    return 1
  }
  const absent = parsed ? parsed.numbers.filter(n => !t.applied.includes(n)) : []
  const keep = parsed ? parsed.numbers.filter(n => t.applied.includes(n)) : t.applied
  if (absent.length && keep.length) console.log(`Not on the list, left out: ${absent.join(', ')}.`)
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
  const all = kept.length ? recordKept(root, kept, at) : 0
  const paths = optimizePaths(at, 'tidy-write')
  const L = [
    `# Knowledge base ${t.full ? 'full pass' : 'tidy'} written: ${basename(root)}`, '',
    `${r.applied.length} edit(s) from ${last.report}, replayed exactly; the knowledge base ${(kbBytes(m) / 1024).toFixed(1)} → ${(kbBytes(after.m) / 1024).toFixed(1)} KB. The change log: ${log}. The backup: AI/.kb/backup-${man.stamp}/.`, '',
    ...(kept.length ? [`${kept.length} finding(s) kept as they are, recorded in ${KEPT} (${all} in all): the check stops counting them while their text stays.`, ''] : []),
    guardText(g, 'tidy'), '',
    `The state is recorded (${STATE}). Nothing is committed.`,
  ]
  write(join(root, paths.md), L.join('\n') + '\n')
  const summary: OptimizeSummary = { kind: 'forge-kb-optimize', version: 1, at: at.toISOString(), step: 'tidy-write', full: t.full, edits: t.edits.length, applied: r.applied.length, ...(kept.length ? { kept: kept.length } : {}), ...decided(t), report: paths.md }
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
  if (cmd === 'write') return writeSplit(c, flags)
  if (cmd === 'tidy') return tidy(c, flags)
  if (cmd === 'tidy-full') return tidyFull(c, flags)
  if (cmd === 'tidy-write') return tidyWrite(c, flags)
  console.log(OPTIMIZE_USAGE)
  return 1
}
