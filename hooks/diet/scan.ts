// Token Diet (plan 33 §2): reading a project's local transcripts for the measurement, a little at a time. Pure over an
// async host (the mod hands in `$.fs`; a test, files in memory). A transcript only grows, so each file is read on from
// where the last scan stopped; a session that did not change is not read again. The record it keeps is counts and
// names only, small enough for the store.
import type { DietMeasure } from '../../types'
import { LEDGER_DAYS, emptyUse, sessionUse, useReader } from './tools'
import type { FileUse, Ledger, SessionUse } from './tools'

/** The newest this many sessions are read: the window the measurement rests on. */
export const SCAN_SESSIONS = 30
/** A read takes at most this many bytes (`$.fs` refuses a whole read over 4 MiB). */
export const CHUNK = 4 * 1024 * 1024

export type DietEntry = { name: string; kind: 'file' | 'dir' | 'other'; size: number; mtimeMs: number }
export type DietHost = {
  list(dir: string): Promise<readonly DietEntry[]>
  readRange(path: string, offset: number, length: number): Promise<string>
}

/** One session as read so far: its own transcript, and its agents' files (how far each was read, what they used). */
export type SessionRecord = {
  size: number
  mtime: number
  main: FileUse
  agentRead: Record<string, number>
  agentTools: string[]
  agentSkills: string[]
  agentAgents: string[]
}
/** What the store keeps for a project: its sessions as read, and the last measurement. */
export type DietRecord = { sessions: Record<string, SessionRecord>; ledger?: Ledger; measure?: DietMeasure }

const DAY = 24 * 3600 * 1000

/** A session's last day of work: its newest request's, else its start's. */
function lastDay(main: FileUse): string | undefined {
  return Object.keys(main.perDay).sort().at(-1) ?? main.start?.slice(0, 10)
}

/**
 * The ledger after a scan (plan 33 §5): each session read since the last scan (`now`'s records that are not `before`'s)
 * adds its tools' use on its last day, and itself by its start's day where it is interactive and has a prompt. What
 * lies LEDGER_DAYS before the newest day it knows goes.
 */
export function foldLedger(prev: Ledger | undefined, before: Readonly<Record<string, SessionRecord>>, now: Readonly<Record<string, SessionRecord>>): Ledger {
  const sessions = { ...(prev?.sessions ?? {}) }
  const used = { ...(prev?.used ?? {}) }
  for (const [id, s] of Object.entries(now)) {
    if (before[id] === s) continue
    const day = lastDay(s.main)
    if (!day) continue
    for (const t of [...s.main.tools, ...s.agentTools]) if ((used[t] ?? '') < day) used[t] = day
    if (s.main.cli === true && s.main.prompts > 0) sessions[id] = (s.main.start ?? day).slice(0, 10)
  }
  const newest = [...Object.values(sessions), ...Object.values(used)].sort().at(-1)
  if (newest) {
    const cut = new Date(Date.parse(newest) - LEDGER_DAYS * DAY).toISOString().slice(0, 10)
    for (const [k, d] of Object.entries(sessions)) if (d < cut) delete sessions[k]
    for (const [k, d] of Object.entries(used)) if (d < cut) delete used[k]
  }
  return { sessions, used }
}

const encoder = new TextEncoder()

/**
 * Reads `path` from byte `from` to `size`, a chunk at a time, and hands each whole line to `line`; returns where the
 * last whole line ended. A line longer than a chunk (a tool's huge result) is skipped; the last line, not yet ended,
 * waits for the next scan.
 */
export async function readLines(host: DietHost, path: string, from: number, size: number, line: (text: string) => void, chunk = CHUNK): Promise<number> {
  let at = from
  let skipping = false
  while (at < size) {
    const length = Math.min(chunk, size - at)
    const text = await host.readRange(path, at, length)
    const end = text.lastIndexOf('\n')
    if (end < 0) {
      if (length < chunk) break
      at += length
      skipping = true
      continue
    }
    text
      .slice(0, end)
      .split('\n')
      .forEach((part, i) => {
        if (i === 0 && skipping) return
        line(part.endsWith('\r') ? part.slice(0, -1) : part)
      })
    skipping = false
    at += encoder.encode(text.slice(0, end + 1)).length
  }
  return at
}

const fresh = (): SessionRecord => ({ size: 0, mtime: 0, main: emptyUse(), agentRead: {}, agentTools: [], agentSkills: [], agentAgents: [] })

/** Every transcript under a session's agents' folder (`subagents/`, its workflows' folders too), relative to it. */
async function agentFiles(host: DietHost, dir: string, rel = ''): Promise<Array<DietEntry & { rel: string }>> {
  const out: Array<DietEntry & { rel: string }> = []
  for (const e of await host.list(rel ? `${dir}/${rel}` : dir).catch(() => [] as DietEntry[])) {
    const path = rel ? `${rel}/${e.name}` : e.name
    if (e.kind === 'dir') out.push(...(await agentFiles(host, dir, path)))
    else if (e.kind === 'file' && e.name.endsWith('.jsonl')) out.push({ ...e, rel: path })
  }
  return out
}

/** A session's agents' files read on from where each stopped, what they used merged into the record. */
async function scanAgents(host: DietHost, dir: string, rec: SessionRecord): Promise<SessionRecord> {
  const read = { ...rec.agentRead }
  let use: FileUse = { ...emptyUse(), tools: rec.agentTools, skills: rec.agentSkills, agents: rec.agentAgents }
  for (const f of await agentFiles(host, dir)) {
    const from = read[f.rel] ?? 0
    if (f.size <= from) continue
    const r = useReader({ ...use, read: from })
    const to = await readLines(host, `${dir}/${f.rel}`, from, f.size, t => r.line(t))
    use = r.done(to)
    read[f.rel] = to
  }
  return { ...rec, agentRead: read, agentTools: use.tools, agentSkills: use.skills, agentAgents: use.agents }
}

/**
 * Scans a project's transcripts folder: the newest SCAN_SESSIONS sessions, each read on from where the last scan
 * stopped (a file that did not change is not read; one that shrank is read again from its start). Only the newest
 * session keeps its request shape and the servers' instructions.
 */
export async function scanProject(host: DietHost, dir: string, prev: DietRecord | undefined): Promise<DietRecord> {
  const entries = await host.list(dir).catch(() => [] as DietEntry[])
  const mains = entries
    .filter(e => e.kind === 'file' && e.name.endsWith('.jsonl') && !e.name.endsWith('journal.jsonl'))
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .slice(0, SCAN_SESSIONS)
  const sessions: Record<string, SessionRecord> = {}
  // A session's agents' folder is looked into only where it is there: listing one that is not puts an error in the
  // debug log for every session without agents (the live check of 2026-11-28).
  const folders = new Set(entries.filter(e => e.kind === 'dir').map(e => e.name))
  for (const e of mains) {
    const id = e.name.replace(/\.jsonl$/, '')
    const old = prev?.sessions[id]
    if (old && old.size === e.size && old.mtime === e.mtimeMs) {
      sessions[id] = old
      continue
    }
    let rec = old && e.size >= old.main.read ? old : fresh()
    const r = useReader(rec.main)
    const to = await readLines(host, `${dir}/${e.name}`, rec.main.read, e.size, t => r.line(t))
    rec = { ...rec, size: e.size, mtime: e.mtimeMs, main: r.done(to) }
    sessions[id] = folders.has(id) ? await scanAgents(host, `${dir}/${id}/subagents`, rec) : rec
  }
  // What outlives the window: the sessions read and each tool's last day of use (plan 33 §5).
  const ledger = foldLedger(prev?.ledger, prev?.sessions ?? {}, sessions)
  // The request shape and the instructions of the newest session that has them; none of the others' (the store's size).
  const newest = Object.entries(sessions).sort((a, b) => b[1].mtime - a[1].mtime)
  const withShape = newest.find(([, s]) => s.main.shape)?.[0]
  const withInst = newest.find(([, s]) => s.main.instructions)?.[0]
  for (const [id, s] of Object.entries(sessions)) {
    if (id === withShape && id === withInst) continue
    const main = { ...s.main }
    if (id !== withShape) delete main.shape
    if (id !== withInst) delete main.instructions
    sessions[id] = { ...s, main }
  }
  return { sessions, ledger, ...(prev?.measure ? { measure: prev.measure } : {}) }
}

/** What the measurement needs from the record: the sessions' use, their requests, the newest shape and instructions. */
export function usesOf(rec: DietRecord): {
  sessions: SessionUse[]
  requests: Array<{ perDay: Record<string, number>; model?: string }>
  shape?: Record<string, number>
  instructions?: Record<string, number>
  ledger?: Ledger
} {
  const list = Object.entries(rec.sessions)
  const sessions = list.map(([id, s]) => sessionUse(id, s.main, [{ ...emptyUse(), tools: s.agentTools, skills: s.agentSkills, agents: s.agentAgents }]))
  const requests = list.map(([, s]) => ({ perDay: s.main.perDay, ...(s.main.model ? { model: s.main.model } : {}) }))
  const shape = list.find(([, s]) => s.main.shape)?.[1].main.shape
  const instructions = list.find(([, s]) => s.main.instructions)?.[1].main.instructions
  return { sessions, requests, ...(shape ? { shape } : {}), ...(instructions ? { instructions } : {}), ...(rec.ledger ? { ledger: rec.ledger } : {}) }
}
