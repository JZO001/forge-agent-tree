// Rule evidence (plan 33 §7): the learning's detectors, taken only on evidence, counted in the check's report, and the
// entries the person removed, never added again.
import { describe, expect, test } from 'claude-code/testing'

import { check, machine, report } from '../hooks/kb/check'
import { gather } from '../hooks/kb/files'
import type { Host } from '../hooks/kb/files'
import {
  EVIDENCE_MIN,
  MIN_CITES,
  OUTPUT_CHARS,
  REGEX_MAX,
  admit,
  detectorsOf,
  forgotten,
  loggedEntries,
  regexProblem,
  ruleEvidence,
  ruleFindings,
  rulesSection,
  rulesSummary,
  seenIn,
  shellReader,
} from '../hooks/kb/detectors'
import type { Detector, ShellSession } from '../hooks/kb/detectors'
import { forgottenOf, withForgotten } from '../hooks/kb/learn'

const host = (files: Record<string, string>): Host => ({
  read: async path => files[path],
  list: async dir => {
    const prefix = dir ? dir + '/' : ''
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(files)) {
      if (!p.startsWith(prefix)) continue
      const rest = p.slice(prefix.length)
      const i = rest.indexOf('/')
      names.set(i < 0 ? rest : rest.slice(0, i), i < 0 ? 'file' : 'dir')
    }
    return [...names].map(([name, kind]) => ({ name, kind }))
  },
})

const RULE = 'Run the tests with `python -m pytest`: `pytest` alone is not on PATH here.'
const FILES = new Map([['AI/testing.md', `# Testing\n\n- ${RULE}\n`]])
const day = (d: number) => new Date(Date.UTC(2026, 10, 1 + d, 10)).toISOString()
/** A session that ran pytest the right way (it passed), or the old way (it failed, or it worked: the rule broken). */
const run = (i: number, how: 'module' | 'missing' | 'bare-ok' | 'other', entrypoint = 'cli'): ShellSession => ({
  id: `s${i}`,
  entrypoint,
  start: day(i),
  calls:
    how === 'module'
      ? [{ command: 'python -m pytest -q', output: '12 passed in 0.4s' }]
      : how === 'missing'
        ? [{ command: 'pytest -q', output: 'bash: pytest: command not found' }]
        : how === 'bare-ok'
          ? [{ command: 'pytest -q', output: '12 passed in 0.3s' }]
          : [{ command: 'git status', output: 'clean' }],
})
const PROPOSED = { id: 'pytest-via-python', file: 'AI/testing.md', quote: 'Run the tests with `python -m pytest`', scope: '\\bpytest\\b', confirm: 'python -m pytest[^\\n]*\\n[\\s\\S]*passed', contradict: '^pytest[^\\n]*\\n[\\s\\S]*passed' }

describe('rule evidence: the detectors (plan 33 §7)', () => {
  test('a pattern: compiles, at most 200 characters, no repeated group with a repeat inside', () => {
    expect(regexProblem('\\bpytest\\b')).toBeUndefined()
    expect(regexProblem('(a+)+$')).toMatch(/for ever/)
    expect(regexProblem('(\\w+\\s?)*x')).toMatch(/for ever/)
    expect(regexProblem('(a{2,})+')).toMatch(/for ever/)
    expect(regexProblem('x'.repeat(REGEX_MAX + 1))).toMatch(/longer than 200/)
    expect(regexProblem('(unclosed')).toMatch(/does not compile/)
    expect(regexProblem('')).toBe('missing')
    expect(regexProblem(undefined)).toBe('missing')
  })

  test('a transcript’s shell commands with their output, the main thread only, the output cut', () => {
    const r = shellReader()
    const L = (o: unknown) => r.line(JSON.stringify(o))
    L({ type: 'user', entrypoint: 'cli', timestamp: day(0), message: { content: 'go' } })
    L({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'pytest -q' } }, { type: 'tool_use', id: 't2', name: 'Read', input: { file_path: 'x' } }] } })
    L({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'x'.repeat(OUTPUT_CHARS + 50) }] } })
    L({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't3', name: 'PowerShell', input: { command: 'Get-Item a' } }] } })
    L({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't3', content: [{ type: 'text', text: 'ok' }] }] } })
    L({ type: 'assistant', isSidechain: true, message: { content: [{ type: 'tool_use', id: 't4', name: 'Bash', input: { command: 'agent' } }] } })
    const s = r.done()
    expect(s.entrypoint).toBe('cli')
    expect(s.start).toBe(day(0))
    expect(s.calls.map(c => c.command)).toEqual(['pytest -q', 'Get-Item a'])
    expect(s.calls[0]!.output.length).toBe(OUTPUT_CHARS)
    expect(s.calls[1]!.output).toBe('ok')
  })

  test('a detector over a session: the rule came up, held, was contradicted; one that takes too long is left', () => {
    expect(seenIn(PROPOSED, run(0, 'module').calls)).toEqual({ relevant: true, confirmed: true, contradicted: false, slow: false })
    expect(seenIn(PROPOSED, run(0, 'bare-ok').calls)).toEqual({ relevant: true, confirmed: false, contradicted: true, slow: false })
    expect(seenIn(PROPOSED, run(0, 'other').calls)).toEqual({ relevant: false, confirmed: false, contradicted: false, slow: false })
    let t = 0
    expect(seenIn(PROPOSED, [...run(0, 'other').calls, ...run(1, 'module').calls], 5, () => (t += 10)).slow).toBe(true)
  })

  test('taken on evidence: its confirm held in at least 2 sessions, which the script names (never the model)', () => {
    const sessions = [run(0, 'module'), run(1, 'missing'), run(2, 'module', 'sdk-cli'), run(3, 'other')]
    const r = admit({ detectors: [PROPOSED] }, sessions, [], FILES, day(9))
    expect(r.errors).toEqual([])
    expect(r.accepted).toEqual(['pytest-via-python'])
    expect(r.detectors[0]).toMatchObject({ id: 'pytest-via-python', file: 'AI/testing.md', added: day(9) })
    expect([...r.detectors[0]!.cites].sort()).toEqual(['s0', 's2'])
    expect(MIN_CITES).toBe(2)
    // the newest five kept
    const many = admit({ detectors: [PROPOSED] }, Array.from({ length: 8 }, (_, i) => run(i, 'module')), [], FILES, day(9))
    expect(many.detectors[0]!.cites).toEqual(['s7', 's6', 's5', 's4', 's3'])
    // in one session only: left out, with why
    const one = admit({ detectors: [PROPOSED] }, [run(0, 'module'), run(1, 'missing')], [], FILES, day(9))
    expect(one.accepted).toEqual([])
    expect(one.rejected[0]!.why).toMatch(/held in 1 of the newest 2 session\(s\); it needs 2/)
    // the cites a model wrote are not read
    const made = admit({ detectors: [{ ...PROPOSED, cites: ['s7', 's8'] }] }, [run(0, 'module')], [], FILES, day(9))
    expect(made.accepted).toEqual([])
  })

  test('its rule must stand in the knowledge base; its patterns must pass; a form error changes nothing', () => {
    const sessions = [run(0, 'module'), run(1, 'module')]
    const why = (p: Record<string, string>) => admit({ detectors: [p] }, sessions, [], FILES, day(9)).rejected[0]?.why
    expect(why({ ...PROPOSED, file: 'AI/nowhere.md' })).toMatch(/not a file of the knowledge base/)
    expect(why({ ...PROPOSED, quote: 'A rule that is not there' })).toMatch(/does not stand in AI\/testing\.md/)
    expect(why({ ...PROPOSED, quote: 'x'.repeat(81) })).toMatch(/at most 80/)
    expect(why({ ...PROPOSED, scope: '(a+)+' })).toMatch(/^scope: .*for ever/)
    expect(why({ ...PROPOSED, contradict: '(x' })).toMatch(/^contradict: does not compile/)
    expect(why({ ...PROPOSED, id: 'Bad Id' })).toMatch(/lowercase letters/)
    const bad = admit({ nope: [] }, sessions, [], FILES, day(9))
    expect(bad.errors).toEqual(['the answer is not { "detectors": [ ... ] }'])
    expect(admit({ detectors: [{ id: 'x' }] }, sessions, [], FILES, day(9)).errors[0]).toMatch(/detectors\[0\]\.file is not a string/)
  })

  test('one taken may change only its contradict: a fix can only take a rule out of the evidence', () => {
    const sessions = [run(0, 'module'), run(1, 'module')]
    const first = admit({ detectors: [PROPOSED] }, sessions, [], FILES, day(9)).detectors
    const fixed = admit({ detectors: [{ ...PROPOSED, contradict: 'pytest: command found' }] }, sessions, first, FILES, day(10))
    expect(fixed.accepted).toEqual(['pytest-via-python'])
    expect(fixed.detectors[0]!.contradict).toBe('pytest: command found')
    expect(fixed.detectors[0]!.added).toBe(day(9))
    const changed = admit({ detectors: [{ ...PROPOSED, confirm: '.' }] }, sessions, first, FILES, day(10))
    expect(changed.rejected[0]!.why).toMatch(/may change only its contradict/)
    expect(changed.detectors).toEqual(first)
    // the file's form: a bad entry is left out
    expect(detectorsOf(JSON.stringify({ detectors: [...first, { id: 'y', scope: '(a+)+', confirm: 'x' }] })).map(d => d.id)).toEqual(['pytest-via-python'])
    expect(detectorsOf('not json')).toEqual([])
  })
})

describe('rule evidence: the check’s part (plan 33 §7)', () => {
  const D: Detector = { ...PROPOSED, quote: 'Run the tests with `python -m pytest`', cites: ['s0', 's1'], added: day(0) }

  test('over the newest interactive sessions: came up, held, contradicted, the last of each; a finding from 10 sessions', () => {
    const sessions = [...Array.from({ length: 9 }, (_, i) => run(i, 'module')), run(9, 'bare-ok'), run(10, 'other'), run(11, 'bare-ok', 'sdk-cli')]
    const r = ruleEvidence([D], sessions)
    expect(r.sessions).toBe(11)
    expect(r.rows[0]).toMatchObject({ watched: 10, confirmed: 9, contradicted: 1, lastConfirmed: day(8), lastContradicted: day(9) })
    expect(ruleFindings(r)).toEqual([`"Run the tests with \`python -m pytest\`" (AI/testing.md): contradicted in a session of ${day(9).slice(0, 10)}, not held since: it may be out of date`])
    expect(rulesSummary(r)).toEqual({ watched: 1, contradicted: 1 })
    // held again since: no finding
    const later = ruleEvidence([D], [...sessions, run(12, 'module')])
    expect(ruleFindings(later)).toEqual([])
    // fewer than 10 sessions: listed, no finding
    const few = ruleEvidence([D], [run(0, 'module'), run(1, 'bare-ok')])
    expect(ruleFindings(few)).toEqual([])
    expect(rulesSummary(few)).toEqual({ watched: 1, contradicted: 0 })
    expect(EVIDENCE_MIN).toBe(10)
  })

  test('the report’s section: the table, the rules that never came up, too few sessions; none without detectors', () => {
    const md = rulesSection(ruleEvidence([D, { ...D, id: 'never-seen', scope: 'cargo' }], [run(0, 'module'), run(1, 'module')])).join('\n')
    expect(md).toContain('## Rule evidence')
    expect(md).toContain('| Run the tests with `python -m pytest` | `AI/testing.md` | 2 | 2 | 0 | – |')
    expect(md).toContain('Never came up: `never-seen`.')
    expect(md).toContain('Too few sessions (fewer than 10) to call a rule contradicted.')
    expect(md).toContain('Listed only: the verdict does not depend on it.')
    expect(rulesSection(undefined)).toEqual([])
    expect(rulesSection(ruleEvidence([], []))).toEqual([])
    expect(rulesSection(ruleEvidence([D], [])).join('\n')).toMatch(/no interactive session of this project is recorded/)
  })

  test('in the check’s report and its summary for the pane; not in the verdict', async () => {
    const files = { 'AGENTS.md': '# P\n\nA rule of the core.\n' }
    const m = machine(await gather(host(files)))
    const answer = { topics: [], labels: [{ from: 1, to: 9999, topic: 'core' }], repeats: [], stale: [], contradictions: [] }
    const rules = ruleEvidence([D], Array.from({ length: 10 }, (_, i) => run(i, i === 9 ? 'bare-ok' : 'module')))
    const withRules = report(m, check(m, answer), { title: 'demo', at: new Date(2026, 10, 25, 12, 0), mode: 'quick', rules })
    const without = report(m, check(m, answer), { title: 'demo', at: new Date(2026, 10, 25, 12, 0), mode: 'quick' })
    expect(withRules.md).toContain('## Rule evidence')
    expect(withRules.summary.rules).toEqual({ watched: 1, contradicted: 1 })
    expect(without.summary.rules).toBeUndefined()
    expect(withRules.verdict).toEqual(without.verdict)
  })
})

describe('rule evidence: the entries the person removed (plan 33 §7)', () => {
  const LOG = [
    '## 2026-11-20 10:00: tests',
    `- added to AI/testing.md: "${RULE}" Measured: \`pytest\` printed command not found.`,
    '- added to AI/build.md: "A clean build takes 2 minutes." Measured.',
    '- added to AI/build.md: "Builds go through make." Read: the Makefile.',
    '- corrected in AI/build.md: "A clean build takes 2 minutes." → "A clean build takes 5 minutes." Measured.',
    '- added to AI/deploy.md: "Deploys need the VPN." Read.',
  ].join('\n')

  test('the log’s entries: what was added where, and the old texts corrected', () => {
    const e = loggedEntries(LOG)
    expect(e.added.map(a => a.file)).toEqual(['AI/testing.md', 'AI/build.md', 'AI/build.md', 'AI/deploy.md'])
    expect(e.corrected).toEqual(['A clean build takes 2 minutes.'])
  })

  test('removed: in no file, not corrected, not moved or rewritten by the optimizer; earlier ones stay', () => {
    // the rule stands (in bold, another case); the corrected one is no removal; the optimizer rewrote the make one
    const texts = [`# Testing\n\n- **${RULE.toUpperCase()}**\n`, '# Build\n\n- A clean build takes 5 minutes.\n']
    const opt = '{"edits":[{"old":"Builds go through make.","new":"Builds go through `make all`."}]}'
    expect(forgotten(LOG, texts, opt)).toEqual(['Deploys need the VPN.'])
    expect(forgotten(LOG, texts, '')).toEqual(['Builds go through make.', 'Deploys need the VPN.'])
    expect(forgotten(LOG, texts, opt, ['Something older.'])).toEqual(['Something older.', 'Deploys need the VPN.'])
    expect(forgotten('', texts, opt)).toEqual([])
  })

  test('kept in learn-state.json beside the harvest’s marks', () => {
    const raw = JSON.stringify({ sessions: { a: { upto: 'x', at: 'y' } } })
    const next = withForgotten(raw, ['Deploys need the VPN.'])
    expect(forgottenOf(next)).toEqual(['Deploys need the VPN.'])
    expect(JSON.parse(next).sessions.a.upto).toBe('x')
    expect(forgottenOf(undefined)).toEqual([])
    expect(forgottenOf('not json')).toEqual([])
  })
})
