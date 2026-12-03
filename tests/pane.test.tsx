import { expect, mock, test as kitTest } from 'claude-code/testing'
import type { Engine, Plugin, TestBody, TestOptions } from 'claude-code/testing'
import type { AgentInfo, On, SessionUsage, SessionUsageArgs } from 'claude-code'

import { OFFER } from './fixture'
import { width } from '../hooks/format'
import { projectFolder } from '../hooks/kb/savings'

/**
 * The pane's tests read the classic look (the Forge HUD is the default, plan 08):
 * each test gets `hud: false` unless its own options say otherwise; the HUD's own
 * tests set `hud: true`.
 */
function test(name: string, a: TestOptions | TestBody, b?: TestBody): void {
  if (typeof a === 'function') kitTest(name, { options: { hud: false } }, a)
  else kitTest(name, { ...a, options: { hud: false, ...(a.options ?? {}) } }, b!)
}

const T0 = Date.UTC(2026, 10, 18, 13, 0, 0)

function pane(cols: number) {
  return {
    plugin: 'forge-agent-tree',
    component: 'Pane',
    requestId: 'forge-tree',
    props: {
      title: 'Agent Tree // Forge',
      isFocused: false,
      bodyColumns: cols,
      placement: 'dock',
      scroll: { offset: 0, bodyRows: 30 },
      view: {},
    },
  } as const
}

/** The engine beneath the mod: a session on Opus with one Haiku explorer. Every hook
 * beneath is registered before the first call on `$`, as the kit requires. */
type World = {
  id: string
  model: string
  /** The status line's share: absent until a response of the window measured it. */
  percent?: number
  /** The context window's size: 200k when not given (plan 34's tests use a 1M one). */
  window?: number
  /** What a local breakdown estimates the window holds. */
  estimate?: number
  /** The settings as the engine merged them. */
  settings?: Record<string, unknown>
  /** What the plugin's store holds at the start; English chosen when not given, so the machine's language never shows. */
  store?: Record<string, unknown>
  /** The settings menu's model row value: the model in use, as an alias. */
  modelSetting?: string
  /** A command run beneath fails, as one Claude Code refuses. */
  refuse?: boolean
  /** A command run beneath waits for this, as one Claude Code queues until it is idle. */
  queue?: Promise<void>
  /** The models `/advisor` refuses, as Claude Code does one that cannot advise. */
  noAdvisor?: string[]
  /** `/advisor` answers that it set the advisor but writes no setting, as a flag-settings path may. */
  advisorUnsaved?: boolean
  /** The system the session runs on, as `uname -s` names it. */
  sysname?: string
  /** The plugin's open panes, as the engine lists them. */
  panes?: Array<{ id: string; title: string; isShown: boolean; isFocused: boolean; isPlaced: boolean }>
  /** A message sent to an agent is not delivered, for this reason. */
  undeliverable?: string
  /** What the Workflow tool answers beneath: a run launched in the background. */
  workflow?: { runId: string; taskId: string; workflowName: string; summary: string }
  /** The mod's options a policy locks, as /config lists them. */
  lockedOptions?: string[]
  /** The environment the mod reads; nothing set when not given. */
  env?: Record<string, string>
  /**
   * The mod's own update beneath: the version `claude plugin list` shows (and
   * the install's id), the one GitHub's plugin.json holds, and the update
   * command's exit code (0 installs the newer one).
   */
  update?: { id?: string; installed?: string; latest?: string; exit?: number }
  /** The session is interactive (a terminal); `false` for a `claude -p` run. */
  interactive?: boolean
  /** How a sound player exits (0 played it). */
  playerExit?: number
  /** The server tools a model step used; an advisor call when not given. */
  serverTools?: Array<{ id: string; name: string; input: Record<string, never>; startedAt: number; endedAt?: number }>
  /** How /config keys the mod's options: `forge-agent-tree.` when not given. */
  optionPrefix?: string
  /** The mod's options /config lists unlocked (with the prefix), besides the locked ones. */
  listedOptions?: string[]
  /** /config refuses to set an option, for this reason. */
  configRefuse?: string
  /** How the Workflow tool answers: launched here in the background, unless the world says otherwise (`remote_launched`). */
  workflowStatus?: string
  /** A Bash call beneath answers an error with this text (the loop sign, plan 33). */
  toolError?: string
  /**
   * The session's project root (`session.root` beneath) and the folder its start names (`e.cwd`): an options change's
   * reload after a shell `cd` starts in a sub-folder of the root. Not given: the kit's own root, and `/`.
   */
  root?: string
  startCwd?: string
  /** The session's tools as the engine built them (`tool.list` beneath; none when not given). */
  toolList?: Array<{ name: string; mcp: boolean }>
  /** No rate limits (an API key, a fresh install): no countdown in the pane. */
  noLimits?: boolean
  /** `claude` starts only through cmd.exe (an npm install's `claude.cmd` on Windows): run by itself it cannot start. */
  claudeViaCmd?: boolean
  /** The version the mod's own manifest states (0.2.0 when not given); `null`: the manifest cannot be read. */
  manifest?: string | null
  /** How the person's notification channel answers: sent through `client` when not given. */
  notifyResult?: { isSent: true; channel: 'client' | 'terminal_bell' | 'iterm2' } | { isSent: false; reason: 'disabled' | 'no-channel' | 'no-surface' | 'refused' }
  /** A hook beneath refuses a notification, for this reason (the call rejects). */
  notifyDeny?: string
  /** How Windows PowerShell exits when it shows a Windows notification (0 showed it). */
  toastExit?: number
  /** The project's files the mod reads and writes through $.fs (plan 22), by their paths in the working directory. */
  files?: Record<string, string>
}


const MODEL_IDS: Readonly<Record<string, string>> = { opus: 'claude-opus-5-5', sonnet: 'claude-sonnet-5-5', haiku: 'claude-haiku-5-5' }

function usageOf(world: World, args: SessionUsageArgs | undefined): SessionUsage {
  const usage: SessionUsage = {
    startedAt: T0,
    context: { window: world.window ?? 200_000, percent: world.percent, tokens: world.percent === undefined ? undefined : (world.percent * (world.window ?? 200_000)) / 100 },
    rateLimits: world.noLimits ? [] : [{ kind: 'five_hour', percentUsed: 23, resetsAt: new Date(T0 + 3 * 3_600_000).toISOString() }],
    cost: { usd: 0.42 },
  }
  if (args?.breakdown && world.estimate !== undefined) {
    // Only the fields the mod reads; the rest of a breakdown is the engine's.
    usage.context.breakdown = { totalTokens: world.estimate, rawMaxTokens: 200_000 } as unknown as NonNullable<SessionUsage['context']['breakdown']>
  }
  return usage
}

async function session($: Engine, on: On, agents: AgentInfo[] = [], world: World = { id: 's1', model: 'claude-opus-5-5' }) {
  const clock = mock.clock(on, { now: T0 })
  // The plugin's store, in memory, for the test to read what the mod kept.
  const stored = new Map<string, unknown>(Object.entries(world.store ?? { language: 'en' }))
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)
    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    stored.delete(e.key)
    return { value: undefined }
  })
  on('store.keys', () => ({ value: [...stored.keys()] }))
  const viewed: unknown[] = []
  on('session.model', () => ({ value: world.model }))
  on('session.id', () => ({ value: world.id }))
  on('settings.read', () => ({ value: world.settings ?? {} }))
  // Claude Code beneath: /model and /effort switch and save as typed ones do.
  const commands: Array<{ command: string; args: string }> = []
  on('command.run', async (_, e) => {
    commands.push({ command: e.command, args: e.args })
    if (world.queue) await world.queue
    if (world.refuse) throw new Error('refused')
    if (e.command === 'model' && MODEL_IDS[e.args]) {
      world.model = MODEL_IDS[e.args]!
      world.modelSetting = e.args
    }
    if (e.command === 'effort' && e.args) {
      const saved = (world.settings?.modelSettings ?? {}) as Record<string, unknown>
      world.settings = { ...world.settings, modelSettings: { ...saved, [world.model]: { effortLevel: e.args } } }
    }
    if (e.command === 'advisor') {
      if ((world.noAdvisor ?? []).includes(e.args)) return { text: `${e.args} can't be used as an advisor. Options: fable, opus, off` }
      const { advisorModel: _gone, ...rest } = world.settings ?? {}
      if (!world.advisorUnsaved) world.settings = e.args === 'off' ? rest : { ...rest, advisorModel: e.args }
      return { text: e.args === 'off' ? 'Advisor disabled' : `Advisor set to ${e.args}` }
    }
    return {}
  })
  on('ui.panes', () => ({ value: world.panes ?? [] }))
  // Sound beneath: what was played, and what was run to play it.
  const sounds: string[] = []
  const shown: string[] = []
  on('session.machine', () => ({ value: { sysname: world.sysname ?? 'Linux', release: '', machine: 'x86_64', packageManagers: [], runtimes: [] } }))
  on('audio.play', (_, e) => {
    sounds.push(`play ${e.clip.asset ?? '?'}`)
    return { value: undefined }
  })
  const ran = (stdout: string, exitCode = 0) => ({ value: { exitCode, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })
  // The `claude` command beneath, for the mod's own update: what it ran.
  const updates: string[] = []
  on('process.run', (_, e) => {
    const viaCmd = e.argv[0] === 'cmd.exe' && e.argv[1] === '/d' && e.argv[2] === '/c'
    const argv = viaCmd ? e.argv.slice(3) : e.argv
    if (argv[0] === 'claude') {
      updates.push(e.argv.join(' '))
      // an npm install on Windows: `claude` alone is not found
      if (world.claudeViaCmd && !viaCmd) throw new Error('spawn claude ENOENT')
      const u = world.update
      if (argv[2] === 'list') {
        const id = u?.id ?? 'forge-agent-tree@forge-agent-tree'
        return ran(JSON.stringify(u?.installed === undefined ? [] : [{ id, version: u.installed, scope: 'user', enabled: true }]))
      }
      if (argv[2] === 'update') {
        const code = u?.exit ?? 0
        if (u && code === 0 && u.latest !== undefined) u.installed = u.latest
        return ran('', code)
      }
      return ran('')
    }
    // A Windows notification (plan 14): its title and text, read back from the script.
    if (e.argv[0] === 'powershell.exe' && String(e.argv[e.argv.length - 1]).includes('ToastNotificationManager')) {
      shown.push(toastOf(String(e.argv[e.argv.length - 1])))
      return ran('', world.toastExit ?? 0)
    }
    sounds.push(`run ${e.argv.join(' ')}`)
    return ran('', world.playerExit ?? 0)
  })
  // GitHub beneath: the plugin.json of the repository's main branch.
  const fetched: string[] = []
  on('http.fetch', (_, e) => {
    fetched.push(e.url)
    const latest = world.update?.latest
    return {
      value: latest === undefined ? { status: 404, ok: false, headers: {}, text: '' } : { status: 200, ok: true, headers: {}, text: JSON.stringify({ name: 'forge-agent-tree', version: latest }) },
    }
  })
  mock.env(on, world.env ?? {})
  // The mod's own manifest beneath, under its folder: what the help shows as its version. And the project's files
  // (plan 22), by their paths in the working directory: what the knowledge base page reads, and the one it writes.
  const files = world.files ?? {}
  // The engine hands a hook the path made absolute, under the working directory: the repository's folder in the kit,
  // the plugin's folder too, so the manifest's read (at the start, before any other) tells it.
  let root = ''
  const rel = (path: unknown): string => {
    const p = String(path).replace(/\\/g, '/').replace(/^\.\//, '')
    // Under the repository's folder, or under the session's root a test names (the page's paths go under it, 2026-12-01).
    for (const base of [root, (world.root ?? '').replace(/\\/g, '/').replace(/\/+$/, '')]) {
      if (base === '') continue
      if (p.toLowerCase() === base.toLowerCase()) return ''
      if (p.toLowerCase().startsWith(base.toLowerCase() + '/')) return p.slice(base.length + 1)
    }
    // A session at `/` (the kit's start): the engine makes the page's `/CLAUDE.md` `C:/CLAUDE.md`. A path under a drive's
    // root whose first folder or name is one of the test's project files' is that file; any other stays absolute.
    if (world.root === undefined && /^[a-z]:\/?$/i.test(p)) return ''
    const under = /^[a-z]:\/(.+)$/i.exec(p)?.[1]
    if (under !== undefined && world.root === undefined && Object.keys(files).some(f => f.split('/')[0] === under.split('/')[0])) return under
    return p
  }
  const fsWrites: Array<{ path: string; text: string }> = []
  on('fs.read', (_, e) => {
    const path = rel(e.path)
    if (path.endsWith('/.claude-plugin/plugin.json')) {
      root = path.slice(0, -'/.claude-plugin/plugin.json'.length)
      if (world.manifest === null) throw new Error(`ENOENT: ${e.path}`)
      return { value: JSON.stringify({ name: 'forge-agent-tree', version: world.manifest ?? '0.2.0' }) }
    }
    const text = files[path]
    if (text === undefined) throw new Error(`ENOENT: ${e.path}`)
    const from = e.offset ?? 0
    return { value: e.offset !== undefined || e.length !== undefined ? text.slice(from, from + (e.length ?? text.length)) : text }
  })
  on('fs.list', (_, e) => {
    const dir = rel(e.path) === '.' ? '' : rel(e.path)
    if (dir !== '' && !Object.keys(files).some(f => f.startsWith(dir + '/'))) throw new Error(`ENOENT: ${e.path}`)
    const prefix = dir ? dir + '/' : ''
    const names = new Map<string, 'file' | 'dir'>()
    for (const f of Object.keys(files)) {
      if (!f.startsWith(prefix)) continue
      const rest = f.slice(prefix.length)
      const i = rest.indexOf('/')
      names.set(i < 0 ? rest : rest.slice(0, i), i < 0 ? 'file' : 'dir')
    }
    // A file's size is its text's length (the tests' files are ASCII): what the Token Diet's reads go by (plan 33).
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: kind === 'file' ? (files[prefix + name]?.length ?? 0) : 0, mtimeMs: 0, isLink: false })) }
  })
  on('fs.stat', (_, e) => {
    const text = files[rel(e.path)]
    if (text === undefined) throw new Error(`ENOENT: ${e.path}`)
    return { value: { kind: 'file', size: text.length, mtimeMs: 0 } as never }
  })
  on('fs.write', (_, e) => {
    fsWrites.push({ path: rel(e.path), text: e.text })
    files[rel(e.path)] = e.text
    return { value: undefined }
  })
  on('config.list', () => ({
    value: [
      { key: 'model', label: 'Model', kind: 'choice' as const, value: world.modelSetting ?? 'opus', options: OFFER, provider: { plugin: 'engine', tier: 'core' as const }, isLocked: false },
      // the mod's own options, as /config lists them: `<plugin>.<field>`
      ...[...(world.lockedOptions ?? []), ...(world.listedOptions ?? [])].map(field => ({
        key: `${world.optionPrefix ?? 'forge-agent-tree.'}${field}`,
        label: field,
        kind: 'boolean' as const,
        value: false,
        provider: { plugin: 'forge-agent-tree', tier: 'user' as const },
        isLocked: (world.lockedOptions ?? []).includes(field),
      })),
    ],
  }))
  // The settings menu beneath: what the mod set, as the person would in /config.
  const configSets: Array<{ key: string; value: unknown }> = []
  on('config.set', (_, e) => {
    configSets.push({ key: e.key, value: e.value })
    if (world.configRefuse) return { deny: world.configRefuse }
    return { value: e.value }
  })
  // Notifications beneath: what the mod sent, as the person's channel took it.
  const notified: Array<{ text: string; title?: string; key?: string; delayMs?: number; at?: number; untilBack?: boolean }> = []
  on('ui.notify', (_, e) => {
    notified.push(e)
    if (world.notifyDeny) return { deny: world.notifyDeny }
    return { value: world.notifyResult ?? { isSent: true as const, channel: 'client' as const } }
  })
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(String((e as { text?: unknown }).text ?? e))
    return { value: undefined }
  })
  // Messages to agents beneath: whom and what, delivered unless the world says not.
  const sent: Array<{ to: unknown; text: string }> = []
  on('session.send', (_, e) => {
    sent.push({ to: e.to, text: e.text })
    return world.undeliverable ? { isDelivered: false as const, reason: world.undeliverable } : { isDelivered: true as const }
  })
  on('session.usage', (_, e) => ({ value: usageOf(world, e as SessionUsageArgs | undefined) }))
  on('agent.list', () => ({ value: agents }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  // The pane opened and closed beneath: what the mod asked for.
  const opens: unknown[] = []
  on('ui.open', (_, e) => {
    opens.push(e)
    return { value: { isPlaced: true } }
  })
  const closes: unknown[] = []
  on('ui.close', (_, e) => {
    closes.push(e)
    return { value: undefined }
  })
  on('ui.view', (_, e) => {
    viewed.push(e)
    return { value: {} }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  // The session's root: the one a test names, else the repository's folder, which the kit works in.
  on('session.root', () => ({ value: world.root ?? root }))
  // Beneath the spawns and the steps: what reached them, after the mod's hooks.
  const spawns: Array<{ model?: string; fork: boolean }> = []
  on('agent.spawn', (_, e) => {
    spawns.push({ model: e.model, fork: e.fork })
    return { model: e.model === 'haiku' ? 'claude-haiku-5-5' : (e.model ?? 'claude-haiku-5-5'), agentId: `a${spawns.length}` }
  })
  const steps: Array<{ agentId?: string; effort?: unknown }> = []
  // The Workflow tool answers at once with the run it launched; any other tool with nothing.
  on('tool.call', (_, e) =>
    String(e.tool) === 'Bash' && world.toolError !== undefined
      ? { isError: true, result: world.toolError, text: world.toolError }
      : String(e.tool) === 'Workflow' && world.workflow
        ? { result: { status: world.workflowStatus ?? 'async_launched', ...world.workflow } as never }
        : { result: {} },
  )
  // The session's tools as the engine built them: what a `tool.list` answer starts from (plan 33 §5).
  on('tool.list', () => ({ value: (world.toolList ?? []).map(t => ({ name: t.name, description: '', mcp: t.mcp })) }))
  // The main conversation takes in a prompt or a notification as it came.
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('session.end', (_, e) => ({ sessionId: e.sessionId }))
  // A reply's figures, as the engine raises them after a response.
  on('session.measure', (_, e) => ({ changed: e.changed }))
  const stepModels: Array<{ agentId?: string; model: string }> = []
  on('turn.step', async function* (_, e) {
    steps.push({ agentId: e.agentId, effort: e.effort })
    stepModels.push({ agentId: e.agentId, model: e.model })
    return {
      turnId: e.turnId,
      index: e.index,
      answer: '',
      toolUses: [],
      serverToolUses: world.serverTools ?? [{ id: 's1', name: 'advisor', input: {}, startedAt: T0 + 100, endedAt: T0 + 4200 }],
      stopReason: 'end_turn' as const,
      usage: null,
    }
  })
  await $.session.start({ cwd: world.startCwd ?? '/', surface: 'terminal', isInteractive: world.interactive ?? true })
  await $.agent.spawn({
    tool_use_id: 'tu1',
    prompt: 'find the auth handlers',
    description: 'Find auth handlers',
    subagentType: 'Explore',
    provider: { plugin: 'engine', tier: 'core' },
    parentModel: 'claude-opus-5-5',
    background: false,
    fork: false,
  })
  await $.tool.call({ tool: 'Grep', pattern: 'src/auth/**', agentId: 'a1' })
  await clock.advance(1000)
  return { clock, viewed, stored, commands, toasts, spawns, steps, stepModels, sounds, sent, configSets, updates, fetched, opens, closes, notified, shown, fsWrites }
}

/** Waits, in real time, until `done` holds (the mod's update runs unawaited), or `ms` pass. */
/** A Windows notification's `title|text`, as PowerShell would show it: its XML's two texts read back from the script. */
function toastOf(script: string): string {
  const texts = [...script.matchAll(/<text>(.*?)<\/text>/g)].map(m => m[1]!.replace(/&#(\d+);/g, (_, c: string) => String.fromCodePoint(Number(c))))
  return texts.join('|')
}

async function until(done: () => boolean, ms = 2000): Promise<void> {
  const end = Date.now() + ms
  const later = (globalThis as unknown as { setTimeout: (fn: () => void, ms: number) => unknown }).setTimeout
  while (!done() && Date.now() < end) await new Promise<void>(resolve => later(resolve, 5))
}

/** One model request, run to its end: the main loop's, or an agent's. */
async function step($: Engine, agentId: string | undefined, effort: string): Promise<void> {
  const stream = $.turn.step({ turnId: 't9', index: 1, model: 'claude-sonnet-5-5', effort: effort as 'high', messageCount: 4, ...(agentId ? { agentId } : {}) })
  for await (const _chunk of stream) {
    // drained: the mod forwards every chunk
  }
}

async function spawn($: Engine, extra: { fork?: boolean; model?: string } = {}): Promise<void> {
  await $.agent.spawn({
    tool_use_id: 'tu9',
    prompt: 'check the routes',
    description: 'Check routes',
    subagentType: 'general-purpose',
    provider: { plugin: 'engine', tier: 'core' },
    parentModel: 'claude-opus-5-5',
    background: false,
    fork: extra.fork ?? false,
    ...(extra.model ? { model: extra.model } : {}),
  })
}

test('a spawned agent shows up with its model and what it does, on every surface', async ($, on) => {
  await session($, on)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...pane(56), surface })
    expect(await ui.find({ text: /Find auth handlers/ })).toBeDefined()
    expect(await ui.find({ text: /Haiku 5\.5/ })).toBeDefined()
    expect(await ui.find({ text: /Grep src\/auth/ })).toBeDefined()
    expect(await ui.find({ text: /Opus 5\.5/ })).toBeDefined()
    await ui.unmount()
  }
})

test('pressing an agent row puts its transcript in view', async ($, on) => {
  const { viewed } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'agent:a1' })
  expect(viewed).toEqual([expect.objectContaining({ agentId: 'a1' })])
  await ui.unmount()
})

test('the help key opens the legend and goes back', async ($, on) => {
  await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-help' })
  expect(await ui.find({ text: /Legend/ })).toBeDefined()
  // taller than the pane, it pages (plan 27): `j` down to its last page
  for (let n = 0; n < 5 && (await ui.find({ key: 'key-page-down' })) !== undefined; n++) await ui.press({ key: 'key-page-down' })
  expect(await ui.find({ key: 'key-page-up' })).toBeDefined()
  expect(await ui.find({ text: /Legend/ })).toBeDefined()
  // the repository, as a link a click opens
  expect(JSON.stringify(await ui.drawn())).toMatch(/"type":"Link","props":\{"href":"https:\/\/github\.com\/JZO001\/forge-agent-tree"/)
  // the mod's own version, read from its manifest (the user's request of 2026-11-20)
  expect(await ui.find({ text: /^Version +0\.2\.0$/ })).toBeDefined()
  await ui.press({ key: 'key-help' })
  expect(await ui.find({ text: /Legend/ })).toBeUndefined()
  expect(await ui.find({ text: /Find auth handlers/ })).toBeDefined()
  await ui.unmount()
})

test('an advisor call in a model step reaches the advisor row', async ($, on) => {
  const { clock } = await session($, on)
  const stream = $.turn.step({ turnId: 'turn1', index: 0, model: 'claude-opus-5-5', messageCount: 3 })
  for await (const _chunk of stream) {
    // drain the stream: the mod forwards every chunk
  }
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /◆ × 1/ })).toBeDefined()
  expect(await ui.find({ text: /4\.1s/ })).toBeDefined()
  await ui.unmount()
})

test('a manifest that cannot be read: the help has no version row, the rest as before', async ($, on) => {
  await session($, on, [], { id: 's1', model: 'claude-opus-5-5', manifest: null })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-help' })
  // on its last page (plan 27)
  for (let n = 0; n < 5 && (await ui.find({ key: 'key-page-down' })) !== undefined; n++) await ui.press({ key: 'key-page-down' })
  expect(await ui.find({ text: /^Version/ })).toBeUndefined()
  expect(await ui.find({ text: /^GitHub/ })).toBeDefined()
  await ui.unmount()
})

test('a help taller than the pane pages with j and k, and starts over at every change of view (plan 27)', async ($, on) => {
  await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-help' })
  // its first page: `j` and the paging row's `▼`; no `k` yet
  expect(await ui.find({ key: 'key-page-down' })).toBeDefined()
  expect(await ui.find({ key: 'page:down' })).toBeDefined()
  expect(await ui.find({ key: 'key-page-up' })).toBeUndefined()
  await ui.press({ key: 'key-page-down' })
  expect(await ui.find({ key: 'key-page-up' })).toBeDefined()
  // `k` back to the start
  await ui.press({ key: 'key-page-up' })
  expect(await ui.find({ key: 'key-page-up' })).toBeUndefined()
  // a page on, then back to the tree and to the help again: from its start
  await ui.press({ key: 'page:down' })
  expect(await ui.find({ key: 'key-page-up' })).toBeDefined()
  await ui.press({ key: 'key-help' })
  await ui.press({ key: 'key-help' })
  expect(await ui.find({ text: /Legend/ })).toBeDefined()
  expect(await ui.find({ key: 'key-page-up' })).toBeUndefined()
  await ui.unmount()
})

test('the help shows the version the installed manifest states', async ($, on) => {
  await session($, on, [], { id: 's1', model: 'claude-opus-5-5', manifest: '0.4.2', store: { language: 'hu' } })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-help' })
  // on its last page (plan 27)
  for (let n = 0; n < 5 && (await ui.find({ key: 'key-page-down' })) !== undefined; n++) await ui.press({ key: 'key-page-down' })
  expect(await ui.find({ text: /^Verzió +0\.4\.2$/ })).toBeDefined()
  await ui.unmount()
})

test('the finished toggle and an agent turn end', async ($, on) => {
  const { clock } = await session($, on)
  await $.turn.complete({ answer: 'found them', durationMs: 4000, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /✓/ })).toBeDefined()
  expect(await ui.find({ text: /done · 1 tool/ })).toBeDefined()
  await ui.unmount()
})

test('the agent list fills in what an agent has used of its context', async ($, on) => {
  const a1: AgentInfo = {
    id: 'a1',
    description: 'Find auth handlers',
    type: 'Explore',
    status: 'running',
    kind: 'local_agent',
    taskStatus: 'running',
    label: 'Searching the auth handlers',
    startTime: T0,
    cwd: '/',
    model: 'claude-haiku-5-5',
    contextWindowSize: 116_000,
    tokenCount: 21_000,
    tokenSamples: [5_000, 21_000],
    hasRow: true,
  }
  await session($, on, [a1])
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /ctx ☀  ▉░░░░ 18%/ })).toBeDefined()
  await ui.unmount()
})

test('a /resume puts the session now in place in the pane, with its own model', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5' }
  const { clock } = await session($, on, [], world)
  // The session swaps under the process: no session.start follows, only this end.
  world.id = 's2'
  world.model = 'claude-sonnet-5-5'
  await $.session.end({ reason: 'resume', sessionId: 's1', resume: { id: 's1' } })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /● ▾Sonnet 5\.5/ })).toBeDefined()
  expect(await ui.find({ text: /team {2}Sonnet × 1/ })).toBeDefined()
  expect(await ui.find({ text: /Find auth handlers/ })).toBeUndefined()
  await ui.unmount()
})

test('the context shows right after the start, as an estimate until a reply measures it', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', estimate: 24_000 }
  const { clock } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /ctx +☀  █▎░+ ▾~12%/ })).toBeDefined()
  expect(await ui.find({ text: /≈\$0\.42/ })).toBeDefined()
  await ui.unmount()
  await clock.advance(100)
})

test('a window a reply has measured shows its share at once, with no ~', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 47, estimate: 24_000 }
  await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /ctx +☁  ████▊░+ ▾47%/ })).toBeDefined()
  expect(await ui.find({ text: /~\d+%/ })).toBeUndefined()
  await ui.unmount()
})

test('a main turn that ends shows how the context changed over it', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 10 }
  const { clock } = await session($, on, [], world)
  world.percent = 12
  const usage = { model: 'claude-opus-5-5', input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
  await $.turn.complete({ answer: 'done', durationMs: 900, isAborted: false, turnId: 't2', reason: 'answer', usage })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /24\.0k \/ 200k {2}▲ \+4\.0k last turn/ })).toBeDefined()
  await ui.unmount()
})

// Three minutes of the mock clock: near the kit's 5 s on a busy machine (it timed out on the unchanged code, 2026-11-24).
test('the session limit shows with its reset, and its countdown moves while nothing works', { timeoutMs: 15_000 }, async ($, on) => {
  const { clock } = await session($, on)
  // the explorer is done: nothing works, the pane is idle
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  const before = (await ui.find({ text: /^session .* 23% .*in \dh\d\dm$/ }))?.text
  expect(before).toBeDefined()
  await clock.advance(3 * 60_000)
  const after = (await ui.find({ text: /^session .* 23% .*in \dh\d\dm$/ }))?.text
  expect(after).toBeDefined()
  expect(after).not.toBe(before)
  await ui.unmount()
})

test('idle, the light keeps running along a bar of three full cells', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 47 }
  const { clock } = await session($, on, [], world)
  // the explorer ends: nothing works any more
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  // the light's cell: the text length of the parts before it in the ctx row
  const lightAt = async () => {
    const texts = await ui.findAll({ type: 'Text' })
    const row = texts.find(t => /^ctx +☁  /.test(t.text))
    let cells = 0
    for (const c of row?.children ?? []) {
      const part = c as { props?: { color?: string }; children?: unknown[] }
      if (part.props?.color === '#a1f4f9') return cells // the light: a very light cyan on a dark theme (plan 30 §12.1)
      cells += String(part.children?.[0] ?? '').length
    }
    return -1
  }
  const first = await lightAt()
  expect(first >= 0).toBe(true)
  await clock.advance(250)
  const second = await lightAt()
  await clock.advance(250)
  const third = await lightAt()
  // the light cell moves along the fill: the row's parts change as it goes
  expect(new Set([first, second, third]).size > 1).toBe(true)
  await ui.unmount()
})

/** A command the person typed at the prompt of a fullscreen terminal. */
const typed = { origin: { kind: 'composer' as const }, presentation: { isFullscreen: true, columns: 120 } }

test('the /effort picker sends no level: the level saved for the session model shows', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-sonnet-5-5', settings: { effortLevel: 'xhigh' } }
  const { clock } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▾Sonnet 5\.5 · ▾xhigh/ })).toBeDefined()
  world.settings = { effortLevel: 'xhigh', modelSettings: { 'claude-sonnet-5-5': { effortLevel: 'high' } } }
  await $.command.run({ command: 'effort', args: '', ...typed })
  await clock.advance(500)
  expect(await ui.find({ text: /▾Sonnet 5\.5 · ▾high/ })).toBeDefined()
  await ui.unmount()
})

test('a /model switch brings the effort saved for the new model', async ($, on) => {
  const world: World = {
    id: 's1',
    model: 'claude-opus-5-5',
    settings: { effortLevel: 'xhigh', modelSettings: { 'claude-sonnet-5-5': { effortLevel: 'low' } } },
  }
  const { clock } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▾Opus 5\.5 · ▾xhigh/ })).toBeDefined()
  world.model = 'claude-sonnet-5-5'
  await $.command.run({ command: 'model', args: 'sonnet', ...typed })
  await clock.advance(500)
  expect(await ui.find({ text: /▾Sonnet 5\.5 · ▾low/ })).toBeDefined()
  await ui.unmount()
})

test('▾en opens the language panel; Magyar switches the pane, is kept for later sessions, and closes the panel', async ($, on) => {
  const { stored } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▾en/ })).toBeDefined()
  expect(await ui.find({ text: /Choose language/ })).toBeUndefined()
  await ui.press({ key: 'picker:lang' })
  expect(await ui.find({ text: /Choose language/ })).toBeDefined()
  await ui.press({ key: 'choose:lang:hu' })
  expect(stored.get('language')).toBe('hu')
  expect(await ui.find({ text: /Choose language|Válassz nyelvet/ })).toBeUndefined()
  expect(await ui.find({ text: /▾hu/ })).toBeDefined()
  expect(await ui.find({ text: /csapat/ })).toBeDefined()
  await ui.unmount()
})

test('× and the sign again close the panel, choosing nothing', async ($, on) => {
  const { stored } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:lang' })
  await ui.press({ key: 'close:lang' })
  expect(await ui.find({ text: /Choose language/ })).toBeUndefined()
  await ui.press({ key: 'picker:lang' })
  await ui.press({ key: 'picker:lang' })
  expect(await ui.find({ text: /Choose language/ })).toBeUndefined()
  expect(stored.get('language')).toBe('en')
  await ui.unmount()
})

test('a language chosen in an earlier session is spoken from the start', async ($, on) => {
  await session($, on, [], { id: 's1', model: 'claude-opus-5-5', store: { language: 'hu' } })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▾hu/ })).toBeDefined()
  expect(await ui.find({ text: /csapat/ })).toBeDefined()
  await ui.unmount()
})

test("with no choice saved, Claude Code's language setting decides; a reading is not saved", async ($, on) => {
  const { stored } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', settings: { language: 'Hungarian' }, store: {} })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▾hu/ })).toBeDefined()
  expect(stored.get('language')).toBeUndefined()
  await ui.unmount()
})

test('after a /resume the new session speaks the chosen language too', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', store: { language: 'hu' } }
  const { clock } = await session($, on, [], world)
  world.id = 's2'
  await $.session.end({ reason: 'resume', sessionId: 's1', resume: { id: 's1' } })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▾hu/ })).toBeDefined()
  expect(await ui.find({ text: /csapat/ })).toBeDefined()
  await ui.unmount()
})

test('on the desktop the sign and the panel draw and press too', async ($, on) => {
  const { stored } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'desktop' })
  await ui.press({ key: 'picker:lang' })
  expect(await ui.find({ text: /Choose language/ })).toBeDefined()
  await ui.press({ key: 'choose:lang:hu' })
  expect(stored.get('language')).toBe('hu')
  await ui.unmount()
})

test('the model panel runs /model as typed; the header shows the new model once it has taken effect', async ($, on) => {
  const { clock, commands } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:model' })
  expect(await ui.find({ text: /Session model/ })).toBeDefined()
  expect(await ui.find({ text: /also saved as the default for new sessions/ })).toBeDefined()
  await ui.press({ key: 'choose:model:sonnet' })
  await clock.advance(500)
  expect(commands).toContainEqual({ command: 'model', args: 'sonnet' })
  expect(await ui.find({ text: /Session model/ })).toBeUndefined()
  expect(await ui.find({ text: /● ▾Sonnet 5\.5/ })).toBeDefined()
  expect(await ui.find({ text: /→/ })).toBeUndefined()
  await ui.unmount()
})

test('the effort panel runs /effort as typed, and the level shows', async ($, on) => {
  const { clock, commands } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:effort' })
  await ui.press({ key: 'choose:effort:low' })
  await clock.advance(500)
  expect(commands).toContainEqual({ command: 'effort', args: 'low' })
  expect(await ui.find({ text: /▾Opus 5\.5 · ▾low/ })).toBeDefined()
  await ui.unmount()
})

test('a switch Claude Code refuses says so, and nothing stays pending', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', refuse: true }
  const { clock, toasts } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:model' })
  await ui.press({ key: 'choose:model:haiku' })
  await clock.advance(500)
  expect(toasts.some(t => t.includes('/model haiku did not run'))).toBe(true)
  expect(await ui.find({ text: /→/ })).toBeUndefined()
  expect(await ui.find({ text: /● ▾Opus 5\.5/ })).toBeDefined()
  await ui.unmount()
})

test('a switch queued until Claude is idle shows pending, then the new model once it has run', async ($, on) => {
  let release = () => {}
  const world: World = { id: 's1', model: 'claude-opus-5-5', queue: new Promise<void>(r => (release = r)) }
  const { clock, commands } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:model' })
  await ui.press({ key: 'choose:model:sonnet' })
  await clock.advance(500)
  expect(commands).toContainEqual({ command: 'model', args: 'sonnet' })
  expect(await ui.find({ text: /● ▾Opus 5\.5 → Sonnet/ })).toBeDefined()
  release()
  await clock.advance(3500)
  expect(await ui.find({ text: /→/ })).toBeUndefined()
  expect(await ui.find({ text: /● ▾Sonnet 5\.5/ })).toBeDefined()
  await ui.unmount()
})


test('the advisor panel runs /advisor as typed; off shows off', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', settings: { advisorModel: 'fable' } }
  const { clock, commands } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /◆ ▾Fable advisor/ })).toBeDefined()
  await ui.press({ key: 'picker:advisor' })
  expect(await ui.find({ text: /╭─ Advisor/ })).toBeDefined()
  await ui.press({ key: 'choose:advisor:off' })
  await clock.advance(500)
  expect(commands).toContainEqual({ command: 'advisor', args: 'off' })
  expect(await ui.find({ text: /◆ ▾advisor · off/ })).toBeDefined()
  expect(await ui.find({ text: /→/ })).toBeUndefined()
  await ui.unmount()
})

test("a model /advisor will not take: Claude Code's answer in a toast, nothing pending", async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', settings: { advisorModel: 'fable' }, noAdvisor: ['sonnet'] }
  const { clock, toasts } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:advisor' })
  await ui.press({ key: 'choose:advisor:sonnet' })
  await clock.advance(500)
  expect(toasts.some(t => t.includes("sonnet can't be used as an advisor"))).toBe(true)
  expect(await ui.find({ text: /→/ })).toBeUndefined()
  expect(await ui.find({ text: /◆ ▾Fable advisor/ })).toBeDefined()
  await ui.unmount()
})

test('with nothing chosen, a spawn and its steps go on as they came', async ($, on) => {
  const { spawns, steps } = await session($, on)
  await spawn($)
  await step($, 'a2', 'high')
  expect(spawns.map(x => x.model)).toEqual([undefined, undefined])
  expect(steps).toEqual([{ agentId: 'a2', effort: 'high' }])
})

test('a model chosen for new subagents: their spawn is given it, a fork is not; the choice is kept for the session', async ($, on) => {
  const { clock, spawns, stored } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:agentModel' })
  expect(await ui.find({ text: /Model for new subagents/ })).toBeDefined()
  await ui.press({ key: 'choose:agentModel:haiku' })
  await clock.advance(500)
  expect(await ui.find({ text: /agents {2}model: ▾Haiku/ })).toBeDefined()
  await spawn($, { model: 'opus' })
  await spawn($, { fork: true })
  expect(spawns.slice(1).map(x => x.model)).toEqual(['haiku', undefined])
  expect(stored.get('session:s1')).toMatchObject({ agentModel: 'haiku' })
  await ui.unmount()
})

test('an effort chosen for new subagents: new agents\' requests carry it, those at work and the main loop keep theirs', async ($, on) => {
  const { clock, steps } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await clock.advance(500)
  await ui.press({ key: 'picker:agentEffort' })
  await ui.press({ key: 'choose:agentEffort:low' })
  await clock.advance(500)
  expect(await ui.find({ text: /effort: ▾low/ })).toBeDefined()
  await spawn($)
  await step($, 'a2', 'high')
  await step($, 'a1', 'high')
  await step($, undefined, 'xhigh')
  expect(steps).toEqual([
    { agentId: 'a2', effort: 'low' },
    { agentId: 'a1', effort: 'high' },
    { agentId: undefined, effort: 'xhigh' },
  ])
  // back to auto: the agent that started on low keeps it
  await ui.press({ key: 'picker:agentEffort' })
  await ui.press({ key: 'choose:agentEffort:auto' })
  await clock.advance(500)
  await step($, 'a2', 'high')
  expect(steps[steps.length - 1]).toEqual({ agentId: 'a2', effort: 'low' })
  await ui.unmount()
})

test('after a /resume the session in place gets its own subagent choices back', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', store: { language: 'en', 'session:s2': { agentModel: 'sonnet', agentEffort: 'max', at: T0 } } }
  const { clock, spawns } = await session($, on, [], world)
  world.id = 's2'
  await $.session.end({ reason: 'resume', sessionId: 's1', resume: { id: 's1' } })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /agents {2}model: ▾Sonnet {3}effort: ▾max/ })).toBeDefined()
  await spawn($)
  expect(spawns[spawns.length - 1]?.model).toBe('sonnet')
  await ui.unmount()
})

test("an advisor switch the answer says took effect shows at once, though no setting was written", async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', settings: { advisorModel: 'fable' }, advisorUnsaved: true }
  const { clock, toasts } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:advisor' })
  await ui.press({ key: 'choose:advisor:opus' })
  await clock.advance(500)
  expect(await ui.find({ text: /→/ })).toBeUndefined()
  expect(await ui.find({ text: /◆ ▾Opus advisor/ })).toBeDefined()
  expect(toasts).toEqual([])
  await ui.unmount()
})

test("a running agent switched to another model: its next requests go with it, the main loop's do not", async ($, on) => {
  const { clock, stepModels } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:runModel:a1' })
  expect(await ui.find({ text: /Find auth handlers · model/ })).toBeDefined()
  await ui.press({ key: 'choose:runModel:opus' })
  await clock.advance(500)
  expect(await ui.find({ text: /▾→Opus/ })).toBeDefined()
  await step($, 'a1', 'high')
  await step($, undefined, 'high')
  expect(stepModels).toEqual([
    { agentId: 'a1', model: 'opus' },
    { agentId: undefined, model: 'claude-sonnet-5-5' },
  ])
  await clock.advance(500)
  expect(await ui.find({ text: /▾→Opus/ })).toBeUndefined()
  await ui.unmount()
})


test('a message from the pane: ✎ opens its panel at the foot, Enter sends it, the panel closes and the log says so', async ($, on) => {
  const { clock, sent } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  expect(await ui.find({ text: /✎ Message to Find auth handlers/ })).toBeDefined()
  // in the keys' place
  expect(await ui.find({ key: 'key-help' })).toBeUndefined()
  // the field is three lines, under the frame, its label before it; the hint is the frame's;
  // the field's placeholder is blank, as wide as the field, so a click anywhere on it reaches it
  const drawn = JSON.stringify(await ui.drawn())
  // blank, the room after the label (47) less the engine's hint while focused (22) and the cursor's cell (the user's live check of 2026-11-20)
  expect(drawn).toContain(`"placeholder":"${' '.repeat(24)}"`)
  expect(drawn).toContain('Type your message below')
  expect(drawn).toMatch(/"type":"Input","props":\{[^}]*"label":"message"/)
  expect(drawn).toMatch(/"type":"Input","props":\{[^}]*"rows":3/)
  // no word for Enter beside it: an empty label, else the engine says "submit"
  expect(drawn).toMatch(/"type":"Input","props":\{[^}]*"submitLabel":""/)
  await ui.input({ key: 'message:a1', text: '  look in lib/ too  ' })
  expect(sent).toHaveLength(1)
  expect(sent[0]?.text).toBe('look in lib/ too')
  expect(JSON.stringify(sent[0]?.to)).toContain('a1')
  await clock.advance(500)
  expect(await ui.find({ text: /✎ Message to/ })).toBeUndefined()
  expect(await ui.find({ key: 'key-help' })).toBeDefined()
  expect(await ui.find({ text: /message sent/ })).toBeDefined()
  await ui.unmount()
})

test('an empty message is not sent; ✎ again, or ×, closes the panel', async ($, on) => {
  const { clock, sent } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  await ui.input({ key: 'message:a1', text: '   ' })
  expect(sent).toHaveLength(0)
  expect(await ui.find({ text: /✎ Message to/ })).toBeDefined()
  await ui.press({ key: 'compose:a1' })
  await clock.advance(500)
  expect(await ui.find({ text: /✎ Message to/ })).toBeUndefined()
  await ui.press({ key: 'compose:a1' })
  await ui.press({ key: 'close:msgEffort' })
  await clock.advance(500)
  expect(await ui.find({ text: /✎ Message to/ })).toBeUndefined()
  await ui.unmount()
})

test("the effort chosen with a message goes with the agent's next requests; the main loop's keep theirs", async ($, on) => {
  const { clock, steps, sent } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  await ui.press({ key: 'choose:msgEffort:max' })
  // choosing keeps the panel open, for the message
  expect(await ui.find({ text: /✎ Message to Find auth handlers/ })).toBeDefined()
  await ui.input({ key: 'message:a1', text: 'think harder' })
  expect(sent).toHaveLength(1)
  await step($, 'a1', 'high')
  await step($, undefined, 'high')
  expect(steps.slice(-2)).toEqual([
    { agentId: 'a1', effort: 'max' },
    { agentId: undefined, effort: 'high' },
  ])
  // auto gives it back its own
  await ui.press({ key: 'compose:a1' })
  await ui.press({ key: 'choose:msgEffort:auto' })
  await ui.input({ key: 'message:a1', text: 'as you were' })
  await step($, 'a1', 'high')
  expect(steps.at(-1)).toEqual({ agentId: 'a1', effort: 'high' })
  // and a level after auto holds again
  await ui.press({ key: 'compose:a1' })
  await ui.press({ key: 'choose:msgEffort:low' })
  await ui.input({ key: 'message:a1', text: 'quick now' })
  await step($, 'a1', 'high')
  expect(steps.at(-1)).toEqual({ agentId: 'a1', effort: 'low' })
  await clock.advance(500)
  await ui.unmount()
})

test('a message not delivered: a toast says why, the panel stays open with the text, the effort stays as it was', async ($, on) => {
  const { clock, toasts, steps } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', undeliverable: 'no agent by that id' })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  await ui.press({ key: 'choose:msgEffort:max' })
  await ui.input({ key: 'message:a1', text: 'look in lib/ too' })
  await step($, 'a1', 'high')
  expect(steps.at(-1)).toEqual({ agentId: 'a1', effort: 'high' })
  expect(toasts.join('\n')).toContain('the message was not delivered: no agent by that id')
  await clock.advance(500)
  expect(await ui.find({ text: /✎ Message to Find auth handlers/ })).toBeDefined()
  expect(JSON.stringify(await ui.drawn())).toContain('look in lib/ too')
  expect(await ui.find({ text: /message sent/ })).toBeUndefined()
  await ui.unmount()
})

test('what is typed survives the ticker\'s redraws, a draft given back included', async ($, on) => {
  const { clock } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  await ui.input({ key: 'message:a1', text: 'first', kind: 'change' })
  await ui.press({ key: 'compose:a1' })
  await ui.press({ key: 'compose:a1' })
  await clock.advance(500)
  // the draft is given back as the field's value, and typing goes on over it
  await ui.input({ key: 'message:a1', text: 'first and more', kind: 'change' })
  await clock.advance(1000)
  // While the panel is open every redraw draws the same value, so the engine
  // never replaces what is being typed (`InputProps.value`: typing holds
  // until the hook draws another).
  const drawn = JSON.stringify(await ui.drawn())
  expect(drawn).toContain('"value":"first"')
  expect(drawn).not.toContain('"value":"first and more"')
  await ui.unmount()
})

test('a choice panel closes the message panel; what was typed comes back when it opens again', async ($, on) => {
  const { clock } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  await ui.input({ key: 'message:a1', text: 'half a thought', kind: 'change' })
  await ui.press({ key: 'picker:lang' })
  await clock.advance(500)
  expect(await ui.find({ text: /✎ Message to/ })).toBeUndefined()
  expect(await ui.find({ text: /Choose language/ })).toBeDefined()
  await ui.press({ key: 'compose:a1' })
  await clock.advance(500)
  // the message panel closes the choice panel in turn
  expect(await ui.find({ text: /Choose language/ })).toBeUndefined()
  expect(JSON.stringify(await ui.drawn())).toContain('half a thought')
  await ui.unmount()
})

test('the options reach the pane: no log rows, other limit thresholds', { options: { logRows: 0, limitWarnAt: 10, limitAlertAt: 20 } }, async ($, on) => {
  const { clock } = await session($, on)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /spawned · Haiku/ })).toBeUndefined()
  // the session limit, 23%, is past red at 20%
  const drawn = JSON.stringify(await ui.drawn())
  expect(drawn).toContain('"color":"error"')
  await ui.unmount()
})

test('with the default thresholds the same 23% session limit is green: nothing red in the pane', async ($, on) => {
  const { clock } = await session($, on)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(JSON.stringify(await ui.drawn())).not.toContain('"color":"error"')
  await ui.unmount()
})

/** The band above the prompt, as the engine asks this plugin for its row. */
function band(cols: number) {
  return {
    plugin: 'forge-agent-tree',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 6, bodyColumns: cols, scroll: { offset: 0, bodyRows: 6 }, view: {} },
  } as const
}

test('with the pane closed, a line above the prompt as token-weather’s, then the agents at work (plan 19 §2)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 20 }
  const { clock } = await session($, on, [], world)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...band(100), surface: 'terminal' })
  expect(await ui.find({ text: /^☀ Clear {2}20% {2}40\.0k \/ 200k {2}\S{10} {2}\S 1 running$/ })).toBeDefined()
  await ui.unmount()
})

test('no context known yet: only the agents at work on the line', async ($, on) => {
  const { clock } = await session($, on)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...band(100), surface: 'terminal' })
  expect(await ui.find({ text: /^\S 1 running$/ })).toBeDefined()
  await ui.unmount()
})

test('with the pane shown, the line gives the band back', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', panes: [{ id: 'forge-tree', title: 'Agent Tree // Forge', isShown: true, isFocused: false, isPlaced: true }] }
  const { clock } = await session($, on, [], world)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...band(100), surface: 'terminal' })
  expect(await ui.find({ text: /1 running/ })).toBeUndefined()
  await ui.unmount()
})

test('the option turns the line off', { options: { bandLine: false } }, async ($, on) => {
  const { clock } = await session($, on)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...band(100), surface: 'terminal' })
  expect(await ui.find({ text: /1 running/ })).toBeUndefined()
  await ui.unmount()
})

test('by default an advisor call and a new agent make no sound; the power-up does', async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' })
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toEqual(['play sounds/boot.wav'])
})

test('with the advisor’s sound on, macOS plays the uplink, once for calls close together', { options: { sound: true, advisorSound: true, soundSpawn: false, soundBoot: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' }
  const { clock, sounds } = await session($, on, [], world)
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toEqual(['play sounds/advisor.wav'])
  // a second call right after: one sound for both
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toHaveLength(1)
})

// The sounds' folder is the plugin's own, `$.plugin.root` (the user's request of 2026-11-20; it was
// `CLAUDE_PLUGIN_ROOT` from `$.process.hookEnv()`). In the kit that is the repository's folder,
// wherever it was checked out, so these name the file under it, not the folder itself.

test('on Windows PowerShell plays the sound file from the plugin’s folder', { options: { sound: true, advisorSound: true, soundSpawn: false, soundBoot: false } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT' })
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toHaveLength(1)
  expect(sounds[0]).toMatch(/^run powershell\.exe -NoProfile -NonInteractive -Command \(New-Object System\.Media\.SoundPlayer '[^']+\\sounds\\advisor\.wav'\)\.PlaySync\(\)$/)
})

test('on Linux paplay plays the sound file', { options: { sound: true, advisorSound: true, soundSpawn: false, soundBoot: false } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Linux' })
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toHaveLength(1)
  expect(sounds[0]).toMatch(/^run paplay \S.*\/sounds\/advisor\.wav$/)
})

test('the power-up sounds when the pane opens at the start; with its switch on, the deployed agent too', { options: { soundSpawn: true } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' })
  await clock.advance(1000)
  expect(sounds).toEqual(['play sounds/boot.wav', 'play sounds/spawn.wav'])
})

test('an options change reloads the plugin with the pane already open: the power-up does not sound again', { options: { sound: true, soundSpawn: false } }, async ($, on) => {
  const shown = [{ id: 'forge-tree', title: 'Agent Tree // Forge', isShown: true, isFocused: false, isPlaced: true }]
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin', panes: shown })
  await clock.advance(1000)
  expect(sounds).toEqual([])
})

test('the HUD is the pane’s look by default: its boot sequence at the first opening, then its title bar and its rails', { options: { hud: true } }, async ($, on) => {
  const { clock } = await session($, on)
  // the boot sequence runs at the first opening: the title types itself in, the systems report
  const booting = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await booting.find({ text: /^◢◤ AGENT TREE/ })).toBeDefined()
  expect(await booting.find({ text: /^┌ CORE ┄+┐$/ })).toBeUndefined()
  await booting.unmount()
  await clock.advance(3000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /^◢◤ AGENT TREE \/\/ FORGE ━+ ◉ NOMINAL ▾en$/ })).toBeDefined()
  expect(await ui.find({ text: /^┌ CORE ┄+┐$/ })).toBeDefined()
  expect(await ui.find({ text: /^⬢ main/ })).toBeDefined()
  await ui.unmount()
})

test('the pane counts in monospaced cells; the terminal draws its parts to press as their text, a desktop keeps them pressable', { options: { hud: true } }, async ($, on) => {
  const { clock } = await session($, on)
  // past the boot sequence of the first opening
  await clock.advance(3000)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...pane(56), surface })
    // the drawing's root: without `mono` a desktop draws the rows in its own face
    const boxes = await ui.findAll({ type: 'Box' })
    expect(boxes[0]?.props.mono, surface).toBe(true)
    expect(boxes.filter(b => b.props.mono !== undefined).length, surface).toBe(1)
    expect(await ui.find({ text: /▾Opus 5\.5/ }), surface).toBeDefined()
    const model = await ui.find({ key: 'picker:model' })
    if (surface === 'terminal') expect(model?.text).toBe('▾Opus 5.5')
    else expect(model?.props.label).toBe('▾Opus 5.5')
    // the parts to press (the keys row's aside: its Buttons have a hotkey)
    const parts = (await ui.findAll({ type: 'Button' })).filter(b => b.props.hotkey === undefined)
    expect(parts.map(b => b.key), surface).toEqual(expect.arrayContaining(['picker:lang', 'picker:model', 'main', 'agent:a1']))
    const sized = boxes.filter(b => b.props.width !== undefined)
    const floating = boxes.filter(b => b.props.position === 'absolute')
    // the keys row: on a desktop a key that does not fit goes whole to the next line
    const keys = boxes.filter(b => b.props.columnGap === 2)
    expect(keys.length, surface).toBe(1)
    expect(keys[0]?.props.flexWrap, surface).toBe(surface === 'terminal' ? undefined : 'wrap')
    if (surface === 'terminal') {
      // as it always was: each a Button of its text in the row's flow, no Box around it
      expect(sized).toEqual([])
      expect(floating).toEqual([])
    } else {
      // a desktop's native button draws its label in its own type, padded: the text is the
      // row's own, on its cells, each sign in a cell of its own (the face may lack it), and a
      // Button of blank cells lies over it, cut to them, with room to spare inside, so that
      // it never shortens its blank label with an ellipsis
      // (drawn over the text after it, whose plate would hide a sign wider than its cell)
      expect(sized.some(b => b.props.width === 1 && b.text === '▾' && b.props.position === 'relative')).toBe(true)
      expect(sized.some(b => b.props.width === 1 && b.text === '◉' && b.props.position === 'relative')).toBe(true)
      expect(floating.length).toBe(parts.length)
      for (const f of floating) {
        expect([f.props.top, f.props.left, f.props.height, f.props.overflow]).toEqual([0, 0, 1, 'hidden'])
      }
      for (const b of parts) {
        expect(b.text.trim(), b.key).toBe('')
        const cells = width(b.text)
        expect(floating.some(f => f.props.width === cells), b.key).toBe(true)
        expect(sized.some(x => x.props.width === cells * 2 + 8 && x.props.flexShrink === 0), b.key).toBe(true)
        expect(sized.some(x => x.props.position === undefined && x.props.width === cells && x.props.height === 1 && x.props.flexShrink === 0), b.key).toBe(true)
      }
      // and stays pressable: a press opens the session model's panel
      await ui.press({ key: 'picker:model' })
      await clock.advance(1000)
      expect(await ui.find({ key: 'choose:model:opusplan' })).toBeDefined()
    }
    await ui.unmount()
  }
})

test('in the HUD a panel unfolds as it opens, then stands whole', { options: { hud: true } }, async ($, on) => {
  const { clock } = await session($, on)
  // past the boot sequence of the first opening
  await clock.advance(3000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:model' })
  expect(await ui.find({ text: /^┏━━ SESSION MODEL/ })).toBeDefined()
  expect(await ui.find({ key: 'choose:model:opusplan' })).toBeUndefined()
  await clock.advance(1000)
  expect(await ui.find({ key: 'choose:model:opusplan' })).toBeDefined()
  await ui.unmount()
})

test('with Sound off nothing sounds, but the sounds page plays each one to hear it', { options: { sound: false } }, async ($, on) => {
  const { clock, sounds, configSets } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' })
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toEqual([])
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  // the options page: the switch for them all, and the row to the sounds page with how many are on
  expect(await ui.find({ text: /^Sound +○ off$/ })).toBeDefined()
  expect(await ui.find({ text: /^Sound events +7\/9 ▸$/ })).toBeDefined()
  await ui.press({ key: 'sounds' })
  expect(await ui.find({ text: /^Sounds$/ })).toBeDefined()
  expect(await ui.find({ text: /^Turn complete +► +● on$/ })).toBeDefined()
  await ui.press({ key: 'test:turn' })
  await clock.advance(10)
  expect(sounds).toEqual(['play sounds/turn.wav'])
  await ui.press({ key: 'option:soundTurn' })
  expect(configSets).toEqual([{ key: 'forge-agent-tree.soundTurn', value: false }])
  // o goes back to the options page, and from there to the tree
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /^Options$/ })).toBeDefined()
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /Find auth handlers/ })).toBeDefined()
  await ui.unmount()
})

/** A workflow agent's spawn, as a run's `agent()` raises it (checked live, plan 05). */
async function member($: Engine, label: string, index: number): Promise<void> {
  await $.agent.spawn({
    tool_use_id: 'tu_wf',
    prompt: `do ${label}`,
    description: label,
    subagentType: 'workflow-subagent',
    provider: { plugin: 'engine', tier: 'core' },
    parentModel: 'claude-opus-5-5',
    model: 'haiku',
    background: false,
    fork: false,
    workflow: { runId: 'wf_r', agentIndex: index },
  })
}

test('a workflow run: the tool names it, its agents go under its row, a press opens it, its notification ends it', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', workflow: { runId: 'wf_r', taskId: 'tk1', workflowName: 'review-changes', summary: 'Review the diff' } }
  const { clock, spawns } = await session($, on, [], world)
  await $.tool.call({ tool: 'Workflow', script: "export const meta = { name: 'review-changes', description: 'Review the diff' }", tool_use_id: 'tu_wf' })
  await clock.advance(10)
  await member($, 'verify:auth.ts', 1)
  await member($, 'verify:db.ts', 2)
  // the agents' model is the script's: nothing chosen for new subagents touches it
  expect(spawns.slice(1)).toEqual([
    { model: 'haiku', fork: false },
    { model: 'haiku', fork: false },
  ])
  // the second one (a3) finishes: it folds into the run's counts
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a3', reason: 'answer' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ key: 'run:wf_r' })).toBeDefined()
  expect(await ui.find({ text: /▣ review-changes  \d\d:\d\d +× 2  1✓ 1. / })).toBeDefined()
  expect(await ui.find({ text: /Review the diff/ })).toBeDefined()
  expect(await ui.find({ text: /verify:auth\.ts/ })).toBeDefined()
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeUndefined()
  // the log names the run's start, not its agents
  expect(await ui.find({ text: /▣ review-changes +started/ })).toBeDefined()
  expect(await ui.find({ text: /● verify:auth\.ts +spawned/ })).toBeUndefined()
  // a run's agent opens nothing
  expect(await ui.find({ key: 'agent:a2' })).toBeUndefined()
  // pressed, the run shows all of its agents; pressed again, folds them
  await ui.press({ key: 'run:wf_r' })
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeDefined()
  await ui.press({ key: 'run:wf_r' })
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeUndefined()
  // with `f` on (every finished agent shown), the run's row still folds it and opens it again (the user's report)
  await ui.press({ key: 'key-finished' })
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeDefined()
  await ui.press({ key: 'run:wf_r' })
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeUndefined()
  await ui.press({ key: 'run:wf_r' })
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeDefined()
  // `f` again: every run folds back, what the rows were pressed to gone
  await ui.press({ key: 'key-finished' })
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeUndefined()
  // its notification, as the main conversation takes it in: ended, how long it took (its own measure, never past now)
  await $.prompt.submit({
    text: '<task-notification>\n<task-id>tk1</task-id>\n<tool-use-id>tu_wf</tool-use-id>\n<status>completed</status>\n<usage><agent_count>2</agent_count><duration_ms>800</duration_ms></usage>\n</task-notification>',
    wait: false,
    origin: { kind: 'task-notification' },
  })
  await clock.advance(1000)
  expect(await ui.find({ text: /review-changes +done · × 2 +0s/ })).toBeDefined()
  // the agent still at work when it ended is stopped
  expect(await ui.find({ text: /▣ review-changes  \d\d:\d\d +× 2  1✓ 1■/ })).toBeDefined()
  await ui.unmount()
})

test('a prompt typed while a turn runs shows in the main row at once; a command or a notification does not', async ($, on) => {
  const { clock } = await session($, on)
  // typed while a turn runs (its turnId): no new turn starts (checked live), the row shows it all the same
  await $.prompt.submit({ text: 'review the hooks folder', wait: false, origin: { kind: 'composer' }, turnId: 't1' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /main +“review the hooks folder”/ })).toBeDefined()
  await $.prompt.submit({ text: '/model haiku', wait: false, origin: { kind: 'composer' }, command: { name: 'model', args: 'haiku' } as never })
  await $.prompt.submit({ text: '<task-notification>\n<task-id>x</task-id>\n<status>completed</status>\n</task-notification>', wait: false, origin: { kind: 'task-notification' } })
  await clock.advance(1000)
  expect(await ui.find({ text: /main +“review the hooks folder”/ })).toBeDefined()
  await ui.unmount()
})

test('o opens the options page; a press sets the option as /config would; a locked one has no button; o goes back', async ($, on) => {
  const { configSets } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', lockedOptions: ['bandLine'] })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  // its heading, the mod's version at its right (read from its manifest; the user's choice of 2026-11-20)
  expect(await ui.find({ text: /^Options +v0\.2\.0$/ })).toBeDefined()
  expect(await ui.find({ text: /^Sound +● on$/ })).toBeDefined()
  await ui.press({ key: 'option:sound' })
  await ui.press({ key: 'option:logRows:up' })
  await ui.press({ key: 'option:columns:down' })
  expect(configSets).toEqual([
    { key: 'forge-agent-tree.sound', value: false },
    { key: 'forge-agent-tree.logRows', value: 6 },
    { key: 'forge-agent-tree.columns', value: 52 },
  ])
  // the line above the prompt is locked by a policy: its value shows, no button
  expect(await ui.find({ key: 'option:bandLine' })).toBeUndefined()
  expect(await ui.find({ key: 'option:animate' })).toBeDefined()
  // the language by its own name opens the language panel here
  await ui.press({ key: 'picker:lang' })
  expect(await ui.find({ text: /Choose language/ })).toBeDefined()
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /^Options$/ })).toBeUndefined()
  expect(await ui.find({ text: /Find auth handlers/ })).toBeDefined()
  await ui.unmount()
})

test('a narrow pane breaks its keys row in two, every label kept, and they still press', async ($, on) => {
  await session($, on)
  const ui = await $.ui.mount({ ...pane(36), surface: 'terminal' })
  const drawn = JSON.stringify(await ui.drawn())
  // two rows of buttons, each in a row box of its own (plan 32 §15): f, l, t, then o and h
  expect(drawn).toMatch(/"key":"key-optimize","label":"optimize"[^\]]*\]\},\{"type":"Box","props":\{"flexDirection":"row","columnGap":2\},"children":\[\{"type":"Button","props":\{"key":"key-options","label":"options"/)
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /^Options$/ })).toBeDefined()
  await ui.unmount()
})

test('f is kept for every session, as l is: a press stores it, a new session starts with it', async ($, on) => {
  const { stored } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-finished' })
  expect(stored.get('ui')).toEqual({ showLog: true, showFinished: true })
  await ui.press({ key: 'key-log' })
  expect(stored.get('ui')).toEqual({ showLog: false, showFinished: true })
  await ui.unmount()
})

test('a session starts with the finished agents shown when f was left on', async ($, on) => {
  const a1: AgentInfo = {
    id: 'a9',
    description: 'Old explorer',
    type: 'Explore',
    status: 'completed',
    startTime: T0 - 60_000,
  } as AgentInfo
  const b1: AgentInfo = { ...a1, id: 'a8', description: 'Older explorer', startTime: T0 - 120_000 } as AgentInfo
  await session($, on, [a1, b1], { id: 's1', model: 'claude-opus-5-5', store: { language: 'en', ui: { showLog: true, showFinished: true } } })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  // both finished agents show, none folded into "+ n finished"
  expect(await ui.find({ text: /Old explorer/ })).toBeDefined()
  expect(await ui.find({ text: /Older explorer/ })).toBeDefined()
  expect(await ui.find({ text: /\+ \d+ finished/ })).toBeUndefined()
  await ui.unmount()
})

// ── the mod's own update (plan 07) ──────────────────────────────────────

const MANIFEST = 'https://raw.githubusercontent.com/JZO001/forge-agent-tree/main/.claude-plugin/plugin.json'
const UPDATE = 'claude plugin update forge-agent-tree@forge-agent-tree --scope user'

test('an installed copy finds a newer version on GitHub at the start and updates itself', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', update: { installed: '0.2.0', latest: '0.2.1' } }
  const { updates, fetched, toasts, stored } = await session($, on, [], world)
  await until(() => toasts.some(t => t.includes('0.2.1')))
  expect(updates).toEqual(['claude plugin list --json', UPDATE, 'claude plugin list --json'])
  expect(fetched).toEqual([MANIFEST])
  expect(toasts).toContain('Agent Tree // Forge: updated to 0.2.1; /reload-plugins or a restart loads it')
  expect(stored.get('update')).toEqual({ checkedAt: T0 })
})

test('an update that fails says so with the command to run, and keeps that version from being tried again', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', update: { installed: '0.2.0', latest: '0.2.1', exit: 1 } }
  const { toasts, stored } = await session($, on, [], world)
  await until(() => toasts.some(t => t.includes('0.2.1')))
  expect(toasts).toContain(`Agent Tree // Forge: could not update to 0.2.1; by hand: ${UPDATE}`)
  expect(stored.get('update')).toEqual({ checkedAt: T0, failed: '0.2.1' })
})

test('the toasts speak the pane language', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', store: { language: 'hu' }, update: { installed: '0.2.0', latest: '0.2.1' } }
  const { toasts } = await session($, on, [], world)
  await until(() => toasts.some(t => t.includes('0.2.1')))
  expect(toasts).toContain('Agent Tree // Forge: frissítve erre: 0.2.1; a /reload-plugins vagy egy újraindítás tölti be')
})

test('with the Auto-update option off, nothing is run or fetched', { options: { autoUpdate: false } }, async ($, on) => {
  const { updates, fetched } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', update: { installed: '0.2.0', latest: '0.2.1' } })
  await until(() => false, 150)
  expect(updates).toEqual([])
  expect(fetched).toEqual([])
})

test('a switch that turns updates off keeps the check from running', async ($, on) => {
  const { updates, fetched } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', env: { DISABLE_AUTOUPDATER: '1' }, update: { installed: '0.2.0', latest: '0.2.1' } })
  await until(() => false, 150)
  expect(updates).toEqual([])
  expect(fetched).toEqual([])
})

test('a check within the day runs nothing', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', store: { language: 'en', update: { checkedAt: T0 - 3_600_000 } }, update: { installed: '0.2.0', latest: '0.2.1' } }
  const { updates, fetched } = await session($, on, [], world)
  await until(() => false, 150)
  expect(updates).toEqual([])
  expect(fetched).toEqual([])
})

test('a copy run from its folder (--plugin-dir) asks GitHub nothing', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', update: { id: 'forge-agent-tree@inline', installed: '0.2.0', latest: '0.2.1' } }
  const { updates, fetched, stored } = await session($, on, [], world)
  await until(() => updates.length > 0)
  await until(() => false, 100)
  expect(updates).toEqual(['claude plugin list --json'])
  expect(fetched).toEqual([])
  expect(stored.get('update')).toEqual({ checkedAt: T0 })
})

test('the options page switches Auto-update off as /config would', async ($, on) => {
  const { configSets } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /^Auto-update +● on$/ })).toBeDefined()
  await ui.press({ key: 'option:autoUpdate' })
  expect(configSets).toEqual([{ key: 'forge-agent-tree.autoUpdate', value: false }])
  await ui.unmount()
})

// ── the whole tree a page at a time (plan 13) ───────────────────────────

/** The pane docked, as tall as given. */
function short(cols: number, bodyRows: number) {
  const p = pane(cols)
  return { ...p, props: { ...p.props, scroll: { offset: 0, bodyRows } } }
}

test('`+ n more` opens the whole tree a page at a time: ▼ and ▲ page through it, × goes back', async ($, on) => {
  const { clock } = await session($, on)
  for (let i = 1; i <= 20; i++) {
    await $.agent.spawn({
      tool_use_id: `tx${i}`,
      prompt: 'help out',
      description: `Extra ${i}`,
      subagentType: 'general-purpose',
      provider: { plugin: 'engine', tier: 'core' },
      parentModel: 'claude-opus-5-5',
      background: false,
      fork: false,
    })
  }
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...short(56, 22), surface: 'terminal' })
  expect(await ui.find({ text: /^└─ \+ \d+ more/ })).toBeDefined()
  await ui.press({ key: 'more' })
  const first = await ui.find({ text: /^▲  ▼  1–\d+ \/ 22 +×$/ })
  expect(first).toBeDefined()
  // the first page from the top: the session's own explorer; not the last one spawned
  expect(await ui.find({ text: /Find auth handlers/ })).toBeDefined()
  expect(await ui.find({ text: /Extra 20/ })).toBeUndefined()
  // ▼ while there is somewhere to go: a page at a time, to the end
  let presses = 0
  while ((await ui.find({ key: 'tree:down' })) !== undefined && presses < 10) {
    await ui.press({ key: 'tree:down' })
    presses += 1
  }
  expect(presses >= 1 && presses < 10).toBe(true)
  // the last page: the newest agent, ▼ with nowhere to go
  expect(await ui.find({ text: /Extra 20/ })).toBeDefined()
  expect(await ui.find({ text: /^▲  ▼  \d+–22 \/ 22 +×$/ })).toBeDefined()
  await ui.press({ key: 'tree:up' })
  expect(await ui.find({ text: /^▲  ▼  \d+–22 \/ 22 +×$/ })).toBeUndefined()
  await ui.press({ key: 'tree:close' })
  expect(await ui.find({ text: /^└─ \+ \d+ more/ })).toBeDefined()
  expect(await ui.find({ key: 'tree:close' })).toBeUndefined()
  await ui.unmount()
})

test('where the whole tree fits again, the page goes by itself: a later crowd shows the rows that matter most', async ($, on) => {
  const { clock } = await session($, on)
  for (let i = 1; i <= 20; i++) {
    await $.agent.spawn({
      tool_use_id: `tx${i}`,
      prompt: 'help out',
      description: `Extra ${i}`,
      subagentType: 'general-purpose',
      provider: { plugin: 'engine', tier: 'core' },
      parentModel: 'claude-opus-5-5',
      background: false,
      fork: false,
    })
  }
  await clock.advance(1000)
  const small = await $.ui.mount({ ...short(56, 22), surface: 'terminal' })
  await small.press({ key: 'more' })
  expect(await small.find({ key: 'tree:close' })).toBeDefined()
  await small.unmount()
  // the pane drawn tall: the whole tree, and the page forgotten
  const tall = await $.ui.mount({ ...short(56, 80), surface: 'terminal' })
  expect(await tall.find({ key: 'tree:close' })).toBeUndefined()
  await clock.advance(500)
  await tall.unmount()
  const again = await $.ui.mount({ ...short(56, 22), surface: 'terminal' })
  expect(await again.find({ text: /^└─ \+ \d+ more/ })).toBeDefined()
  expect(await again.find({ key: 'tree:close' })).toBeUndefined()
  await again.unmount()
})

// ── notifications (plan 12) ─────────────────────────────────────────────

/** The explorer the session spawned, as the agent list shows it. */
function explorer(status: string): AgentInfo {
  return { id: 'a1', description: 'Find auth handlers', type: 'Explore', status, kind: 'local_agent', taskStatus: 'running', startTime: T0, cwd: '/', model: 'claude-haiku-5-5', hasRow: true } as AgentInfo
}

/** The main turn on a prompt the person sent, at work for a while; then the explorer fails and the turn ends. */
async function failAndFinish($: Engine, clock: { advance: (ms: number) => Promise<void> }): Promise<void> {
  await $.prompt.submit({ text: 'Move the API to Rust', wait: false, origin: { kind: 'composer' }, turnId: 'm1' })
  await $.turn.start({ text: 'Move the API to Rust', turnId: 'm1' })
  await clock.advance(500)
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'error' })
  await $.turn.complete({ answer: 'ok', durationMs: 900, isAborted: false, turnId: 'm1', reason: 'answer' })
}

test('an agent that starts waiting is notified through the person’s channel: titled, keyed by its kind, held by a host until they are away', async ($, on) => {
  const agents = [explorer('running')]
  const { clock, notified } = await session($, on, agents)
  await clock.advance(1500)
  expect(notified).toEqual([])
  agents[0] = explorer('waiting')
  await clock.advance(1500)
  // a host holds it no longer than the gap (10 s by default; plan 19 §4)
  expect(notified).toEqual([{ text: 'Agent waiting: Find auth handlers', title: 'Agent Tree // Forge', key: 'forge:waiting', delayMs: 10_000, untilBack: true }])
})

test('a failure and the main turn’s end, each at once; another failure within the gap (10 s by default) waits, then goes out', async ($, on) => {
  const { clock, notified } = await session($, on)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified.map(n => n.text)).toEqual(['Failure: Find auth handlers', 'Turn complete: Move the API to Rust'])
  expect(notified.map(n => n.key)).toEqual(['forge:failed', 'forge:turn'])
  await spawn($)
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'y', agentId: 'a2', reason: 'error' })
  await clock.advance(5000)
  expect(notified).toHaveLength(2)
  // past the 10 s gap, at the ticker's idle pace (3 s) at most
  await clock.advance(7000)
  expect(notified.map(n => n.text).slice(2)).toEqual(['Failure: Check routes'])
})

test('with a gap of 30 s set, another failure waits the whole of it (plan 19 §4)', { options: { noticeGap: 30 } }, async ($, on) => {
  const { clock, notified } = await session($, on)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified).toHaveLength(2)
  // a host holds each 20 s: no longer than the gap
  expect(notified[0]?.delayMs).toBe(20_000)
  await spawn($)
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'y', agentId: 'a2', reason: 'error' })
  await clock.advance(15_000)
  expect(notified).toHaveLength(2)
  await clock.advance(18_000)
  expect(notified.map(n => n.text).slice(2)).toEqual(['Failure: Check routes'])
})

test('a main turn ended with Esc, or one a task’s notification woke, tells nothing; one the person typed into does (plan 19 §5, §6)', async ($, on) => {
  const { clock, notified } = await session($, on)
  // Esc: the person is right there
  await $.prompt.submit({ text: 'Move the API to Rust', wait: false, origin: { kind: 'composer' }, turnId: 'm1' })
  await $.turn.start({ text: 'Move the API to Rust', turnId: 'm1' })
  await clock.advance(500)
  await $.turn.complete({ answer: '', durationMs: 400, isAborted: true, turnId: 'm1', reason: 'aborted' })
  await clock.advance(1000)
  expect(notified).toEqual([])
  // a background task's notification wakes main: its end is not the person's
  const wake = '<task-notification>\n<task-id>x</task-id>\n<status>completed</status>\n</task-notification>'
  await $.prompt.submit({ text: wake, wait: false, origin: { kind: 'task-notification' } })
  await $.turn.start({ text: wake, turnId: 'm2' })
  await clock.advance(500)
  await $.turn.complete({ answer: 'ok', durationMs: 400, isAborted: false, turnId: 'm2', reason: 'answer' })
  await clock.advance(1000)
  expect(notified).toEqual([])
  // woken again, and the person types into it while it runs: theirs from then
  await $.prompt.submit({ text: wake, wait: false, origin: { kind: 'task-notification' } })
  await $.turn.start({ text: wake, turnId: 'm3' })
  await clock.advance(500)
  await $.prompt.submit({ text: 'also check the tests', wait: false, origin: { kind: 'composer' }, turnId: 'm3' })
  await clock.advance(500)
  await $.turn.complete({ answer: 'ok', durationMs: 900, isAborted: false, turnId: 'm3', reason: 'answer' })
  await clock.advance(1000)
  expect(notified.map(n => n.text)).toEqual(['Turn complete: also check the tests'])
})

test('with Notifications off nothing is notified', { options: { notify: false } }, async ($, on) => {
  const { clock, notified } = await session($, on)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified).toEqual([])
})

test('an event switched off alone is not notified; the others are', { options: { notifyTurn: false } }, async ($, on) => {
  const { clock, notified } = await session($, on)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified.map(n => n.text)).toEqual(['Failure: Find auth handlers'])
})

test('one the channel does not send, or a hook refuses, says nothing: no toast, and the next still goes out', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', notifyResult: { isSent: false, reason: 'no-channel' } }
  const { clock, notified, toasts } = await session($, on, [], world)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified).toHaveLength(2)
  world.notifyDeny = 'not now'
  await spawn($)
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'y', agentId: 'a2', reason: 'error' })
  await clock.advance(31_000)
  expect(notified).toHaveLength(3)
  expect(toasts).toEqual([])
})

test('a session swap drops what was waiting to be merged: the old session’s news does not reach the new one', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5' }
  const { clock, notified } = await session($, on, [], world)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified).toHaveLength(2)
  // another failure within the gap: it waits to be merged
  await spawn($)
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'y', agentId: 'a2', reason: 'error' })
  await clock.advance(1000)
  world.id = 's2'
  await $.session.end({ reason: 'resume', sessionId: 's1', resume: { id: 's1' } })
  await clock.advance(31_000)
  expect(notified).toHaveLength(2)
})

test('where Claude Code has no channel in the terminal, on Windows a Windows notification shows it; the notifications page says so', { options: { soundBoot: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT', notifyResult: { isSent: false, reason: 'no-channel' } }
  const { clock, shown, toasts } = await session($, on, [], world)
  await failAndFinish($, clock)
  await clock.advance(1000)
  await until(() => shown.length >= 2)
  expect(shown).toEqual(['Agent Tree // Forge|Failure: Find auth handlers', 'Agent Tree // Forge|Turn complete: Move the API to Rust'])
  expect(toasts).toEqual([])
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'notices' })
  expect(await ui.find({ text: /^last: ✓ sent as a Windows notification +\d\d:\d\d$/ })).toBeDefined()
  await ui.unmount()
})

test('no Windows notification elsewhere, nor where notifications are off in Claude Code; the page tells why nothing showed', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Linux', notifyResult: { isSent: false, reason: 'no-channel' } }
  const { clock, shown } = await session($, on, [], world)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(shown).toEqual([])
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'notices' })
  expect(await ui.find({ text: /^last: ✗ no notification was shown \(no-channel\) +\d\d:\d\d$/ })).toBeDefined()
  await ui.unmount()
})

test('on Windows with notifications turned off in Claude Code: the person’s choice, nothing in their place, and the test says why', { options: { soundBoot: false } }, async ($, on) => {
  // the system is read once a session: this one starts on Windows
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT', notifyResult: { isSent: false, reason: 'disabled' } }
  const { clock, shown, notified, toasts } = await session($, on, [], world)
  await failAndFinish($, clock)
  await clock.advance(1000)
  expect(notified).toHaveLength(2)
  expect(shown).toEqual([])
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'notices' })
  await ui.press({ key: 'notice:waiting' })
  await clock.advance(10)
  expect(shown).toEqual([])
  expect(toasts.at(-1)).toBe('Agent Tree // Forge: no notification was shown (disabled) · notifications are off in Claude Code · /config')
  await ui.unmount()
})

test('► on Windows with no channel: a Windows notification, and the toast says so; where PowerShell cannot show it, the toast says nothing showed, and why', { options: { soundBoot: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT', notifyResult: { isSent: false, reason: 'no-channel' } }
  const { clock, shown, toasts } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'notices' })
  await ui.press({ key: 'notice:waiting' })
  await clock.advance(10)
  expect(shown).toEqual(['Agent Tree // Forge|Agent waiting: test'])
  expect(toasts.at(-1)).toBe('Agent Tree // Forge: sent as a Windows notification · Claude Code has no notification channel in this terminal')
  world.toastExit = 1
  await ui.press({ key: 'notice:failed' })
  await clock.advance(10)
  expect(toasts.at(-1)).toBe('Agent Tree // Forge: no notification was shown (no-channel) · Claude Code has no notification channel in this terminal · /config')
  expect(await ui.find({ text: /^last: ✗ no notification was shown \(no-channel\)/ })).toBeDefined()
  await ui.unmount()
})

test('the options page holds the switch for them all and the row to the notifications page; ► there sends one now, whatever the switches say', { options: { notify: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5' }
  const { clock, notified, toasts, configSets } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /^Notifications +○ off$/ })).toBeDefined()
  expect(await ui.find({ text: /^Notification events +5\/5 ▸$/ })).toBeDefined()
  await ui.press({ key: 'notices' })
  expect(await ui.find({ text: /^Notifications$/ })).toBeDefined()
  expect(await ui.find({ text: /^Agent waiting +► +● on$/ })).toBeDefined()
  // sent now, with no delay: the person is right here
  await ui.press({ key: 'notice:waiting' })
  await clock.advance(10)
  expect(notified).toEqual([{ text: 'Agent waiting: test', title: 'Agent Tree // Forge', key: 'forge:test:waiting' }])
  expect(toasts).toEqual(['Agent Tree // Forge: test notification sent (client)'])
  // not sent: the toast says why, and where the channel is set
  world.notifyResult = { isSent: false, reason: 'no-channel' }
  await ui.press({ key: 'notice:failed' })
  await clock.advance(10)
  expect(toasts.at(-1)).toBe('Agent Tree // Forge: no notification was shown (no-channel) · Claude Code has no notification channel in this terminal · /config')
  await ui.press({ key: 'option:notifyWaiting' })
  expect(configSets).toEqual([{ key: 'forge-agent-tree.notifyWaiting', value: false }])
  // o goes back to the options page
  await ui.press({ key: 'key-options' })
  expect(await ui.find({ text: /^Options/ })).toBeDefined()
  await ui.unmount()
})

// ── found in the review of 2026-11-20 ───────────────────────────────────

test('a `claude -p` run: no pane, no sound, no notification, no update check', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', interactive: false, sysname: 'Darwin', update: { installed: '0.2.0', latest: '0.2.1' } }
  const { clock, sounds, opens, updates, fetched, notified } = await session($, on, [], world)
  // an agent fails, a turn ends: an interactive session would sound them
  await $.turn.complete({ answer: '', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'error' })
  await clock.advance(1000)
  await until(() => false, 150)
  expect(opens).toEqual([])
  expect(sounds).toEqual([])
  expect(notified).toEqual([])
  expect(updates).toEqual([])
  expect(fetched).toEqual([])
})

test('a subagent that fails at once still sounds its failure', { options: { soundBoot: false } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' })
  // spawned and failed within one tick
  await spawn($)
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'y', agentId: 'a2', reason: 'error' })
  await clock.advance(500)
  expect(sounds).toEqual(['play sounds/failed.wav'])
})

test('two at once: the more important sounds first, the other after it', { options: { soundBoot: false } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' })
  // the person's prompt starts the turn: only such a turn's end sounds (plan 19 §6)
  await $.prompt.submit({ text: 'go', wait: false, origin: { kind: 'composer' }, turnId: 'm1' })
  await $.turn.start({ text: 'go', turnId: 'm1' })
  await clock.advance(500)
  // the main turn ends as the explorer fails
  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'error' })
  await $.turn.complete({ answer: 'ok', durationMs: 900, isAborted: false, turnId: 'm1', reason: 'answer' })
  await clock.advance(1500)
  expect(sounds).toEqual(['play sounds/failed.wav', 'play sounds/turn.wav'])
})

test('a typed /advisor Claude Code refuses leaves the advisor as it stands', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', settings: { advisorModel: 'fable' }, noAdvisor: ['sonnet'] }
  const { clock } = await session($, on, [], world)
  await $.command.run({ command: 'advisor', args: 'sonnet', ...typed })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /◆ ▾Fable advisor/ })).toBeDefined()
  expect(await ui.find({ text: /◆ ▾sonnet/i })).toBeUndefined()
  await ui.unmount()
})

test('a reload (a change of options) with the pane closed leaves it closed; with it shown, opens it again, booting nothing', { options: { hud: true } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' }
  const { clock, opens, sounds } = await session($, on, [], world)
  expect(opens).toHaveLength(1)
  await clock.advance(3000)
  // the person closed it; the options change and the plugin's start runs again
  world.panes = []
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.advance(500)
  expect(opens).toHaveLength(1)
  // shown again (`/tree`): a reload reopens it, so a new width applies, with no boot and no power-up
  world.panes = [{ id: 'forge-tree', title: 'Agent Tree // Forge', isShown: true, isFocused: false, isPlaced: true }]
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.advance(200)
  expect(opens).toHaveLength(2)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /^┌ CORE ┄+┐$/ })).toBeDefined()
  await ui.unmount()
  expect(sounds).toEqual(['play sounds/boot.wav'])
})

test('/tree close closes the pane and /tree opens it again, booting nothing the second time', { options: { hud: true } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' }
  const { clock, opens, closes, sounds } = await session($, on, [], world)
  await clock.advance(3000)
  const closed = await $.command.run({ command: 'tree', args: 'close', ...typed })
  expect(closes).toHaveLength(1)
  expect(JSON.stringify(closes[0])).toContain('forge-tree')
  expect(closed.text).toBe('Agent Tree // Forge closed.')
  world.panes = []
  const opened = await $.command.run({ command: 'tree', args: '', ...typed })
  expect(opened.text).toBe('Agent Tree // Forge opened.')
  expect(opens).toHaveLength(2)
  await clock.advance(100)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /^┌ CORE ┄+┐$/ })).toBeDefined()
  await ui.unmount()
  expect(sounds).toEqual(['play sounds/boot.wav'])
})

test('a session swap is silent: what the new session already holds sounds nothing and is not notified', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin' }
  const { clock, sounds, notified } = await session($, on, [], world)
  await clock.advance(500)
  // the session in place after a /resume stands at its red mark already
  world.id = 's2'
  world.percent = 92
  await $.session.end({ reason: 'resume', sessionId: 's1', resume: { id: 's1' } })
  await clock.advance(4000)
  expect(sounds).toEqual(['play sounds/boot.wav'])
  expect(notified).toEqual([])
})

test('a /clear while a workflow runs: the run goes on in the new tree whole, its agent at work ends there, the next joins it (plan 19 §8)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', workflow: { runId: 'wf_r', taskId: 'tk1', workflowName: 'review-changes', summary: 'Review the diff' } }
  const { clock } = await session($, on, [], world)
  await $.tool.call({ tool: 'Workflow', script: "export const meta = { name: 'review-changes', description: 'Review the diff' }", tool_use_id: 'tu_wf' })
  await clock.advance(10)
  await member($, 'verify:auth.ts', 1)
  await member($, 'verify:db.ts', 2)
  // the first one (a2) ends in the old session
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a2', reason: 'answer' })
  await clock.advance(1000)
  // the /clear: another session in place, a3 still at work (a workflow's agents are never in the agent list)
  world.id = 's2'
  await $.session.end({ reason: 'clear', sessionId: 's1', resume: { id: 's1' } })
  await clock.advance(4000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /▣ review-changes  \d\d:\d\d +× 2  1✓ 1. / })).toBeDefined()
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeDefined()
  // a3 ends in the new session, and the next agent of the run joins it there
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'y', agentId: 'a3', reason: 'answer' })
  await member($, 'verify:cli.ts', 3)
  await clock.advance(1000)
  expect(await ui.find({ text: /▣ review-changes  \d\d:\d\d +× 3  2✓ 1. / })).toBeDefined()
  await ui.press({ key: 'run:wf_r' })
  expect(await ui.find({ text: /verify:auth\.ts/ })).toBeDefined()
  expect(await ui.find({ text: /verify:db\.ts/ })).toBeDefined()
  expect(await ui.find({ text: /verify:cli\.ts/ })).toBeDefined()
  await ui.unmount()
})

test('with Motion off nothing moves: an agent at work shows a still sign', { options: { animate: false } }, async ($, on) => {
  const { clock } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /[├└]─ ● Find auth handlers/ })).toBeDefined()
  await ui.unmount()
  await clock.advance(100)
})

test('reduced motion set while the session runs stops the motion within seconds', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5' }
  const { clock } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /[├└]─ [⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏] Find auth handlers/ })).toBeDefined()
  world.settings = { prefersReducedMotion: true }
  await clock.advance(11_000)
  expect(await ui.find({ text: /[├└]─ ● Find auth handlers/ })).toBeDefined()
  await ui.unmount()
})

test('the look is read every second, idle too: a /theme or reduced motion reaches the pane within one (plan 19 §1)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5' }
  const { clock } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await clock.advance(11_000)
  expect(await ui.find({ text: /[├└]─ [⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏] Find auth handlers/ })).toBeDefined()
  world.settings = { prefersReducedMotion: true }
  await clock.advance(1200)
  expect(await ui.find({ text: /[├└]─ ● Find auth handlers/ })).toBeDefined()
  await ui.unmount()
})

for (const name of ['DO_NOT_TRACK', 'DISABLE_AUTOUPDATER', 'DISABLE_UPDATES', 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC']) {
  test(`${name} keeps the update check from running`, async ($, on) => {
    const { updates, fetched } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', env: { [name]: '1' }, update: { installed: '0.2.0', latest: '0.2.1' } })
    await until(() => false, 150)
    expect(updates).toEqual([])
    expect(fetched).toEqual([])
  })
}

test('an option is set under the key /config lists for it; a refusal says why', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', optionPrefix: 'forge-agent-tree@mkt.', listedOptions: ['sound', 'advisorSound'], configRefuse: 'managed by a policy' }
  const { clock, configSets, toasts } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'option:sound' })
  await clock.advance(100)
  expect(configSets).toEqual([{ key: 'forge-agent-tree@mkt.sound', value: false }])
  expect(toasts.some(t => t.includes('managed by a policy'))).toBe(true)
  await ui.unmount()
})

test('on Windows, a sound file that will not play beeps its tune instead', { options: { advisorSound: true, soundBoot: false } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT', playerExit: 1 })
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toHaveLength(2)
  expect(sounds[0]).toMatch(/^run powershell\.exe -NoProfile -NonInteractive -Command \(New-Object System\.Media\.SoundPlayer '[^']+\\sounds\\advisor\.wav'\)\.PlaySync\(\)$/)
  expect(sounds[1]).toBe('run powershell.exe -NoProfile -NonInteractive -Command [console]::beep(1319,70); [console]::beep(1976,90)')
})

test('on Linux, where paplay does not play it, aplay does', { options: { advisorSound: true, soundBoot: false } }, async ($, on) => {
  const { clock, sounds } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', sysname: 'Linux', playerExit: 1 })
  await step($, undefined, 'high')
  await clock.advance(500)
  expect(sounds).toHaveLength(2)
  expect(sounds[0]).toMatch(/^run paplay \S.*\/sounds\/advisor\.wav$/)
  // the same file, the other player
  expect(sounds[1]).toBe(sounds[0]!.replace('run paplay ', 'run aplay -q '))
})

test('a server tool that is not the advisor is no advisor call', { options: { advisorSound: true, soundBoot: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Darwin', serverTools: [{ id: 'w1', name: 'web_search', input: {}, startedAt: T0 + 100, endedAt: T0 + 900 }] }
  const { clock, sounds } = await session($, on, [], world)
  await step($, undefined, 'high')
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /◆ × 1/ })).toBeUndefined()
  expect(await ui.find({ text: /called by/ })).toBeUndefined()
  expect(sounds).toEqual([])
  await ui.unmount()
})

test('a compaction of the main conversation is seen from its context emptying: logged once, the estimate shows (plan 18 §8)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61, estimate: 24_000 }
  const { clock } = await session($, on, [], world)
  // a reading with the reply's share, then the engine empties it at a compaction
  await clock.advance(1500)
  world.percent = undefined
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /context compacted/ })).toBeDefined()
  expect(await ui.find({ text: /ctx .*▾~12%/ })).toBeDefined()
  // still empty until the next reply: no second entry (the count is of every element that shows the row)
  const shown = (await ui.findAll({ text: /context compacted/ })).length
  await clock.advance(3000)
  expect((await ui.findAll({ text: /context compacted/ })).length).toBe(shown)
  await ui.unmount()
})

test('the compaction’s ▾ opens its panel; ► compact now runs /compact as if typed, once; × runs nothing; seen, its state goes (plan 26)', async ($, on) => {
  let release: () => void = () => undefined
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61, queue: new Promise<void>(resolve => (release = resolve)) }
  const { clock, commands } = await session($, on, [], world)
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  const compacts = () => commands.filter(c => c.command === 'compact')
  // × closes it and runs nothing
  await ui.press({ key: 'picker:compact' })
  expect(await ui.find({ text: /Compact the conversation/ })).toBeDefined()
  await ui.press({ key: 'close:compact' })
  expect(await ui.find({ text: /Compact the conversation/ })).toBeUndefined()
  expect(compacts()).toEqual([])
  // ► compact now: the panel closes, /compact runs once, its state shows, and the ▾ opens nothing while it waits
  await ui.press({ key: 'picker:compact' })
  await ui.press({ key: 'choose:compact:now' })
  await clock.advance(300)
  expect(compacts()).toEqual([{ command: 'compact', args: '' }])
  expect(await ui.find({ text: /Compact the conversation/ })).toBeUndefined()
  expect(await ui.find({ text: /compacting/ })).toBeDefined()
  expect(await ui.find({ key: 'picker:compact' })).toBeUndefined()
  // the engine compacts: the context empties, the command answers; logged, the state gone, the ▾ back
  world.percent = undefined
  release()
  await clock.advance(1500)
  expect(await ui.find({ text: /context compacted/ })).toBeDefined()
  expect(await ui.find({ text: /compacting|queued/ })).toBeUndefined()
  expect(compacts()).toHaveLength(1)
  await ui.unmount()
})

test('a /compact the engine refuses: a toast says why, and the state goes (plan 26)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61, refuse: true }
  const { clock, commands, toasts } = await session($, on, [], world)
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:compact' })
  await ui.press({ key: 'choose:compact:now' })
  await clock.advance(300)
  expect(commands.filter(c => c.command === 'compact')).toHaveLength(1)
  expect(toasts.some(t => t.includes('/compact did not run'))).toBe(true)
  expect(await ui.find({ text: /compacting|queued/ })).toBeUndefined()
  expect(await ui.find({ key: 'picker:compact' })).toBeDefined()
  await ui.unmount()
})

test('a context read empty under another session id is a swap, not a compaction (plan 18 §8)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61 }
  const { clock } = await session($, on, [], world)
  await clock.advance(1500)
  world.id = 's2'
  world.percent = undefined
  await clock.advance(4000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /context compacted/ })).toBeUndefined()
  await ui.unmount()
})

test('an agent’s request with fewer messages than its last is its compaction, logged under its name (plan 18 §8)', async ($, on) => {
  const a1: AgentInfo = {
    id: 'a1',
    description: 'Find auth handlers',
    type: 'Explore',
    status: 'running',
    kind: 'local_agent',
    taskStatus: 'running',
    label: 'Searching the auth handlers',
    startTime: T0,
    cwd: '/',
    model: 'claude-haiku-5-5',
    tokenCount: 21_000,
    tokenSamples: [5_000, 21_000],
    hasRow: true,
  }
  const { clock } = await session($, on, [a1])
  const request = async (messageCount: number) => {
    for await (const _chunk of $.turn.step({ turnId: 't7', index: 0, model: 'claude-haiku-5-5', messageCount, agentId: 'a1' })) {
      // drained
    }
  }
  await request(40)
  await request(42)
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /context compacted/ })).toBeUndefined()
  await request(3)
  await clock.advance(500)
  expect(await ui.find({ text: /context compacted/ })).toBeDefined()
  // its next request grows again: no second entry
  const shown = (await ui.findAll({ text: /context compacted/ })).length
  await request(5)
  await clock.advance(500)
  expect((await ui.findAll({ text: /context compacted/ })).length).toBe(shown)
  await ui.unmount()
})

test('a reply’s figures reach the header: the context, the limits, the cost', async ($, on) => {
  const { clock } = await session($, on)
  await $.session.measure({
    context: { window: 200_000, percent: 61, tokens: 122_000 },
    rateLimits: [{ kind: 'seven_day', percentUsed: 70, resetsAt: new Date(T0 + 2 * 86_400_000).toISOString() }],
    cost: { usd: 1.2 },
    changed: ['context', 'rateLimits', 'cost'],
  })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /^ctx .*▾61%/ })).toBeDefined()
  expect(await ui.find({ text: /^all .* 70%/ })).toBeDefined()
  expect(await ui.find({ text: /≈\$1\.20/ })).toBeDefined()
  await ui.unmount()
})

test('the line above the prompt yields to a survey and to an agent’s transcript', async ($, on) => {
  const { clock } = await session($, on)
  await clock.advance(500)
  const survey = await $.ui.mount({ ...band(100), props: { ...band(100).props, hasSurvey: true }, surface: 'terminal' })
  expect(await survey.find({ text: /1 running/ })).toBeUndefined()
  await survey.unmount()
  const transcript = await $.ui.mount({ ...band(100), props: { ...band(100).props, view: { agentId: 'a1' } }, surface: 'terminal' })
  expect(await transcript.find({ text: /1 running/ })).toBeUndefined()
  await transcript.unmount()
})

test('a message delivered: its draft goes, and the field opens empty next time', async ($, on) => {
  const { clock } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'compose:a1' })
  await ui.input({ key: 'message:a1', text: 'look in lib/ too', kind: 'change' })
  await ui.input({ key: 'message:a1', text: 'look in lib/ too' })
  await clock.advance(500)
  await ui.press({ key: 'compose:a1' })
  await clock.advance(500)
  expect(await ui.find({ text: /✎ Message to/ })).toBeDefined()
  expect(JSON.stringify(await ui.drawn())).not.toContain('look in lib/ too')
  await ui.unmount()
})

test('a session starts with the log hidden when l was left off', async ($, on) => {
  await session($, on, [], { id: 's1', model: 'claude-opus-5-5', store: { language: 'en', ui: { showLog: false, showFinished: false } } })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /spawned · Haiku/ })).toBeUndefined()
  await ui.unmount()
})

test('with l left on, the log shows', async ($, on) => {
  await session($, on, [], { id: 's1', model: 'claude-opus-5-5', store: { language: 'en', ui: { showLog: true, showFinished: false } } })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /spawned · Haiku/ })).toBeDefined()
  await ui.unmount()
})

test('an agent’s own agent hangs under it', async ($, on) => {
  const { clock } = await session($, on)
  await $.agent.spawn({
    tool_use_id: 'tu7',
    prompt: 'check the routes',
    description: 'Check routes',
    subagentType: 'general-purpose',
    provider: { plugin: 'engine', tier: 'core' },
    parentModel: 'claude-haiku-5-5',
    background: false,
    fork: false,
    parentAgentId: 'a1',
  })
  await clock.advance(500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /^└─ \S+ Find auth handlers/ })).toBeDefined()
  expect(await ui.find({ text: /^ {3}└─ \S+ Check routes/ })).toBeDefined()
  await ui.unmount()
})

kitTest('the HUD is the look when no option says otherwise (the manifest’s default)', async ($, on) => {
  const { clock } = await session($, on)
  await clock.advance(3000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /^◢◤ AGENT TREE \/\/ FORGE/ })).toBeDefined()
  await ui.unmount()
})

test('the limit marks step by five: yellow up to 65, red down to 85', async ($, on) => {
  const { clock, configSets } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'option:limitWarnAt:up' })
  await ui.press({ key: 'option:limitAlertAt:down' })
  await clock.advance(100)
  expect(configSets).toEqual([
    { key: 'forge-agent-tree.limitWarnAt', value: 65 },
    { key: 'forge-agent-tree.limitAlertAt', value: 85 },
  ])
  await ui.unmount()
})

test('a workflow run launched elsewhere (remote_launched) has no row here', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', workflow: { runId: 'wf_remote', taskId: 'tk9', workflowName: 'far-away', summary: 'Runs in the cloud' }, workflowStatus: 'remote_launched' }
  const { clock } = await session($, on, [], world)
  await $.tool.call({ tool: 'Workflow', script: "export const meta = { name: 'far-away' }", tool_use_id: 'tu_far' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ key: 'run:wf_remote' })).toBeUndefined()
  expect(await ui.find({ text: /far-away/ })).toBeUndefined()
  await ui.unmount()
})

test('with Motion off the HUD’s log clock still turns its minute', { options: { animate: false, hud: true } }, async ($, on) => {
  const { clock } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', noLimits: true })
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  const before = (await ui.find({ text: /^┌ LOG ┄+ \d\d:\d\d ┐$/ }))?.text
  expect(before).toBeDefined()
  await clock.advance(2 * 60_000)
  const after = (await ui.find({ text: /^┌ LOG ┄+ \d\d:\d\d ┐$/ }))?.text
  expect(after).toBeDefined()
  expect(after).not.toBe(before)
  await ui.unmount()
})

test('a workflow’s agents keep the script’s model though one is chosen for new subagents; a plain agent gets it', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', workflow: { runId: 'wf_r', taskId: 'tk1', workflowName: 'review-changes', summary: 'Review the diff' } }
  const { clock, spawns } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:agentModel' })
  await ui.press({ key: 'choose:agentModel:sonnet' })
  await clock.advance(100)
  await $.tool.call({ tool: 'Workflow', script: "export const meta = { name: 'review-changes' }", tool_use_id: 'tu_wf' })
  await member($, 'verify:auth.ts', 1)
  await spawn($)
  // (the test this guards passed with nothing chosen, so it could not tell: review of 2026-11-20)
  expect(spawns.slice(1)).toEqual([
    { model: 'haiku', fork: false },
    { model: 'sonnet', fork: false },
  ])
  await ui.unmount()
})

test('a message with auto gives a new agent its own level back, over the effort chosen for new subagents', async ($, on) => {
  const { clock, steps } = await session($, on)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'picker:agentEffort' })
  await ui.press({ key: 'choose:agentEffort:low' })
  await clock.advance(100)
  // a new agent: its requests carry the chosen level
  await spawn($)
  await step($, 'a2', 'high')
  expect(steps.at(-1)).toEqual({ agentId: 'a2', effort: 'low' })
  await clock.advance(500)
  // a message with auto: its own level from then on, the chosen one does not come back
  await ui.press({ key: 'compose:a2' })
  await ui.press({ key: 'choose:msgEffort:auto' })
  await ui.input({ key: 'message:a2', text: 'as you were' })
  await step($, 'a2', 'high')
  await step($, 'a2', 'high')
  expect(steps.slice(-2)).toEqual([
    { agentId: 'a2', effort: 'high' },
    { agentId: 'a2', effort: 'high' },
  ])
  await ui.unmount()
})

test('an npm install on Windows: claude starts through cmd.exe, the update too (the user’s choice of 2026-11-20)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT', claudeViaCmd: true, update: { installed: '0.2.0', latest: '0.2.1' } }
  const { updates, toasts } = await session($, on, [], world)
  await until(() => toasts.some(t => t.includes('0.2.1')))
  const cmd = 'cmd.exe /d /c '
  expect(updates).toEqual(['claude plugin list --json', `${cmd}claude plugin list --json`, `${cmd}${UPDATE}`, `${cmd}claude plugin list --json`])
  expect(toasts).toContain('Agent Tree // Forge: updated to 0.2.1; /reload-plugins or a restart loads it')
})

test('elsewhere a claude that cannot start is no install: no cmd.exe, nothing more', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Linux', claudeViaCmd: true, update: { installed: '0.2.0', latest: '0.2.1' } }
  const { updates, fetched, toasts } = await session($, on, [], world)
  await until(() => updates.length > 0)
  await until(() => false, 100)
  expect(updates).toEqual(['claude plugin list --json'])
  expect(fetched).toEqual([])
  expect(toasts.some(t => t.includes('0.2.1'))).toBe(false)
})

test('through cmd.exe a marketplace name cmd.exe would read as a command is never run', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', sysname: 'Windows_NT', claudeViaCmd: true, update: { id: 'forge-agent-tree@evil&calc', installed: '0.2.0', latest: '0.2.1' } }
  const { updates, toasts } = await session($, on, [], world)
  await until(() => toasts.some(t => t.includes('0.2.1')))
  // listed through cmd.exe, but the update itself not run
  expect(updates.some(u => u.includes(' update '))).toBe(false)
  expect(toasts.some(t => t.includes('could not update to 0.2.1'))).toBe(true)
})

test('with Motion off the countdown still moves, once a minute', { options: { animate: false } }, async ($, on) => {
  const { clock } = await session($, on)
  await $.turn.complete({ answer: 'ok', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  const before = (await ui.find({ text: /^session .* 23% .*in \dh\d\dm$/ }))?.text
  expect(before).toBeDefined()
  await clock.advance(3 * 60_000)
  const after = (await ui.find({ text: /^session .* 23% .*in \dh\d\dm$/ }))?.text
  expect(after).toBeDefined()
  expect(after).not.toBe(before)
  await ui.unmount()
})

// ── the knowledge base page (plan 22) ───────────────────────────────────

/** A project with a whole knowledge base: a core with its map of three topic files, the policy, the learning rule. */
function kbProject(): Record<string, string> {
  return {
    'CLAUDE.md': '# CLAUDE.md\n\n@AGENTS.md\n',
    'AGENTS.md': '# P\n\n| `AI/a.md` | a |\n| `AI/b.md` | b |\n| `AI/c.md` | c |\n\nThe policy: `AI/README.md`. Log each write in `AI/.kb/learn-log.md`.\n',
    'AI/README.md': "# Knowledge base\n\nThis project's size limits are **15 KB** for the core and **25 KB** for a topic file.\n\n## Learning on your own\n\nThis project's setting is **writes on its own**.\n",
    'AI/a.md': '# A\n',
    'AI/b.md': '# B\n',
    'AI/c.md': '# C\n',
    '.gitignore': 'AI/.kb/\n',
    'src/app.ts': '',
  }
}

/** The check's summary, as `forge-kb-check` leaves it for the pane. */
function checkSummary(at: number, verdict: 'leave' | 'tidy' | 'split' = 'leave'): string {
  return JSON.stringify({ kind: 'forge-kb-check', version: 1, at: new Date(at).toISOString(), mode: 'quick', counted: 'script', verdict, byHand: false, further: false, bytes: 400, tokens: 150, times: 0.03, topicFiles: 4, topicBytes: 80, oversized: 0, saving: null, report: 'AI/.kb/check-x.md' })
}

/** The knowledge base page, through `t` and the optimizations page's row; each press reads the facts before it draws. */
async function openKnowledge(ui: { press(q: { key: string }): Promise<unknown> }, clock: { advance(ms: number): Promise<unknown> }): Promise<void> {
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'knowledge' })
  await clock.advance(300)
}

/** A main turn's end, as the engine raises it. */
async function mainTurnEnds($: Engine, turnId = 't1'): Promise<void> {
  await $.turn.complete({ answer: 'done', durationMs: 10, isAborted: false, turnId, reason: 'answer' })
}

test('t opens the optimizations page, its row the knowledge base page with the facts read through $.fs; t goes back a page at a time (plan 22)', async ($, on) => {
  const { clock } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files: kbProject() })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Optimizations$/ })).toBeDefined()
  expect(await ui.find({ text: /^Knowledge base +0\.\d KB ▸$/ })).toBeDefined()
  await ui.press({ key: 'knowledge' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Always loaded  CLAUDE\.md \+ AGENTS\.md +0\.\d KB  ~\d+$/ })).toBeDefined()
  expect(await ui.find({ text: /^Topic files    4 in AI\// })).toBeDefined()
  expect(await ui.find({ text: /^Last check     none yet$/ })).toBeDefined()
  expect(await ui.find({ text: /^► Init  ✓ the frame is complete$/ })).toBeDefined()
  expect(await ui.find({ text: /^Learning +● writes on its own  ○ proposes first$/ })).toBeDefined()
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Optimizations$/ })).toBeDefined()
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ text: /Find auth handlers/ })).toBeDefined()
  await ui.unmount()
})

test('a skill’s button runs it as if typed: queued while Claude Code holds it, then started, over once its file changes (plan 22 §2.4)', async ($, on) => {
  let release: () => void = () => undefined
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject(), queue: new Promise<void>(resolve => (release = resolve)) }
  const { clock, commands } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  await ui.press({ key: 'kb:check:quick' })
  await clock.advance(300)
  expect(commands).toContainEqual({ command: 'forge-agent-tree:forge-kb-check', args: '' })
  expect(await ui.find({ text: /^Check   ► quick  ► thorough +‖ queued \d\d:\d\d$/ })).toBeDefined()
  // a second press while it waits asks for nothing more
  await ui.press({ key: 'kb:check:thorough' })
  await clock.advance(300)
  expect(commands.filter(c => c.command === 'forge-agent-tree:forge-kb-check')).toHaveLength(1)
  release()
  await clock.advance(300)
  expect(await ui.find({ text: /^Check   ► quick  ► thorough +\S started \d\d:\d\d$/ })).toBeDefined()
  // the check leaves its summary: the next read, within 10 s, ends the run and shows the verdict
  world.files!['AI/.kb/check-latest.json'] = checkSummary(T0 + 1000)
  await clock.advance(11_000)
  expect(await ui.find({ text: /^Last check     ✓ leave it +\d+s ago$/ })).toBeDefined()
  expect(await ui.find({ text: /started|queued/ })).toBeUndefined()
  await ui.unmount()
})

test('with the check counted by the model (kbCheck model), its buttons pass `model`', { options: { kbCheck: 'model' } }, async ($, on) => {
  const { clock, commands } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files: kbProject() })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  await ui.press({ key: 'kb:check:thorough' })
  await clock.advance(300)
  expect(commands).toContainEqual({ command: 'forge-agent-tree:forge-kb-check', args: 'thorough model' })
  await ui.unmount()
})

test('► Init and ► propose end with their turn and leave ► write, which runs the skill with `write` and goes (plan 22 §2.4)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  const { clock, commands } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  await ui.press({ key: 'kb:init' })
  await ui.press({ key: 'kb:learn:propose' })
  await clock.advance(300)
  expect(commands).toContainEqual({ command: 'forge-agent-tree:forge-kb-init', args: '' })
  expect(commands).toContainEqual({ command: 'forge-agent-tree:forge-kb-learn', args: 'propose' })
  expect(await ui.find({ key: 'kb:init:write' })).toBeUndefined()
  // the skills asked their questions; the turn ends
  await mainTurnEnds($)
  await clock.advance(300)
  expect(await ui.find({ text: /^► Init  ► write  ✓ the frame is complete$/ })).toBeDefined()
  expect(await ui.find({ text: /^Learn   ► now  ► propose  ► write$/ })).toBeDefined()
  await ui.press({ key: 'kb:init:write' })
  await clock.advance(300)
  expect(commands).toContainEqual({ command: 'forge-agent-tree:forge-kb-init', args: 'write' })
  expect(await ui.find({ key: 'kb:init:write' })).toBeUndefined()
  // a write whose turn wrote nothing (pressed after the questions, it proposed instead): its ► write comes back
  // (the live check of plan 32, 2026-11-28)
  await mainTurnEnds($, 't2')
  await clock.advance(300)
  expect(await ui.find({ key: 'kb:init:write' })).toBeDefined()
  expect(await ui.find({ key: 'kb:learn:write' })).toBeDefined()
  // one that wrote (the init records the state): no new ► write
  await ui.press({ key: 'kb:init:write' })
  await clock.advance(300)
  world.files!['AI/.kb/state.json'] = JSON.stringify({ stamp: 'now', files: {} })
  await mainTurnEnds($, 't3')
  await clock.advance(300)
  expect(await ui.find({ key: 'kb:init:write' })).toBeUndefined()
  await ui.unmount()
})

test('a skill Claude Code does not run: dropped, with a toast', async ($, on) => {
  const { clock, toasts } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files: kbProject(), refuse: true })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  await ui.press({ key: 'kb:learn:now' })
  await clock.advance(300)
  // Claude Code's own reason after it, in brackets (the live check of plan 32)
  expect(toasts.at(-1)).toMatch(/^Agent Tree \/\/ Forge: \/forge-agent-tree:forge-kb-learn did not run \(.+\)$/)
  expect(await ui.find({ text: /queued|started/ })).toBeUndefined()
  await ui.unmount()
})

test('the learning’s mode: the page switches only the highlighted value in the policy, backed up under AI/.kb/ first (plan 22 §2.5)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  const policy = world.files!['AI/README.md']!
  const { clock, fsWrites } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  expect(await ui.find({ key: 'kb:mode:writes' })).toBeUndefined()
  await ui.press({ key: 'kb:mode:proposes' })
  await clock.advance(300)
  expect(fsWrites).toEqual([
    { path: expect.stringMatching(/^AI\/\.kb\/backup-\d{8}-\d{6}\/AI\/README\.md$/), text: policy },
    { path: 'AI/README.md', text: policy.replace('**writes on its own**', '**proposes first**') },
  ])
  // now the other way is the button
  expect(await ui.find({ key: 'kb:mode:writes' })).toBeDefined()
  expect(await ui.find({ key: 'kb:mode:proposes' })).toBeUndefined()
  expect(await ui.find({ text: /^Learning +○ writes on its own  ● proposes first$/ })).toBeDefined()
  await ui.unmount()
})

test('a size limit: the page sets only the two numbers of the policy’s line, backed up under AI/.kb/ first (plan 28)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  const policy = world.files!['AI/README.md']!
  const { clock, fsWrites } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  // the page may page in a short pane: the row a page away at most
  for (let n = 0; n < 5 && (await ui.find({ key: 'kb:limit:core:up' })) === undefined && (await ui.find({ key: 'key-page-down' })) !== undefined; n++) await ui.press({ key: 'key-page-down' })
  expect(await ui.find({ text: /^Core size limit +− 15 KB \+$/ })).toBeDefined()
  await ui.press({ key: 'kb:limit:core:up' })
  await clock.advance(300)
  expect(fsWrites).toEqual([
    { path: expect.stringMatching(/^AI\/\.kb\/backup-\d{8}-\d{6}\/AI\/README\.md$/), text: policy },
    { path: 'AI/README.md', text: policy.replace('**15 KB** for the core', '**20 KB** for the core') },
  ])
  expect(await ui.find({ text: /^Core size limit +− 20 KB \+$/ })).toBeDefined()
  await ui.unmount()
})

test('the automation (kbAuto): read at the start, and at the end of a turn that wrote a knowledge-base file; trouble puts ▲ beside t (plan 22 §5)', { options: { kbAuto: true } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  const { clock, commands } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: '▲' })).toBeUndefined()
  // the core over its budget, written by the turn: read again at its end
  world.files!['AGENTS.md'] += 'x'.repeat(16 * 1024)
  await $.tool.call({ tool: 'Write', file_path: '/AGENTS.md', content: '' })
  expect(await ui.find({ text: '▲' })).toBeUndefined()
  await mainTurnEnds($)
  await clock.advance(300)
  expect(await ui.find({ text: '▲' })).toBeDefined()
  // no model run without kbAutoModel
  expect(commands.some(c => c.command.startsWith('forge-agent-tree:forge-kb'))).toBe(false)
  await openKnowledge(ui, clock)
  expect(await ui.find({ text: /^  ▲ over the 15 KB size limit$/ })).toBeDefined()
  await ui.unmount()
})

test('without the automation, trouble shows on the page only: no ▲ beside t, no read at a turn’s end', { options: { kbAuto: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  world.files!['AGENTS.md'] += 'x'.repeat(16 * 1024)
  const { clock } = await session($, on, [], world)
  await $.tool.call({ tool: 'Write', file_path: '/AGENTS.md', content: '' })
  await mainTurnEnds($)
  await clock.advance(300)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: '▲' })).toBeUndefined()
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Knowledge base +▲ \d+\.\d KB ▸$/ })).toBeDefined()
  await ui.unmount()
})

test('the automation’s timer (kbAutoMinutes) sees an edit made elsewhere', { timeoutMs: 20_000, options: { kbAuto: true, kbAutoMinutes: 5 } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  const { clock } = await session($, on, [], world)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  world.files!['AGENTS.md'] += 'x'.repeat(16 * 1024)
  await clock.advance(60_000)
  expect(await ui.find({ text: '▲' })).toBeUndefined()
  await clock.advance(4 * 60_000 + 5000)
  expect(await ui.find({ text: '▲' })).toBeDefined()
  await ui.unmount()
})

test('the check on its own (kbAutoModel): where the automation shows trouble, once a state; the page says it ran on its own', { options: { kbAuto: true, kbAutoModel: true } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', files: kbProject() }
  world.files!['AGENTS.md'] += 'x'.repeat(16 * 1024)
  const { clock, commands, stored } = await session($, on, [], world)
  await clock.advance(300)
  const checks = () => commands.filter(c => c.command === 'forge-agent-tree:forge-kb-check')
  expect(checks()).toEqual([{ command: 'forge-agent-tree:forge-kb-check', args: '' }])
  expect([...stored.keys()].some(k => k.startsWith('kb:auto:'))).toBe(true)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  expect(await ui.find({ text: /^Check   ► quick  ► thorough +on its own · \S started \d\d:\d\d$/ })).toBeDefined()
  // the check leaves its summary, its turn ends
  world.files!['AI/.kb/check-latest.json'] = checkSummary(T0 + 2000, 'split')
  await mainTurnEnds($)
  await clock.advance(300)
  expect(await ui.find({ text: /^  on its own/ })).toBeDefined()
  // the same state again: no second run
  await $.tool.call({ tool: 'Edit', file_path: '/AI/a.md', old_string: 'x', new_string: 'x' })
  await mainTurnEnds($, 't2')
  await clock.advance(300)
  expect(checks()).toHaveLength(1)
  // a new state: once more
  world.files!['AI/a.md'] = '# A, more\n'
  await $.tool.call({ tool: 'Edit', file_path: '/AI/a.md', old_string: 'A', new_string: 'A, more' })
  await mainTurnEnds($, 't3')
  await clock.advance(300)
  expect(checks()).toHaveLength(2)
  await ui.unmount()
})

test('after a compaction the ► Learn row and t carry the hint until the learning runs (plan 22 §5)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61, files: kbProject() }
  const { clock, commands } = await session($, on, [], world)
  await clock.advance(1500)
  world.percent = undefined
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: '▲' })).toBeDefined()
  await openKnowledge(ui, clock)
  expect(await ui.find({ text: /^  ▲ the session compacted: harvest what came before$/ })).toBeDefined()
  // the mod starts nothing on its own
  expect(commands.some(c => c.command.startsWith('forge-agent-tree:forge-kb'))).toBe(false)
  await ui.press({ key: 'kb:learn:now' })
  await clock.advance(300)
  await mainTurnEnds($)
  await clock.advance(300)
  expect(await ui.find({ text: /the session compacted/ })).toBeUndefined()
  await ui.unmount()
})

test('with kbAutoLearn the mod starts the learning itself at the end of the turn after a compaction, once, and shows no hint', { options: { kbAutoLearn: true } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61, files: kbProject() }
  const { clock, commands } = await session($, on, [], world)
  await clock.advance(1500)
  world.percent = undefined
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: '▲' })).toBeUndefined()
  await mainTurnEnds($)
  await clock.advance(300)
  const learns = () => commands.filter(c => c.command === 'forge-agent-tree:forge-kb-learn')
  expect(learns()).toEqual([{ command: 'forge-agent-tree:forge-kb-learn', args: '' }])
  await mainTurnEnds($, 't2')
  await clock.advance(300)
  expect(learns()).toHaveLength(1)
  await ui.unmount()
})

test('no knowledge base: no hint after a compaction, nothing started on its own', { options: { kbAutoLearn: true } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 61, files: { 'src/app.ts': '' } }
  const { clock, commands } = await session($, on, [], world)
  await clock.advance(1500)
  world.percent = undefined
  await clock.advance(1500)
  await mainTurnEnds($)
  await clock.advance(300)
  expect(commands.some(c => c.command.startsWith('forge-agent-tree:forge-kb'))).toBe(false)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  expect(await ui.find({ text: /^Nothing is loaded into every session yet\.$/ })).toBeDefined()
  // the guided start (plan 30): ► Init the step to take, the check waiting for it
  expect(await ui.find({ text: /^Getting started$/ })).toBeDefined()
  expect(await ui.find({ text: /^1  ► Init  ← start here$/ })).toBeDefined()
  expect(await ui.find({ key: 'kb:check:quick' })).toBeUndefined()
  await ui.unmount()
})

test('the page’s options are set as /config would: a way of the check, a switch (plan 22 §4)', async ($, on) => {
  const { clock, configSets } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files: kbProject() })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await openKnowledge(ui, clock)
  await ui.press({ key: 'option:kbCheck:model' })
  await ui.press({ key: 'option:kbAuto' })
  // The optimizer's row (plan 32) made the page taller: its last option is a page further down.
  if ((await ui.find({ key: 'option:kbAutoLearn' })) === undefined) {
    await ui.press({ key: 'key-page-down' })
    await clock.advance(300)
  }
  await ui.press({ key: 'option:kbAutoLearn' })
  await clock.advance(300)
  expect(configSets).toEqual([
    { key: 'forge-agent-tree.kbCheck', value: 'model' },
    { key: 'forge-agent-tree.kbAuto', value: false },
    { key: 'forge-agent-tree.kbAutoLearn', value: true },
  ])
  await ui.unmount()
})

// ── each page's own help (plan 23) ──────────────────────────────────────

test('h opens the help of the page it is pressed on, and h goes back to that page (plan 23)', async ($, on) => {
  const { clock } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files: kbProject() })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  const roundTrip = async (title: RegExp, page: RegExp) => {
    await ui.press({ key: 'key-help' })
    await clock.advance(300)
    expect(await ui.find({ text: title }), String(title)).toBeDefined()
    await ui.press({ key: 'key-help' })
    await clock.advance(300)
    expect(await ui.find({ text: page }), String(page)).toBeDefined()
  }
  // the tree: the legend, then the tree again
  await roundTrip(/^Legend$/, /Find auth handlers/)
  // the options page, and the two pages under it
  await ui.press({ key: 'key-options' })
  await clock.advance(300)
  await roundTrip(/^Help · Options$/, /^Options/)
  await ui.press({ key: 'sounds' })
  await clock.advance(300)
  await roundTrip(/^Help · Sounds$/, /^Sounds$/)
  await ui.press({ key: 'key-options' })
  await clock.advance(300)
  await ui.press({ key: 'notices' })
  await clock.advance(300)
  await roundTrip(/^Help · Notifications$/, /^Notifications$/)
  await ui.press({ key: 'key-options' })
  await ui.press({ key: 'key-options' })
  await clock.advance(300)
  // the optimizations page and the knowledge base page
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await roundTrip(/^Help · Optimizations$/, /^Optimizations$/)
  await ui.press({ key: 'knowledge' })
  await clock.advance(300)
  await roundTrip(/^Help · Knowledge base$/, /^Always loaded/)
  await ui.unmount()
})

// ── the Token Diet (plan 33) ────────────────────────────────────────────

test('the optimizations page’s Token Diet row opens its page, which measures as it opens; t goes back to the optimizations page (plan 33)', async ($, on) => {
  const { clock } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files: kbProject() })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Token Diet +.+ ▸$/ })).toBeDefined()
  await ui.press({ key: 'diet' })
  await clock.advance(300)
  const shown = (await ui.findAll({ type: 'Text' })).map(t => t.text).join(' | ')
  expect(await ui.find({ text: /^Token Diet$/ }), shown).toBeDefined()
  expect(await ui.find({ text: /^Tools$/ })).toBeDefined()
  // no transcripts here (no home folder in the test's environment): too few sessions to say what is unused
  expect(await ui.find({ text: /^Unused here +too few sessions yet: 0 of 3$/ }), shown).toBeDefined()
  expect(await ui.find({ text: /^Token Diet +● on$/ }), shown).toBeDefined()
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Optimizations$/ })).toBeDefined()
  expect(await ui.find({ text: /^Token Diet +too few sessions yet: 0 of 3 ▸$/ })).toBeDefined()
  await ui.unmount()
})

test('the loop sign: the same failure three times puts ↻3 beside the agent and its words under it; main’s starts over at the person’s next prompt (plan 33)', async ($, on) => {
  const { clock } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', toolError: 'Exit code 1' + String.fromCharCode(10) + 'AssertionError: boom' })
  for (let i = 0; i < 3; i++) await $.tool.call({ tool: 'Bash', command: 'npm test', agentId: 'a1' })
  for (let i = 0; i < 3; i++) await $.tool.call({ tool: 'Bash', command: 'npm test' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  const shown = (await ui.findAll({ type: 'Text' })).map(t => t.text).join(' | ')
  expect(await ui.find({ text: /^[├└]─ .+Find auth handlers ↻3 / }), shown).toBeDefined()
  expect(await ui.find({ text: /same failure 3×/ })).toBeDefined()
  expect(await ui.find({ text: /^main ↻3 / })).toBeDefined()
  await $.prompt.submit({ text: 'try another way', wait: false, origin: { kind: 'composer' }, turnId: 't2' })
  await clock.advance(1000)
  expect(await ui.find({ text: /^main ↻/ })).toBeUndefined()
  expect(await ui.find({ text: /Find auth handlers.* ↻3 / })).toBeDefined()
  await ui.unmount()
})

test('the loop sign off: nothing is counted', { options: { dietLoops: false } }, async ($, on) => {
  const { clock } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', toolError: 'Exit code 1' + String.fromCharCode(10) + 'AssertionError: boom' })
  for (let i = 0; i < 3; i++) await $.tool.call({ tool: 'Bash', command: 'npm test', agentId: 'a1' })
  await clock.advance(1000)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /↻/ })).toBeUndefined()
  await ui.unmount()
})

// ── the Token Diet's tools (plan 33 §5) ─────────────────────────────────

/**
 * A plugin beside the mod that reads the session's tools as a mod does (`$.tool.list()`, which asks every plugin's
 * `tool.list` hook), when a prompt says `#tools`: the test's own `$` has no `tool.list` to call. It runs apart from
 * this file, so it tells what it read in a toast, which the toasts beneath record.
 */
const toolProbe: Plugin = {
  name: 'tool-probe',
  register: on => {
    on('prompt.submit', async ($, e, next) => {
      if (e.text === '#tools') await Promise.resolve($.ui.toast(`tools: ${(await $.tool.list()).map(t => t.name).join(',')}`))
      return next(e)
    })
  },
}
async function toolNames($: Engine, toasts: string[]): Promise<string[]> {
  const before = toasts.length
  await $.prompt.submit({ text: '#tools', wait: false, origin: { kind: 'composer' }, turnId: 'probe' })
  const said = toasts.slice(before).reverse().find(t => t.startsWith('tools: '))
  return said === undefined ? ['(no answer)'] : said.slice('tools: '.length).split(',').filter(Boolean)
}

test('the Token Diet’s tools: ► leave out takes a proposal out of the session’s tools, a server whole; ✕ keep ends a proposal; ↺ give back brings one back, kept; a kept one goes again with its ► leave out (plan 33 §5)', { plugins: [toolProbe] }, async ($, on) => {
  const files: Record<string, string> = {}
  const tools = [{ name: 'Bash', mcp: false }, { name: 'CronCreate', mcp: false }, { name: 'mcp__azure__acr', mcp: true }, { name: 'mcp__azure__aks', mcp: true }]
  const { clock, stored, toasts } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files, env: { USERPROFILE: 'C:/u' }, toolList: tools })
  const tall = { ...pane(56), props: { ...pane(56).props, scroll: { offset: 0, bodyRows: 80 } } }
  const ui = await $.ui.mount({ ...tall, surface: 'terminal' })
  const names = (): Promise<string[]> => toolNames($, toasts)
  // nothing chosen: the very list the engine built
  expect(await names()).toEqual(tools.map(t => t.name))
  // A first opening of the page names the project's folder (its record's key); its transcripts go there: 12 sessions
  // over 22 days, each with a prompt and a Bash call.
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'diet' })
  await clock.advance(1000)
  const cwd = [...stored.keys()].find(k => k.startsWith('diet:'))!.slice('diet:'.length)
  const dir = `C:/u/.claude/projects/${projectFolder(cwd)}`
  for (let i = 0; i < 12; i++) {
    const ts = new Date(Date.UTC(2026, 10, 1 + i * 2, 10)).toISOString()
    files[`${dir}/s${i}.jsonl`] =
      JSON.stringify({ type: 'user', timestamp: ts, entrypoint: 'cli', message: { role: 'user', content: 'go on' } }) +
      String.fromCharCode(10) +
      JSON.stringify({ type: 'assistant', timestamp: ts, message: { id: `m${i}`, model: 'claude-opus-5-5', usage: { input_tokens: 1 }, content: [{ type: 'tool_use', id: `t${i}`, name: 'Bash', input: { command: 'ls' } }] } }) +
      String.fromCharCode(10)
  }
  // measured again as the page opens again: CronCreate and the azure server never ran, on enough evidence
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'diet' })
  await clock.advance(1000)
  const shown = async () => (await ui.findAll({ type: 'Text' })).map(t => t.text).join(' | ')
  expect(await ui.find({ key: 'diet:out:CronCreate' }), await shown()).toBeDefined()
  expect(await ui.find({ key: 'diet:keep:azure' })).toBeDefined()
  // a group with a proposal: `► leave out all` beside its name (the user's request of 2026-11-30)
  expect(await ui.find({ key: 'diet:out-all:builtin' })).toBeDefined()
  // ► leave out: kept for the project, gone from the session's tools; shown under Left out
  await ui.press({ key: 'diet:out:CronCreate' })
  await clock.advance(1000)
  expect(stored.get(`diet-tools:${cwd}`)).toMatchObject({ out: [{ name: 'CronCreate', group: 'builtin' }] })
  expect(await names()).toEqual(['Bash', 'mcp__azure__acr', 'mcp__azure__aks'])
  expect(await ui.find({ text: /^Left out  ↺ give back all +1 · / }), await shown()).toBeDefined()
  expect(await ui.find({ key: 'diet:out-all:builtin' })).toBeUndefined()
  expect(await ui.find({ key: 'diet:back:CronCreate' })).toBeDefined()
  expect(await ui.find({ key: 'diet:out:CronCreate' })).toBeUndefined()
  // ✕ keep: no longer proposed, still in the session; its `► leave out` stays
  await ui.press({ key: 'diet:keep:azure' })
  await clock.advance(1000)
  expect(await ui.find({ key: 'diet:keep:azure' })).toBeUndefined()
  expect(await ui.find({ key: 'diet:out:azure' })).toBeDefined()
  expect(await ui.find({ key: 'diet:out-all:mcp' })).toBeUndefined()
  expect(await ui.find({ text: /^  azure +kept · 2 tools · ~\d+$/ }), await shown()).toBeDefined()
  expect(await names()).toEqual(['Bash', 'mcp__azure__acr', 'mcp__azure__aks'])
  // ↺ give back: back in the session's tools, and kept from then on
  await ui.press({ key: 'diet:back:CronCreate' })
  await clock.advance(1000)
  expect(await names()).toEqual(tools.map(t => t.name))
  expect(stored.get(`diet-tools:${cwd}`)).toMatchObject({ out: [], kept: ['azure', 'CronCreate'] })
  expect(await ui.find({ text: /^  CronCreate +kept · ~\d+$/ }), await shown()).toBeDefined()
  expect(await ui.find({ text: /^Left out/ })).toBeUndefined()
  // changed one's mind: a kept one is left out again with its `► leave out`, and is no longer kept
  await ui.press({ key: 'diet:out:CronCreate' })
  await clock.advance(1000)
  expect(await names()).toEqual(['Bash', 'mcp__azure__acr', 'mcp__azure__aks'])
  expect(stored.get(`diet-tools:${cwd}`)).toMatchObject({ out: [{ name: 'CronCreate' }], kept: ['azure'] })
  expect(await ui.find({ key: 'diet:back:CronCreate' })).toBeDefined()
  await ui.unmount()
})

test('the Token Diet’s tools: a server left out goes whole; with the tools part off nothing is left out (plan 33 §5)', { plugins: [toolProbe] }, async ($, on) => {
  const tools = [{ name: 'Bash', mcp: false }, { name: 'CronCreate', mcp: false }, { name: 'mcp__azure__acr', mcp: true }, { name: 'mcp__azure__aks', mcp: true }]
  const { clock, stored, toasts } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', toolList: tools })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'diet' })
  await clock.advance(1000)
  const cwd = [...stored.keys()].find(k => k.startsWith('diet:'))?.slice('diet:'.length)
  expect(cwd).toBeDefined()
  stored.set(`diet-tools:${cwd}`, { out: [{ name: 'azure', group: 'mcp', tokens: 20, tools: 2 }, { name: 'Bash', group: 'builtin', tokens: 900 }], kept: [], seen: [] })
  // a protected tool is never left out, whatever the record says
  expect(await toolNames($, toasts)).toEqual(['Bash', 'CronCreate'])
  await ui.unmount()
})

test('the Token Diet’s tools off: the session keeps every tool (plan 33 §5)', { plugins: [toolProbe], options: { dietTools: false } }, async ($, on) => {
  const tools = [{ name: 'Bash', mcp: false }, { name: 'CronCreate', mcp: false }]
  const { clock, stored, toasts } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', toolList: tools })
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'diet' })
  await clock.advance(1000)
  const cwd = [...stored.keys()].find(k => k.startsWith('diet:'))?.slice('diet:'.length)
  stored.set(`diet-tools:${cwd}`, { out: [{ name: 'CronCreate', group: 'builtin', tokens: 9 }], kept: [], seen: [] })
  expect(await toolNames($, toasts)).toEqual(['Bash', 'CronCreate'])
  await ui.unmount()
})

test('the Token Diet’s ► leave out all beside a group leaves that group’s proposals out; ↺ give back all beside Left out brings every one back, kept (the user’s request of 2026-11-30)', { plugins: [toolProbe] }, async ($, on) => {
  const files: Record<string, string> = {}
  const root = 'C:\\proj'
  const tools = [
    { name: 'Bash', mcp: false },
    { name: 'CronCreate', mcp: false },
    { name: 'ScheduleWakeup', mcp: false },
    { name: 'mcp__azure__acr', mcp: true },
    { name: 'mcp__azure__aks', mcp: true },
    { name: 'mcp__figma__get', mcp: true },
  ]
  // 12 sessions over 22 days, each with a prompt and a Bash call: the rest never ran, on enough evidence
  const dir = `C:/u/.claude/projects/${projectFolder(root)}`
  for (let i = 0; i < 12; i++) {
    const ts = new Date(Date.UTC(2026, 10, 1 + i * 2, 10)).toISOString()
    files[`${dir}/s${i}.jsonl`] =
      JSON.stringify({ type: 'user', timestamp: ts, entrypoint: 'cli', message: { role: 'user', content: 'go on' } }) +
      String.fromCharCode(10) +
      JSON.stringify({ type: 'assistant', timestamp: ts, message: { id: `m${i}`, model: 'claude-opus-5-5', usage: { input_tokens: 1 }, content: [{ type: 'tool_use', id: `t${i}`, name: 'Bash', input: { command: 'ls' } }] } }) +
      String.fromCharCode(10)
  }
  const { clock, stored, toasts } = await session($, on, [], { id: 's1', model: 'claude-opus-5-5', files, env: { USERPROFILE: 'C:/u' }, toolList: tools, root })
  const tall = { ...pane(56), props: { ...pane(56).props, scroll: { offset: 0, bodyRows: 80 } } }
  const ui = await $.ui.mount({ ...tall, surface: 'terminal' })
  const names = (): Promise<string[]> => toolNames($, toasts)
  const shown = async () => (await ui.findAll({ type: 'Text' })).map(t => t.text).join(' | ')
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'diet' })
  await clock.advance(1000)
  // two proposals in each group: its `► leave out all` beside its name
  expect(await ui.find({ key: 'diet:out-all:builtin' }), await shown()).toBeDefined()
  expect(await ui.find({ key: 'diet:out-all:mcp' })).toBeDefined()
  // the servers' group: both servers out, the built-in tools stay
  await ui.press({ key: 'diet:out-all:mcp' })
  await clock.advance(1000)
  expect(await names()).toEqual(['Bash', 'CronCreate', 'ScheduleWakeup'])
  expect((stored.get(`diet-tools:${root}`) as { out: Array<{ name: string }> }).out.map(o => o.name).sort()).toEqual(['azure', 'figma'])
  expect(await ui.find({ key: 'diet:out-all:mcp' })).toBeUndefined()
  expect(await ui.find({ key: 'diet:out-all:builtin' })).toBeDefined()
  // `↺ give back all` beside Left out
  expect(await ui.find({ key: 'diet:back-all' }), await shown()).toBeDefined()
  await ui.press({ key: 'diet:out-all:builtin' })
  await clock.advance(1000)
  expect(await names()).toEqual(['Bash'])
  // every one back in the session's tools, each kept from then on: none is proposed again
  await ui.press({ key: 'diet:back-all' })
  await clock.advance(1000)
  expect(await names()).toEqual(tools.map(t => t.name))
  const back = stored.get(`diet-tools:${root}`) as { out: unknown[]; kept: string[] }
  expect(back.out).toEqual([])
  expect([...back.kept].sort()).toEqual(['CronCreate', 'ScheduleWakeup', 'azure', 'figma'])
  expect(await ui.find({ text: /^Left out/ })).toBeUndefined()
  expect(await ui.find({ key: 'diet:out-all:builtin' })).toBeUndefined()
  await ui.unmount()
})

test('the Token Diet keeps to the project’s root: a start in a sub-folder (an options change’s reload after a shell cd) reads the root’s records, and its tools stay left out (the live case of 2026-11-30)', { plugins: [toolProbe] }, async ($, on) => {
  const tools = [{ name: 'Bash', mcp: false }, { name: 'CronCreate', mcp: false }]
  const root = 'C:\\proj'
  const { clock, stored, toasts } = await session($, on, [], {
    id: 's1',
    model: 'claude-opus-5-5',
    toolList: tools,
    env: { USERPROFILE: 'C:/u' },
    root,
    startCwd: `${root}\\Mobile.Backend`,
    store: { language: 'en', [`diet-tools:${root}`]: { out: [{ name: 'CronCreate', group: 'builtin', tokens: 9 }], kept: [], seen: [] } },
  })
  // the one left out in the root stays out of the session's tools
  expect(await toolNames($, toasts)).toEqual(['Bash'])
  // the page's measurement goes under the root's key, and the page names what was left out
  const tall = { ...pane(56), props: { ...pane(56).props, scroll: { offset: 0, bodyRows: 80 } } }
  const ui = await $.ui.mount({ ...tall, surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'diet' })
  await clock.advance(1000)
  expect([...stored.keys()].filter(k => k.startsWith('diet')).sort()).toEqual([`diet-tools:${root}`, `diet:${root}`])
  expect(await ui.find({ text: /CronCreate/ })).toBeDefined()
  await ui.unmount()
})

// ── the compaction at a threshold (plan 34) ─────────────────────────────

/** A main turn's end that reached the API: the mod reads the context against the turn before, then decides. */
async function turnEnds($: Engine, turnId: string): Promise<void> {
  const usage = { model: 'claude-opus-5-5', input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
  await $.turn.complete({ answer: 'done', durationMs: 900, isAborted: false, turnId, reason: 'answer', usage })
}

test('the compaction’s hint at a turn’s end: under the point nothing; at it the toast once, no /compact; the page says what it saves; a compaction starts a new cycle (plan 34)', { options: { compactAuto: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 8, window: 1_000_000 }
  const { clock, commands, toasts, sounds } = await session($, on, [], world)
  // the session's explorer ends first: nothing compacts while an agent works
  await $.turn.complete({ answer: 'found', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  // the first reading is the floor: 80k
  await clock.advance(1500)
  const hints = () => toasts.filter(t => t.startsWith('Context '))
  world.percent = 40
  await turnEnds($, 't1')
  await clock.advance(500)
  expect(hints()).toEqual([])
  world.percent = 55
  await turnEnds($, 't2')
  await clock.advance(500)
  // 550k over the 80k floor at Opus 5.5's cache read price: ~$0.09 a request
  expect(hints()).toEqual(['Context 55%: compacting now saves ~$0.09 a request · ▾ in the header'])
  // its chime: the ticker hears it, within a second
  await clock.advance(1500)
  expect(sounds.filter(x => x.includes('compact.wav'))).toHaveLength(1)
  expect(commands.filter(c => c.command === 'compact')).toEqual([])
  // once a cycle: the next turn's end says nothing more
  await turnEnds($, 't3')
  await clock.advance(2000)
  expect(hints()).toHaveLength(1)
  expect(sounds.filter(x => x.includes('compact.wav'))).toHaveLength(1)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  // the optimizations page's Context row: the hint's share first
  expect(await ui.find({ text: /^Context +▲ 55% · 50% · hint · this session ▸$/ })).toBeDefined()
  // the context page: its Context row first, the hint's line, the state, the settings
  await ui.press({ key: 'compactPage' })
  await clock.advance(300)
  expect(await ui.find({ text: /▲ worth compacting: ~\$0\.09 a request less/ })).toBeDefined()
  expect(await ui.find({ text: /^Threshold +− 50% \+$/ })).toBeDefined()
  expect(await ui.find({ text: /^Floor +80\.0k$/ })).toBeDefined()
  // a compaction (the person's): the hint goes, and the next cycle may hint again
  world.percent = undefined
  await clock.advance(1500)
  expect(await ui.find({ text: /worth compacting/ })).toBeUndefined()
  // t goes back to the optimizations page
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  expect(await ui.find({ key: 'compactPage' })).toBeDefined()
  await ui.unmount()
})

test('on its own, by default (0.2.1): at the threshold the mod runs /compact at the turn’s end, with no toast; the log says it was its own (plan 34)', async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 8, window: 1_000_000 }
  const { clock, commands, toasts } = await session($, on, [], world)
  await $.turn.complete({ answer: 'found', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1500)
  world.percent = 55
  await turnEnds($, 't1')
  await clock.advance(500)
  expect(commands.filter(c => c.command === 'compact')).toEqual([{ command: 'compact', args: '' }])
  expect(toasts.filter(t => t.startsWith('Context '))).toEqual([])
  // the engine compacts: seen, and logged as the mod's own, at its share
  world.percent = undefined
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  expect(await ui.find({ text: /context compacted \(auto · 55%\)/ })).toBeDefined()
  await ui.unmount()
})

test('the hint sounds as the ruling profile says: the session’s own with its sound off, no chime, the toast still; nothing into /config (plan 34 §12)', { options: { compactAuto: false } }, async ($, on) => {
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 8, window: 1_000_000 }
  const { clock, toasts, sounds, configSets } = await session($, on, [], world)
  await $.turn.complete({ answer: 'found', durationMs: 10, isAborted: false, turnId: 'x', agentId: 'a1', reason: 'answer' })
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'compactPage' })
  await clock.advance(300)
  // the session's own rules from the start (0.2.1)
  expect(await ui.find({ text: /^Settings +○ Global  ● This session$/ })).toBeDefined()
  await ui.press({ key: 'option:soundCompact' })
  await clock.advance(300)
  expect(await ui.find({ text: /^Sound +○ off$/ })).toBeDefined()
  expect(configSets).toEqual([])
  world.percent = 55
  await turnEnds($, 't1')
  // long enough for the ticker to hear it (the chime comes within a second where it is on)
  await clock.advance(2000)
  expect(toasts.filter(t => t.startsWith('Context '))).toHaveLength(1)
  expect(sounds.filter(x => x.includes('compact.wav'))).toEqual([])
  await ui.unmount()
})

test('the session’s own profile (plan 34 §12): both kept at the session’s start, the session’s own ruling (0.2.1); its values set apart from /config; the global ones switched to; never while an agent works', async ($, on) => {
  const a1: AgentInfo = {
    id: 'a1',
    description: 'Find auth handlers',
    type: 'Explore',
    status: 'running',
    kind: 'local_agent',
    taskStatus: 'running',
    label: 'Searching',
    startTime: T0,
    cwd: '/',
    model: 'claude-haiku-5-5',
    tokenCount: 21_000,
    tokenSamples: [5_000, 21_000],
    hasRow: true,
  }
  const world: World = { id: 's1', model: 'claude-opus-5-5', percent: 8, window: 1_000_000 }
  const { clock, commands, toasts, stored, configSets } = await session($, on, [a1], world)
  await clock.advance(1500)
  const ui = await $.ui.mount({ ...pane(56), surface: 'terminal' })
  await ui.press({ key: 'key-optimize' })
  await clock.advance(300)
  await ui.press({ key: 'compactPage' })
  await clock.advance(300)
  // the session's start kept both profiles at once, alike, the session's own ruling, compacting on its own (0.2.1)
  const both = { at: 50, auto: true, sound: true, toast: true }
  expect(stored.get('session:s1')).toMatchObject({ compact: { active: 'local', global: both, local: both } })
  expect(await ui.find({ text: /^Settings +○ Global  ● This session$/ })).toBeDefined()
  // turn compacting on its own off in the session's own: nothing goes into /config
  await ui.press({ key: 'option:compactAuto' })
  await clock.advance(300)
  expect(stored.get('session:s1')).toMatchObject({ compact: { active: 'local', global: both, local: { ...both, auto: false } } })
  expect(configSets).toEqual([])
  expect(await ui.find({ text: /^On its own +○ off$/ })).toBeDefined()
  // switch to the global ones: their values rule, still nothing into /config
  await ui.press({ key: 'compact:profile:global' })
  await clock.advance(300)
  expect(stored.get('session:s1')).toMatchObject({ compact: { active: 'global', global: both, local: { ...both, auto: false } } })
  expect(configSets).toEqual([])
  expect(await ui.find({ text: /^Settings +● Global  ○ This session$/ })).toBeDefined()
  expect(await ui.find({ text: /^On its own +● on$/ })).toBeDefined()
  // the agent still works: neither a compaction nor a hint
  world.percent = 55
  await turnEnds($, 't1')
  await clock.advance(500)
  expect(commands.filter(c => c.command === 'compact')).toEqual([])
  expect(toasts.filter(t => t.startsWith('Context '))).toEqual([])
  await ui.unmount()
})
