// Token Diet (plan 33 §4.1, §6.1): what a shell command was and how it failed. Pure, no model call. Windows-aware: the
// same reading takes Bash (Git Bash on Windows) and PowerShell. A command is split into segments; a segment's form is the
// program and at most two subcommand words or switches (the "word grammar"), so a path, an argument, a header or a value
// never reaches a fact; its intent says what it was for; an error text gets a class and a masked signature.

/** A segment's form takes at most this many words after the program. */
export const FORM_WORDS = 2
/** A signature is cut to this many characters. */
export const SIG_CHARS = 110

/** Splits a command into its segments at `&&`, `||`, `;`, `|` and new lines outside quotes; heredoc bodies go. */
export function segments(cmd: string): string[] {
  const text = cmd.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\b/g, '')
  const out: string[] = []
  let cur = ''
  let quote: string | null = null
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    if (quote) {
      if (c === quote) quote = null
      else if (c === '\\' && quote === '"' && i + 1 < text.length) {
        cur += c + text[++i]
        continue
      }
      cur += c
      continue
    }
    if (c === '"' || c === "'") {
      quote = c
      cur += c
      continue
    }
    const two = text.slice(i, i + 2)
    if (two === '&&' || two === '||') {
      out.push(cur)
      cur = ''
      i++
      continue
    }
    if (c === ';' || c === '|' || c === '\n') {
      out.push(cur)
      cur = ''
      continue
    }
    cur += c
  }
  out.push(cur)
  return out.map(s => s.trim()).filter(Boolean)
}

/** A segment's words, quotes kept off. */
export function words(seg: string): string[] {
  const out: string[] = []
  const re = /"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g
  for (const m of seg.matchAll(re)) out.push(m[1] ?? m[2] ?? m[3] ?? '')
  return out
}

const ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*=/
const PS_ASSIGN = /^\$env:[A-Za-z_][A-Za-z0-9_]*\s*=/i
const PREFIXES = new Set(['sudo', 'time', 'env', 'command', 'exec', 'nohup', '&'])

/** The words of a segment after its variable assignments and prefixes (`VAR=x`, `sudo`, `time`). */
export function body(seg: string): string[] {
  const w = words(seg)
  let i = 0
  while (i < w.length && (ASSIGN.test(w[i]!) || PREFIXES.has(w[i]!.toLowerCase()))) i++
  return w.slice(i)
}

/** The variables a segment sets before its program (`V=x cmd`, `export V=x`, `$env:V = 'x'`, `set V=x`). */
export function setsVars(seg: string): string[] {
  const out: string[] = []
  const ps = /^\$env:([A-Za-z_][A-Za-z0-9_]*)\s*=/i.exec(seg.trim())
  if (ps) out.push(ps[1]!)
  const w = words(seg)
  const lead = (w[0] ?? '').toLowerCase()
  const start = lead === 'export' || lead === 'set' ? 1 : 0
  for (let i = start; i < w.length && ASSIGN.test(w[i]!); i++) out.push(w[i]!.split('=')[0]!)
  return out
}

/** A program's name: its file name, lower case, without `.exe`, `.cmd`, `.bat`, `.ps1`; null for one given by a path. */
export function programOf(word: string | undefined): string | null {
  if (!word) return null
  if (/[\\/]/.test(word)) return null
  const name = word.toLowerCase().replace(/\.(exe|cmd|bat|ps1)$/, '')
  return /^[a-z0-9][a-z0-9._+-]*$/.test(name) ? name : null
}

const WORD = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const SWITCH = /^-{1,2}[A-Za-z0-9][A-Za-z0-9-]*$/

/**
 * A segment's form under the word grammar: the program and at most FORM_WORDS words or switches after it, stopping at
 * the first that is anything else (a path, a quoted text, a value, `--`). Null where the program is given by a path,
 * or the segment sets only variables. `python -m pytest tests/x.py -k y` gives `python -m pytest`.
 */
export function formOf(seg: string): string | null {
  if (PS_ASSIGN.test(seg.trim())) return null
  const w = body(seg)
  const prog = programOf(w[0])
  if (!prog) return null
  const parts = [prog]
  for (const x of w.slice(1)) {
    if (parts.length > FORM_WORDS) break
    if (!WORD.test(x) && !SWITCH.test(x)) break
    // A word that reads as a file (`tests.py`, `main.go`) is an argument, not a subcommand.
    if (/\.[a-z]{1,4}$/i.test(x) && !SWITCH.test(x) && !/^\d/.test(x)) break
    parts.push(x)
  }
  return parts.join(' ')
}

export type Intent = 'test' | 'build' | 'package' | 'interpreter' | 'fetch' | 'git' | 'other'

const INTERPRETERS = new Set(['python', 'python3', 'python2', 'py', 'node', 'deno', 'bun', 'ruby', 'perl', 'php', 'pwsh', 'powershell'])
const RUNNERS = new Set(['pytest', 'py.test', 'tox', 'nox', 'jest', 'vitest', 'mocha', 'ava', 'phpunit', 'rspec', 'nosetests'])
const RUNNER_MODULES = new Set(['pytest', 'unittest', 'nose', 'tox', 'nox'])
const TASK_TOOLS = new Set(['npm', 'yarn', 'pnpm', 'bun', 'cargo', 'go', 'dotnet', 'make', 'gradle', 'gradlew', 'mvn', 'deno'])
const BUILD_TOOLS = new Set(['tsc', 'make', 'cmake', 'msbuild', 'ninja', 'eslint', 'ruff', 'mypy', 'pyright', 'flake8', 'black', 'prettier', 'gcc', 'g++', 'clang', 'javac', 'rustc'])
const BUILD_SUBS = new Set(['build', 'check', 'compile', 'lint', 'vet', 'typecheck', 'type-check', 'tsc', 'package'])
const PACKAGE_TOOLS = new Set(['pip', 'pip3', 'poetry', 'uv', 'pipenv', 'conda', 'mamba', 'winget', 'choco', 'scoop', 'brew', 'apt', 'apt-get', 'nuget', 'gem', 'composer'])
const PACKAGE_SUBS = new Set(['install', 'i', 'ci', 'add', 'restore', 'sync', 'update', 'upgrade'])
const FETCHERS = new Set(['curl', 'wget', 'invoke-webrequest', 'iwr', 'invoke-restmethod', 'irm'])
/** Launchers that run the next word as the program: `npx tsc`, `uv run pytest`, `python -m pytest`. */
const LAUNCH_ONE = new Set(['npx', 'bunx', 'pnpx', 'uvx', 'pipx'])
const LAUNCH_RUN = new Set(['uv', 'poetry', 'pipenv', 'pdm', 'hatch', 'rye', 'pnpm', 'yarn', 'bundle'])

/** What a form was for, and the tool it reaches past its launcher: the key two spellings of one thing share. */
export function intentOf(form: string): { intent: Intent; key: string } {
  const w = form.split(' ')
  let prog = w[0] ?? ''
  let rest = w.slice(1)
  // Past a launcher: `npx tsc`, `uv run pytest`, `python -m pytest`.
  if (LAUNCH_ONE.has(prog) && rest[0] && WORD.test(rest[0])) {
    prog = rest[0]
    rest = rest.slice(1)
  } else if (LAUNCH_RUN.has(prog) && (rest[0] === 'run' || rest[0] === 'exec') && rest[1] && !BUILD_SUBS.has(rest[1]) && rest[1] !== 'test') {
    prog = rest[1]
    rest = rest.slice(2)
  } else if (INTERPRETERS.has(prog) && prog !== 'node' && rest[0] === '-m' && rest[1]) {
    const mod = rest[1]
    return RUNNER_MODULES.has(mod) ? { intent: 'test', key: `test:${mod}` } : PACKAGE_TOOLS.has(mod) ? { intent: 'package', key: `package:${mod}` } : { intent: 'interpreter', key: `module:${mod}` }
  }
  const sub = rest[0]
  if (RUNNERS.has(prog)) return { intent: 'test', key: `test:${prog === 'py.test' ? 'pytest' : prog}` }
  if (TASK_TOOLS.has(prog) && sub === 'test') return { intent: 'test', key: `test:${prog}` }
  if (TASK_TOOLS.has(prog) && sub === 'run' && rest[1] === 'test') return { intent: 'test', key: `test:${prog}` }
  if (BUILD_TOOLS.has(prog)) return { intent: 'build', key: `build:${prog}` }
  if (TASK_TOOLS.has(prog) && sub && (BUILD_SUBS.has(sub) || (sub === 'run' && rest[1] && BUILD_SUBS.has(rest[1])))) return { intent: 'build', key: `build:${prog}:${sub === 'run' ? rest[1] : sub}` }
  if (PACKAGE_TOOLS.has(prog) || (TASK_TOOLS.has(prog) && sub && PACKAGE_SUBS.has(sub))) return { intent: 'package', key: `package:${prog === 'pip3' ? 'pip' : prog}` }
  if (INTERPRETERS.has(prog)) return { intent: 'interpreter', key: `interpreter:${prog.replace(/^python[23]?$|^py$/, 'python')}` }
  if (FETCHERS.has(prog)) return { intent: 'fetch', key: 'fetch' }
  if (prog === 'git') return { intent: 'git', key: `git:${sub ?? ''}` }
  return { intent: 'other', key: `other:${prog}` }
}

/** The shortest start of a form that still reaches the same tool: `npx tsc --noEmit` gives `npx tsc`. */
export function minimalForm(form: string): string {
  const w = form.split(' ')
  const key = intentOf(form).key
  for (let n = 1; n < w.length; n++) {
    const head = w.slice(0, n).join(' ')
    if (intentOf(head).key === key) return head
  }
  return form
}

export type ErrorClass =
  | 'command_missing' | 'module_missing' | 'script_missing' | 'usage' | 'permission' | 'network' | 'shell_syntax' | 'env_var' | 'path_conversion' | 'other'

/** What kind of failure an error text tells, the first that matches. */
export function errorClass(text: string): ErrorClass {
  if (/C:\/Program Files\/Git\//i.test(text)) return 'path_conversion'
  if (/The token '&&' is not a valid statement separator|syntax error near unexpected token|unexpected EOF while looking for matching|ParserError|Unexpected token .* in expression or statement/i.test(text)) return 'shell_syntax'
  if (/command not found|is not recognized as (?:the name of a cmdlet|an internal or external command)|: not found\b/i.test(text)) return 'command_missing'
  if (/ModuleNotFoundError|No module named|Cannot find module|ERR_MODULE_NOT_FOUND|Could not load file or assembly/i.test(text)) return 'module_missing'
  if (envVarOf(text)) return 'env_var'
  if (/getaddrinfo|ENOTFOUND|ECONNREFUSED|Connection refused|Could not resolve host|Name or service not known|Failed to connect to|unable to access 'https?:/i.test(text)) return 'network'
  if (/can't open file|No such file or directory|ENOENT|cannot find the path|Cannot find path/i.test(text)) return 'script_missing'
  if (/(?:^|\n)\s*usage:|unrecognized arguments?|unknown option|no such option|Unknown command|invalid option/i.test(text)) return 'usage'
  if (/Permission denied|Access is denied|EACCES|EPERM/i.test(text)) return 'permission'
  return 'other'
}

/** The environment variable an error asks for by name, if it names one (in capitals, at least three signs). */
export function envVarOf(text: string): string | null {
  const m =
    /(?:[Ee]nvironment variable|[Ee]nv var)\s+[`'"]?([A-Z][A-Z0-9_]{2,})[`'"]?\s+(?:is not set|is required|not set|is missing|must be set)/.exec(text) ??
    /\b([A-Z][A-Z0-9_]{2,})\s+(?:environment variable\s+)?(?:is not set|must be set|is required but not set)\b/.exec(text) ??
    /KeyError: '([A-Z][A-Z0-9_]{2,})'/.exec(text)
  return m ? m[1]! : null
}

/** The program a "command not found" names: `bash: pytest: command not found`, `'pytest' is not recognized …`. */
export function missingProgram(text: string): string | null {
  const m =
    /(?:^|\n)(?:[\w/.-]+: )?(?:line \d+: )?([\w.+-]+): command not found\b/.exec(text) ??
    /(?:^|\n)(?:\/bin\/|\/usr\/bin\/)?(?:sh|dash|zsh|ash): (?:\d+: )?(?:line \d+: )?([\w.+-]+): not found\b/.exec(text) ??
    /'([\w.+-]+)' is not recognized as an internal or external command/.exec(text) ??
    /The term '([\w.+-]+)' is not recognized as the name of a cmdlet/.exec(text) ??
    /(?:^|\n)([\w.+-]+) : The term/.exec(text)
  return m ? programOf(m[1]) : null
}

/** The hosts a command fetches from (`https://host/…`), lower case, under the word grammar. */
export function hostsOf(cmd: string): string[] {
  const out = new Set<string>()
  for (const m of cmd.matchAll(/https?:\/\/([A-Za-z0-9.-]+)(?::\d+)?/g)) {
    const h = m[1]!.toLowerCase()
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)) out.add(h)
  }
  return [...out]
}

/** The exit code an error result names on its first line (`Exit code 2`), if it does. */
export function exitCodeOf(text: string): number | null {
  const m = /^\s*Exit code (\d+)/.exec(text)
  return m ? Number(m[1]) : null
}

/** A person's or a policy's refusal, not a failure of the command (plan 33 §4.1; the texts read from local transcripts). */
export function isRefusal(text: string): boolean {
  return /^\s*(?:The user doesn't want to proceed with this tool use|Permission for this (?:command|tool use) was denied|This (?:Bash )?command (?:contains multiple operations\. The following parts? requires? approval|requires approval)|A variable in this command can't be checked before it runs|\d+ files in `file_paths` need an approval)|\[Request interrupted by user|interrupted by user/i.test(text)
}

const QUIET_EXITS = new Set(['grep', 'egrep', 'fgrep', 'rg', 'findstr', 'diff', 'cmp', 'test', '['])

/** A non-zero exit that is no failure: a search that found nothing, a comparison that found a difference, a test. */
export function isQuietExit(cmd: string, text: string): boolean {
  if (exitCodeOf(text) !== 1) return false
  if (text.replace(/^\s*Exit code 1\s*/, '').trim()) return false
  const segs = segments(cmd)
  const last = formOf(segs[segs.length - 1] ?? '')
  return !!last && QUIET_EXITS.has(last.split(' ')[0]!)
}

const ERROR_WORDS = /\b(?:error|failed|failure|fatal|exception|traceback|cannot|can't|not recognized|not found|no such|denied|refused|unexpected|invalid)\b/i

/**
 * An error's signature: its telling line, with paths, numbers and addresses masked, so two alike match. A Python
 * traceback tells its error on its last line, not its first; a bare heading (`### Error`) takes the line after it.
 */
export function signature(text: string): string {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^Exit code \d+$/i.test(l))
  let line: string
  if (lines.some(l => /^Traceback \(most recent call last\)/.test(l))) {
    line = [...lines].reverse().find(l => /^[\w.]*(?:Error|Exception|Exit|Interrupt)\b/.test(l)) ?? lines[lines.length - 1] ?? ''
  } else {
    const i = Math.max(0, lines.findIndex(l => ERROR_WORDS.test(l)))
    line = lines[i] ?? ''
    if (line.replace(/[#*:\s]/g, '').length <= 8 && lines[i + 1]) line = `${line} ${lines[i + 1]}`
  }
  return line
    .replace(/0x[0-9a-f]+/gi, '<hex>')
    .replace(/[A-Za-z]:[\\/][^\s'"`:,)]*/g, '<path>')
    .replace(/(?<![\w.~])\/[^\s'"`:,)]+/g, '<path>')
    .replace(/\d+/g, 'N')
    .replace(/\s+/g, ' ')
    .slice(0, SIG_CHARS)
}
