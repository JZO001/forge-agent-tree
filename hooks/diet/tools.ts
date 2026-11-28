// Token Diet, tools (plan 33 §3, §5): what the session loads on every request and what this project never uses. Pure:
// the loaded part comes from `$.session.usage({ breakdown: 'summary' })` (free, local), the use from the project's
// transcripts. A tool is proposed for leaving out only on strong evidence, and the person's own tools never are.
import type { DietGroup, DietMeasure, DietOut } from '../../types'
import type { Call } from './calls'
import { price } from '../kb/savings'

/** The work surface, the person's own tools and the web: never proposed (plan 33 §5). */
export const PROTECTED = new Set([
  'Bash', 'PowerShell', 'Read', 'Edit', 'MultiEdit', 'Write', 'Grep', 'Glob', 'NotebookRead', 'LS',
  'AskUserQuestion', 'EnterPlanMode', 'ExitPlanMode', 'TodoWrite', 'TaskCreate', 'TaskUpdate', 'TaskGet', 'TaskList', 'TaskOutput', 'TaskStop',
  'Agent', 'Task', 'Skill', 'ToolSearch', 'Monitor', 'SendMessage', 'ListAgents', 'WebFetch', 'WebSearch',
])
/** Rarely used, but dear to miss: proposed only after this many times the evidence. */
export const HIGH_RISK: Readonly<Record<string, number>> = { NotebookEdit: 3 }
/** A proposal needs the window to hold at least this many interactive sessions, over at least this many days. */
export const MIN_SESSIONS = 10
export const MIN_DAYS = 14
const DAY = 24 * 3600 * 1000

/**
 * What a deferred tool's line in the listing costs: its name and a separator at about four characters a token
 * (plan 33 §16: 111 lines took 4 992 characters, 19 of them 758, so a line is 40–45 characters, 10–11 tokens).
 */
export function lineTokens(name: string): number {
  return Math.ceil((name.length + 3) / 4)
}

/** The part of a context breakdown the Token Diet reads (the engine's object fits it). */
export type BreakdownLike = {
  systemTools?: ReadonlyArray<{ name: string; tokens: number }>
  deferredBuiltinTools?: ReadonlyArray<{ name: string; tokens: number; isLoaded: boolean }>
  mcpTools?: ReadonlyArray<{ name: string; serverName: string; tokens: number; isLoaded: boolean }>
  skills?: { tokens: number; skillFrontmatter: ReadonlyArray<{ name: string; source: string; pluginName?: string; tokens: number }> }
  agents?: ReadonlyArray<{ agentType: string; source: string; tokens: number }>
}

export type Group = 'builtin' | 'mcp' | 'skill' | 'agent'
export type Loaded = { name: string; group: Group; server?: string; plugin?: string; perRequest: number; deferred: boolean }

/** What each request carries: a loaded schema's tokens, or a deferred tool's line in the listing. */
export function loadedOf(b: BreakdownLike): Loaded[] {
  const out: Loaded[] = []
  for (const t of b.systemTools ?? []) out.push({ name: t.name, group: 'builtin', perRequest: t.tokens, deferred: false })
  for (const t of b.deferredBuiltinTools ?? []) out.push({ name: t.name, group: 'builtin', perRequest: t.isLoaded ? t.tokens : lineTokens(t.name), deferred: !t.isLoaded })
  for (const t of b.mcpTools ?? []) out.push({ name: t.name, group: 'mcp', server: t.serverName, perRequest: t.isLoaded ? t.tokens : lineTokens(t.name), deferred: !t.isLoaded })
  for (const s of b.skills?.skillFrontmatter ?? []) out.push({ name: s.name, group: 'skill', plugin: s.pluginName, perRequest: s.tokens, deferred: false })
  for (const a of b.agents ?? []) out.push({ name: a.agentType, group: 'agent', perRequest: a.tokens, deferred: false })
  return out
}

/** What one session used: its tools (its agents' too), the skills it invoked and the agent types it started. */
export type SessionUse = { id: string; start: string; interactive: boolean; prompts: number; tools: Set<string>; skills: Set<string>; agents: Set<string> }

export function useOf(id: string, start: string, interactive: boolean, prompts: number, calls: readonly Call[]): SessionUse {
  const u: SessionUse = { id, start, interactive, prompts, tools: new Set(), skills: new Set(), agents: new Set() }
  for (const c of calls) {
    u.tools.add(c.tool)
    const skill = c.input['skill'] ?? c.input['command']
    if (c.tool === 'Skill' && typeof skill === 'string') u.skills.add(skill.replace(/^\//, ''))
    const type = c.input['subagent_type']
    if ((c.tool === 'Agent' || c.tool === 'Task') && typeof type === 'string') u.agents.add(type)
  }
  return u
}

const usedIn = (l: Loaded, u: SessionUse) =>
  l.group === 'skill' ? u.skills.has(l.name) || [...u.skills].some(s => s.endsWith(':' + l.name)) : l.group === 'agent' ? u.agents.has(l.name) : u.tools.has(l.name)

/** The interactive sessions of the window, oldest first, and the days they span. */
function spanOf(sessions: readonly SessionUse[]): { list: SessionUse[]; days: number } {
  const list = sessions.filter(s => s.interactive && s.prompts > 0).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0))
  const first = Date.parse(list[0]?.start ?? '')
  const last = Date.parse(list[list.length - 1]?.start ?? '')
  return { list, days: Number.isNaN(first) || Number.isNaN(last) ? 0 : (last - first) / DAY }
}

/** What the session loads that the window never used and that is not protected: the "unused here" part. */
export function unused(loaded: readonly Loaded[], sessions: readonly SessionUse[]): Loaded[] {
  const { list } = spanOf(sessions)
  return loaded.filter(l => !PROTECTED.has(l.name) && !list.some(u => usedIn(l, u)))
}

/**
 * What outlives the window of the newest sessions (plan 33 §5): each interactive session read, by its day, and each
 * tool's last day of use (`YYYY-MM-DD`). The window holds 30 sessions, which a busy project fills in a week or so; the
 * ledger lets the evidence for leaving a tool out span the days it asks for, with no file read twice.
 */
export type Ledger = { sessions: Record<string, string>; used: Record<string, string> }

/** How far back the ledger keeps a session or a tool's last use, in days from the newest day it knows. */
export const LEDGER_DAYS = 60

/**
 * Whether the evidence is enough to propose leaving out a tool, or a server whose tools are `names` (plan 33 §5): since
 * the last use of any of them, MIN_SESSIONS interactive sessions over MIN_DAYS, a high-risk tool (NotebookEdit) its
 * factor times both. From the ledger; without one, from the window's sessions (where it went unused in every one).
 * A session on the day of the last use does not count: it may have come before it.
 */
export function enoughFor(evidence: Ledger | readonly SessionUse[], name: string, names: readonly string[] = [name]): boolean {
  const factor = HIGH_RISK[name] ?? 1
  if (Array.isArray(evidence)) {
    const { list, days } = spanOf(evidence as readonly SessionUse[])
    return list.length >= MIN_SESSIONS * factor && days >= MIN_DAYS * factor
  }
  const ledger = evidence as Ledger
  const last = names.map(n => ledger.used[n] ?? '').sort().at(-1) ?? ''
  const days = Object.values(ledger.sessions)
    .filter(d => d > last)
    .sort()
  if (days.length < MIN_SESSIONS * factor) return false
  return (Date.parse(days[days.length - 1]!) - Date.parse(days[0]!)) / DAY >= MIN_DAYS * factor
}

/** An MCP tool's server, as its name spells it (`mcp__<server>__<tool>`). */
export function serverOf(name: string): string {
  return name.split('__')[1] ?? ''
}

/**
 * The tool names a `tool.list` answer leaves out (plan 33 §5): the tools the person left out by name, and every tool
 * of a server they left out (by its key, as the tools' names spell it). Never a protected one.
 */
export function leftOutNames(tools: ReadonlyArray<{ name: string; mcp: boolean }>, out: ReadonlySet<string>): Set<string> {
  const names = new Set<string>()
  for (const t of tools) {
    if (PROTECTED.has(t.name)) continue
    if (out.has(t.name) || (t.mcp && out.has(serverOf(t.name)))) names.add(t.name)
  }
  return names
}

/**
 * A week's cost of carrying `tokens` more on every request (plan 33 §3): each main session's requests of the last
 * seven days at its model's cache read price, and one cache write for each such session. A lower bound: only the main
 * thread's requests are counted. None without a request in the week.
 */
export function weeklyOf(tokens: number, requests: ReadonlyArray<{ perDay: Record<string, number>; model?: string }>, now: number): number | undefined {
  const from = new Date(now - 7 * DAY).toISOString().slice(0, 10)
  let usd = 0
  let any = false
  for (const r of requests) {
    let n = 0
    for (const [day, k] of Object.entries(r.perDay)) if (day >= from) n += k
    if (n === 0) continue
    any = true
    usd += n * tokens * price(r.model).r + tokens * price(r.model).w1h
  }
  return any ? usd : undefined
}

/**
 * The measurement with what the person gave back while the running session still goes without it (plan 33 §5, the
 * live check of 2026-11-28): Claude Code asks for the session's tools once a turn, so a tool given back after a removal
 * that turn comes back only at the next turn or session, and the session's list the measurement reads lacks it. Each
 * such one shows where it belongs, kept, at the size it had when it was left out; one the list holds already is left
 * as the measurement found it. Nothing while there are too few sessions to show the tools.
 */
export function withGivenBack(m: DietMeasure, back: ReadonlyArray<DietOut>, present: ReadonlySet<string>): DietMeasure {
  if (m.sessions < MIN_MEASURE) return m
  const add = back.filter(b => !present.has(b.name) && !m.items.some(i => i.name === b.name))
  if (add.length === 0) return m
  const groups = { ...m.groups }
  for (const b of add) {
    const g = groups[b.group] ?? { n: 0, tokens: 0 }
    groups[b.group] = { n: g.n + 1, tokens: g.tokens + b.tokens }
  }
  const items = [...m.items, ...add.map(b => ({ name: b.name, group: b.group, tokens: b.tokens, ...(b.tools !== undefined ? { tools: b.tools } : {}), kept: true as const }))]
  return {
    ...m,
    groups,
    tokens: m.tokens + add.reduce((n, b) => n + b.tokens, 0),
    items: items.sort((x, y) => y.tokens - x.tokens || (x.name < y.name ? -1 : 1)),
  }
}

// ── the measurement (plan 33 §3, §16) ────────────────────────────────────

/** Unused is claimed from this many interactive sessions on; with fewer the page says how many it has. */
export const MIN_MEASURE = 3
/** A file's request counts are kept for this many days, the newest. */
export const KEEP_DAYS = 14

/**
 * What one transcript showed, read so far: a transcript only grows, so a later read goes on from `read` (the end of
 * its last whole line). Counts and names only; no text of the work is kept.
 */
export type FileUse = {
  read: number
  start?: string
  cli?: boolean
  prompts: number
  tools: string[]
  skills: string[]
  agents: string[]
  /** Requests by day (`YYYY-MM-DD`), the newest KEEP_DAYS, and the model of the last one. */
  perDay: Record<string, number>
  model?: string
  /** The newest request's tool schemas, in tokens by name (its `api-request` line: Claude Code's own record). */
  shape?: Record<string, number>
  /** The MCP servers' instructions the conversation carries, in tokens by server (its attachments). */
  instructions?: Record<string, number>
}

export const emptyUse = (): FileUse => ({ read: 0, prompts: 0, tools: [], skills: [], agents: [], perDay: {} })

/** An MCP server's key as its tools spell it (`claude.ai Atlassian Rovo (2)` → `claude_ai_Atlassian_Rovo_2`). */
export function serverKey(name: string): string {
  return name.replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '')
}

type UseLine = {
  type?: string
  timestamp?: string
  entrypoint?: string
  isMeta?: boolean
  message?: { id?: string; model?: string; usage?: unknown; content?: unknown }
  attachment?: { type?: string; addedNames?: unknown; addedBlocks?: unknown; removedNames?: unknown }
  shape?: { tools?: Array<{ name?: string }> }
}

const PROMPT_SKIP = /^\s*<(command-name|command-message|local-command-stdout|local-command-caveat|task-notification|bash-input|bash-stdout|system-reminder)|^\s*\[Request interrupted/

/** Reads a transcript's lines on from where `prev` stopped; `done(read)` takes the offset of its last whole line's end. */
export function useReader(prev?: FileUse): { line(text: string): void; done(read: number): FileUse } {
  const u: FileUse = prev ? { ...prev, perDay: { ...prev.perDay } } : emptyUse()
  const tools = new Set(u.tools)
  const skills = new Set(u.skills)
  const agents = new Set(u.agents)
  let lastId = ''
  return {
    line(text) {
      const isShape = text.startsWith('{"type":"api-request')
      if (isShape && !text.includes('"shape"')) return
      if (!isShape && !text.includes('"assistant"') && !text.includes('"user"') && !text.includes('mcp_instructions_delta') && (u.start !== undefined || !text.includes('"entrypoint"'))) return
      // A tool's result is the bulk of a transcript and tells nothing here.
      if (!isShape && text.includes('"tool_result"') && !text.includes('"tool_use"')) return
      let d: UseLine
      try {
        d = JSON.parse(text) as UseLine
      } catch {
        return
      }
      if (!d || typeof d !== 'object') return
      if (isShape) {
        const list = d.shape?.tools
        if (Array.isArray(list)) u.shape = Object.fromEntries(list.filter(t => typeof t?.name === 'string').map(t => [t.name as string, Math.ceil(JSON.stringify(t).length / 4)]))
        return
      }
      u.start ??= d.timestamp
      if (u.cli === undefined && d.entrypoint) u.cli = d.entrypoint === 'cli'
      const a = d.attachment
      if (d.type === 'attachment' && a?.type === 'mcp_instructions_delta') {
        const names = Array.isArray(a.addedNames) ? (a.addedNames as unknown[]) : []
        const blocks = Array.isArray(a.addedBlocks) ? (a.addedBlocks as unknown[]) : []
        const inst = { ...(u.instructions ?? {}) }
        names.forEach((n, k) => {
          if (typeof n === 'string') inst[serverKey(n)] = Math.ceil(String(blocks[k] ?? '').length / 4)
        })
        for (const n of Array.isArray(a.removedNames) ? (a.removedNames as unknown[]) : []) if (typeof n === 'string') delete inst[serverKey(n)]
        u.instructions = inst
        return
      }
      if (d.isMeta) return
      const content = d.message?.content
      if (d.type === 'user') {
        if (typeof content === 'string' && content.trim() && !PROMPT_SKIP.test(content)) u.prompts++
        return
      }
      if (d.type !== 'assistant') return
      // A message is written a line a block, each with its usage: one request a message id.
      const id = d.message?.id ?? ''
      if (id && id !== lastId && d.message?.usage) {
        lastId = id
        const day = (d.timestamp ?? '').slice(0, 10)
        if (day) u.perDay[day] = (u.perDay[day] ?? 0) + 1
        if (d.message?.model && d.message.model !== '<synthetic>') u.model = d.message.model
      }
      if (!Array.isArray(content)) return
      for (const b of content as Array<{ type?: string; name?: string; input?: Record<string, unknown> }>) {
        if (!b || b.type !== 'tool_use' || !b.name) continue
        tools.add(b.name)
        const skill = b.input?.['skill']
        if (b.name === 'Skill' && typeof skill === 'string') skills.add(skill.replace(/^\//, ''))
        const type = b.input?.['subagent_type']
        if ((b.name === 'Agent' || b.name === 'Task') && typeof type === 'string') agents.add(type)
      }
    },
    done(read) {
      const days = Object.keys(u.perDay).sort().slice(-KEEP_DAYS)
      return { ...u, read, tools: [...tools], skills: [...skills], agents: [...agents], perDay: Object.fromEntries(days.map(d => [d, u.perDay[d] ?? 0])) }
    },
  }
}

/** A session's use: its own file's and its agents' files' together. */
export function sessionUse(id: string, main: FileUse, agents: readonly FileUse[]): SessionUse {
  const all = [main, ...agents]
  return {
    id,
    start: main.start ?? '',
    interactive: main.cli === true,
    prompts: main.prompts,
    tools: new Set(all.flatMap(f => f.tools)),
    skills: new Set(all.flatMap(f => f.skills)),
    agents: new Set(all.flatMap(f => f.agents)),
  }
}

export type MeasureInput = {
  breakdown?: BreakdownLike
  /** The session's tools (`$.tool.list()`): names and whether MCP. */
  tools: ReadonlyArray<{ name: string; mcp: boolean }>
  shape?: Record<string, number>
  instructions?: Record<string, number>
  sessions: readonly SessionUse[]
  /** The main sessions' requests by day, and the model of each. */
  requests: ReadonlyArray<{ perDay: Record<string, number>; model?: string }>
  now: number
  /** What the person left out (names, servers' keys): no request carries it, so it is not unused (plan 33 §5). */
  out?: ReadonlySet<string>
  /** What the person kept: still unused, never proposed. */
  kept?: ReadonlySet<string>
  /** The ledger the evidence for a proposal rests on; without one, the window's sessions. */
  ledger?: Ledger
}

/**
 * What every request carries that the window never used (plan 33 §3), by group and one by one. A built-in tool's size
 * comes from the breakdown where it itemizes them, else from the newest recorded request (exact; one not in it is
 * deferred: its line), else its line marked as an estimate. An MCP server counts when none of its tools was used, its
 * instructions with it; a skill or an agent type when it was never started. A tool or a server is proposed for leaving
 * out where the evidence is enough (`enoughFor`, from the ledger) and the person did not keep it; one they left out is
 * not counted.
 */
export function measure(i: MeasureInput): DietMeasure {
  const { list, days } = spanOf(i.sessions)
  const base: DietMeasure = { at: i.now, sessions: list.length, days: Math.round(days), groups: {}, tokens: 0, items: [], estimated: false }
  if (list.length < MIN_MEASURE) return base
  const used = (pred: (u: SessionUse) => boolean) => list.some(pred)
  const b = i.breakdown ?? {}
  const sys = new Map((b.systemTools ?? []).map(t => [t.name, t.tokens]))
  const deferred = new Map((b.deferredBuiltinTools ?? []).map(t => [t.name, t]))
  let estimated = false
  const builtinCost = (name: string): number => {
    const known = sys.get(name)
    if (known !== undefined) return known
    const d = deferred.get(name)
    if (d) return d.isLoaded ? d.tokens : lineTokens(name)
    if (i.shape) return i.shape[name] ?? lineTokens(name)
    estimated = true
    return lineTokens(name)
  }
  const groups: DietMeasure['groups'] = {}
  const add = (g: DietGroup, tokens: number) => {
    const x = (groups[g] ??= { n: 0, tokens: 0 })
    x.n++
    x.tokens += tokens
  }
  const items: DietMeasure['items'] = []
  const markOf = (name: string, names: readonly string[] = [name]): { proposed?: true; kept?: true } =>
    i.kept?.has(name) ? { kept: true } : enoughFor(i.ledger ?? i.sessions, name, names) ? { proposed: true } : {}
  for (const t of i.tools) {
    if (t.mcp || t.name === 'DeferredToolPlaceholder' || t.name === 'advisor' || PROTECTED.has(t.name) || i.out?.has(t.name) || used(u => u.tools.has(t.name))) continue
    const cost = builtinCost(t.name)
    add('builtin', cost)
    items.push({ name: t.name, group: 'builtin', tokens: cost, ...markOf(t.name) })
  }
  // The MCP tools: the breakdown's own record where it has one, else a line a tool.
  const mcpTools = b.mcpTools?.length
    ? b.mcpTools.map(t => ({ name: t.name, server: t.serverName, cost: t.isLoaded ? t.tokens : lineTokens(t.name) }))
    : i.tools.filter(t => t.mcp).map(t => ({ name: t.name, server: serverOf(t.name), cost: lineTokens(t.name) }))
  const servers = new Map<string, { names: string[]; cost: number }>()
  for (const t of mcpTools) {
    const key = serverKey(t.server)
    const s = servers.get(key) ?? { names: [], cost: 0 }
    s.names.push(t.name)
    s.cost += t.cost
    servers.set(key, s)
  }
  for (const [server, s] of servers) {
    if (i.out?.has(server) || used(u => s.names.some(n => u.tools.has(n)))) continue
    const g = (groups.mcp ??= { n: 0, tokens: 0 })
    g.n++
    g.tokens += s.cost
    items.push({ name: server, group: 'mcp', tokens: s.cost, tools: s.names.length, ...markOf(server, s.names) })
    const inst = i.instructions?.[server]
    if (inst) add('instructions', inst)
  }
  for (const s of b.skills?.skillFrontmatter ?? []) if (!used(u => u.skills.has(s.name) || [...u.skills].some(x => x.endsWith(':' + s.name)))) add('skill', s.tokens)
  for (const a of b.agents ?? []) if (!used(u => u.agents.has(a.agentType))) add('agent', a.tokens)
  const tokens = Object.values(groups).reduce((n, g) => n + (g?.tokens ?? 0), 0)
  const weekly = weeklyOf(tokens, i.requests, i.now)
  return { ...base, groups, tokens, items: items.sort((x, y) => y.tokens - x.tokens || (x.name < y.name ? -1 : 1)), estimated, ...(weekly !== undefined ? { weekly } : {}) }
}
