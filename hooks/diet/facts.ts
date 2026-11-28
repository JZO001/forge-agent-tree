// Token Diet, learned here (plan 33 §6): environment facts mined from a project's sessions, with no model call. A
// session's shell calls give evidence; a fact is proposed once PROPOSE_AT sessions confirmed it, used once the person
// approves it (or with `dietFacts` `on`), and retired after RETIRE_STREAK contradicting sessions in a row. Its text is a
// fixed template whose parameters pass the word grammar (`shell.ts`): a form, a variable's name, a program, a host.
import type { Call } from './calls'
import {
  envVarOf, errorClass, formOf, hostsOf, intentOf, isQuietExit, isRefusal, minimalForm, missingProgram, segments, setsVars,
} from './shell'
import type { ErrorClass } from './shell'

export const PROPOSE_AT = 3
export const RETIRE_STREAK = 2
/** With `on`, a used fact stays in the block while its waste came (or was kept away) in this share of the sessions… */
export const GATE_SHARE = 0.4
/** …measured over at least this many sessions that met it. */
export const GATE_MIN = 4
export const MAX_FACTS = 4
/** The block's whole size, header included, at about four characters a token. */
export const MAX_TOKENS = 150
/** A fact keeps the ids of its newest confirming sessions, at most this many. */
export const KEEP_IDS = 12
export const BLOCK_HEAD = '# Environment notes learned from earlier sessions in this project on this machine'

export type Family = 'repair' | 'absent' | 'env' | 'winshell' | 'network'

const SHELLS = new Set(['Bash', 'PowerShell'])
/** Segments that only move about, look or report: they say nothing about the work's tools. */
const PASSING = new Set(['cd', 'pushd', 'popd', 'echo', 'printf', 'cat', 'head', 'tail', 'sort', 'uniq', 'wc', 'tee', 'true', 'false', 'set', 'export', 'grep', 'rg', 'select-string', 'select-object', 'out-null', 'write-output', 'write-host', 'ls', 'dir', 'pwd', 'sleep', 'start-sleep', 'mkdir', 'rm', 'cp', 'mv', 'sed', 'awk', 'xargs', 'find', 'for', 'do', 'done', 'if', 'then', 'fi', 'else'])
/** Bash's tools PowerShell does not have, with the PowerShell way where there is one. */
const BASH_ONLY: Record<string, string> = { head: 'Select-Object -First', tail: 'Get-Content -Tail', grep: 'Select-String', wc: 'Measure-Object', which: 'Get-Command', touch: 'New-Item', sed: '', awk: '', export: '' }
const REPAIRABLE = new Set<ErrorClass>(['command_missing', 'module_missing', 'script_missing', 'usage'])
const WORK = new Set(['test', 'build', 'package', 'interpreter'])

type Shell = { i: number; tool: string; cmd: string; failed: boolean; text: string; segs: string[] }
type Found = { key: string; family: Family; params: Record<string, string>; wasted: number }

/** What one session shows: the facts it confirms, and what it ran well (for contradictions and the gate). */
export type SessionEvidence = {
  confirms: Found[]
  /** Forms that ran without error; intent keys and programs met at all; programs and hosts that worked. */
  worked: Set<string>
  met: Set<string>
  ranOk: Set<string>
  hostsMet: Set<string>
  hostsOk: Set<string>
  /** PowerShell ran a command with `&&` well; programs that ran well in PowerShell; a Bash call set MSYS_NO_PATHCONV. */
  psAndOk: boolean
  psRan: Set<string>
  psAndMet: boolean
  pathconvMet: boolean
}

const workForm = (segs: string[]) => {
  const forms = segs.map(formOf).filter((f): f is string => !!f && !PASSING.has(f.split(' ')[0]!))
  return forms.filter(f => WORK.has(intentOf(f).intent)).pop() ?? forms.pop() ?? null
}

/** A session's evidence, from its calls in order (the main thread's and its agents' alike). */
export function sessionEvidence(calls: readonly Call[]): SessionEvidence {
  const shells: Shell[] = []
  calls.forEach((c, i) => {
    const cmd = typeof c.input['command'] === 'string' ? (c.input['command'] as string) : ''
    if (!SHELLS.has(c.tool) || !cmd || (c.isError && isRefusal(c.text))) return
    shells.push({ i, tool: c.tool, cmd, failed: c.isError && !isQuietExit(cmd, c.text), text: c.text, segs: segments(cmd) })
  })
  const ev: SessionEvidence = {
    confirms: [], worked: new Set(), met: new Set(), ranOk: new Set(), hostsMet: new Set(), hostsOk: new Set(),
    psAndOk: false, psRan: new Set(), psAndMet: false, pathconvMet: false,
  }
  for (const s of shells) {
    for (const h of hostsOf(s.cmd)) {
      ev.hostsMet.add(h)
      if (!s.failed) ev.hostsOk.add(h)
    }
    if (s.tool === 'PowerShell' && s.cmd.includes('&&')) ev.psAndMet = true
    if (s.tool === 'PowerShell' && s.cmd.includes('&&') && !s.failed) ev.psAndOk = true
    if (/MSYS_NO_PATHCONV=1/.test(s.cmd)) ev.pathconvMet = true
    for (const seg of s.segs) {
      const f = formOf(seg)
      if (!f) continue
      ev.met.add(intentOf(f).key)
      ev.met.add('prog:' + f.split(' ')[0])
      if (!s.failed) {
        ev.worked.add(f)
        ev.worked.add(minimalForm(f))
        ev.ranOk.add(f.split(' ')[0]!)
        if (s.tool === 'PowerShell') ev.psRan.add(f.split(' ')[0]!)
      }
    }
  }
  const found = new Map<string, Found>()
  const add = (key: string, family: Family, params: Record<string, string>) => {
    const f = found.get(key)
    if (f) f.wasted++
    else found.set(key, { key, family, params, wasted: 1 })
  }
  const later = (s: Shell, ok: (x: Shell) => boolean) => shells.some(x => x.i > s.i && !x.failed && ok(x))
  for (const s of shells.filter(x => x.failed)) {
    const cls = errorClass(s.text)
    if (cls === 'shell_syntax' && s.tool === 'PowerShell' && /The token '&&'/.test(s.text)) add('winshell:and', 'winshell', {})
    if (cls === 'path_conversion' && s.tool === 'Bash' && later(s, x => /MSYS_NO_PATHCONV=1/.test(x.cmd))) add('winshell:pathconv', 'winshell', {})
    const missing = cls === 'command_missing' ? missingProgram(s.text) : null
    if (missing && s.tool === 'PowerShell' && missing in BASH_ONLY) {
      add(`winshell:ps:${missing}`, 'winshell', { program: missing })
      continue
    }
    // The failing form: the missing program alone, else the work's form cut to the tool it reaches.
    const whole = missing ?? workForm(s.segs)
    if (!whole) continue
    const a = missing ?? minimalForm(whole)
    const { intent, key } = intentOf(a)
    if (cls === 'env_var') {
      const v = envVarOf(s.text)
      if (v && later(s, x => x.segs.some(seg => setsVars(seg).includes(v)) && x.segs.some(seg => { const f = formOf(seg); return !!f && intentOf(f).key === key })))
        add(`env:${v}`, 'env', { variable: v, form: a })
      continue
    }
    if (cls === 'network') {
      for (const h of hostsOf(s.cmd)) if (!shells.some(x => !x.failed && hostsOf(x.cmd).includes(h))) add(`network:${h}`, 'network', { host: h })
      continue
    }
    if (!REPAIRABLE.has(cls) || !(WORK.has(intent) || missing)) continue
    let b: string | null = null
    for (const x of shells) {
      if (x.i <= s.i || x.failed) continue
      const hit = x.segs.map(formOf).find(f => !!f && intentOf(f).key === key && minimalForm(f) !== a)
      if (hit) {
        b = minimalForm(hit)
        break
      }
    }
    if (b) add(`repair:${a}=>${b}`, 'repair', { failing: a, working: b, error: cls, key })
    else if (missing && !later(s, x => x.segs.some(seg => formOf(seg)?.split(' ')[0] === missing))) add(`absent:${missing}`, 'absent', { program: missing, key })
  }
  ev.confirms = [...found.values()]
  return ev
}

export type FactState = 'candidate' | 'proposed' | 'in-use' | 'retired' | 'never'
export type FactRecord = {
  key: string
  family: Family
  params: Record<string, string>
  state: FactState
  /** The newest confirming sessions' ids. */
  confirms: string[]
  /** Contradicting sessions in a row. */
  streak: number
  /** Sessions that met the fact, and those of them where its waste came, or was kept away while it was given. */
  met: number
  fired: number
  /** Calls the fact's waste cost, in all. */
  wasted: number
  first: string
  last: string
}

/** Whether a session met a fact, and whether it contradicted it. */
function judge(r: FactRecord, ev: SessionEvidence): { met: boolean; contradicts: boolean } {
  const p = r.params
  switch (r.family) {
    case 'repair':
      return { met: ev.met.has(p['key'] ?? ''), contradicts: ev.worked.has(p['failing'] ?? '') }
    case 'absent':
      return { met: ev.met.has('prog:' + p['program']) || ev.met.has(p['key'] ?? ''), contradicts: ev.ranOk.has(p['program'] ?? '') }
    case 'env':
      return { met: ev.met.has(intentOf(p['form'] ?? '').key), contradicts: false }
    case 'network':
      return { met: ev.hostsMet.has(p['host'] ?? ''), contradicts: ev.hostsOk.has(p['host'] ?? '') }
    case 'winshell':
      if (r.key === 'winshell:and') return { met: ev.psAndMet, contradicts: ev.psAndOk }
      if (r.key === 'winshell:pathconv') return { met: ev.pathconvMet, contradicts: false }
      return { met: ev.met.has('prog:' + p['program']), contradicts: ev.psRan.has(p['program'] ?? '') }
  }
}

/**
 * Folds one session into the facts (a new object; the old one is not changed). `given` holds the keys of the facts the
 * session was told: a met fact that was given and did not fire counts as kept away, so it stays past the gate.
 */
export function foldSession(
  recs: Readonly<Record<string, FactRecord>>, id: string, at: string, ev: SessionEvidence, given: ReadonlySet<string> = new Set(),
): Record<string, FactRecord> {
  const out: Record<string, FactRecord> = {}
  for (const [k, r] of Object.entries(recs)) out[k] = { ...r, confirms: [...r.confirms] }
  const confirmed = new Set(ev.confirms.map(c => c.key))
  for (const c of ev.confirms) {
    const r = out[c.key]
    if (r?.state === 'never') continue
    if (!r) {
      out[c.key] = { key: c.key, family: c.family, params: c.params, state: 'candidate', confirms: [id], streak: 0, met: 0, fired: 0, wasted: c.wasted, first: at, last: at }
      continue
    }
    if (r.state === 'retired') Object.assign(r, { state: 'candidate', confirms: [] })
    if (!r.confirms.includes(id)) r.confirms = [...r.confirms, id].slice(-KEEP_IDS)
    Object.assign(r, { streak: 0, wasted: r.wasted + c.wasted, last: at })
  }
  for (const r of Object.values(out)) {
    if (r.state === 'never') continue
    const { met, contradicts } = judge(r, ev)
    const fired = confirmed.has(r.key)
    if (met || fired) {
      r.met++
      if (fired || given.has(r.key)) r.fired++
    }
    if (contradicts && !fired) {
      r.streak++
      if (r.streak >= RETIRE_STREAK && r.state !== 'retired') r.state = 'retired'
    }
    if (r.state === 'candidate' && r.confirms.length >= PROPOSE_AT) r.state = 'proposed'
  }
  return out
}

/** The facts the block may hold: those in use, and with `on` only while they clear the gate. */
export function usable(recs: Readonly<Record<string, FactRecord>>, mode: 'propose' | 'on'): FactRecord[] {
  return Object.values(recs).filter(r => r.state === 'in-use' && (mode !== 'on' || r.met < GATE_MIN || r.fired / r.met >= GATE_SHARE))
}

const ERROR_WORDS: Partial<Record<ErrorClass, string>> = {
  command_missing: 'command not found', module_missing: 'a missing module', script_missing: 'a missing file', usage: 'a usage error',
}

/** A parameter made safe for one line: no control, direction or backtick signs, at most 60 characters. */
function safe(s: string | undefined): string {
  return (s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069`]/g, '').slice(0, 60)
}

/** A fact's sentence, the model's words: a fixed template, its parameters made safe. */
export function factText(r: FactRecord): string {
  const p = r.params
  switch (r.family) {
    case 'repair':
      return `\`${safe(p['failing'])}\` fails here (${ERROR_WORDS[p['error'] as ErrorClass] ?? 'an error'}); \`${safe(p['working'])}\` works.`
    case 'absent':
      return `\`${safe(p['program'])}\` is not installed here (command not found), and no other way to run it has worked.`
    case 'env':
      return `Commands like \`${safe(p['form'])}\` need the environment variable \`${safe(p['variable'])}\` set here; runs that set it worked.`
    case 'network':
      return `Connections to \`${safe(p['host'])}\` fail here with a network error.`
    case 'winshell':
      if (r.key === 'winshell:and') return 'PowerShell here does not accept `&&` between commands; separate them with `;`.'
      if (r.key === 'winshell:pathconv') return 'Git Bash here turns an argument that starts with `/` into a Windows path (`C:/Program Files/Git/…`); `MSYS_NO_PATHCONV=1` before the command keeps it.'
      {
        const way = BASH_ONLY[p['program'] ?? '']
        return `\`${safe(p['program'])}\` is not a PowerShell command here${way ? `; \`${way}\` is the PowerShell way` : '; it runs in Bash'}.`
      }
  }
}

/** Words that would turn a fact into advice about finishing or checking work, which a fact must never be. */
const ADVICE = /\b(skip|no need|don'?t|do not|stop|done|completed?|finish(?:ed)?|verify|verification|instead of (?:running|testing))\b/i

export function lintOk(text: string): boolean {
  return !ADVICE.test(text)
}

/** Whether the always-loaded knowledge base already says it (the working form, the variable, the switch). */
export function inKnowledge(r: FactRecord, kb: string): boolean {
  if (r.family === 'repair') return !!r.params['working'] && kb.includes(r.params['working'])
  if (r.family === 'env') return !!r.params['variable'] && kb.includes(r.params['variable'])
  if (r.key === 'winshell:pathconv') return kb.includes('MSYS_NO_PATHCONV')
  return false
}

/** The block a conversation is told at its first prompt: at most MAX_FACTS lines and MAX_TOKENS; '' with none. */
export function factBlock(facts: readonly FactRecord[]): string {
  const lines: string[] = []
  let size = BLOCK_HEAD.length
  for (const r of [...facts].sort((a, b) => b.wasted - a.wasted)) {
    if (lines.length >= MAX_FACTS) break
    const line = '- ' + factText(r)
    if (!lintOk(line) || (size + line.length + 1) / 4 > MAX_TOKENS) continue
    lines.push(line)
    size += line.length + 1
  }
  return lines.length ? [BLOCK_HEAD, ...lines].join('\n') : ''
}
