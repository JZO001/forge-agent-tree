// The project's local Claude Code transcripts (~/.claude/projects/<folder>/), for the estimated saving (M5), the
// learning's digest, and the optimizer's sample and topic file reads: listed and read line by line, since one can be
// over a hundred megabytes. Every decision is in hooks/kb/savings.ts, learn.ts and reads.ts; this file only reads, and
// nothing leaves the machine.
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import type { Agent, Workload } from '../hooks/kb/savings.ts'
import { projectFolder, transcriptFiles, transcriptReader, workload } from '../hooks/kb/savings.ts'
import type { DigestEntry } from '../hooks/kb/learn.ts'
import { digestReader } from '../hooks/kb/learn.ts'
import type { Session } from '../hooks/kb/reads.ts'
import { sessionReader } from '../hooks/kb/reads.ts'
import type { ShellSession } from '../hooks/kb/detectors.ts'
import { shellReader } from '../hooks/kb/detectors.ts'

/** Where Claude Code keeps this project's transcripts. */
export function transcriptsDir(root: string): string {
  return join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects', projectFolder(root))
}

// Every file under the folder, relative, with `/`; hidden names skipped, as Python's glob does.
function walk(dir: string, at = ''): string[] {
  return readdirSync(join(dir, at), { withFileTypes: true })
    .filter(e => !e.name.startsWith('.'))
    .flatMap(e => {
      const rel = at ? `${at}/${e.name}` : e.name
      return e.isDirectory() ? walk(dir, rel) : e.isFile() ? [rel] : []
    })
}

/** The agents' transcripts in a folder; null where there is no such folder. */
export async function readAgents(dir: string): Promise<Agent[] | null> {
  if (!existsSync(dir)) return null
  const agents: Agent[] = []
  for (const rel of transcriptFiles(walk(dir))) {
    const path = join(dir, rel)
    let agentType: string | undefined
    try {
      agentType = JSON.parse(readFileSync(path.slice(0, -'.jsonl'.length) + '.meta.json', 'utf8')).agentType ?? undefined
    } catch {
      agentType = undefined
    }
    const reader = transcriptReader()
    for await (const line of createInterface({ input: createReadStream(path, 'utf8'), crlfDelay: Infinity })) reader.line(line)
    agents.push({ path: rel, agentType, transcript: reader.done() })
  }
  return agents
}

/** The project's recorded interactive work; null where nothing is recorded. */
export async function readWork(root: string, until?: string): Promise<Workload | null> {
  const agents = await readAgents(transcriptsDir(root))
  if (!agents) return null
  const w = workload(agents, until)
  return w.segments.length ? w : null
}

/**
 * A session's transcript: a file given by its path, or a session id of this project, or else the project's most
 * recently written session (a skill whose text was not given the session's id). Null where there is none.
 */
export function sessionFile(root: string, session?: string): string | null {
  if (session && session.endsWith('.jsonl') && existsSync(resolve(session))) return resolve(session)
  const dir = transcriptsDir(root)
  if (!existsSync(dir)) return null
  if (session && /^[0-9a-f][0-9a-f-]{7,}$/i.test(session) && existsSync(join(dir, session + '.jsonl'))) return join(dir, session + '.jsonl')
  const newest = readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.jsonl'))
    .map(e => ({ path: join(dir, e.name), at: statSync(join(dir, e.name)).mtimeMs }))
    .sort((a, b) => b.at - a.at)[0]
  return newest?.path ?? null
}

/** A session's entries for the learning's digest (hooks/kb/learn.ts), read line by line. */
export async function readDigest(file: string): Promise<DigestEntry[]> {
  const reader = digestReader()
  for await (const line of createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity })) reader.line(line)
  return reader.done()
}

/**
 * The project's sessions for the optimizer (hooks/kb/reads.ts): each session's own transcript (a subagent's is not
 * one), its tasks and its main thread's reads. Empty where nothing is recorded.
 */
export async function readSessions(root: string): Promise<Session[]> {
  const dir = transcriptsDir(root)
  if (!existsSync(dir)) return []
  const out: Session[] = []
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith('.jsonl')) continue
    const r = sessionReader()
    for await (const line of createInterface({ input: createReadStream(join(dir, e.name), 'utf8'), crlfDelay: Infinity })) r.line(line)
    out.push({ id: e.name.slice(0, -'.jsonl'.length), ...r.done() })
  }
  return out
}

/**
 * The project's sessions for the rule evidence (hooks/kb/detectors.ts, plan 33 §7): each session's own transcript, its
 * main thread's shell commands and their output. Empty where nothing is recorded.
 */
export async function readShellSessions(root: string): Promise<ShellSession[]> {
  const dir = transcriptsDir(root)
  if (!existsSync(dir)) return []
  const out: ShellSession[] = []
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith('.jsonl')) continue
    const r = shellReader()
    for await (const line of createInterface({ input: createReadStream(join(dir, e.name), 'utf8'), crlfDelay: Infinity })) r.line(line)
    out.push({ id: e.name.slice(0, -'.jsonl'.length), ...r.done() })
  }
  return out
}
