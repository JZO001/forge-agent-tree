// The project's local Claude Code transcripts (~/.claude/projects/<folder>/), for the estimated saving (M5): listed
// and read line by line, since one can be over a hundred megabytes. Every decision is in hooks/kb/savings.ts; this
// file only reads, and nothing leaves the machine.
import { createReadStream, existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import type { Agent, Workload } from '../hooks/kb/savings.ts'
import { projectFolder, transcriptFiles, transcriptReader, workload } from '../hooks/kb/savings.ts'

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
