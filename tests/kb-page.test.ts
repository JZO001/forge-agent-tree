import { describe, expect, test } from 'claude-code/testing'

import { STATE, gather } from '../hooks/kb/files'
import type { Host } from '../hooks/kb/files'
import { BUDGET, TOPIC_BUDGET, stateOf, size } from '../hooks/kb/measure'
import { CHECK_LATEST, LEARN_STATE, READ_MAX, actedOn, countedOtherwise, fsHost, glimpse, isKbFile, kbPage, lastHarvest, newestLog, projectPath, summaryOf, troubles, withLearnMode } from '../hooks/kb/page'
import type { FsLike } from '../hooks/kb/page'
import type { KbFacts } from '../types'
import { survey } from '../hooks/kb/survey'
import { frameReady } from '../hooks/layout'

/** A project in memory, listed folder by folder as a file system lists them; `listed` records which folders were listed. */
function host(files: Record<string, string>, listed: string[] = []): Host {
  const paths = Object.keys(files)
  return {
    read: async path => files[path],
    list: async dir => {
      listed.push(dir)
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

// A whole frame, as the init leaves it: a core with its map of three topic files, the policy and the learning rule.
const POLICY_TEXT = '# The knowledge base\n\n- **Mind the size limits:** This project\'s size limits are **15 KB** for the core and **25 KB** for a topic file.\n\n## Learning on your own\n\nAt the end of a task. This project\'s setting is **writes on its own**.\n\n- **Writes on its own** (the default): it writes.\n'
const FRAME: Record<string, string> = {
  'CLAUDE.md': '# CLAUDE.md\n\n@AGENTS.md\n',
  'AGENTS.md':
    '# P: project rules\n\n| `AI/build.md` | building |\n| `AI/tests.md` | tests |\n| `AI/ui.md` | the UI |\n\nThe policy: `AI/README.md`. Log each write in `AI/.kb/learn-log.md`.\n\n## Won\'t do\n\n- A dark theme.\n',
  'AI/README.md': POLICY_TEXT,
  'AI/build.md': '# Build\n\n- Run `npm test` after every change.\n',
  'AI/tests.md': '# Tests\n\n- Every function gets a test.\n',
  'AI/ui.md': '# UI\n\n- No gray.\n',
  '.gitignore': 'node_modules/\nAI/.kb/\n',
  'src/a.ts': 'export const a = 1\n',
  'src/deep/b.ts': '',
  'docs/guide.md': '# Guide\n',
}

const SUMMARY = {
  kind: 'forge-kb-check',
  version: 1,
  at: '2026-11-24T12:05:00.000Z',
  mode: 'quick',
  counted: 'script',
  verdict: 'tidy',
  byHand: true,
  further: false,
  bytes: 20480,
  tokens: 7800,
  times: 1.33,
  topicFiles: 14,
  topicBytes: 124928,
  oversized: 1,
  saving: { kind: 'replay', delta: 1200, net: 4.1, share: 0.12, from: '2026-11-01', to: '2026-11-24' },
  report: 'AI/.kb/check-20261124-130500.md',
}

const LOG = '# Learning log\n\n## 2026-11-23 14:05: the release checklist\n- added to AI/build.md: "x". Read: y.\n- corrected in AI/tests.md: "a" → "b". Measured: z.\n- added to AI/ui.md: "c".\n\n## 2026-11-20 09:00: older\n- added to AI/build.md: "old".\n'

describe('the knowledge base page’s facts (plan 22 §3)', () => {
  test('a whole frame: the core, the topic files, the policy’s mode, the log’s newest entry; nothing missing', async () => {
    const f = await kbPage(host({ ...FRAME, 'AI/.kb/learn-log.md': LOG }))
    expect(f.case).toBe('kb')
    expect(f.live).toBe(true)
    expect(f.core.files).toEqual(['CLAUDE.md', 'AGENTS.md'])
    const s = await gather(host(FRAME))
    // the same numbers the check counts: what Claude Code loads, and the topic files
    expect(f.core.bytes).toBe(size(s).bytes)
    expect(f.core.tokens).toBe(size(s).tokens)
    // the policy counts as the check counts it: a Markdown file the core names, in the topic files' folder
    expect(s.topics).toEqual(['AI/README.md', 'AI/build.md', 'AI/tests.md', 'AI/ui.md'])
    expect(f.topics).toEqual({ count: 4, bytes: size(s, s.topics).bytes, folder: 'AI', over: 0 })
    expect(f.missing).toEqual([])
    expect(f.learn).toEqual({ mode: 'writes', policy: true, last: { at: new Date(2026, 10, 23, 14, 5).getTime(), entries: 3 } })
    expect(f.check).toBeUndefined()
    expect(f.changed).toBeUndefined()
    expect(troubles(f)).toEqual([])
  })

  test('it does not walk the project: the root, AI/ and AI/.kb/, and the folders the core names Markdown files in', async () => {
    const listed: string[] = []
    await kbPage(host({ ...FRAME, 'AI/.kb/learn-log.md': LOG, '.claude/settings.json': '{}' }, listed))
    expect([...new Set(listed)].sort()).toEqual(['', '.claude', 'AI', 'AI/.kb'])
    expect(listed.includes('src') || listed.includes('src/deep') || listed.includes('docs')).toBe(false)
  })

  test('the survey on it sees what the init’s survey sees of the frame', async () => {
    const project = { ...FRAME, 'AI/old.md': '# Old' }
    const page = survey(await glimpse(host(project)))
    const full = survey(await gather(host(project)))
    for (const key of ['case', 'loaded', 'coreBytes', 'topics', 'unmapped', 'policy', 'learningRule', 'kbIgnored', 'missing'] as const) expect(page[key], key).toEqual(full[key])
    expect((await kbPage(host(project))).missing).toEqual(['unmapped'])
  })

  test('no knowledge base: nothing loaded, the case none; a CLAUDE.md alone lacks the frame, item by item', async () => {
    const none = await kbPage(host({ 'src/a.ts': '' }))
    expect(none.case).toBe('none')
    expect(none.core).toEqual({ files: [], bytes: 0, tokens: 0 })
    expect(none.missing).toEqual(['ignored'])
    expect(none.learn).toEqual({ policy: false })
    const claude = await kbPage(host({ 'CLAUDE.md': 'Use tabs.\n' }))
    expect(claude.case).toBe('claude-only')
    expect(claude.missing).toEqual(['core', 'map', 'policy', 'learningRule', 'ignored'])
    const apart = await kbPage(host({ 'CLAUDE.md': 'Notes.', 'AGENTS.md': '# Rules', 'AI/README.md': '# P' }))
    // a policy without the size limits' line lacks it too (plan 28)
    expect(apart.missing).toEqual(['import', 'map', 'policyNamed', 'learningRule', 'limits', 'ignored'])
  })

  test('a verdict the optimizer carried out since is no trouble: the split for "split it", the edits for "tidy it" (plan 32 §15)', () => {
    const base = { case: 'kb', core: { files: ['AGENTS.md'], bytes: 9000 }, topics: { count: 3 }, missing: [], learn: { policy: true }, marks: {} } as unknown as KbFacts
    const check = (verdict: 'split' | 'tidy', at: number) => ({ at, verdict, byHand: false, further: false, mode: 'quick' as const, report: '' })
    const tidied = { ...base, check: check('tidy', 1000), optimize: { at: 2000, step: 'tidy-write' as const, edits: 3, applied: 3 } }
    expect(actedOn(tidied)).toBe(true)
    expect(troubles(tidied)).toEqual([])
    expect(actedOn({ ...tidied, optimize: { ...tidied.optimize, step: 'tidy' } })).toBe(false)
    expect(actedOn({ ...tidied, check: check('tidy', 3000) })).toBe(false)
    expect(actedOn({ ...tidied, check: check('split', 1000) })).toBe(false)
    expect(actedOn({ ...base, check: check('split', 1000), optimize: { at: 2000, step: 'write', verdict: 'split' } })).toBe(true)
    expect(troubles({ ...base, check: check('split', 1000), optimize: { at: 2000, step: 'plan', verdict: 'keep' } })).toEqual(['verdict'])
  })

  test('an existing core after its init: the policy and the learning rule beside it, no topic file yet; it lacks no map (plan 32 §15)', async () => {
    const big = {
      'CLAUDE.md': '@AGENTS.md\n',
      'AGENTS.md': '# Rules\n\n| File | Read it before |\n|---|---|\n| `AI/README.md` | adding to the knowledge base |\n\n- Learning: log it in `AI/.kb/learn-log.md`.\n',
      'AI/README.md': POLICY_TEXT,
      '.gitignore': 'AI/.kb/\n',
    }
    const f = await kbPage(host(big))
    expect(f.case).toBe('core-without-map')
    expect(f.missing).toEqual([])
    expect(frameReady(f)).toBe(true)
    expect(survey(await gather(host(big))).missing).toEqual([])
    // without the learning rule it lacks only that, and is set up all the same: a person may leave it out (plan 37)
    const bare = await kbPage(host({ ...big, 'AGENTS.md': '# Rules\n\n`AI/README.md`\n' }))
    expect(bare.missing).toEqual(['learningRule'])
    expect(frameReady(bare)).toBe(true)
    // without the policy it is not
    const loose = await kbPage(host({ 'CLAUDE.md': '@AGENTS.md\n', 'AGENTS.md': '# Rules\n\n- Learning: log it in `AI/.kb/learn-log.md`.\n', '.gitignore': 'AI/.kb/\n' }))
    expect(loose.missing).toContain('policy')
    expect(frameReady(loose)).toBe(false)
  })

  test('the last check: its verdict, when, how, and the estimated saving; a summary of another form is none', async () => {
    const f = await kbPage(host({ ...FRAME, [CHECK_LATEST]: JSON.stringify(SUMMARY) }))
    expect(f.check).toEqual({ at: Date.parse(SUMMARY.at), verdict: 'tidy', byHand: true, further: false, mode: 'quick', saving: { share: 0.12, net: 4.1 }, report: SUMMARY.report })
    expect(troubles(f)).toEqual(['verdict'])
    // no recorded work: the tokens a request instead
    const noWork = await kbPage(host({ ...FRAME, [CHECK_LATEST]: JSON.stringify({ ...SUMMARY, verdict: 'leave', saving: { kind: 'no-work', delta: 1500, net: null, share: null, from: null, to: null } }) }))
    expect(noWork.check?.saving).toEqual({ tokens: 1500 })
    expect(troubles(noWork)).toEqual([])
    const nothing = await kbPage(host({ ...FRAME, [CHECK_LATEST]: JSON.stringify({ ...SUMMARY, saving: { kind: 'nothing', delta: 0, net: null, share: null, from: null, to: null } }) }))
    expect(nothing.check?.saving).toBeUndefined()
    expect(summaryOf('{"kind":"other"}')).toBeUndefined()
    expect(summaryOf('not json')).toBeUndefined()
    expect((await kbPage(host({ ...FRAME, [CHECK_LATEST]: '{' }))).check).toBeUndefined()
  })

  test('what changed since the recorded state: the files edited, a section new at the core’s end', async () => {
    const s = await gather(host(FRAME))
    const state = JSON.stringify(stateOf(s, [...s.loaded, ...s.topics], '20261124-1200', 'init'))
    const same = await kbPage(host({ ...FRAME, [STATE]: state }))
    expect(same.changed).toEqual({ files: [], added: [], appended: [] })
    const edited = await kbPage(host({ ...FRAME, [STATE]: state, 'AI/tests.md': '# Tests\n\n- Changed.\n', 'AGENTS.md': FRAME['AGENTS.md'] + '\n## Notes\n\n- new\n' }))
    expect(edited.changed).toEqual({ files: ['AGENTS.md', 'AI/tests.md'], added: [], appended: ['Notes'] })
    expect(troubles(edited)).toEqual(['appended'])
  })

  test('a topic file new since the recorded state is named among the changes (plan 24, the live check’s point 3)', async () => {
    const s = await gather(host(FRAME))
    const state = JSON.stringify(stateOf(s, [...s.loaded, ...s.topics], '20261124-1200', 'init'))
    const core = FRAME['AGENTS.md']!.replace('| `AI/ui.md` | the UI |', '| `AI/ui.md` | the UI |\n| `AI/skills.md` | the skills |')
    const grown = await kbPage(host({ ...FRAME, [STATE]: state, 'AGENTS.md': core, 'AI/skills.md': '# Skills\n' }))
    expect(grown.changed).toEqual({ files: ['AGENTS.md'], added: ['AI/skills.md'], appended: [] })
    // A new file is no trouble.
    expect(troubles(grown)).toEqual([])
  })

  test('a young knowledge base: one topic file in AI/ counts, the policy does not, alike for the check and the page (plan 24, point 19)', async () => {
    const young: Record<string, string> = {
      'CLAUDE.md': '# CLAUDE.md\n\n@AGENTS.md\n',
      'AGENTS.md': '# P\n\n| `AI/counting.md` | counting |\n\nThe policy: `AI/README.md`. Log each write in `AI/.kb/learn-log.md`.\n\nSee `docs/a.md` and `docs/b.md`.\n',
      'AI/README.md': POLICY_TEXT,
      'AI/counting.md': '# Counting\n\n## Definitions\n',
      'docs/a.md': '# A\n',
      'docs/b.md': '# B\n',
    }
    const s = await gather(host(young))
    // The check's own count: AI/ from one, another folder from three.
    expect(s.topics).toEqual(['AI/counting.md'])
    const f = await kbPage(host(young))
    expect(f.case).toBe('kb')
    expect(f.topics).toEqual({ count: 1, bytes: 27, folder: 'AI', over: 0 })
    expect(survey(s).topics).toEqual(['AI/counting.md'])
  })

  test('over the budgets: the core over 15 KB, a topic file over 25 KB', async () => {
    const big = await kbPage(host({ ...FRAME, 'AGENTS.md': FRAME['AGENTS.md'] + 'x'.repeat(BUDGET), 'AI/ui.md': 'y'.repeat(TOPIC_BUDGET + 1) }))
    expect(big.topics.over).toBe(1)
    expect(troubles(big)).toEqual(['core', 'topics'])
  })

  test('not live (kbCheck off): the sizes from the last check’s summary, no changes counted; without one, none', async () => {
    const s = await gather(host(FRAME))
    const state = JSON.stringify(stateOf(s, s.loaded, '20261124-1200'))
    const f = await kbPage(host({ ...FRAME, [STATE]: state, [CHECK_LATEST]: JSON.stringify(SUMMARY) }), { live: false })
    expect(f.live).toBe(false)
    expect(f.core).toEqual({ files: ['CLAUDE.md', 'AGENTS.md'], bytes: 20480, tokens: 7800 })
    expect(f.topics).toEqual({ count: 14, bytes: 124928, over: 1, folder: 'AI' })
    expect(f.changed).toBeUndefined()
    const bare = await kbPage(host(FRAME), { live: false })
    expect(bare.core).toEqual({ files: ['CLAUDE.md', 'AGENTS.md'] })
    expect(bare.topics).toEqual({})
  })

  test('facts kept from before a change of kbCheck are read again where they were counted the other way (plan 24, point 8)', async () => {
    const live = await kbPage(host(FRAME))
    const last = await kbPage(host(FRAME), { live: false })
    // script to off: the live numbers and the changes would stay on the page
    expect(countedOtherwise(live, false)).toBe(true)
    // off to script: the last report's numbers would stay
    expect(countedOtherwise(last, true)).toBe(true)
    expect(countedOtherwise(live, true)).toBe(false)
    expect(countedOtherwise(last, false)).toBe(false)
    // nothing kept: nothing to read again
    expect(countedOtherwise(undefined, false)).toBe(false)
  })

  test('the state’s hash: a knowledge-base file changes it, a report under AI/.kb/ does not; the marks say what the skills wrote', async () => {
    const a = await kbPage(host(FRAME))
    const b = await kbPage(host({ ...FRAME, [CHECK_LATEST]: JSON.stringify(SUMMARY), [LEARN_STATE]: '{"sessions":{}}' }))
    expect(b.hash).toBe(a.hash)
    expect(a.marks).toEqual({})
    expect(b.marks.check).toMatch(/^[0-9a-f]{12}$/)
    expect(b.marks.learn).toMatch(/^[0-9a-f]{12}$/)
    const c = await kbPage(host({ ...FRAME, 'AI/ui.md': '# UI\n\n- No gray, ever.\n' }))
    expect(c.hash).not.toBe(a.hash)
    const d = await kbPage(host({ ...FRAME, 'AI/README.md': POLICY_TEXT + '\nmore\n' }))
    expect(d.hash).not.toBe(a.hash)
  })

  test('the learning’s log and harvest: the newest section, its entries; the newest harvest of any session', () => {
    expect(newestLog(LOG)).toEqual({ at: new Date(2026, 10, 23, 14, 5).getTime(), entries: 3 })
    expect(newestLog('# Learning log\n')).toBeUndefined()
    expect(newestLog(undefined)).toBeUndefined()
    expect(lastHarvest('{"sessions":{"a":{"upto":"x","at":"2026-11-23T10:00:00.000Z"},"b":{"upto":"y","at":"2026-11-24T08:00:00.000Z"}}}')).toBe(Date.parse('2026-11-24T08:00:00.000Z'))
    expect(lastHarvest('{}')).toBeUndefined()
    expect(lastHarvest('nope')).toBeUndefined()
  })
})

describe('the learning’s mode from the page (plan 22 §2.5)', () => {
  test('only the highlighted value of the setting’s line changes; the rest of the policy stays byte for byte', () => {
    const switched = withLearnMode(POLICY_TEXT, 'proposes')!
    expect(switched).toBe(POLICY_TEXT.replace('**writes on its own**.', '**proposes first**.'))
    // the other lines that name the modes are not the setting
    expect(switched).toContain('- **Writes on its own** (the default): it writes.')
    expect(withLearnMode(switched, 'writes')).toBe(POLICY_TEXT)
    // Windows line ends kept
    const crlf = POLICY_TEXT.replace(/\n/g, '\r\n')
    expect(withLearnMode(crlf, 'proposes')).toBe(crlf.replace('**writes on its own**.', '**proposes first**.'))
  })

  test('a policy whose setting is not recognized (another language, none) is not written', () => {
    expect(withLearnMode('# Tudásbázis\n\nA projekt beállítása: **magától ír**.\n', 'proposes')).toBeUndefined()
    expect(withLearnMode('# Policy\n', 'writes')).toBeUndefined()
  })
})

describe('the mod’s host over $.fs (plan 22 §3)', () => {
  test('reads a file whole; one not there is none; one over 4 MiB in ranges; the root listed as the working directory', async () => {
    const big = 'a'.repeat(READ_MAX) + 'bc'
    const asked: string[] = []
    const fs: FsLike = {
      read: async path => {
        asked.push(`read ${path}`)
        if (path === 'big.md') throw new Error('over the 4194304-byte limit')
        if (path === 'AGENTS.md') return '# Rules'
        throw new Error(`ENOENT: ${path}`)
      },
      readRange: async (path, offset, length) => {
        asked.push(`range ${path} ${offset} ${length}`)
        return big.slice(offset, offset + length)
      },
      size: async path => {
        if (path === 'big.md') return big.length
        throw new Error(`ENOENT: ${path}`)
      },
      list: async dir => {
        asked.push(`list ${dir}`)
        return [{ name: 'AGENTS.md', kind: 'file' }]
      },
    }
    const h = fsHost(fs)
    expect(await h.read('AGENTS.md')).toBe('# Rules')
    expect(await h.read('gone.md')).toBeUndefined()
    expect(await h.read('big.md')).toBe(big)
    expect(asked.filter(a => a.startsWith('range'))).toEqual([`range big.md 0 ${READ_MAX}`, `range big.md ${READ_MAX} 2`])
    expect(await h.list('')).toEqual([{ name: 'AGENTS.md', kind: 'file' }])
    expect(asked).toContain('list .')
    // a project read through it
    expect((await kbPage(h)).core.files).toEqual(['AGENTS.md'])
  })
})

describe('a knowledge-base file a tool writes (plan 22 §5)', () => {
  test('the root’s instruction files and AI/*.md, relative or under the project; AI/.kb/ and other files not', () => {
    const cwd = 'C:\\Src\\proj'
    for (const p of ['C:\\Src\\proj\\AGENTS.md', 'c:/src/proj/CLAUDE.md', 'C:\\Src\\proj\\.claude\\CLAUDE.md', 'C:\\Src\\proj\\AI\\testing.md', 'AI/README.md', './AGENTS.md']) expect(isKbFile(p, cwd), p).toBe(true)
    for (const p of ['C:\\Src\\proj\\AI\\.kb\\check-latest.json', 'C:\\Src\\proj\\AI\\.kb\\learn-log.md', 'C:\\Src\\proj\\src\\AGENTS.md', 'C:\\Src\\other\\AGENTS.md', '/home/x/AGENTS.md', 'C:\\Src\\proj\\AI\\sub\\x.md', 'README.md']) expect(isKbFile(p, cwd), p).toBe(false)
    expect(isKbFile('/home/me/proj/AI/data.md', '/home/me/proj/')).toBe(true)
    // The page's paths go under the project's root, whatever folder a shell `cd` left the session in (2026-12-01).
    expect(projectPath('C:\\Src\\proj', 'AI/README.md')).toBe('C:\\Src\\proj/AI/README.md')
    expect(projectPath('C:\\Src\\proj\\', 'CLAUDE.md')).toBe('C:\\Src\\proj/CLAUDE.md')
    expect(projectPath('/home/me/proj', '.')).toBe('/home/me/proj')
    expect(projectPath('/home/me/proj', '')).toBe('/home/me/proj')
    expect(projectPath('/', '.')).toBe('/')
    expect(projectPath('C:\\', '')).toBe('C:/')
    expect(projectPath('/', 'AI')).toBe('/AI')
    expect(projectPath('/home/me/proj', './AGENTS.md')).toBe('/home/me/proj/AGENTS.md')
    expect(projectPath('C:\\Src\\proj', 'D:\\x\\CLAUDE.md')).toBe('D:\\x\\CLAUDE.md')
    expect(projectPath('C:\\Src\\proj', '/home/x/AGENTS.md')).toBe('/home/x/AGENTS.md')
    expect(projectPath('', 'AI/README.md')).toBe('AI/README.md')
    // the file system's root as the project; no folder known: only a relative path
    expect(isKbFile('/AGENTS.md', '/')).toBe(true)
    expect(isKbFile('/AI/x.md', '/')).toBe(true)
    expect(isKbFile('/src/AGENTS.md', '/')).toBe(false)
    expect(isKbFile('/AGENTS.md', '')).toBe(false)
    expect(isKbFile('AGENTS.md', '')).toBe(true)
  })
})
