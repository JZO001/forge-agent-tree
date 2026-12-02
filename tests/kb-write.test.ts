import { describe, expect, test } from 'claude-code/testing'

import { check, machine, report } from '../hooks/kb/check'
import { STATE, gather } from '../hooks/kb/files'
import type { Host } from '../hooks/kb/files'
import { guard, guardText, kbPaths, readTexts } from '../hooks/kb/guard'
import type { Writer } from '../hooks/kb/guard'
import { bareText, digestParts, digestReader, learnMode, markOf, toolLine, window, withMark } from '../hooks/kb/learn'
import { BUDGET, change, headings, stateOf } from '../hooks/kb/measure'
import { survey, surveyOf, surveyText } from '../hooks/kb/survey'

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

/** The guard over a project before and after a write, as the script runs it. */
async function guarded(before: Record<string, string>, after: Record<string, string>, by: Writer) {
  const b = await gather(host(before))
  const old = await readTexts(host(before), kbPaths(b, by))
  const a = await gather(host(after))
  const now = await readTexts(host(after), [...new Set([...kbPaths(a, by), ...old.keys()])])
  return guard(old, a, now, by)
}

// A whole frame: a core with its map, the policy and the learning rule named, AI/.kb/ ignored.
const FRAME = {
  'CLAUDE.md': '# CLAUDE.md\n\n@AGENTS.md\n',
  'AGENTS.md': '# P: project rules\n\n| `AI/build.md` | building |\n\nThe policy: `AI/README.md`. Log each write in `AI/.kb/learn-log.md`.\n\n## Won\'t do\n\n- A dark theme: nobody asked.\n',
  'AI/README.md': '# The knowledge base\n',
  'AI/build.md': '# Build\n\n- Run `npm test` after every change.\n',
  '.gitignore': 'node_modules/\nAI/.kb/\n',
  'src/a.ts': '',
}

describe('the init\'s survey', () => {
  test('the cases: none, a CLAUDE.md alone, a core without a map, a knowledge base (two topic files are enough)', async () => {
    expect(survey(await gather(host({ 'CLAUDE.local.md': 'mine', 'src/a.ts': '' }))).case).toBe('none')
    const claude = survey(await gather(host({ 'CLAUDE.md': 'Use tabs.' })))
    expect(claude.case).toBe('claude-only')
    expect(claude.missing[0]).toMatch(/^AGENTS\.md as the core/)
    const redirect = survey(await gather(host({ 'CLAUDE.md': '# CLAUDE.md\n\n@AGENTS.md\n', 'AGENTS.md': '# Rules' })))
    expect(redirect.case).toBe('core-without-map')
    expect(redirect.claude).toEqual([{ path: 'CLAUDE.md', bytes: 24, redirect: true }])
    expect(redirect.agents).toEqual({ bytes: 7, loaded: true })
    // A CLAUDE.md that does not import AGENTS.md: Claude Code never loads it, and the survey reads it anyway.
    const apart = (await surveyOf(host({ 'CLAUDE.md': 'Notes.', 'AGENTS.md': '# Rules' }))).survey
    expect(apart.agents).toEqual({ bytes: 7, loaded: false })
    expect(apart.missing).toContain('CLAUDE.md does not import AGENTS.md, so Claude Code does not load it')
    const kb = survey(await gather(host({ ...FRAME, 'AI/old.md': '# Old' })))
    expect(kb.case).toBe('kb')
    expect(kb.topics).toEqual(['AI/build.md'])
    expect(kb.unmapped).toEqual(['AI/old.md'])
    expect([kb.policy, kb.learningRule, kb.kbIgnored]).toEqual(['AI/README.md', true, true])
    expect(kb.missing).toEqual(['a map row for 1 topic file(s): AI/old.md'])
    // A doc the core names outside AI/ is a topic file, but its folder's other docs want no map row (2026-12-02).
    const docs = survey(await gather(host({
      ...FRAME,
      'AGENTS.md': FRAME['AGENTS.md'].replace('| `AI/build.md` | building |', '| `AI/build.md` | building |\n| `docs/a.md`, `docs/b.md`, `docs/c.md` | the layers |'),
      'docs/a.md': '# A', 'docs/b.md': '# B', 'docs/c.md': '# C', 'docs/plugins.md': '# Plugins',
    })))
    expect(docs.topics).toEqual(['AI/build.md', 'docs/a.md', 'docs/b.md', 'docs/c.md'])
    expect(docs.unmapped).toEqual([])
    expect(docs.missing).toEqual([])
    const bare = survey(await gather(host({ 'AGENTS.md': '# Rules' })))
    expect(bare.missing).toEqual(['a map of topic files in the core', 'the policy (AI/README.md)', 'the learning rule in the core', '`AI/.kb/` in .gitignore'])
  })

  test('the project\'s shape: other tools, manifests, CI, documents, folders; skipped folders left out', async () => {
    const v = survey(await gather(host({
      '.github/copilot-instructions.md': 'x', '.github/workflows/ci.yml': 'x', '.cursor/rules/style.mdc': 'x', 'GEMINI.md': 'x',
      'package.json': '{}', 'src/App/App.csproj': '', 'README.md': '', 'docs/guide.md': '', 'docs/logo.png': '', 'node_modules/x/package.json': '{}',
    })))
    expect(v.otherTools).toEqual(['.cursor/rules/style.mdc', '.github/copilot-instructions.md', 'GEMINI.md'])
    expect(v.manifests).toEqual(['package.json', 'src/App/App.csproj'])
    expect(v.ci).toEqual(['.github/workflows/ci.yml'])
    expect(v.docs).toEqual(['README.md', 'docs/guide.md'])
    expect(v.folders).toEqual([{ name: '.cursor', files: 1 }, { name: '.github', files: 2 }, { name: 'docs', files: 2 }, { name: 'src', files: 1 }])
    expect(v.rootFiles).toBe(3)
  })

  test('as the model reads it: the case, the history\'s size and age, what the frame lacks', async () => {
    const v = survey(await gather(host({ ...FRAME, 'AI/old.md': '# Old' })))
    const text = surveyText(v, { commits: 3, first: '2026-01-02' })
    expect(text).toContain('- **Case:** kb: a knowledge base: a core with a map of topic files.')
    expect(text).toContain('`CLAUDE.md`: 24 B, imports AGENTS.md (keep it exactly as it is).')
    expect(text).toContain('**Version control:** 3 commit(s), the first on 2026-01-02.')
    expect(text).toContain('**The frame lacks:** a map row for 1 topic file(s): AI/old.md.')
    expect(surveyText(survey(await gather(host({ 'a.ts': '' }))), null)).toContain('**Version control:** no history read.')
  })
})

describe('the guard', () => {
  test('the init: a CLAUDE.md\'s text moved word for word into AGENTS.md, the frame written: no error', async () => {
    const before = { 'CLAUDE.md': '# Notes\n\n- Use tabs.\n- Run `npm test`.\n', '.gitignore': 'node_modules/\n', 'src/a.ts': '' }
    const after = { ...FRAME, 'AGENTS.md': FRAME['AGENTS.md'] + '\n# Notes\n\n- Use tabs.\n- Run `npm test`.\n' }
    const g = await guarded(before, after, 'init')
    expect(g.errors).toBe(0)
    expect(g.moved).toBe(3)
    expect(g.changes.map(c => [c.path, c.status])).toEqual([['.gitignore', 'changed'], ['AGENTS.md', 'new'], ['AI/README.md', 'new'], ['AI/build.md', 'new'], ['CLAUDE.md', 'changed']])
    expect(guardText(g, 'init')).toContain('The guard found no error.')
  })

  test('the init: a line replaced or gone, a placeholder left, a topic file unmapped, a file gone: errors', async () => {
    const before = { ...FRAME, 'AI/old.md': '# Old\n\n- {{kept as it was}}\n' }
    const after = { ...FRAME, 'AGENTS.md': FRAME['AGENTS.md'].replace('- A dark theme: nobody asked.', '- A dark theme.') + '\n{{Project name}}\n', 'AI/new.md': '# New' }
    const g = await guarded(before, after, 'init')
    expect(g.findings.filter(f => f.error).map(f => [f.kind, f.file])).toEqual([
      ['removed', 'AGENTS.md'], ['gone', 'AI/old.md'], ['placeholder', 'AGENTS.md'], ['unmapped', 'AI/new.md'],
    ])
    expect(g.findings.find(f => f.kind === 'removed')?.text).toBe('a line that was there is gone: "- A dark theme: nobody asked."')
    expect(guardText(g, 'init')).toContain('**4 error(s): fix them (a line that was there comes back from the backup), then run the guard again, once.**')
  })

  test('the init: the frame\'s parts, each named; a topic file unmapped before is only noted', async () => {
    const before = { 'AGENTS.md': '# P\n', 'AI/x.md': '# X', 'src/a.ts': '' }
    const g = await guarded(before, { ...before, 'AGENTS.md': '# P\n\n- One more rule.\n' }, 'init')
    expect(g.findings.map(f => [f.kind, f.error, f.text])).toEqual([
      ['unmapped', false, 'a topic file the core\'s map does not name (it was so before)'],
      ['frame', true, 'there is no policy'],
      ['frame', true, 'the core has no learning rule (it names AI/.kb/learn-log.md)'],
      ['frame', true, 'AI/.kb/ is not ignored'],
    ])
  })

  test('the learning: a correction is listed for the log; a person\'s decision is an error; a new topic file needs its row', async () => {
    const before = { ...FRAME, 'AI/build.md': FRAME['AI/build.md'] + '- Builds take 2 minutes.\n- No CI cache (decided by the user, 2026-01-02).\n' }
    const corrected = { ...before, 'AI/build.md': before['AI/build.md'].replace('2 minutes', '5 minutes') }
    const g1 = await guarded(before, corrected, 'learn')
    expect(g1.errors).toBe(0)
    expect(g1.findings).toEqual([{ kind: 'correction', error: false, file: 'AI/build.md', text: '"- Builds take 2 minutes.": a correction, so the log must keep this old text' }])
    const g2 = await guarded(before, {
      ...before,
      'AI/build.md': before['AI/build.md'].replace('- No CI cache (decided by the user, 2026-01-02).\n', ''),
      'AGENTS.md': before['AGENTS.md'].replace('- A dark theme: nobody asked.\n', ''),
      'AI/new.md': '# New',
    }, 'learn')
    expect(g2.findings.map(f => [f.kind, f.error, f.file])).toEqual([['person', true, 'AGENTS.md'], ['person', true, 'AI/build.md'], ['unmapped', true, 'AI/new.md']])
    // Nothing written: nothing to say.
    const g3 = await guarded(before, before, 'learn')
    expect([g3.changes, g3.findings]).toEqual([[], []])
    expect(guardText(g3, 'learn')).toContain('Nothing in the knowledge base changed.')
  })

  test('a dead reference counts only on a line the write added; a core over its budget is noted', async () => {
    const before = { ...FRAME, 'AI/build.md': FRAME['AI/build.md'] + '- Old: `AI/gone.md`.\n' }
    const g = await guarded(before, { ...before, 'AI/build.md': before['AI/build.md'] + '- New: `AI/missing.md`.\n', 'AGENTS.md': before['AGENTS.md'] + 'x'.repeat(BUDGET) }, 'learn')
    expect(g.findings.map(f => [f.kind, f.file])).toEqual([['budget', 'CLAUDE.md + AGENTS.md'], ['dead', 'AI/build.md']])
    expect(g.findings[0]?.text).toMatch(/^the core is \d+ B, over its 15360 B size limit: suggest the forge-kb-check skill$/)
    expect(g.findings[1]?.text).toBe('line 5 names `AI/missing.md`, which is not in the project')
  })

  test('the files a write may touch: the core, the CLAUDE.md files, the topic files; the .gitignore for the init only', async () => {
    const s = await gather(host({ ...FRAME, 'CLAUDE.local.md': 'mine', '.claude/CLAUDE.md': 'x', 'AI/sub/deep.md': 'x' }))
    expect(kbPaths(s, 'learn')).toEqual(['.claude/CLAUDE.md', 'AGENTS.md', 'AI/README.md', 'AI/build.md', 'CLAUDE.local.md', 'CLAUDE.md'])
    expect(kbPaths(s, 'init')).toContain('.gitignore')
  })
})

describe('the recorded state\'s headings (M2: a new section at the end of the core)', () => {
  test('headings outside a fence; recorded for the core; a section after the last known one is new at the end', async () => {
    expect(headings('# A\n```\n# not one\n```\n## B  \r\ntext\n')).toEqual(['# A', '## B'])
    const core = '# P\n\n## Rules\n\n- one\n'
    const s = await gather(host({ 'AGENTS.md': core }))
    const state = stateOf(s, ['AGENTS.md'], '2026-11-24T10:00:00Z', 'forge-kb-init')
    expect([state.by, state.headings]).toEqual(['forge-kb-init', { 'AGENTS.md': ['# P', '## Rules'] }])
    const at = async (text: string) => change(await gather(host({ 'AGENTS.md': text, [STATE]: JSON.stringify(state) })))?.appended
    expect(await at(core + '\n## New\n\n- two\n')).toEqual([{ path: 'AGENTS.md', heading: '## New' }])
    expect(await at('# P\n\n## Middle\n\n## Rules\n')).toEqual([])
    expect(await at('# Q\n')).toEqual([])
    // A state written before the headings were recorded: nothing to say.
    expect(change(await gather(host({ 'AGENTS.md': core + '## New\n', [STATE]: JSON.stringify({ stamp: 'x', files: {} }) })))?.appended).toEqual([])
  })

  test('the check\'s report names it beside what changed', async () => {
    const core = '# P\n\n## Rules\n'
    const state = stateOf(await gather(host({ 'AGENTS.md': core })), ['AGENTS.md'], 'x')
    const m = machine(await gather(host({ 'AGENTS.md': core + '\n## New | one\n', [STATE]: JSON.stringify(state) })))
    const r = report(m, check(m, { topics: [], labels: [], repeats: [], stale: [], contradictions: [] }), { title: 'p', at: new Date(2026, 10, 24), mode: 'quick' })
    expect(r.md).toContain(`| Changed since the last recorded state | AGENTS.md ${core.length}→${core.length + 14} B; a new section at the end of the core: ## New \\| one (AGENTS.md) |`)
  })
})

describe('the learning', () => {
  test('the mode, from the policy\'s setting; none where it does not say', () => {
    expect(learnMode('## Learning on your own\n\nAt the end … This project\'s setting is **writes on its own**.\n')).toBe('writes')
    expect(learnMode('This project\'s setting is **proposes first**.')).toBe('proposes')
    expect(learnMode('A policy without the setting.')).toBeUndefined()
    expect(learnMode(undefined)).toBeUndefined()
  })

  const T = (n: number) => `2026-11-24T10:${String(n).padStart(2, '0')}:00Z`
  const J = (o: object) => JSON.stringify(o)
  const TRANSCRIPT = [
    J({ type: 'custom-title', customTitle: 'x' }),
    J({ type: 'user', isMeta: true, timestamp: T(0), message: { content: '<local-command-caveat>caveat</local-command-caveat>' } }),
    J({ type: 'user', timestamp: T(1), message: { content: '<command-name>/clear</command-name>\n<command-message>clear</command-message>\n<command-args></command-args>' } }),
    J({ type: 'user', timestamp: T(2), message: { content: 'Build the parser.<system-reminder>noise</system-reminder>' } }),
    J({ type: 'assistant', timestamp: T(3), cwd: 'C:\\p', message: { id: 'm1', content: [{ type: 'thinking', thinking: 'private' }] } }),
    J({ type: 'assistant', timestamp: T(3), cwd: 'C:\\p', message: { id: 'm1', content: [{ type: 'tool_use', id: 't1', name: 'Read', input: { file_path: 'C:\\p\\src\\a.ts' } }] } }),
    J({ type: 'assistant', timestamp: T(3), cwd: 'C:\\p', message: { id: 'm1', content: [{ type: 'tool_use', id: 't2', name: 'Bash', input: { command: 'npm test\nsecond line' } }] } }),
    J({ type: 'user', timestamp: T(4), message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'the file\'s text' }] } }),
    J({ type: 'user', timestamp: T(4), message: { content: [{ type: 'tool_result', tool_use_id: 't2', is_error: true, content: 'Exit code 1\nboom\nmore' }] } }),
    J({ type: 'assistant', timestamp: T(5), message: { id: 'm2', content: [{ type: 'tool_use', id: 't3', name: 'Agent', input: { description: 'find the grammar', prompt: 'long' } }] } }),
    J({ type: 'user', timestamp: T(6), message: { content: [{ type: 'tool_result', tool_use_id: 't3', content: [{ type: 'text', text: 'It is in src/g.ts.' }] }] } }),
    J({ type: 'assistant', timestamp: T(7), message: { id: 'm3', content: [{ type: 'text', text: 'The parser is fixed.' }] } }),
    J({ type: 'assistant', timestamp: T(7), message: { id: 'm3', content: [{ type: 'text', text: 'The parser is fixed.' }] } }),
    J({ type: 'assistant', isSidechain: true, timestamp: T(7), message: { id: 's', content: [{ type: 'text', text: 'a subagent\'s own line' }] } }),
    J({ type: 'api-request-blob', message: { role: 'user', content: [{ type: 'text', text: '"user" a request\'s copy' }] } }),
    J({ type: 'system', subtype: 'compact_boundary', timestamp: T(8), compactMetadata: { trigger: 'auto' } }),
    J({ type: 'user', isCompactSummary: true, timestamp: T(8), message: { content: 'This session is being continued …' } }),
    J({ type: 'attachment', timestamp: T(9), attachment: { type: 'queued_command', prompt: '<task-notification>\n<task-id>b1</task-id>\n<summary>Monitor event: tests passed</summary>\n</task-notification>' } }),
    J({ type: 'attachment', timestamp: T(9), attachment: { type: 'queued_command', prompt: 'Check the docs too.' } }),
    J({ type: 'assistant', timestamp: T(10), message: { id: 'm4', content: [{ type: 'tool_use', id: 't4', name: 'Agent', input: { description: 'scan the tests', run_in_background: true } }] } }),
    J({ type: 'user', timestamp: T(10), message: { content: [{ type: 'tool_result', tool_use_id: 't4', content: [{ type: 'text', text: 'Async agent launched successfully. agentId: a1' }] }] } }),
    J({ type: 'user', timestamp: T(11), message: { content: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "scan the tests" finished</summary>\n<result>Two tests never run on Windows.</result>\n</task-notification>' } }),
    '{"type":"user", broken',
  ]

  test('a transcript\'s digest: the words, one line a tool call, the errors, the subagents\' answers, the compactions', () => {
    const r = digestReader()
    for (const l of TRANSCRIPT) r.line(l)
    expect(r.done().map(e => [e.ts.slice(14, 16), e.kind, e.text])).toEqual([
      ['01', 'user', '/clear'],
      ['01', 'bound', '/clear'],
      ['02', 'user', 'Build the parser.'],
      ['03', 'tool', 'Read: src/a.ts'],
      ['03', 'tool', 'Bash: npm test'],
      ['04', 'error', 'Bash: Exit code 1 boom'],
      ['05', 'tool', 'Agent: find the grammar'],
      ['06', 'agent', 'It is in src/g.ts.'],
      ['07', 'assistant', 'The parser is fixed.'],
      ['08', 'bound', 'compaction (auto)'],
      ['09', 'note', 'notification: Monitor event: tests passed'],
      ['09', 'user', 'Check the docs too.'],
      ['10', 'tool', 'Agent: scan the tests'],
      ['11', 'note', 'notification: Agent "scan the tests" finished'],
      ['11', 'agent', 'Two tests never run on Windows.'],
    ])
    expect(bareText('a<system-reminder>\nx\n</system-reminder> b')).toBe('a b')
    expect(toolLine('Grep', { pattern: 'foo', path: 'C:\\p\\src' }, 'C:\\p')).toBe('Grep: foo in src')
    expect(toolLine('TaskStop', {}, undefined)).toBe('TaskStop')
    expect(toolLine('Bash', { command: 'x'.repeat(300) }, undefined)).toHaveLength(160)
  })

  test('what is left to read: up to the last compaction for the session in progress, after the last harvest; a past one whole', () => {
    const r = digestReader()
    for (const l of TRANSCRIPT) r.line(l)
    const all = r.done()
    const now = window(all, { whole: false })
    expect([now.entries.length, now.bounds, now.from, now.to, now.last]).toEqual([9, 2, T(1), T(7), T(11)])
    expect(window(all, { after: T(3), whole: false }).entries.map(e => e.kind)).toEqual(['error', 'tool', 'agent', 'assistant'])
    expect(window(all, { whole: true }).entries).toHaveLength(15)
    expect(window(all, { after: T(11), whole: true }).entries).toEqual([])
    expect(window([], { whole: false })).toEqual({ entries: [], from: null, to: null, bounds: 0, last: null })
  })

  test('the digest\'s parts: a day\'s heading, an entry never split, each part under its size', () => {
    const r = digestReader()
    for (const l of TRANSCRIPT) r.line(l)
    const entries = window(r.done(), { whole: true }).entries
    const one = digestParts(entries)
    expect(one).toHaveLength(1)
    expect(one[0]?.split('\n').slice(0, 5)).toEqual(['## 2026-11-24 (UTC)', '[10:01] user: /clear', '——— /clear ———', '[10:02] user: Build the parser.', '  → Read: src/a.ts'])
    const parts = digestParts(entries, 120)
    expect(parts.length).toBeGreaterThan(2)
    for (const p of parts) expect(p.startsWith('## 2026-11-24 (UTC)\n')).toBe(true)
    expect(parts.join('\n').split('\n').filter(l => !l.startsWith('## '))).toEqual(one[0]!.split('\n').slice(1))
  })

  test('the harvest\'s mark: per session, the others kept; none where the file is missing or broken', () => {
    const a = withMark(undefined, 's1', T(5), T(6))
    const b = withMark(a, 's2', T(7), T(8))
    expect([markOf(b, 's1'), markOf(b, 's2'), markOf(b, 's3'), markOf('{ broken', 's1'), markOf(undefined, 's1')]).toEqual([T(5), T(7), null, null, null])
  })
})
