import { describe, expect, test } from 'claude-code/testing'

import { verdictText } from '../hooks/kb/check'
import type { Findings } from '../hooks/kb/check'
import { blocks, gather } from '../hooks/kb/files'
import type { Block, Host } from '../hooks/kb/files'
import { guard, kbPaths, readTexts } from '../hooks/kb/guard'
import type { Writer } from '../hooks/kb/guard'
import { DEFAULT_LIMITS } from '../hooks/kb/limits'
import { optimizeOf } from '../hooks/kb/page'
import { afterStop, kbAsked, kbRead, kbStarted, kbTurnDone } from '../hooks/model'
import { LANGS, wordsFor } from '../hooks/words'
import type { KbFacts } from '../types'
import {
  CORE_SHARE, DEFAULT_WORK, FULL_STOP, MIN_GAIN, TURN, applyEdits, applyRules, balance, changeLog, draft, findingCount,
  changed, fullEstimate, fullPrompt, keepable, keptFrom, lineCheck, mapAt, optimizePaths, parsePlan, parseTidy, planPrompt,
  planReport, replay, resolveTargets, split, tidyPrompt, tidyReport, unaccounted, workOf, WORK_MIN,
} from '../hooks/kb/optimize'
import type { Draft, DraftFile, Edit, PlanAnswer } from '../hooks/kb/optimize'
import { readFindings, readsSection, relTo, sample, sessionReader, topicReads } from '../hooks/kb/reads'
import type { Session } from '../hooks/kb/reads'
import type { Workload } from '../hooks/kb/savings'

// A small core: a map with one topic file, a section for the tests and one for the release.
const CORE = [
  '# P: project rules',
  '',
  'Talk to the user in English.',
  '',
  '| File | Read it before |',
  '|---|---|',
  '| `AI/build.md` | building |',
  '',
  '## Testing',
  '',
  '- Run the tests after every change.',
  '- Use the in-memory host.',
  '',
  '## Release',
  '',
  'Bump the version before a push.',
  '',
  '### Notes',
  '',
  '- Release notes in English, newest first.',
  '',
].join('\n')
const BUILD = '# Build\n\n> Part of the knowledge base.\n\n- Run `npm test`.\n'

const all = (core = CORE) => blocks('AGENTS.md', core, 1)
const id = (bs: Block[], s: string) => bs.find(b => b.text.includes(s))!.id

function answer(bs: Block[], o: { release?: string } = {}): PlanAnswer {
  return {
    files: [
      { path: 'AI/testing.md', title: 'Testing', trigger: 'writing or changing tests' },
      ...(o.release ? [] : [{ path: 'AI/release.md', title: 'Release', trigger: 'a release' }]),
    ],
    targets: [
      { from: id(bs, '- Run the tests'), to: id(bs, '- Use the in-memory'), target: 'AI/testing.md' },
      { from: id(bs, 'Bump the version'), to: id(bs, 'Release notes'), target: o.release ?? 'AI/release.md' },
    ],
    tasks: [{ id: 1, reads: ['AI/testing.md'] }, { id: 2, reads: [] }],
  }
}

const opts = (bs: Block[]) => ({ blocks: bs, tasks: 2, topics: ['AI/build.md'], files: ['AGENTS.md', 'AI/build.md'] })

describe('the optimizer\'s plan', () => {
  test('a plan of the right form is taken; each error is named with its place', () => {
    const bs = all()
    const ok = parsePlan('```json\n' + JSON.stringify(answer(bs)) + '\n```', opts(bs))
    expect(ok.errors).toEqual([])
    expect(ok.answer?.files).toHaveLength(2)
    const bad = { ...answer(bs), files: [{ path: 'AI/build.md', title: 'B', trigger: 'b' }], targets: [{ from: 1, to: 999, target: 'AI/nowhere.md' }], tasks: [{ id: 1, reads: ['AI/x.md'] }] }
    const errors = parsePlan(JSON.stringify(bad), opts(bs)).errors
    expect(errors.some(e => /files\[0\]\.path: AI\/build\.md exists already/.test(e))).toBe(true)
    expect(errors.some(e => /targets\[0\]: 1-999 are not listed/.test(e))).toBe(true)
    expect(errors.some(e => /targets\[0\]\.target: AI\/nowhere\.md/.test(e))).toBe(true)
    expect(errors.some(e => /tasks\[0\]\.reads: AI\/x\.md/.test(e))).toBe(true)
    expect(parsePlan(JSON.stringify({ ...answer(bs), tasks: [{ id: 1, reads: [] }] }), opts(bs)).errors[0]).toMatch(/every task of the sample \(1-2\) needs its row, 1 were given/)
    expect(parsePlan('not json', opts(bs)).errors[0]).toMatch(/not JSON/)
  })

  test('a heading goes where its whole section goes; a section split between places keeps it in the core', () => {
    const bs = all()
    const t = resolveTargets(bs, answer(bs).targets)
    expect(t.get(id(bs, '## Testing'))).toBe('AI/testing.md')
    expect(t.get(id(bs, '## Release'))).toBe('AI/release.md')
    expect(t.get(id(bs, '### Notes'))).toBe('AI/release.md')
    expect(t.get(id(bs, 'Talk to the user'))).toBe('core')
    const half = resolveTargets(bs, [{ from: id(bs, '- Run the tests'), to: id(bs, '- Run the tests'), target: 'AI/testing.md' }])
    expect(half.get(id(bs, '## Testing'))).toBe('core')
  })
})

/** A draft over made-up files: their sizes and the tasks that read them. */
function made(files: Array<{ path: string; bytes: number; readers: number[] }>, tasks: number): Draft {
  const fs: DraftFile[] = files.map((f, i) => ({ path: f.path, title: f.path, trigger: f.path, blocks: [i + 1], bytes: f.bytes, readers: new Set(f.readers), existing: false }))
  return { files: fs, target: new Map(fs.map((f, i) => [i + 1, f.path])), tasks, unclear: 0, notes: [] }
}

describe('the rules and the balance', () => {
  test('a file most tasks read goes back to the core; small files read together merge; a tiny one joins or returns', () => {
    const d = applyRules(made([
      { path: 'AI/style.md', bytes: 4000, readers: [1, 2, 3] },
      { path: 'AI/a.md', bytes: 2500, readers: [1] },
      { path: 'AI/b.md', bytes: 6000, readers: [1] },
      { path: 'AI/lone.md', bytes: 1500, readers: [] },
      { path: 'AI/big.md', bytes: 20000, readers: [2] },
    ], 4))
    expect(CORE_SHARE).toBe(0.5)
    expect(d.files.map(f => f.path)).toEqual(['AI/b.md', 'AI/big.md'])
    expect(d.target.get(1)).toBe('core')
    expect(d.target.get(2)).toBe('AI/b.md')
    expect(d.target.get(4)).toBe('core')
    expect(d.files[0]!.trigger).toBe('AI/b.md; AI/a.md')
    expect(d.notes).toEqual([
      'AI/style.md: read by 3 of 4 tasks (75%); its blocks stay in the core',
      'AI/a.md joins AI/b.md: read together by 100% of the tasks reading either',
      'AI/lone.md: under 2 KB and read with no other file; its blocks stay in the core',
    ])
  })

  test('the balance: what leaves the core against the reads\' turns; a split only from MIN_GAIN of the core\'s cost', () => {
    const work = { requests: 50, ctx: 40000, sessions: 5, model: 'claude-opus-5-5' }
    // 40 KB read by one task in ten: a large gain for one read's turns.
    const big = balance(made([{ path: 'AI/x.md', bytes: 40000, readers: [1] }], 10), 50000, work)
    expect(big.verdict).toBe('split')
    expect(Math.round(big.cost)).toBe(Math.round(0.1 * TURN * 40000))
    expect(big.ratio).toBeGreaterThan(MIN_GAIN)
    expect(big.coreAfter).toBeLessThan(50000)
    // 8 KB read by every other task: its reads cost more than it saves.
    const small = balance(made([{ path: 'AI/y.md', bytes: 8000, readers: [1, 3, 5, 7, 9] }], 10), 50000, work)
    expect(small.net).toBeLessThan(0)
    expect(small.verdict).toBe('keep')
    expect(small.usd.base).toBeGreaterThan(0)
  })

  test('a typical session from the recorded work, the defaults without it', () => {
    expect(workOf(null)).toEqual(DEFAULT_WORK)
    const seg = (n: number, ctx: number) => ({ kind: 'main' as const, model: 'claude-opus-5-5', iters: Array.from({ length: n }, () => ({ u: {}, read: true })), ctxMedian: ctx })
    const w = { segments: [seg(10, 30000), seg(30, 50000), seg(50, 90000), { ...seg(9, 1), kind: 'subagent' as const }] } as unknown as Workload
    expect(workOf(w)).toEqual({ requests: 30, ctx: 50000, sessions: 3, model: 'claude-opus-5-5' })
    // Fewer than WORK_MIN sessions: the defaults, with how many were recorded (live check, plan 32 §15).
    const one = { segments: [seg(18, 113000)] } as unknown as Workload
    expect(workOf(one)).toEqual({ ...DEFAULT_WORK, few: 1 })
    expect(WORK_MIN).toBe(3)
  })
})

describe('the verbatim split', () => {
  test('the blocks move word for word under their headings, the map gets a row, and the line check is whole', () => {
    const bs = all()
    const texts = new Map([['AGENTS.md', CORE], ['AI/build.md', BUILD]])
    expect(mapAt(texts, ['AGENTS.md'], ['AI/build.md'])).toEqual({ file: 'AGENTS.md', line: 7, kind: 'table', cols: 2 })
    const d = draft(bs, answer(bs))
    const out = split(texts, ['AGENTS.md'], ['AI/build.md'], bs, d)
    expect([...out.keys()].sort()).toEqual(['AGENTS.md', 'AI/release.md', 'AI/testing.md'])
    expect(out.get('AGENTS.md')).toBe('# P: project rules\n\nTalk to the user in English.\n\n| File | Read it before |\n|---|---|\n| `AI/build.md` | building |\n| `AI/testing.md` | writing or changing tests |\n| `AI/release.md` | a release |\n')
    expect(out.get('AI/testing.md')).toBe('# Testing\n\n> Part of the project\'s knowledge base (the map is in `AGENTS.md`). Read this file before writing or changing tests.\n\n## Testing\n\n- Run the tests after every change.\n- Use the in-memory host.\n')
    expect(out.get('AI/release.md')).toMatch(/## Release\n\nBump the version before a push\.\n\n### Notes\n\n- Release notes in English, newest first\.\n$/)
    expect(lineCheck([CORE], [...out.values()])).toEqual({ lines: 12, missing: [] })
  })

  test('each file keeps its line ends; blocks for a topic file there is go to its end', () => {
    const crlf = CORE.replace(/\n/g, '\r\n')
    const bs = all(crlf)
    const texts = new Map([['AGENTS.md', crlf], ['AI/build.md', BUILD]])
    const d = draft(bs, answer(bs, { release: 'AI/build.md' }))
    expect(d.files.find(f => f.path === 'AI/build.md')?.existing).toBe(true)
    const out = split(texts, ['AGENTS.md'], ['AI/build.md'], bs, d)
    expect(out.get('AGENTS.md')).toMatch(/\r\n\| `AI\/testing\.md` \| writing or changing tests \|\r\n/)
    expect(out.get('AGENTS.md')).not.toMatch(/release/i)
    expect(out.get('AI/testing.md')).toMatch(/^# Testing\r\n/)
    expect(out.get('AI/build.md')).toBe(BUILD + '\n## Release\n\nBump the version before a push.\n\n### Notes\n\n- Release notes in English, newest first.\n')
    expect(lineCheck([crlf], [...out.values()]).missing).toEqual([])
  })

  test('the line check names what is missing', () => {
    expect(lineCheck(['a\n  b\nc'], ['b\na'])).toEqual({ lines: 3, missing: ['c'] })
  })

  test('a core without topic files: the new rows go under the policy\'s row of the init\'s map, not to a table of their own (plan 32 §15)', () => {
    const core = [
      '# P: project rules', '',
      '## Knowledge base', '',
      '| File | Read it before |', '|---|---|',
      '| `AI/README.md` | adding to the knowledge base |', '',
      '- Each file stays within its size limit, in `AI/README.md`.',
      '- Learning: read `AI/README.md`, log it.', '',
      '## Code layout', '',
      '| File | What it holds |', '|---|---|',
      '| `src/a.ts` | the entry; see `AI/README.md` |', '',
      '## Testing', '',
      '- Run the tests after every change.', '',
    ].join('\n')
    const texts = new Map([['AGENTS.md', core]])
    expect(mapAt(texts, ['AGENTS.md'], [])).toEqual({ file: 'AGENTS.md', line: 7, kind: 'table', cols: 2 })
    // a list map too, by the item that begins with the policy
    expect(mapAt(new Map([['AGENTS.md', '- See `AI/README.md` first.\n- `AI/README.md`: the policy\n']]), ['AGENTS.md'], [])).toEqual({ file: 'AGENTS.md', line: 2, kind: 'list', cols: 0 })
    // no map at all: none
    expect(mapAt(new Map([['AGENTS.md', '- Read `AI/README.md`.\n']]), ['AGENTS.md'], [])).toBeNull()
    const bs = all(core)
    const run = id(bs, '- Run the tests')
    const d = draft(bs, { files: [{ path: 'AI/testing.md', title: 'Testing', trigger: 'writing or changing tests' }], targets: [{ from: run, to: run, target: 'AI/testing.md' }], tasks: [{ id: 1, reads: [] }] })
    const out = split(texts, ['AGENTS.md'], [], bs, d).get('AGENTS.md')!
    expect(out).toMatch(/\| `AI\/README\.md` \| adding to the knowledge base \|\n\| `AI\/testing\.md` \| writing or changing tests \|\n\n- Each file/)
    expect(out.match(/\| File \| Read it before \|/g)).toHaveLength(1)
  })
})

describe('the tidy\'s edits', () => {
  const text = '# T\r\n\r\n- Keep the pane gray.\r\n- Use 21 languages.\r\n- Use 21 languages.\r\n- See "Language".\r\n'
  const edits: Edit[] = [
    { file: 'AI/t.md', kind: 'stale', old: '- Keep the pane gray.', new: '', why: 'a later decision forbids gray' },
    { file: 'AI/t.md', kind: 'repeat', old: '- Use 21 languages.', new: '- Use 24 languages.', why: 'twice' },
    { file: 'AI/t.md', kind: 'reference', old: 'See "Language"', new: 'See `AI/language.md`', why: 'name the file' },
    { file: 'AI/t.md', kind: 'verbose', old: 'not there', new: 'x', why: 'y' },
  ]

  test('an edit applies where its old text stands once; a whole line removed takes its line; line ends stay', () => {
    const r = applyEdits(new Map([['AI/t.md', text]]), edits)
    expect(r.applied).toEqual([1, 3])
    expect(r.failed).toEqual([{ n: 2, why: 'more than once' }, { n: 4, why: 'not found' }])
    expect(r.texts.get('AI/t.md')).toBe('# T\r\n\r\n- Use 21 languages.\r\n- Use 21 languages.\r\n- See `AI/language.md`.\r\n')
    expect(applyEdits(new Map([['AI/t.md', text]]), edits, [3]).applied).toEqual([3])
  })

  test('the log\'s replay is exact only when every change is logged; the full pass\'s line accounting', () => {
    const before = text.replace(/\r/g, '')
    const after = applyEdits(new Map([['AI/t.md', before]]), edits, [1, 3]).texts.get('AI/t.md')!
    expect(replay(before, after, [edits[0]!, edits[2]!])).toEqual({ exact: true, oldNotFound: 0 })
    expect(replay(before, after, [edits[2]!]).exact).toBe(false)
    expect(unaccounted(before, after, [edits[0]!, edits[2]!])).toEqual([])
    expect(unaccounted(before, after, [edits[2]!])).toEqual(['- Keep the pane gray.'])
    const log = changeLog(edits, [1, 3], { at: '2026-11-28 12:00', mode: 'tidy' })
    expect(log).toMatch(/^# Change log: tidy, 2026-11-28 12:00/)
    expect(log).toMatch(/## 1\. AI\/t\.md \(stale\)[\s\S]*New: \(removed\)/)
    expect(log).toMatch(/## 3\. AI\/t\.md \(reference\)[\s\S]*See `AI\/language\.md`/)
  })

  test('the full pass\'s estimate, and its stop over 200 KB', () => {
    expect(fullEstimate(115 * 1024)).toMatchObject({ low: 3, high: 6, stop: false })
    expect(fullEstimate(FULL_STOP + 1).stop).toBe(true)
  })
})

const at = (min: number) => new Date(Date.UTC(2026, 10, 1, 10, min)).toISOString()
const user = (min: number, content: unknown, extra: Record<string, unknown> = {}) => JSON.stringify({ type: 'user', entrypoint: 'cli', cwd: 'C:\\p', timestamp: at(min), message: { content }, ...extra })
const read = (min: number, path: string, tid: string) => JSON.stringify({ type: 'assistant', cwd: 'C:\\p', timestamp: at(min), message: { content: [{ type: 'tool_use', id: tid, name: 'Read', input: { file_path: path } }] } })

describe('the sample and the reads', () => {
  test('a task: the first real prompt, one after /clear or a long pause; the main thread\'s reads, relative', () => {
    const r = sessionReader()
    for (const l of [
      user(0, 'Add a dark theme option to the pane, please'),
      user(1, 'mehet'),
      read(2, 'C:\\p\\AI\\build.md', 't1'),
      read(2, 'C:\\p\\AI\\build.md', 't1'),
      read(3, 'D:\\elsewhere\\x.md', 't2'),
      user(4, 'Look at this note from the harness', { isMeta: true }),
      user(5, '<command-name>/clear</command-name>'),
      user(6, [{ type: 'text', text: 'Fix the failing layout test at 44 columns' }]),
      user(7, 'And also check the narrow width please now'),
      user(50, '<pasted_content id="ab12">Write the release notes for version 0.2.0</pasted_content>'),
      user(51, 'A side question in a subagent', { isSidechain: true }),
    ]) r.line(l)
    const s = r.done()
    expect(s.entrypoint).toBe('cli')
    expect(s.tasks.map(t => t.text)).toEqual(['Add a dark theme option to the pane, please', 'Fix the failing layout test at 44 columns', 'Write the release notes for version 0.2.0'])
    expect([...s.reads]).toEqual([['AI/build.md', 1]])
    expect(relTo('c:/P/AI/x.md', 'C:\\p')).toBe('AI/x.md')
  })

  test('the sample takes the newest tasks of interactive sessions; the reads count sessions', () => {
    const session = (n: number, reads: string[], entrypoint = 'cli'): Session => ({
      id: `s${n}`, entrypoint, start: at(n * 60), tasks: [{ ts: at(n * 60), text: `task ${n}` }], reads: new Map(reads.map(p => [p, 1])),
    })
    const ss = [...Array.from({ length: 12 }, (_, i) => session(i, i % 3 ? ['AI/a.md'] : ['AI/b.md'])), session(99, ['AI/a.md'], 'sdk-cli')]
    expect(sample(ss, 3).map(t => t.text)).toEqual(['task 11', 'task 10', 'task 9'])
    const r = topicReads(ss, ['AI/a.md', 'AI/b.md', 'AI/c.md'])
    expect(r.sessions).toBe(12)
    expect(r.files).toEqual([{ path: 'AI/a.md', sessions: 8, share: 8 / 12 }, { path: 'AI/b.md', sessions: 4, share: 4 / 12 }, { path: 'AI/c.md', sessions: 0, share: 0 }])
    expect(readFindings(r)).toEqual(['AI/a.md: read in 8 of 12 sessions: it may belong in the core'])
    expect(readsSection(r).join('\n')).toMatch(/\| `AI\/a\.md` \| 8 \| 67% \|/)
    // Too few sessions: listed, no finding.
    const few = topicReads(ss.slice(0, 4), ['AI/a.md'])
    expect(readFindings(few)).toEqual([])
    expect(readsSection(few).join('\n')).toMatch(/Too few sessions/)
  })
})

describe('what the model is asked, and the reports', () => {
  test('the plan\'s task: the sample\'s tasks numbered, or the model writes its own; the check\'s labels as a sketch', () => {
    const bs = all()
    const base = { loaded: ['AGENTS.md'], blocks: bs, topics: [{ path: 'AI/build.md', bytes: 2048 }], limits: DEFAULT_LIMITS }
    const sampled = planPrompt({ ...base, tasks: [{ ts: '2026-11-01', text: 'Fix the layout test' }], labels: [{ from: 1, to: 3, target: 'core' }] })
    expect(sampled).toMatch(/\[1\] Fix the layout test/)
    expect(sampled).toMatch(/"unclear": true/)
    expect(sampled).toMatch(/a first sketch you may follow or change: 1-3 core/)
    expect(sampled).toMatch(/`AI\/build\.md` 2\.0 KB/)
    expect(sampled).toMatch(/\[\d+\] AGENTS\.md:9 heading \d+B \| ## Testing/)
    const written = planPrompt({ ...base, tasks: null })
    expect(written).toMatch(/write 15 typical tasks of it yourself/)
    expect(written).toMatch(/"text": "Bump the version/)
    expect(written).not.toMatch(/Tasks \(/)
  })

  test('the tasks the model marks unclear count for no share; the ones it writes need their text; a measured share wins', () => {
    const bs = all()
    const a = { ...answer(bs), tasks: [{ id: 1, reads: ['AI/testing.md'] }, { id: 2, reads: [], unclear: true }] }
    expect(parsePlan(JSON.stringify(a), opts(bs)).errors).toEqual([])
    const d = draft(bs, a)
    expect(d.tasks).toBe(1)
    expect(d.unclear).toBe(1)
    expect(d.files.find(f => f.path === 'AI/testing.md')!.readers.size).toBe(1)
    expect(parsePlan(JSON.stringify(answer(bs)), { ...opts(bs), written: true }).errors[0]).toMatch(/tasks\[0\]\.text: each task you write needs its text/)
    const m = draft(bs, answer(bs, { release: 'AI/build.md' }), { measured: new Map([['AI/build.md', 0.25]]) })
    expect(m.files.find(f => f.path === 'AI/build.md')!.measured).toBe(0.25)
  })

  test('the tidy\'s task lists each finding with its place; the full pass\'s task keeps the map and the headers', () => {
    const f: Findings = {
      repeats: [{ a: { file: 'AGENTS.md', line: 3, quote: 'Run the tests.' }, b: { file: 'AI/t.md', line: 5, quote: 'Run the tests.' }, similarity: 1 }],
      stale: [{ file: 'AI/t.md', line: 9, quote: 'Use 21 languages.', note: 'now 24' }],
      dead: [{ file: 'AGENTS.md', line: 4, ref: 'docs/gone.md', kind: 'dead' }, { file: 'AGENTS.md', line: 6, ref: 'Sounds', kind: 'section', home: 'AI/sounds.md' }],
      notCounted: [],
      drift: [],
      oversized: [],
      contradictions: [{ a: { file: 'AGENTS.md', line: 7, quote: 'x' }, b: { file: 'AI/t.md', line: 2, quote: 'y' }, note: 'both cannot hold' }],
    }
    expect(findingCount(f)).toBe(5)
    const t = tidyPrompt({ at: '2026-11-28 10:00 UTC', findings: f })
    // numbered, so that the model can name the ones it keeps (plan 36 §4.2)
    expect(t).toMatch(/\n1\. repeat: AGENTS\.md:3 ↔ AI\/t\.md:5: Run the tests\./)
    expect(t).toMatch(/\n2\. stale: AI\/t\.md:9: Use 21 languages\. \(now 24\)/)
    expect(t).toMatch(/\n3\. dead reference: AGENTS\.md:4 `docs\/gone\.md`/)
    // a section named by its title, now in another file (plan 32 §15): the file to name
    expect(t).toMatch(/\n4\. dead reference: AGENTS\.md:6 see "Sounds", a section now in `AI\/sounds\.md`/)
    expect(t).toMatch(/keeps its title and gains its file/)
    expect(t).toMatch(/\n5\. contradiction \(list it, do not edit\): AGENTS\.md:7 ↔ AI\/t\.md:2/)
    expect(t).toMatch(/won't do/)
    expect(t).toMatch(/"kept": \[\{ "n": 3, "why"/)
    expect(t).toMatch(/Only these can be kept/)
    expect([...keepable(f)]).toEqual([1, 2])
    const full = fullPrompt('<FILE>', ['AGENTS.md', 'AI/t.md'])
    expect(full).toMatch(/^Read `<FILE>`/)
    expect(full).toMatch(/keep its title and its header line/)
    expect(full).toMatch(/keep the map's rows and triggers/)
    expect(full).not.toMatch(/"kept"/)
  })

  test('the findings a tidy keeps as they are: a repeat or stale text by its number, with why; what kept.json records (plan 36 §4.2)', () => {
    const f: Findings = {
      repeats: [{ a: { file: 'AI/TODO.md', line: 3, quote: '- **When**: the user decides.' }, b: { file: 'AI/TODO.md', line: 9, quote: '- **When**: the user decides.' }, similarity: 1 }],
      stale: [{ file: 'AI/t.md', line: 9, quote: 'Use 21 languages.', note: 'now 24' }],
      dead: [{ file: 'AGENTS.md', line: 4, ref: 'docs/gone.md', kind: 'dead' }],
      notCounted: [], drift: [], oversized: [], contradictions: [],
    }
    const files = ['AGENTS.md', 'AI/TODO.md', 'AI/t.md']
    const ok = parseTidy(JSON.stringify({ edits: [], contradictions: [], kept: [{ n: 1, why: 'two entries of one form' }, { n: 2, why: 'history' }] }), files, keepable(f))
    expect(ok.errors).toEqual([])
    expect(keptFrom(f, ok.answer!.kept, '2026-12-01T09:00:00.000Z')).toEqual([
      { kind: 'repeat', a: { file: 'AI/TODO.md', quote: '- **When**: the user decides.' }, b: { file: 'AI/TODO.md', quote: '- **When**: the user decides.' }, why: 'two entries of one form', at: '2026-12-01T09:00:00.000Z' },
      { kind: 'stale', a: { file: 'AI/t.md', quote: 'Use 21 languages.' }, why: 'history', at: '2026-12-01T09:00:00.000Z' },
    ])
    // a dead reference is a fault: never kept
    expect(parseTidy(JSON.stringify({ edits: [], kept: [{ n: 3, why: 'x' }] }), files, keepable(f)).errors[0]).toMatch(/kept\[0\]\.n: 3 is not a repeat, stale text or reference/)
    expect(parseTidy(JSON.stringify({ edits: [], kept: [{ n: 1 }] }), files, keepable(f)).errors[0]).toMatch(/kept\[0\]: n \(a finding's number\) and why/)
    // the full pass numbers no finding: a kept list is left aside
    expect(parseTidy(JSON.stringify({ edits: [], kept: [{ n: 1, why: 'x' }] }), files).answer!.kept).toEqual([])
    // the list with nothing to edit but findings kept: its approval records them
    const at = new Date(2026, 11, 1, 10, 0, 0)
    const r = tidyReport({ title: 'p', at, full: false, edits: [], dry: applyEdits(new Map(), []), contradictions: [], unaccounted: new Map(), bytes: { before: 2048, after: 2048 }, kept: [{ n: 1, text: 'repeat: AI/TODO.md:3 ↔ AI/TODO.md:9', why: 'two entries of one form' }] })
    expect(r.md).toMatch(/\*\*1 finding\(s\) kept as they are\.\*\*/)
    expect(r.md).toMatch(/no edit to apply\. Approve the findings kept as they are by running this skill again with `tidy write`/)
    expect(r.md).toMatch(/## Kept as they are[\s\S]*- finding 1, repeat: AI\/TODO\.md:3 ↔ AI\/TODO\.md:9: two entries of one form/)
    expect(r.summary).toMatchObject({ step: 'tidy', applied: 0, kept: 1 })
  })

  test('the plan\'s report: the verdict, the core before and after, the files; no task\'s text; the pane\'s summary', () => {
    const at = new Date(2026, 10, 28, 12, 0, 0)
    const work = { requests: 50, ctx: 40000, sessions: 7, model: 'claude-opus-5-5' }
    const d = made([{ path: 'AI/x.md', bytes: 40000, readers: [1] }], 10)
    const r = planReport({ title: 'p', at, d, b: balance(d, 50000, work), work, source: 'transcripts', limits: DEFAULT_LIMITS })
    expect(r.md).toMatch(/\*\*▲ SPLIT IT:\*\*/)
    expect(r.md).toMatch(/this skill again with `write`/)
    expect(r.md).toMatch(/the median of 7 recorded session\(s\)/)
    expect(r.md).toMatch(/\| `AI\/x\.md` \| 39\.1 KB \| 10% \| AI\/x\.md \|/)
    expect(r.summary).toMatchObject({ kind: 'forge-kb-optimize', step: 'plan', verdict: 'split', coreBefore: 50000, files: 1, report: 'AI/.kb/optimize-20261128-120000.md' })
    const y = made([{ path: 'AI/y.md', bytes: 8000, readers: [1, 3, 5, 7, 9] }], 10)
    const keep = planReport({ title: 'p', at, d: y, b: balance(y, 50000, work), work, source: 'model', limits: DEFAULT_LIMITS })
    expect(keep.md).toMatch(/\*\*✓ KEEP IT AS IT IS:\*\*/)
    expect(keep.md).toMatch(/raise the limit instead/)
    expect(keep.md).toMatch(/the model wrote/)
    expect(optimizePaths(at, 'write').md).toBe('AI/.kb/optimize-write-20261128-120000.md')
    expect(optimizePaths(at, 'tidy-write').md).toBe('AI/.kb/tidy-write-20261128-120000.md')
  })

  test('the tidy\'s report: the numbered edits, what was left out, the contradictions; the pane\'s summary', () => {
    const at = new Date(2026, 10, 28, 12, 0, 0)
    const edits: Edit[] = [
      { file: 'AI/t.md', kind: 'stale', old: '- Use 21 languages.', new: '- Use 24 languages.', why: 'Croatian came' },
      { file: 'AI/t.md', kind: 'verbose', old: 'gone', new: '', why: 'x' },
    ]
    const dry = applyEdits(new Map([['AI/t.md', '# T\n\n- Use 21 languages.\n']]), edits)
    const r = tidyReport({
      title: 'p', at, full: true, edits, dry,
      contradictions: [{ a: { file: 'A', quote: 'x' }, b: { file: 'B', quote: 'y' }, note: 'n' }],
      unaccounted: new Map([['AI/u.md', ['- a lost line']]]),
      bytes: { before: 2048, after: 2000 },
    })
    expect(r.md).toMatch(/^# Knowledge base full pass: p/)
    expect(r.md).toMatch(/1\. \*\*AI\/t\.md\*\* \(stale\): Croatian came\n {3}- old: `- Use 21 languages\.`\n {3}- new: `- Use 24 languages\.`/)
    expect(r.md).toMatch(/- 2\. AI\/t\.md: the old text was not found word for word/)
    expect(r.md).toMatch(/## Lines no edit accounts for[\s\S]*AI\/u\.md: `- a lost line`/)
    expect(r.md).toMatch(/## Contradictions: yours to decide/)
    expect(r.md).toMatch(/`tidy write` and the numbers to keep/)
    expect(r.summary).toMatchObject({ step: 'tidy', full: true, edits: 2, applied: 1, report: 'AI/.kb/tidy-20261128-120000.md' })
  })

  test('the check\'s next step names the optimizer', () => {
    const v = { byHand: false, further: false, why: [] }
    expect(verdictText({ ...v, verdict: 'split' }).next).toMatch(/^run the forge-kb-optimize skill: it estimates first/)
    expect(verdictText({ ...v, verdict: 'tidy' }).next).toMatch(/^run the forge-kb-optimize skill with `tidy`/)
  })
})

/** A project in memory, listed folder by folder as a file system lists them. */
function host(files: Record<string, string>): Host {
  const paths = Object.keys(files)
  return {
    read: async path => files[path],
    list: async dir => {
      const prefix = dir ? dir + '/' : ''
      const names = new Map<string, 'file' | 'dir'>()
      for (const p of paths) {
        if (!p.startsWith(prefix)) continue
        const rest = p.slice(prefix.length)
        const i = rest.indexOf('/')
        names.set(i < 0 ? rest : rest.slice(0, i), i < 0 ? 'file' : 'dir')
      }
      return [...names].map(([name, kind]) => ({ name, kind }))
    },
  }
}

async function guarded(before: Record<string, string>, after: Record<string, string>, by: Writer) {
  const b = await gather(host(before))
  const old = await readTexts(host(before), kbPaths(b, by))
  const a = await gather(host(after))
  const now = await readTexts(host(after), [...new Set([...kbPaths(a, by), ...old.keys()])])
  return guard(old, a, now, by)
}

describe('the guard of the optimizer\'s writes', () => {
  const core = '# P\n\n| `AI/build.md` | building |\n\n## Notes\n\n- Placeholders look like `{{name}}` in the templates.\n- Keep it short.\n'
  const before = { 'AGENTS.md': core, 'AI/build.md': '# Build\n' }
  const moved = {
    'AGENTS.md': '# P\n\n| `AI/build.md` | building |\n| `AI/notes.md` | notes |\n',
    'AI/build.md': '# Build\n',
    'AI/notes.md': '# Notes\n\n## Notes\n\n- Placeholders look like `{{name}}` in the templates.\n- Keep it short.\n',
  }

  test('a split moves lines, even one about placeholders; a line gone, or a new file off the map, is an error', async () => {
    const ok = await guarded(before, moved, 'split')
    expect(ok.errors).toBe(0)
    expect(ok.moved).toBe(3)
    const lost = await guarded(before, { ...moved, 'AI/notes.md': '# Notes\n\n## Notes\n\n- Keep it short.\n' }, 'split')
    expect(lost.findings.map(f => f.kind)).toEqual(['removed'])
    const off = await guarded(before, { ...moved, 'AGENTS.md': '# P\n\n| `AI/build.md` | building |\n' }, 'split')
    expect(off.findings.some(f => f.kind === 'unmapped' && f.error)).toBe(true)
  })

  test('a tidy may correct a line; a person\'s decision is an error', async () => {
    const fixed = await guarded(before, { ...before, 'AGENTS.md': core.replace('- Keep it short.\n', '') }, 'tidy')
    expect(fixed.errors).toBe(0)
    expect(fixed.findings.map(f => f.kind)).toEqual(['correction'])
    const decided = '# P\n\n| `AI/build.md` | building |\n\n## Won\'t do\n\n- A dark theme: nobody asked.\n'
    const taken = await guarded({ ...before, 'AGENTS.md': decided }, { ...before, 'AGENTS.md': decided.replace('- A dark theme: nobody asked.\n', '') }, 'tidy')
    expect(taken.findings.map(f => f.kind)).toEqual(['person'])
  })
})

describe('what an edit changes, for review', () => {
  test('a short text whole; in a long one, the part that differs with words around it', () => {
    expect(changed('- Use 21 languages.', '- Use 24 languages.')).toEqual({ old: '- Use 21 languages.', new: '- Use 24 languages.' })
    const head = '- No model calls. The one exception to watching is the mod\'s own update and nothing else at all, '
    const c = changed(head + '(see "The mod\'s own update"), once a day.', head + '(see `AI/update.md`), once a day.')
    expect(c.old).toMatch(/^….*\(see "The mod's own update"\), once a day\.$/)
    expect(c.new).toMatch(/^….*\(see `AI\/update\.md`\), once a day\.$/)
    expect(c.old.length).toBeLessThan(90)
  })
})

describe('the pane reads the optimizer', () => {
  test('its last step from optimize-latest.json; another form is none', () => {
    const plan = { kind: 'forge-kb-optimize', version: 1, at: '2026-11-28T11:08:13.779Z', step: 'plan', verdict: 'split', coreBefore: 91636, coreAfter: 10506, files: 8, ratio: 0.4963, usd: 0.1386, report: 'AI/.kb/optimize-1.md' }
    expect(optimizeOf(JSON.stringify(plan))).toEqual({ at: Date.parse(plan.at), step: 'plan', verdict: 'split', coreBefore: 91636, coreAfter: 10506, ratio: 0.4963, files: 8 })
    const wait = { kind: 'forge-kb-optimize', version: 1, at: '2026-11-28T11:10:00Z', step: 'full-wait', full: true, wait: { bytes: 1608641, low: 41.97, high: 83.94 }, report: '' }
    expect(optimizeOf(JSON.stringify(wait))).toMatchObject({ step: 'full-wait', full: true, wait: { bytes: 1608641, low: 41.97, high: 83.94 } })
    expect(optimizeOf(JSON.stringify({ ...plan, kind: 'forge-kb-check' }))).toBeUndefined()
    expect(optimizeOf(JSON.stringify({ ...plan, step: 'nonsense' }))).toBeUndefined()
    expect(optimizeOf('not json')).toBeUndefined()
  })

  test('a run of it is over once its file changes, as the other skills\' are', () => {
    const facts = { case: 'kb', live: true, core: { files: ['AGENTS.md'] }, topics: {}, learn: { policy: true }, missing: [], hash: 'h', marks: { optimize: 'aaa' } } as KbFacts
    const asked = kbAsked({ facts }, 'optimize', 'tidy', 1000)
    expect(asked.runs?.optimize).toMatchObject({ args: 'tidy', mark: 'aaa' })
    expect(kbRead(asked, facts, 2000).runs?.optimize).toBeDefined()
    expect(kbRead(asked, { ...facts, marks: { optimize: 'bbb' } }, 3000).runs?.optimize).toBeUndefined()
  })

  test('a read that finds no knowledge base ends no run: a lost read, not the skill\'s result (2026-12-01)', () => {
    const facts = { case: 'kb', live: true, core: { files: ['AGENTS.md'] }, topics: {}, learn: { policy: true }, missing: [], hash: 'h', marks: { optimize: 'aaa' } } as KbFacts
    const asked = kbAsked({ facts }, 'optimize', 'tidy', 1000)
    const lost = kbRead(asked, { ...facts, case: 'none', core: { files: [] }, marks: {} } as KbFacts, 2000)
    expect(lost.runs?.optimize).toBeDefined()
    expect(kbRead(lost, { ...facts, marks: { optimize: 'bbb' } }, 3000).runs?.optimize).toBeUndefined()
  })
})

describe('a write that wrote nothing (the live check of plan 32, 2026-11-28)', () => {
  test('pressed after the init questions, it proposed instead: its ► write comes back at the end of the turn; one that wrote does not', () => {
    const facts = { case: 'claude-only', live: true, core: { files: ['CLAUDE.md'] }, topics: {}, learn: { policy: false }, missing: ['policy'], hash: 'h', marks: { state: 's1' } } as KbFacts
    const asked = kbStarted(kbAsked({ facts, approve: ['init'] }, 'init', 'write', 1000), 'init', 1100)
    expect(asked.approve).toEqual([])
    // nothing written: the state's mark the same at the turn's end
    expect(kbTurnDone(asked).approve).toEqual(['init'])
    // written: the facts read first end the run by its mark, and no ► write is offered
    const wrote = kbRead(asked, { ...facts, marks: { state: 's2' } }, 2000)
    expect(wrote.runs?.init).toBeUndefined()
    expect(kbTurnDone(wrote).approve).toEqual([])
    // the init's own run still leaves its ► write, as before
    expect(kbTurnDone(kbStarted(kbAsked({ facts }, 'init', '', 1000), 'init', 1100)).approve).toEqual(['init'])
  })

  test('it comes back once: pressed again and again nothing written, the init had nothing to write (plan 37, the second project of 2026-12-01)', () => {
    const facts = { case: 'kb', live: true, core: { files: ['AGENTS.md'] }, topics: {}, learn: { policy: true }, missing: ['learningRule'], hash: 'h', marks: { state: 's1' } } as KbFacts
    const first = kbTurnDone(kbStarted(kbAsked({ facts, approve: ['init'] }, 'init', 'write', 1000), 'init', 1100))
    expect(first.approve).toEqual(['init'])
    expect(first.returned).toEqual(['init'])
    // the ► write that came back, pressed: the run knows it, and nothing written again ends the offer
    const again = kbStarted(kbAsked(first, 'init', 'write', 2000), 'init', 2100)
    expect(again.runs?.init?.retry).toBe(true)
    const done = kbTurnDone(again)
    expect(done.approve).toEqual([])
    expect(done.returned).toEqual([])
    // a write that wrote ends the count too: the next empty write comes back once more
    const wrote = kbRead(kbStarted(kbAsked(first, 'init', 'write', 2000), 'init', 2100), { ...facts, marks: { state: 's2' } }, 2500)
    expect(wrote.returned).toEqual([])
    const later = kbTurnDone(kbStarted(kbAsked({ ...wrote, facts: { ...facts, marks: { state: 's2' } }, approve: ['init'] }, 'init', 'write', 3000), 'init', 3100))
    expect(later.approve).toEqual(['init'])
  })
})

describe('a run refused after an interrupt (the live check of plan 32, 2026-11-28)', () => {
  test('Claude Code\'s refusal after a Stop is told apart; the toast says what to do, in every language', () => {
    expect(afterStop(new Error('forge-agent-tree: $.command.run: the session was stopped and nobody has sent input since'))).toBe(true)
    expect(afterStop('refused: the session was stopped and nobody has sent input since')).toBe(true)
    expect(afterStop(new Error('no implementation for command.run'))).toBe(false)
    expect(afterStop(undefined)).toBe(false)
    expect(wordsFor('en').stoppedHint).toBe('Agent Tree // Forge: Claude was stopped (Esc). Send it any message, then try again.')
    expect(wordsFor('hu').stoppedHint).toBe('Agent Tree // Forge: Claude megállt (Esc). Írj neki bármit, aztán próbáld újra.')
    for (const { code } of LANGS) {
      const said = wordsFor(code).stoppedHint
      expect(said, code).toMatch(/^Agent Tree \/\/ Forge ?: .*Claude.*\((Esc|Échap)\)/)
      if (code === 'el') expect(said).not.toContain(';')
    }
  })
})
