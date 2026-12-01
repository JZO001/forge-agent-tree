import { describe, expect, test } from 'claude-code/testing'

import { COMPACT_AT, COMPACT_CEILING, COMPACT_GAP_MS, COMPACT_MARGIN, COMPACT_STEPS, compactDue, compactHinting, compactLocal, compactPoint, compactSaving, compactValues, optionValues, profilesOf, withCompactValue, workGoesOn } from '../hooks/compact'
import { COMPACT_OPTIONS, DEFAULT_SETTINGS, OPTION_FIELDS, isButton, layout, rowWidth } from '../hooks/layout'
import type { LayoutOptions, Row, Settings } from '../hooks/layout'
import { FLOOR_GUESS, askedCompact, compactAutoDropped, compactHinted, compactOver, compactUnhinted, compacted, measured, recordOf } from '../hooks/model'
import { SOUND_EVENTS, SOUND_OPTION, heardChanges, heardOf, soundEventsOf } from '../hooks/sounds'
import { LANGS } from '../hooks/words'
import type { CompactProfiles, TreeState, TreeUi } from '../types'
import { NOW, busyTree } from './fixture'

const UI: TreeUi = { showFinished: false, showLog: true, view: 'tree' }
const ALL_LANGS: TreeUi[] = LANGS.map(l => ({ ...UI, lang: l.code }))

function lineOf(row: Row): string {
  if (row.kind === 'keys') return row.items.map(i => (isButton(i) ? `${i.hotkey}: ${i.label}` : i.text)).join('  ')
  return row.segs.map(s => s.text).join('')
}

/** The main conversation idle at a turn's end, nothing else at work, on a 1M window: 520k of it, the floor 90k. */
function idle(patch: Partial<TreeState['main']> = {}): TreeState {
  const s = busyTree()
  return {
    ...s,
    agents: s.agents.filter(a => a.state === 'done' || a.state === 'failed' || a.state === 'stopped'),
    runs: [],
    main: { ...s.main, isBusy: false, contextPercent: 52, contextTokens: 520_000, contextWindow: 1_000_000, contextEstimated: undefined, compactFloor: 90_000, ...patch },
  }
}

describe('compaction at a threshold: the decision (plan 34)', () => {
  test('the threshold walks 20–90% by 5, off at 0; 50% by default; Claude Code’s own above 90%', () => {
    expect(COMPACT_STEPS[0]).toBe(0)
    expect(COMPACT_STEPS.slice(1)).toEqual(Array.from({ length: 15 }, (_, i) => 20 + 5 * i))
    expect(COMPACT_AT).toBe(50)
    expect(COMPACT_CEILING).toBe(90)
    expect(DEFAULT_SETTINGS.compactAt).toBe(50)
    expect(DEFAULT_SETTINGS.compactAuto).toBe(true)
    expect(DEFAULT_SETTINGS.compactToast).toBe(true)
    expect(DEFAULT_SETTINGS.soundCompact).toBe(true)
    for (const f of COMPACT_OPTIONS) expect(OPTION_FIELDS).toContain(f)
  })

  test('the point: the threshold’s share of the window, but at least the margin over the floor; none above 90% or off', () => {
    // 1M: 50% is 500k, over 90k + 200k
    expect(compactPoint(idle(), 50)).toBe(500_000)
    // a low threshold: the margin over the floor rules (the user's two levels, made automatic)
    expect(compactPoint(idle(), 20)).toBe(90_000 + COMPACT_MARGIN)
    // a 200k window: the floor itself is 45%, so 85k + 200k lies past 90%: Claude Code's own compaction comes first
    expect(compactPoint(idle({ contextWindow: 200_000, compactFloor: 85_000 }), 50)).toBeUndefined()
    expect(compactPoint(idle(), 0)).toBeUndefined()
    expect(compactPoint(idle({ contextWindow: undefined }), 50)).toBeUndefined()
  })

  test('due at a turn’s end once the context reaches its point; never while busy, estimated, pending, at work, past 90%, or soon after a compaction', () => {
    expect(compactDue(idle(), 50, NOW, false)).toBe(true)
    expect(compactDue(idle({ contextTokens: 499_000, contextPercent: 49.9 }), 50, NOW, false)).toBe(false)
    expect(compactDue(idle({ isBusy: true }), 50, NOW, false)).toBe(false)
    expect(compactDue(idle({ contextEstimated: true }), 50, NOW, false)).toBe(false)
    expect(compactDue(idle(), 50, NOW, true)).toBe(false)
    expect(compactDue(idle({ contextPercent: 93, contextTokens: 930_000 }), 50, NOW, false)).toBe(false)
    expect(compactDue(idle({ lastCompactAt: NOW - COMPACT_GAP_MS + 1 }), 50, NOW, false)).toBe(false)
    expect(compactDue(idle({ lastCompactAt: NOW - COMPACT_GAP_MS }), 50, NOW, false)).toBe(true)
    expect(compactDue(idle(), 0, NOW, false)).toBe(false)
    // a subagent or a workflow run at work: its result would come into a summed-up conversation
    const working = busyTree()
    expect(workGoesOn(working)).toBe(true)
    expect(compactDue({ ...working, main: idle().main }, 50, NOW, false)).toBe(false)
    expect(workGoesOn(idle())).toBe(false)
  })

  test('the saving a request: the tokens over the floor at the model’s cache read price', () => {
    // Opus 5.5 reads the cache at $0.20 a million (hooks/kb/savings.ts)
    expect(Math.abs(compactSaving(idle())! - (520_000 - 90_000) * 0.2e-6) < 1e-9).toBe(true)
    expect(compactSaving(idle({ contextTokens: 80_000 }))).toBeUndefined()
  })
})

describe('compaction at a threshold: the state (plan 34)', () => {
  test('the floor is the first measurement of the session, then the first after a compaction', () => {
    const s = busyTree()
    const fresh: TreeState = { ...s, main: { ...s.main, compactFloor: undefined } }
    const first = measured(fresh, { percent: 7, tokens: 70_000, window: 1_000_000 }, NOW)
    expect(first.main.compactFloor).toBe(70_000)
    expect(measured(first, { percent: 30, tokens: 300_000, window: 1_000_000 }, NOW).main.compactFloor).toBe(70_000)
    // a reading without a share (the estimate's path) sets no floor
    expect(measured(fresh, { tokens: 70_000 }, NOW).main.compactFloor).toBeUndefined()
    // a reload or a resume measures the whole conversation first: the floor is guessed at most
    expect(measured(fresh, { percent: 60, tokens: 600_000, window: 1_000_000 }, NOW).main.compactFloor).toBe(FLOOR_GUESS)
    const after = compacted(measured(first, { percent: 60, tokens: 600_000 }, NOW), undefined, NOW + 1)
    expect(after.main.compactFloor).toBeUndefined()
    expect(after.main.lastCompactAt).toBe(NOW + 1)
    expect(measured(after, { percent: 9, tokens: 95_000 }, NOW + 2).main.compactFloor).toBe(95_000)
    // after a compaction the floor is measured as it is, over the guess too
    const heavy = measured(after, { percent: 14, tokens: 139_000 }, NOW + 2)
    expect(heavy.main.compactFloor).toBe(139_000)
    expect(heavy.main.compactFloorDue).toBeUndefined()
  })

  test('the hint fires once a cycle; a compaction ends it; an agent’s own compaction touches none of it', () => {
    const hinted = compactHinted(idle(), NOW)
    expect(hinted.main.compactHint).toBe(NOW)
    expect(compactHinted(hinted, NOW + 5).main.compactHint).toBe(NOW)
    expect(compactHinting(hinted, false)).toBe(true)
    expect(compactHinting(hinted, true)).toBe(false)
    expect(compactUnhinted(hinted).main.compactHint).toBeUndefined()
    expect(compacted(hinted, undefined, NOW + 1).main.compactHint).toBeUndefined()
    const agent = compacted(hinted, 'a1', NOW + 1)
    expect(agent.main.compactHint).toBe(NOW)
    expect(agent.main.compactFloor).toBe(90_000)
  })

  test('the mod’s own compaction logs its share; the person’s logs as before', () => {
    const auto = compacted(askedCompact(idle(), NOW, 52), undefined, NOW + 60_000)
    expect(auto.log[0]?.say).toEqual({ phrase: 'compactedAuto', value: 52 })
    expect(auto.main.compactAsked).toBeUndefined()
    expect(auto.main.compactAskedAuto).toBeUndefined()
    const mine = compacted(askedCompact(idle(), NOW), undefined, NOW + 60_000)
    expect(mine.log[0]?.say).toEqual({ phrase: 'compacted' })
    // its command may answer before the compaction is seen: the mark stays until then; the person's next ask clears it
    expect(compactOver(askedCompact(idle(), NOW, 52)).main.compactAskedAuto).toBe(52)
    expect(askedCompact(askedCompact(idle(), NOW, 52), NOW + 1).main.compactAskedAuto).toBeUndefined()
    expect(compactAutoDropped(askedCompact(idle(), NOW, 52)).main.compactAskedAuto).toBeUndefined()
  })

  test('two profiles (plan 34 §12): a new session takes both from the options as they stand, the session’s own in force (0.2.1); the ruling one’s values count; kept with the session record', () => {
    const v = { ...DEFAULT_SETTINGS }
    expect(optionValues(v)).toEqual({ at: 50, auto: true, sound: true, toast: true })
    // an option not given takes its default: on its own (0.2.1)
    expect(optionValues({}).auto).toBe(true)
    const fresh = profilesOf({ ...v, compactAt: 40 })
    expect(fresh).toEqual({ active: 'local', global: { at: 40, auto: true, sound: true, toast: true }, local: { at: 40, auto: true, sound: true, toast: true } })
    // no profiles kept yet: the options', the session's own counted as ruling
    expect(compactValues(idle(), { ...v, compactAuto: false }).auto).toBe(false)
    expect(compactLocal(idle())).toBe(true)
    // the session's own in force: its values, whatever the options say since
    const mine: CompactProfiles = withCompactValue(fresh, 'local', 'compactAuto', false)
    const s = { ...idle(), choices: { compact: mine } }
    expect(compactLocal(s)).toBe(true)
    expect(compactValues(s, { ...v, compactAt: 70 })).toEqual({ at: 40, auto: false, sound: true, toast: true })
    // the global one in force: the session's snapshot of it, not a change made elsewhere since
    const global = { ...idle(), choices: { compact: { ...mine, active: 'global' as const } } }
    expect(compactLocal(global)).toBe(false)
    expect(compactValues(global, { ...v, compactAt: 70 })).toEqual({ at: 40, auto: true, sound: true, toast: true })
    // a policy's lock wins in either profile
    expect(compactValues(s, { ...v, compactAuto: true }, ['compactAuto']).auto).toBe(true)
    // the record keeps them; a broken pair is none
    expect(recordOf({ at: 1, compact: mine })).toEqual({ at: 1, compact: mine })
    expect(recordOf({ at: 1, compact: { active: 'local', global: mine.global } })).toEqual({ at: 1 })
  })

  test('the hint sounds once, before the turn’s bell; the sounds page lists it with its own switch', () => {
    const before = heardOf(idle({ isBusy: true }), undefined, NOW)
    const changes = heardChanges(before, compactHinted(idle(), NOW))
    expect(soundEventsOf(changes)).toEqual(['compact', 'turn'])
    const again = heardOf(compactHinted(idle(), NOW), undefined, NOW)
    expect(heardChanges(again, compactHinted(idle(), NOW)).map(c => c.event)).not.toContain('compact')
    expect(SOUND_EVENTS).toContain('compact')
    expect(SOUND_OPTION.compact).toBe('soundCompact')
  })
})

describe('compaction at a threshold: the pane (plan 34)', () => {
  const OPT: TreeUi = { ...UI, view: 'optimize' }
  const PAGE: TreeUi = { ...UI, view: 'compact' }
  const draw = (s: TreeState, ui: TreeUi, cols = 56, extra: Partial<LayoutOptions> = {}) => layout(s, ui, { cols, now: NOW, frame: 0, animate: false, ...extra })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs : [])
  const pressOf = (rows: Row[], key: string) => rows.flatMap(segsOf).find(x => x.key === key)?.press
  const AUTO: Settings = { values: { ...DEFAULT_SETTINGS, compactAuto: true } }
  /** The hint instead of the compaction: on its own switched off (on by default since 0.2.1). */
  const HINT: Settings = { values: { ...DEFAULT_SETTINGS, compactAuto: false } }
  const OFF: Settings = { values: { ...DEFAULT_SETTINGS, compactAt: 0 } }
  /** The state with the global profile ruling, taken from these options (the hint's by default). */
  const globalOf = (s: TreeState, values: Settings['values'] = HINT.values): TreeState => ({ ...s, choices: { compact: { ...profilesOf(values), active: 'global' } } })
  /** Unknown context; just compacted, the share an estimate, the floor not yet measured; idle under the point; over it, no hint yet; hinting; a compaction pending; a 200k window; the session's own profile ruling, on its own. */
  const STATES: TreeState[] = [
    { ...idle(), main: { ...idle().main, contextPercent: undefined, contextTokens: undefined, compactFloor: undefined } },
    idle({ contextPercent: 7, contextTokens: 66_700, contextEstimated: true, compactFloor: undefined, compactFloorDue: true, lastCompactAt: NOW - 540_000 }),
    idle({ contextPercent: 30, contextTokens: 300_000 }),
    idle(),
    compactHinted(idle({ lastCompactAt: NOW - 3_600_000 }), NOW),
    askedCompact(compactHinted(idle(), NOW), NOW),
    idle({ contextWindow: 200_000, contextTokens: 104_000, compactFloor: 85_000 }),
    { ...idle(), choices: { compact: { ...withCompactValue(profilesOf(DEFAULT_SETTINGS), 'local', 'compactAuto', true), active: 'local' } } },
  ]

  test('every width, every language, classic and HUD, dark and light, every state: the page and the optimizations page fit; t goes back', { timeoutMs: 120_000 }, () => {
    for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
      for (const rows of [undefined, 24, 12]) {
        for (const ui of ALL_LANGS) {
          for (const s of STATES) {
            for (const settings of [undefined, HINT, OFF]) {
              for (const [look, theme] of [['classic', 'dark'], ['hud', 'dark'], ['hud', 'light']] as const) {
                const extra: Partial<LayoutOptions> = { look, theme, rows, ...(settings ? { settings } : {}) }
                const which = `${ui.lang} ${look}/${theme} ${cols}×${rows ?? 'all'} ${STATES.indexOf(s)} ${settings === HINT ? 'hint' : settings === OFF ? 'off' : ''}`
                // every page of the settings page
                const pages: Row[][] = []
                for (let at: number | undefined = undefined; pages.length < 40; ) {
                  const drawn = draw(s, { ...PAGE, lang: ui.lang, pageAt: at }, cols, extra)
                  pages.push(drawn)
                  const next = pressOf(drawn, 'page:down')
                  if (next?.kind !== 'pageAt') break
                  at = next.at
                }
                for (const drawn of pages) {
                  for (const row of drawn) expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
                  if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows`).toBe(true)
                  const keys = drawn.at(-1)
                  expect(keys?.kind === 'keys' && keys.items.filter(isButton).map(i => i.press.kind).filter(k => k !== 'pageAt'), which).toEqual(['optimize', 'help'])
                }
                // nothing left out: the threshold's stepper (how it is turned on again, too) is a page away
                expect(pages.flat().some(r => segsOf(r).some(x => x.key?.startsWith('option:compactAt'))), which).toBe(true)
                // the optimizations page: its settings row fills the width and opens the page
                const opt = draw(s, { ...OPT, lang: ui.lang }, cols, { look, theme, ...(settings ? { settings } : {}) })
                for (const row of opt) expect(rowWidth(row) <= cols, `${which} optimize: ${lineOf(row)}`).toBe(true)
                const row = opt.find(r => r.kind === 'press' && r.key === 'compactPage')
                expect(row !== undefined && rowWidth(row) === cols, `${which}: the settings row`).toBe(true)
                expect(row?.kind === 'press' && row.press, which).toEqual({ kind: 'compactPage' })
              }
            }
          }
        }
      }
    }
  })

  test('the optimizations page: the Context row says the threshold and what comes there, the hint’s share first; the context page: the hint’s line under its Context row, yellow', () => {
    const settingsRow = (s: TreeState, settings?: Settings) => lineOf(draw(s, OPT, 56, settings ? { settings } : {}).find(r => r.kind === 'press' && r.key === 'compactPage')!)
    // by default (0.2.1): the session's own rules, and the mod compacts on its own
    expect(settingsRow(idle())).toMatch(/^Context +50% · on its own · this session ▸$/)
    expect(settingsRow(idle(), HINT)).toMatch(/^Context +50% · hint · this session ▸$/)
    expect(settingsRow(globalOf(idle()))).toMatch(/^Context +50% · hint ▸$/)
    expect(settingsRow(globalOf(idle(), AUTO.values))).toMatch(/^Context +50% · on its own ▸$/)
    expect(settingsRow(idle(), OFF)).toMatch(/off · this session ▸$/)
    expect(settingsRow(globalOf(idle(), OFF.values))).toMatch(/^Context +off ▸$/)
    const quiet = draw(idle(), PAGE).map(lineOf)
    expect(quiet.some(l => l.includes('worth compacting'))).toBe(false)
    // the optimizations page: no Context row of its own any more, the hint's share before the state
    expect(draw(idle(), OPT).some(r => r.kind === 'press' && r.key === 'picker:compact')).toBe(false)
    expect(settingsRow(globalOf(compactHinted(idle(), NOW)))).toMatch(/^Context +▲ 52% · 50% · hint ▸$/)
    const rows = draw(compactHinted(idle(), NOW), PAGE)
    const worth = rows.find(r => lineOf(r).includes('worth compacting'))!
    expect(lineOf(worth)).toMatch(/^  ▲ worth compacting: ~\$0\.09 a request less/)
    expect(segsOf(worth).every(x => x.color === 'warning' || x.text.trim() === '')).toBe(true)
    // the Context row's share turns yellow with its ▲ under 75% too
    const context = rows.find(r => r.kind === 'press' && r.key === 'picker:compact')!
    expect(lineOf(context)).toMatch(/▲ 52%/)
    // a compaction pending: the hint waits
    expect(draw(askedCompact(compactHinted(idle(), NOW), NOW), PAGE).some(r => lineOf(r).includes('worth compacting'))).toBe(false)
  })

  test('the header: the ▾ before the share pulses with the hint, bold and live; still without motion', () => {
    const sign = (s: TreeState, frame: number, animate = true) =>
      layout(s, UI, { cols: 56, now: NOW, frame, animate }).flatMap(segsOf).find(x => x.key === 'picker:compact' && x.text === '▾')!
    const hinted = compactHinted(idle(), NOW)
    expect(sign(hinted, 0)).toMatchObject({ bold: true, live: true, color: 'whiteBright' })
    expect(sign(hinted, 4)).toMatchObject({ bold: true, live: true, color: 'cyan' })
    expect(sign(hinted, 0, false)).toMatchObject({ bold: true, color: 'cyan' })
    expect(sign(hinted, 0, false).live).toBeUndefined()
    expect(sign(idle(), 0).live).toBeUndefined()
  })

  test('the keys row’s ▲ beside t stands for the hint too', () => {
    const keys = (s: TreeState) => lineOf(layout(s, UI, { cols: 120, now: NOW, frame: 0, animate: false }).at(-1)!)
    expect(keys(idle())).not.toContain('▲')
    expect(keys(compactHinted(idle(), NOW))).toContain('▲')
  })

  test('the page: the state, then which settings rule, and their threshold, on its own, sound and toast; a press sets the ruling profile', () => {
    // by default (0.2.1): the session's own rules, on its own; the sound and the toast wait on it
    const fresh = draw(idle(), PAGE, 78)
    expect(fresh.map(lineOf).some(l => /^Settings +○ Global  ● This session$/.test(l))).toBe(true)
    expect(fresh.map(lineOf).some(l => /^On its own +● on$/.test(l))).toBe(true)
    expect(fresh.map(lineOf).some(l => /^Next +at the turn’s end: compaction$/.test(l))).toBe(true)
    expect(pressOf(fresh, 'compact:profile:global')).toEqual({ kind: 'compactProfile', value: 'global' })
    expect(pressOf(fresh, 'compact:profile:local')).toBeUndefined()
    expect(pressOf(fresh, 'option:compactAuto')).toEqual({ kind: 'compactSet', field: 'compactAuto', value: false })
    expect(pressOf(fresh, 'option:compactToast')).toBeUndefined()
    // the global ones ruling, the hint's
    const rows = draw(globalOf(idle({ lastCompactAt: NOW - 2 * 3_600_000 })), PAGE, 78)
    const lines = rows.map(lineOf)
    const at = (re: RegExp) => lines.findIndex(l => re.test(l))
    expect(lines[1]).toBe('Context')
    expect(at(/^Context +52% · 520\.0k \/ 1M ▾$/)).toBeGreaterThan(0)
    // the Context row opens the compaction's confirmation (plan 26), here first
    expect(rows.find(r => r.kind === 'press' && r.key === 'picker:compact')).toBeDefined()
    expect(at(/^Floor +90\.0k$/)).toBeGreaterThan(at(/^Context/))
    expect(at(/^Next +at the turn’s end: hint$/)).toBeGreaterThan(at(/^Floor/))
    expect(at(/^Last compaction +2h ago$/)).toBeGreaterThan(at(/^Next/))
    expect(at(/^Settings +● Global  ○ This session$/)).toBeGreaterThan(at(/^Last compaction/))
    expect(at(/^Threshold +− 50% \+$/)).toBeGreaterThan(at(/^Settings/))
    expect(at(/^On its own +○ off$/)).toBeGreaterThan(at(/^Threshold/))
    expect(at(/^Sound +● on$/)).toBeGreaterThan(at(/^On its own/))
    expect(at(/^Toast +● on$/)).toBeGreaterThan(at(/^Sound +●/))
    expect(pressOf(rows, 'option:compactAt:down')).toEqual({ kind: 'compactSet', field: 'compactAt', value: 45 })
    expect(pressOf(rows, 'option:compactAt:up')).toEqual({ kind: 'compactSet', field: 'compactAt', value: 55 })
    expect(pressOf(rows, 'option:compactAuto')).toEqual({ kind: 'compactSet', field: 'compactAuto', value: true })
    expect(pressOf(rows, 'compact:profile:local')).toEqual({ kind: 'compactProfile', value: 'local' })
    expect(pressOf(rows, 'compact:profile:global')).toBeUndefined()
    expect(pressOf(rows, 'option:compactToast')).toEqual({ kind: 'compactSet', field: 'compactToast', value: false })
    // the session's own ruling: its values show, Global a button
    const mine = draw({ ...idle(), choices: { compact: { ...withCompactValue(profilesOf(DEFAULT_SETTINGS), 'local', 'compactAt', 30), active: 'local' } } }, PAGE, 78)
    expect(mine.map(lineOf).some(l => /^Settings +○ Global  ● This session$/.test(l))).toBe(true)
    expect(mine.map(lineOf).some(l => /^Threshold +− 30% \+$/.test(l))).toBe(true)
    expect(pressOf(mine, 'compact:profile:global')).toEqual({ kind: 'compactProfile', value: 'global' })
    // 20% walks down to off; off walks up to 20%
    const low = draw(idle(), PAGE, 78, { settings: { values: { ...DEFAULT_SETTINGS, compactAt: 20 } } })
    expect(pressOf(low, 'option:compactAt:down')).toEqual({ kind: 'compactSet', field: 'compactAt', value: 0 })
    const off = draw(idle(), PAGE, 78, { settings: OFF })
    expect(off.map(lineOf).some(l => /^Threshold +− off \+$/.test(l))).toBe(true)
    expect(pressOf(off, 'option:compactAt:up')).toEqual({ kind: 'compactSet', field: 'compactAt', value: 20 })
    // off: nothing comes, and the rest waits on it, dim
    expect(off.map(lineOf).some(l => /^Next +off$/.test(l))).toBe(true)
    expect(pressOf(off, 'option:compactAuto')).toBeUndefined()
    // dim, each with its own value: off does not read as switched off
    expect(off.map(lineOf).some(l => /^Sound +● on$/.test(l))).toBe(true)
    // on its own: no sound and no toast to switch
    const auto = draw(idle(), PAGE, 78, { settings: AUTO })
    expect(pressOf(auto, 'option:soundCompact')).toBeUndefined()
    expect(pressOf(auto, 'option:compactToast')).toBeUndefined()
    // a 200k window: the point lies past 90%, Claude Code's own comes first
    expect(draw(idle({ contextWindow: 200_000, compactFloor: 85_000 }), PAGE, 78).map(lineOf).some(l => /^Next +Claude Code’s own, near the limit$/.test(l))).toBe(true)
  })

  test('the Next row: where the point lies; once the context is there, what comes at the turn’s end (the live check of 2026-11-29)', () => {
    const next = (s: TreeState, extra: Partial<LayoutOptions> = {}) => draw(s, PAGE, 78, extra).map(lineOf).find(l => l.startsWith('Next'))?.replace(/^Next +/, '')
    // under the point: where it lies
    expect(next(idle({ contextPercent: 30, contextTokens: 300_000 }))).toBe('from ~500.0k')
    // there: on its own (the default since 0.2.1), the compaction at the turn's end; else the hint, not yet given
    expect(next(idle())).toBe('at the turn’s end: compaction')
    expect(next(idle(), { settings: AUTO })).toBe('at the turn’s end: compaction')
    expect(next(idle(), { settings: HINT })).toBe('at the turn’s end: hint')
    // the hint given this cycle: reached; a compaction asked: it comes at the turn's end
    expect(next(compactHinted(idle(), NOW), { settings: HINT })).toBe('reached')
    expect(next(askedCompact(compactHinted(idle(), NOW), NOW))).toBe('at the turn’s end: compaction')
    // the share an estimate (right after a compaction): where it lies; past 90%: Claude Code's own
    expect(next(idle({ contextEstimated: true }))).toBe('from ~500.0k')
    expect(next(idle({ contextPercent: 93, contextTokens: 930_000 }))).toBe('Claude Code’s own, near the limit')
    // Hungarian, the user's words
    const hu = (s: TreeState, extra: Partial<LayoutOptions> = {}) => draw(s, { ...PAGE, lang: 'hu' }, 78, extra).map(lineOf).find(l => l.startsWith('Következő'))?.replace(/^Következő +/, '')
    expect(hu(idle(), { settings: HINT })).toBe('a kör végén: jelzés')
    expect(hu(idle())).toBe('a kör végén: tömörítés')
    expect(hu(compactHinted(idle(), NOW), { settings: HINT })).toBe('elérve')
  })

  test('the log’s line of the mod’s own compaction keeps its share whole at 56 columns, in every language (the live check of 2026-11-29)', () => {
    const s = compacted(askedCompact(idle(), NOW, 45), undefined, NOW)
    for (const ui of ALL_LANGS) {
      const rows = layout(s, ui, { cols: 56, now: NOW, frame: 0, animate: false })
      const newest = rows.find(r => r.kind === 'text' && r.role === 'log')
      expect([ui.lang, newest && /(45 ?%|%45)/.test(lineOf(newest))]).toEqual([ui.lang, true])
      expect([ui.lang, newest && lineOf(newest).includes('…')]).toEqual([ui.lang, false])
    }
  })

  test('right after a compaction: the share and the tokens an estimate with their ~, the floor measured at the next request (the live check of 2026-11-29)', () => {
    const just = idle({ contextPercent: 7, contextTokens: 66_700, contextEstimated: true, compactFloor: undefined, compactFloorDue: true, lastCompactAt: NOW - 540_000 })
    const lines = draw(just, PAGE, 78).map(lineOf)
    expect(lines.some(l => /^Context +~7% · ~66\.7k \/ 1M ▾$/.test(l))).toBe(true)
    expect(lines.some(l => /^Floor +measured at the next request$/.test(l))).toBe(true)
    expect(draw(just, { ...PAGE, lang: 'hu' }, 78).map(lineOf).some(l => /^Padló +a következő kérés méri$/.test(l))).toBe(true)
    // measured: no ~, and the floor its first measurement
    const after = measured(just, { percent: 8, tokens: 78_000, window: 1_000_000 }, NOW)
    const done = draw(after, PAGE, 78).map(lineOf)
    expect(done.some(l => /^Context +8% · 78\.0k \/ 1M ▾$/.test(l))).toBe(true)
    expect(done.some(l => /^Floor +78\.0k$/.test(l))).toBe(true)
  })

  test('its help explains every row, the hint first among the signs; the optimizations help names the hint and the settings', () => {
    const help = (from: 'compact' | 'optimize') => layout(busyTree(), { ...UI, view: 'help', helpFrom: from }, { cols: 120, now: NOW, frame: 0, animate: false }).map(lineOf).join('\n')
    const page = help('compact')
    for (const label of ['Context', 'Floor', 'Next', 'Last compaction', 'Settings', 'Threshold', 'On its own', 'Sound', 'Toast']) expect(page).toContain(label)
    expect(page.split('\n').map(l => l.trim()).join(' ')).toContain('a change made in another session reaches only new ones')
    // the defaults since 0.2.1: the session's own rules, on its own is on, the hint comes with it off
    expect(page.split('\n').map(l => l.trim()).join(' ')).toContain('a session starts on This session, both alike')
    expect(page).toMatch(/on \(the default\): at a turn’s end the pane runs \/compact/)
    expect(page).toMatch(/the hint, with On its own off: the header’s ▾ pulses/)
    expect(page).toMatch(/200k tokens over the floor/)
    expect(page.split('\n').map(l => l.trim()).join(' ')).toContain('reached once the hint came')
    expect(page).toMatch(/compacting now saves this much a request/)
    const opt = help('optimize')
    expect(opt.split('\n').map(l => l.trim()).join(' ')).toContain('its page compacts it now')
  })

  test('its help ends with a link to its guide, CONTEXT.md, in the pane’s language, under the repository’s (the user’s request of 2026-11-29)', () => {
    const base = 'https://github.com/JZO001/forge-agent-tree/blob/main/docs/'
    for (const [lang, file] of [['en', 'CONTEXT.md'], ['hu', 'CONTEXT.hu.md'], ['ja', 'CONTEXT.ja.md']] as const) {
      const rows = layout(busyTree(), { ...UI, lang, view: 'help', helpFrom: 'compact' }, { cols: 120, now: NOW, frame: 0, animate: false, version: '0.2.0' })
      const lines = rows.map(lineOf)
      const at = lines.findIndex(l => l.startsWith(file))
      expect(lines[at]).toBe(`${file}  ${base}${file}`)
      expect(lines[at - 1]).toMatch(/^GitHub +https:\/\/github\.com\/JZO001\/forge-agent-tree$/)
      expect(rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.text === `${base}${file}`)?.href).toBe(`${base}${file}`)
    }
    // the optimizations page's help has none
    expect(layout(busyTree(), { ...UI, view: 'help', helpFrom: 'optimize' }, { cols: 120, now: NOW, frame: 0, animate: false }).map(lineOf).some(l => l.startsWith('CONTEXT'))).toBe(false)
  })
})
