// The knowledge base's files (plan 20 §2): which files Claude Code loads into every session, which are topic files,
// and their blocks. A host reads and lists; `gather` reads once what the checks need, asynchronously (the mod's $.fs
// and crypto.subtle are), and every check after it is a pure, synchronous function of the snapshot it makes.
import { bytesOf, dirOf, isFence, norm, prose, sha256, spans } from './text'

export type Entry = { name: string; kind: 'file' | 'dir' | 'other' }

/** Paths are relative to the project's root, with forward slashes; '' is the root itself. */
export type Host = {
  read(path: string): Promise<string | undefined>
  list(dir: string): Promise<Entry[]>
}

export type Snapshot = {
  /** Every file of the project outside the skipped folders, sorted. */
  files: string[]
  /** The files Claude Code loads into every session: CLAUDE.md and what it imports, or AGENTS.md alone. */
  loaded: string[]
  /** The topic files the loaded text names. */
  topics: string[]
  /** The text of every file read: the loaded ones, the topic files, the .gitignore files, the state and what it names. */
  texts: Map<string, string>
  /** The SHA-256 of each text read. */
  hashes: Map<string, string>
}

// Folders that hold no knowledge base and can be large; a symbolic link is not followed either.
export const SKIP = new Set(['.git', 'node_modules', 'bin', 'obj', '.vs', '.idea', '__pycache__', '.venv', 'venv'])

/** The instruction files Claude Code loads from a project's root, in its order (their `@` imports with them). */
export const ROOTS = ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md']
export const STATE = 'AI/.kb/state.json'

/** The `@path` imports of an instruction file, as Claude Code follows them (outside code and backticks). */
export function imports(text: string): string[] {
  const out: string[] = []
  for (const [, line] of prose(text)) {
    const bare = line.replace(/`[^`]*`/g, '')
    for (const m of bare.matchAll(/(?:^|\s)@([^\s]+)/g)) {
      const ref = (m[1] ?? '').replace(/[),.;:]+$/, '')
      if (ref.startsWith('~') || !/[./]/.test(ref)) continue
      out.push(ref)
    }
  }
  return out
}

/** The knowledge base's policy: what is worth writing down, and where (the init's `AI/README.md`). */
export const POLICY = 'AI/README.md'

/**
 * Topic files: Markdown files the loaded text names, in a folder from which it names at least three. The knowledge
 * base's own folder (`AI/`, where the init puts them) counts from one, its policy aside: a young knowledge base has
 * fewer than three, and the check, the survey and the pane count it alike (plan 24, the live check).
 */
export function topicFiles(files: string[], loaded: string[], texts: Map<string, string>): string[] {
  const all = new Set(files)
  const named = new Set<string>()
  for (const f of loaded) {
    for (const { span } of spans(texts.get(f) ?? '')) {
      const p = norm(span)
      if (p.endsWith('.md') && all.has(p) && !loaded.includes(p)) named.add(p)
    }
  }
  const byDir = new Map<string, string[]>()
  for (const p of named) byDir.set(dirOf(p), [...(byDir.get(dirOf(p)) ?? []), p])
  const core = loaded.map(f => texts.get(f) ?? '').join('\n')
  const young = files.filter(f => /^AI\/[^/]+\.md$/.test(f) && f !== POLICY && !loaded.includes(f) && core.includes(f))
  return [...new Set([...[...byDir.values()].filter(ps => ps.length >= 3).flat(), ...young])].sort()
}

async function walk(host: Host, dir: string, out: string[]): Promise<string[]> {
  let entries: Entry[] = []
  try {
    entries = await host.list(dir)
  } catch {
    return out
  }
  for (const e of entries) {
    const path = dir ? dir + '/' + e.name : e.name
    if (e.kind === 'dir') {
      if (!SKIP.has(e.name)) await walk(host, path, out)
    } else if (e.kind === 'file') out.push(path)
  }
  return out
}

/** Reads what the checks need, once. */
export async function gather(host: Host): Promise<Snapshot> {
  const files = (await walk(host, '', [])).sort()
  const texts = new Map<string, string>()
  const read = async (path: string) => {
    if (texts.has(path)) return texts.get(path)
    const text = await host.read(path)
    if (text !== undefined) texts.set(path, text)
    return text
  }
  const loaded: string[] = []
  const visit = async (path: string, depth: number) => {
    if (loaded.includes(path) || depth > 5) return
    const text = await read(path)
    if (text === undefined) return
    loaded.push(path)
    for (const ref of imports(text)) await visit(norm(dirOf(path) + '/' + ref), depth + 1)
  }
  for (const root of ROOTS) await visit(root, 0)
  if (loaded.length === 0 && (await read('AGENTS.md')) !== undefined) loaded.push('AGENTS.md')
  const topics = topicFiles(files, loaded, texts)
  for (const f of topics) await read(f)
  for (const f of files) if (f === '.gitignore' || f.endsWith('/.gitignore')) await read(f)
  const state = await read(STATE)
  for (const path of Object.keys(stateFiles(state))) await read(path)
  const hashes = new Map<string, string>()
  for (const [path, text] of texts) hashes.set(path, await sha256(text))
  return { files, loaded, topics, texts, hashes }
}

/** The files a state.json records, by path; none when it is missing or not JSON. */
export function stateFiles(raw: string | undefined): Record<string, { bytes: number; sha256: string }> {
  if (raw === undefined) return {}
  try {
    const files = (JSON.parse(raw) as { files?: unknown }).files
    return files && typeof files === 'object' ? (files as Record<string, { bytes: number; sha256: string }>) : {}
  } catch {
    return {}
  }
}

// ---- blocks ----

export type BlockKind = 'heading' | 'para' | 'list' | 'table' | 'code'
export type Block = { id: number; file: string; from: number; to: number; kind: BlockKind; text: string; bytes: number }

/** A Markdown file in blocks: a heading, a paragraph, a top-level list item with what it holds, a table row, a fence. */
export function blocks(file: string, text: string, firstId: number): Block[] {
  const lines = text.split('\n').map(l => l.replace(/\r$/, ''))
  const out: Block[] = []
  let cur: { kind: BlockKind; from: number; lines: string[] } | undefined
  const close = (to: number) => {
    if (!cur) return
    const body = cur.lines.join('\n')
    if (body.trim()) out.push({ id: firstId + out.length, file, from: cur.from, to, kind: cur.kind, text: body, bytes: bytesOf(body) })
    cur = undefined
  }
  const start = (kind: BlockKind, n: number, line: string) => {
    close(n - 1)
    cur = { kind, from: n, lines: [line] }
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const n = i + 1
    if (cur?.kind === 'code') {
      cur.lines.push(line)
      if (isFence(line)) close(n)
      continue
    }
    if (isFence(line)) start('code', n, line)
    else if (/^#{1,6}\s/.test(line)) {
      start('heading', n, line)
      close(n)
    } else if (/^\s*\|/.test(line)) {
      if (/^\s*\|[\s|:-]+\|\s*$/.test(line) && cur?.kind === 'table') cur.lines.push(line) // the header's frame
      else start('table', n, line)
    } else if (/^([-*+]|\d+[.)])\s/.test(line)) start('list', n, line)
    else if (line.trim() === '') {
      const next = lines.slice(i + 1).find(l => l.trim() !== '')
      if (cur?.kind === 'list' && next !== undefined && /^\s{2,}\S/.test(next)) cur.lines.push(line)
      else close(n - 1)
    } else if (cur && (cur.kind === 'para' || cur.kind === 'list')) cur.lines.push(line)
    else start('para', n, line)
  }
  close(lines.length)
  return out
}
