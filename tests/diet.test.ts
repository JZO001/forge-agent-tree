import { describe, expect, test } from 'claude-code/testing'

import { callReader, ERROR_CHARS } from '../hooks/diet/calls'
import { SCAN_SESSIONS, foldLedger, readLines, scanProject, usesOf } from '../hooks/diet/scan'
import type { DietEntry, DietHost, SessionRecord } from '../hooks/diet/scan'
import type { Call } from '../hooks/diet/calls'
import {
  BLOCK_HEAD, MAX_FACTS, PROPOSE_AT, factBlock, factText, foldSession, inKnowledge, lintOk, sessionEvidence, usable,
} from '../hooks/diet/facts'
import type { FactRecord } from '../hooks/diet/facts'
import { REPEAT_MIN, USUAL_MIN_TURNS, draftFor, episodes, markOf, pushMark, readLoop, usualTurn } from '../hooks/diet/loops'
import type { Mark } from '../hooks/diet/loops'
import {
  body, envVarOf, errorClass, exitCodeOf, formOf, hostsOf, intentOf, isQuietExit, isRefusal, minimalForm, missingProgram, segments,
  setsVars, signature,
} from '../hooks/diet/shell'
import { HIGH_RISK, MIN_DAYS, MIN_MEASURE, MIN_SESSIONS, PROTECTED, emptyUse, enoughFor, leftOutNames, withGivenBack, lineTokens, loadedOf, measure, serverKey, sessionUse, unused, useOf, useReader, weeklyOf } from '../hooks/diet/tools'
import type { FileUse, SessionUse } from '../hooks/diet/tools'

const bash = (command: string, error?: string): Call => ({ ts: '', tool: 'Bash', input: { command }, isError: error !== undefined, text: error ?? '' })
const ps = (command: string, error?: string): Call => ({ ts: '', tool: 'PowerShell', input: { command }, isError: error !== undefined, text: error ?? '' })

describe('diet: shell', () => {
  test('segments split outside quotes and drop heredoc bodies', () => {
    expect(segments('cd x && python -m pytest tests/ | tail -5; echo done')).toEqual(['cd x', 'python -m pytest tests/', 'tail -5', 'echo done'])
    expect(segments('echo "a && b" && ls')).toEqual(['echo "a && b"', 'ls'])
    expect(segments("cat > f <<'EOF'\nrm -rf / && x\nEOF\nnode f")).toEqual(['cat > f', 'node f'])
  })

  test('the form keeps the program and two words, never a path, a value or a quoted text', () => {
    expect(formOf('python -m pytest tests/x.py -k y')).toBe('python -m pytest')
    expect(formOf('PYTHONIOENCODING=utf-8 python -I x.py')).toBe('python -I')
    expect(formOf('./venv/bin/python -m pytest')).toBeNull()
    expect(formOf('npm test -- --watch')).toBe('npm test')
    expect(formOf('curl -H "Authorization: Bearer s3cret" https://a.example')).toBe('curl -H')
    expect(formOf("$env:FOO = 'x'")).toBeNull()
    expect(formOf('git commit -m "a message"')).toBe('git commit -m')
    expect(formOf('python.exe main.py')).toBe('python')
    expect(body('sudo TOKEN=x make build')).toEqual(['make', 'build'])
  })

  test('two spellings of one tool share their key; the minimal form cuts to the tool', () => {
    expect(intentOf('pytest').key).toBe('test:pytest')
    expect(intentOf('python -m pytest').key).toBe('test:pytest')
    expect(intentOf('uv run pytest').key).toBe('test:pytest')
    expect(intentOf('npx tsc').key).toBe('build:tsc')
    expect(intentOf('tsc').key).toBe('build:tsc')
    expect(intentOf('py -3').key).toBe('interpreter:python')
    expect(intentOf('npm run build').key).toBe('build:npm:build')
    expect(intentOf('python -m pip').key).toBe('package:pip')
    expect(intentOf('pip3 install').key).toBe('package:pip')
    expect(intentOf('curl -s').intent).toBe('fetch')
    expect(minimalForm('npx tsc --noEmit')).toBe('npx tsc')
    expect(minimalForm('python -m pytest')).toBe('python -m pytest')
    expect(minimalForm('python -X utf8')).toBe('python')
  })

  test('error classes, Windows shells included', () => {
    expect(errorClass('bash: pytest: command not found')).toBe('command_missing')
    expect(errorClass("head : The term 'head' is not recognized as the name of a cmdlet, function")).toBe('command_missing')
    expect(errorClass("'pytest' is not recognized as an internal or external command,")).toBe('command_missing')
    expect(errorClass("ModuleNotFoundError: No module named 'yaml'")).toBe('module_missing')
    expect(errorClass("The token '&&' is not a valid statement separator in this version.")).toBe('shell_syntax')
    expect(errorClass('error: unknown file C:/Program Files/Git/forge-kb-check')).toBe('path_conversion')
    expect(errorClass("KeyError: 'API_TOKEN'")).toBe('env_var')
    expect(errorClass('curl: (6) Could not resolve host: example.com')).toBe('network')
    expect(errorClass('AssertionError: 1 != 2')).toBe('other')
  })

  test('the missing program, the variable, the hosts and the exit code', () => {
    expect(missingProgram('bash: pytest: command not found')).toBe('pytest')
    expect(missingProgram('/usr/bin/bash: line 1: rg: command not found')).toBe('rg')
    expect(missingProgram("head : The term 'head' is not recognized as the name of a cmdlet")).toBe('head')
    expect(missingProgram("'pytest' is not recognized as an internal or external command,")).toBe('pytest')
    expect(missingProgram('sh: 1: jq: not found')).toBe('jq')
    expect(missingProgram('npm error: not found: lodash@9')).toBeNull()
    expect(envVarOf("KeyError: 'API_TOKEN'")).toBe('API_TOKEN')
    expect(envVarOf('DATABASE_URL is not set')).toBe('DATABASE_URL')
    expect(envVarOf('the value is not set')).toBeNull()
    expect(hostsOf('curl https://Example.com:8080/x && wget http://a.b.org/y')).toEqual(['example.com', 'a.b.org'])
    expect(exitCodeOf('Exit code 2\nboom')).toBe(2)
    expect(setsVars('API_TOKEN=x DEBUG=1 python app.py')).toEqual(['API_TOKEN', 'DEBUG'])
    expect(setsVars("$env:API_TOKEN = 'x'")).toEqual(['API_TOKEN'])
  })

  test('a refusal or an interrupt is no failure; neither is a search that found nothing', () => {
    for (const t of [
      "The user doesn't want to proceed with this tool use. The tool use was rejected",
      'Permission for this tool use was denied. The tool use was rejected (eg. if it was a file edit',
      'This command requires approval',
      'This Bash command contains multiple operations. The following part requires approval: rm x',
      "A variable in this command can't be checked before it runs",
      '[Request interrupted by user for tool use]',
    ]) expect(isRefusal(t)).toBe(true)
    expect(isRefusal('Exit code 1\nboom')).toBe(false)
    expect(isQuietExit('grep -n foo src/x.ts', 'Exit code 1')).toBe(true)
    expect(isQuietExit('cd a && rg foo', 'Exit code 1\n')).toBe(true)
    expect(isQuietExit('grep -n foo missing.ts', 'Exit code 2\ngrep: missing.ts: No such file')).toBe(false)
    expect(isQuietExit('python x.py', 'Exit code 1')).toBe(false)
  })

  test('a signature masks paths, numbers and addresses', () => {
    const a = signature('Exit code 1\nFAILED tests/test_a.py::test_x - AssertionError: 3 != 4 at C:\\src\\a.py line 12')
    const b = signature('Exit code 1\nFAILED tests/test_a.py::test_x - AssertionError: 5 != 6 at C:\\src\\b.py line 99')
    expect(a).toBe(b)
    expect(a).not.toContain('12')
    expect(signature('Error at 0xdeadbeef in /usr/lib/x.so')).toBe('Error at <hex> in <path>')
    // A traceback tells its error last; two different ones do not match.
    const tb = (err: string) => `Exit code 1\nTraceback (most recent call last):\n  File "C:\\a.py", line 3, in <module>\n    main()\n${err}`
    expect(signature(tb("KeyError: 'x'"))).toBe("KeyError: 'x'")
    expect(signature(tb('ValueError: bad'))).not.toBe(signature(tb("KeyError: 'x'")))
    expect(signature('### Error\nTimeout 5000ms exceeded.')).toBe('### Error Timeout Nms exceeded.')
  })
})

describe('diet: loops', () => {
  const fail = (sig = 'Exit code 1\nAssertionError: boom') => markOf('Bash', { command: 'npm test' }, true, sig)
  const edit = (file: string) => markOf('Edit', { file_path: `C:\\src\\${file}` }, false, '')

  test('a mark: refusals and quiet exits are no failures; an edit names its file', () => {
    expect(markOf('Bash', { command: 'rm x' }, true, "The user doesn't want to proceed with this tool use.").failed).toBe(false)
    expect(markOf('Bash', { command: 'grep foo a' }, true, 'Exit code 1').failed).toBe(false)
    const m = fail()
    expect(m.failed).toBe(true)
    expect(m.sig).toBe('Bash: AssertionError: boom')
    expect(edit('a.ts')).toEqual({ failed: false, file: 'a.ts' })
    expect(markOf('Edit', { file_path: 'a.ts' }, true, 'String to replace not found in file.').file).toBeUndefined()
  })

  test('the same failure REPEAT_MIN times is a repeat', () => {
    let w: Mark[] = []
    for (let i = 0; i < REPEAT_MIN - 1; i++) w = pushMark(w, fail())
    expect(readLoop(w).level).toBe('none')
    w = pushMark(w, fail())
    const r = readLoop(w)
    expect(r.level).toBe('repeat')
    expect(r.repeat).toBe(REPEAT_MIN)
  })

  test('churn, errors and repeats together look stuck; changing failures do not', () => {
    let w: Mark[] = []
    for (let i = 0; i < 14; i++) w = pushMark(w, i % 2 ? edit('a.ts') : markOf('Read', { file_path: 'b.ts' }, false, ''))
    for (let i = 0; i < 6; i++) w = pushMark(w, fail())
    expect(readLoop(w).level).toBe('stuck')
    let v: Mark[] = []
    for (let i = 0; i < 14; i++) v = pushMark(v, i % 2 ? edit('a.ts') : markOf('Read', { file_path: 'b.ts' }, false, ''))
    for (let i = 0; i < 6; i++) v = pushMark(v, fail(`Exit code 1\nAssertionError: case ${'abcdef'[i]}`))
    expect(readLoop(v).level).toBe('none')
  })

  test('a main turn far past its usual length with a repeat looks stuck', () => {
    const w = [fail(), fail(), fail()]
    expect(readLoop(w, { turnCalls: 30, usual: 10 }).level).toBe('stuck')
    expect(readLoop(w, { turnCalls: 20, usual: 10 }).level).toBe('repeat')
  })

  test('the window slides', () => {
    let w: Mark[] = []
    for (let i = 0; i < 45; i++) w = pushMark(w, { failed: false })
    expect(w.length).toBe(40)
  })

  test('the usual turn needs USUAL_MIN_TURNS finished turns', () => {
    const turns = Array.from({ length: USUAL_MIN_TURNS - 1 }, (_, i) => ({ calls: i + 1, interrupted: false }))
    expect(usualTurn(turns)).toBeUndefined()
    const more = [...turns, { calls: 30, interrupted: false }, { calls: 500, interrupted: true }]
    expect(usualTurn(more)).toBe(27)
  })

  test('episodes count each rise once', () => {
    const marks = [fail(), fail(), fail(), fail(), ...Array.from({ length: 40 }, () => ({ failed: false })), fail(), fail(), fail()]
    expect(episodes(marks)).toEqual({ repeat: 2, stuck: 0 })
  })

  test('the draft mirrors the steps and never asks the agent to stop', () => {
    const d = draftFor({ level: 'stuck', repeat: 6, calls: 30, errors: 8, files: 1, busiest: 'x\u202e.ts', busiestEdits: 5 })
    expect(d).toContain('`x.ts` 5 times')
    expect(d).toContain('6 times')
    expect(/\bstop\b/i.test(d)).toBe(false)
    expect(draftFor({ level: 'repeat', repeat: 3, calls: 3, errors: 3, files: 0, busiestEdits: 0 })).toContain('the same failure has come back 3 times')
  })
})

describe('diet: learned facts', () => {
  test('a missing runner and the spelling that works make a repair', () => {
    const ev = sessionEvidence([bash('pytest -q', 'Exit code 127\nbash: pytest: command not found'), bash('python -m pytest -q')])
    expect(ev.confirms.map(c => c.key)).toEqual(['repair:pytest=>python -m pytest'])
    expect(ev.confirms[0]!.params).toEqual({ failing: 'pytest', working: 'python -m pytest', error: 'command_missing', key: 'test:pytest' })
  })

  test('a tool missing with no way round it is absent; a refusal is nothing', () => {
    const ev = sessionEvidence([bash('rg foo src', 'Exit code 127\n/usr/bin/bash: line 1: rg: command not found'), bash('grep -rn foo src')])
    expect(ev.confirms.map(c => c.key)).toEqual(['absent:rg'])
    expect(sessionEvidence([bash('pytest', "The user doesn't want to proceed with this tool use.")]).confirms).toEqual([])
  })

  test('Windows: a Bash tool in PowerShell, && in Windows PowerShell, Git Bash path conversion', () => {
    const a = sessionEvidence([ps('Get-ChildItem | head -5', "head : The term 'head' is not recognized as the name of a cmdlet, function")])
    expect(a.confirms.map(c => c.key)).toEqual(['winshell:ps:head'])
    const b = sessionEvidence([ps('cd x && npm test', "The token '&&' is not a valid statement separator in this version.")])
    expect(b.confirms.map(c => c.key)).toEqual(['winshell:and'])
    const c = sessionEvidence([
      bash('claude -p "/forge-kb-check"', 'Exit code 1\nUnknown command: C:/Program Files/Git/forge-kb-check'),
      bash('MSYS_NO_PATHCONV=1 claude -p "/forge-kb-check"'),
    ])
    expect(c.confirms.map(c => c.key)).toEqual(['winshell:pathconv'])
  })

  test('a variable a later run sets, and a host that never answers', () => {
    const ev = sessionEvidence([bash('python app.py', "Exit code 1\nTraceback (most recent call last):\nKeyError: 'API_TOKEN'"), bash('API_TOKEN=x python app.py')])
    expect(ev.confirms.map(c => c.key)).toEqual(['env:API_TOKEN'])
    expect(JSON.stringify(ev.confirms)).not.toContain('=x')
    const net = sessionEvidence([bash('curl -sS https://example.com/a', 'Exit code 6\ncurl: (6) Could not resolve host: example.com')])
    expect(net.confirms.map(c => c.key)).toEqual(['network:example.com'])
  })

  test('a code bug fixed between two runs of the same command is no fact', () => {
    const ev = sessionEvidence([bash('python -m pytest', "Exit code 1\nModuleNotFoundError: No module named 'app.utils'"), bash('python -m pytest -q')])
    expect(ev.confirms).toEqual([])
  })

  const repair = (ok = false): Call[] => (ok ? [bash('pytest -q')] : [bash('pytest -q', 'Exit code 127\nbash: pytest: command not found'), bash('python -m pytest')])

  test('proposed after PROPOSE_AT sessions; retired after two contradicting sessions in a row', () => {
    let recs: Record<string, FactRecord> = {}
    for (let i = 1; i <= PROPOSE_AT; i++) recs = foldSession(recs, `s${i}`, `2026-11-0${i}`, sessionEvidence(repair()))
    const key = 'repair:pytest=>python -m pytest'
    expect(recs[key]!.state).toBe('proposed')
    expect(recs[key]!.wasted).toBe(PROPOSE_AT)
    recs[key] = { ...recs[key]!, state: 'in-use' }
    recs = foldSession(recs, 's4', '2026-11-04', sessionEvidence(repair(true)))
    expect(recs[key]!.state).toBe('in-use')
    recs = foldSession(recs, 's5', '2026-11-05', sessionEvidence(repair(true)))
    expect(recs[key]!.state).toBe('retired')
  })

  test('a fact the person forgot is never learned again', () => {
    const recs = { 'absent:rg': { key: 'absent:rg', family: 'absent', params: { program: 'rg' }, state: 'never', confirms: [], streak: 0, met: 0, fired: 0, wasted: 0, first: '', last: '' } } as Record<string, FactRecord>
    const next = foldSession(recs, 's1', '', sessionEvidence([bash('rg x', 'bash: rg: command not found')]))
    expect(next['absent:rg']!.state).toBe('never')
    expect(next['absent:rg']!.confirms).toEqual([])
  })

  test('with on, a used fact leaves the block when its waste stops coming; a given fact that kept it away stays', () => {
    const base: FactRecord = { key: 'absent:rg', family: 'absent', params: { program: 'rg', key: 'other:rg' }, state: 'in-use', confirms: [], streak: 0, met: 0, fired: 0, wasted: 3, first: '', last: '' }
    expect(usable({ a: { ...base, met: 5, fired: 1 } }, 'on')).toEqual([])
    expect(usable({ a: { ...base, met: 5, fired: 1 } }, 'propose').length).toBe(1)
    let recs: Record<string, FactRecord> = { 'absent:rg': base }
    for (let i = 0; i < 4; i++) recs = foldSession(recs, `g${i}`, '', sessionEvidence([bash('grep -rn x .')]), new Set(['absent:rg']))
    expect(recs['absent:rg']!.met).toBe(0)
    for (let i = 0; i < 4; i++) recs = foldSession(recs, `h${i}`, '', sessionEvidence([bash('rg --version', 'Exit code 127\nbash: rg: command not found')]), new Set(['absent:rg']))
    expect(recs['absent:rg']!.met).toBe(4)
    expect(usable(recs, 'on').length).toBe(1)
  })

  test('the texts are templates that pass the advice filter, and the block keeps its limits', () => {
    const mk = (key: string, family: FactRecord['family'], params: Record<string, string>, wasted = 1): FactRecord =>
      ({ key, family, params, state: 'in-use', confirms: [], streak: 0, met: 0, fired: 0, wasted, first: '', last: '' })
    const all = [
      mk('repair:pytest=>python -m pytest', 'repair', { failing: 'pytest', working: 'python -m pytest', error: 'command_missing' }, 9),
      mk('absent:rg', 'absent', { program: 'rg' }),
      mk('env:API_TOKEN', 'env', { variable: 'API_TOKEN', form: 'python' }),
      mk('network:example.com', 'network', { host: 'example.com' }),
      mk('winshell:and', 'winshell', {}),
      mk('winshell:pathconv', 'winshell', {}),
      mk('winshell:ps:head', 'winshell', { program: 'head' }),
    ]
    for (const r of all) expect(lintOk(factText(r))).toBe(true)
    expect(factText(all[0]!)).toBe('`pytest` fails here (command not found); `python -m pytest` works.')
    expect(factText(all[6]!)).toBe('`head` is not a PowerShell command here; `Select-Object -First` is the PowerShell way.')
    const block = factBlock(all)
    const lines = block.split('\n')
    expect(lines[0]).toBe(BLOCK_HEAD)
    expect(lines.length - 1).toBeLessThanOrEqual(MAX_FACTS)
    expect(block.length / 4).toBeLessThanOrEqual(150)
    expect(lines[1]).toContain('python -m pytest')
    expect(factBlock([])).toBe('')
    expect(lintOk('You can skip the tests here.')).toBe(false)
  })

  test('what the knowledge base already says is not proposed', () => {
    const r: FactRecord = { key: 'repair:pytest=>python -m pytest', family: 'repair', params: { failing: 'pytest', working: 'python -m pytest' }, state: 'proposed', confirms: [], streak: 0, met: 0, fired: 0, wasted: 0, first: '', last: '' }
    expect(inKnowledge(r, 'Run the tests with `python -m pytest`.')).toBe(true)
    expect(inKnowledge(r, 'Run the tests.')).toBe(false)
  })
})

describe('diet: tools', () => {
  const breakdown = {
    systemTools: [{ name: 'Bash', tokens: 900 }, { name: 'NotebookEdit', tokens: 600 }, { name: 'Read', tokens: 700 }],
    deferredBuiltinTools: [{ name: 'CronCreate', tokens: 400, isLoaded: false }, { name: 'WebFetch', tokens: 300, isLoaded: false }],
    mcpTools: [
      { name: 'mcp__azure__acr', serverName: 'azure', tokens: 500, isLoaded: false },
      { name: 'mcp__azure__aks', serverName: 'azure', tokens: 500, isLoaded: false },
      { name: 'mcp__pw__click', serverName: 'pw', tokens: 200, isLoaded: true },
    ],
    skills: { tokens: 90, skillFrontmatter: [{ name: 'pdf', source: 'plugin', pluginName: 'docs', tokens: 60 }, { name: 'init', source: 'built-in', tokens: 30 }] },
    agents: [{ agentType: 'Explore', source: 'built-in', tokens: 80 }],
  }
  const day = (d: number) => new Date(Date.UTC(2026, 9, 1 + d)).toISOString()
  const sessions = (n: number, every = 2, tools = ['Bash', 'Read', 'mcp__pw__click']): SessionUse[] =>
    Array.from({ length: n }, (_, i) => ({ id: `s${i}`, start: day(i * every), interactive: true, prompts: 3, tools: new Set(tools), skills: new Set<string>(), agents: new Set<string>() }))

  test('a deferred tool costs its line; a loaded one its schema', () => {
    const l = loadedOf(breakdown)
    expect(l.find(x => x.name === 'CronCreate')!.perRequest).toBe(lineTokens('CronCreate'))
    expect(l.find(x => x.name === 'mcp__pw__click')!.perRequest).toBe(200)
    expect(l.filter(x => x.group === 'skill').length).toBe(2)
  })

  test('unused leaves out the protected tools and what the window used', () => {
    const names = unused(loadedOf(breakdown), sessions(3)).map(x => x.name)
    expect(names).toContain('NotebookEdit')
    expect(names).toContain('mcp__azure__acr')
    expect(names).not.toContain('Bash')
    expect(names).not.toContain('WebFetch')
    expect(names).not.toContain('mcp__pw__click')
  })

  test('a proposal needs MIN_SESSIONS over MIN_DAYS; a high-risk tool its factor times; a whole server when all its tools went unused (plan 33 §5)', () => {
    const tools = [...breakdown.systemTools, ...breakdown.deferredBuiltinTools].map(t => ({ name: t.name, mcp: false })).concat(breakdown.mcpTools.map(t => ({ name: t.name, mcp: true })))
    const proposed = (s: SessionUse[]) =>
      measure({ breakdown, tools, sessions: s, requests: [], now: Date.parse(day(60)) })
        .items.filter(i => i.proposed)
        .map(i => `${i.group}:${i.name}`)
        .sort()
    expect(proposed(sessions(MIN_SESSIONS - 1, 3))).toEqual([])
    expect(proposed(sessions(MIN_SESSIONS, 1))).toEqual([])
    expect(proposed(sessions(MIN_SESSIONS, 2))).toEqual(['builtin:CronCreate', 'mcp:azure'])
    expect(proposed(sessions(MIN_SESSIONS * HIGH_RISK['NotebookEdit']!, 2))).toContain('builtin:NotebookEdit')
    expect(enoughFor(sessions(MIN_SESSIONS, 2), 'NotebookEdit')).toBe(false)
    expect(MIN_DAYS).toBe(14)
    // One the person left out is not counted (no request carries it); one they kept stays unused, never proposed.
    const m = measure({ breakdown, tools, sessions: sessions(MIN_SESSIONS, 2), requests: [], now: Date.parse(day(60)), out: new Set(['CronCreate']), kept: new Set(['azure']) })
    expect(m.items.find(i => i.name === 'CronCreate')).toBeUndefined()
    expect(m.items.find(i => i.name === 'azure')).toMatchObject({ kept: true })
    expect(m.items.some(i => i.proposed)).toBe(false)
    expect(m.groups.builtin?.n).toBe(1)
  })

  test('the ledger: the evidence runs from a tool’s last use, over more days than the window holds; a server by its tools (plan 33 §5)', () => {
    const iso = (d: number) => day(d).slice(0, 10)
    // 12 sessions over 22 days; CronCreate last used on the day of the third
    const sessionsBy: Record<string, string> = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`s${i}`, iso(i * 2)]))
    const ledger = { sessions: sessionsBy, used: { CronCreate: iso(4), mcp__azure__acr: iso(20) } }
    expect(enoughFor(ledger, 'SendFeedback')).toBe(true)
    // after its last use: 9 sessions, too few
    expect(enoughFor(ledger, 'CronCreate')).toBe(false)
    expect(enoughFor({ ...ledger, used: { CronCreate: iso(0) } }, 'CronCreate')).toBe(true)
    // a server goes by the last use of any of its tools
    expect(enoughFor(ledger, 'azure', ['mcp__azure__acr', 'mcp__azure__aks'])).toBe(false)
    expect(enoughFor(ledger, 'pw', ['mcp__pw__click'])).toBe(true)
    // NotebookEdit asks three times both
    expect(enoughFor(ledger, 'NotebookEdit')).toBe(false)
    // the measurement takes the ledger over the window
    const tools = [{ name: 'Bash', mcp: false }, { name: 'SendFeedback', mcp: false }, { name: 'CronCreate', mcp: false }]
    const m = measure({ tools, sessions: sessions(MIN_MEASURE), requests: [], now: Date.parse(day(30)), ledger })
    expect(m.items.filter(i => i.proposed).map(i => i.name)).toEqual(['SendFeedback'])
  })

  test('given back, while the running session still goes without it: shown kept, where it belongs, at its size (the live check of 2026-11-28)', () => {
    const tools = [{ name: 'Bash', mcp: false }, { name: 'SendFeedback', mcp: false }]
    const m = measure({ tools, sessions: sessions(MIN_MEASURE), requests: [], now: Date.parse(day(30)) })
    const back = [{ name: 'CronList', group: 'builtin' as const, tokens: 3 }, { name: 'azure', group: 'mcp' as const, tokens: 20, tools: 2 }]
    const shown = withGivenBack(m, back, new Set(['Bash', 'SendFeedback']))
    expect(shown.items.find(i => i.name === 'CronList')).toEqual({ name: 'CronList', group: 'builtin', tokens: 3, kept: true })
    expect(shown.items.find(i => i.name === 'azure')).toMatchObject({ group: 'mcp', tools: 2, kept: true })
    expect(shown.groups.builtin!.n).toBe(m.groups.builtin!.n + 1)
    expect(shown.tokens).toBe(m.tokens + 23)
    // back in the session's list already: as measured
    expect(withGivenBack(m, back, new Set(['Bash', 'SendFeedback', 'CronList', 'azure']))).toBe(m)
    // too few sessions to show the tools: nothing added
    const few = measure({ tools, sessions: sessions(1), requests: [], now: Date.parse(day(30)) })
    expect(withGivenBack(few, back, new Set())).toBe(few)
  })

  test('a tool.list answer leaves out what the person chose, a server by its key; never a protected tool', () => {
    const tools = [{ name: 'CronCreate', mcp: false }, { name: 'Bash', mcp: false }, { name: 'mcp__azure__acr', mcp: true }, { name: 'mcp__pw__click', mcp: true }]
    expect([...leftOutNames(tools, new Set(['CronCreate', 'Bash', 'azure']))].sort()).toEqual(['CronCreate', 'mcp__azure__acr'])
    expect([...leftOutNames(tools, new Set())]).toEqual([])
    expect(PROTECTED.has('WebSearch')).toBe(true)
  })

  test('a session use and a weekly estimate', () => {
    const u = useOf('s', day(0), true, 2, [
      { ts: '', tool: 'Skill', input: { skill: 'forge-agent-tree:forge-kb-check' }, isError: false, text: '' },
      { ts: '', tool: 'Agent', input: { subagent_type: 'Explore' }, isError: false, text: '' },
    ])
    expect([...u.skills]).toEqual(['forge-agent-tree:forge-kb-check'])
    expect([...u.agents]).toEqual(['Explore'])
    const now = Date.parse(day(10))
    const usd = weeklyOf(1000, [{ perDay: { [day(9).slice(0, 10)]: 2, [day(1).slice(0, 10)]: 5 }, model: 'claude-opus-5-5' }, { perDay: { [day(1).slice(0, 10)]: 9 } }], now)
    expect(Math.abs((usd ?? 0) - (2 * 1000 * 0.2e-6 + 1000 * 8e-6)) < 1e-12).toBe(true)
    expect(weeklyOf(1000, [{ perDay: { [day(1).slice(0, 10)]: 9 } }], now)).toBeUndefined()
  })
})

describe('diet: transcripts', () => {
  const line = (o: unknown) => JSON.stringify(o)

  test('calls pair with their results; only an error keeps its text; turns and interrupts are counted', () => {
    const r = callReader()
    r.line(line({ type: 'user', entrypoint: 'cli', timestamp: 't0', message: { content: 'run the tests please' } }))
    r.line(line({ type: 'assistant', timestamp: 't1', message: { content: [{ type: 'tool_use', id: 'a', name: 'Bash', input: { command: 'pytest' } }] } }))
    r.line(line({ type: 'user', timestamp: 't2', message: { content: [{ type: 'tool_result', tool_use_id: 'a', is_error: true, content: 'bash: pytest: command not found' + 'x'.repeat(3000) }] } }))
    r.line(line({ type: 'assistant', timestamp: 't3', message: { content: [{ type: 'tool_use', id: 'b', name: 'Bash', input: { command: 'python -m pytest' } }] } }))
    r.line(line({ type: 'user', timestamp: 't4', message: { content: [{ type: 'tool_result', tool_use_id: 'b', content: 'all passed' }] } }))
    r.line(line({ type: 'assistant', timestamp: 't5', isSidechain: true, message: { content: [{ type: 'tool_use', id: 'c', name: 'Read', input: {} }] } }))
    r.line(line({ type: 'user', timestamp: 't6', message: { content: '<command-name>/model</command-name>' } }))
    r.line(line({ type: 'user', timestamp: 't7', message: { content: 'now the build' } }))
    r.line(line({ type: 'user', timestamp: 't8', message: { content: [{ type: 'text', text: '[Request interrupted by user]' }] } }))
    const s = r.done()
    expect(s.entrypoint).toBe('cli')
    expect(s.calls.map(c => c.tool)).toEqual(['Bash', 'Bash'])
    expect(s.calls[0]!.isError).toBe(true)
    expect(s.calls[0]!.text.length).toBe(ERROR_CHARS)
    expect(s.calls[1]!.text).toBe('')
    expect(s.turns).toEqual([{ start: 't0', calls: 2, interrupted: false }, { start: 't7', calls: 0, interrupted: true }])
    expect(sessionEvidence(s.calls).confirms.map(c => c.key)).toEqual(['repair:pytest=>python -m pytest'])
  })
})

describe('diet: the measurement', () => {
  const line = (o: unknown) => JSON.stringify(o)

  test('the usage reader: names and counts only, a request a message, the newest shape and the servers’ instructions', () => {
    const r = useReader()
    r.line(line({ type: 'user', entrypoint: 'cli', timestamp: '2026-11-20T10:00:00Z', message: { content: 'fix the build' } }))
    r.line('{"type":"api-request","shape":' + line({ tools: [{ name: 'Bash', description: 'x'.repeat(396) }, { name: 'SendFeedback', description: 'y' }] }) + '}')
    r.line(line({ type: 'attachment', attachment: { type: 'mcp_instructions_delta', addedNames: ['claude.ai Meetings', 'Docs'], addedBlocks: ['m'.repeat(400), 'd'.repeat(40)], removedNames: [] } }))
    const tu = (id: string, name: string, input: Record<string, unknown> = {}) => ({ type: 'assistant', timestamp: '2026-11-20T10:01:00Z', message: { id, model: 'claude-opus-5-5', usage: {}, content: [{ type: 'tool_use', id: id + name, name, input }] } })
    r.line(line(tu('m1', 'Bash')))
    r.line(line(tu('m1', 'Skill', { skill: 'commit.changes' })))
    r.line(line(tu('m2', 'Agent', { subagent_type: 'Explore' })))
    r.line(line({ type: 'user', timestamp: '2026-11-20T10:02:00Z', message: { content: [{ type: 'tool_result', tool_use_id: 'x', content: 'secret output' }] } }))
    r.line(line({ type: 'user', timestamp: '2026-11-20T10:03:00Z', message: { content: '<command-name>/model</command-name>' } }))
    r.line(line({ type: 'attachment', attachment: { type: 'mcp_instructions_delta', addedNames: [], addedBlocks: [], removedNames: ['Docs'] } }))
    const u = r.done(1234)
    expect(u.read).toBe(1234)
    expect(u.cli).toBe(true)
    expect(u.prompts).toBe(1)
    expect(u.tools.sort()).toEqual(['Agent', 'Bash', 'Skill'])
    expect(u.skills).toEqual(['commit.changes'])
    expect(u.agents).toEqual(['Explore'])
    expect(u.perDay).toEqual({ '2026-11-20': 2 })
    expect(u.model).toBe('claude-opus-5-5')
    expect(u.shape!['SendFeedback']).toBe(Math.ceil(line({ name: 'SendFeedback', description: 'y' }).length / 4))
    expect(u.instructions).toEqual({ claude_ai_Meetings: 100 })
    expect(JSON.stringify(u)).not.toContain('secret')
    // A later read goes on from where this one stopped.
    const next = useReader(u)
    next.line(line(tu('m3', 'Read')))
    expect(next.done(2000).tools.sort()).toEqual(['Agent', 'Bash', 'Read', 'Skill'])
    expect(serverKey('claude.ai Atlassian Rovo (2)')).toBe('claude_ai_Atlassian_Rovo_2')
    expect(serverKey('MCP_DOCKER')).toBe('MCP_DOCKER')
  })

  const day = (d: number) => new Date(Date.UTC(2026, 10, 1 + d)).toISOString()
  const use = (i: number, tools: string[], skills: string[] = []) => sessionUse(`s${i}`, { ...emptyUse(), start: day(i), cli: true, prompts: 2, tools, skills }, [])
  const tools = [
    { name: 'Bash', mcp: false }, { name: 'SendFeedback', mcp: false }, { name: 'CronCreate', mcp: false }, { name: 'WebFetch', mcp: false },
    { name: 'mcp__claude_ai_Meetings__get', mcp: true }, { name: 'mcp__claude_ai_Meetings__list', mcp: true }, { name: 'mcp__pw__click', mcp: true },
  ]

  test('too few sessions: nothing is claimed unused', () => {
    const m = measure({ tools, sessions: [use(0, ['Bash'])], requests: [], now: Date.parse(day(5)) })
    expect(m.sessions).toBe(1)
    expect(m.tokens).toBe(0)
    expect(m.items).toEqual([])
    expect(MIN_MEASURE).toBe(3)
  })

  test('the unused part by group: a built-in by the recorded shape, a deferred one by its line, a whole server with its instructions, skills', () => {
    const sessions = [0, 2, 4].map(i => use(i, ['Bash', 'mcp__pw__click'], ['forge-agent-tree:forge-kb-check']))
    const m = measure({
      breakdown: { skills: { tokens: 90, skillFrontmatter: [{ name: 'forge-kb-check', source: 'plugin', tokens: 40 }, { name: 'pdf', source: 'plugin', tokens: 50 }] } },
      tools,
      shape: { Bash: 900, SendFeedback: 1400 },
      instructions: { claude_ai_Meetings: 300 },
      sessions,
      requests: [{ perDay: { [day(4).slice(0, 10)]: 10 }, model: 'claude-opus-5-5' }],
      now: Date.parse(day(5)),
    })
    expect(m.sessions).toBe(3)
    expect(m.days).toBe(4)
    expect(m.groups.builtin).toEqual({ n: 2, tokens: 1400 + lineTokens('CronCreate') })
    expect(m.groups.mcp).toEqual({ n: 1, tokens: lineTokens('mcp__claude_ai_Meetings__get') + lineTokens('mcp__claude_ai_Meetings__list') })
    expect(m.groups.instructions).toEqual({ n: 1, tokens: 300 })
    expect(m.groups.skill).toEqual({ n: 1, tokens: 50 })
    expect(m.items.map(x => x.name)).toEqual(['SendFeedback', 'claude_ai_Meetings', 'CronCreate'])
    expect(m.items[1]!.tools).toBe(2)
    expect(m.tokens).toBe(m.groups.builtin!.tokens + m.groups.mcp!.tokens + 300 + 50)
    expect(m.estimated).toBe(false)
    expect(m.weekly! > 0).toBe(true)
  })

  test('without a breakdown item or a recorded shape a built-in costs its line, marked as an estimate', () => {
    const m = measure({ tools, sessions: [0, 1, 2].map(i => use(i, ['Bash'])), requests: [], now: Date.parse(day(5)) })
    expect(m.estimated).toBe(true)
    expect(m.weekly).toBeUndefined()
  })
})

describe('diet: reading the transcripts a little at a time', () => {
  test('the ledger: a session read since the last scan adds its day and its tools’ last use; an unchanged one adds nothing; 60 days back it thins (plan 33 §5)', () => {
    const rec = (start: string, tools: string[], o: Partial<FileUse> = {}): SessionRecord => ({
      size: 1,
      mtime: 1,
      main: { ...emptyUse(), start, cli: true, prompts: 1, tools, perDay: { [start.slice(0, 10)]: 1 }, ...o },
      agentRead: {},
      agentTools: ['Grep'],
      agentSkills: [],
      agentAgents: [],
    })
    const a = rec('2026-09-01T10:00:00Z', ['Bash', 'CronCreate'])
    const b = rec('2026-11-05T10:00:00Z', ['Bash'], { perDay: { '2026-11-05': 1, '2026-11-06': 2 } })
    const headless = rec('2026-11-06T10:00:00Z', ['Read'], { cli: false })
    const first = foldLedger(undefined, {}, { a, b, headless })
    // a's day lies more than 60 days before the newest: thinned away, CronCreate's use with it
    expect(first.sessions).toEqual({ b: '2026-11-05' })
    expect(first.used).toEqual({ Bash: '2026-11-06', Grep: '2026-11-06', Read: '2026-11-06' })
    // an unchanged record adds nothing again; a grown one moves its tools' last day on
    const grown = rec('2026-11-05T10:00:00Z', ['Bash', 'WebFetch'], { perDay: { '2026-11-07': 1 } })
    const next = foldLedger(first, { b, headless }, { b: grown, headless })
    expect(next.used['WebFetch']).toBe('2026-11-07')
    expect(next.sessions).toEqual({ b: '2026-11-05' })
  })

  // Files in memory, read as `$.fs` reads them: a range of bytes, decoded.
  const memory = (files: Record<string, string>, times: Record<string, number> = {}) => {
    const reads: Array<[string, number, number]> = []
    const lists: string[] = []
    const bytes = (p: string) => new TextEncoder().encode(files[p] ?? '')
    const host: DietHost = {
      list: async dir => {
        lists.push(dir)
        const out = new Map<string, DietEntry>()
        for (const p of Object.keys(files)) {
          if (!p.startsWith(dir + '/')) continue
          const rest = p.slice(dir.length + 1)
          const [first, ...more] = rest.split('/')
          out.set(first!, more.length ? { name: first!, kind: 'dir', size: 0, mtimeMs: 0 } : { name: first!, kind: 'file', size: bytes(p).length, mtimeMs: times[p] ?? 1 })
        }
        if (out.size === 0) throw new Error('no such folder')
        return [...out.values()]
      },
      readRange: async (p, offset, length) => {
        reads.push([p, offset, length])
        return new TextDecoder().decode(bytes(p).slice(offset, offset + length))
      },
    }
    return { host, reads, lists }
  }

  test('lines across chunks, a line longer than a chunk skipped, the last line waiting until it ends, a sign across a boundary', async () => {
    const text = 'a1\nbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb\nc3é\ndd4\nunfinished'
    const { host } = memory({ 'f': text })
    const got: string[] = []
    const size = new TextEncoder().encode(text).length
    const end = await readLines(host, 'f', 0, size, l => got.push(l), 16)
    expect(got).toEqual(['a1', 'c3é', 'dd4'])
    expect(end).toBe(size - 'unfinished'.length)
    // read on from there once the line has ended
    const more = text + '!\n'
    const { host: h2 } = memory({ f: more })
    const later: string[] = []
    await readLines(h2, 'f', end, new TextEncoder().encode(more).length, l => later.push(l), 16)
    expect(later).toEqual(['unfinished!'])
  })

  const L = (o: unknown) => JSON.stringify(o) + '\n'
  const session = (n: number, tool: string) =>
    L({ type: 'user', entrypoint: 'cli', timestamp: `2026-11-1${n}T10:00:00Z`, message: { content: 'do the work' } }) +
    L({ type: 'assistant', timestamp: `2026-11-1${n}T10:01:00Z`, message: { id: `m${n}`, model: 'claude-opus-5-5', usage: {}, content: [{ type: 'tool_use', id: `t${n}`, name: tool, input: {} }] } })

  test('a project: the newest sessions, their agents (a workflow’s too), read on from where the last scan stopped', async () => {
    const D = 'C:/u/.claude/projects/C--p'
    const files: Record<string, string> = {
      [`${D}/s1.jsonl`]: session(1, 'Bash'),
      [`${D}/s2.jsonl`]: session(2, 'Read'),
      [`${D}/s2/subagents/agent-a.jsonl`]: L({ type: 'assistant', message: { id: 'x', content: [{ type: 'tool_use', id: 'y', name: 'Grep', input: {} }] } }),
      [`${D}/s2/subagents/workflows/wf_1/agent-b.jsonl`]: L({ type: 'assistant', message: { id: 'z', content: [{ type: 'tool_use', id: 'w', name: 'WebFetch', input: {} }] } }),
    }
    const { host, reads, lists } = memory(files, { [`${D}/s1.jsonl`]: 1, [`${D}/s2.jsonl`]: 2 })
    const first = await scanProject(host, D, undefined)
    // a session without an agents' folder: none is looked into (each miss was an error in the debug log)
    expect(lists).toContain(`${D}/s2/subagents`)
    expect(lists).not.toContain(`${D}/s1/subagents`)
    const u = usesOf(first)
    expect(u.sessions.map(x => x.id).sort()).toEqual(['s1', 's2'])
    expect([...u.sessions.find(x => x.id === 's2')!.tools].sort()).toEqual(['Grep', 'Read', 'WebFetch'])
    expect(u.sessions.every(x => x.interactive)).toBe(true)
    // nothing changed: nothing is read again
    const before = reads.length
    const again = await scanProject(host, D, first)
    expect(reads.length).toBe(before)
    expect(again.sessions).toEqual(first.sessions)
    // one session grew: only its new part is read
    const grown = { ...files, [`${D}/s1.jsonl`]: files[`${D}/s1.jsonl`] + L({ type: 'assistant', message: { id: 'n', content: [{ type: 'tool_use', id: 'q', name: 'Edit', input: {} }] } }) }
    const m2 = memory(grown, { [`${D}/s1.jsonl`]: 3, [`${D}/s2.jsonl`]: 2 })
    const third = await scanProject(m2.host, D, first)
    expect(m2.reads.filter(r => r[0].endsWith('s1.jsonl')).map(r => r[1])).toEqual([first.sessions['s1']!.main.read])
    expect([...usesOf(third).sessions.find(x => x.id === 's1')!.tools].sort()).toEqual(['Bash', 'Edit'])
    // no transcripts at all: an empty record
    expect((await scanProject(memory({}).host, D, undefined)).sessions).toEqual({})
    expect(SCAN_SESSIONS).toBe(30)
  })
})
