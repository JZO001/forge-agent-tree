// M5, the estimated saving (plan 15 §15 and §16.2; plan 20 step 1b): this project's past work, replayed from Claude
// Code's local transcripts with a smaller always-loaded part. A projection, not a measurement. Pure: the caller lists
// and reads the transcripts and hands in their lines; no model call, nothing leaves the machine.
// Ported from AI/.kb/tools/savings.py, which priced all 240 exam runs to within $0.0005 of their reported cost.
//
// The model:
// - Every request that carries the knowledge base (main sessions, general-purpose subagents, workflow agents; not
//   Explore, Plan, claude-code-guide or web-fetch, whose first request is ~30K tokens smaller) has `delta` tokens fewer.
// - Each main-model iteration reads the knowledge base from the cache or writes it: it reads when its cache read reaches
//   85% of the agent's first request; a cold start writes it.
// - The new layout costs, per segment (an agent, or a main session between compactions), the topic files it reads,
//   carried from the segment's start (conservative), and the extra turns that read them, each re-reading the segment's
//   median context.
// - An advisor consult reads the forwarded transcript uncached, so it pays for the file every time.

export type Usage = {
  input_tokens?: number
  output_tokens?: number
  cache_creation_input_tokens?: number
  cache_read_input_tokens?: number
  cache_creation?: { ephemeral_1h_input_tokens?: number; ephemeral_5m_input_tokens?: number }
  iterations?: Iteration[]
}
export type Iteration = Usage & { type?: string; model?: string }

type Price = { inp: number; w5m: number; w1h: number; r: number; out: number }

/** Dollars a token: input, cache write 5 min, cache write 1 h, cache read, output (API list prices, 2026-11-22). */
export const PRICES: Record<string, Price> = {
  'claude-opus-5-5': { inp: 4e-6, w5m: 5e-6, w1h: 8e-6, r: 0.2e-6, out: 20e-6 },
  'claude-sonnet-5-5': { inp: 2e-6, w5m: 2.5e-6, w1h: 4e-6, r: 0.1e-6, out: 10e-6 },
  'claude-haiku-5-5': { inp: 0.1e-6, w5m: 0.125e-6, w1h: 0.2e-6, r: 0.01e-6, out: 0.5e-6 },
  'claude-fable-5-2': { inp: 8e-6, w5m: 10e-6, w1h: 16e-6, r: 0.2e-6, out: 40e-6 },
}
const DEFAULT_MODEL = 'claude-opus-5-5'
const ADVISOR_MODEL = 'claude-fable-5-2'

/** A model's prices: its own, a dated id's by its prefix, else Opus's. */
export function price(model?: string): Price {
  if (model && PRICES[model]) return PRICES[model]!
  const key = model ? Object.keys(PRICES).find(k => model.startsWith(k)) : undefined
  return PRICES[key ?? DEFAULT_MODEL]!
}

const n = (x: number | undefined) => x ?? 0

/** What one iteration cost at API prices. */
export function iterCost(u: Usage, model?: string): number {
  const p = price(model)
  const w1h = n(u.cache_creation?.ephemeral_1h_input_tokens)
  const w5m = n(u.cache_creation?.ephemeral_5m_input_tokens)
  const otherW = Math.max(0, n(u.cache_creation_input_tokens) - w1h - w5m)
  return n(u.input_tokens) * p.inp + w1h * p.w1h + (w5m + otherW) * p.w5m + n(u.cache_read_input_tokens) * p.r + n(u.output_tokens) * p.out
}

/** The price of one token written to the cache in this iteration, by its own 1 h / 5 min split. */
export function writePrice(u: Usage, model?: string): number {
  const p = price(model)
  const w1h = n(u.cache_creation?.ephemeral_1h_input_tokens)
  const w5m = n(u.cache_creation?.ephemeral_5m_input_tokens)
  return w1h + w5m === 0 ? p.w1h : (w1h * p.w1h + w5m * p.w5m) / (w1h + w5m)
}

export function totalIn(u: Usage): number {
  return n(u.input_tokens) + n(u.cache_creation_input_tokens) + n(u.cache_read_input_tokens)
}

// ---- one transcript ----

export type Request = { ts: string; model: string; usage: Usage }
export type Transcript = { entrypoint?: string; requests: Request[]; bounds: string[] }

/** Reads a transcript line by line (a file can be far larger than one read): the last line of a message wins. */
export function transcriptReader(): { line(text: string): void; done(): Transcript } {
  const reqs = new Map<string, Request>()
  let entrypoint: string | undefined
  const bounds: string[] = []
  return {
    line(text) {
      // Only an answer, a compaction's mark and the first line naming the entrypoint matter: skip parsing the rest.
      if (!text.includes('"assistant"') && !text.includes('compact_boundary') && (entrypoint !== undefined || !text.includes('"entrypoint"'))) return
      let d: { type?: string; subtype?: string; entrypoint?: string; timestamp?: string; requestId?: string; message?: { id?: string; model?: string; usage?: Usage } }
      try {
        d = JSON.parse(text)
      } catch {
        return
      }
      if (!d || typeof d !== 'object') return
      entrypoint ??= d.entrypoint || undefined
      if (d.type === 'system' && d.subtype === 'compact_boundary' && d.timestamp) bounds.push(d.timestamp)
      const m = d.message
      if (d.type !== 'assistant' || !m || !m.usage || m.model === '<synthetic>') return
      // A Map keeps the first line's place and takes the last line's value, as the Python dict did.
      reqs.set(`${m.id}\u0000${d.requestId}`, { ts: d.timestamp ?? '', model: m.model ?? '', usage: m.usage })
    },
    done() {
      return { entrypoint, requests: [...reqs.values()].sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0)), bounds: bounds.sort() }
    },
  }
}

/** A request's main-model iterations and its advisor iterations (an advisor's request sums two main iterations). */
export function iterations(r: Request): { main: Iteration[]; advisor: Iteration[] } {
  const its = r.usage.iterations ?? []
  if (!its.length) return { main: [r.usage], advisor: [] }
  const main = its.filter(i => i.type === 'message')
  return { main: main.length ? main : [r.usage], advisor: its.filter(i => i.type === 'advisor_message') }
}

// ---- which transcripts ----

/** Claude Code's folder of a project's transcripts, under ~/.claude/projects/: its path with every other sign a dash. */
export function projectFolder(root: string): string {
  return root.replace(/[^A-Za-z0-9]/g, '-')
}

/** The transcripts to read among a project folder's files (paths relative to it, with `/`): sessions and their agents. */
export function transcriptFiles(paths: string[]): string[] {
  return paths.filter(p => p.endsWith('.jsonl') && !p.endsWith('journal.jsonl')).sort()
}

export type Kind = 'main' | 'subagent' | 'workflow'

/** Whether an agent carries the knowledge base, and as what: a session's own transcript sits at the folder's top. */
export function carrier(path: string, agentType: string | undefined): Kind | null {
  const sub = path.includes('/')
  const type = sub ? agentType : undefined
  if (type === undefined) return 'main'
  if (type === 'workflow-subagent') return 'workflow'
  return type === 'general-purpose' || type === 'claude' ? 'subagent' : null
}

export type Agent = { path: string; agentType?: string; transcript: Transcript }

// ---- the work ----

export type Segment = { kind: Kind; model: string; iters: Array<{ u: Usage; read: boolean }>; ctxMedian: number }

export type Workload = {
  segments: Segment[]
  /** Advisor consults: their uncached input and model. */
  advisor: Array<{ tokens: number; model: string }>
  /** What the carrying work cost at API prices: the main model, the advisor. */
  actual: number
  actualAdvisor: number
  /** Requests left out, by agent type and entrypoint: headless runs, agents that do not carry the file. */
  skipped: Record<string, number>
  /** The first and the last counted iteration's time. */
  from: string
  to: string
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  const h = s.length >> 1
  return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2
}

/** The interactive work that carried the knowledge base, cut into segments; `until` leaves out what came at or after it. */
export function workload(agents: Agent[], until?: string): Workload {
  const segments: Segment[] = []
  const advisor: Workload['advisor'] = []
  const skipped: Record<string, number> = {}
  let actual = 0
  let actualAdvisor = 0
  let from = ''
  let to = ''
  for (const a of agents) {
    const { entrypoint, requests, bounds } = a.transcript
    if (!requests.length) continue
    const kind = carrier(a.path, a.agentType)
    if (entrypoint !== 'cli' || kind === null) {
      const key = `${a.path.includes('/') ? (a.agentType ?? 'main') : 'main'}/${entrypoint ?? '?'}`
      skipped[key] = (skipped[key] ?? 0) + requests.length
      continue
    }
    let cur: Segment | null = null
    let bi = 0
    let firstTotal = 0
    for (const r of requests) {
      // A compaction starts a new segment.
      while (bi < bounds.length && r.ts >= bounds[bi]!) {
        bi++
        cur = null
      }
      if (until && r.ts >= until) continue
      const { main, advisor: adv } = iterations(r)
      for (const it of adv) {
        advisor.push({ tokens: totalIn(it), model: it.model || ADVISOR_MODEL })
        actualAdvisor += iterCost(it, it.model || ADVISOR_MODEL)
      }
      for (const it of main) {
        actual += iterCost(it, r.model)
        if (cur === null) {
          cur = { kind, model: r.model, iters: [], ctxMedian: 0 }
          segments.push(cur)
          firstTotal ||= totalIn(it)
        }
        cur.iters.push({ u: it, read: n(it.cache_read_input_tokens) >= 0.85 * firstTotal })
        if (!from || r.ts < from) from = r.ts
        if (r.ts > to) to = r.ts
      }
    }
  }
  for (const s of segments) s.ctxMedian = median(s.iters.map(i => totalIn(i.u)))
  return { segments, advisor, actual, actualAdvisor, skipped, from, to }
}

// ---- the saving ----

export type Scenario = {
  /** Topic files a main segment reads, and an agent. */
  main: number
  agent: number
  /** The net saving before extra turns, and the tokens fewer written to the cache and read from it. */
  net: number
  written: number
  read: number
  /** Extra turns a segment, and the share of more turns, at which the net is zero. */
  breakEvenTurns: number
  breakEvenShare: number
}

export type Saving = {
  delta: number
  avgTopic: number
  gross: { written: number; read: number; usd: number; advisorTokens: number; advisorUsd: number }
  byKind: Array<{ kind: Kind; iterations: number; usd: number; actual: number }>
  /** One extra turn in every segment; one extra turn for every iteration (+100% turns). */
  perTurn: number
  perIteration: number
  scenarios: Scenario[]
}

/** The saving of `delta` fewer tokens on every carrying request, gross and net of the topic files read (`avgTopic` tokens each). */
export function saving(w: Workload, delta: number, avgTopic: number, cases: Array<{ main: number; agent: number }>): Saving {
  const g = w.segments.map(s => {
    let read = 0
    let written = 0
    let usd = 0
    for (const { u, read: r } of s.iters) {
      if (r) {
        read += delta
        usd += delta * price(s.model).r
      } else {
        written += delta
        usd += delta * writePrice(u, s.model)
      }
    }
    return { read, written, usd }
  })
  const sum = (f: (x: { read: number; written: number; usd: number }) => number) => g.reduce((t, x) => t + f(x), 0)
  const gross = {
    written: sum(x => x.written),
    read: sum(x => x.read),
    usd: sum(x => x.usd),
    advisorTokens: delta * w.advisor.length,
    advisorUsd: w.advisor.reduce((t, a) => t + delta * price(a.model).inp, 0),
  }
  const byKind: Saving['byKind'] = []
  w.segments.forEach((s, i) => {
    let k = byKind.find(x => x.kind === s.kind)
    if (!k) byKind.push((k = { kind: s.kind, iterations: 0, usd: 0, actual: 0 }))
    k.iterations += s.iters.length
    k.usd += g[i]!.usd
    k.actual += s.iters.reduce((t, it) => t + iterCost(it.u, s.model), 0)
  })
  const perTurn = w.segments.reduce((t, s) => t + s.ctxMedian * price(s.model).r + 150 * price(s.model).out, 0)
  const perIteration = w.segments.reduce((t, s) => t + s.iters.reduce((u, it) => u + totalIn(it.u) * price(s.model).r + 150 * price(s.model).out, 0), 0)
  const scenarios = cases.map(({ main, agent }) => {
    let net = w.advisor.reduce((t, a) => t + (delta - Math.trunc(main * avgTopic)) * price(a.model).inp, 0)
    let written = gross.written
    let read = gross.read
    w.segments.forEach((s, i) => {
      const t = Math.trunc((s.kind === 'main' ? main : agent) * avgTopic)
      let carry = 0
      s.iters.forEach((it, idx) => {
        if (idx === 0 || !it.read) {
          carry += t * writePrice(it.u, s.model)
          written -= t
        } else {
          carry += t * price(s.model).r
          read -= t
        }
      })
      net += g[i]!.usd - carry
    })
    return { main, agent, net, written, read, breakEvenTurns: net > 0 ? net / perTurn : 0, breakEvenShare: net > 0 ? net / perIteration : 0 }
  })
  return { delta, avgTopic, gross, byKind, perTurn, perIteration, scenarios }
}

/** The usual cases (plan 15 §15.2): no topic file read, a few, more, all of them; each capped at the topics there are. */
export function cases(topics: number): Array<{ main: number; agent: number }> {
  const all = [[0, 0], [2, 1], [4, 2], [topics, 4]].map(([m, a]) => ({ main: Math.min(m!, topics), agent: Math.min(a!, topics) }))
  return all.filter((c, i) => all.findIndex(d => d.main === c.main && d.agent === c.agent) === i)
}

// ---- for the check's report ----

/** What the check shows: a replay of this project's work, the gain a single event brings, or nothing to save. */
export type Estimate =
  | { kind: 'replay'; delta: number; topics: number; work: Workload; saving: Saving }
  | { kind: 'no-work'; delta: number; topics: number; perEvent: { read: number; coldStart: number; advisor: number }; example: number }
  | { kind: 'nothing' }

/**
 * The check's estimate: the splittable part (`delta` tokens, over `topics` topics) moved out, replayed on the work.
 * Without recorded work, what one event saves, and an example day (plan 15 §15.6/1: marked as an example).
 */
export function estimate(delta: number, topics: number, work: Workload | null): Estimate {
  if (delta <= 0 || topics === 0) return { kind: 'nothing' }
  if (work && work.segments.length) {
    return { kind: 'replay', delta, topics, work, saving: saving(work, delta, delta / topics, cases(topics)) }
  }
  const p = price(DEFAULT_MODEL)
  const perEvent = { read: delta * p.r, coldStart: delta * p.w1h, advisor: delta * price(ADVISOR_MODEL).inp }
  // The example day: 300 requests in sessions with 6 cold starts, 5 subagents of 20 requests, 10 advisor consults.
  const example = (300 - 6) * perEvent.read + 6 * perEvent.coldStart + 5 * (perEvent.coldStart + 19 * perEvent.read) + 10 * perEvent.advisor
  return { kind: 'no-work', delta, topics, perEvent, example }
}

/** The scenario the report's row names: a session reads up to 4 topic files, an agent up to 2 (plan 15 §15.3). */
export function typical(s: Saving): Scenario {
  const topics = s.scenarios.at(-1)!.main
  return s.scenarios.find(c => c.main === Math.min(4, topics) && c.agent === Math.min(2, topics)) ?? s.scenarios.at(-1)!
}

// Dollars and shares with as many decimals as a small amount needs: $0.0007, $0.81, $29.8; 0.02%, 6.0%.
const usd = (x: number) => (Math.abs(x) < 0.01 ? x.toFixed(4) : Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)).replace(/^-?/, m => m + '$')
const pct = (x: number, of: number) => {
  const v = of > 0 ? (100 * x) / of : 0
  return (Math.abs(v) < 1 ? v.toFixed(2) : v.toFixed(1)) + '%'
}
const day = (ts: string) => ts.slice(0, 10)
const kTok = (x: number) => (Math.abs(x) >= 1e6 ? (x / 1e6).toFixed(2) + 'M' : Math.abs(x) >= 1e4 ? Math.round(x / 1000) + 'k' : (x / 1000).toFixed(1) + 'k')

/** The report's row. */
export function estimateRow(e: Estimate | undefined): string {
  if (!e) return 'not estimated (no transcripts read)'
  if (e.kind === 'nothing') return 'nothing to save: no always-loaded block belongs to one topic only'
  if (e.kind === 'no-work') return `no recorded work of this project yet; ~${usd(e.perEvent.coldStart)} a cold start, ~${usd(e.perEvent.read)} a cached request (see below)`
  const c = typical(e.saving)
  const total = e.work.actual + e.work.actualAdvisor
  return `~${pct(c.net, total)} (${usd(c.net)} of ${usd(total)} at API prices, ${day(e.work.from)} – ${day(e.work.to)}) if a session reads ${c.main} topic file(s) and an agent ${c.agent}; a projection, see below`
}

/** The report's section, in Markdown lines. */
export function estimateSection(e: Estimate | undefined): string[] {
  if (!e || e.kind === 'nothing') return []
  const L = ['## Estimated saving', '']
  if (e.kind === 'no-work') {
    L.push(`No interactive work of this project is recorded on this machine yet (Claude Code's local transcripts), so there is nothing to replay. Moving the splittable part (~${kTok(e.delta)} tokens) into ${e.topics} topic file(s) would save, at Opus 5.5's API prices:`, '')
    L.push(`- a request that reads the knowledge base from the cache: ${usd(e.perEvent.read)};`)
    L.push(`- a cold start (a new session or agent, or an expired cache): ${usd(e.perEvent.coldStart)};`)
    L.push(`- an advisor consult (Fable 5.2, uncached): ${usd(e.perEvent.advisor)}.`, '')
    L.push(`An example, not this project's data: a day of 300 requests in sessions with 6 cold starts, 5 subagents of 20 requests each and 10 advisor consults would save ${usd(e.example)}, before the topic files read cost part of it back. Run the check again after a few days of work for this project's own estimate.`, '')
    return L
  }
  const w = e.work
  const s = e.saving
  const total = w.actual + w.actualAdvisor
  const count = (k: Kind) => w.segments.filter(x => x.kind === k).length
  const iters = w.segments.reduce((t, x) => t + x.iters.length, 0)
  L.push(`A projection, not a measurement. The interactive work in this project's local transcripts (${day(w.from)} – ${day(w.to)}: ${w.segments.length} segments, ${count('main')} of them main sessions between compactions, ${count('subagent')} subagents, ${count('workflow')} workflow agents; ${iters} requests carrying the always-loaded part; ${usd(total)} at API prices) is counted again with ~${kTok(e.delta)} tokens fewer on every such request: the splittable part moved into ${e.topics} topic file(s) of ~${kTok(s.avgTopic)} tokens each. The topic files a session then reads cost part of it back, and so does every extra turn a read takes. Work after a split is not measured yet.`, '')
  L.push('| Topic files read (a main session / an agent) | Net saving | Break-even |', '|---|---|---|')
  for (const c of s.scenarios) {
    L.push(`| ${c.main === 0 ? 'none' : `${c.main} / ${c.agent}`} | ${usd(c.net)} (${pct(c.net, total)}) | ${c.net > 0 ? `${(100 * c.breakEvenShare).toFixed(1)}% more turns` : 'none: a loss without extra turns'} |`)
  }
  L.push('')
  L.push(`With no topic file read: ${kTok(s.gross.written)} tokens fewer written to the cache, ${kTok(s.gross.read)} fewer read${w.advisor.length ? `, ${kTok(s.gross.advisorTokens)} fewer uncached advisor input in ${w.advisor.length} consults` : ''}. One extra turn in every segment costs ${usd(s.perTurn)}.`, '')
  return L
}
