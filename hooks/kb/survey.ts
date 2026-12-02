// The init's survey (plan 21 §2.1, §3.1): what knowledge base a project has, and what the frame lacks. Facts only, from
// the snapshot: which instruction files Claude Code loads, whether they name topic files, whether there is a policy and
// a learning rule, other tools' instruction files, and the project's shape (manifests, CI, documents, top folders).
// The model reads what a script cannot judge; the pane will tell from the same code whether there is a knowledge base.
import type { Host, Snapshot } from './files'
import { POLICY, SKIP, gather, imports } from './files'
import { BYTES_PER_TOKEN } from './measure'
import { limitsOf } from './limits'
import { ignores } from './refs'
import { bytesOf, dirOf, norm } from './text'

/**
 * - none: no instruction file of the project's own (a personal CLAUDE.local.md alone is none);
 * - claude-only: a CLAUDE.md with content and no AGENTS.md;
 * - core-without-map: a core that names no topic file;
 * - kb: a core that names its topic files.
 */
export type KbCase = 'none' | 'claude-only' | 'core-without-map' | 'kb'

export type Survey = {
  case: KbCase
  /** The files Claude Code loads into every session, with their size. */
  loaded: Array<{ path: string; bytes: number }>
  coreBytes: number
  coreTokens: number
  /** CLAUDE.md, .claude/CLAUDE.md and CLAUDE.local.md where they exist; `redirect` when one imports AGENTS.md. */
  claude: Array<{ path: string; bytes: number; redirect: boolean }>
  agents: { bytes: number; loaded: boolean } | null
  /** The Markdown files the core names that exist, outside the core itself: its topic files. */
  topics: string[]
  /** The topic files' folder's other Markdown files the core does not name. */
  unmapped: string[]
  policy: string | null
  /** Whether the policy carries the size limits' line (plan 28); null where there is no policy, or it was not read. */
  limitsLine: boolean | null
  /** The core names the learning log, the mark of the learning rule (the template's `AI/.kb/learn-log.md`). */
  learningRule: boolean
  kbIgnored: boolean
  state: boolean
  otherTools: string[]
  manifests: string[]
  ci: string[]
  docs: string[]
  folders: Array<{ name: string; files: number }>
  rootFiles: number
  files: number
  /** What the frame lacks, for a project that has a core: in the words the init's skill uses. */
  missing: string[]
}

const CLAUDES = ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md']
const LEARN_LOG = 'learn-log.md'

const OTHER_TOOLS = [/^\.github\/copilot-instructions\.md$/, /^\.github\/instructions\/.+\.md$/, /^\.cursorrules$/, /^\.cursor\/rules\/.+/,
  /^GEMINI\.md$/, /^\.windsurfrules$/, /^\.windsurf\/rules\/.+/, /^\.clinerules(\/.+)?$/, /^\.continuerules$/]
const MANIFEST = /^(package\.json|pyproject\.toml|setup\.py|requirements\.txt|Pipfile|Cargo\.toml|go\.mod|pom\.xml|build\.gradle(\.kts)?|settings\.gradle(\.kts)?|Gemfile|composer\.json|Makefile|CMakeLists\.txt|deno\.jsonc?|global\.json|Directory\.Build\.props|mix\.exs|pubspec\.yaml|.+\.(csproj|fsproj|vbproj|sln|slnx))$/
const CI = [/^\.github\/workflows\/[^/]+\.ya?ml$/, /^azure-pipelines\.ya?ml$/, /^\.gitlab-ci\.ya?ml$/, /^Jenkinsfile$/, /^\.circleci\/config\.ya?ml$/,
  /^bitbucket-pipelines\.ya?ml$/, /^\.travis\.ya?ml$/, /^appveyor\.ya?ml$/, /^\.azure-pipelines\/.+\.ya?ml$/]
const DOCS = /^(README|CONTRIBUTING|ARCHITECTURE|DEVELOPMENT|HACKING)(\.[a-z]+)?$/i
// A list in the survey shows at most this many paths, then how many more.
const MAX_LIST = 20

/** The snapshot the survey needs: the check's, and AGENTS.md's text where Claude Code does not load it. */
export async function surveyOf(host: Host): Promise<{ snap: Snapshot; survey: Survey }> {
  const snap = await gather(host)
  // The policy's text, for its size limits' line (plan 28).
  if (snap.files.includes(POLICY) && !snap.texts.has(POLICY)) {
    const text = await host.read(POLICY)
    if (text !== undefined) snap.texts.set(POLICY, text)
  }
  if (snap.files.includes('AGENTS.md') && !snap.texts.has('AGENTS.md')) {
    const text = await host.read('AGENTS.md')
    if (text !== undefined) snap.texts.set('AGENTS.md', text)
  }
  return { snap, survey: survey(snap) }
}

const nameOf = (p: string) => p.slice(p.lastIndexOf('/') + 1)
const depthOf = (p: string) => p.split('/').length - 1

export function survey(s: Snapshot): Survey {
  const has = new Set(s.files)
  const text = (p: string) => s.texts.get(p) ?? ''
  const claude = CLAUDES.filter(p => s.texts.has(p) || has.has(p)).map(p => ({
    path: p,
    bytes: bytesOf(text(p)),
    redirect: imports(text(p)).some(ref => norm(dirOf(p) + '/' + ref) === 'AGENTS.md'),
  }))
  const agentsText = s.texts.get('AGENTS.md')
  const agents = has.has('AGENTS.md') || agentsText !== undefined ? { bytes: bytesOf(agentsText ?? ''), loaded: s.loaded.includes('AGENTS.md') } : null
  const loaded = s.loaded.map(path => ({ path, bytes: bytesOf(text(path)) }))
  const coreBytes = loaded.reduce((sum, f) => sum + f.bytes, 0)
  const core = s.loaded.map(text).join('\n')
  const ownCore = agents !== null || claude.some(c => c.path !== 'CLAUDE.local.md' && c.bytes > 0)
  // Topic files: what the check counts, a young knowledge base's included (`topicFiles`).
  const named = new Set(s.topics)
  const topics = [...named].sort()
  // With a policy the knowledge base's own folder is `AI/`: only its files want a map row. A file the core names
  // elsewhere (`docs/architecture.md`) is a topic file, but its folder's other files are the project's docs, which the
  // init leaves out of the map; asking rows for them kept `► Init  missing: map rows` for ever (2026-12-02).
  const folders = has.has(POLICY) ? new Set(['AI']) : new Set(topics.map(dirOf))
  const unmapped = s.files.filter(f => folders.has(dirOf(f)) && f.endsWith('.md') && f !== POLICY && !named.has(f) && !s.loaded.includes(f)).sort()
  const policy = has.has(POLICY) ? POLICY : null
  const learningRule = core.includes(LEARN_LOG)
  const policyText = s.texts.get(POLICY)
  const limitsLine = policy && policyText !== undefined ? limitsOf(policyText).set : null
  const kbIgnored = ignores(s)('AI/.kb/state.json')
  const kase: KbCase = !ownCore ? 'none' : agents === null && topics.length === 0 ? 'claude-only' : topics.length === 0 ? 'core-without-map' : 'kb'
  const missing: string[] = []
  if (kase !== 'none') {
    if (agents === null) missing.push('AGENTS.md as the core (the CLAUDE.md text moved there word for word, CLAUDE.md the import)')
    else if (!agents.loaded) missing.push('CLAUDE.md does not import AGENTS.md, so Claude Code does not load it')
    // A core with its policy and learning rule lacks no map: its topics stand in it until the optimizer splits it
    // (live check, plan 32 §15); the page counts the same (`missingOf`).
    if (topics.length === 0 && !(policy && learningRule)) missing.push('a map of topic files in the core')
    if (!policy) missing.push(`the policy (${POLICY})`)
    else if (!core.includes(POLICY)) missing.push(`the core does not name the policy (${POLICY})`)
    if (!learningRule) missing.push('the learning rule in the core')
    if (limitsLine === false) missing.push(`the size limits' line in the policy (${POLICY}): "This project's size limits are **15 KB** for the core and **25 KB** for a topic file."`)
    if (unmapped.length) missing.push(`a map row for ${unmapped.length} topic file(s): ${unmapped.slice(0, 5).join(', ')}${unmapped.length > 5 ? ', …' : ''}`)
  }
  if (!kbIgnored) missing.push('`AI/.kb/` in .gitignore')
  const top = new Map<string, number>()
  let rootFiles = 0
  for (const f of s.files) {
    const i = f.indexOf('/')
    if (i < 0) rootFiles++
    else top.set(f.slice(0, i), (top.get(f.slice(0, i)) ?? 0) + 1)
  }
  return {
    case: kase,
    loaded,
    coreBytes,
    coreTokens: Math.round(coreBytes / BYTES_PER_TOKEN),
    claude,
    agents,
    topics,
    unmapped,
    policy,
    limitsLine,
    learningRule,
    kbIgnored,
    state: has.has('AI/.kb/state.json') || s.texts.has('AI/.kb/state.json'),
    otherTools: s.files.filter(f => OTHER_TOOLS.some(r => r.test(f))),
    manifests: s.files.filter(f => depthOf(f) <= 3 && MANIFEST.test(nameOf(f))),
    ci: s.files.filter(f => CI.some(r => r.test(f))),
    docs: s.files.filter(f => (depthOf(f) === 0 && DOCS.test(f)) || (/^docs?\//i.test(f) && /\.(md|rst|txt|adoc)$/i.test(f))),
    folders: [...top.entries()].filter(([name]) => !SKIP.has(name)).map(([name, files]) => ({ name, files })).sort((a, b) => a.name.localeCompare(b.name)),
    rootFiles,
    files: s.files.length,
    missing,
  }
}

const CASE_TEXT: Record<KbCase, string> = {
  'none': 'no knowledge base: no CLAUDE.md or AGENTS.md of the project',
  'claude-only': 'a CLAUDE.md with content, no AGENTS.md',
  'core-without-map': 'a core that names no topic file',
  'kb': 'a knowledge base: a core with a map of topic files',
}

function list(paths: string[]): string {
  if (!paths.length) return 'none'
  return paths.slice(0, MAX_LIST).map(p => '`' + p + '`').join(', ') + (paths.length > MAX_LIST ? `, and ${paths.length - MAX_LIST} more` : '')
}

/** The survey as the skill's model reads it. `git` is the history's size and age, where the script could read them. */
export function surveyText(v: Survey, git: { commits: number; first: string } | null): string {
  const L = [`# Survey`, '', `- **Case:** ${v.case}: ${CASE_TEXT[v.case]}.`]
  if (v.loaded.length) L.push(`- **Loaded into every session:** ${v.loaded.map(f => `\`${f.path}\` ${f.bytes} B`).join(', ')}; ${v.coreBytes} B, ~${v.coreTokens} tokens.`)
  for (const c of v.claude) L.push(`- \`${c.path}\`: ${c.bytes} B${c.redirect ? ', imports AGENTS.md (keep it exactly as it is)' : ''}.`)
  if (v.agents) L.push(`- \`AGENTS.md\`: ${v.agents.bytes} B${v.agents.loaded ? '' : ', not loaded by Claude Code (nothing imports it)'}.`)
  L.push(`- **Topic files the core names:** ${list(v.topics)}.`)
  if (v.unmapped.length) L.push(`- **Beside them, not in the map:** ${list(v.unmapped)}.`)
  L.push(`- **Policy:** ${v.policy ? '`' + v.policy + '` (the project\'s own: keep it, propose only what it lacks)' : 'none'}. **Learning rule in the core:** ${v.learningRule ? 'yes' : 'no'}.`)
  L.push(`- **\`AI/.kb/\` ignored by git:** ${v.kbIgnored ? 'yes' : 'no'}. **Recorded state:** ${v.state ? 'yes' : 'no'}.`)
  L.push(`- **Other tools' instruction files:** ${list(v.otherTools)}.`)
  L.push(`- **Manifests:** ${list(v.manifests)}. **CI:** ${list(v.ci)}. **Documents:** ${list(v.docs)}.`)
  L.push(`- **Files:** ${v.files}; at the root ${v.rootFiles}; folders: ${v.folders.length ? v.folders.slice(0, MAX_LIST).map(f => `\`${f.name}/\` ${f.files}`).join(', ') + (v.folders.length > MAX_LIST ? ', …' : '') : 'none'}.`)
  L.push(`- **Version control:** ${git ? `${git.commits} commit(s), the first on ${git.first}` : 'no history read'}.`)
  if (v.case !== 'none') L.push('', `**The frame lacks:** ${v.missing.length ? v.missing.join('; ') : 'nothing'}.`)
  else if (v.missing.length) L.push('', `**Also:** ${v.missing.join('; ')}.`)
  return L.join('\n')
}
