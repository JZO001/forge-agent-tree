import { describe, expect, test } from 'claude-code/testing'

import { check, machine, report } from '../hooks/kb/check'
import type { Answer } from '../hooks/kb/check'
import { gather } from '../hooks/kb/files'
import type { Host } from '../hooks/kb/files'
import { guard, kbPaths, readTexts } from '../hooks/kb/guard'
import type { Writer } from '../hooks/kb/guard'
import type { Kept } from '../hooks/kb/kept'
import { DEFAULT_LIMITS } from '../hooks/kb/limits'
import { DEFAULT_WORK, lineCheck, planReport, tidyReport } from '../hooks/kb/optimize'
import { learningSide } from '../hooks/kb/learn'
import { keptJson } from '../hooks/kb/kept'
import { kbPage } from '../hooks/kb/page'
import { headingParts, movedRefs, stubsOf } from '../hooks/kb/stubs'
import { numbersOf } from '../hooks/kb/text'
import { afterErrors, candidates, keptWhole, mapLine, outline, parseTopics, splitTopic, splits, topicLines, topicPlan, topicPrompt, withSentence } from '../hooks/kb/topics'
import type { TopicAnswer, TopicOutline } from '../hooks/kb/topics'

// A topic file of about 11 KB: a title and its note, a small section, a large one with three subsections, and a last one.
// Each line its own words, so that no two lines look alike to the check's repeat finder.
const WORDS = 'amber basalt cedar delta ember fjord granite harbor iris juniper kelp lagoon marble nectar onyx pebble quartz river saffron tundra umber violet willow xenon yarrow zephyr acorn birch cobalt dune elm fern glacier heath indigo jade kestrel'.split(' ')
const seed = (s: string) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 997
const para = (s: string, n: number) => Array.from({ length: n }, (_, i) => `- ${s} rule ${i + 1}: ${Array.from({ length: 14 }, (_, k) => WORDS[(seed(s) + i * 5 + k * k * 3 + k) % WORDS.length]).join(' ')}.`).join('\n')
const FRONT = [
  '# Frontend',
  '',
  '> Part of the project\'s knowledge base (the map is in `AGENTS.md`). Read this file before any UI work.',
  '',
  '## 1. Components',
  '',
  para('Component', 10),
  '',
  '## 2. Dialogs',
  '',
  'Every dialog follows these.',
  '',
  '### 2.1 Buttons',
  '',
  para('Button', 30),
  '',
  '### 2.2 Titles',
  '',
  para('Title', 30),
  '',
  '### 2.3 Sizes',
  '',
  para('Size', 30),
  '',
  '## 3. Styling',
  '',
  para('Style', 30),
  '',
].join('\n')
const CORE = [
  '# Rules',
  '',
  '## Map',
  '',
  '- `AI/FRONTEND.md` - the UI. **Read before any UI work.**',
  '  It is long.',
  '- `AI/BACKEND.md` - the API.',
  '',
].join('\n')
const LIMIT = 4 * 1024
const DATE = '2026-12-01'

function units() {
  return outline(FRONT, LIMIT)
}

describe('a topic file\'s outline (plan 36 §3.2)', () => {
  test('its opening, then each section whole where it fits; one over the limit in its opening part and its subsections', () => {
    const u = units()
    expect(u.map(x => [x.heading, x.opening, x.intro])).toEqual([
      ['# Frontend', true, false],
      ['## 1. Components', false, false],
      ['## 2. Dialogs', false, true],
      ['### 2.1 Buttons', false, false],
      ['### 2.2 Titles', false, false],
      ['### 2.3 Sizes', false, false],
      ['## 3. Styling', false, false],
    ])
    // the units cover the file's lines in order
    expect(u[0]!.from).toBe(1)
    u.slice(1).forEach((x, i) => expect(x.from).toBe(u[i]!.to + 1))
    expect(u[u.length - 1]!.to).toBe(FRONT.split('\n').length)
    expect(u[2]!.head).toBe('Every dialog follows these.')
    // a fence's lines are no heading
    expect(outline('# T\n\n## A\n\n```\n## not a heading\n```\n' + para('x', 60), 1024).map(x => x.heading)).toEqual(['# T', '## A'])
  })

  test('a heading\'s number and title', () => {
    expect(headingParts('## 22. The component detail dialog')).toEqual({ level: 2, number: '22', title: 'The component detail dialog' })
    expect(headingParts('### 2.5 WT-14519 - The report viewer')).toEqual({ level: 3, number: '2.5', title: 'WT-14519 - The report viewer' })
    expect(headingParts('## Styling')).toEqual({ level: 2, title: 'Styling' })
    expect(headingParts('Not a heading')).toBeUndefined()
  })
})

const outlined = (): TopicOutline => ({ file: 'AI/FRONTEND.md', bytes: FRONT.length, units: units(), read: 0.4 })
const good: TopicAnswer = {
  file: 'AI/FRONTEND.md',
  files: [{ path: 'AI/FRONTEND_DIALOGS.md', title: 'Dialogs', trigger: 'changing a dialog', share: 0.3 }, { path: 'AI/FRONTEND_STYLING.md', title: 'Styling', trigger: 'styling a page', share: 0.2 }],
  targets: [{ from: 3, to: 4, target: 'AI/FRONTEND_DIALOGS.md' }, { from: 7, to: 7, target: 'AI/FRONTEND_STYLING.md' }],
  map: 'Before a dialog read `AI/FRONTEND_DIALOGS.md` as well, and before styling `AI/FRONTEND_STYLING.md`.',
}

describe('the model\'s answer for the topic files (plan 36 §3.2)', () => {
  test('an entry for each file, new files beside it, every moved unit once, a map sentence naming each new file; or kept whole', () => {
    const ok = parseTopics({ topics: [good] }, [outlined()], ['AI/FRONTEND.md'])
    expect(ok.errors).toEqual([])
    expect(parseTopics({ topics: [{ file: 'AI/FRONTEND.md', keep: 'one topic' }] }, [outlined()], []).answer![0]!.keep).toBe('one topic')
    const bad = (x: Partial<TopicAnswer>, files = ['AI/FRONTEND.md']) => parseTopics({ topics: [{ ...good, ...x }] }, [outlined()], files).errors.join('\n')
    expect(parseTopics({ topics: [] }, [outlined()], []).errors[0]).toMatch(/no entry for AI\/FRONTEND\.md/)
    expect(bad({ targets: [{ from: 1, to: 1, target: 'AI/FRONTEND_DIALOGS.md' }, ...good.targets] })).toMatch(/unit 1 is the file's opening, which stays/)
    expect(bad({ targets: [{ from: 3, to: 4, target: 'AI/FRONTEND_DIALOGS.md' }, { from: 4, to: 4, target: 'AI/FRONTEND_STYLING.md' }, { from: 7, to: 7, target: 'AI/FRONTEND_STYLING.md' }] })).toMatch(/unit 4 is given a target twice/)
    expect(bad({ targets: [...good.targets, { from: 9, to: 9, target: 'AI/FRONTEND_DIALOGS.md' }] })).toMatch(/unit 9 is not in AI\/FRONTEND\.md's outline \(1–7\)/)
    expect(bad({ targets: [{ from: 3, to: 4, target: 'AI/OTHER.md' }, { from: 7, to: 7, target: 'AI/FRONTEND_STYLING.md' }] })).toMatch(/AI\/OTHER\.md is not one of this entry's new files[\s\S]*AI\/FRONTEND_DIALOGS\.md gets no unit/)
    expect(bad({ files: [{ ...good.files[0]!, path: 'docs/FRONTEND_DIALOGS.md' }, good.files[1]!] })).toMatch(/is to be a Markdown file in AI\/, beside AI\/FRONTEND\.md/)
    expect(bad({}, ['AI/FRONTEND.md', 'AI/FRONTEND_DIALOGS.md'])).toMatch(/AI\/FRONTEND_DIALOGS\.md exists already/)
    expect(bad({ map: 'Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.' })).toMatch(/map: it is to name `AI\/FRONTEND_STYLING\.md` in backticks/)
    expect(bad({ files: [{ ...good.files[0]!, share: 2 }, good.files[1]!] })).toMatch(/share a number from 0 to 1/)
  })

  test('the task lists each file\'s units, and alone it opens and closes itself', () => {
    const t = topicPrompt({ outlines: [outlined()], limit: LIMIT, mapFile: 'AGENTS.md', alone: true })
    expect(t).toMatch(/^Plan a split of this project's topic files over their 4 KB size limit/)
    expect(t).toMatch(/### `AI\/FRONTEND\.md` \([\d.]+ KB; read by 40% of the recorded sessions\)/)
    expect(t).toMatch(/\[1\] L1-4 [\d.]+ KB \(the opening, stays\)/)
    expect(t).toMatch(/\[3\] L\d+-\d+ [\d.]+ KB ## 2\. Dialogs \(its opening part; its subsections follow\) \| Every dialog follows these\./)
    expect(t).toMatch(/"keep": "an archive of finished plans/)
    const part = topicPrompt({ outlines: [outlined()], limit: LIMIT, mapFile: 'AGENTS.md', alone: false })
    expect(part).toMatch(/Add to the same JSON object the key `topics`/)
  })
})

describe('the map\'s row of a file split (plan 36 §3.3)', () => {
  test('a list item\'s last line, or a table row\'s last cell, gains the sentence', () => {
    const texts = new Map([['AGENTS.md', CORE]])
    expect(mapLine(texts, ['AGENTS.md'], 'AI/FRONTEND.md')).toEqual({ file: 'AGENTS.md', line: 6, kind: 'list' })
    expect(withSentence('  It is long.', 'list', 'Before X read `AI/X.md` as well.')).toBe('  It is long. Before X read `AI/X.md` as well.')
    const table = new Map([['AGENTS.md', '| File | Read it before |\n|---|---|\n| `AI/FRONTEND.md` | any UI work |\n']])
    expect(mapLine(table, ['AGENTS.md'], 'AI/FRONTEND.md')).toEqual({ file: 'AGENTS.md', line: 3, kind: 'table' })
    // a cell or an item that does not end a sentence gets a full stop first; one that does is left as it is
    expect(withSentence('| `AI/FRONTEND.md` | any UI work |', 'table', 'Before X read `AI/X.md` as well.')).toBe('| `AI/FRONTEND.md` | any UI work. Before X read `AI/X.md` as well. |')
    expect(withSentence('| `AI/FRONTEND.md` | any UI work. |', 'table', 'Before X read `AI/X.md` as well.')).toBe('| `AI/FRONTEND.md` | any UI work. Before X read `AI/X.md` as well. |')
    expect(withSentence('- `AI/FRONTEND.md` - the UI', 'list', 'Before X read `AI/X.md` as well.')).toBe('- `AI/FRONTEND.md` - the UI. Before X read `AI/X.md` as well.')
    // named only in prose: no row
    expect(mapLine(new Map([['AGENTS.md', 'See `AI/FRONTEND.md` first.\n']]), ['AGENTS.md'], 'AI/FRONTEND.md')).toBe(null)
  })
})

function planned(limit = LIMIT) {
  const texts = new Map([['AGENTS.md', CORE], ['AI/FRONTEND.md', FRONT]])
  return topicPlan({ outline: outlined(), answer: good, texts, loaded: ['AGENTS.md'], mapFile: 'AGENTS.md', limit, work: DEFAULT_WORK, date: DATE })
}

function splitOut() {
  return splitTopic({ text: FRONT, file: 'AI/FRONTEND.md', units: units(), plan: planned(), core: CORE, mapFile: 'AGENTS.md', date: DATE })
}

describe('the split of a topic file (plan 36 §3.3)', () => {
  test('a moved section\'s heading stays with a pointer; its new file says where it came from; the map\'s row gains the sentence; no line lost', () => {
    expect(splits(planned())).toBe(true)
    const out = splitOut()
    const front = out.get('AI/FRONTEND.md')!
    expect(front).toContain('## 2. Dialogs\n\nMoved word for word to `FRONTEND_DIALOGS.md` on 2026-12-01, under the same number.\n\n### 2.1 Buttons\n\nMoved word for word to `FRONTEND_DIALOGS.md` on 2026-12-01, under the same number.')
    expect(front).toContain('### 2.2 Titles\n\n- Title rule 1')
    expect(front).not.toContain('Button rule 1')
    const dialogs = out.get('AI/FRONTEND_DIALOGS.md')!
    expect(dialogs).toMatch(/^# Dialogs\n\n> Part of the project's knowledge base \(the map is in `AGENTS\.md`\)\. Sections 2 and 2\.1 of `FRONTEND\.md`, moved here word for word on 2026-12-01 under their headings; a section named below without a file is `FRONTEND\.md`'s\. Read this file before changing a dialog\.\n\n## 2\. Dialogs\n\nEvery dialog follows these\.\n\n### 2\.1 Buttons/)
    expect(out.get('AI/FRONTEND_STYLING.md')).toMatch(/Section 3 of `FRONTEND\.md`, moved here word for word on 2026-12-01 under its heading;/)
    expect(out.get('AGENTS.md')).toContain('  It is long. Before a dialog read `AI/FRONTEND_DIALOGS.md` as well, and before styling `AI/FRONTEND_STYLING.md`.\n- `AI/BACKEND.md`')
    expect(lineCheck([FRONT], [...out.values()]).missing).toEqual([])
  })

  test('a subsection moved alone keeps the heading above it in its new file; line ends and a byte order mark follow the file', () => {
    const p = { ...planned(), files: [{ path: 'AI/FRONTEND_SIZES.md', title: 'Sizes', trigger: 'sizing a dialog', share: 0.1, bytes: 0, units: [6] }], target: [[6, 'AI/FRONTEND_SIZES.md']] as Array<[number, string]>, map: 'Before sizing a dialog read `AI/FRONTEND_SIZES.md` as well.' }
    const crlf = '﻿' + FRONT.split('\n').join('\r\n')
    const out = splitTopic({ text: crlf, file: 'AI/FRONTEND.md', units: outline(crlf, LIMIT), plan: p, core: CORE, mapFile: 'AGENTS.md', date: DATE })
    const sizes = out.get('AI/FRONTEND_SIZES.md')!
    expect(sizes.startsWith('﻿# Sizes\r\n')).toBe(true)
    expect(sizes).toContain('\r\n## 2. Dialogs\r\n\r\n### 2.3 Sizes\r\n')
    expect(sizes).not.toMatch(/[^\r]\n/)
    expect(out.get('AI/FRONTEND.md')!.startsWith('﻿# Frontend\r\n')).toBe(true)
  })

  test('the plan: the sizes, the map\'s bytes, the estimate from the measured reads; a file no map row names is left as it is', () => {
    const p = planned()
    expect(p.after).toBeLessThan(p.bytes)
    expect(p.files.map(f => f.units)).toEqual([[3, 4], [7]])
    expect(p.mapBytes).toBe(new TextEncoder().encode(' ' + good.map).length)
    expect(p.estimate!.gain).toBeGreaterThan(0)
    // the file itself still over the fixture's 4 KB: said, as a new file over it is
    expect(p.problems).toEqual([expect.stringMatching(/^`AI\/FRONTEND\.md` would be [\d.]+ KB, still over the 4 KB size limit$/)])
    expect(planned(16 * 1024).problems).toEqual([])
    const lone = topicPlan({ outline: outlined(), answer: good, texts: new Map([['AGENTS.md', '# Rules\n'], ['AI/FRONTEND.md', FRONT]]), loaded: ['AGENTS.md'], mapFile: 'AGENTS.md', limit: LIMIT, work: DEFAULT_WORK, date: DATE })
    expect(splits(lone)).toBe(false)
    expect(lone.blocked).toMatch(/no row of the core's map names `AI\/FRONTEND\.md`/)
    expect(planned(2048).problems.join('\n')).toMatch(/AI\/FRONTEND_DIALOGS\.md` would be [\d.]+ KB, still over the 2 KB size limit/)
  })

  test('the report: the items numbered after the core, the kept whole and the left as they are; the plan\'s summary without a core part', () => {
    const p = planned()
    const whole = { ...planned(), file: 'AI/ARCHIVE.md', keep: 'an archive no task reads', files: [] }
    const blocked = { ...planned(), file: 'AI/LOOSE.md', blocked: 'no row of the core\'s map names `AI/LOOSE.md`' }
    const t = topicLines([p, whole, blocked], { first: 2, limit: LIMIT })
    expect(t.items[0]).toMatch(/^2\. `AI\/FRONTEND\.md` [\d.]+ KB → [\d.]+ KB, 2 new file\(s\); estimated [+−]\d+k tokens a session/)
    expect(t.items[1]).toBe(`3. \`AI/ARCHIVE.md\` ${(whole.bytes / 1024).toFixed(1)} KB: kept whole, an archive no task reads.`)
    expect(t.items[2]).toMatch(/^4\. `AI\/LOOSE\.md` [\d.]+ KB: left as it is, no row of the core's map/)
    expect(t.md.join('\n')).toMatch(/### 2\. `AI\/FRONTEND\.md`[\s\S]*The core's map\*\* \(`AGENTS\.md`:6\) gains: "Before a dialog/)
    const one = topicLines([p, whole], { first: 1, limit: LIMIT })
    const r = planReport({ title: 'p', at: new Date(2026, 11, 1, 12, 0, 0), work: DEFAULT_WORK, source: 'model', limits: DEFAULT_LIMITS, coreBytes: 10000, topics: { ...one, split: 1, whole: 1, files: 2, mapBytes: p.mapBytes } })
    expect(r.md).toMatch(/\*\*▲ SPLIT IT:\*\* 1 topic file\(s\) over their size limit\./)
    expect(r.md).toMatch(/`write`, and the numbers to keep \(none: all\)[\s\S]*a file kept whole is recorded/)
    expect(r.md).toMatch(/## What it does\n\n1\. `AI\/FRONTEND\.md`/)
    expect(r.md).not.toMatch(/## The core/)
    expect(r.summary).toMatchObject({ step: 'plan', verdict: 'split', coreBefore: 10000, coreAfter: 10000 + p.mapBytes, files: 2, topics: 1 })
  })
})

describe('what is kept whole, and the stubs (plan 36 §3.5, §12/12)', () => {
  test('a file kept whole is no candidate until it grows by more than a tenth', () => {
    const kept: Kept[] = [{ kind: 'whole', a: { file: 'AI/A.md', quote: '' }, bytes: 100000, why: 'an archive', at: '2026-12-01T09:00:00.000Z' }]
    expect(keptWhole(kept, 'AI/A.md', 110000)).toBeDefined()
    expect(keptWhole(kept, 'AI/A.md', 110001)).toBeUndefined()
    expect(candidates([{ path: 'AI/A.md', bytes: 105000 }, { path: 'AI/B.md', bytes: 30000 }, { path: 'AI/C.md', bytes: 90000 }], kept).map(f => f.path)).toEqual(['AI/C.md', 'AI/B.md'])
  })

  test('a stub is a heading with a pointer under it; a reference to its number through the file it left, or in that file, reaches it there', () => {
    const front = splitOut().get('AI/FRONTEND.md')! + '\nSee §2.1 for the buttons.\n'
    const stubs = stubsOf('AI/FRONTEND.md', front)
    expect(stubs.map(s => [s.number, s.home])).toEqual([['2', 'AI/FRONTEND_DIALOGS.md'], ['2.1', 'AI/FRONTEND_DIALOGS.md'], ['3', 'AI/FRONTEND_STYLING.md']])
    const texts = new Map([
      ['AI/FRONTEND.md', front],
      ['AI/BACKEND.md', '- Errors as in `AI/FRONTEND.md` §2.1, and the styles (FRONTEND.md section 3).\n- `FRONTEND.md` §2.2 stayed.\n'],
    ])
    const refs = movedRefs(texts, stubs)
    expect(refs.map(r => `${r.file}:${r.line} ${r.ref} -> ${r.home}`)).toEqual([
      `AI/FRONTEND.md:${front.split('\n').length - 1} FRONTEND.md §2.1 -> AI/FRONTEND_DIALOGS.md`,
      'AI/BACKEND.md:1 FRONTEND.md §2.1 -> AI/FRONTEND_DIALOGS.md',
      'AI/BACKEND.md:1 FRONTEND.md §3 -> AI/FRONTEND_STYLING.md',
    ])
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

describe('the guard and the check after a topic file\'s split', () => {
  test('the map\'s row gains a sentence: kept whole, no error; a row reworded is still one', async () => {
    const out = splitOut()
    const before = { 'AGENTS.md': CORE, 'AI/FRONTEND.md': FRONT, 'AI/BACKEND.md': '# Backend\n' }
    const after = { ...before, ...Object.fromEntries(out) }
    const g = await guarded(before, after, 'split')
    expect(g.errors).toBe(0)
    expect(g.extended).toBe(1)
    expect(g.moved).toBeGreaterThan(30)
    const reworded = { ...after, 'AGENTS.md': out.get('AGENTS.md')!.replace('  It is long. Before', '  It was long. Before') }
    expect((await guarded(before, reworded, 'split')).findings.some(f => f.kind === 'removed' && f.error)).toBe(true)
  })

  test('the check: a file kept whole apart, the references through a moved section\'s old place for the tidy, no new repeat', async () => {
    const out = splitOut()
    const files = { ...Object.fromEntries(out), 'AI/BACKEND.md': '# Backend\n\n- Errors as in `AI/FRONTEND.md` §2.1.\n' + 'x'.repeat(30 * 1024) + '\n' }
    const m = machine(await gather(host(files)))
    expect(m.verbatim).toEqual([])
    const c = check(m, { topics: [], labels: [{ from: 1, to: m.blocks.length, topic: 'core' }], repeats: [], stale: [], contradictions: [] } as Answer)
    const kept: Kept[] = [{ kind: 'whole', a: { file: 'AI/BACKEND.md', quote: '' }, bytes: 31000, why: 'one topic that does not divide', at: '2026-12-01T09:00:00.000Z' }]
    const r = report(m, c, { title: 'p', at: new Date(2026, 11, 1, 12, 0, 0), mode: 'quick', kept })
    expect(r.md).toMatch(/\| Topic files over their 25 KB size limit \| none; kept whole: AI\/BACKEND\.md 30\.\d KB \(one topic that does not divide\); to plan one again, run the forge-kb-optimize skill with `plan <its path>` \|/)
    expect(r.summary.oversized).toBe(0)
    expect(r.md).toContain('## References through a moved section\'s old place')
    expect(r.md).toContain('- AI/BACKEND.md:3 FRONTEND.md §2.1, now in `AI/FRONTEND_DIALOGS.md`')
    expect(r.findings.moved!.map(x => x.ref)).toEqual(['FRONTEND.md §2.1'])
    expect(r.summary.verdict).toBe('leave')
    const over = report(m, c, { title: 'p', at: new Date(2026, 11, 1, 12, 0, 0), mode: 'quick' })
    expect(over.md).toMatch(/Next: [^\n]*; then the 1 topic file\(s\) over their size limit: run the forge-kb-optimize skill to split them\./)
  })
})

describe('after the paid validation on the second project (plan 36 §15)', () => {
  test('the numbers approved: lists, spaces and ranges; anything else is named, and nothing is written', () => {
    expect(numbersOf('1,2,5')).toEqual({ numbers: [1, 2, 5], bad: [] })
    expect(numbersOf('1-3, 7 9–10')).toEqual({ numbers: [1, 2, 3, 7, 9, 10], bad: [] })
    expect(numbersOf('2,2,1-2').numbers).toEqual([2, 1])
    expect(numbersOf('1-53,a,3-1,0').bad).toEqual(['a', '3-1', '0'])
  })

  test('the plan says the core with every item, with ▲ over its limit; an estimate in dollars, at most for a file the Read tool never takes whole', () => {
    const p = planned()
    const big = { ...p, bytes: 70 * 1024, estimate: { gain: 500000, cost: 100000, map: 1000, net: 399000, usd: 0.2 } }
    const t = topicLines([big], { first: 1, limit: LIMIT })
    expect(t.items[0]).toMatch(/; estimated at most \+399k tokens a session \(\+\$0\.20\)\.$/)
    expect(t.md.join('\n')).toMatch(/\+399k net, \+\$0\.20\. The file is more than the Read tool returns at once \(about 25k tokens\), so no session held it whole: what is kept out is an upper bound\./)
    expect(topicLines([p], { first: 1, limit: LIMIT }).items[0]).not.toMatch(/at most/)
    const part = (bytes: number) => planReport({ title: 'p', at: new Date(2026, 11, 1, 12, 0, 0), work: DEFAULT_WORK, source: 'model', limits: DEFAULT_LIMITS, coreBytes: bytes, topics: { ...t, split: 1, whole: 0, files: 2, mapBytes: 400 } })
    expect(part(15200).md).toContain(`▲ **The core with every item:** 14.8 KB → 15.2 KB, its size limit 15 KB: over it. Approve fewer items`)
    expect(part(15200).summary).toMatchObject({ coreBefore: 15200, coreAfter: 15600 })
    expect(part(10000).md).toContain(`**The core with every item:** 9.8 KB → 10.2 KB, its size limit 15 KB.`)
    expect(part(10000).md).not.toContain('▲ **The core')
  })

  test('the topic task tells the model how much room the core has', () => {
    const task = topicPrompt({ outlines: [outlined()], limit: LIMIT, mapFile: 'AGENTS.md', alone: true, core: { bytes: 17000, limit: 20480 } })
    expect(task).toContain('The core is 16.6 KB of its 20 KB size limit, and every new file its map names adds to it on every request: prefer few, broad files to many narrow ones.')
    expect(topicPrompt({ outlines: [outlined()], limit: LIMIT, mapFile: 'AGENTS.md', alone: true })).not.toContain('The core is')
  })

  test('a tidy that points a decision\'s reference at a split\'s file keeps the decision; changing its words is still an error', async () => {
    const decided = '- Decided by the user on 2026-09-28: the gate stays (`AI/FRONTEND.md` §2, §3 and §4).'
    const before = { 'AGENTS.md': CORE, 'AI/FRONTEND.md': FRONT + decided + '\n', 'AI/BACKEND.md': '# Backend\n' }
    const repointed = { ...before, 'AI/FRONTEND.md': FRONT + '- Decided by the user on 2026-09-28: the gate stays (`AI/BACKEND.md` §2, `AI/BACKEND.md` §3, section 4).\n' }
    const g = await guarded(before, repointed, 'tidy')
    expect(g.errors).toBe(0)
    expect(g.findings.map(f => f.text).join('\n')).toMatch(/a decision's references re-pointed, its words kept/)
    const reworded = { ...before, 'AI/FRONTEND.md': FRONT + '- Decided by the user on 2026-09-28: the gate goes (`AI/BACKEND.md` §2, §3 and §4).\n' }
    expect((await guarded(before, reworded, 'tidy')).findings.some(f => f.kind === 'person' && f.error)).toBe(true)
  })

  test('a list of section numbers after a moved file\'s name reaches each moved section; a year after it is no section', () => {
    const front = splitOut().get('AI/FRONTEND.md')!
    const stubs = stubsOf('AI/FRONTEND.md', front)
    const texts = new Map([['AI/BACKEND.md', [
      '- As in `AI/FRONTEND.md` §2.1 and §3.',
      '- See FRONTEND.md sections 2, 2.1 or 3.',
      '- `FRONTEND.md` §2.2, 2026-12-01 3.',
    ].join('\n') + '\n']])
    expect(movedRefs(texts, stubs).map(r => `${r.line} ${r.ref}`)).toEqual(['1 FRONTEND.md §2.1', '1 FRONTEND.md §3', '2 FRONTEND.md §2', '2 FRONTEND.md §2.1', '2 FRONTEND.md §3'])
  })
})

describe('the references the second project\'s tidy had already re-pointed (plan 36 §15)', () => {
  test('in the file itself another file\'s "§2.1" is not its own; a longer name ending in the file\'s name is another file', () => {
    const front = splitOut().get('AI/FRONTEND.md')! + '\n- See `FRONTEND_DIALOGS.md` §2.1, and (§3) here.\n- `SUB_FRONTEND.md` §2 is elsewhere.\n'
    const stubs = stubsOf('AI/FRONTEND.md', front)
    const last = front.split('\n').length - 1
    expect(movedRefs(new Map([['AI/FRONTEND.md', front]]), stubs).map(r => `${r.line} ${r.ref}`)).toEqual([`${last - 1} FRONTEND.md §3`])
  })
})

describe('what the page reads after plan 36 (step d)', () => {
  const big = '# Backend\n\n' + Array.from({ length: 400 }, (_, i) => `- backend line ${i}: ${'y'.repeat(70)}`).join('\n') + '\n'
  const latest = (o: Record<string, unknown>) => JSON.stringify({ kind: 'forge-kb-optimize', version: 1, at: '2026-12-01T10:00:00.000Z', report: 'AI/.kb/x.md', ...o })
  const checked = JSON.stringify({ kind: 'forge-kb-check', version: 1, at: '2026-12-01T09:00:00.000Z', verdict: 'tidy', byHand: true, further: false, mode: 'quick', verbatim: 0, repeats: 0, stale: 0, dead: 0, drift: 0, contradictions: 1, learning: true, report: 'AI/.kb/y.md' })
  const project = (extra: Record<string, string>) => ({ 'AGENTS.md': CORE, 'AI/FRONTEND.md': FRONT, 'AI/BACKEND.md': big, 'AI/.kb/check-latest.json': checked, ...extra })

  test('a topic file a plan kept whole is not over its limit on the page until it grows by a tenth; the optimizer\'s and the check\'s new fields', async () => {
    expect(new TextEncoder().encode(big).length).toBeGreaterThan(25 * 1024)
    const whole = keptJson([{ kind: 'whole', a: { file: 'AI/BACKEND.md', quote: '' }, bytes: new TextEncoder().encode(big).length, why: 'one topic', at: '2026-12-01T09:00:00.000Z' }])
    expect((await kbPage(host(project({})))).topics.over).toBe(1)
    const f = await kbPage(host(project({ 'AI/.kb/kept.json': whole, 'AI/.kb/optimize-latest.json': latest({ step: 'tidy', edits: 0, applied: 0, kept: 31, contradictions: 1, learning: true }) })))
    expect(f.topics.over).toBe(0)
    expect(f.optimize).toMatchObject({ step: 'tidy', applied: 0, kept: 31, contradictions: 1, learning: true })
    expect(f.check).toMatchObject({ verdict: 'tidy', contradictions: 1, others: 0, learning: true })
    const plan = await kbPage(host(project({ 'AI/.kb/optimize-latest.json': latest({ step: 'plan', verdict: 'split', coreBefore: 100, coreAfter: 200, topics: 10, files: 62 }) })))
    expect(plan.optimize).toMatchObject({ topics: 10, files: 62 })
  })

  test('a contradiction with the policy\'s learning line: the check and the tidy name the Learning row', () => {
    const policy = '# Policy\n\nThe learning: this project\'s setting is **writes on its own**.\n'
    const pair = { a: { file: 'AGENTS.md', quote: 'propose it before writing anything' }, b: { file: 'AI/README.md', quote: "this project's setting is writes on its own" }, note: 'one says propose, the other write' }
    expect(learningSide([pair.a, pair.b], policy)).toBe(true)
    expect(learningSide([{ file: 'AI/README.md', quote: 'it writes on its own' }])).toBe(true)
    expect(learningSide([{ file: 'AGENTS.md', quote: 'it writes on its own' }], policy)).toBe(false)
    const r = tidyReport({ title: 'p', at: new Date(2026, 11, 1, 12, 0, 0), full: false, edits: [], dry: { texts: new Map(), applied: [], failed: [] }, contradictions: [pair], unaccounted: new Map(), bytes: { before: 1, after: 1 }, policy })
    expect(r.md).toContain("One side is the policy's learning line: the knowledge base page's Learning row settles it in one press")
    expect(r.summary).toMatchObject({ step: 'tidy', applied: 0, contradictions: 1, learning: true })
    const other = tidyReport({ title: 'p', at: new Date(2026, 11, 1, 12, 0, 0), full: false, edits: [], dry: { texts: new Map(), applied: [], failed: [] }, contradictions: [{ ...pair, b: { file: 'AI/TODO.md', quote: 'write it at once' } }], unaccounted: new Map(), bytes: { before: 1, after: 1 }, policy })
    expect(other.summary.learning).toBeUndefined()
    expect(other.md).not.toContain('Learning row')
  })
})

describe('what a split leaves over the limit (plan 36 §18.3, the live check of 2026-12-01)', () => {
  const at2k = (answer: TopicAnswer) =>
    topicPlan({ outline: outlined(), answer, texts: new Map([['AGENTS.md', CORE], ['AI/FRONTEND.md', FRONT]]), loaded: ['AGENTS.md'], mapFile: 'AGENTS.md', limit: 2048, work: DEFAULT_WORK, date: DATE })

  test('the task asks for a reason; a split that leaves a file over the limit without one is refused, once, by its file', () => {
    expect(topicPrompt({ outlines: [outlined()], limit: LIMIT, mapFile: 'AGENTS.md', alone: true })).toMatch(/5\. \*\*What a split leaves over the limit\*\* \(`wholeAfter`, a reason\)[^\n]*without the reason the script refuses the answer\./)
    const bare = at2k(good)
    expect(bare.overAfter.map(x => x.path)).toContain('AI/FRONTEND_DIALOGS.md')
    expect(bare.wholeAfter).toBeUndefined()
    expect(afterErrors([bare], 2048)).toEqual([expect.stringMatching(/^topics \(AI\/FRONTEND\.md\)\.wholeAfter: `AI\/FRONTEND\.md` would be [\d.]+ KB, `AI\/FRONTEND_DIALOGS\.md` would be [\d.]+ KB[^\n]* after this split, over the 2 KB size limit: move more of its units into new files, or say in "wholeAfter" why it is kept whole$/)])
    // under the limit nothing is asked; a file kept whole, or one left as it is, is no split
    expect(afterErrors([planned(16 * 1024)], 16 * 1024)).toEqual([])
    expect(afterErrors([{ ...bare, keep: 'one topic' }, { ...bare, blocked: 'no row' }], 2048)).toEqual([])
    expect(parseTopics({ topics: [{ ...good, wholeAfter: 3 }] }, [outlined()], ['AI/FRONTEND.md']).errors.join('\n')).toMatch(/wholeAfter: a reason is expected, as a string/)
  })

  test('with its reason: kept whole after the split, said in the item and the file\'s part; no ▲ for it', () => {
    const p = at2k({ ...good, wholeAfter: 'each is one section of rules read whole.' })
    expect(p.wholeAfter).toBe('each is one section of rules read whole.')
    expect(afterErrors([p], 2048)).toEqual([])
    expect(p.problems.join('\n')).not.toMatch(/still over/)
    const t = topicLines([p], { first: 1, limit: 2048 })
    expect(t.items[0]).toMatch(/; then kept whole: `AI\/FRONTEND\.md` [\d.]+ KB, `AI\/FRONTEND_DIALOGS\.md` [\d.]+ KB[^\n]*, each is one section of rules read whole\.$/)
    expect(t.md.join('\n')).toMatch(/- \*\*Kept whole after it:\*\* `AI\/FRONTEND\.md` [\d.]+ KB, [^\n]*over the size limit: each is one section of rules read whole\. The write records them, so no plan proposes them again until they grow by a tenth\./)
    // a reason given where nothing stays over the limit is not used
    const under = topicPlan({ outline: outlined(), answer: { ...good, wholeAfter: 'x' }, texts: new Map([['AGENTS.md', CORE], ['AI/FRONTEND.md', FRONT]]), loaded: ['AGENTS.md'], mapFile: 'AGENTS.md', limit: 16 * 1024, work: DEFAULT_WORK, date: DATE })
    expect(under.overAfter).toEqual([])
    expect(under.wholeAfter).toBeUndefined()
  })
})
