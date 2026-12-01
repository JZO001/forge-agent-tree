// The knowledge-base skills' commands (plan 20 §3), started through kb.mjs:
//   check machine <project>                 the machine part (M1–M4), as JSON
//   check prompt  <project> [--thorough]    the model's task and the blocks it labels
//   check report  <project> [--thorough] [--answer <file>]
//                                           the model's JSON answer, in a file (removed once used) or on standard
//                                           input → the verdict and the report, written under <project>/AI/.kb/ and printed;
//                                           the estimated saving replays the project's local transcripts (transcripts.ts)
//   init …, learn …                         the init's and the learning's commands (kb-write.ts)
//   optimize …                              the optimizer's commands (kb-optimize.ts)
// Thin on purpose: it reads files, standard input and arguments and writes the report; every decision is in hooks/kb/.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { check, labelWarnings, machine, parseAnswer, prompt, report, reportPaths } from '../hooks/kb/check.ts'
import type { Machine } from '../hooks/kb/check.ts'
import { POLICY, gather } from '../hooks/kb/files.ts'
import { limitsOf } from '../hooks/kb/limits.ts'
import { topicReads } from '../hooks/kb/reads.ts'
import { DETECTORS, detectorsOf, ruleEvidence } from '../hooks/kb/detectors.ts'
import { KEPT, keptOf } from '../hooks/kb/kept.ts'
import { ignores } from '../hooks/kb/refs.ts'
import { OPTIMIZE_USAGE, optimizeMain } from './kb-optimize.ts'
import { WRITE_USAGE, writeMain } from './kb-write.ts'
import { nodeHost } from './node-host.ts'
import { readSessions, readShellSessions, readWork } from './transcripts.ts'

const USAGE = 'usage: node kb.mjs check machine|prompt|report <project> [--thorough] [--answer <file>]'

const NO_KB = 'There is no knowledge base here: no CLAUDE.md, .claude/CLAUDE.md, CLAUDE.local.md or AGENTS.md. ' +
  'Nothing to check; the forge-kb-init skill can set one up.'

function machineJson(m: Machine) {
  const { texts: _texts, blocks, files, ...rest } = m
  return { ...rest, files: files.length, blocks: blocks.length, blockBytes: blocks.reduce((s, b) => s + b.bytes, 0) }
}

export async function main(argv: string[]): Promise<number> {
  const [group, cmd, project, ...flags] = argv
  if (group === 'init' || group === 'learn') return writeMain(argv)
  if (group === 'optimize') return optimizeMain(argv)
  if (group !== 'check' || !cmd || !project) {
    console.log(USAGE + '\n' + WRITE_USAGE + '\n' + OPTIMIZE_USAGE)
    return 1
  }
  const root = resolve(project)
  const thorough = flags.includes('--thorough')
  const host = nodeHost(root)
  const snap = await gather(host)
  // The project's own size limits, from its policy's line (plan 28).
  const m = machine(snap, limitsOf(await host.read(POLICY)))
  if (cmd === 'machine') {
    console.log(JSON.stringify(machineJson(m), null, 1))
    return 0
  }
  if (m.loaded.length === 0) {
    console.log(NO_KB)
    return 0
  }
  if (cmd === 'prompt') {
    console.log(prompt(m.loaded, m.blocks, thorough))
    return 0
  }
  if (cmd !== 'report') {
    console.log(USAGE)
    return 1
  }
  // The answer comes in a file (--answer, removed once used) or on standard input.
  const i = flags.indexOf('--answer')
  const answerFile = i >= 0 ? flags[i + 1] : undefined
  if (i >= 0 && !answerFile) {
    console.log(USAGE)
    return 1
  }
  if (!answerFile && process.stdin.isTTY) {
    console.log('Give the JSON answer in a file (--answer <file>) or on this command\'s standard input.')
    return 1
  }
  let raw: string
  try {
    raw = readFileSync(answerFile ? resolve(answerFile) : 0, 'utf8')
  } catch {
    console.log(`The answer file ${answerFile} cannot be read.`)
    return 1
  }
  const parsed = parseAnswer(raw, thorough)
  if (!parsed.answer) {
    console.log(['The answer was not used, because of its form:', ...parsed.errors.map(e => '- ' + e), 'Fix these and send the whole answer again.'].join('\n'))
    return 2
  }
  const at = new Date()
  // M5: this project's recorded work, from Claude Code's local transcripts (plan 15 §15).
  const work = await readWork(root)
  // The topic files' real reads in this project's recorded sessions (plan 32 §5).
  const reads = m.topics.length ? topicReads(await readSessions(root), m.topics) : undefined
  // The rule evidence (plan 33 §7): only where the learning wrote detectors.
  const detectors = detectorsOf(await host.read(DETECTORS))
  const rules = detectors.length ? ruleEvidence(detectors, await readShellSessions(root)) : undefined
  // What a tidy kept on purpose (plan 36 §4.2): listed apart, not counted.
  const kept = keptOf(await host.read(KEPT))
  const r = report(m, check(m, parsed.answer), { title: basename(root), at, mode: thorough ? 'thorough' : 'quick', work, ...(reads ? { reads } : {}), ...(rules ? { rules } : {}), kept })
  const warnings = labelWarnings(m.blocks, parsed.answer)
  const paths = reportPaths(at)
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  write(paths.md, r.md + '\n')
  // The answer stays with the report: its labels are the first sketch of a split (plan 15 §16.2), for the optimizer.
  write(paths.json, JSON.stringify({ summary: r.summary, warnings, findings: r.findings, answer: parsed.answer }, null, 1) + '\n')
  write(paths.latest, JSON.stringify(r.summary, null, 1) + '\n')
  if (answerFile) rmSync(resolve(answerFile), { force: true })
  const out = [r.md, '', '---', `The report: ${paths.md} (with ${paths.json}; ${paths.latest} for the pane).`]
  if (warnings.length) out.push('Labels: ' + warnings.join('; ') + '.')
  // The report goes into the project, and the check never touches .gitignore (plan 15 §16.11/3).
  if (!ignores(snap)(paths.latest)) out.push('Note: AI/.kb/ is not ignored by this project\'s .gitignore, so the report shows in git status. Add `AI/.kb/` to .gitignore to keep it local; the check does not change .gitignore.')
  console.log(out.join('\n'))
  return 0
}
