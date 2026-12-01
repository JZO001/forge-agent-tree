import { describe, expect, test } from 'claude-code/testing'

import {
  BY_HAND,
  FEW,
  MAX_DRIFT,
  check,
  labelWarnings,
  machine,
  parseAnswer,
  prompt,
  report,
  reportPaths,
  verbatim,
  verdict,
  verdictKey,
  verdictText,
} from '../hooks/kb/check'
import type { Answer, VerdictInput } from '../hooks/kb/check'
import { STATE, blocks, gather, imports } from '../hooks/kb/files'
import type { Host } from '../hooks/kb/files'
import { BUDGET, TOPIC_BUDGET, change, oversized, size, stateOf } from '../hooks/kb/measure'
import { deadRefs, ignorer, looksLikePath, sectionRefs } from '../hooks/kb/refs'
import { carrier, cases, estimate, estimateRow, iterCost, price, projectFolder, saving, transcriptFiles, transcriptReader, workload } from '../hooks/kb/savings'
import type { Agent, Usage } from '../hooks/kb/savings'
import { bytesOf, framing, locateAll, norm, sha256 } from '../hooks/kb/text'
import { keptJson, keptKey, keptOf, mergeKept } from '../hooks/kb/kept'
import type { Kept } from '../hooks/kb/kept'

/** A project in memory: its files by path, listed folder by folder as a file system lists them. */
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

const AT = new Date(2026, 10, 24, 13, 5, 12)

function answer(fields: Partial<Answer>): Answer {
  return { topics: [], labels: [], repeats: [], stale: [], contradictions: [], ...fields }
}

describe('which files are the knowledge base', () => {
  test('CLAUDE.md and what it imports, level by level; not from code, backticks, a home path or a handle', async () => {
    const s = await gather(host({
      'CLAUDE.md': 'See @AGENTS.md.\n`@nope.md` and @someone\n```\n@AI/fenced.md\n```\n@~/.claude/mine.md\n',
      'AGENTS.md': '# Core\n@docs/more.md\n',
      'docs/more.md': 'More, and back to @../CLAUDE.md\n',
      'nope.md': '', 'AI/fenced.md': '',
    }))
    expect(s.loaded).toEqual(['CLAUDE.md', 'AGENTS.md', 'docs/more.md'])
    // a trailing mark is not part of the path; an @ needs a space or the line's start before it
    expect(imports('a @x.md, b @y/z.md); (@q.md) @plain')).toEqual(['x.md', 'y/z.md'])
  })

  test('AGENTS.md alone when there is no CLAUDE.md; nothing when there is neither', async () => {
    expect((await gather(host({ 'AGENTS.md': '# Rules\n' }))).loaded).toEqual(['AGENTS.md'])
    expect((await gather(host({ 'README.md': '# Hi\n' }))).loaded).toEqual([])
  })

  test('topic files: Markdown files the core names, in a folder it names at least three from', async () => {
    const s = await gather(host({
      'CLAUDE.md': '@AGENTS.md\n',
      'AGENTS.md': '| `AI/a.md` | `AI/b.md` | `AI/c.md` | `AI/gone.md` |\nAlso `docs/x.md` and `docs/y.md`.\n',
      'AI/a.md': 'a', 'AI/b.md': 'b', 'AI/c.md': 'c', 'docs/x.md': 'x', 'docs/y.md': 'y',
    }))
    expect(s.topics).toEqual(['AI/a.md', 'AI/b.md', 'AI/c.md'])
  })

  test('the walk leaves out the skipped folders, and reads the .gitignore files, the state and what it names', async () => {
    const s = await gather(host({
      'AGENTS.md': 'x', 'node_modules/p/CLAUDE.md': 'no', '.git/HEAD': 'ref', 'src/.gitignore': '*.tmp\n', 'src/a.ts': '',
      [STATE]: JSON.stringify({ stamp: 's', files: { 'AI/old.md': { bytes: 3, sha256: '' } } }), 'AI/old.md': 'abc',
    }))
    expect(s.files).toEqual(['AGENTS.md', 'AI/.kb/state.json', 'AI/old.md', 'src/.gitignore', 'src/a.ts'])
    expect([...s.texts.keys()].sort()).toEqual(['AGENTS.md', 'AI/.kb/state.json', 'AI/old.md', 'src/.gitignore'])
    expect(s.hashes.get('AI/old.md')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  })
})

describe('blocks', () => {
  test('a heading, a paragraph, a list item with its continuation, a table with its frame, a fence; CRLF too', () => {
    const text = ['# Title', '', 'One line', 'and its second.', '', '- item', '', '  still the item', '- next', '', '| A | B |', '|---|---|', '| 1 | 2 |', '', '```', 'code', '```'].join('\r\n')
    const bs = blocks('AGENTS.md', text, 1)
    expect(bs.map(b => [b.id, b.kind, b.from, b.to])).toEqual([
      [1, 'heading', 1, 1], [2, 'para', 3, 4], [3, 'list', 6, 8], [4, 'list', 9, 9], [5, 'table', 11, 12], [6, 'table', 13, 13], [7, 'code', 15, 17],
    ])
    expect(bs[1]?.text).toBe('One line\nand its second.')
    expect(bs[1]?.bytes).toBe(bytesOf('One line\nand its second.'))
  })
})

describe('size and changes (M1, M2)', () => {
  test('bytes are UTF-8 bytes; the budget is 15 KB, a topic file\'s 25 KB, the larger first', async () => {
    expect(bytesOf('é')).toBe(2)
    expect(BUDGET).toBe(15 * 1024)
    const s = await gather(host({
      'AGENTS.md': '`AI/a.md` `AI/b.md` `AI/c.md`', 'AI/a.md': 'x'.repeat(TOPIC_BUDGET + 1), 'AI/b.md': 'x'.repeat(TOPIC_BUDGET), 'AI/c.md': 'x'.repeat(TOPIC_BUDGET + 9),
    }))
    expect(size(s).bytes).toBe(bytesOf('`AI/a.md` `AI/b.md` `AI/c.md`'))
    expect(oversized(s).map(f => f.path)).toEqual(['AI/c.md', 'AI/a.md'])
  })

  test('a recorded state: unchanged, edited, gone; none when it is missing or not JSON', async () => {
    const core = '`AI/a.md` `AI/b.md` `AI/c.md`'
    const before = await gather(host({ 'AGENTS.md': core, 'AI/a.md': 'topic', 'AI/b.md': 'gone soon', 'AI/c.md': 'c' }))
    // a file the snapshot did not read has no state to record
    const state = stateOf(before, ['AGENTS.md', 'AI/a.md', 'AI/b.md', 'src/x.ts'], '20261124-1300')
    expect(Object.keys(state.files)).toEqual(['AGENTS.md', 'AI/a.md', 'AI/b.md'])
    expect(state.files['AI/a.md']).toEqual({ bytes: 5, sha256: await sha256('topic') })
    const after = await gather(host({ 'AGENTS.md': core, 'AI/a.md': 'topic, edited', 'AI/c.md': 'c', [STATE]: JSON.stringify(state) }))
    expect(change(after)).toEqual({
      since: '20261124-1300',
      files: [
        { path: 'AGENTS.md', then: bytesOf(core), now: bytesOf(core), edited: false },
        { path: 'AI/a.md', then: 5, now: 13, edited: true },
        { path: 'AI/b.md', then: 9, now: null, edited: true },
      ],
      added: ['AI/c.md'],
      appended: [],
    })
    expect(change(await gather(host({ 'AGENTS.md': 'core' })))).toBe(null)
    expect(change(await gather(host({ 'AGENTS.md': 'core', [STATE]: '{ not json' })))).toBe(null)
  })
})

describe('word for word (M3)', () => {
  test('near-identical paragraphs, identical lines; not a table\'s header row, nor a short line', () => {
    const para = 'Every new element of the interface needs tests that check each width and each language of the pane'
    const texts = new Map([
      ['AGENTS.md', `${para}.\n\n| Width | Rows |\n|---|---|\n\nShort line here.\nThe pane asks for fifty-six columns by default.\n`],
      ['AI/t.md', `${para}, always.\n\n| Width | Rows |\n|---|---|\n\nShort line here.\nThe pane asks for fifty-six columns by default.\n`],
    ])
    const all = [...blocks('AGENTS.md', texts.get('AGENTS.md')!, 1), ...blocks('AI/t.md', texts.get('AI/t.md')!, 100)]
    const rs = verbatim(texts, all)
    expect(rs).toHaveLength(2)
    expect(rs[0]).toMatchObject({ a: { file: 'AGENTS.md', line: 1 }, b: { file: 'AI/t.md', line: 1 } })
    expect(rs[0]!.similarity).toBeGreaterThanOrEqual(0.8)
    expect(rs[1]).toMatchObject({ a: { file: 'AGENTS.md', line: 7 }, b: { file: 'AI/t.md', line: 7 }, similarity: 1 })
  })

  test('what a file\'s frame repeats by design is no finding: headings, a topic file\'s header note, a moved section\'s pointer (plan 36 §4.1)', () => {
    const note = '> Part of the project\'s knowledge base (the map is in `AGENTS.md`). Sections 13 and 14 of `FRONTEND.md`, moved here'
    const rule = '- Every dialog closes on Escape and gives the focus back to its opener.'
    const texts = new Map([
      ['AI/FRONTEND.md', `# Frontend\n\n## 13. Dialogs and their buttons\n\nMoved word for word to \`FRONTEND_DIALOGS.md\` on 2026-12-01, under the same number.\n\n## 14. Grids and their columns\n\nMoved word for word to \`FRONTEND_DIALOGS.md\` on 2026-12-01, under the same number.\n\n${rule}\n`],
      ['AI/FRONTEND_DIALOGS.md', `# Dialogs\n\n${note}\n> word for word on 2026-12-01 under their numbers.\n\n## 13. Dialogs and their buttons\n\n${rule}\n`],
      ['AI/FRONTEND_GRIDS.md', `# Grids\n\n${note}\n> word for word on 2026-12-01 under their numbers.\n\n## 14. Grids and their columns\n`],
    ])
    const all = [...texts].flatMap(([f, t], i) => blocks(f, t, 1 + i * 100))
    const rs = verbatim(texts, all)
    // the rule said twice is the one finding; the headings, the notes and the pointers are none
    expect(rs).toHaveLength(1)
    expect(rs[0]).toMatchObject({ a: { file: 'AI/FRONTEND.md', quote: rule }, b: { file: 'AI/FRONTEND_DIALOGS.md', quote: rule } })
    expect([...framing(texts.get('AI/FRONTEND_DIALOGS.md')!)].sort((a, b) => a - b)).toEqual([1, 3, 4, 6])
    // a quoted line further down is no header note
    expect([...framing('# T\n\nText.\n\n> A quote.\n')]).toEqual([1])
  })
})

describe('the findings a tidy kept (plan 36 §4.2)', () => {
  const a = { file: 'AI/TODO.md', quote: '- **When**: the user decides; independent of the rest.' }
  const b = { file: 'AI/TODO.md', quote: '- **When**:  the user decides;  independent of the rest.' }
  test('a repeat is one finding with its sides either way, spacing and marks aside, wherever a split moved it; a file kept whole is its path', () => {
    expect(keptKey({ kind: 'repeat', a, b })).toBe(keptKey({ kind: 'repeat', a: b, b: a }))
    expect(keptKey({ kind: 'repeat', a, b })).toBe(keptKey({ kind: 'repeat', a, b: { ...b, file: 'AI/TODO_DONE.md' } }))
    expect(keptKey({ kind: 'repeat', a, b })).not.toBe(keptKey({ kind: 'repeat', a, b: { ...b, quote: '- **When**: the user decides.' } }))
    expect(keptKey({ kind: 'stale', a })).not.toBe(keptKey({ kind: 'repeat', a, b }))
    expect(keptKey({ kind: 'stale', a })).not.toBe(keptKey({ kind: 'moved', a }))
    expect(keptKey({ kind: 'whole', a: { file: 'AI/X.md', quote: '' } })).not.toBe(keptKey({ kind: 'whole', a: { file: 'AI/Y.md', quote: '' } }))
  })

  test('kept.json read back; another form is none; a finding kept again takes its newer reason', () => {
    const one: Kept = { kind: 'repeat', a, b, why: 'two to-do entries', at: '2026-12-01T09:00:00.000Z' }
    expect(keptOf(keptJson([one]))).toEqual([one])
    expect(keptOf(undefined)).toEqual([])
    expect(keptOf('{ not json')).toEqual([])
    expect(keptOf(JSON.stringify({ kept: [{ kind: 'repeat', a, why: 'no b', at: 'x' }, { kind: 'stale', a, why: 'w', at: 'x' }] }))).toHaveLength(1)
    const again = mergeKept([one], [{ ...one, a: b, b: a, why: 'newer', at: '2026-12-02T09:00:00.000Z' }])
    expect(again).toHaveLength(1)
    expect(again[0]!.why).toBe('newer')
  })

  test('the check lists them apart and leaves them out of the verdict; a changed quote counts again; the tidy gets only what counts', async () => {
    const entries = ['- **When**: the user decides; independent of the rest of the list.', '- **Done when**: decided with the user, and planned under a ticket.']
    const todo = `# To do\n\n## 1. Videos\n\n${entries.join('\n')}\n\n## 2. Decks\n\n${entries.join('\n')}\n`
    const s = await gather(host({ 'AGENTS.md': '# Rules\n\nSee `AI/TODO.md`.\n', 'AI/TODO.md': todo }))
    const m = machine(s)
    expect(m.verbatim).toHaveLength(2)
    const c = check(m, answer({ labels: [{ from: 1, to: m.blocks.length, topic: 'core' }] }))
    const kept: Kept[] = m.verbatim.map(r => ({ kind: 'repeat', a: { file: r.a.file, quote: r.a.quote }, b: { file: r.b.file, quote: r.b.quote }, why: 'two entries of one form', at: '2026-12-01T09:00:00.000Z' }))
    const all = report(m, c, { title: 'demo', at: AT, mode: 'quick' })
    expect(all.summary.verbatim).toBe(2)
    const r = report(m, c, { title: 'demo', at: AT, mode: 'quick', kept })
    expect(r.summary).toMatchObject({ verdict: 'leave', verbatim: 0, kept: 2 })
    expect(r.md).toContain('| Repeats | 0 word for word (machine), 0 in other words (model); 2 more kept on purpose, not counted (below) |')
    expect(r.md).toContain('## Kept on purpose')
    expect(r.md).toContain(': two entries of one form (kept 2026-12-01)')
    expect(r.md).not.toContain('## Repeats')
    expect(r.verdict.why.join('; ')).toContain('0 repeat or stale finding(s) (5 or fewer is fine; 2 more kept on purpose, not counted)')
    expect(r.findings.repeats).toHaveLength(0)
    // one entry reworded: its repeat is a new finding, the other stays kept
    const m2 = machine(await gather(host({ 'AGENTS.md': '# Rules\n\nSee `AI/TODO.md`.\n', 'AI/TODO.md': todo.replace('ticket.\n\n## 2.', 'ticket of its own.\n\n## 2.') })))
    const r2 = report(m2, check(m2, answer({ labels: [{ from: 1, to: m2.blocks.length, topic: 'core' }] })), { title: 'demo', at: AT, mode: 'quick', kept })
    expect(r2.summary).toMatchObject({ verbatim: 0, kept: 1 })
  })
})

describe('dead references (M4)', () => {
  test('only a path whose folder is here and whose file is not counts; the rest is listed apart or left out', async () => {
    const kb = [
      '`src/app/main.ts` `src/app/old.ts` `src/app/gone/` `README.md` `setup.ps1` `origin/main` `HKCU\\Software\\Tool`',
      '`other-repo/src/x.ts` `src/app/Feature` `build/out.js` `src/app/x.local.ts` `app/main.ts` `https://x.y/z.md` `a b.md`',
    ].join('\n')
    const s = await gather(host({ 'AGENTS.md': kb, 'src/app/main.ts': '', 'README.md': '', '.gitignore': 'build/\n', 'src/.gitignore': '*.local.ts\n' }))
    const found = deadRefs(s, ['AGENTS.md']).map(d => `${d.kind} ${d.ref}`)
    expect(found).toEqual([
      'dead src/app/old.ts', // its folder is here, the file is not: moved or renamed
      'dead src/app/gone/', // a folder written with its closing slash
      'bare setup.ps1', // a file name with no folder: perhaps one each person keeps
      'outside origin/main', // a branch
      'outside HKCU\\Software\\Tool', // a registry key
      'outside other-repo/src/x.ts', // its folder is not here
      'outside src/app/Feature', // no extension: perhaps a namespace or a member
    ])
    // ignored by a .gitignore, at the root or in a folder; found by its tail (`app/main.ts`); a URL or spaces: not a path
    expect(looksLikePath('https://x.y/z.md')).toBe(false)
    expect(looksLikePath('a b.md')).toBe(false)
    expect(looksLikePath('hooks/kb/text.ts:12-20')).toBe(true)
  })

  test('a section named by its title alone that stands in another file is dead, with that file; in its own file, or with its file named, it is not (plan 32 §15)', async () => {
    const core = [
      '# P', '',
      '- The interface is English (see "Language").',
      '- Sounds play once (see "Sounds" in `AI/look.md`).',
      '- Keep it short (see "Keeping it").',
      '- See “The Forge HUD” for the look; see "Nowhere" too.', '',
      '## Keeping it', '',
      '```', 'see "Language"', '```', '',
    ].join('\n')
    const look = '# Look\n\n## Language\n\n- 24 languages.\n\n## Sounds\n\n## The `Forge` HUD\n\n- Neon (see "Language").\n'
    const s = await gather(host({ 'AGENTS.md': core + '\n| `AI/look.md` | the look |\n', 'AI/look.md': look }))
    const found = sectionRefs(s, ['AGENTS.md', 'AI/look.md']).map(d => `${d.file}:${d.line} ${d.ref} → ${d.home}`)
    expect(found).toEqual(['AGENTS.md:3 Language → AI/look.md', 'AGENTS.md:6 The Forge HUD → AI/look.md'])
  })

  test('the .gitignore matcher: anchored, folder-only, any depth, negated', () => {
    const ig = ignorer('# local\n/*.png\nAI/\n*.log\n!keep.log\ndocs/**/draft.md\n')
    expect(ig('shot.png')).toBe(true)
    expect(ig('img/shot.png')).toBe(false)
    expect(ig('AI/a.md')).toBe(true)
    expect(ig('src/AI/a.md')).toBe(true)
    expect(ig('x/y.log')).toBe(true)
    expect(ig('keep.log')).toBe(false)
    expect(ig('docs/a/b/draft.md')).toBe(true)
    expect(norm('.\\a\\..\\b//c.md')).toBe('b/c.md')
  })
})

describe('the model\'s answer', () => {
  test('the task lists every block; the thorough one adds the code drift and its fields', () => {
    const bs = blocks('AGENTS.md', '# Title\n\nA rule.\n', 1)
    const quick = prompt(['CLAUDE.md', 'AGENTS.md'], bs)
    expect(quick).toContain('(CLAUDE.md, AGENTS.md)')
    expect(quick).toContain('[1] AGENTS.md:1 heading | # Title')
    expect(quick).toContain('[2] AGENTS.md:3 para | A rule.')
    expect(quick).not.toContain('Code drift')
    expect(quick).not.toContain('"drift"')
    const thorough = prompt(['AGENTS.md'], bs, true)
    expect(thorough).toContain(`5. **Code drift:** choose up to ${MAX_DRIFT} statements`)
    expect(thorough).toContain('"checked": 10')
    expect(thorough).toContain('"drift": [')
  })

  test('its form: JSON, a fenced block is fine; each fault named by its place', () => {
    expect(parseAnswer('no json here').errors[0]).toMatch(/^the answer is not JSON/)
    const ok = JSON.stringify(answer({ labels: [{ from: 1, to: 2, topic: 'core' }] }))
    expect(parseAnswer('Here it is:\n```json\n' + ok + '\n```').answer?.labels).toEqual([{ from: 1, to: 2, topic: 'core' }])
    const bad = JSON.stringify({ topics: [], labels: [{ from: 1, to: 'x', topic: 'core' }], repeats: [{ a: { file: 'A.md' }, b: { file: 'B.md', quote: 'q' }, note: '' }], stale: {}, contradictions: [] })
    expect(parseAnswer(bad).errors).toEqual(['labels[0].to: an integer is expected', 'repeats[0].a.quote: a string is expected', 'stale: an array is expected'])
  })

  test('the thorough form: the drift and the count are required, at most ten; the quick mode drops them', () => {
    const base = answer({})
    expect(parseAnswer(JSON.stringify(base), true).errors).toEqual(['checked: an integer is expected', 'drift: an array is expected'])
    const eleven = Array.from({ length: 11 }, () => ({ file: 'A.md', quote: 'quote', code: 'a.ts:1', note: '' }))
    expect(parseAnswer(JSON.stringify({ ...base, checked: 11, drift: eleven }), true).errors).toEqual([
      `drift: at most ${MAX_DRIFT} statements are checked, 11 were given`, `checked: at most ${MAX_DRIFT}, not 11`,
    ])
    const quick = parseAnswer(JSON.stringify({ ...base, checked: 3, drift: [] }))
    expect(quick.answer?.drift).toBeUndefined()
    expect(quick.answer?.checked).toBeUndefined()
  })

  test('labels that name no block, name one twice or leave one out are named; the first label counts', () => {
    const bs = blocks('AGENTS.md', '# A\n\nB\n\nC\n\nD\n', 1)
    expect(labelWarnings(bs, answer({ labels: [{ from: 1, to: 2, topic: 'core' }, { from: 2, to: 2, topic: 'x' }, { from: 5, to: 6, topic: 'y' }] }))).toEqual([
      'labels name block ids that are not listed: 5-6',
      'blocks labelled twice (the first label counts): 2',
      'blocks without a label (counted as core): 3-4',
    ])
  })

  test('quotes are found word for word, emphasis and line breaks aside; an invented one is not', () => {
    const text = 'First line.\nYou **must** use the\nshared `kb` code.\n'
    expect(locateAll(text, 'You must use the shared kb code')).toEqual([2])
    expect(locateAll(text, 'shared')).toEqual([])
    expect(locateAll(text, 'You may use the shared kb code')).toEqual([])
  })

  test('a pair needs two places, a finding a quote found, a drift a code place in the project', async () => {
    const core = 'Always run the tests before a push.\nAlways run the tests before a push.\nThe width is 56 columns by default.\n'
    const m = machine(await gather(host({ 'AGENTS.md': core, 'hooks/layout.ts': '' })))
    const c = check(m, answer({
      repeats: [
        { a: { file: 'AGENTS.md', quote: 'Always run the tests' }, b: { file: 'AGENTS.md', quote: 'Always run the tests' }, note: 'twice' },
        { a: { file: 'AGENTS.md', quote: 'The width is 56 columns' }, b: { file: 'AGENTS.md', quote: 'The width is 56 columns' }, note: 'once only' },
      ],
      stale: [{ file: 'AGENTS.md', quote: 'an invented sentence', note: '' }],
      drift: [
        { file: 'AGENTS.md', quote: 'The width is 56 columns', code: 'hooks/layout.ts:10', note: 'the code says 60' },
        { file: 'AGENTS.md', quote: 'The width is 56 columns', code: 'hooks/gone.ts:3', note: '' },
      ],
      checked: 4,
    }))
    expect(c.repeats.map(r => [r.a.line, r.b.line])).toEqual([[1, 2]])
    expect(c.stale).toEqual([])
    expect(c.drift).toEqual([{ file: 'AGENTS.md', line: 3, quote: 'The width is 56 columns', code: 'hooks/layout.ts:10', note: 'the code says 60' }])
    expect(c.checked).toBe(4)
    expect(c.discarded).toBe(3)
  })
})

describe('the verdict', () => {
  const kb = (bytes: number) => ({ files: [], bytes, tokens: 0, times: bytes / BUDGET })
  const v = (o: Partial<VerdictInput> & { bytes: number }) =>
    verdictKey(verdict({ size: kb(o.bytes), split: false, findings: 0, dead: 0, contradictions: 0, drift: 0, splittable: 0, ...o }))

  test('the four validation cases of plan 15 §16.12, with their numbers', () => {
    expect(v({ bytes: 93_798, findings: 22, contradictions: 1, splittable: 0.92 })).toBe('split') // the old 91 KB core
    expect(v({ bytes: 13_036, split: true, findings: 7, dead: 1, splittable: 0.46 })).toBe('tidy-by-hand') // this repo after the split
    expect(v({ bytes: 600 })).toBe('leave') // a tiny CLAUDE.md
    expect(v({ bytes: 52_326, split: true, findings: 50, dead: 2, contradictions: 1, splittable: 0.78 })).toBe('split-further') // split already, still 3.3×
  })

  test('the thresholds, on both sides', () => {
    expect(v({ bytes: BUDGET, findings: FEW })).toBe('leave')
    expect(v({ bytes: BUDGET, findings: FEW + 1 })).toBe('tidy-by-hand')
    expect(v({ bytes: BUDGET, findings: BY_HAND - 1, dead: 1 })).toBe('tidy-by-hand')
    expect(v({ bytes: BUDGET, findings: BY_HAND, dead: 1 })).toBe('tidy')
    expect(v({ bytes: BUDGET + 1, splittable: 0.5 })).toBe('split')
    // over the size limit, a split not worth it (plan 28): little to fix, leave it and raise the limit; a few findings by hand
    expect(v({ bytes: BUDGET + 1, splittable: 0.49 })).toBe('leave-over')
    expect(v({ bytes: BUDGET + 1, splittable: 0.49, findings: FEW + 1 })).toBe('tidy-by-hand')
    expect(v({ bytes: BUDGET + 1, splittable: 0.49, findings: BY_HAND + 1 })).toBe('tidy')
    // a fault whatever the size: a dead reference, a contradiction, a statement the code contradicts
    expect(v({ bytes: 600, dead: 1 })).toBe('tidy-by-hand')
    expect(v({ bytes: 600, contradictions: 1 })).toBe('tidy-by-hand')
    expect(v({ bytes: 600, drift: 1 })).toBe('tidy-by-hand')
  })

  test('each verdict carries a word and a sign of its own, never a color alone', () => {
    const at = (key: VerdictInput) => verdictText(verdict(key))
    const base: VerdictInput = { size: kb(600), split: false, findings: 0, dead: 0, contradictions: 0, drift: 0, splittable: 0 }
    expect(at(base)).toMatchObject({ sign: '✓', title: 'LEAVE IT' })
    expect(at({ ...base, findings: 6 })).toMatchObject({ sign: '▲', title: 'TIDY IT BY HAND' })
    expect(at({ ...base, findings: 11 })).toMatchObject({ sign: '▲', title: 'TIDY IT' })
    expect(at({ ...base, size: kb(BUDGET * 2), splittable: 0.9 })).toMatchObject({ sign: '▲', title: 'SPLIT IT' })
    expect(at({ ...base, size: kb(BUDGET * 2), splittable: 0.9, split: true })).toMatchObject({ sign: '▲', title: 'SPLIT IT FURTHER' })
    // over the size limit, a split not worth it, little to fix (plan 28): leave it, with a size limit proposed
    const over = verdict({ ...base, size: kb(15.5 * 1024), splittable: 0.2 })
    expect(over).toMatchObject({ verdict: 'leave', over: true, raiseTo: 20 })
    expect(verdictText(over)).toMatchObject({ sign: '✓', title: 'LEAVE IT, OVER THE SIZE LIMIT' })
    expect(verdictText(over).next).toContain('raise the core\'s size limit to 20 KB')
    // the project's own size limit counts, not the default
    expect(verdict({ ...base, size: kb(15.5 * 1024), splittable: 0.2, limit: 20 * 1024 })).toMatchObject({ verdict: 'leave' })
    expect(verdict({ ...base, size: kb(15.5 * 1024), splittable: 0.2, limit: 20 * 1024 }).over).toBeUndefined()
  })
})

describe('the report', () => {
  test('its words, its numbers, the contradiction apart, the oversized topic file listed; the pane\'s summary', async () => {
    const core = '# Rules\n\nAlways use tabs for indentation.\n\nAlways use spaces for indentation.\n\nSee `AI/a.md`, `AI/b.md`, `AI/c.md` and `src/old.ts`.\n'
    const m = machine(await gather(host({
      'AGENTS.md': core, 'AI/a.md': 'x'.repeat(TOPIC_BUDGET + 1), 'AI/b.md': 'b', 'AI/c.md': 'c', 'src/new.ts': '',
    })))
    const c = check(m, answer({
      labels: [{ from: 1, to: 4, topic: 'core' }],
      contradictions: [{ a: { file: 'AGENTS.md', quote: 'Always use tabs' }, b: { file: 'AGENTS.md', quote: 'Always use spaces' }, note: 'tabs or spaces' }],
    }))
    const r = report(m, c, { title: 'demo', at: AT, mode: 'quick' })
    expect(r.md).toContain('# Knowledge base check: demo')
    expect(r.md).toContain('Checked on 2026-11-24 13:05, quick mode.')
    expect(r.md).toContain('**▲ TIDY IT BY HAND:**')
    expect(r.md).toContain('**▲ 1 contradiction(s): a fault whatever the verdict.**')
    expect(r.md).toContain('- AGENTS.md:3 `Always use tabs` ↔ AGENTS.md:5 `Always use spaces`: tabs or spaces')
    expect(r.md).toContain(`| Topic files over their 25 KB size limit | ▲ 1: AI/a.md 25.0 KB (not in the verdict; the forge-kb-optimize skill splits them) |`)
    expect(r.md).toContain('| Dead references | 1 |')
    expect(r.md).toContain('| Code drift | not checked (the quick mode) |')
    expect(r.md).toContain('| Estimated saving | not estimated (no transcripts read) |')
    expect(r.summary).toMatchObject({
      kind: 'forge-kb-check', version: 1, at: AT.toISOString(), mode: 'quick', counted: 'script',
      verdict: 'tidy', byHand: true, further: false, contradictions: 1, dead: 1, oversized: 1, topicFiles: 3, checked: null, drift: 0,
      blocks: 4, unlabeled: 0, saving: null, report: 'AI/.kb/check-20261124-130512.md',
    })
  })

  test('a section named by its title in another file: a dead reference in each place, with the file that holds it (plan 32 §15)', async () => {
    const core = '# Rules\n\nSee `AI/look.md`.\n\n- English (see "Language").\n- Short (see "Language").\n'
    const m = machine(await gather(host({ 'AGENTS.md': core, 'AI/look.md': '# Look\n\n## Language\n\n- 24.\n' })))
    const c = check(m, answer({ labels: [{ from: 1, to: m.blocks.length, topic: 'core' }] }))
    const r = report(m, c, { title: 'demo', at: AT, mode: 'quick' })
    expect(r.md).toContain('| Dead references | 2, 2 of them a section named by its title that stands in another file |')
    expect(r.md).toContain('- AGENTS.md:5 see "Language": the section is in `AI/look.md`')
    expect(r.md).toContain('- AGENTS.md:6 see "Language": the section is in `AI/look.md`')
    expect(r.summary.dead).toBe(2)
    expect(r.findings.dead.map(d => d.home)).toEqual(['AI/look.md', 'AI/look.md'])
  })

  test('the files: a dated report and its JSON, and the latest summary for the pane', () => {
    expect(reportPaths(AT)).toEqual({ md: 'AI/.kb/check-20261124-130512.md', json: 'AI/.kb/check-20261124-130512.json', latest: 'AI/.kb/check-latest.json' })
  })

  test('the thorough mode reports how many statements it checked, and what the code contradicts', async () => {
    const m = machine(await gather(host({ 'AGENTS.md': 'The pane asks for 56 columns.\n', 'hooks/layout.ts': '' })))
    const c = check(m, answer({ labels: [{ from: 1, to: 1, topic: 'core' }], checked: 7, drift: [{ file: 'AGENTS.md', quote: 'asks for 56 columns', code: 'hooks/layout.ts:3', note: 'it asks for 60' }] }))
    const r = report(m, c, { title: 'demo', at: AT, mode: 'thorough' })
    expect(r.md).toContain('| Code drift | 1 of 7 statement(s) checked against the code |')
    expect(r.md).toContain('- AGENTS.md:1 `asks for 56 columns`, the code at `hooks/layout.ts:3`: it asks for 60')
    expect(verdictKey(r.verdict)).toBe('tidy-by-hand')
  })
})

describe('the estimated saving (M5)', () => {
  const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-9)
  const line = (o: object) => JSON.stringify(o)
  const answerLine = (id: string, ts: string, usage: Usage, extra: object = {}) =>
    line({ type: 'assistant', entrypoint: 'cli', timestamp: ts, requestId: 'r' + id, message: { id, model: 'claude-opus-5-5', usage }, ...extra })
  // A cold start writes the knowledge base to the cache (1 h); the next request reads it.
  const cold: Usage = { input_tokens: 10, cache_creation_input_tokens: 100000, cache_creation: { ephemeral_1h_input_tokens: 100000 }, output_tokens: 100 }
  const warm: Usage = { input_tokens: 10, cache_read_input_tokens: 100000, cache_creation_input_tokens: 500, cache_creation: { ephemeral_1h_input_tokens: 500 }, output_tokens: 100 }
  const read = (lines: string[]) => {
    const r = transcriptReader()
    for (const l of lines) r.line(l)
    return r.done()
  }

  test('the prices: the API formula, a dated model by its prefix, an unknown one at Opus\'s', () => {
    near(iterCost({ input_tokens: 1000, cache_creation_input_tokens: 2000, cache_creation: { ephemeral_1h_input_tokens: 1000, ephemeral_5m_input_tokens: 1000 }, cache_read_input_tokens: 1000, output_tokens: 1000 }), 0.004 + 0.008 + 0.005 + 0.0002 + 0.02)
    expect(price('claude-sonnet-5-5-20261001')).toBe(price('claude-sonnet-5-5'))
    expect(price('someone-else')).toBe(price('claude-opus-5-5'))
  })

  test('a transcript: the last line of a message wins, in time order; a synthetic answer, junk and other lines are left out', () => {
    const t = read([
      line({ type: 'user', entrypoint: 'cli', timestamp: '2026-11-24T10:00:00Z' }),
      answerLine('b', '2026-11-24T10:00:02Z', warm),
      answerLine('a', '2026-11-24T10:00:01Z', { ...cold, output_tokens: 1 }),
      answerLine('a', '2026-11-24T10:00:01Z', cold),
      line({ type: 'assistant', timestamp: '2026-11-24T10:00:03Z', message: { id: 'c', model: '<synthetic>', usage: cold } }),
      line({ type: 'system', subtype: 'compact_boundary', timestamp: '2026-11-24T10:00:05Z' }),
      '{"type":"assistant", broken',
    ])
    expect(t.entrypoint).toBe('cli')
    expect(t.requests.map(r => [r.ts, r.usage.output_tokens])).toEqual([['2026-11-24T10:00:01Z', 100], ['2026-11-24T10:00:02Z', 100]])
    expect(t.bounds).toEqual(['2026-11-24T10:00:05Z'])
  })

  test('which transcripts: the project\'s folder name, the agents that carry the knowledge base', () => {
    expect(projectFolder('C:\\Src\\my-app')).toBe('C--Src-my-app')
    expect(projectFolder('/home/me/my.app')).toBe('-home-me-my-app')
    expect(transcriptFiles(['b.jsonl', 'a.jsonl', 'a/subagents/x.jsonl', 'a/workflows/journal.jsonl', 'a/subagents/x.meta.json'])).toEqual(['a.jsonl', 'a/subagents/x.jsonl', 'b.jsonl'])
    expect(carrier('s.jsonl', 'Explore')).toBe('main')
    expect(carrier('s/subagents/a.jsonl', 'general-purpose')).toBe('subagent')
    expect(carrier('s/subagents/a.jsonl', 'workflow-subagent')).toBe('workflow')
    expect(carrier('s/subagents/a.jsonl', 'Explore')).toBeNull()
    expect(carrier('s/subagents/a.jsonl', 'claude-code-guide')).toBeNull()
  })

  test('the work: segments cut at a compaction, a cold start written and a warm request read; headless runs left out', () => {
    const session: Agent = { path: 's.jsonl', transcript: read([
      answerLine('a', '2026-11-24T10:00:01Z', cold),
      answerLine('b', '2026-11-24T10:00:02Z', warm),
      line({ type: 'system', subtype: 'compact_boundary', timestamp: '2026-11-24T10:00:03Z' }),
      answerLine('c', '2026-11-24T10:00:04Z', warm),
    ]) }
    const headless: Agent = { path: 'h.jsonl', transcript: read([answerLine('x', '2026-11-24T11:00:00Z', cold, { entrypoint: 'sdk-cli' })]) }
    const w = workload([session, headless])
    expect(w.segments.map(s => [s.kind, s.iters.map(i => i.read)])).toEqual([['main', [false, true]], ['main', [true]]])
    expect(w.skipped).toEqual({ 'main/sdk-cli': 1 })
    expect([w.from, w.to]).toEqual(['2026-11-24T10:00:01Z', '2026-11-24T10:00:04Z'])
    near(w.actual, iterCost(cold) + 2 * iterCost(warm))
    expect(workload([session], '2026-11-24T10:00:02Z').segments.map(s => s.iters.length)).toEqual([1])
  })

  test('the saving: written at the write price, read at the read price; the topic files read cost part of it back', () => {
    const w = workload([{ path: 's.jsonl', transcript: read([answerLine('a', '2026-11-24T10:00:01Z', cold), answerLine('b', '2026-11-24T10:00:02Z', warm)]) }])
    const s = saving(w, 10000, 1000, [{ main: 0, agent: 0 }, { main: 2, agent: 1 }])
    expect([s.gross.written, s.gross.read]).toEqual([10000, 10000])
    near(s.gross.usd, 10000 * 8e-6 + 10000 * 0.2e-6)
    // Two topic files of 1000 tokens: written with the cold start, read from the cache after.
    near(s.scenarios[1]!.net, s.gross.usd - (2000 * 8e-6 + 2000 * 0.2e-6))
    expect(s.scenarios[1]!.breakEvenShare).toBeGreaterThan(0)
  })

  test('the cases: none, a few, more and all, capped at the topics there are', () => {
    expect(cases(13)).toEqual([{ main: 0, agent: 0 }, { main: 2, agent: 1 }, { main: 4, agent: 2 }, { main: 13, agent: 4 }])
    expect(cases(1)).toEqual([{ main: 0, agent: 0 }, { main: 1, agent: 1 }])
  })

  test('the report\'s row: nothing to save, no recorded work, a replay', () => {
    expect(estimateRow(estimate(0, 0, null))).toBe('nothing to save: no always-loaded block belongs to one topic only')
    const none = estimate(3000, 2, null)
    expect(none).toMatchObject({ kind: 'no-work', perEvent: { read: 3000 * 0.2e-6, coldStart: 3000 * 8e-6 } })
    expect(estimateRow(none)).toContain('no recorded work of this project yet')
    const w = workload([{ path: 's.jsonl', transcript: read([answerLine('a', '2026-11-24T10:00:01Z', cold), answerLine('b', '2026-11-24T10:00:02Z', warm)]) }])
    expect(estimateRow(estimate(3000, 2, w))).toMatch(/^~[\d.]+% \(\$[\d.]+ of \$[\d.]+ at API prices, 2026-11-24 – 2026-11-24\) if a session reads 2 topic file\(s\) and an agent 2; a projection, see below$/)
  })

  test('in the report: the splittable part over the topics the model named, and the summary\'s numbers', async () => {
    const m = machine(await gather(host({ 'AGENTS.md': '# Rules\n\nKeep it short.\n\nThe tests run with `claude plugin test .` and cover every width.\n' })))
    const c = check(m, answer({ labels: [{ from: 1, to: 2, topic: 'core' }, { from: 3, to: 3, topic: 'testing' }] }))
    const none = report(m, c, { title: 'demo', at: AT, mode: 'quick', work: null })
    expect(none.md).toContain('## Estimated saving')
    expect(none.summary.saving).toMatchObject({ kind: 'no-work', net: null, share: null })
    expect(none.summary.saving!.delta).toBeGreaterThan(0)
    const all = report(m, check(m, answer({ labels: [{ from: 1, to: 3, topic: 'core' }] })), { title: 'demo', at: AT, mode: 'quick', work: null })
    expect(all.md).toContain('| Estimated saving | nothing to save: no always-loaded block belongs to one topic only |')
    expect(all.md).not.toContain('## Estimated saving')
  })
})
