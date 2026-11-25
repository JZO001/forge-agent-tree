// The knowledge base's size limits (plan 28): a line of the project's policy, read and set; the check measures against
// it; the guard and the survey know it.
import { describe, expect, test } from 'claude-code/testing'

import { check, machine, report } from '../hooks/kb/check'
import { gather } from '../hooks/kb/files'
import type { Host } from '../hooks/kb/files'
import { guard } from '../hooks/kb/guard'
import { DEFAULT_LIMITS, LIMIT_BOUNDS, LIMIT_STEP, limitsOf, proposedLimit, withLimits } from '../hooks/kb/limits'
import { BUDGET, TOPIC_BUDGET } from '../hooks/kb/measure'
import { surveyOf } from '../hooks/kb/survey'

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

const LINE = "- **Mind the size limits:** This project's size limits are **15 KB** for the core and **25 KB** for a topic file. The core is `AGENTS.md`.\n"

describe('the size limits’ line (plan 28)', () => {
  test('read from the policy; the defaults without the line, in another language, or with no policy', () => {
    expect(limitsOf(`# P\n\n${LINE}`)).toEqual({ core: 15 * 1024, topic: 25 * 1024, set: true })
    expect(limitsOf(LINE.replace('**15 KB**', '**20 KB**').replace('**25 KB**', '**40 KB**'))).toEqual({ core: 20 * 1024, topic: 40 * 1024, set: true })
    expect(limitsOf('# P\n\nNo limits here.\n')).toEqual(DEFAULT_LIMITS)
    expect(limitsOf('A projekt méretkorlátja **15 KB**.')).toEqual(DEFAULT_LIMITS)
    expect(limitsOf(undefined)).toEqual(DEFAULT_LIMITS)
    expect(DEFAULT_LIMITS).toEqual({ core: BUDGET, topic: TOPIC_BUDGET, set: false })
  })

  test('set: only the two numbers of the line change; a policy without it is not written', () => {
    const policy = `# P\n\n${LINE}\n## Learning\n`
    const next = withLimits(policy, 20, 30)!
    expect(next).toBe(policy.replace('**15 KB** for the core', '**20 KB** for the core').replace('**25 KB** for a topic file', '**30 KB** for a topic file'))
    expect(limitsOf(next)).toEqual({ core: 20 * 1024, topic: 30 * 1024, set: true })
    expect(withLimits('# P\n', 20, 30)).toBeUndefined()
  })

  test('the proposed size limit: the size and a tenth more, rounded up to the next 5 KB', () => {
    expect(proposedLimit(15.5 * 1024)).toBe(20)
    expect(proposedLimit(18.5 * 1024)).toBe(25)
    expect(proposedLimit(13 * 1024)).toBe(15)
    expect(proposedLimit(100)).toBe(LIMIT_BOUNDS.core.min)
    expect(LIMIT_STEP).toBe(5)
  })

  test('the check measures against the project’s own limits; its report says "size limit", never "budget"', async () => {
    const core = '# P\n\n' + 'Every task needs this line of the core.\n'.repeat(420)
    const files = { 'AGENTS.md': core, 'AI/README.md': `# Policy\n\n${LINE.replace('**15 KB**', '**20 KB**')}` }
    const s = await gather(host(files))
    const m = machine(s, limitsOf(files['AI/README.md']))
    expect(m.limits.core).toBe(20 * 1024)
    expect(m.size.times).toBe(m.size.bytes / (20 * 1024))
    const r = report(m, check(m, { topics: [], labels: [{ from: 1, to: 9999, topic: 'core' }], repeats: [], stale: [], contradictions: [] }), { title: 'demo', at: new Date(2026, 10, 25, 12, 0), mode: 'quick' })
    expect(r.md).toContain("the 20 KB size limit, this project's own")
    expect(r.md.toLowerCase()).not.toContain('budget')
  })

  test('the guard notes a core over the project’s own size limit, not the default’s', async () => {
    const big = '# P\n\n' + 'A rule of the core.\n'.repeat(900)
    const before = new Map([['AGENTS.md', '# P\n']])
    const policy = `# Policy\n\n${LINE.replace('**15 KB**', '**30 KB**')}`
    const after = await gather(host({ 'AGENTS.md': big, 'AI/README.md': policy }))
    const texts = new Map([['AGENTS.md', big], ['AI/README.md', policy]])
    expect(guard(before, after, texts, 'learn').findings.some(f => f.kind === 'budget')).toBe(false)
    const tight = new Map([['AGENTS.md', big], ['AI/README.md', policy.replace('**30 KB**', '**10 KB**')]])
    const note = guard(before, after, tight, 'learn').findings.find(f => f.kind === 'budget')
    expect(note?.text).toMatch(/over its 10240 B size limit/)
  })

  test('the survey lists a policy without the line among what the frame lacks', async () => {
    const files = { 'CLAUDE.md': '@AGENTS.md\n', 'AGENTS.md': '# P\n\n| `AI/a.md` | a |\n\nThe policy: `AI/README.md`. Log in `AI/.kb/learn-log.md`.\n', 'AI/a.md': '# A\n', 'AI/README.md': '# Policy\n', '.gitignore': 'AI/.kb/\n' }
    const without = (await surveyOf(host(files))).survey
    expect(without.limitsLine).toBe(false)
    expect(without.missing.some(m => m.includes('size limits'))).toBe(true)
    const withIt = (await surveyOf(host({ ...files, 'AI/README.md': `# Policy\n\n${LINE}` }))).survey
    expect(withIt.limitsLine).toBe(true)
    expect(withIt.missing.some(m => m.includes('size limits'))).toBe(false)
  })
})
