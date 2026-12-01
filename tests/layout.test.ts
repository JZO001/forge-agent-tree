import { describe, expect, test } from 'claude-code/testing'

import { BAND_GAP, DEFAULT_SETTINGS, INFO_COLOR, PICKED_COLOR, aliasOf, kbFlag, wrapText, bandLine, fieldKey, frameReady, frameRows, guideOf, hasLiveCell, isButton, layout, modelChoiceLabel, placeholderCells, rowWidth, runOpen, themeKind } from '../hooks/layout'
import { PULSE_COLOR, TIME_COLOR, TITLE_COLOR, TRUNK_COLOR, modelColor, width } from '../hooks/format'
import { LANGS, wordsFor } from '../hooks/words'
import type { LayoutOptions, Row, Settings } from '../hooks/layout'
import { EFFECT_MS, RADAR, effectsEnd, squadCells } from '../hooks/hud'
import { emptyTree, runLaunched, runNoticed, spawned, turnCompleted } from '../hooks/model'
import type { DietMeasure, KbFacts, PickerId, TreeAgent, TreeDiet, TreeKb, TreeNotice, TreeState, TreeUi } from '../types'
import { NOW, busyTree, workflowTree } from './fixture'

const UI: TreeUi = { showFinished: false, showLog: true, view: 'tree' }
const HU: TreeUi = { ...UI, lang: 'hu' }
const PICKERS: PickerId[] = ['lang', 'model', 'effort', 'advisor', 'agentModel', 'agentEffort', 'compact']
/** Every language, with no panel and with each panel open. */
/** The pane in every language it speaks. */
const ALL_LANGS: TreeUi[] = LANGS.map(l => ({ ...UI, lang: l.code }))
const VARIANTS: TreeUi[] = ALL_LANGS.flatMap(ui => [
  ui,
  ...PICKERS.map(picker => ({ ...ui, picker })),
  { ...ui, picker: 'runModel' as const, pickerFor: 'a1' },
  // the message panel at the foot: to a running agent, and to a finished one, an effort chosen
  { ...ui, compose: 'a1' },
  { ...ui, compose: 't1', composeEffort: 'max' },
])
/** With workflow runs (plan 05): closed, one opened, all shown, and the message panel open beside them. */
const WF_VARIANTS: TreeUi[] = ALL_LANGS.flatMap(ui => [ui, { ...ui, openRuns: ['wf_review'] }, { ...ui, showFinished: true }, { ...ui, compose: 'a1' }])

function lineOf(row: Row): string {
  if (row.kind === 'keys') return row.items.map(i => (isButton(i) ? `${i.hotkey}: ${i.label}` : i.text)).join('  ')
  return row.segs.map(s => s.text).join('')
}

function draw(cols: number, rows?: number, ui: TreeUi = UI, s = busyTree()): string[] {
  return layout(s, ui, { cols, rows, now: NOW, frame: 2, animate: true }).map(lineOf)
}

describe('every row fits the pane', () => {
  for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
    for (const rows of [undefined, 40, 24, 16, 12, 10]) {
      test(`${cols} columns, ${rows ?? 'all'} rows, in every language, the panel closed and open, with workflow runs`, () => {
        const cases = [...VARIANTS.map(ui => ({ ui, s: busyTree })), ...WF_VARIANTS.map(ui => ({ ui, s: workflowTree }))]
        for (const { ui, s } of cases) {
          const which = `${ui.lang ?? 'en'}${ui.picker ? ` + ${ui.picker} panel` : ''}${ui.compose ? ` + message to ${ui.compose}` : ''}${s === workflowTree ? ` + runs${ui.openRuns ? ' opened' : ''}${ui.showFinished ? ' all' : ''}` : ''}`
          const drawn = layout(s(), ui, { cols, rows, now: NOW, frame: 0, animate: true })
          for (const row of drawn) {
            expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
            if (row.kind === 'press') expect(rowWidth(row), `${which}: a pressable row fills the width: ${lineOf(row)}`).toBe(cols)
          }
          if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows > ${rows}`).toBe(true)
          if (ui.picker) expect(drawn.some(r => lineOf(r).startsWith('╭─ ')), `${which}: the panel shows`).toBe(true)
          if (ui.compose) {
            // the whole message panel shows, the field under its frame, and the field ends the pane
            expect(drawn.some(r => lineOf(r).startsWith('╭─ ✎')), `${which}: the message panel shows`).toBe(true)
            const field = drawn.findIndex(r => r.kind === 'input')
            expect(field > 0, `${which}: the field shows`).toBe(true)
            expect(lineOf(drawn[field - 1]!).startsWith('╰'), `${which}: the field is under the frame`).toBe(true)
            expect(drawn.slice(field + 1).every(r => r.kind === 'text' && r.covered === true), `${which}: the field ends the pane`).toBe(true)
          }
        }
      })
    }
  }
  test('the help view and the empty pane fit too, in every language', () => {
    for (const cols of [36, 56, 78]) {
      for (const ui of ALL_LANGS) {
        const help = layout(busyTree(), { ...ui, view: 'help' }, { cols, now: NOW, frame: 0, animate: true, version: '0.2.0' })
        const hud = layout(busyTree(), { ...ui, view: 'help' }, { cols, now: NOW, frame: 0, animate: true, version: '10.12.123', look: 'hud', theme: 'dark' })
        const empty = layout(emptyTree(NOW), ui, { cols, now: NOW, frame: 0, animate: true })
        for (const row of [...help, ...hud, ...empty]) expect(rowWidth(row) <= cols, lineOf(row)).toBe(true)
      }
    }
  })

  test('the help ends with the mod’s version and its repository, the labels in one column (the user’s request of 2026-11-20)', () => {
    for (const ui of ALL_LANGS) {
      const lines = layout(busyTree(), { ...ui, view: 'help' }, { cols: 56, now: NOW, frame: 0, animate: false, version: '0.2.0' }).map(lineOf)
      const label = wordsFor(ui.lang).version
      const at = lines.findIndex(l => l.startsWith(`${label} `))
      expect(at > 0, `${ui.lang}: ${label}`).toBe(true)
      expect(lines[at], ui.lang).toMatch(/ 0\.2\.0$/)
      expect(lines[at + 1], ui.lang).toMatch(/^GitHub +https:\/\/github\.com\/JZO001\/forge-agent-tree$/)
      // the version and the link start in one column
      expect(width(lines[at]!.slice(0, lines[at]!.indexOf('0.2.0'))), ui.lang).toBe(width(lines[at + 1]!.slice(0, lines[at + 1]!.indexOf('https'))))
    }
    expect(layout(busyTree(), { ...UI, view: 'help' }, { cols: 56, now: NOW, frame: 0, animate: false, version: '0.2.0' }).map(lineOf)).toContain('Version  0.2.0')
    // a version that could not be read: no row for it, the link stays
    const none = layout(busyTree(), { ...UI, view: 'help' }, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(none.some(l => l.startsWith('Version'))).toBe(false)
    expect(none.some(l => l.startsWith('GitHub'))).toBe(true)
  })
})

describe('the normal view (56 columns)', () => {
  const lines = draw(56)
  const text = lines.join('\n')

  test('opens with the plugin name', () => {
    expect(lines[0]).toBe(`Agent Tree // Forge${' '.repeat(34)}▾en`)
  })

  test('shows the main session with its cost', () => {
    // an empty row after the title (the user's request)
    expect(lines[1]?.trim()).toBe('')
    expect(lines[2]).toContain('● ▾Opus 5.5 · ▾high')
    expect(lines[2]?.trimEnd().endsWith('≈$1.84')).toBe(true)
    expect(lines[2]).not.toContain('5h')
  })

  test('shows the session and the all-models limit under the advisor, with when each resets (the day by its full name)', () => {
    expect(lines[7]).toBe('session ██▎░░░░░░░  23%          resets 16:24 · in 2h12m')
    expect(lines[8]).toBe('all     ████▏░░░░░  41%    resets Friday 18:12 · in 2d4h')
  })

  test('gives the context a row: weather, tokens over the window, the change over the last turn', () => {
    // the bar where the limit bars start ("session "), the share where theirs ends (the user's request)
    expect(lines[3]).toBe('ctx  ☁  ████▊░░░░░ ▾47% 94.0k / 200k  ▲ +23.7k last turn')
  })

  test('shows the advisor right under the context: its name and calls, then its last call and their average length; the team last', () => {
    expect(lines[4]).toBe('◆ ▾Fable 5.2 advisor         3 calls · main 2 · agents 1')
    expect(lines[5]).toBe('  last: main · 2m ago · 4.1s                    avg 4.4s')
    // an empty row after the advisor and one before the team (the user's request)
    expect([lines[6]?.trim(), lines[9]?.trim()]).toEqual(['', ''])
    expect(lines[10]?.trimEnd()).toBe('team  Opus × 2  Haiku × 5  Sonnet × 2  ◆ × 3')
  })

  test('draws working agents on two lines with their model and context', () => {
    expect(text).toContain('├─ ⠹ Find auth handlers')
    expect(text).toMatch(/Find auth handlers ◆1 +✎ ▾Haiku 5\.5 · low +38s/)
    // the status line: type, then the ctx at the end; the command on a line of its own
    expect(text).toMatch(/├─ ⠹ Find auth handlers.*\n│ {4}Explore +ctx ☀  ▉░░░░ 18%\n│ {4}Grep src\/auth\/\*\*\n├─ /)
  })

  test('keeps waiting and failed agents visible, collapses older finished ones', () => {
    expect(text).toContain('‖ Migrate session store')
    expect(text).toContain('general-purpose · waiting')
    expect(text).toContain('✗ Review auth diff')
    expect(text).toContain('reviewer · ended with error')
    expect(text).toContain('✓ Run test suite')
    expect(text).not.toContain('Map the repo')
    expect(text).toContain('└─ + 3 finished')
  })

  test('lists the log, newest first, and the keys', () => {
    expect(text).toMatch(/14:10 ◆ advisor {10}called by main +4\.1s/)
    // the optimizations page's `t` (plan 22) leaves no room for the hint at 56 columns
    expect(lines[lines.length - 1]).toBe('f: finished  l: log  t: optimize  o: options  h: help')
  })

  test('shows every finished agent once asked', () => {
    const all = draw(56, undefined, { ...UI, showFinished: true }).join('\n')
    expect(all).toContain('Map the repo')
    expect(all).not.toContain('+ 3 finished')
  })

  test('hides the log once asked', () => {
    expect(draw(56, undefined, { ...UI, showLog: false }).join('\n')).not.toContain('called by main')
  })
})

describe('other widths and heights', () => {
  test('the narrow view keeps one line per agent and short model names', () => {
    const text = draw(36).join('\n')
    expect(text).toMatch(/Find auth h\S*… ◆1 ✎▾H5\.5 lo +38s/)
    expect(text).toMatch(/Migrate sessio\S*… ✎▾S5\.5 md 1m00s/)
    expect(text).not.toContain('Grep src/auth')
    expect(text).toContain('O × 2 H × 5 S × 2 ◆ × 3')
    expect(text).toContain('ctx ☁  ██▉░░░ ▾47%      94.0k / 200k')
    expect(text).not.toContain('last turn')
  })

  test('the wide view adds effort, tokens, cost and limits', () => {
    const text = draw(78).join('\n')
    expect(text).toContain('▾Haiku 5.5 · low')
    expect(text).toContain('21k  ≈$0.04')
    expect(text).toContain('resets 16:24 · in 2h12m')
    expect(text).toContain('resets Friday 18:12 · in 2d4h')
    expect(text).toContain('94.0k / 200k  ▲ +23.7k last turn')
  })

  test('a short pane drops the log first, then detail, and keeps who needs attention', () => {
    const short = draw(56, 12)
    expect(short.length <= 12).toBe(true)
    const text = short.join('\n')
    expect(text).toContain('Migrate session store')
    expect(text).toContain('Find auth handlers')
    expect(text).not.toContain('called by main')
  })

  test('a very short pane sums up what it leaves out', () => {
    const text = draw(56, 10).join('\n')
    expect(text).toContain('Migrate session store')
    expect(text).toMatch(/\+ \d+ more/)
  })

  test('a widget draws one glance row', () => {
    const wide = layout(busyTree(), UI, { cols: 90, placement: 'widget', now: NOW, frame: 0, animate: true })
    expect(wide.length).toBe(1)
    expect(lineOf(wide[0]!)).toContain('Opus 5.5 · 2 running · 1 waiting · 4 done · 1 failed')
    const narrow = layout(busyTree(), UI, { cols: 56, placement: 'widget', now: NOW, frame: 0, animate: true })
    expect(lineOf(narrow[0]!)).toMatch(/^⠋ Opus 5\.5 · 2 running .*… ◆3 · ≈\$1\.84$/)
  })

  test('without motion the spinner stands still', () => {
    const text = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 3, animate: false }).map(lineOf).join('\n')
    expect(text).toContain('├─ ● Find auth handlers')
  })
})

describe('colors', () => {
  const segsOf = (cols: number) => layout(busyTree(), UI, { cols, now: NOW, frame: 0, animate: true }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))

  test('the context bar and its share take the weather color, red from 90%', () => {
    // still: no light running along the bar
    const segs = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segs.find(s => s.text === '████')?.color).toBe('cyan')
    expect(segs.find(s => s.text === '▊')?.color).toBe('cyan')
    expect(segs.find(s => s.text === '47%')?.color).toBe('cyan')
    expect(segs.find(s => s.text === '▉')?.color).toBe('yellow')
    const full = busyTree()
    full.main.contextPercent = 93
    const red = layout(full, UI, { cols: 56, now: NOW, frame: 0, animate: true }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(red.find(s => s.text === '↯ ')?.color).toBe('red')
    expect(red.find(s => s.text === '93%')?.color).toBe('red')
  })

  test('a working agent\'s time is drawn in the time color, not dimmed', () => {
    const time = segsOf(56).find(s => s.text === '     38s')
    expect(time).toMatchObject({ color: 'planMode' })
    expect(time?.dim).toBeUndefined()
  })

  test('the name at the top is bold and colored', () => {
    expect(segsOf(56)[0]).toMatchObject({ text: 'Agent Tree // Forge', bold: true, color: 'cyan' })
  })
})

describe('an estimated context', () => {
  test('is drawn with ~ in the weather color, in every width', () => {
    const s = busyTree()
    s.main.contextPercent = 12
    s.main.contextTokens = 24_000
    s.main.contextEstimated = true
    const at = (cols: number) => layout(s, UI, { cols, now: NOW, frame: 0, animate: true }).map(lineOf).join('\n')
    expect(at(56)).toContain('ctx  ☀  █▎░░░░░░░░ ▾~12%')
    expect(at(36)).toContain('~12%')
    expect(at(78)).toContain('~24.0k / 200k')
    // an estimate has no change over a turn to show
    expect(at(56)).not.toContain('last turn')
  })
})

describe('effort', () => {
  test('the session header shows its effort, not dimmed', () => {
    const segs = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: true }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    const effort = segs.find(s => s.text === 'high')
    expect(effort).toBeDefined()
    expect(effort?.dim).toBeUndefined()
  })

  test('every agent row shows its effort beside its model, the times in one column', () => {
    const lines = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: true }).map(lineOf)
    const rows = lines.filter(l => /^├─ |^└─ /.test(l) && !l.includes('finished'))
    expect(rows.map(l => l.length)).toEqual(rows.map(() => 56))
    expect(lines.join('\n')).toContain('▾Sonnet 5.5 · med   1m00s')
    // an agent with no effort known keeps its time in the same column
    const ends = rows.map(l => l.trimEnd().length)
    expect(new Set(ends).size).toBe(1)
  })

  test('the wide view shows the full effort names', () => {
    const text = layout(busyTree(), UI, { cols: 78, now: NOW, frame: 0, animate: true }).map(lineOf).join('\n')
    expect(text).toContain('▾Haiku 5.5 · low')
    expect(text).toContain('▾Sonnet 5.5 · med')
  })
})

describe('the context bar and the limit bars', () => {
  const columns = (rows: string[], start: RegExp) => {
    const row = rows.find(l => start.test(l)) ?? ''
    // in cells, not characters: a wide label (Japanese, Korean, Chinese) takes two a character
    const bar = width(row.slice(0, row.search(/[█▏▎▍▌▋▊▉░]/)))
    const share = row.search(/\d+%/)
    return { bar, end: width(row.slice(0, share)) + (/\d+%/.exec(row.slice(share))?.[0].length ?? 0) }
  }

  test('start in one column, and their shares end in one, in the normal and the wide view, in every language (the user\'s request)', () => {
    for (const cols of [56, 78]) {
      for (const ui of ALL_LANGS) {
        for (const estimated of [false, true]) {
          const s = busyTree()
          if (estimated) {
            s.main.contextEstimated = true
            s.main.contextPercent = 5
          }
          const lines = layout(s, ui, { cols, now: NOW, frame: 0, animate: false }).map(lineOf)
          const ctx = columns(lines, /^ctx /)
          const session = columns(lines.filter(l => !l.startsWith('ctx ')), /[█▏▎▍▌▋▊▉░]+.* \d+%/)
          expect(ctx.bar, `${ui.lang} ${cols} ${estimated ? '~' : ''}`).toBe(session.bar)
          expect(ctx.end, `${ui.lang} ${cols} ${estimated ? '~' : ''}`).toBe(session.end)
        }
      }
    }
  })
})

describe('the context row', () => {
  const ctxLine = (cols: number, change?: (s: ReturnType<typeof busyTree>) => void) => {
    const s = busyTree()
    change?.(s)
    return layout(s, UI, { cols, now: NOW, frame: 0, animate: true }).map(lineOf).find(l => l.startsWith('ctx ')) ?? ''
  }

  test('gives way from the end as the pane narrows: last turn, the change, the tokens', () => {
    expect(ctxLine(56)).toContain('▲ +23.7k last turn')
    expect(ctxLine(48)).toMatch(/94\.0k \/ 200k  ▲ \+23\.7k$/)
    expect(ctxLine(44)).toMatch(/47% +94\.0k \/ 200k$/)
    expect(ctxLine(36)).toMatch(/47% +94\.0k \/ 200k$/)
  })

  test('a shrinking context, after a compaction, shows ▼', () => {
    // at 56 columns the compaction's `▾` (plan 26) leaves no room for the words `last turn` beside the longer change
    expect(ctxLine(56, s => (s.main.turnDelta = -412_000))).toMatch(/▼ -412\.0k$/)
    expect(ctxLine(60, s => (s.main.turnDelta = -412_000))).toContain('▼ -412.0k last turn')
  })

  test('the compaction’s ▾ before the share opens its panel; while one waits or runs, its state instead of the tokens (plan 26)', () => {
    const rowOf = (s: TreeState, ui: TreeUi = UI, animate = false) => layout(s, ui, { cols: 56, now: NOW, frame: 2, animate }).find(r => lineOf(r).startsWith('ctx '))!
    const segsOf = (r: Row) => (r.kind === 'keys' ? [] : r.segs)
    const s = busyTree()
    const sign = segsOf(rowOf(s)).find(x => x.text === '▾')
    expect(sign).toMatchObject({ color: TITLE_COLOR, press: { kind: 'picker', id: 'compact' }, key: 'picker:compact' })
    // the share is the same button
    expect(segsOf(rowOf(s)).find(x => x.text === '47%')).toMatchObject({ key: 'picker:compact', bold: true })
    // the shares end in one column: the context's with its `▾`, the limits' a space wider
    const lines = layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf)
    const end = (start: string) => {
      const l = lines.find(x => x.startsWith(start))!
      return l.indexOf('%')
    }
    expect(end('ctx ')).toBe(end('session '))
    expect(end('session ')).toBe(end('all '))
    // nothing to compact: no `▾`, the shares as before
    const empty = busyTree()
    empty.main.contextPercent = 0
    empty.main.contextTokens = 0
    expect(segsOf(rowOf(empty)).some(x => x.text === '▾')).toBe(false)
    // asked while a turn runs: waiting, `‖` yellow; the `▾` dim and no button
    const asked = busyTree()
    asked.main.compactAsked = NOW - 5_000
    asked.main.isBusy = true
    expect(lineOf(rowOf(asked))).toMatch(/▾47% +‖ queued$/)
    expect(segsOf(rowOf(asked)).find(x => x.text === '▾')).toEqual({ text: '▾', dim: true })
    expect(segsOf(rowOf(asked)).some(x => x.press !== undefined)).toBe(false)
    expect(segsOf(rowOf(asked)).find(x => x.text === '‖')?.color).toBe('warning')
    // then running: the spinner in the session model's color, moving with the motion
    asked.main.isBusy = false
    expect(lineOf(rowOf(asked))).toMatch(/▾47% +◌ compacting$/)
    const spinner = segsOf(rowOf(asked, UI, true)).find(x => x.live === true && x.text.length === 1 && x.color === modelColor(asked.main.model))
    expect(spinner?.text).toMatch(/^[⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]$/)
    // one asked long ago and never seen is over
    asked.main.compactAsked = NOW - 16 * 60_000
    expect(lineOf(rowOf(asked))).toMatch(/94\.0k \/ 200k/)
  })

  test('the compaction’s panel: one cyan ► button, ×, the note with the tokens it reads, wrapped whole (plan 26)', () => {
    const rows = layout(busyTree(), { ...UI, picker: 'compact' }, { cols: 56, now: NOW, frame: 0, animate: false })
    const lines = rows.map(lineOf)
    const top = lines.findIndex(l => l.startsWith('╭─ Compact the conversation'))
    expect(top > 0).toBe(true)
    expect(lines[top + 1]).toMatch(/^│ ► compact now +× │$/)
    // the note wrapped whole inside the frame, none of it cut
    const bottom = lines.findIndex((l, i) => i > top && l.startsWith('╰'))
    const note = lines.slice(top + 2, bottom)
    expect(note.length).toBe(2)
    expect(note.map(l => l.slice(2, -2).trim()).join(' ')).toBe('reads the conversation once (~94.0k tokens); a summary stays, the details are gone')
    const button = rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'choose:compact:now')
    expect(button).toMatchObject({ text: '► compact now', color: TITLE_COLOR, press: { kind: 'choose', id: 'compact', value: 'now' } })
    for (const row of rows) expect(rowWidth(row) <= 56, lineOf(row)).toBe(true)
  })

  test('is left out while the window is unknown', () => {
    const line = ctxLine(56, s => {
      s.main.contextPercent = undefined
    })
    expect(line).toBe('')
  })

  test('a short pane gives way from the header in order, never the context', () => {
    // the header: the lines above the first separator
    const head = (rows: number) => {
      const lines = layout(busyTree(), UI, { cols: 56, rows, now: NOW, frame: 0, animate: true }).map(lineOf)
      return lines.slice(0, lines.findIndex(l => l.startsWith('───'))).map(l => l.split(' ')[0])
    }
    expect(head(16)).toEqual(['Agent', '●', 'ctx', '◆', '', 'session', 'all', 'team', 'agents'])
    // the advisor's last call first, then the subagents' row while it is on auto
    expect(head(15)).toEqual(['Agent', '●', 'ctx', '◆', 'session', 'all', 'team', 'agents'])
    // the advisor's last call first, then the team, the weekly limit, the advisor, the session's limit
    expect(head(14)).toEqual(['Agent', '●', 'ctx', '◆', 'session', 'all', 'team'])
    // a choice for new subagents keeps their row, right after the context
    const chosen = layout({ ...busyTree(), choices: { agentEffort: 'low' } }, UI, { cols: 56, rows: 11, now: NOW, frame: 0, animate: true }).map(lineOf)
    expect(chosen.slice(0, chosen.findIndex(l => l.startsWith('───'))).map(l => l.split(' ')[0])).toEqual(['Agent', '●', 'ctx', 'agents'])
    expect(head(13)).toEqual(['Agent', '●', 'ctx', '◆', 'session', 'all'])
    expect(head(12)).toEqual(['Agent', '●', 'ctx', '◆', 'session'])
    expect(head(11)).toEqual(['Agent', '●', 'ctx', 'session'])
    expect(head(10)).toEqual(['Agent', '●', 'ctx'])
  })
})

describe('every time in one color', () => {
  const segs = () => layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: true }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
  const timeLike = /^\s*(\d+h)?\d+(m\d\ds|m|s)( ago)?$|^\s*\d+\.\ds$|^\d\d:\d\d$|^\d+[hd]$/

  test('ages, durations, elapsed times and the log clock are all in the time color', () => {
    const times = segs().filter(s => timeLike.test(s.text))
    expect(times.length > 10).toBe(true)
    for (const t of times) expect(t, `"${t.text}"`).toMatchObject({ color: 'planMode' })
    for (const t of times) expect(t.dim, `"${t.text}" is not dimmed`).toBeUndefined()
  })

  test('the advisor row keeps who in dim and draws the age with its "ago" in the time color', () => {
    const all = segs()
    expect(all.find(s => s.text === '2m ago')).toMatchObject({ color: 'planMode' })
    expect(all.find(s => s.text === '  last: ')).toMatchObject({ dim: true })
    expect(all.find(s => s.text === 'main' && s.dim)).toBeDefined()
    expect(all.find(s => s.text === '4.4s')).toMatchObject({ color: 'planMode' })
  })

  test('a finished agent\'s time is colored as a running one\'s', () => {
    expect(segs().find(s => s.text === '   1m12s')).toMatchObject({ color: 'planMode' })
  })
})

describe('rate limits', () => {
  const segs = (change?: (s: ReturnType<typeof busyTree>) => void) => {
    const s = busyTree()
    change?.(s)
    return layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
  }

  test('the share and its bar are a traffic light; the reset is a time, in the time color', () => {
    const all = segs()
    expect(all.find(x => x.text === 'session')).toMatchObject({ dim: true })
    expect(all.find(x => x.text.trim() === '23%')).toMatchObject({ color: 'success' })
    expect(all.find(x => x.text === '██')).toMatchObject({ color: 'success' })
    expect(all.find(x => x.text === '▎')).toMatchObject({ color: 'success' })
    expect(all.find(x => x.text === '16:24')).toMatchObject({ color: 'planMode' })
    expect(all.find(x => x.text === 'in 2h12m')).toMatchObject({ color: 'planMode' })
    expect(all.find(x => x.text === 'Friday 18:12')).toMatchObject({ color: 'planMode' })
    const high = segs(s => (s.main.limits = [{ kind: 'five_hour', percent: 63 }, { kind: 'seven_day', percent: 91 }]))
    expect(high.find(x => x.text.trim() === '63%')).toMatchObject({ color: 'warning' })
    expect(high.find(x => x.text.trim() === '91%')).toMatchObject({ color: 'error' })
    // under the marks (60% and 90% by default): still green, still yellow
    const under = segs(s => (s.main.limits = [{ kind: 'five_hour', percent: 59 }, { kind: 'seven_day', percent: 89 }]))
    expect(under.find(x => x.text.trim() === '59%')).toMatchObject({ color: 'success' })
    expect(under.find(x => x.text.trim() === '89%')).toMatchObject({ color: 'warning' })
  })

  test('in Japanese, Korean and Chinese the agents’ times still take one column: padded by cells (review of 2026-11-20)', () => {
    for (const lang of ['ja', 'ko', 'zh'] as const) {
      const rows = layout(busyTree(), { ...UI, lang, showFinished: true }, { cols: 72, rows: 60, now: NOW, frame: 0, animate: false })
      const times = rows
        .filter(r => (r.kind === 'text' || r.kind === 'press') && r.agent !== undefined && r.segs.some(x => x.press?.kind === 'agent'))
        .map(r => (r.kind === 'keys' ? '' : (r.segs[r.segs.length - 1]?.text ?? '')))
      expect(times.length > 2, lang).toBe(true)
      expect(new Set(times.map(t => width(t))).size, `${lang}: ${times.join('|')}`).toBe(1)
    }
  })

  test('with little room the word for resets goes first, then the countdown: the day and the time stay longest', () => {
    const all = (cols: number) => draw(cols, undefined, HU).find(l => l.startsWith('összes'))
    expect(all(78)).toMatch(/ újraindul péntek 18:12 · 2n4ó múlva$/)
    expect(all(56)).toMatch(/ péntek 18:12 · 2n4ó múlva$/)
    expect(all(44)).toMatch(/ péntek 18:12$/)
    // in English too: at 44 columns the full day alone, not a short day with the countdown (review of 2026-11-20)
    const en = (cols: number) => draw(cols, undefined, UI).find(l => l.startsWith('all'))
    expect(en(44)).toMatch(/ Friday 18:12$/)
    expect(en(44)).not.toMatch(/Fri 18:12 · in/)
  })

  test('the narrow view names the windows 5h and 7d, as times', () => {
    const narrow = layout(busyTree(), UI, { cols: 36, now: NOW, frame: 0, animate: false })
    const segsN = narrow.flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segsN.find(x => x.text === '5h')).toMatchObject({ color: 'planMode' })
    expect(segsN.find(x => x.text === '7d')).toMatchObject({ color: 'planMode' })
    // narrow: the word `resets` goes, the time and the countdown stay
    expect(narrow.map(lineOf).join('\n')).toMatch(/5h █▍░░░░ 23% +16:24 · in 2h12m/)
    expect(narrow.map(lineOf).join('\n')).toMatch(/7d ██▌░░░ 41% +Friday 18:12 · in 2d4h/)
  })

  test('a limit with no reset time shows its share alone; none at all leaves the rows out', () => {
    const plain = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(plain.some(l => l.startsWith('session'))).toBe(true)
    const noReset = segs(s => (s.main.limits = [{ kind: 'five_hour', percent: 10 }]))
    expect(noReset.some(x => x.text.startsWith('in '))).toBe(false)
    const none = layout({ ...busyTree(), main: { ...busyTree().main, limits: undefined } }, UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(none.some(l => l.startsWith('session') || l.startsWith('all '))).toBe(false)
  })
})

describe('motion', () => {
  const rowsAt = (frame: number, animate = true, change?: (s: ReturnType<typeof busyTree>) => void) => {
    const s = busyTree()
    change?.(s)
    return layout(s, UI, { cols: 56, now: NOW, frame, animate })
  }
  const ctxRow = (rows: ReturnType<typeof rowsAt>) => {
    const row = rows.find(r => r.kind !== 'keys' && r.segs[0]?.text === 'ctx')
    return row && row.kind !== 'keys' ? row.segs : []
  }
  // The bar's running light: its live cell (white on a dark theme, plan 30 §12.1).
  const isLight = (seg: { part?: string; live?: boolean }) => seg.part === 'bar' && seg.live === true
  const lightAt = (segs: { text: string; color?: string; part?: string; live?: boolean }[]) => {
    let at = 0
    for (const seg of segs) {
      if (isLight(seg)) return at
      at += width(seg.text)
    }
    return -1
  }

  test('a light cell runs left to right along a bar of three cells or more, its last part cell too, then starts again at the left, its text unchanged', () => {
    const seen: number[] = []
    for (let f = 0; f < 8; f++) {
      const segs = ctxRow(rowsAt(f))
      expect(segs.map(x => x.text).join('').startsWith('ctx  ☁  ████▊░░░░░ ▾47% ')).toBe(true)
      // one cell lit, a very light cyan (the bar's neon 55% toward white; plan 30 §12.1)
      expect(segs.filter(isLight).map(x => x.color)).toEqual(['#a1f4f9'])
      seen.push(lightAt(segs))
    }
    // four full cells after "ctx  ☁  " (8 cells, where the limit bars start) and the part cell ▊: 8 to 12, then from the left again, never back
    expect(seen).toEqual([8, 9, 10, 11, 12, 8, 9, 10])
    expect(ctxRow(rowsAt(4)).filter(isLight).map(x => x.text)).toEqual(['▊'])
  })

  test('a bar with fewer than three full cells stays still', () => {
    const segs = ctxRow(rowsAt(2, true, s => (s.main.contextPercent = 25)))
    expect(segs.some(isLight)).toBe(false)
  })

  test('a bar of exactly three full cells has its light (review of 2026-11-20)', () => {
    // 35% of ten cells: three full and a part
    const segs = ctxRow(rowsAt(2, true, s => (s.main.contextPercent = 35)))
    expect(segs.filter(isLight).map(x => x.text)).toEqual(['█'])
    // the light never stops on the part cell's place when there is none: 30% is three full cells and no part
    const even = (f: number) => ctxRow(rowsAt(f, true, s => (s.main.contextPercent = 30))).filter(isLight).map(x => x.text)
    for (const f of [0, 1, 2, 3]) expect(even(f), `frame ${f}`).toEqual(['█'])
  })

  test('nothing moves without motion; idle, the bars still shimmer and the light still runs on the tree lines (as the user asked)', () => {
    expect(ctxRow(rowsAt(2, false)).some(x => x.live)).toBe(false)
    expect(hasLiveCell(rowsAt(2, false))).toBe(false)
    const idle = (s: ReturnType<typeof busyTree>) => {
      s.main.isBusy = false
      s.agents = s.agents.map(a => (a.state === 'running' || a.state === 'waiting' ? { ...a, state: 'done' as const } : a))
    }
    expect(ctxRow(rowsAt(2, true, idle)).some(isLight)).toBe(true)
    expect(hasLiveCell(rowsAt(2, true, idle))).toBe(true)
    // the trunk's pulse: the one white cell that is not a bar's light
    const lit = rowsAt(2, true, idle).flatMap(r => (r.kind === 'keys' ? [] : r.segs)).filter(x => x.color === 'whiteBright' && x.part !== 'bar')
    expect(lit).toHaveLength(1)
    // with no bar to shimmer, the moving lines alone keep an idle pane redrawing, at the light's rest too
    const still = (s: ReturnType<typeof busyTree>) => {
      idle(s)
      s.main.contextPercent = 6
      s.main.limits = []
    }
    for (const frame of [0, 1, 2, 30]) expect(hasLiveCell(rowsAt(frame, true, still)), `frame ${frame}`).toBe(true)
    expect(hasLiveCell(rowsAt(2, false, still))).toBe(false)
  })

  test('the limit bars shimmer too: the light a very light shade of their traffic-light color, white on an ANSI theme, the bright twin on a light one (plan 30 §12.1)', () => {
    const high = (s: ReturnType<typeof busyTree>) => {
      s.main.limits = [{ kind: 'five_hour', percent: 63 }, { kind: 'seven_day', percent: 91 }]
    }
    const lights = (theme: 'dark' | 'light' | 'ansi' | undefined) => {
      const s = busyTree()
      high(s)
      const rows = layout(s, UI, { cols: 56, now: NOW, frame: 1, animate: true, ...(theme ? { theme } : {}) })
      return (label: string) => {
        const r = rows.find(x => x.kind !== 'keys' && x.segs[0]?.text === label)
        return (r && r.kind !== 'keys' ? r.segs : []).filter(x => x.live).map(x => x.color)
      }
    }
    for (const theme of [undefined, 'dark'] as const) {
      // the HUD's neon mixed 55% toward white: a very light yellow and a very light red
      expect(lights(theme)('session'), String(theme)).toEqual(['#ffe7a7'])
      expect(lights(theme)('all'), String(theme)).toEqual(['#ffafbd'])
    }
    // an ANSI theme takes named colors only
    expect(lights('ansi')('session')).toEqual(['whiteBright'])
    expect(lights('ansi')('all')).toEqual(['whiteBright'])
    expect(lights('light')('session')).toEqual(['yellowBright'])
    expect(lights('light')('all')).toEqual(['redBright'])
    // 23% of 10 cells is two full cells: no light
    expect(rowsAt(1, true).some(x => x.kind !== 'keys' && x.segs[0]?.text === 'session' && x.segs.some(y => y.live))).toBe(false)
  })

  test('a drawing with no bar of three full cells holds no light, so idle ticks rest', () => {
    const low = (s: ReturnType<typeof busyTree>) => {
      s.main.contextPercent = 6
      s.main.limits = [{ kind: 'five_hour', percent: 3 }]
      s.agents = []
    }
    expect(hasLiveCell(rowsAt(0, true, low))).toBe(false)
  })

  test('main and the trunk are drawn in the light trunk color', () => {
    const rows = rowsAt(0, false)
    const mainRow = rows.find(r => r.kind === 'press' && r.key === 'main')
    expect(mainRow?.kind === 'press' ? mainRow.segs[0] : undefined).toMatchObject({ text: 'main', color: 'cyanBright', bold: true })
    const guides = rows.flatMap(r => (r.kind !== 'keys' && /^[│├└]/.test(r.segs[0]?.text ?? '') ? [r.segs[0]!] : []))
    expect(guides.length > 5).toBe(true)
    for (const g of guides) expect(g, g.text).toMatchObject({ color: 'cyanBright' })
  })

  test('a light runs down the trunk a row a frame, turning into each branch', () => {
    const litRows: string[] = []
    for (let f = 0; f < 5; f++) {
      const rows = rowsAt(f)
      const lit = rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs.filter(x => x.color === 'whiteBright' && x.part !== 'bar')))
      expect(lit.length).toBe(1)
      litRows.push(lit[0]!.text)
    }
    // main's command line, the first branch with its dash, its status and command lines, the next branch
    expect(litRows).toEqual(['│', '├─', '│', '│', '├─'])
  })
})

describe('agent detail lines', () => {
  const at = (cols: number, rows?: number) => layout(busyTree(), UI, { cols, rows, now: NOW, frame: 0, animate: false }).map(lineOf)

  test('a waiting agent shows its status and ctx on one line, its command below', () => {
    const s = busyTree()
    s.agents = s.agents.map(a => (a.id === 'w1' ? { ...a, activity: 'Bash cargo build', tokens: 40_000, window: 200_000 } : a))
    const text = layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf).join('\n')
    expect(text).toMatch(/│ {4}general-purpose · waiting +ctx ☀  █░░░░ 20%\n│ {4}Bash cargo build/)
  })

  test('the wide view keeps tokens and cost on the status line', () => {
    expect(at(78).join('\n')).toMatch(/│ {4}Explore +▁▂▃▆▇█  21k  ≈\$0\.04  ctx ☀  █▎░░░░░ 18%\n│ {4}Grep src\/auth\/\*\*/)
  })

  test('a short pane drops the command lines before the status lines', () => {
    const full = at(56).join('\n')
    expect(full).toContain('Grep src/auth/**')
    const tighter = at(56, 23).join('\n')
    expect(tighter).not.toContain('Grep src/auth/**')
    expect(tighter).toMatch(/│ {4}Explore +ctx ☀ /)
  })
})

describe('an empty pane', () => {
  test('says only that there are no subagents yet', () => {
    for (const cols of [36, 56, 78]) {
      const text = layout(emptyTree(NOW), UI, { cols, now: NOW, frame: 0, animate: false }).map(lineOf).join('\n')
      expect(text).toContain('   No subagents yet.')
      expect(text).not.toContain('shows up here live')
    }
  })
})

describe('the advisor block', () => {
  const at = (cols: number, change?: (s: ReturnType<typeof busyTree>) => void) => {
    const s = busyTree()
    change?.(s)
    return layout(s, UI, { cols, now: NOW, frame: 0, animate: false }).map(lineOf)
  }

  test('the wide view adds this turn, the longest and the total length', () => {
    const text = at(78).join('\n')
    expect(text).toContain('3 calls · main 2 · agents 1 · this turn 3')
    expect(text).toContain('avg 4.4s · max 5.2s · total 13s')
  })

  test('the narrow view keeps the name, the count and the timings short', () => {
    const text = at(36).join('\n')
    expect(text).toMatch(/◆ ▾Fable 5\.2 +3 calls/)
    expect(text).toMatch(/ {2}2m ago · 4\.1s +avg 4\.4s/)
  })

  test('says "on" while no source names the model, and "no calls yet" before the first call', () => {
    expect(at(56, s => (s.advisor.model = undefined))[4]).toMatch(/^◆ ▾advisor · on +3 calls/)
    const quiet = at(56, s => (s.advisor = { model: 'claude-fable-5-2', total: 0, calls: [] }))
    expect(quiet[4]).toMatch(/^◆ ▾Fable 5\.2 advisor +no calls yet$/)
    expect(quiet.join('\n')).not.toContain('  last: ')
  })

  test('shows "off" when it is switched off, with the calls made before', () => {
    const lines = at(56, s => (s.advisor = { ...s.advisor, model: undefined, off: true }))
    expect(lines[4]).toMatch(/^◆ ▾advisor · off +3 calls before$/)
    expect(lines.join('\n')).not.toContain('  last: ')
  })

  test('neither named nor called, it shows off, with the sign to turn it on, and gives way first', () => {
    expect(at(56, s => (s.advisor = { total: 0, calls: [] }))[4]).toBe('◆ ▾advisor · off')
    const short = layout({ ...busyTree(), advisor: { total: 0, calls: [] } }, UI, { cols: 56, rows: 14, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(short.some(l => l.startsWith('◆ '))).toBe(false)
  })

  test('the environment turning it off leaves no sign', () => {
    expect(at(56, s => {
      s.advisor = { ...s.advisor, model: undefined, off: true }
      s.choices = { ...s.choices, advisorLocked: true }
    })[4]).toMatch(/^◆ advisor · off/)
  })

  test('an agent that asked the advisor carries a ◆ with the count', () => {
    expect(at(56).join('\n')).toMatch(/├─ . Find auth handlers ◆1 +✎ ▾Haiku 5\.5/)
  })
})

describe('a limit past its reset', () => {
  test('says it resets now until a response brings the new window', () => {
    const s = busyTree()
    s.main.limits = [{ kind: 'five_hour', percent: 97, resetsAt: new Date(NOW - 60_000).toISOString() }]
    const line = layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf).find(l => l.startsWith('session')) ?? ''
    expect(line).toMatch(/^session .* 97% +resets now$/)
  })
})

describe('remembered limits', () => {
  test('are drawn with ~ until a response confirms them', () => {
    const s = busyTree()
    s.main.limitsEstimated = true
    const line = layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf).find(l => l.startsWith('session')) ?? ''
    expect(line).toMatch(/^session ██▎░+ +~23% +resets 16:24 · in 2h12m$/)
  })
})

describe('the language sign and its panel', () => {
  const rowsOf = (ui: TreeUi, cols = 56, rows?: number) => layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs : [])

  test('the title row ends in ▾ and the language code, which open the language panel', () => {
    const title = segsOf(rowsOf(UI)[0])
    const sign = title.filter(s => s.press !== undefined)
    expect(sign.map(s => s.text).join('')).toBe('▾en')
    expect(sign[0]).toMatchObject({ color: 'cyan', key: 'picker:lang', press: { kind: 'picker', id: 'lang' } })
    expect(sign[1]).toMatchObject({ key: 'picker:lang' })
    expect(lineOf(rowsOf(HU)[0]!).endsWith('▾hu')).toBe(true)
    expect(lineOf(rowsOf(UI, 36)[0]!)).toBe(`Agent Tree // Forge${' '.repeat(14)}▾en`)
  })

  test('the panel opens right under the header, framed, its title in the top edge', () => {
    const lines = rowsOf({ ...UI, picker: 'lang' }).map(lineOf)
    const top = lines.findIndex(l => l.startsWith('╭─ '))
    expect(top).toBe(12)
    expect(lines[top - 1]).toMatch(/^agents  model: ▾auto   effort: ▾auto$/)
    expect(lines[top]).toBe(`╭─ Choose language ${'─'.repeat(36)}╮`)
    expect(lines[top + 1]).toBe('│ English   Magyar   Čeština   Dansk   Deutsch         │')
    // the twelve wrap over lines of their own; × ends the last, the frame closes under it
    const bottom = lines.findIndex((l, i) => i > top && l.startsWith('╰'))
    expect(lines[bottom - 1]?.endsWith('× │')).toBe(true)
    expect(lines[bottom]).toBe(`╰${'─'.repeat(54)}╯`)
    expect(lines[bottom + 1]?.startsWith('───')).toBe(true)
    // cells, not characters: 日本語 takes six
    for (const l of lines.slice(top, bottom + 1)) expect(width(l), l).toBe(56)
  })

  test('the chosen language is colored; each option and × can be pressed', () => {
    const rows = rowsOf({ ...UI, picker: 'lang' })
    const segs = rows.flatMap(segsOf)
    expect(segs.find(s => s.text === 'English')).toMatchObject({ color: PICKED_COLOR, bold: true, press: { kind: 'choose', id: 'lang', value: 'en' }, key: 'choose:lang:en' })
    const magyar = segs.find(s => s.text === 'Magyar')
    expect(magyar).toMatchObject({ press: { kind: 'choose', id: 'lang', value: 'hu' }, key: 'choose:lang:hu' })
    expect(magyar?.color).toBeUndefined()
    expect(segs.find(s => s.text === '×')).toMatchObject({ press: { kind: 'close' }, key: 'close:lang' })
    const hu = rowsOf({ ...HU, picker: 'lang' }).flatMap(segsOf)
    expect(hu.find(s => s.text === 'Válassz nyelvet')).toBeDefined()
    expect(hu.find(s => s.text === 'Magyar')).toMatchObject({ color: PICKED_COLOR, bold: true })
  })

  test('options wrap onto as many lines as they need; × ends the last line, or takes one of its own', () => {
    const efforts = ['low', 'medium', 'high', 'xhigh', 'max'].map(v => ({ value: v, label: v }))
    const lines = frameRows('lang', 'Choose effort', efforts, 'high', 36).map(lineOf)
    expect(lines).toEqual([
      `╭─ Choose effort ${'─'.repeat(18)}╮`,
      `│ low   medium   high   xhigh${' '.repeat(5)} │`,
      `│ max${' '.repeat(28)}× │`,
      `╰${'─'.repeat(34)}╯`,
    ])
    const full = frameRows('lang', 'Pick', [{ value: 'x', label: 'x'.repeat(31) }], undefined, 36).map(lineOf)
    expect(full[1]).toBe(`│ ${'x'.repeat(31)}  │`)
    expect(full[2]).toBe(`│ ${' '.repeat(31)}× │`)
    for (const line of [...lines, ...full]) expect(line.length).toBe(36)
  })

  test('a short pane makes room for the open panel from the tree and the header, never the title', () => {
    const lines = rowsOf({ ...UI, picker: 'lang' }, 56, 10).map(lineOf)
    expect(lines.length <= 10).toBe(true)
    expect(lines[0]?.startsWith('Agent Tree // Forge')).toBe(true)
    expect(lines[1]?.startsWith('● ▾Opus 5.5')).toBe(true)
    expect(lines[2]?.startsWith('ctx ')).toBe(true)
    expect(lines.some(l => l.startsWith('╭─ Choose language'))).toBe(true)
    expect(lines.some(l => l.startsWith('╰'))).toBe(true)
  })

  test('the help view has no panel, and explains the sign', () => {
    const text = rowsOf({ ...UI, picker: 'lang', view: 'help' }).map(lineOf).join('\n')
    expect(text).not.toContain('Choose language')
    expect(text).toContain("▾en  the pane's language; press to change")
  })
})

describe('in Hungarian', () => {
  const lines = draw(56, undefined, HU)
  const text = lines.join('\n')

  test('the header speaks Hungarian; model names, effort and the signs stay as they are', () => {
    expect(lines[2]).toContain('● ▾Opus 5.5 · ▾high')
    // the limit labels are wider in Hungarian ("munkamenet"): the bar starts where theirs do, "előző kör" gives way
    expect(lines[3]).toBe('ctx     ☁  ████▊░░░░░ ▾47%        94.0k / 200k  ▲ +23.7k')
    expect(lines[4]).toMatch(/^◆ ▾Fable 5\.2 advisor +3 hívás · main 2 · agentek 1$/)
    expect(lines[5]).toMatch(/^ {2}utolsó: main · 2p ezelőtt · 4,1mp +átl\. 4,4mp$/)
    expect(lines[7]).toMatch(/^munkamenet ██▎░+ +23% +újraindul 16:24 · 2ó12p múlva$/)
    // `összes`: the window counts every model's use; the day by its full name (the user's words)
    expect(lines[8]).toMatch(/^összes {5}████▏░+ +41% +péntek 18:12 · 2n4ó múlva$/)
    expect(lines[10]?.trimEnd()).toBe('csapat  Opus × 2  Haiku × 5  Sonnet × 2  ◆ × 3')
  })

  test('the tree, the log and the keys too', () => {
    expect(text).toMatch(/Find auth handlers ◆1 +✎ ▾Haiku 5\.5 · low +38mp/)
    expect(text).toContain('general-purpose · vár')
    expect(text).toContain('reviewer · hibával leállt')
    expect(text).toContain('└─ + 3 befejezett')
    expect(text).toMatch(/advisor {10}hívta: main +4,1mp/)
    expect(text).toMatch(/Run test suite +kész · 14 eszköz +1p12mp/)
    // where all five do not fit with their labels, the keys break into two rows, every label kept (plan 32 §15)
    expect(lines.slice(-2)).toEqual(['f: befejezett  l: napló  t: optimalizálás', 'o: beállítások  h: súgó'])
  })

  test('a log entry an older version wrote keeps its own text', () => {
    expect(text).toContain('spawned · Haiku 5.5')
  })

  test('the empty pane and the narrow limits', () => {
    expect(layout(emptyTree(NOW), HU, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf).join('\n')).toContain('   Még nincs subagent.')
    expect(draw(36, undefined, HU).join('\n')).toMatch(/5ó █▍░░░░ 23% +16:24 · 2ó12p múlva/)
  })

  test('every time, its word included, is in the time color', () => {
    const segs = layout(busyTree(), HU, { cols: 78, now: NOW, frame: 0, animate: true }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    const huTime = /^\s*(\d+ó)?\d+(p\d\dmp|p|mp)( ezelőtt)?$|^\s*\d+,\dmp$|^\d\d:\d\d$|^(\d+n)?\d+[óp]\d*p? múlva$|^P \d\d:\d\d$/
    const times = segs.filter(s => huTime.test(s.text))
    expect(times.length > 10).toBe(true)
    for (const t of times) expect(t, `"${t.text}"`).toMatchObject({ color: 'planMode' })
  })
})

describe('the session model and effort', () => {
  const segsOf = (change?: (s: ReturnType<typeof busyTree>) => void, ui: TreeUi = UI) => {
    const s = busyTree()
    change?.(s)
    const row = layout(s, ui, { cols: 56, now: NOW, frame: 0, animate: false })[2]
    return row && row.kind !== 'keys' ? row.segs : []
  }
  const line = (change?: (s: ReturnType<typeof busyTree>) => void) => segsOf(change).map(x => x.text).join('')

  test('the model and the effort are each led by a ▾ that opens their panel, as the language sign is', () => {
    const segs = segsOf()
    expect(line()).toMatch(/^● ▾Opus 5\.5 · ▾high +≈\$1\.84$/)
    expect(segs.find(x => x.text === 'Opus 5.5')).toMatchObject({ key: 'picker:model', press: { kind: 'picker', id: 'model' }, bold: true })
    expect(segs.filter(x => x.text === '▾').map(x => [x.key, x.color])).toEqual([
      ['picker:model', 'cyan'],
      ['picker:effort', 'cyan'],
    ])
    expect(segs.find(x => x.text === 'high')).toMatchObject({ key: 'picker:effort', press: { kind: 'picker', id: 'effort' } })
  })

  test('a switch the pane asked for shows pending until it has taken effect', () => {
    expect(line(s => (s.choices = { ...s.choices, pendingModel: 'sonnet[1m]' }))).toMatch(/^● ▾Opus 5\.5 → Sonnet 1M · ▾high/)
    expect(line(s => (s.choices = { ...s.choices, pendingEffort: 'medium' }))).toMatch(/^● ▾Opus 5\.5 · ▾high → med/)
  })

  test('a model a policy locks has no ▾; an unknown effort still opens its panel', () => {
    expect(line(s => (s.choices = { ...s.choices, modelLocked: true }))).toMatch(/^● Opus 5\.5 · ▾high/)
    const unknown = segsOf(s => (s.main.effort = undefined))
    expect(unknown.find(x => x.text === 'effort')).toMatchObject({ dim: true, key: 'picker:effort' })
  })

  test('the model panel offers what /model offers, the model in use colored, and says it becomes the default', () => {
    const lines = draw(56, undefined, { ...UI, picker: 'model' })
    const top = lines.findIndex(l => l.startsWith('╭─ Session model '))
    expect(top).toBe(12)
    const panel = lines.slice(top, lines.findIndex((l, i) => i > top && l.startsWith('╰')) + 1)
    expect(panel.join('\n')).toMatch(/Default {3}Sonnet {3}Opus {3}Haiku {3}Fable/)
    expect(panel.join('\n')).toMatch(/Sonnet 1M {3}Opus 1M {3}Fable 1M {3}Opus Plan/)
    expect(panel[panel.length - 2]).toBe(`│ also saved as the default for new sessions${' '.repeat(10)} │`)
    for (const l of panel) expect(l.length).toBe(56)
    const segs = layout(busyTree(), { ...UI, picker: 'model' }, { cols: 56, now: NOW, frame: 0, animate: false }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segs.find(x => x.text === 'Opus')).toMatchObject({ color: PICKED_COLOR, bold: true, key: 'choose:model:opus', press: { kind: 'choose', id: 'model', value: 'opus' } })
    expect(segs.find(x => x.text === 'Sonnet 1M')).toMatchObject({ key: 'choose:model:sonnet[1m]' })
    expect(segs.find(x => x.text === 'Sonnet 1M')?.color).toBeUndefined()
  })

  test('the effort panel offers the five levels, the one in use colored', () => {
    const lines = draw(56, undefined, { ...UI, picker: 'effort' })
    const top = lines.findIndex(l => l.startsWith('╭─ Session effort '))
    expect(lines[top + 1]).toBe(`│ low   medium   high   xhigh   max${' '.repeat(18)}× │`)
    const segs = layout(busyTree(), { ...UI, picker: 'effort' }, { cols: 56, now: NOW, frame: 0, animate: false }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segs.find(x => x.text === 'high' && x.key === 'choose:effort:high')).toMatchObject({ color: PICKED_COLOR, bold: true })
  })

  test('in the smallest pane the biggest panel fits: the tree gives it room, the title, model and context stay', () => {
    for (const ui of [{ ...UI, picker: 'model' as const }, { ...HU, picker: 'model' as const }]) {
      const lines = draw(36, 10, ui)
      expect(lines.length <= 10).toBe(true)
      expect(lines[0]?.startsWith('Agent Tree // Forge')).toBe(true)
      expect(lines[1]?.startsWith('● ▾Opus 5.5')).toBe(true)
      expect(lines[2]?.startsWith('ctx ')).toBe(true)
      expect(lines[3]?.startsWith('╭─ ')).toBe(true)
      expect(lines[lines.length - 1]?.startsWith('╰')).toBe(true)
    }
  })

  test('names the /model aliases and reads a model id as one', () => {
    const w = wordsFor('en')
    expect(['default', 'opus', 'sonnet[1m]', 'opusplan', 'best', 'mystery'].map(a => modelChoiceLabel(a, w))).toEqual(['Default', 'Opus', 'Sonnet 1M', 'Opus Plan', 'Best', 'mystery'])
    expect(modelChoiceLabel('default', wordsFor('hu'))).toBe('Alapértelmezett')
    expect([aliasOf('claude-opus-5-5'), aliasOf('claude-sonnet-5-5[1m]'), aliasOf(undefined), aliasOf('gpt-x')]).toEqual(['opus', 'sonnet[1m]', undefined, undefined])
  })
})

describe('a pending switch', () => {
  test('fits every width in every language', () => {
    for (const cols of [36, 44, 56, 72, 120]) {
      // every language, not English and Hungarian only (review of 2026-11-20)
      for (const ui of ALL_LANGS) {
        const s = busyTree()
        s.choices = { ...s.choices, pendingModel: 'sonnet[1m]', pendingEffort: 'medium', pendingAdvisor: 'opus' }
        for (const row of layout(s, ui, { cols, now: NOW, frame: 0, animate: false })) {
          expect(rowWidth(row) <= cols, `${cols}: ${lineOf(row)}`).toBe(true)
        }
      }
    }
  })
})

describe('the advisor and new subagents', () => {
  const rowsOf = (change?: (s: ReturnType<typeof busyTree>) => void, cols = 56, ui: TreeUi = UI) => {
    const s = busyTree()
    change?.(s)
    return layout(s, ui, { cols, now: NOW, frame: 0, animate: false })
  }
  const segs = (rows: Row[]) => rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs))

  test('the advisor row is led by a ▾ that opens its panel; a pending switch shows', () => {
    const rows = rowsOf()
    expect(segs(rows).find(x => x.text === 'Fable 5.2')).toMatchObject({ key: 'picker:advisor', press: { kind: 'picker', id: 'advisor' } })
    expect(lineOf(rowsOf(s => (s.choices = { ...s.choices, pendingAdvisor: 'off' }))[4]!)).toMatch(/^◆ ▾Fable 5\.2 → Off advisor/)
  })

  test('the advisor panel offers Fable, Opus, Sonnet and Off, the one in use colored', () => {
    const rows = rowsOf(undefined, 56, { ...UI, picker: 'advisor' })
    const lines = rows.map(lineOf)
    const top = lines.findIndex(l => l.startsWith('╭─ Advisor '))
    expect(lines[top + 1]).toMatch(/^│ Fable {3}Opus {3}Sonnet {3}Off +× │$/)
    expect(segs(rows).find(x => x.key === 'choose:advisor:fable')).toMatchObject({ color: PICKED_COLOR, bold: true })
    const off = rowsOf(s => (s.advisor = { ...s.advisor, model: undefined, off: true }), 56, { ...UI, picker: 'advisor' })
    expect(segs(off).find(x => x.key === 'choose:advisor:off')).toMatchObject({ color: PICKED_COLOR })
  })

  test('the subagents row: auto, a choice, the narrow view, a model the environment forces', () => {
    expect(rowsOf().map(lineOf)[11]).toBe('agents  model: ▾auto   effort: ▾auto')
    const chosen = rowsOf(s => (s.choices = { ...s.choices, agentModel: 'haiku', agentEffort: 'low' }))
    expect(lineOf(chosen[11]!)).toBe('agents  model: ▾Haiku   effort: ▾low')
    expect(segs(chosen).find(x => x.text === 'Haiku')).toMatchObject({ bold: true, key: 'picker:agentModel', color: 'success' })
    expect(rowsOf(undefined, 36).map(lineOf)).toContain('agents ▾auto · ▾auto')
    const forced = rowsOf(s => (s.choices = { ...s.choices, agentModelForced: 'haiku' }))
    expect(lineOf(forced[11]!)).toMatch(/^agents {2}model: Haiku (5\.5 )?\(env\) {3}effort: ▾auto$/)
    expect(segs(forced).some(x => x.key === 'picker:agentModel')).toBe(false)
  })

  test('in Hungarian', () => {
    expect(rowsOf(undefined, 56, HU).map(lineOf)[11]).toBe('agentek  modell: ▾auto   effort: ▾auto')
  })

  test('the subagent panels: auto first, then the families /model offers, or the levels; each says it is for this session', () => {
    const model = rowsOf(undefined, 56, { ...UI, picker: 'agentModel' }).map(lineOf)
    const top = model.findIndex(l => l.startsWith('╭─ Model for new subagents '))
    expect(model[top + 1]).toMatch(/^│ auto {3}Sonnet {3}Opus {3}Haiku {3}Fable +× │$/)
    expect(model[top + 2]).toMatch(/^│ this session only, even over Claude's own pick +│$/)
    const effort = rowsOf(undefined, 56, { ...UI, picker: 'agentEffort' }).map(lineOf)
    const etop = effort.findIndex(l => l.startsWith('╭─ Effort for new subagents '))
    expect(effort[etop + 1]).toMatch(/^│ auto {3}low {3}medium {3}high {3}xhigh {3}max +× │$/)
    expect(segs(rowsOf(undefined, 56, { ...UI, picker: 'agentEffort' })).find(x => x.key === 'choose:agentEffort:auto')).toMatchObject({ color: PICKED_COLOR })
  })
})

describe('a running subagent', () => {
  const rowsOf = (change?: (s: ReturnType<typeof busyTree>) => void, cols = 56, ui: TreeUi = UI) => {
    const s = busyTree()
    change?.(s)
    return layout(s, ui, { cols, now: NOW, frame: 0, animate: false })
  }
  const agentRow = (rows: Row[], name: string) => rows.find(r => r.kind !== 'keys' && lineOf(r).includes(name))!

  test("an agent at work: ✎ opens its message panel, its model its model panel; the rest of its row, the gap included, its transcript", () => {
    const row = agentRow(rowsOf(), 'Find auth handlers')
    expect(row.kind).toBe('text')
    const segs = row.kind === 'keys' ? [] : row.segs
    const envelope = segs.findIndex(x => x.key === 'compose:a1')
    expect(envelope > 0).toBe(true)
    for (const seg of segs.slice(0, envelope)) expect(seg, `"${seg.text}"`).toMatchObject({ key: 'agent:a1', press: { kind: 'agent', id: 'a1' } })
    expect(segs[envelope]).toMatchObject({ text: '✎ ', press: { kind: 'compose', agentId: 'a1' } })
    expect(segs.filter(x => x.text === '▾').map(x => x.key)).toEqual(['picker:runModel:a1'])
    expect(segs.find(x => x.text === 'Haiku 5.5')).toMatchObject({ press: { kind: 'picker', id: 'runModel', agentId: 'a1' } })
    expect(segs.find(x => x.text === 'low')?.press).toBeUndefined()
  })

  test('a finished agent has ✎ (a message resumes it) but no model sign', () => {
    const row = agentRow(rowsOf(), 'Run test suite')
    const segs = row.kind === 'keys' ? [] : row.segs
    expect(segs.some(x => x.key === 'compose:t1')).toBe(true)
    expect(lineOf(row)).not.toContain('▾')
  })

  test('a switch shows its target until a request has gone with it', () => {
    const line = lineOf(agentRow(rowsOf(s => (s.choices = { ...s.choices, runModels: { a1: 'sonnet' } })), 'Find auth handlers'))
    expect(line).toMatch(/Find auth handlers ◆1 +✎ ▾→Sonnet · low +38s$/)
    const landed = lineOf(agentRow(rowsOf(s => {
      s.choices = { ...s.choices, runModels: { a1: 'sonnet' } }
      s.agents = s.agents.map(a => (a.id === 'a1' ? { ...a, model: 'claude-sonnet-5-5' } : a))
    }), 'Find auth handlers'))
    expect(landed).toMatch(/Find auth handlers ◆1 +✎ ▾Sonnet 5\.5 · low +38s$/)
  })

  test("its panel: the agent's name in the title, auto first, what it runs on now colored, the cost said", () => {
    const rows = rowsOf(s => (s.choices = { ...s.choices, runModels: { a1: 'opus' } }), 56, { ...UI, picker: 'runModel', pickerFor: 'a1' })
    const lines = rows.map(lineOf)
    const top = lines.findIndex(l => l.startsWith('╭─ Find auth handlers · model '))
    expect(lines[top + 1]).toMatch(/^│ auto {3}Sonnet {3}Opus {3}Haiku {3}Fable +× │$/)
    expect(lines[top + 2]).toMatch(/^│ from its next request; context re-read at new price +│$/)
    expect(rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'choose:runModel:opus')).toMatchObject({ color: PICKED_COLOR })
    expect(rowsOf(undefined, 56, { ...HU, picker: 'runModel', pickerFor: 'a1' }).map(lineOf).join('\n')).toContain('következő kéréstől; kontextus új áron újraolvasva')
  })

  test('the narrow view keeps the sign, the times in one column', () => {
    const lines = rowsOf(undefined, 36).map(lineOf).filter(l => /^├─ |^└─ /.test(l) && !l.includes('finished'))
    expect(lines.join('\n')).toMatch(/Find auth h\S*… ◆1 ✎▾H5\.5 lo +38s/)
    expect(new Set(lines.map(l => l.trimEnd().length)).size).toBe(1)
  })
})

describe('a message to a subagent', () => {
  const rowsOf = (ui: TreeUi, cols = 56, rows?: number, draft?: string) =>
    layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false, ...(draft ? { draft } : {}) })
  const segsOf = (rows: Row[]) => rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs))

  test('its panel opens at the foot of the pane, in the keys\' place: the title, effort and its levels, the field', () => {
    const rows = rowsOf({ ...UI, compose: 'a1' })
    const lines = rows.map(lineOf)
    const top = lines.findIndex(l => l.startsWith('╭─ ✎ Message to Find auth handlers '))
    expect(top > 0).toBe(true)
    // nothing under it but the panel: no keys row; a separator parts it from the log above
    expect(lines.slice(top)).toHaveLength(6)
    expect(lines[top - 1]).toBe('─'.repeat(56))
    expect(lines[top - 2]).toMatch(/^\d\d:\d\d /)
    expect(lines[top + 1]).toMatch(/^│ effort: auto {3}low {3}medium {3}high {3}xhigh {3}max +× │$/)
    // the hint in the bottom edge, in the frame's color, not bold as the title is
    expect(lines[top + 2]).toMatch(/^╰─ Type your message below ─+╯$/)
    // under the frame the field, the pane's width, three lines, its label before it: the engine sizes
    // a focused field to the pane's whole width, and only a field of several lines scrolls and takes Up and Down
    expect(rows[top + 3]).toMatchObject({ kind: 'input', key: 'message:a1', agentId: 'a1', label: 'message', lines: 3, room: 47 })
    expect(lines[top + 3]).toBe(`message: ${' '.repeat(47)}`)
    expect(rows[top + 4]).toMatchObject({ kind: 'text', covered: true })
    expect(rows[top + 5]).toMatchObject({ kind: 'text', covered: true })
    // the label is five cells or more: the engine's "shift+⏎ new line" stays off in the default 56 columns
    for (const l of LANGS) expect(width(wordsFor(l.code).messageLabel) >= 5, l.code).toBe(true)
    // the key the focus is moved onto when the panel opens is the field's own
    expect(fieldKey('a1')).toBe('message:a1')
    expect(rows[top + 3]).not.toHaveProperty('hint')
    const bottom = rows[top + 2]
    const hint = (bottom?.kind === 'keys' ? [] : bottom?.segs ?? []).find(x => x.text.startsWith('Type your'))
    expect(hint).toMatchObject({ color: TITLE_COLOR })
    expect(hint?.dim).toBeUndefined()
    expect(hint?.bold).toBeUndefined()
    // in Hungarian, as the user worded it
    const hu = rowsOf({ ...HU, compose: 'a1' })
    expect(hu.map(lineOf).join('\n')).toMatch(/╰─ Írd be alább az üzenetet ─+╯/)
    expect(hu.find(r => r.kind === 'input')).toMatchObject({ kind: 'input', label: 'üzenet', lines: 3, room: 48 })
    // a narrow pane cuts the hint, the edge still closing
    const narrow = rowsOf({ ...HU, compose: 'a1' }, 36).map(lineOf)
    expect(narrow.at(-4)).toMatch(/^╰─ Írd be alább az üzenetet ─+╯$/)
    expect(lines.join('\n')).not.toContain('help')
    for (const row of rows) expect(rowWidth(row) <= 56, lineOf(row)).toBe(true)
    // the tree and the header stay above it
    expect(lines.join('\n')).toContain('Find auth handlers ◆1')
    expect(lines[0]?.startsWith('Agent Tree // Forge')).toBe(true)
  })

  test('auto is colored until an effort is chosen; the agent\'s pin shows; each level and × can be pressed', () => {
    const segs = segsOf(rowsOf({ ...UI, compose: 'a1' }))
    expect(segs.find(x => x.key === 'choose:msgEffort:auto')).toMatchObject({ color: PICKED_COLOR, press: { kind: 'choose', id: 'msgEffort', value: 'auto' } })
    expect(segs.find(x => x.key === 'choose:msgEffort:max')).toMatchObject({ press: { kind: 'choose', id: 'msgEffort', value: 'max' } })
    expect(segs.find(x => x.key === 'choose:msgEffort:max')?.color).not.toBe(PICKED_COLOR)
    expect(segs.find(x => x.key === 'close:msgEffort')).toMatchObject({ press: { kind: 'close' } })
    const chosen = segsOf(rowsOf({ ...UI, compose: 'a1', composeEffort: 'max' }))
    expect(chosen.find(x => x.key === 'choose:msgEffort:max')).toMatchObject({ color: PICKED_COLOR })
    const s = busyTree()
    s.choices = { ...s.choices, pins: { a1: 'high' } }
    const pinned = layout(s, { ...UI, compose: 'a1' }, { cols: 56, now: NOW, frame: 0, animate: false })
    expect(segsOf(pinned).find(x => x.key === 'choose:msgEffort:high')).toMatchObject({ color: PICKED_COLOR })
  })

  test('docked, it sits at the pane\'s very foot: the log, a separator, blank rows, the panel', () => {
    for (const rows of [44, 24]) {
      const lines = rowsOf({ ...UI, compose: 'a1' }, 56, rows).map(lineOf)
      expect(lines, `${rows} rows`).toHaveLength(rows)
      // the field's lines are the last rows, the frame's bottom edge right above them
      expect(lines[rows - 4]?.startsWith('╰')).toBe(true)
      const top = lines.findIndex(l => l.startsWith('╭─ ✎'))
      expect(top).toBe(rows - 6)
      // the separator closes what is above (the log, or the tree where the log has no room), then blank rows
      const parting = lines.slice(0, top).lastIndexOf('─'.repeat(56))
      expect(lines[parting - 1]?.trim()).not.toBe('')
      for (const blank of lines.slice(parting + 1, top)) expect(blank.trim()).toBe('')
      if (rows === 44) {
        expect(lines[parting - 1]).toMatch(/^\d\d:\d\d /)
        expect(top - parting - 1 > 0, 'room to spare at 44 rows').toBe(true)
      }
    }
    // the same with the placement named, as the pane gives it
    const docked = layout(busyTree(), { ...UI, compose: 'a1' }, { cols: 56, rows: 40, placement: 'dock', now: NOW, frame: 0, animate: false })
    expect(docked).toHaveLength(40)
  })

  test('inline the frame fits the tree: no blank rows, the separator still parts it from the log', () => {
    const lines = layout(busyTree(), { ...UI, compose: 'a1' }, { cols: 56, rows: 44, placement: 'inline', now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(lines.length < 44).toBe(true)
    const top = lines.findIndex(l => l.startsWith('╭─ ✎'))
    expect(lines[top - 1]).toBe('─'.repeat(56))
    expect(lines[top - 2]).toMatch(/^\d\d:\d\d /)
  })

  test('to a finished agent the panel is the same: no note (the user\'s request)', () => {
    const lines = rowsOf({ ...UI, compose: 't1' }).map(lineOf)
    const top = lines.findIndex(l => l.startsWith('╭─ ✎ Message to Run test suite '))
    expect(top > 0).toBe(true)
    expect(lines[top + 2]).toMatch(/^╰─ Type your message below ─+╯$/)
    expect(lines.join('\n')).not.toContain('resumes')
  })

  test('the field starts from the draft', () => {
    const field = rowsOf({ ...UI, compose: 'a1' }, 56, undefined, 'look in lib/ too').find(r => r.kind === 'input')
    expect(field).toMatchObject({ value: 'look in lib/ too' })
    expect(rowsOf({ ...UI, compose: 'a1' }).find(r => r.kind === 'input')).not.toHaveProperty('value')
  })

  test('in a short pane the tree and the log make room; the title, model and context stay; the field two lines at least', () => {
    for (const [cols, rows] of [[36, 10], [56, 12], [56, 16]] as const) {
      const drawn = rowsOf({ ...UI, compose: 't1' }, cols, rows)
      const lines = drawn.map(lineOf)
      expect((drawn.find(r => r.kind === 'input') as { lines?: number } | undefined)?.lines ?? 0, `${cols} × ${rows}`).toBeGreaterThanOrEqual(2)
      expect(lines.length <= rows, `${cols} × ${rows}: ${lines.length}`).toBe(true)
      expect(lines[0]?.startsWith('Agent Tree // Forge')).toBe(true)
      expect(lines.some(l => l.startsWith('ctx '))).toBe(true)
      expect(lines.some(l => l.startsWith('╭─ ✎'))).toBe(true)
    }
  })

  test('every agent row leads its model with ✎, finished ones too; in Hungarian the panel speaks Hungarian', () => {
    const lines = rowsOf(UI).map(lineOf).filter(l => /^[├└]─ /.test(l) && !l.includes('finished'))
    for (const line of lines) expect(line, line).toContain('✎')
    const hu = rowsOf({ ...HU, compose: 't1' }).map(lineOf).join('\n')
    expect(hu).toContain('╭─ ✎ Üzenet: Run test suite')
    expect(hu).not.toContain('újraindítja')
  })

  test('the help view explains the sign', () => {
    expect(layout(busyTree(), { ...UI, view: 'help' }, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf).join('\n')).toMatch(/✎ +message an agent; a finished one resumes/)
  })
})

describe('the further languages', () => {
  test('the language panel offers them all, each in its own name, and fits the narrowest pane', () => {
    // Croatian (`Hrvatski`) by its own name among the Latin-script ones (plan 19 §12): 24 in all
    expect(LANGS.map(l => l.code)).toEqual(['en', 'hu', 'cs', 'da', 'de', 'es', 'fr', 'hr', 'it', 'nl', 'no', 'pl', 'pt', 'ro', 'sk', 'sl', 'sr', 'fi', 'sv', 'tr', 'el', 'ja', 'ko', 'zh'])
    for (const cols of [36, 56]) {
      const rows = layout(busyTree(), { ...UI, picker: 'lang' }, { cols, now: NOW, frame: 0, animate: false })
      const text = rows.map(lineOf).join('\n')
      for (const l of LANGS) expect(text, l.name).toContain(l.name)
      for (const row of rows) expect(rowWidth(row) <= cols, lineOf(row)).toBe(true)
    }
  })

  test('each speaks in its sign and its words', () => {
    for (const l of LANGS) {
      const lines = draw(56, undefined, { ...UI, lang: l.code })
      expect(lines[0]?.endsWith(`▾${l.code}`), l.code).toBe(true)
      expect(lines[0]?.startsWith('Agent Tree // Forge'), l.code).toBe(true)
    }
    expect(draw(56, undefined, { ...UI, lang: 'de' }).join('\n')).toContain('Team  Opus × 2')
    expect(draw(56, undefined, { ...UI, lang: 'ja' }).join('\n')).toContain('チーム  Opus × 2')
    expect(draw(56, undefined, { ...UI, lang: 'zh' }).join('\n')).toMatch(/Find auth handlers ◆1 +✎ ▾Haiku 5\.5 · low +38秒/)
  })

  test('their times: units, ago and in, days and dates', () => {
    const de = wordsFor('de')
    expect(de.ago('2min')).toBe('vor 2min')
    expect(de.date(10, 26)).toBe('26. Nov.')
    expect(wordsFor('fr').date(10, 26)).toBe('26 nov.')
    expect(wordsFor('ja').date(10, 26)).toBe('11月26日')
    expect(wordsFor('ko').in('2시간12분')).toBe('2시간12분 후')
    expect(wordsFor('tr').ago('2dk')).toBe('2dk önce')
    expect(wordsFor('pl').tools(2)).toBe('2 narzędzia')
    expect(wordsFor('pl').tools(5)).toBe('5 narzędzi')
    expect(wordsFor('pl').tools(22)).toBe('22 narzędzia')
    expect(wordsFor('cs').tools(3)).toBe('3 nástroje')
    expect(wordsFor('cs').tools(22)).toBe('22 nástrojů')
  })
})

describe('a language panel too tall for its pane', () => {
  test('names the languages by their codes, and fits', () => {
    const rows = layout(busyTree(), { ...UI, picker: 'lang' }, { cols: 36, rows: 10, now: NOW, frame: 0, animate: false })
    const lines = rows.map(lineOf)
    expect(lines.length <= 10).toBe(true)
    const panel = lines.join('\n')
    expect(panel).toContain('en   hu   cs')
    expect(panel).not.toContain('Magyar')
    for (const row of rows) expect(rowWidth(row) <= 36, lineOf(row)).toBe(true)
    // where the names fit, the names: 56 columns hold them in ten rows, the tree giving its room
    const wide = draw(56, 10, { ...UI, picker: 'lang' })
    expect(wide.length <= 10).toBe(true)
    expect(wide.join('\n')).toContain('Magyar')
  })
})

describe('the options', () => {
  const linesWith = (o: { logRows?: number; limits?: { warn: number; alert: number } }, cols = 56) =>
    layout(busyTree(), UI, { cols, now: NOW, frame: 0, animate: false, ...o }).map(lineOf)
  const logLines = (lines: string[]) => lines.filter(l => /^\d\d:\d\d /.test(l))

  test('log rows: five by default, as many as asked, none at 0; the narrow view at most one', () => {
    expect(logLines(linesWith({}))).toHaveLength(5)
    expect(logLines(linesWith({ logRows: 2 }))).toHaveLength(2)
    expect(logLines(linesWith({ logRows: 0 }))).toHaveLength(0)
    expect(linesWith({ logRows: 0 }).join('\n')).not.toContain('called by main')
    expect(linesWith({ logRows: 5 }, 36).filter(l => / 14:\d\d$/.test(l))).toHaveLength(1)
  })

  test('limit thresholds: where the bars turn yellow and red', () => {
    const colorOf = (label: string, limits?: { warn: number; alert: number }) => {
      const row = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false, ...(limits ? { limits } : {}) }).find(
        r => r.kind !== 'keys' && r.segs[0]?.text === label,
      )
      const segs = row && row.kind !== 'keys' ? row.segs : []
      return segs.find(x => /%$/.test(x.text))?.color
    }
    // 23% and 41% by default: both green
    expect([colorOf('session'), colorOf('all')]).toEqual(['success', 'success'])
    expect([colorOf('session', { warn: 20, alert: 30 }), colorOf('all', { warn: 20, alert: 30 })]).toEqual(['warning', 'error'])
  })
})

describe('the line above the prompt', () => {
  const lineText = (parts: ReturnType<typeof bandLine>) => parts.map(p => p.text).join(BAND_GAP)

  test("is token-weather's line (plan 19 §2): the weather in its color, the share bold, the tokens, our context bar where its chart is, the change dim; then the agents at work", () => {
    const parts = bandLine(busyTree(), 120, { frame: 0, animate: true })
    expect(parts.map(p => p.text)).toEqual(['☁ Cloudy', '47%', '94.0k / 200k', parts[3]!.text, '▲ +23.7k last turn', '⠋ 2 running · 1 waiting'])
    expect(parts[0]!.style).toEqual({ color: 'cyan' })
    expect(parts[1]!.style).toEqual({ bold: true })
    expect(parts[2]!.style).toEqual({})
    expect(parts[4]!.style).toEqual({ dimColor: true })
    // the bar: 10 cells, the fill in the weather's color, the rest dim
    const meter = parts[3]!
    expect(width(meter.text)).toBe(10)
    expect(meter.runs?.map(r => r.text).join('')).toBe(meter.text)
    expect(meter.runs?.some(r => r.style.color === 'cyan')).toBe(true)
    expect(meter.runs?.at(-1)?.style).toEqual({ dimColor: true })
    // the agents' part: the spinner in the working agent's model color, the counts bold
    expect(parts[5]!.runs).toEqual([{ text: '⠋', style: { color: 'success' } }, { text: ' 2 running · 1 waiting', style: { bold: true } }])
  })

  test('the bar’s light runs left to right, a cell a frame; with motion off it stands', () => {
    const lit = (frame: number, animate = true) => {
      const runs = bandLine(busyTree(), 120, { frame, animate })[3]!.runs ?? []
      const i = runs.findIndex(r => r.style.color === '#a1f4f9')
      return i < 0 ? -1 : runs.slice(0, i).reduce((n, r) => n + width(r.text), 0)
    }
    // 47%: four full cells and a part cell, so the light walks all five, then starts again at the left
    expect([0, 1, 2, 3, 4, 5].map(f => lit(f))).toEqual([0, 1, 2, 3, 4, 0])
    expect(lit(2, false)).toBe(-1)
    // a very light cyan on a dark theme, white on an ANSI one, the bar's bright twin on a light one (plan 30 §12.1)
    const colors = (theme: 'dark' | 'light' | 'ansi') => (bandLine(busyTree(), 120, { frame: 1, animate: true, theme })[3]!.runs ?? []).map(r => r.style.color)
    expect(colors('dark')).toContain('#a1f4f9')
    expect(colors('ansi')).toContain('whiteBright')
    expect(colors('light')).toContain('cyanBright')
    expect(colors('light')).not.toContain('whiteBright')
  })

  test('gives way from the end as the line narrows: the agents, the words “last turn”, the bar, the change, the tokens', () => {
    const at = (cols: number) => bandLine(busyTree(), cols, { frame: 0, animate: true })
    for (const cols of [24, 36, 44, 56, 72, 120]) expect(width(lineText(at(cols))) <= cols || at(cols).length === 2, `${cols}`).toBe(true)
    const texts = (cols: number) => at(cols).map(p => p.text)
    expect(texts(70)).toEqual(['☁ Cloudy', '47%', '94.0k / 200k', at(70)[3]!.text, '▲ +23.7k last turn'])
    expect(texts(52)).toEqual(['☁ Cloudy', '47%', '94.0k / 200k', at(52)[3]!.text, '▲ +23.7k'])
    expect(texts(40)).toEqual(['☁ Cloudy', '47%', '94.0k / 200k', '▲ +23.7k'])
    expect(texts(30)).toEqual(['☁ Cloudy', '47%', '94.0k / 200k'])
    expect(texts(20)).toEqual(['☁ Cloudy', '47%'])
  })

  test('the weather in the pane’s language, its sign’s own room kept; an estimate marked ~, with no change yet', () => {
    const hu = bandLine(busyTree(), 120, { frame: 0, animate: false, lang: 'hu' })
    expect(hu.map(p => p.text).filter((_, i) => i !== 3)).toEqual(['☁ Felhős', '47%', '94.0k / 200k', '▲ +23.7k előző kör', '● 2 fut · 1 vár'])
    const at = (p: number) => bandLine({ ...busyTree(), main: { ...busyTree().main, contextPercent: p } }, 120, { frame: 0, animate: false })[0]!
    expect(at(10)).toEqual({ text: '☀ Clear', style: { color: 'yellow' } })
    expect(at(80)).toEqual({ text: '☇ Storm', style: { color: 'magenta' } })
    expect(at(95)).toEqual({ text: '↯ Compact soon', style: { color: 'red' } })
    const guess = bandLine({ ...busyTree(), main: { ...busyTree().main, contextEstimated: true } }, 120, { frame: 0, animate: false })
    expect(guess.map(p => p.text).filter((_, i) => i !== 3)).toEqual(['☁ Cloudy', '~47%', '~94.0k / 200k', '● 2 running · 1 waiting'])
  })

  test('nothing at work: no agents’ part; no context known: the agents’ part alone, or no line', () => {
    const quiet: TreeState = { ...busyTree(), agents: busyTree().agents.filter(a => a.state !== 'running' && a.state !== 'waiting') }
    expect(bandLine(quiet, 120, { frame: 0, animate: false }).at(-1)?.text).toBe('▲ +23.7k last turn')
    const blind = (s: TreeState): TreeState => ({ ...s, main: { ...s.main, contextPercent: undefined } })
    expect(lineText(bandLine(blind(busyTree()), 120, { frame: 0, animate: false }))).toBe('● 2 running · 1 waiting')
    expect(bandLine(blind(quiet), 120, { frame: 0, animate: false })).toEqual([])
    // only one waits: its sign, yellow
    const one: TreeState = { ...quiet, agents: [...quiet.agents, busyTree().agents.find(a => a.state === 'waiting')!] }
    expect(bandLine(one, 120, { frame: 0, animate: false }).at(-1)?.runs?.[0]).toEqual({ text: '‖', style: { color: 'warning' } })
  })

  test('with token-weather’s own row in the band, only the agents’ part: the two never say the same twice (plan 19 §2)', () => {
    expect(lineText(bandLine(busyTree(), 120, { frame: 0, animate: false, weatherShown: true }))).toBe('● 2 running · 1 waiting')
    const quiet: TreeState = { ...busyTree(), agents: [] }
    expect(bandLine(quiet, 120, { frame: 0, animate: false, weatherShown: true })).toEqual([])
  })

  test('fits every width in every language', () => {
    for (const l of LANGS) {
      for (const cols of [24, 36, 44, 56, 72, 120]) {
        const parts = bandLine(busyTree(), cols, { frame: 0, animate: false, lang: l.code })
        expect(width(lineText(parts)) <= cols || parts.length === 2, `${l.code} ${cols}`).toBe(true)
      }
    }
  })
})

describe('workflow runs', () => {
  const rowsOf = (ui: TreeUi = UI, cols = 56, rows?: number, s = workflowTree()): Row[] => layout(s, ui, { cols, rows, now: NOW, frame: 2, animate: true })
  const segOf = (row: Row | undefined, text: string) => (row && row.kind !== 'keys' ? row.segs.find(x => x.text === text) : undefined)

  test('a run is one row: its name, its counts and its time; its description under it; pressing it opens it', () => {
    const rows = rowsOf()
    const lines = rows.map(lineOf)
    const i = lines.findIndex(l => l.includes('▣ review-changes'))
    // when it started, beside its name, in the time color (two runs of one workflow told apart)
    expect(lines[i]).toMatch(/^├─ ▣ review-changes  14:10 +× 6  4✓ 1⠹ 1✗ +1m42s$/)
    expect(segOf(rows[i], '14:10')).toMatchObject({ color: TIME_COLOR })
    expect(rows[i]).toMatchObject({ kind: 'press', key: 'run:wf_review', press: { kind: 'run', id: 'wf_review' } })
    // its own line already beside its description: the tree's line does not break before its first agent
    expect(lines[i + 1]).toBe('│  │ Review changed files across dimensions')
    // the sign is a node the tree branches from: in the trunk's color, as its lines (the user's request)
    expect(segOf(rows[i], '▣')).toEqual({ text: '▣', color: TRUNK_COLOR })
  })

  test('closed: its agents at work and its failed one show, the finished ones only in its counts', () => {
    const lines = rowsOf().map(lineOf)
    const i = lines.findIndex(l => l.includes('▣ review-changes'))
    expect(lines[i + 2]).toMatch(/^│  ├─ ⠹ verify:auth\.ts +Haiku 5\.5 · low +12s$/)
    expect(lines[i + 3]).toMatch(/^│  │    Grep src\/auth\/\*\*/)
    expect(lines[i + 4]).toMatch(/^│  └─ ✗ verify:db\.ts +Haiku 5\.5 · low +31s$/)
    expect(lines[i + 5]).toMatch(/^│       ended with error/)
    expect(lines.some(l => l.includes('review:api'))).toBe(false)
    // the run that ended well folds as one, not its three agents: the three old explorers and it
    expect(lines.some(l => /^[├└]─ ▣ lint-sweep/.test(l))).toBe(false)
    expect(lines.some(l => /^└─ \+ 4 finished/.test(l))).toBe(true)
  })

  test("a run's agent takes no message and no switch, opens nothing, and names no `wf`", () => {
    const rows = rowsOf()
    const row = rows.find(r => lineOf(r).includes('verify:auth.ts'))!
    expect(row.kind).toBe('text')
    expect(row.kind !== 'keys' && row.segs.some(x => x.press !== undefined)).toBe(false)
    expect(lineOf(row)).not.toMatch(/[✎▾]/)
    expect(rows.map(lineOf).join('\n')).not.toMatch(/\bwf\b/)
    // an agent at work outside any run keeps its signs
    expect(rows.map(lineOf).find(l => l.includes('Find auth handlers'))).toMatch(/✎ ▾Haiku 5\.5/)
  })

  test('opened, all of its agents show; `f` shows every run, the finished one too', () => {
    const open = rowsOf({ ...UI, openRuns: ['wf_review'] }).map(lineOf)
    for (const x of ['api', 'ui', 'cli', 'docs']) expect(open.some(l => l.includes(`review:${x}`)), x).toBe(true)
    expect(open.some(l => /^[├└]─ ▣ lint-sweep/.test(l))).toBe(false)
    const all = rowsOf({ ...UI, showFinished: true }).map(lineOf)
    const lint = all.find(l => l.includes('▣ lint-sweep'))
    expect(lint).toMatch(/× 3  3✓ +40s$/)
    expect(all.some(l => l.includes('lint:3'))).toBe(true)
    expect(all.some(l => l.includes('review:docs'))).toBe(true)
  })

  test('a run pressed closed stays folded with `f` on; pressed open, it shows all with `f` off (its press wins)', () => {
    const shown = (ui: TreeUi) => rowsOf(ui).map(lineOf).some(l => l.includes('review:api'))
    expect(shown({ ...UI, showFinished: true })).toBe(true)
    expect(shown({ ...UI, showFinished: true, closedRuns: ['wf_review'] })).toBe(false)
    expect(shown({ ...UI, showFinished: false, openRuns: ['wf_review'] })).toBe(true)
    // the other run still follows `f`
    expect(rowsOf({ ...UI, showFinished: true, closedRuns: ['wf_review'] }).map(lineOf).some(l => l.includes('lint:3'))).toBe(true)
    expect(runOpen({ ...UI, showFinished: true }, 'wf_review')).toBe(true)
    expect(runOpen({ ...UI, showFinished: true, closedRuns: ['wf_review'] }, 'wf_review')).toBe(false)
  })

  test('a run that ended well keeps the trunk color in its sign; a failed one is red (and always shows)', () => {
    const s = workflowTree()
    const ended = rowsOf({ ...UI, showFinished: true }, 56, undefined, s)
    expect(segOf(ended.find(r => lineOf(r).includes('▣ lint-sweep')), '▣')).toEqual({ text: '▣', color: TRUNK_COLOR })
    const failed = { ...s, runs: s.runs!.map(r => (r.id === 'wf_lint' ? { ...r, end: 'failed' as const } : r)) }
    const rows = rowsOf(UI, 56, undefined, failed)
    expect(segOf(rows.find(r => lineOf(r).includes('▣ lint-sweep')), '▣')).toMatchObject({ color: 'error' })
  })

  test('a run taken as ended with no notification, one of its agents failed: red, always shown, red on the line above the prompt (review of 2026-11-20)', () => {
    const s = workflowTree()
    // review-changes: m2 failed; its last agent ends, and no notification comes
    const settled: TreeState = {
      ...s,
      agents: s.agents.map(a => (a.id === 'm1' ? { ...a, state: 'done' as const, endedAt: NOW } : a)),
      runs: s.runs!.map(r => (r.id === 'wf_review' ? { ...r, settled: true, endedAt: NOW } : r)),
    }
    const rows = rowsOf(UI, 56, undefined, settled)
    expect(segOf(rows.find(r => lineOf(r).includes('▣ review-changes')), '▣')).toMatchObject({ color: 'error' })
  })

  test('the counts each in a color, none gray: done green, at work in the model color, failed red, waiting and stopped yellow', () => {
    const s = workflowTree()
    s.agents = s.agents.map(a => (a.id === 'm3' ? { ...a, state: 'waiting' as const } : a.id === 'm4' ? { ...a, state: 'stopped' as const } : a))
    const row = rowsOf(UI, 56, undefined, s).find(r => lineOf(r).includes('▣ review-changes'))
    const segs = row && row.kind !== 'keys' ? row.segs : []
    const colorOf = (text: string) => segs.find(x => x.text === text)
    expect(colorOf('2✓')).toMatchObject({ color: 'success' })
    expect(colorOf('1⠹')).toMatchObject({ color: 'success' })
    expect(colorOf('1‖')).toMatchObject({ color: 'warning' })
    expect(colorOf('1✗')).toMatchObject({ color: 'error' })
    expect(colorOf('1■')).toMatchObject({ color: 'warning' })
    for (const x of ['2✓', '1⠹', '1‖', '1✗', '1■']) expect(colorOf(x)?.dim, x).toBeUndefined()
    // the total in the run's own color, its sign's
    expect(colorOf('× 6')).toEqual({ text: '× 6', color: TRUNK_COLOR })
  })

  test('the narrow view: the counts with no spaces, no description, no start time', () => {
    const lines = rowsOf(UI, 36).map(lineOf)
    expect(lines.find(l => l.includes('▣ review'))).toMatch(/×6 4✓1⠹1✗ +1m42s$/)
    expect(lines.find(l => l.includes('▣ review'))).not.toMatch(/14:10/)
    expect(lines.some(l => l.includes('Review changed files'))).toBe(false)
  })

  test('a short pane keeps a run row over each of its agents it shows', () => {
    // where its agents start to show (review of 2026-11-20: at 16, 12 and 10 rows none did, so nothing was checked)
    for (const rows of [19, 20, 21]) {
      const lines = rowsOf(UI, 56, rows).map(lineOf)
      expect(lines.length <= rows).toBe(true)
      const agent = lines.findIndex(l => l.includes('verify:'))
      const run = lines.findIndex(l => l.includes('▣ review-changes'))
      expect(agent >= 0, `${rows} rows: an agent of the run shows`).toBe(true)
      expect(run >= 0 && run < agent, `${rows} rows: its run's row above it`).toBe(true)
    }
    for (const rows of [16, 12, 10]) expect(rowsOf(UI, 56, rows).length <= rows).toBe(true)
  })

  test("an agent's own agents hang under it, its line running beside its detail lines (review of 2026-11-20)", () => {
    const s = busyTree()
    s.agents.push({ id: 'k1', parentId: 'a1', description: 'Child probe', type: 'Explore', state: 'running', since: NOW, startedAt: NOW - 5000, tools: 0, model: 'claude-haiku-5-5' })
    const lines = draw(56, undefined, UI, s)
    const i = lines.findIndex(l => l.includes('Find auth handlers'))
    const k = lines.findIndex(l => l.includes('Child probe'))
    expect(i >= 0 && k > i).toBe(true)
    // a1's detail lines carry its own line down to its child, which hangs one level in
    expect(lines[i + 1]).toMatch(/^│  │ /)
    expect(lines[k]).toMatch(/^│  └─ /)
  })

  test("the log: a run's start and its end, by its name, in the pane's language", () => {
    const lines = rowsOf().map(lineOf)
    expect(lines.some(l => /▣ review-changes +started$/.test(l))).toBe(true)
    expect(lines.some(l => /▣ lint-sweep +done · × 3 +40s$/.test(l))).toBe(true)
    const hu = rowsOf(HU).map(lineOf)
    expect(hu.some(l => /▣ review-changes +elindult$/.test(l))).toBe(true)
    expect(hu.some(l => new RegExp(`▣ lint-sweep +${wordsFor('hu').legend.done} · × 3 +40mp$`).test(l))).toBe(true)
  })

  test('every line in the tree carries a light of its own, as the trunk does (the user\'s rule)', () => {
    const lightsAt = (f: number, ui: TreeUi = { ...UI, openRuns: ['wf_review'] }) => {
      const out: Array<{ row: string; col: number; text: string }> = []
      for (const r of layout(workflowTree(), ui, { cols: 56, now: NOW, frame: f, animate: true })) {
        if (r.kind === 'keys') continue
        let col = 0
        for (const x of r.segs) {
          if (x.color === PULSE_COLOR) out.push({ row: lineOf(r), col, text: x.text })
          col += width(x.text)
        }
      }
      return out
    }
    // the run's own line, from beside its description down its agents: a row a frame, turning into each branch
    const inner = [0, 1, 2, 3].map(f => lightsAt(f).filter(l => l.col === 3))
    expect(inner.map(l => l.length)).toEqual([1, 1, 1, 1])
    expect(inner[0]![0]).toMatchObject({ text: '│' })
    expect(inner[0]![0]!.row).toMatch(/Review changed files/)
    expect(inner[1]![0]).toMatchObject({ text: '├─' })
    expect(inner[1]![0]!.row).toMatch(/verify:auth\.ts/)
    expect(inner[2]![0]).toMatchObject({ text: '│' })
    expect(inner[2]![0]!.row).toMatch(/Grep src/)
    expect(inner[3]![0]!.row).toMatch(/verify:db\.ts/)
    // the trunk keeps its own light at the same time, one each
    expect(lightsAt(0).filter(l => l.col === 0)).toHaveLength(1)
    // nothing moves without motion
    expect(layout(workflowTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false }).some(r => r.kind !== 'keys' && r.segs.some(x => x.color === PULSE_COLOR))).toBe(false)
  })

  test('the start time gives way before the name is cut', () => {
    const s = workflowTree()
    s.runs = s.runs!.map(r => (r.id === 'wf_review' ? { ...r, name: 'review-every-change' } : r))
    const line = rowsOf(UI, 56, undefined, s).map(lineOf).find(l => l.includes('▣ review'))
    expect(line).toMatch(/▣ review-every-change +× 6/)
    expect(line).not.toMatch(/14:10/)
  })

  test('the help view links the repository, cut to fit a narrow pane, the link whole', () => {
    for (const cols of [36, 56, 78]) {
      const rows = layout(busyTree(), { ...UI, view: 'help' }, { cols, now: NOW, frame: 0, animate: false })
      const row = rows.find(r => lineOf(r).startsWith('GitHub '))
      const link = row && row.kind !== 'keys' ? row.segs.find(x => x.href !== undefined) : undefined
      expect(link, `${cols}`).toMatchObject({ href: 'https://github.com/JZO001/forge-agent-tree', color: TITLE_COLOR })
      // its label as wide as the version's (`Version`), so the two values start in one column
      if (cols >= 56) expect(lineOf(row!)).toBe('GitHub   https://github.com/JZO001/forge-agent-tree')
      expect(rowWidth(row!) <= cols).toBe(true)
    }
  })

  test('the help view names the sign', () => {
    const lines = layout(workflowTree(), { ...UI, view: 'help' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(lines.some(l => l.startsWith('▣    a workflow run: its agents below it'))).toBe(true)
  })

  test('a workflow agent whose run is unknown (no run id) stays a row of its own, marked `wf`', () => {
    const s = busyTree()
    s.agents.push({ id: 'x1', description: 'stray wf', type: 'workflow-subagent', model: 'claude-haiku-5-5', state: 'running', since: NOW, startedAt: NOW - 5000, tools: 0, workflow: true })
    const lines = layout(s, UI, { cols: 56, now: NOW, frame: 2, animate: true }).map(lineOf)
    const i = lines.findIndex(l => l.includes('stray wf'))
    expect(lines[i]).toMatch(/✎ ▾Haiku 5\.5/)
    expect(lines[i + 1]).toMatch(/workflow-subagent wf/)
  })
})

describe("the state signs and the names in color (the user's request, no gray)", () => {
  const rowsOf = (s = workflowTree(), ui: TreeUi = { ...UI, openRuns: ['wf_review'] }) => layout(s, ui, { cols: 56, now: NOW, frame: 2, animate: true })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs : [])
  const rowOf = (rows: Row[], name: string) => rows.find(r => lineOf(r).includes(name))

  test("the main row idle: its ○ in the main model's color, not gray, the word dim; in every language (the user's choice of 2026-11-20)", () => {
    const s = busyTree()
    s.main.isBusy = false
    for (const l of LANGS) {
      const rows = layout(s, { ...UI, lang: l.code }, { cols: 56, now: NOW, frame: 2, animate: true })
      const main = segsOf(rows.find(r => r.kind === 'press' && r.key === 'main'))
      const sign = main.find(x => x.text === '○')
      expect(sign, l.code).toMatchObject({ text: '○', color: 'claude' })
      expect(sign?.dim, l.code).toBeUndefined()
      expect(main[main.indexOf(sign!) + 1], l.code).toMatchObject({ dim: true })
    }
    // the HUD keeps it so
    const hud = layout(s, UI, { cols: 56, now: NOW, frame: 2, animate: true, look: 'hud', theme: 'dark' })
    expect(segsOf(hud.find(r => r.kind === 'press' && r.key === 'main')).find(x => x.text === '○')?.dim).toBeUndefined()
  })

  test("an agent's state sign takes the run counts' colors: done green, stopped yellow, failed red, at work in its model's color", () => {
    const s = workflowTree()
    s.agents = s.agents.map(a => (a.id === 'm4' ? { ...a, state: 'stopped' as const } : a.id === 'm5' ? { ...a, state: 'starting' as const } : a))
    const rows = rowsOf(s)
    const sign = (name: string, text: string) => segsOf(rowOf(rows, name)).find(x => x.text === text)
    expect(sign('review:api', '✓')).toMatchObject({ text: '✓', color: 'success' })
    expect(sign('review:ui', '■')).toMatchObject({ text: '■', color: 'warning' })
    expect(sign('review:cli', '◌')).toMatchObject({ text: '◌', color: 'success' })
    expect(sign('verify:db.ts', '✗')).toMatchObject({ text: '✗', color: 'error' })
    expect(sign('verify:auth.ts', '⠹')).toMatchObject({ text: '⠹', color: 'success' })
    // the legend says the same
    const help = layout(busyTree(), { ...UI, view: 'help' }, { cols: 56, now: NOW, frame: 0, animate: false }).flatMap(segsOf)
    expect(help.find(x => x.text === '✓')).toMatchObject({ color: 'success' })
    expect(help.find(x => x.text === '■')).toMatchObject({ color: 'warning' })
  })

  test('the names, one row after the other, each in a color of its own; a finished one is not dimmed', () => {
    const rows = rowsOf()
    const names = ['review-changes', 'verify:auth.ts', 'verify:db.ts', 'review:api', 'review:ui', 'review:cli', 'review:docs']
    const colors = names.map(n => segsOf(rowOf(rows, n)).find(x => x.text === n)?.color)
    for (const c of colors) expect(c).toBeDefined()
    for (let i = 1; i < colors.length; i++) expect(colors[i], `${names[i - 1]} / ${names[i]}`).not.toBe(colors[i - 1])
    expect(segsOf(rowOf(rows, 'review:api')).find(x => x.text === 'review:api')?.dim).toBeUndefined()
    // none of them the pulse's white, so a light on the lines is never taken for a name
    for (const c of colors) expect(c).not.toBe('whiteBright')
  })
})

describe('the empty rows in the header (the user asked for them)', () => {
  const headOf = (rows?: number) => {
    const lines = layout(busyTree(), UI, { cols: 56, rows, now: NOW, frame: 0, animate: false }).map(lineOf)
    return lines.slice(0, lines.findIndex(l => l.startsWith('───')))
  }

  test('after the title, after the advisor, before the team; none first, last or two together', () => {
    const head = headOf()
    const blanks = head.map((l, i) => (l.trim() === '' ? i : -1)).filter(i => i >= 0)
    expect(blanks.map(i => head[i - 1]?.split(' ')[0])).toEqual(['Agent', '', 'all'])
    expect(head[blanks[2]! + 1]).toMatch(/^team /)
  })

  test('where the whole tree does not fit beside them, they give way first', () => {
    for (const rows of [40, 30]) expect(headOf(rows).filter(l => l.trim() === ''), `${rows} rows`).toHaveLength(3)
    for (const rows of [23, 16, 12]) expect(headOf(rows).filter(l => l.trim() === ''), `${rows} rows`).toHaveLength(0)
  })

  test('with no limits and no advisor, one empty row, not two, before the team', () => {
    const s = busyTree()
    s.main.limits = []
    s.advisor = { total: 0, calls: [], off: true }
    s.choices = { ...s.choices, advisorLocked: true }
    const lines = layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf)
    const head = lines.slice(0, lines.findIndex(l => l.startsWith('───')))
    for (let i = 1; i < head.length; i++) expect(head[i]!.trim() === '' && head[i - 1]!.trim() === '', `${i}`).toBe(false)
    // exactly that one more besides the title's, right before the team (review of 2026-11-20: dropping both passed)
    const blanks = head.map((l, i) => (l.trim() === '' ? i : -1)).filter(i => i >= 0)
    expect(blanks).toHaveLength(2)
    expect(head[blanks[1]! + 1]).toMatch(/^team /)
    // the HUD names that rail for the group it opens: the crew's
    const hud = layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: false, look: 'hud', theme: 'dark' }).map(lineOf)
    const team = hud.findIndex(l => l.startsWith('TEAM'))
    expect(hud[team - 1]).toMatch(/^┌ CREW ┄+┐$/)
  })
})

describe('the options page (plan 06)', () => {
  const OPTIONS: TreeUi = { ...UI, view: 'options' }

  test('the heading carries the mod’s version at its right, dim, wherever it fits beside the heading whole (the user’s choice of 2026-11-20)', () => {
    for (const cols of [36, 44, 56, 72, 120]) {
      for (const ui of ALL_LANGS) {
        for (const look of ['classic', 'hud'] as const) {
          const rows = layout(busyTree(), { ...ui, view: 'options' }, { cols, now: NOW, frame: 0, animate: false, version: '0.2.0', look, theme: 'dark' })
          const heading = rows.find(r => r.kind === 'text' && r.segs.some(x => x.part === 'heading'))
          const which = `${ui.lang} ${look} ${cols}`
          expect(heading, which).toBeDefined()
          for (const row of rows) expect(rowWidth(row) <= cols, `${which}: ${lineOf(row)}`).toBe(true)
          // the heading whole; the version at the row's right end, dim
          expect(lineOf(heading!).endsWith(' v0.2.0'), `${which}: ${lineOf(heading!)}`).toBe(true)
          const v = segsOf(heading).find(x => x.text === 'v0.2.0')
          expect(v?.dim, which).toBe(true)
        }
      }
    }
    // in English, as the user saw it proposed
    expect(lineOf(layout(busyTree(), OPTIONS, { cols: 56, now: NOW, frame: 0, animate: false, version: '0.2.0' }).find(r => lineOf(r).startsWith('Options'))!)).toMatch(/^Options +v0\.2\.0$/)
    // no version read: the heading alone, as before
    expect(lineOf(layout(busyTree(), OPTIONS, { cols: 56, now: NOW, frame: 0, animate: false }).find(r => lineOf(r).startsWith('Options'))!)).toBe('Options')
  })
  const page = (ui: TreeUi = OPTIONS, cols = 56, rows?: number, settings?: Settings) =>
    layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false, ...(settings ? { settings } : {}) })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs : [])
  const rowOf = (rows: Row[], label: string) => rows.find(r => lineOf(r).startsWith(label))

  test('each option a row, its value on the right, a line about it; the language by its name; the note; o goes back', () => {
    const lines = page().map(lineOf)
    expect(lines[0]).toBe('Agent Tree // Forge')
    expect(lines[1]).toBe('Options')
    expect(lines[2]).toBe('─'.repeat(56))
    expect(lines[3]).toMatch(/^Open on start +● on$/)
    expect(lines[4]).toBe('  open the pane when an interactive session starts')
    expect(lines.find(l => l.startsWith('Width'))).toMatch(/^Width +− 56 \+$/)
    expect(lines.find(l => l.startsWith('Log rows'))).toMatch(/^Log rows +− 5 \+$/)
    // the user's defaults of 2026-11-20: yellow from 60%, red from 90%
    expect(lines.find(l => l.startsWith('Limits: yellow from'))).toMatch(/− 60% \+$/)
    expect(lines.find(l => l.startsWith('Limits: red from'))).toMatch(/− 90% \+$/)
    expect(lines.find(l => l.startsWith('Forge HUD'))).toMatch(/^Forge HUD +● on$/)
    // the sounds: one switch for them all here, each on the sounds page (plan 09)
    // on by default, every event but the advisor's call and a new agent's (the user's defaults of 2026-11-20)
    expect(lines.find(l => l.startsWith('Sound '))).toMatch(/^Sound +● on$/)
    expect(lines.find(l => l.startsWith('Sound events'))).toMatch(/^Sound events +7\/9 ▸$/)
    expect(lines.some(l => l.startsWith('Advisor'))).toBe(false)
    // the notifications: one switch for them all here, each on the notifications page (plan 12); all on by default (the user's decision of 2026-11-20)
    expect(lines.find(l => l.startsWith('Notifications'))).toMatch(/^Notifications +● on$/)
    expect(lines).toContain('  every notification; each on the notifications page')
    expect(lines.find(l => l.startsWith('Notification events'))).toMatch(/^Notification events +5\/5 ▸$/)
    // after the sounds, before the update
    const at = (start: string) => lines.findIndex(l => l.startsWith(start))
    expect(at('Sound events') < at('Notifications') && at('Notification events') < at('Auto-update')).toBe(true)
    expect(lines.find(l => l.startsWith('Auto-update'))).toMatch(/^Auto-update +● on$/)
    expect(lines).toContain('  daily, from GitHub; marketplace installs only')
    // the language by its own name, not its code (the user's request)
    expect(lines.find(l => l.startsWith('Language'))).toMatch(/^Language +▾English$/)
    expect(lines.at(-2)).toBe("Saved in Claude Code's settings (/config), every session")
    expect(lines.at(-1)).toBe('o: back  h: help')
    for (const row of page()) expect(rowWidth(row) <= 56, lineOf(row)).toBe(true)
  })

  test('a press sets a value as /config would: on and off switch, a number steps, held to its bounds', () => {
    const rows = page()
    const press = (label: string, text: string) => segsOf(rowOf(rows, label)).find(x => x.text === text)?.press
    expect(press('Sound ', '● on')).toEqual({ kind: 'option', field: 'sound', value: false })
    expect(press('Notifications', '● on')).toEqual({ kind: 'option', field: 'notify', value: false })
    // the whole row opens the page
    const events = rowOf(rows, 'Notification events')
    expect(events?.kind === 'press' && events.press).toEqual({ kind: 'notices' })
    expect(events?.kind === 'press' && events.key).toBe('notices')
    expect(press('Auto-update', '● on')).toEqual({ kind: 'option', field: 'autoUpdate', value: false })
    expect(press('Motion', '● on')).toEqual({ kind: 'option', field: 'animate', value: false })
    expect(press('Width', '−')).toEqual({ kind: 'option', field: 'columns', value: 52 })
    expect(press('Width', '+')).toEqual({ kind: 'option', field: 'columns', value: 60 })
    expect(press('Log rows', '+')).toEqual({ kind: 'option', field: 'logRows', value: 6 })
    // on in the chosen color; a bound's sign dim and still
    expect(segsOf(rowOf(rows, 'Motion')).find(x => x.text === '● on')).toMatchObject({ color: PICKED_COLOR, bold: true })
    const edge = page(OPTIONS, 56, undefined, { values: { ...DEFAULT_SETTINGS, logRows: 0, limitWarnAt: 75, limitAlertAt: 80 } })
    expect(segsOf(rowOf(edge, 'Log rows')).find(x => x.text === '−')).toEqual({ text: '−', dim: true })
    // red stays above yellow: yellow cannot reach it, red cannot go under it
    expect(segsOf(rowOf(edge, 'Limits: yellow from')).find(x => x.text === '+')).toEqual({ text: '+', dim: true })
    expect(segsOf(rowOf(edge, 'Limits: red from')).find(x => x.text === '−')).toEqual({ text: '−', dim: true })
  })

  test('an option a policy locks shows its value with no button', () => {
    const rows = page(OPTIONS, 56, undefined, { values: DEFAULT_SETTINGS, locked: ['sound', 'columns'] })
    expect(segsOf(rowOf(rows, 'Sound ')).some(x => x.press !== undefined)).toBe(false)
    expect(lineOf(rowOf(rows, 'Width')!)).toMatch(/^Width +56$/)
    expect(segsOf(rowOf(rows, 'Motion')).some(x => x.press !== undefined)).toBe(true)
  })

  test('its ▾ opens the language panel on the page; a short pane pages, nothing left out (plan 27)', () => {
    expect(page({ ...OPTIONS, picker: 'lang' }).map(lineOf).some(l => l.startsWith('╭─ '))).toBe(true)
    const full = page(OPTIONS).map(lineOf)
    const short = page(OPTIONS, 56, 16).map(lineOf)
    expect(short.length).toBe(16)
    // the head, then the page's first rows, the lines about the options among them
    expect(short.slice(3, 14)).toEqual(full.slice(3, 14))
    expect(short[4]).toBe('  open the pane when an interactive session starts')
    expect(short[14]).toMatch(/^▲  ▼  1–11 \/ \d+$/)
    expect(short.at(-1)).toBe('j: ▼  o: back  h: help')
    // every row a page away: the switches for all the sounds and all the notifications, and the note
    const seen = new Set<string>()
    for (let at: number | undefined = undefined; ; ) {
      const shown = page({ ...OPTIONS, pageAt: at }, 56, 16)
      for (const l of shown.slice(3, -2).map(lineOf)) seen.add(l)
      const next = shown.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'page:down')?.press
      if (next?.kind !== 'pageAt') break
      at = next.at
    }
    for (const l of full.slice(3, -1)) expect(seen.has(l), l).toBe(true)
    expect([...seen].some(l => /^Sound +● on$/.test(l)) && [...seen].some(l => l.startsWith('Saved in Claude Code'))).toBe(true)
  })

  test('it fits every width in every language, the language panel closed and open', () => {
    for (const cols of [36, 44, 56, 72, 120]) {
      for (const l of LANGS) {
        for (const ui of [{ ...OPTIONS, lang: l.code }, { ...OPTIONS, lang: l.code, picker: 'lang' as const }]) {
          for (const rows of [undefined, 40, 24, 16]) {
            const drawn = page(ui, cols, rows)
            for (const row of drawn) expect(rowWidth(row) <= cols, `${l.code} ${cols}: ${lineOf(row)}`).toBe(true)
            if (rows !== undefined && !ui.picker) expect(drawn.length <= rows, `${l.code} ${cols}×${rows}`).toBe(true)
          }
          // each option's name and the language's own name show
          const text = page(ui, cols).map(lineOf).join('\n')
          expect(text, `${l.code} ${cols}`).toContain(`▾${l.name}`)
        }
      }
    }
  })

  test('the keys row gains o: options; where the buttons do not fit, they show their keys alone', () => {
    expect(layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf).at(-1)).toBe('f: finished  l: log  t: optimize  o: options  h: help')
    expect(layout(busyTree(), UI, { cols: 72, now: NOW, frame: 0, animate: false }).map(lineOf).at(-1)).toBe('↵ open  f: finished  l: log  t: optimize  o: options  h: help')
    const narrow = layout(busyTree(), HU, { cols: 36, now: NOW, frame: 0, animate: false }).at(-1)!
    expect(lineOf(narrow)).toBe('f:   l:   t:   o:   h: ')
    expect(narrow.kind === 'keys' && narrow.items.map(i => (isButton(i) ? i.press.kind : ''))).toEqual(['finished', 'log', 'optimize', 'options', 'help'])
  })

  test('the help says how to close the pane and open it again, and its keys reach the options', () => {
    const help = layout(busyTree(), { ...UI, view: 'help' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(help).toContain('/tree close closes the pane; /tree opens it again')
    expect(help.at(-1)).toBe('o: options  h: back')
    const hu = layout(busyTree(), { ...HU, view: 'help' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(hu).toContain('/tree close bezárja a panelt; /tree újra megnyitja')
  })
})

// ── the Forge HUD (plan 08) ─────────────────────────────────────────────

describe('the Forge HUD (plan 08)', () => {
  const hud = (ui: TreeUi = UI, cols = 56, rows?: number, s = busyTree(), theme: 'dark' | 'light' | 'ansi' = 'dark') =>
    layout(s, ui, { cols, rows, now: NOW, frame: 0, animate: true, look: 'hud', theme })

  for (const cols of [36, 44, 56, 71, 72, 120]) {
    for (const rows of [undefined, 24, 16, 10]) {
      test(`${cols} columns, ${rows ?? 'all'} rows: every row fits in every language, with every panel and the runs`, () => {
        const cases = [...VARIANTS.map(ui => ({ ui, s: busyTree })), ...WF_VARIANTS.map(ui => ({ ui, s: workflowTree }))]
        for (const { ui, s } of cases) {
          const which = `${ui.lang ?? 'en'}${ui.picker ? ` + ${ui.picker}` : ''}${ui.compose ? ' + message' : ''}${s === workflowTree ? ' + runs' : ''}`
          const drawn = layout(s(), ui, { cols, rows, now: NOW, frame: 3, animate: true, look: 'hud', theme: 'dark' })
          for (const row of drawn) {
            expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
            if (row.kind === 'press') expect(rowWidth(row), `${which}: a pressable row fills the width: ${lineOf(row)}`).toBe(cols)
          }
          if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows > ${rows}`).toBe(true)
          if (ui.picker) expect(drawn.some(r => lineOf(r).startsWith('┏━━ ')), `${which}: the panel shows in brackets`).toBe(true)
          if (ui.compose) expect(drawn.some(r => r.kind === 'input'), `${which}: the field shows`).toBe(true)
        }
      })
    }
  }

  test('the pages fit too: help, options, sounds, notifications, the empty pane, in every language and every theme', () => {
    for (const cols of [36, 56, 78]) {
      for (const ui of ALL_LANGS) {
        for (const theme of ['dark', 'light'] as const) {
          for (const view of ['help', 'options', 'sounds', 'notices', 'optimize', 'knowledge'] as const) {
            for (const row of hud({ ...ui, view }, cols, undefined, busyTree(), theme)) expect(rowWidth(row) <= cols, `${ui.lang} ${view} ${cols}: ${lineOf(row)}`).toBe(true)
          }
          for (const row of hud(ui, cols, undefined, emptyTree(NOW), theme)) expect(rowWidth(row) <= cols, lineOf(row)).toBe(true)
        }
      }
    }
  })

  test('the title is a bar: the emblem, the name in capitals, a rule, the lamp and its word, the language sign', () => {
    const lines = hud().map(lineOf)
    expect(lines[0]).toMatch(/^◢◤ AGENT TREE \/\/ FORGE ━+ ◉ NOMINAL ▾en$/)
    expect(width(lines[0]!)).toBe(56)
    // narrow: the lamp's word as a mark, so the color is never the only sign
    expect(hud(UI, 36).map(lineOf)[0]).toMatch(/^◢◤ AGENT TREE \/\/ FORGE ━+ ◉ OK ▾en$/)
    // a limit at its yellow mark: caution; the context at 90%: critical
    const warm = busyTree()
    warm.main.limits = [{ kind: 'five_hour', percent: 60 }]
    expect(hud(UI, 56, undefined, warm).map(lineOf)[0]).toMatch(/◉ CAUTION ▾en$/)
    const hot = busyTree()
    hot.main.contextPercent = 92
    expect(hud(UI, 56, undefined, hot).map(lineOf)[0]).toMatch(/◉ CRITICAL ▾en$/)
    expect(hud(UI, 36, undefined, hot).map(lineOf)[0]).toMatch(/◉ !! ▾en$/)
    // the language sign still opens its panel
    const sign = hud()[0]!
    expect(sign.kind !== 'keys' && sign.segs.some(x => x.press?.kind === 'picker' && x.text === '▾')).toBe(true)
  })

  test('rails stand where the classic look has empty rows and separators, each named for its group', () => {
    const lines = hud().map(lineOf)
    expect(lines[1]).toMatch(/^┌ CORE ┄+┐$/)
    expect(lines.some(l => /^┌ LIMITS ┄+┐$/.test(l))).toBe(true)
    expect(lines.some(l => /^┌ CREW ┄+┐$/.test(l))).toBe(true)
    // the tree's rail tells the agents at work, the log's the time, the last closes the frame
    expect(lines.some(l => /^┌┄+ 2 running · 1 waiting ┐$/.test(l))).toBe(true)
    expect(lines.some(l => /^┌ LOG ┄+ \d\d:\d\d:\d\d ┐$/.test(l))).toBe(true)
    expect(lines.at(-2)).toMatch(/^└┄+┘$/)
    // as many rows as the classic look
    expect(lines.length).toBe(draw(56).length)
  })

  test('the lamp: a measured context at 75% is CAUTION, an estimate is not; the person’s own marks move it (review of 2026-11-20)', () => {
    const title = (s: TreeState, limits?: { warn: number; alert: number }) =>
      lineOf(layout(s, UI, { cols: 56, now: NOW, frame: 0, animate: true, look: 'hud', theme: 'dark', ...(limits ? { limits } : {}) })[0]!)
    const calm = busyTree()
    calm.main.contextPercent = 40
    calm.main.contextEstimated = undefined
    calm.main.limits = [{ kind: 'five_hour', percent: 20 }]
    expect(title(calm)).toMatch(/◉ NOMINAL ▾en$/)
    expect(title({ ...calm, main: { ...calm.main, contextPercent: 75 } })).toMatch(/◉ CAUTION ▾en$/)
    expect(title({ ...calm, main: { ...calm.main, contextPercent: 74 } })).toMatch(/◉ NOMINAL ▾en$/)
    // an estimate (no response has measured the window) lights nothing
    expect(title({ ...calm, main: { ...calm.main, contextPercent: 80, contextEstimated: true } })).toMatch(/◉ NOMINAL ▾en$/)
    // the marks as the person set them: yellow from 40%, red from 95%
    const marks = { warn: 40, alert: 95 }
    expect(title({ ...calm, main: { ...calm.main, limits: [{ kind: 'five_hour', percent: 50 }] } }, marks)).toMatch(/◉ CAUTION ▾en$/)
    expect(title({ ...calm, main: { ...calm.main, limits: [{ kind: 'five_hour', percent: 92 }] } }, marks)).toMatch(/◉ CAUTION ▾en$/)
    expect(title({ ...calm, main: { ...calm.main, limits: [{ kind: 'five_hour', percent: 95 }] } }, marks)).toMatch(/◉ CRITICAL ▾en$/)
  })

  test('with no limits, the rail before the team is CREW, never LIMITS, in a short pane too (review of 2026-11-20)', () => {
    // A tree of a row or two (none, or one finished agent), the advisor only saying off, no limits, nothing logged:
    // at 15 rows one gap of the three is left out, and the one left before the team was named LIMITS.
    let crew = 0
    for (const tree of ['empty', 'one finished'] as const) {
      const s = busyTree()
      s.main.limits = undefined
      s.agents = tree === 'empty' ? [] : s.agents.filter(a => a.state === 'done').slice(0, 1)
      s.runs = []
      s.advisor = { total: 0, calls: [], off: true }
      s.main.isBusy = false
      s.log = []
      for (const rows of [undefined, 24, 18, 17, 16, 15, 14, 13, 12]) {
        const lines = hud(UI, 56, rows, s).map(lineOf)
        expect(lines.some(l => /^┌ LIMITS/.test(l)), `${tree}, ${rows} rows`).toBe(false)
        const team = lines.findIndex(l => l.startsWith('TEAM'))
        if (team > 0 && /^┌ /.test(lines[team - 1]!)) {
          expect(lines[team - 1], `${tree}, ${rows} rows`).toMatch(/^┌ CREW ┄+┐$/)
          crew += 1
        }
      }
    }
    // the rail before the team was there to name in some of these
    expect(crew > 0).toBe(true)
  })

  test('an empty bar keeps its color: a limit at 0% is drawn in green’s tint, as one at 30% (review of 2026-11-20)', () => {
    const s = busyTree()
    s.main.limits = [
      { kind: 'five_hour', percent: 0 },
      { kind: 'seven_day', percent: 30 },
    ]
    const rows = hud(UI, 56, undefined, s)
    const unlit = (label: string): string | undefined => {
      const row = rows.find(r => lineOf(r).startsWith(label))
      const segs = row && row.kind !== 'keys' ? row.segs : []
      // the unlit segments: the last run of ▌ before the share
      return [...segs].reverse().find(x => /^▌+$/.test(x.text) && x.text.length > 1)?.color
    }
    expect(unlit('SESSION')).toBeDefined()
    expect(unlit('SESSION')).toBe(unlit('ALL'))
  })

  test('on a light ground nothing flashes white, and the ◌ still blinks; on ANSI too (review of 2026-11-20)', () => {
    const white = (rows: readonly Row[]) => rows.some(r => r.kind !== 'keys' && r.segs.some(x => x.color === 'whiteBright' || x.color === '#FFFFFF'))
    const blinkColor = (rows: readonly Row[]) => rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.text === '◌')?.color
    for (const frame of [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 28, 32]) {
      const radar = layout(emptyTree(NOW), UI, { cols: 56, rows: 40, now: NOW, frame, animate: true, look: 'hud', theme: 'light' })
      expect(white(radar), `radar, frame ${frame}`).toBe(false)
      const squad = layout(workflowTree(), UI, { cols: 56, rows: 60, now: NOW, frame, animate: true, look: 'hud', theme: 'light' })
      expect(white(squad), `squad, frame ${frame}`).toBe(false)
    }
    for (const theme of ['light', 'ansi'] as const) {
      const at = (frame: number) => blinkColor(layout(emptyTree(NOW), UI, { cols: 56, rows: 40, now: NOW, frame, animate: true, look: 'hud', theme }))
      expect(at(0), theme).toBeDefined()
      expect(at(0), theme).not.toBe(at(4))
    }
  })

  test('Claude Code’s theme names: the light ones light (light-ansi too), dark-ansi ANSI, the rest dark (review of 2026-11-20)', () => {
    expect(themeKind('light')).toBe('light')
    expect(themeKind('light-daltonized')).toBe('light')
    expect(themeKind('light-ansi')).toBe('light')
    expect(themeKind('dark-ansi')).toBe('ansi')
    expect(themeKind('dark-daltonized')).toBe('dark')
    expect(themeKind('dark')).toBe('dark')
    expect(themeKind(undefined)).toBe('dark')
  })

  test('a running agent’s model panel keeps the agent’s name as written, the rest in capitals (review of 2026-11-20)', () => {
    const lines = hud({ ...UI, picker: 'runModel', pickerFor: 'a1' }).map(lineOf)
    expect(lines.find(l => l.startsWith('┏━━ '))).toMatch(/^┏━━ Find auth handlers · MODEL /)
    // the message panel's title keeps it too, as before
    expect(hud({ ...UI, compose: 'a1' }).map(lineOf).find(l => l.startsWith('┏━━ '))).toMatch(/Find auth handlers/)
  })

  test('a squad bar takes at most 12 cells, each count that is there at least one (review of 2026-11-20)', () => {
    expect(squadCells([3, 1, 0, 2], 12)).toEqual([3, 1, 0, 2])
    for (const counts of [
      [100, 1, 1, 1],
      [10, 10, 10, 10],
      [13, 0, 0, 0],
      [1, 1, 1, 50],
      [7, 7, 0, 0],
    ]) {
      const cells = squadCells(counts, 12)
      expect(cells.reduce((a, b) => a + b, 0), counts.join(',')).toBe(12)
      counts.forEach((n, i) => expect(n === 0 ? cells[i] === 0 : cells[i]! >= 1, counts.join(',')).toBe(true))
    }
  })

  test('the log’s clock ticks its seconds while the pane moves, live so an idle pane keeps redrawing; still, it shows minutes', () => {
    const moving = hud().find(r => lineOf(r).startsWith('┌ LOG'))!
    expect(moving.kind !== 'keys' && moving.segs.some(x => /^\d\d:\d\d:\d\d$/.test(x.text) && x.live === true)).toBe(true)
    expect(hasLiveCell(layout(busyTree(), { ...UI, showLog: true }, { cols: 56, now: NOW, frame: 0, animate: true, look: 'hud' }))).toBe(true)
    const still = layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false, look: 'hud' }).find(r => lineOf(r).startsWith('┌ LOG'))!
    expect(lineOf(still)).toMatch(/ \d\d:\d\d ┐$/)
    expect(still.kind !== 'keys' && still.segs.some(x => x.live === true)).toBe(false)
  })

  test('labels in capitals, in the pane’s language: the Turkish dotted İ, Greek without accents', () => {
    const lines = hud().map(lineOf)
    for (const label of ['CTX', 'SESSION', 'ALL', 'TEAM', 'AGENTS']) expect(lines.some(l => l.startsWith(label)), label).toBe(true)
    expect(hud({ ...UI, lang: 'tr' }).map(lineOf)[1]).toMatch(/^┌ ÇEKİRDEK ┄+┐$/)
    expect(hud({ ...UI, lang: 'el' }).map(lineOf)[1]).toMatch(/^┌ ΠΥΡΗΝΑΣ ┄+┐$/)
  })

  test('bars as LED segments: lit ones in the bar’s color, unlit ones in its dark tint (a dark theme) or thin (a light one)', () => {
    const ctx = hud().find(r => lineOf(r).startsWith('CTX'))!
    expect(lineOf(ctx)).toMatch(/^CTX +☁ +▌{10} ▾47%/)
    const segs = ctx.kind === 'keys' ? [] : ctx.segs
    expect(segs.some(x => x.text.includes('▌') && x.color === '#2EE6F2')).toBe(true)
    // the light running along it: one segment, a shade lighter, live
    expect(segs.some(x => x.text === '▌' && x.live === true)).toBe(true)
    const light = hud(UI, 56, undefined, busyTree(), 'light').find(r => lineOf(r).startsWith('CTX'))!
    expect(lineOf(light)).toMatch(/^CTX +☁ +▌{5}▏{5} ▾47%/)
    // a light or an ANSI theme: no color of the HUD's own anywhere
    for (const theme of ['light', 'ansi'] as const) {
      for (const row of hud(UI, 56, undefined, busyTree(), theme)) {
        if (row.kind === 'keys') continue
        for (const x of row.segs) expect(/^#/.test(x.color ?? '') || /^#/.test(x.bg ?? ''), `${theme}: ${x.text} ${x.color} ${x.bg}`).toBe(false)
      }
    }
  })

  test('the tree: the core ⬢ at the root, the main trunk heavy, the inner lines light; every row as wide as before', () => {
    const lines = hud({ ...UI, openRuns: ['wf_review'] }, 56, undefined, workflowTree()).map(lineOf)
    const main = lines.findIndex(l => l.startsWith('⬢ main “'))
    expect(main > 0).toBe(true)
    expect(lines[main + 1]).toMatch(/^┃  /)
    expect(lines.some(l => l.startsWith('┣━ '))).toBe(true)
    expect(lines.some(l => l.startsWith('┗━ '))).toBe(true)
    // a run's own line stays light, under the heavy trunk
    expect(lines.some(l => l.startsWith('┃  ├─ ') || l.startsWith('┃  └─ '))).toBe(true)
    for (const l of lines) expect(width(l) <= 56, l).toBe(true)
  })

  test('the navy plate under the header on a dark theme: every header row the pane’s width, its every part on the plate', () => {
    const rows = hud()
    const tree = rows.findIndex(r => lineOf(r).startsWith('┌┄'))
    expect(tree > 0).toBe(true)
    for (const row of rows.slice(0, tree)) {
      if (row.kind === 'keys') continue
      expect(rowWidth(row), lineOf(row)).toBe(56)
      for (const x of row.segs) expect(x.bg, `${lineOf(row)}: ${x.text}`).toBe('#0B1828')
    }
    for (const row of rows.slice(tree)) if (row.kind !== 'keys') for (const x of row.segs) expect(x.bg).toBeUndefined()
    // no plate on a light theme
    for (const row of hud(UI, 56, undefined, busyTree(), 'light')) if (row.kind !== 'keys') for (const x of row.segs) expect(x.bg).toBeUndefined()
  })

  test('a panel in corner brackets, the chosen value lit as a key, the message field under it', () => {
    const lines = hud({ ...UI, picker: 'model' }).map(lineOf)
    const top = lines.findIndex(l => l.startsWith('┏━━ SESSION MODEL'))
    expect(top > 0).toBe(true)
    expect(lines[top]).toMatch(/━━┓$/)
    expect(lines.slice(top).find(l => l.startsWith('┗━━'))).toMatch(/━━┛$/)
    const rows = hud({ ...UI, picker: 'model' })
    const picked = rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.text === 'Opus' && x.bg !== undefined)
    expect(picked?.bg).toBe('#2EE6F2')
    expect(picked?.press).toEqual({ kind: 'choose', id: 'model', value: 'opus' })
    const compose = hud({ ...UI, compose: 'a1' }, 56, 40).map(lineOf)
    expect(compose.some(l => l.startsWith('┏━━ ✎ Message to Find auth handlers'))).toBe(true)
    expect(compose.some(l => l.startsWith('┗━━ TYPE YOUR MESSAGE BELOW'))).toBe(true)
  })

  test('the classic look stays as it was where no look is given', () => {
    expect(draw(56)[0]).toBe(`Agent Tree // Forge${' '.repeat(34)}▾en`)
    expect(layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: true, look: 'classic' }).map(lineOf)).toEqual(
      layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: true }).map(lineOf),
    )
  })
})

// ── the sounds page (plan 09) ───────────────────────────────────────────

describe('the sounds page (plan 09)', () => {
  const SOUNDS: TreeUi = { ...UI, view: 'sounds' }
  const page = (ui: TreeUi = SOUNDS, cols = 56, rows?: number) => layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false })

  test('the switch for them all first, then each event: its name, ► to hear it, its switch, a line about it', () => {
    const lines = page().map(lineOf)
    expect(lines[1]).toBe('Sounds')
    expect(lines[3]).toMatch(/^Sound +● on$/)
    expect(lines.find(l => l.startsWith('Advisor call'))).toMatch(/^Advisor call +► +○ off$/)
    expect(lines.find(l => l.startsWith('Agent deployed'))).toMatch(/^Agent deployed +► +○ off$/)
    expect(lines.find(l => l.startsWith('Agent done'))).toMatch(/^Agent done +► +● on$/)
    expect(lines.find(l => l.startsWith('Red alert'))).toMatch(/^Red alert +► +● on$/)
    expect(lines).toContain('  klaxon at 90% context or a red limit')
    expect(lines.at(-1)).toBe('o: back  h: help')
    const rows = page()
    const play = rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'test:turn')
    expect(play?.press).toEqual({ kind: 'testSound', event: 'turn' })
    const turn = rows.find(r => lineOf(r).startsWith('Turn complete'))!
    expect(turn.kind !== 'keys' && turn.segs.find(x => x.text === '● on')?.press).toEqual({ kind: 'option', field: 'soundTurn', value: false })
  })

  test('it fits every width in every language; a short pane drops the lines about the sounds, then the note', () => {
    for (const cols of [36, 44, 56, 72, 120]) {
      for (const l of LANGS) {
        for (const rows of [undefined, 24, 16]) {
          const drawn = page({ ...SOUNDS, lang: l.code }, cols, rows)
          for (const row of drawn) expect(rowWidth(row) <= cols, `${l.code} ${cols}: ${lineOf(row)}`).toBe(true)
          if (rows !== undefined) expect(drawn.length <= rows, `${l.code} ${cols}×${rows}`).toBe(true)
        }
      }
    }
    // a short pane pages (plan 27): the lines about the sounds stay, a page away
    const short = page(SOUNDS, 56, 16).map(lineOf)
    expect(short.at(-2)).toMatch(/^▲  ▼  1–11 \/ \d+$/)
    expect(short.at(-1)).toBe('j: ▼  o: back  h: help')
    expect(page(SOUNDS).map(lineOf).slice(3, 14)).toEqual(short.slice(3, 14))
  })
})

// ── the notifications page (plan 12) ────────────────────────────────────

describe('the notifications page (plan 12)', () => {
  const NOTICES: TreeUi = { ...UI, view: 'notices' }
  const page = (ui: TreeUi = NOTICES, cols = 56, rows?: number, settings?: Settings) =>
    layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false, ...(settings ? { settings } : {}) })
  const lineAt = (ui: TreeUi, start: string, settings?: Settings) => page(ui, 56, undefined, settings).map(lineOf).find(l => l.startsWith(start))

  test('the switch for them all first, then each event: its name, ► to send it now, its switch, a line about it', () => {
    const lines = page().map(lineOf)
    expect(lines[1]).toBe('Notifications')
    expect(lines[3]).toMatch(/^Notifications +● on$/)
    expect(lines[4]).toBe('  every notification; each on the notifications page')
    // every event on by default (the user's decision of 2026-11-20), in this order
    const names = ['Agent waiting', 'Failure', 'Workflow done', 'Turn complete', 'Red alert']
    for (const name of names) expect(lines.find(l => l.startsWith(name)), name).toMatch(new RegExp(`^${name} +► +● on$`))
    const where = names.map(n => lines.findIndex(l => l.startsWith(n)))
    expect(where).toEqual([...where].sort((a, b) => a - b))
    expect(lines).toContain('  when an agent waits for you')
    expect(lines).toContain('  when the main answer is done')
    expect(lines.at(-2)).toBe('► sends a test now')
    expect(lines.at(-1)).toBe('o: back  h: help')
    const rows = page()
    const send = rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'notice:turn')
    expect(send?.press).toEqual({ kind: 'testNotice', event: 'turn' })
    const turn = rows.find(r => lineOf(r).startsWith('Turn complete'))!
    expect(turn.kind !== 'keys' && turn.segs.find(x => x.text === '● on')?.press).toEqual({ kind: 'option', field: 'notifyTurn', value: false })
    // a switch off shows off, and the options page counts it
    const off: Settings = { values: { ...DEFAULT_SETTINGS, notifyTurn: false } }
    expect(lineAt(NOTICES, 'Turn complete', off)).toMatch(/^Turn complete +► +○ off$/)
    expect(lineAt({ ...UI, view: 'options' }, 'Notification events', off)).toMatch(/^Notification events +4\/5 ▸$/)
  })

  test('in Hungarian', () => {
    const lines = page({ ...NOTICES, lang: 'hu' }).map(lineOf)
    expect(lines[1]).toBe('Értesítések')
    expect(lines.find(l => l.startsWith('Agent vár'))).toMatch(/^Agent vár +► +● be$/)
    expect(lines.find(l => l.startsWith('Szünet'))).toMatch(/^Szünet +− 10mp \+$/)
    expect(lines.at(-2)).toBe('► most küld egy próbát')
  })

  test('after the events, the gap: `− 10s +`, the time in the times’ color, the buttons walking 0 · 5 · 10 · 20 · 30 · 60 s (plan 19 §4)', () => {
    const rows = page()
    const lines = rows.map(lineOf)
    const gap = lines.findIndex(l => l.startsWith('Gap'))
    expect(lines[gap]).toMatch(/^Gap +− 10s \+$/)
    expect(lines[gap + 1]).toBe('  one of a kind at most this often; the rest merged')
    // after the last event, before the note
    expect(gap).toBeGreaterThan(lines.findIndex(l => l.startsWith('Red alert')))
    const segs = rows[gap]!.kind !== 'keys' ? rows[gap]!.segs : []
    expect(segs.find(x => x.text === '10s')?.color).toBe(TIME_COLOR)
    expect(segs.find(x => x.key === 'option:noticeGap:down')?.press).toEqual({ kind: 'option', field: 'noticeGap', value: 5 })
    expect(segs.find(x => x.key === 'option:noticeGap:up')?.press).toEqual({ kind: 'option', field: 'noticeGap', value: 20 })
    const at = (n: number) => page(NOTICES, 56, undefined, { values: { ...DEFAULT_SETTINGS, noticeGap: n } })
    const segsAt = (n: number) => at(n).flatMap(r => (r.kind !== 'keys' && lineOf(r).startsWith('Gap') ? r.segs : []))
    // 0 is off, no time; nothing lower
    expect(at(0).map(lineOf).find(l => l.startsWith('Gap'))).toMatch(/^Gap +− off \+$/)
    expect(segsAt(0).find(x => x.key === 'option:noticeGap:down')).toBeUndefined()
    expect(segsAt(0).find(x => x.key === 'option:noticeGap:up')?.press).toMatchObject({ value: 5 })
    // 60 s the last; one set in /config off the list steps to its neighbours
    expect(at(60).map(lineOf).find(l => l.startsWith('Gap'))).toMatch(/^Gap +− 1m00s \+$/)
    expect(segsAt(60).find(x => x.key === 'option:noticeGap:up')).toBeUndefined()
    expect(segsAt(15).find(x => x.key === 'option:noticeGap:down')?.press).toMatchObject({ value: 10 })
    expect(segsAt(15).find(x => x.key === 'option:noticeGap:up')?.press).toMatchObject({ value: 20 })
  })

  test('it fits every width in every language; a short pane drops the lines about them, then the note', () => {
    for (const cols of [36, 44, 56, 72, 120]) {
      for (const l of LANGS) {
        for (const rows of [undefined, 24, 16, 12]) {
          const drawn = page({ ...NOTICES, lang: l.code }, cols, rows)
          for (const row of drawn) expect(rowWidth(row) <= cols, `${l.code} ${cols}: ${lineOf(row)}`).toBe(true)
          if (rows !== undefined) expect(drawn.length <= rows, `${l.code} ${cols}×${rows}`).toBe(true)
        }
      }
    }
    // a short pane pages (plan 27): the lines about them stay, a page away
    const short = page(NOTICES, 56, 16).map(lineOf)
    expect(short.some(l => l.startsWith('  when an agent'))).toBe(true)
    expect(short.at(-1)).toBe('j: ▼  o: back  h: help')
  })

  test('the last notification’s outcome under the heading (plan 14): its sign, what came of it, its time', () => {
    const at = NOW - 60_000
    const time = new Date(at).toTimeString().slice(0, 5)
    const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' && row.kind !== 'input' ? row.segs : [])
    const draw = (lastNotice?: TreeNotice, ui: TreeUi = NOTICES, cols = 56, rows?: number) =>
      layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false, ...(lastNotice ? { lastNotice } : {}) })
    // none yet: no line
    expect(draw().map(lineOf)[2]).toBe('─'.repeat(56))
    const windows = draw({ at, kind: 'windows' })
    expect(lineOf(windows[2]!)).toMatch(new RegExp(`^last: ✓ sent as a Windows notification +${time}$`))
    expect(segsOf(windows[2]).find(x => x.text === '✓')?.color).toBe('success')
    expect(segsOf(windows[2]).find(x => x.text.includes(time))?.color).toBe(TIME_COLOR)
    expect(lineOf(draw({ at, kind: 'sent', channel: 'client' })[2]!)).toMatch(/^last: ✓ sent \(client\) +\d\d:\d\d$/)
    const not = draw({ at, kind: 'not', reason: 'no-channel' })
    expect(lineOf(not[2]!)).toMatch(/^last: ✗ no notification was shown \(no-channel\) +\d\d:\d\d$/)
    expect(segsOf(not[2]).find(x => x.text === '✗')?.color).toBe('error')
    expect(lineOf(draw({ at, kind: 'windows' }, { ...NOTICES, lang: 'hu' })[2]!)).toMatch(/^utolsó: ✓ Windows-értesítésként elküldve +\d\d:\d\d$/)
    // every width, every language, short panes: it fits, and gives way after the lines about the events
    for (const cols of [36, 44, 56, 72, 120]) {
      for (const l of LANGS) {
        for (const rows of [undefined, 24, 16, 12, 11]) {
          const drawn = draw({ at, kind: 'not', reason: 'no-channel' }, { ...NOTICES, lang: l.code }, cols, rows)
          for (const row of drawn) expect(rowWidth(row) <= cols, `${l.code} ${cols}: ${lineOf(row)}`).toBe(true)
          if (rows !== undefined) expect(drawn.length <= rows, `${l.code} ${cols}×${rows}`).toBe(true)
        }
      }
    }
    // it stays under the heading, however short the pane: the rows under it page (plan 27)
    const short = (rows: number) => draw({ at, kind: 'windows' }, NOTICES, 56, rows).map(lineOf)
    expect(short(16)[2]).toMatch(/^last: /)
    expect(short(12)[2]).toMatch(/^last: /)
    expect(short(12).at(-2)).toMatch(/^▲  ▼  1–\d+ \/ \d+$/)
  })

  test('an option a policy locks shows its value with no button; ► still sends it', () => {
    const rows = page(NOTICES, 56, undefined, { values: DEFAULT_SETTINGS, locked: ['notifyFailed'] })
    const failure = rows.find(r => lineOf(r).startsWith('Failure'))!
    expect(failure.kind !== 'keys' && failure.segs.filter(x => x.press !== undefined).map(x => x.press)).toEqual([{ kind: 'testNotice', event: 'failed' }])
  })
})

// ── the whole tree a page at a time (plan 13) ───────────────────────────

describe('the whole tree a page at a time (plan 13)', () => {
  /** The busy tree with 26 more agents, every fifth done: far more than a short pane holds. */
  const extras = (): TreeAgent[] =>
    Array.from({ length: 26 }, (_, i) => ({
      id: `x${i}`,
      description: `Extra agent ${i}`,
      type: 'Explore',
      state: i % 5 === 0 ? ('done' as const) : ('running' as const),
      since: NOW,
      startedAt: NOW - 1000 * i,
      ...(i % 5 === 0 ? { endedAt: NOW } : {}),
      tools: 0,
      model: 'claude-haiku-5-5',
      effort: 'low',
    }))
  const crowd = (): TreeState => {
    const s = busyTree()
    return { ...s, agents: [...s.agents, ...extras()] }
  }
  const draw = (treeAt: number | undefined, rows = 24, cols = 56, ui: TreeUi = UI, s = crowd(), look?: 'hud') =>
    layout(s, { ...ui, ...(treeAt !== undefined ? { treeAt } : {}) }, { cols, rows, now: NOW, frame: 0, animate: false, ...(look ? { look, theme: 'dark' as const } : {}) })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' && row.kind !== 'input' ? row.segs : [])
  const pager = (rows: Row[]) => rows.find(r => segsOf(r).some(x => x.key === 'tree:close'))
  const segOf = (row: Row | undefined, key: string) => segsOf(row).find(x => x.key === key)
  /** Whom the tree's rows show, in order: `main`, an agent's id, a run's, the `+ n finished` row. */
  const who = (rows: Row[]) =>
    rows.flatMap(r => {
      if (r.kind === 'keys' || r.kind === 'input') return []
      if (r.role === 'main') return ['main']
      if (r.agent) return [r.agent]
      if (r.kind === 'press' && r.run) return [`run:${r.run}`]
      if (r.kind === 'press' && r.key === 'finished') return ['finished']
      return []
    })

  test('pressing `+ n more` opens it; until then the rows that matter most stay', () => {
    const plain = draw(undefined)
    const more = plain.find(r => r.kind === 'press' && r.key === 'more')
    expect(more?.kind === 'press' && more.press).toEqual({ kind: 'treeAt', at: 0, focus: 'tree:down' })
    expect(lineOf(more!)).toMatch(/^└─ \+ \d+ more/)
    expect(pager(plain)).toBeUndefined()
    // `+ n finished` still shows the finished agents, as `f` does
    const tall = draw(undefined, 1000)
    const finished = tall.find(r => r.kind === 'press' && r.key === 'finished')
    expect(finished?.kind === 'press' && finished.press).toEqual({ kind: 'finished' })
  })

  test('a page is a slice of the whole list in the tree’s order, a row a node; pages overlap by one row; ▲ and ▼ dim at the ends', () => {
    const order = who(draw(undefined, 1000))
    const first = draw(0)
    const shown = who(first)
    const size = shown.length
    expect(size > 2 && size < order.length).toBe(true)
    expect(shown).toEqual(order.slice(0, size))
    // a row a node: nothing but the nodes' own rows between the separator and the paging row
    const sep = first.findIndex(r => lineOf(r) === '─'.repeat(56))
    expect(first.indexOf(pager(first)!) - sep - 1).toBe(size)
    expect(lineOf(pager(first)!)).toMatch(new RegExp(`^▲  ▼  1–${size} / ${order.length} +×$`))
    expect(segOf(pager(first), 'tree:up')).toBeUndefined()
    expect(segsOf(pager(first)).find(x => x.text === '▲')?.dim).toBe(true)
    expect(segOf(pager(first), 'tree:down')?.press).toEqual({ kind: 'treeAt', at: size - 1, focus: 2 * size - 1 < order.length ? 'tree:down' : 'tree:up' })
    // the next page starts with the last row of this one
    const second = draw(size - 1)
    expect(who(second)).toEqual(order.slice(size - 1, 2 * size - 1))
    expect(who(second)[0]).toBe(shown.at(-1))
    expect(segOf(pager(second), 'tree:up')?.press).toEqual({ kind: 'treeAt', at: 0, focus: 'tree:down' })
    // the last page, however far one asks: ▼ dim
    const last = draw(999)
    expect(who(last)).toEqual(order.slice(order.length - size))
    expect(segOf(pager(last), 'tree:down')).toBeUndefined()
    expect(lineOf(pager(last)!)).toMatch(new RegExp(`^▲  ▼  ${order.length - size + 1}–${order.length} / ${order.length} +×$`))
    // × goes back to the rows that matter most
    expect(segOf(pager(first), 'tree:close')?.press).toEqual({ kind: 'treeAt', focus: 'more' })
  })

  test('after a paging press the focus ring stays on the arrow while it still leads somewhere, else goes to the other (plan 19 §3)', () => {
    const order = who(draw(undefined, 1000))
    // a pane short enough for three pages at least
    const rows = [22, 20, 18].find(h => {
      const size = who(draw(0, h)).length
      return size >= 3 && order.length - size >= 2 * (size - 1)
    })!
    expect(rows).toBeDefined()
    const at = (treeAt: number) => pager(draw(treeAt, rows))
    const size = who(draw(0, rows)).length
    const step = size - 1
    const lastAt = order.length - size
    // ▼ from the first page to a middle one: ▼ leads on, the ring stays
    expect(segOf(at(0), 'tree:down')?.press).toMatchObject({ at: step, focus: 'tree:down' })
    // ▲ from a page two down: not at the top yet, the ring stays on ▲
    expect(segOf(at(2 * step), 'tree:up')?.press).toMatchObject({ at: step, focus: 'tree:up' })
    // ▼ onto the last page: ▼ dims there, so the ring goes to ▲
    expect(segOf(at(lastAt - 1), 'tree:down')?.press).toMatchObject({ at: lastAt, focus: 'tree:up' })
    // ▲ onto the first page: ▲ dims there, so the ring goes to ▼
    expect(segOf(at(step), 'tree:up')?.press).toMatchObject({ at: 0, focus: 'tree:down' })
  })

  test('the lines keep their place in the tree: a run’s agents hang under it in the window too', () => {
    const wf = workflowTree()
    const s: TreeState = { ...wf, agents: [...wf.agents, ...extras()] }
    const guide = (r: Row) => lineOf(r).match(/^[ │├└─]*/)![0]
    const nodes = (rows: Row[]) => rows.filter(r => r.kind !== 'keys' && r.kind !== 'input' && (r.agent !== undefined || (r.kind === 'press' && r.run !== undefined)))
    const idOf = (r: Row) => (r.kind !== 'keys' && r.kind !== 'input' ? (r.agent ?? r.run ?? '') : '')
    const whole = new Map(nodes(draw(undefined, 1000, 56, UI, s)).map(r => [idOf(r), guide(r)]))
    let members = 0
    for (const treeAt of [0, 4, 8, 12, 16, 999]) {
      for (const r of nodes(draw(treeAt, 20, 56, UI, s))) {
        expect(guide(r), lineOf(r)).toBe(whole.get(idOf(r)))
        if (guide(r).startsWith('│  ')) members += 1
      }
    }
    // the run's agents were among them
    expect(members > 0).toBe(true)
  })

  test('it goes back by itself where the whole tree fits; a panel narrows the window, and with no room left the paging row goes too', () => {
    expect(pager(draw(0, 1000))).toBeUndefined()
    expect(pager(draw(5, 60))).toBeUndefined()
    expect(who(draw(5, 60))).toEqual(who(draw(undefined, 1000)))
    // a choice panel open: a smaller window, the pane's rows kept
    const panel = draw(0, 30, 56, { ...UI, picker: 'effort' })
    expect(panel.length <= 30).toBe(true)
    expect(pager(panel)).toBeDefined()
    expect(who(panel).length < who(draw(0, 30)).length).toBe(true)
    // a smaller window still where the panel leaves little room; none at all, no window and no paging row
    expect(who(draw(0, 12, 56, { ...UI, picker: 'model' }))).toHaveLength(2)
    expect(pager(draw(0, 12, 56, { ...UI, picker: 'model' }))).toBeDefined()
    const none = draw(0, 10, 56, { ...UI, picker: 'model' })
    expect(who(none)).toEqual([])
    expect(pager(none)).toBeUndefined()
  })

  test('every width, every language, classic and HUD: the window and its paging row fit the pane', { timeoutMs: 30_000 }, () => {
    for (const cols of [36, 44, 56, 72, 120]) {
      for (const l of LANGS) {
        for (const look of [undefined, 'hud'] as const) {
          for (const rows of [12, 16, 24]) {
            for (const treeAt of [0, 5, 999]) {
              const which = `${l.code} ${cols}×${rows} ${look ?? 'classic'} @${treeAt}`
              const drawn = draw(treeAt, rows, cols, { ...UI, lang: l.code }, crowd(), look)
              for (const row of drawn) expect(rowWidth(row) <= cols, `${which}: ${lineOf(row)}`).toBe(true)
              expect(drawn.length <= rows, which).toBe(true)
              // where the tree shows, its paging row does
              if (who(drawn).length > 0) expect(pager(drawn), which).toBeDefined()
            }
          }
        }
      }
    }
  })

  test('with a choice panel or the message panel open, and in motion: every row fits, the window shrinks', { timeoutMs: 30_000 }, () => {
    for (const cols of [36, 56, 120]) {
      for (const lang of ['en', 'hu', 'ja', 'de'] as const) {
        for (const extra of [{ picker: 'model' as const }, { picker: 'lang' as const }, { picker: 'agentEffort' as const }, { compose: 'a1' }]) {
          for (const rows of [16, 24, 30]) {
            for (const look of [undefined, 'hud'] as const) {
              const which = `${lang} ${cols}×${rows} ${look ?? 'classic'} ${JSON.stringify(extra)}`
              const drawn = draw(0, rows, cols, { ...UI, lang, ...extra }, crowd(), look)
              for (const row of drawn) expect(rowWidth(row) <= cols, `${which}: ${lineOf(row)}`).toBe(true)
              expect(drawn.length <= rows, which).toBe(true)
              if (who(drawn).length > 0) expect(pager(drawn), which).toBeDefined()
            }
          }
        }
      }
    }
    // in motion, the HUD's comet and the classic pulse within the window: every frame keeps every row's width
    for (const look of [undefined, 'hud'] as const) {
      for (let frame = 0; frame < 24; frame++) {
        const drawn = layout(crowd(), { ...UI, treeAt: 6 }, { cols: 56, rows: 24, now: NOW, frame, animate: true, ...(look ? { look, theme: 'dark' as const } : {}) })
        for (const row of drawn) expect(rowWidth(row) <= 56, `${look ?? 'classic'} frame ${frame}: ${lineOf(row)}`).toBe(true)
        expect(drawn.length <= 24).toBe(true)
        expect(pager(drawn)).toBeDefined()
      }
    }
  })

  test('in the HUD the window stands between the rails, its trunk heavy', () => {
    const lines = draw(6, 24, 56, UI, crowd(), 'hud').map(lineOf)
    const rail = lines.findIndex(l => /^┌┄+ \d+ running/.test(l))
    const paging = lines.findIndex(l => /^▲  ▼  \d+–\d+ \/ \d+ +×$/.test(l))
    expect(rail >= 0 && paging > rail + 1).toBe(true)
    for (const l of lines.slice(rail + 1, paging)) expect(l, l).toMatch(/^┣━ /)
  })
})

// ── the Forge HUD in motion (plan 08, F2 and F3) ────────────────────────

describe('the Forge HUD in motion (plan 08, F2 and F3)', () => {
  const at = (o: Partial<LayoutOptions> = {}, s = busyTree(), ui: TreeUi = UI) =>
    layout(s, ui, { cols: 56, now: NOW, frame: 0, animate: true, look: 'hud', theme: 'dark', ...o })
  const cellsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs.flatMap(x => Array.from(x.text).map(ch => ({ ...x, text: ch }))) : [])
  const rowOf = (rows: Row[], start: string) => rows.find(r => lineOf(r).startsWith(start))
  /** Fresh events: an agent just started, one just done, one just failed, a log row just written, an advisor call just made. */
  const fresh = () => {
    const s = busyTree()
    s.agents = s.agents.map(a =>
      a.description === 'Scan API routes'
        ? { ...a, startedAt: NOW - 100 }
        : a.state === 'done'
          ? { ...a, endedAt: NOW - 100 }
          : a.state === 'failed'
            ? { ...a, endedAt: NOW - 100 }
            : a,
    )
    s.log = [{ ...s.log[0]!, at: NOW - 300 }, ...s.log.slice(1)]
    const calls = s.advisor.calls
    s.advisor = { ...s.advisor, calls: [...calls.slice(0, -1), { ...calls[calls.length - 1]!, at: NOW - 100 }] }
    return s
  }

  test('a comet runs down the trunk: a white head, a two-cell tail; it leaves the core lit', () => {
    const main = (rows: Row[]) => rows.findIndex(r => lineOf(r).startsWith('⬢ main'))
    const rows = at({ frame: 3 })
    const m = main(rows)
    const col0 = rows.slice(m, m + 6).map(r => cellsOf(r)[0])
    // frame 3: the head three rows down from the core, its tail above it
    expect(col0[3]).toMatchObject({ color: '#FFFFFF', bold: true })
    expect(col0[2]?.color).toBe('#9FF6FF')
    expect(col0[1]?.color).toBe('#5FE9F7')
    // frame 0: the core lights as it sends one
    const sent = at({ frame: 0 })
    expect(cellsOf(sent[main(sent)])[0]).toMatchObject({ text: '⬢', color: '#FFFFFF' })
    // it turns onto a branch it passes: the head on a ┣ lights its ━
    for (let f = 0; f < 20; f++) {
      const r = at({ frame: f })
      const row = r.find(x => cellsOf(x)[0]?.text === '┣' && cellsOf(x)[0]?.color === '#FFFFFF')
      if (row) {
        expect(cellsOf(row)[1]).toMatchObject({ text: '━', color: '#FFFFFF' })
        return
      }
    }
    throw new Error('the head never passed a branch')
  })

  test('the title: a light sweeps its rule; the lamp breathes, and blinks when critical; the core beats while main works', () => {
    const rule = (f: number) => cellsOf(at({ frame: f })[0]).filter(c => c.text === '━').map(c => c.color)
    expect(rule(10)).not.toEqual(rule(30))
    expect(rule(10).some(c => c !== '#1F5E6B')).toBe(true)
    const hot = busyTree()
    hot.main.contextPercent = 93
    const lamp = (f: number) => cellsOf(at({ frame: f }, hot)[0]).find(c => c.text === '◉')?.color
    expect(lamp(0)).not.toBe(lamp(4))
    const core = (f: number) => cellsOf(rowOf(at({ frame: f }), '⬢ main')).find(c => c.text === '⬢')?.color
    // frame 4 is half a beat (frame 0 is the comet's flash at the core)
    expect(core(4)).not.toBe(core(8))
  })

  test('events: the newest log row types in, the advisor’s ◆ flashes, a new name types in, a finish flashes, a failure glitches', () => {
    const rows = at({ frame: 5 }, fresh())
    const log = rows.find(r => r.kind === 'text' && r.role === 'log')!
    expect(lineOf(log)).toContain('▌')
    expect(lineOf(log)).not.toContain('called by main')
    expect(cellsOf(rows.find(r => lineOf(r).startsWith('◆')))[0]).toMatchObject({ text: '◆', color: '#FFFFFF' })
    const scan = fresh().agents.find(a => a.description === 'Scan API routes')!.id
    const born = rows.find(r => r.kind !== 'keys' && r.kind !== 'input' && r.agent === scan)!
    expect(lineOf(born)).not.toContain('Scan API routes')
    expect(lineOf(born)).toContain('▌')
    const done = rows.find(r => lineOf(r).includes('Run test suite'))!
    expect(cellsOf(done).find(c => c.text === '✓')?.color).toBe('#FFFFFF')
    const failed = rows.find(r => r.kind !== 'keys' && r.kind !== 'input' && r.agent !== undefined && lineOf(r).includes('✗'))!
    expect(lineOf(failed)).toMatch(/[▓▒░█▚▞▙▟▛▜]/)
    expect(rowWidth(failed)).toBe(56)
    // a second later all of it stands still again
    const later = at({ frame: 5, now: NOW + 2000 }, fresh())
    expect(lineOf(later.find(r => r.kind === 'text' && r.role === 'log')!)).toContain('called by main')
    expect(later.some(r => lineOf(r).includes('Scan API routes'))).toBe(true)
    expect(later.some(r => /[▓▒░█▚▞▙▟▛▜]/.test(lineOf(r)))).toBe(false)
  })

  test('a waiting agent’s ‖ blinks; a red bar pulses', () => {
    const wait = (f: number) => cellsOf(at({ frame: f }).find(r => lineOf(r).includes('Migrate session store'))).find(c => c.text === '‖')?.color
    expect(wait(0)).not.toBe(wait(4))
    // A lit cell the running light is not on (the 5th), at the wave's low and its high. The test before
    // looked at the first cell, which the running light is on at frame 0: it could not fail (review of 2026-11-20).
    const lit = (s: TreeState, f: number) => cellsOf(rowOf(at({ frame: f }, s), 'CTX')).filter(c => c.text === '▌')[4]?.color
    const hot = busyTree()
    hot.main.contextPercent = 93
    expect(lit(hot, 0)).toBeDefined()
    expect(lit(hot, 0)).not.toBe(lit(hot, 8))
    // a bar not in red stands steady
    const calm = busyTree()
    calm.main.contextPercent = 55
    expect(lit(calm, 0)).toBe(lit(calm, 8))
  })

  test('the core beats only while the main session works; the title’s light sweeps left to right (review of 2026-11-20)', () => {
    const core = (busy: boolean, f: number) => {
      const s = busyTree()
      s.main.isBusy = busy
      return cellsOf(rowOf(at({ frame: f }, s), '⬢')).find(c => c.text === '⬢')?.color
    }
    // idle the core keeps its violet, but for the comet's white as it sends one; at work it beats through lighter violets
    const colors = (busy: boolean) => new Set(Array.from({ length: 16 }, (_, f) => core(busy, f)))
    const still = new Set(['#8573FA', '#FFFFFF'])
    expect([...colors(false)].every(c => still.has(c!)), [...colors(false)].join(' ')).toBe(true)
    expect([...colors(true)].some(c => !still.has(c!)), [...colors(true)].join(' ')).toBe(true)
    const litRule = (f: number) => {
      const cells = cellsOf(at({ frame: f })[0]).filter(c => c.text === '━')
      const base = cells[0]!.color
      return cells.map((c, i) => (c.color !== base ? i : -1)).filter(i => i >= 0)
    }
    const a = litRule(10)
    expect(a.length > 0).toBe(true)
    expect(litRule(11)).toEqual(a.map(i => i + 1))
  })

  test('the advisor’s ◆ flashes, and a log row types in, when the pane learns of them, seconds after they began (review of 2026-11-20)', () => {
    const s = busyTree()
    const calls = s.advisor.calls
    s.advisor = { ...s.advisor, calls: [...calls.slice(0, -1), { ...calls[calls.length - 1]!, at: NOW - 6000, seen: NOW - 100 }] }
    s.log = [{ ...s.log[0]!, at: NOW - 6000, seen: NOW - 300 }, ...s.log.slice(1)]
    const rows = at({ frame: 5 }, s)
    expect(cellsOf(rows.find(r => lineOf(r).startsWith('◆')))[0]).toMatchObject({ text: '◆', color: '#FFFFFF' })
    expect(lineOf(rows.find(r => r.kind === 'text' && r.role === 'log')!)).toContain('▌')
  })

  test('the fast pace lasts for each kind of effect: a log row, an advisor call, a start, an end (review of 2026-11-20)', () => {
    const quiet = emptyTree(NOW - 600_000)
    expect(effectsEnd(quiet)).toBe(0)
    const one = (fields: Partial<TreeState['agents'][number]>): TreeState['agents'][number] => ({ id: 'x', description: 'x', type: 'Explore', state: 'running', since: NOW, startedAt: NOW, tools: 0, ...fields })
    expect(effectsEnd({ ...quiet, log: [{ at: NOW - 9000, seen: NOW, kind: 'run', label: 'x', text: 'done' }] })).toBe(NOW + EFFECT_MS.type)
    expect(effectsEnd({ ...quiet, advisor: { total: 1, calls: [{ at: NOW - 9000, seen: NOW }] } })).toBe(NOW + EFFECT_MS.advisor)
    expect(effectsEnd({ ...quiet, agents: [one({})] })).toBe(NOW + EFFECT_MS.spawn)
    expect(effectsEnd({ ...quiet, agents: [one({ state: 'done', startedAt: NOW - 60_000, endedAt: NOW })] })).toBe(NOW + Math.max(EFFECT_MS.done, EFFECT_MS.glitch))
  })

  test('a panel unfolds a row at a time as it opens', () => {
    const ui: TreeUi = { ...UI, picker: 'model' }
    const opening = at({ openedAt: NOW - 100 }, busyTree(), ui).map(lineOf)
    expect(opening.some(l => l.startsWith('┏━━ SESSION MODEL'))).toBe(true)
    expect(opening.some(l => l.includes('Opus Plan'))).toBe(false)
    const open = at({ openedAt: NOW - 1000 }, busyTree(), ui).map(lineOf)
    expect(open.some(l => l.includes('Opus Plan'))).toBe(true)
  })

  test('a scan line lights the frame’s lines, never the text', () => {
    const rail = (f: number) => cellsOf(at({ frame: f })[1]).find(c => c.text === '┄')?.color
    expect(rail(3)).not.toBe(rail(20))
    const label = (f: number) => cellsOf(at({ frame: f })[1]).find(c => c.text === 'C')?.color
    expect(label(3)).toBe(label(20))
  })

  test('the radar sweeps the empty tree where there is room; a narrow or short pane keeps the words alone', () => {
    const braille = (rows: Row[]) => rows.some(r => /[⠁-⣿]/.test(lineOf(r).replace(/[⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]/g, '')))
    const empty = emptyTree(NOW)
    const rows = at({ frame: 4 }, empty)
    expect(braille(rows)).toBe(true)
    expect(rows.some(r => lineOf(r).includes('◌ No subagents yet.'))).toBe(true)
    expect(at({ frame: 5 }, empty).map(lineOf)).not.toEqual(rows.map(lineOf))
    expect(braille(at({ cols: 36 }, empty))).toBe(false)
    expect(braille(layout(empty, UI, { cols: 56, rows: 14, now: NOW, frame: 4, animate: true, look: 'hud' }))).toBe(false)
    // the classic look: the words alone, as ever
    expect(braille(layout(empty, UI, { cols: 56, now: NOW, frame: 4, animate: true }))).toBe(false)
  })

  test('the radar never pushes out a rail or a log row: it stands only where everything else still fits', () => {
    const s = { ...busyTree(), agents: [], runs: [] }
    const rails = (r: Row[]) => r.filter(x => x.kind === 'text' && x.role === 'rail' && x.rail?.label !== undefined && x.rail.label !== 'log').length
    const logs = (r: Row[]) => r.filter(x => x.kind === 'text' && x.role === 'log').length
    const radar = (r: Row[]) => r.some(x => x.kind === 'text' && x.role === 'radar')
    for (const rows of [16, 18, 20, 22, 24, 26, 28, 30, 34, 40]) {
      const classic = layout(s, UI, { cols: 56, rows, now: NOW, frame: 0, animate: true })
      const hud = layout(s, UI, { cols: 56, rows, now: NOW, frame: 0, animate: true, look: 'hud', theme: 'dark' })
      expect(rails(hud), `${rows} rows: the rails`).toBe(rails(classic))
      expect(logs(hud), `${rows} rows: the log`).toBe(logs(classic))
      expect(hud.length <= rows, `${rows} rows`).toBe(true)
      if (radar(hud)) expect(classic.length + RADAR.h - 2 <= rows, `${rows} rows: room for the radar`).toBe(true)
    }
    expect(radar(layout(s, UI, { cols: 56, rows: 40, now: NOW, frame: 0, animate: true, look: 'hud' }))).toBe(true)
    expect(radar(layout(s, UI, { cols: 56, rows: 20, now: NOW, frame: 0, animate: true, look: 'hud' }))).toBe(false)
  })

  test('the squad bar never shifts the tree: the run’s own line in its description row stays over its agents’ branches (the user’s screenshot of 2026-11-20)', () => {
    // As in elcsuszas.jpg: a run, the last node under main, opened, its description filling its row.
    const about = 'Three Haiku agents, each replies with a single word'
    let s: TreeState = emptyTree(NOW - 60_000)
    s = { ...s, main: { ...s.main, model: 'claude-opus-5-5', isBusy: true, turnStartedAt: NOW - 9000, prompt: 'have the hooks and tests folders reviewed' } }
    s = runLaunched(s, { runId: 'wf_1', name: 'one-word-trio', about, taskId: 't1' }, NOW - 5000)
    for (const i of [1, 2, 3]) {
      s = spawned(s, { agentId: `m${i}`, description: `word ${i}`, type: 'workflow-subagent', model: 'claude-haiku-5-5', workflow: true, run: 'wf_1' }, NOW - 4000)
      s = turnCompleted(s, { agentId: `m${i}`, reason: 'answer' }, NOW - 3000)
    }
    s = runNoticed(s, { taskId: 't1', status: 'completed', durationMs: 2000 }, NOW - 2000)
    for (const cols of [44, 50, 54, 56, 60, 72, 120]) {
      for (const look of ['classic', 'hud'] as const) {
        // descriptions of every length about the row's: shorter, just filling it, longer
        for (const text of [about.slice(0, 20), about.slice(0, cols - 5), about.slice(0, cols - 4), `${about} ${about}`]) {
          const t: TreeState = { ...s, runs: s.runs!.map(r => ({ ...r, about: text })) }
          const lines = layout(t, { ...UI, openRuns: ['wf_1'] }, { cols, now: NOW, frame: 3, animate: true, look, theme: 'dark' }).map(lineOf)
          const desc = lines.findIndex(l => /[│┃] .*(▌|Three)/.test(l) && !/[├└┣┗]/.test(l))
          const word = lines.findIndex(l => l.includes('word 1'))
          const which = `${look} ${cols} "${text.slice(0, 12)}…" (${text.length})`
          expect(desc >= 0 && word === desc + 1, which).toBe(true)
          // the description row's line in the column its agents branch from
          expect(lines[desc]!.search(/[│┃]/), `${which}: ${lines[desc]} / ${lines[word]}`).toBe(lines[word]!.search(/[├└┣┗]/))
          expect(width(lines[desc]!) <= cols, which).toBe(true)
        }
      }
    }
  })

  test('a workflow run’s squad bar: a cell an agent before its description, in its state’s color', () => {
    const rows = at({ frame: 3 }, workflowTree())
    const about = rows.find(r => r.kind === 'text' && r.role === 'about')!
    expect(lineOf(about)).toMatch(/^┃  │ ▌{6} Review changed files/)
    const colors = cellsOf(about).filter(c => c.text === '▌').map(c => c.color)
    expect(colors.slice(0, 4)).toEqual(['#3DDC84', '#3DDC84', '#3DDC84', '#3DDC84'])
    expect(colors[5]).toBe('#FF4D6D')
    // the one at work (m1, Haiku) in its model's color, shimmering: it changes from frame to frame, the others stand (review of 2026-11-20)
    const at4 = (f: number) => cellsOf(at({ frame: f }, workflowTree()).find(r => r.kind === 'text' && r.role === 'about')).filter(c => c.text === '▌').map(c => c.color)
    const [a, b] = [at4(0), at4(2)]
    expect(a[4]).not.toBe(b[4])
    expect([a[4], b[4]]).toContain('success')
    expect(a.filter((_, i) => i !== 4)).toEqual(b.filter((_, i) => i !== 4))
  })

  test('a new agent’s branch lights white as it starts (review of 2026-11-20)', () => {
    const scan = fresh().agents.find(a => a.description === 'Scan API routes')!.id
    // every cell of its branch white; the comets run over it the same way at a frame, so set one frame against itself two seconds later
    const allWhite = (frame: number, now = NOW) => {
      const row = at({ frame, now }, fresh()).find(r => r.kind !== 'keys' && r.kind !== 'input' && r.agent === scan)!
      const branch = cellsOf(row).filter(c => c.part === 'guide' && c.text.trim() !== '')
      return branch.length > 0 && branch.every(c => c.color === '#FFFFFF')
    }
    const frames = Array.from({ length: 16 }, (_, f) => f)
    expect(frames.some(f => allWhite(f) && !allWhite(f, NOW + 2000))).toBe(true)
  })

  test('the boot sequence: the title types in, the systems report OK, a bar fills, the pane draws itself in', () => {
    const lines = (since: number) => at({ bootAt: NOW - since, frame: 2 }).map(lineOf)
    const early = lines(900)
    expect(early[0]).toMatch(/^◢◤ AGENT TREE \/\/ FORGE/)
    expect(early.some(l => /^▸ CORE +Opus 5\.5 · high ·+ OK$/.test(l))).toBe(true)
    expect(early.some(l => /^▸ CTX +47% ·+ OK$/.test(l))).toBe(true)
    expect(early.some(l => l.startsWith('┌ CORE'))).toBe(false)
    const bar = lines(1500)
    expect(bar.some(l => /^▌+$/.test(l.trim()))).toBe(true)
    const drawing = lines(2000)
    expect(drawing.some(l => l.startsWith('┌ CORE'))).toBe(true)
    expect(drawing.at(-1)!.trim()).toBe('')
    const done = lines(3000)
    expect(done).toEqual(at({ frame: 2 }).map(lineOf))
    // as many rows as the pane; the boot's own rows the pane's width, none wider
    for (const since of [100, 900, 1500, 2000]) {
      const rows = at({ bootAt: NOW - since })
      expect(rows.length).toBe(at().length)
      for (const r of rows) expect(since < 1700 ? rowWidth(r) === 56 : rowWidth(r) <= 56, `${since}: ${lineOf(r)}`).toBe(true)
    }
    // no motion, no boot
    expect(layout(busyTree(), UI, { cols: 56, now: NOW, frame: 0, animate: false, look: 'hud', bootAt: NOW - 100 }).map(lineOf)[1]).toMatch(/^┌ CORE/)
  })

  test('with motion off nothing moves: no live cell, no comet, no effect', () => {
    const rows = layout(fresh(), { ...UI, picker: 'model' }, { cols: 56, now: NOW, frame: 3, animate: false, look: 'hud', theme: 'dark', openedAt: NOW - 50 })
    expect(hasLiveCell(rows)).toBe(false)
    expect(rows.some(r => lineOf(r).includes('▌') && r.kind === 'text' && r.role === 'log')).toBe(false)
    expect(rows.some(r => cellsOf(r).some(c => c.color === '#FFFFFF'))).toBe(false)
    expect(rows.map(lineOf).some(l => l.includes('Opus Plan'))).toBe(true)
  })

  test('the ticker’s fast pace lasts as long as the newest effect', () => {
    const s = fresh()
    expect(effectsEnd(s)).toBe(NOW - 100 + EFFECT_MS.spawn)
    expect(effectsEnd(emptyTree(NOW))).toBe(0)
  })

  // Every language, width, frame and event: some three thousand drawings, seconds on a loaded machine (the kit's limit is 5 s by default).
  test('every row fits in motion: every language, frame and fresh event, the panels opening, the boot', { timeoutMs: 30_000 }, () => {
    for (const cols of [36, 56, 120]) {
      for (const ui of ALL_LANGS) {
        for (const frame of [0, 7, 21]) {
          for (const [s, u, o] of [
            [fresh(), ui, {}],
            [busyTree(), { ...ui, picker: 'lang' as const }, { openedAt: NOW - 100 }],
            [busyTree(), { ...ui, compose: 'a1' }, { openedAt: NOW - 100, rows: 40 }],
            [workflowTree(), { ...ui, openRuns: ['wf_review'] }, {}],
            [emptyTree(NOW), ui, {}],
            [busyTree(), ui, { bootAt: NOW - 700 }],
            [busyTree(), ui, { bootAt: NOW - 2000 }],
          ] as Array<[ReturnType<typeof busyTree>, TreeUi, Partial<LayoutOptions>]>) {
            const rows = layout(s, u, { cols, now: NOW, frame, animate: true, look: 'hud', theme: frame % 2 ? 'dark' : 'light', ...o })
            for (const r of rows) {
              expect(rowWidth(r) <= cols, `${ui.lang} ${cols} f${frame}: ${lineOf(r)}`).toBe(true)
              if (r.kind === 'press') expect(rowWidth(r), `${ui.lang} ${cols} f${frame}: ${lineOf(r)}`).toBe(cols)
            }
          }
        }
      }
    }
  })
})

describe('the message field (the user\u2019s live check of 2026-11-20)', () => {
  // The hint Claude Code 2.1.328 adds after a focused field: ` ⏎ `, and for a
  // field of two lines or more ` · shift+⏎ new line` (or ` · \\⏎ new line`)
  // where the room after the label less that still holds half the columns.
  const hint = (cols: number, room: number, lines: number, form: 'shift+⏎' | '\\⏎'): number => {
    const short = ' ⏎ '
    const long = `${short} · ${form} new line`
    return lines > 1 && room - width(long) >= cols / 2 ? width(long) : width(short)
  }

  test('its blank placeholder leaves room for the engine\u2019s hint, so the label and the hint stay on one line', () => {
    for (const cols of [36, 44, 56, 71, 72, 120]) {
      for (const l of LANGS) {
        for (const lines of [2, 3]) {
          const drawn = layout(busyTree(), { ...UI, lang: l.code, compose: 'a1' }, { cols, rows: 40, now: NOW, frame: 0, animate: false })
          const field = drawn.find(r => r.kind === 'input')
          if (!field || field.kind !== 'input') throw new Error('no field')
          const lead = width(`${field.label}: `)
          const room = cols - lead
          expect(field.room).toBe(room)
          const pad = placeholderCells(cols, room, lines)
          for (const form of ['shift+⏎', '\\⏎'] as const) {
            // the label, the placeholder, the cursor's cell and the hint: within the pane
            expect(lead + pad + 1 + hint(cols, room, lines, form) <= cols, `${l.code} ${cols} ${lines} ${form}`).toBe(true)
          }
          // still most of the line to click on
          expect(pad >= Math.min(room, 8), `${l.code} ${cols}: ${pad}`).toBe(true)
        }
      }
    }
  })
})


// ── the optimizations page and the knowledge base page (plan 22) ─────────

describe('the optimizations page and the knowledge base page (plan 22)', () => {
  const FACTS: KbFacts = {
    case: 'kb',
    live: true,
    core: { files: ['CLAUDE.md', 'AGENTS.md'], bytes: 14_643, tokens: 5_576 },
    topics: { count: 14, bytes: 113_561, folder: 'AI', over: 0 },
    check: { at: NOW - 2 * 3_600_000, verdict: 'leave', byHand: false, further: false, mode: 'quick', saving: { share: 0.12, net: 4.1 }, report: 'AI/.kb/check-20261118-120000.md' },
    changed: { files: ['AGENTS.md', 'AI/testing.md'], appended: [] },
    learn: { mode: 'writes', policy: true, last: { at: NOW - 26 * 3_600_000, entries: 3 } },
    missing: [],
    hash: 'h1',
    marks: {},
  }
  const NONE: KbFacts = { case: 'none', live: true, core: { files: [], bytes: 0, tokens: 0 }, topics: { count: 0, bytes: 0, over: 0 }, learn: { policy: false }, missing: ['ignored'], hash: 'h0', marks: {} }
  // Set up, with trouble: its frame lacks only what does not hold the steps back (plan 30), map rows.
  const TROUBLE: KbFacts = {
    ...FACTS,
    core: { ...FACTS.core, bytes: 20_480, tokens: 7_800 },
    topics: { ...FACTS.topics, over: 1 },
    check: { ...FACTS.check!, verdict: 'split', further: true, at: NOW - 5 * 60_000 },
    changed: { files: ['AGENTS.md'], appended: ['Notes'] },
    learn: { policy: true },
    missing: ['unmapped'],
  }
  // Not set up (plan 30): a CLAUDE.md alone, the guided start; queued; its turn over, waiting for ► write.
  const FRESH: KbFacts = {
    case: 'claude-only',
    live: true,
    core: { files: ['CLAUDE.md'], bytes: 412, tokens: 157 },
    topics: { over: 0 },
    learn: { policy: false },
    missing: ['core', 'map', 'policy', 'learningRule', 'ignored'],
    hash: 'h2',
    marks: {},
  }
  const FRESH_RUN: TreeKb = { facts: FRESH, runs: { init: { at: NOW - 20_000, args: '' } } }
  const FRESH_ASKED: TreeKb = { facts: FRESH, approve: ['init'] }
  const BUSY: TreeKb = {
    facts: TROUBLE,
    compacted: NOW - 60_000,
    runs: { learn: { at: NOW - 60_000, args: '' }, check: { at: NOW - 90_000, started: NOW - 30_000, args: 'thorough', auto: true } },
    approve: ['init', 'learn'],
  }
  // The optimizer (plan 32): a plan that says split, waiting for ► write; a list of edits; the full pass waiting for its
  // word on a large knowledge base, with a run of it under way.
  const OPT_PLAN: TreeKb = { facts: { ...TROUBLE, optimize: { at: NOW - 3 * 60_000, step: 'plan', verdict: 'split', coreBefore: 91_636, coreAfter: 10_506, ratio: 0.496 } } }
  const OPT_TIDY: TreeKb = { facts: { ...FACTS, check: { ...FACTS.check!, verdict: 'tidy' }, optimize: { at: NOW - 60_000, step: 'tidy', edits: 3, applied: 2 } } }
  const OPT_WAIT: TreeKb = {
    facts: { ...FACTS, core: { ...FACTS.core, bytes: 51_145 }, topics: { ...FACTS.topics, bytes: 1_557_496 }, optimize: { at: NOW - 30_000, step: 'full-wait', full: true, wait: { bytes: 1_608_641, low: 41.97, high: 83.94 } } },
    runs: { optimize: { at: NOW - 10_000, started: NOW - 5_000, args: 'tidy full go' } },
  }
  // A check's verdict the optimizer carried out since: its longest word, `tidy it by hand`, with `· done` (plan 32 §15).
  const OPT_DONE: TreeKb = { facts: { ...FACTS, check: { ...FACTS.check!, verdict: 'tidy', byHand: true, at: NOW - 5 * 60_000 }, optimize: { at: NOW - 60_000, step: 'tidy-write', edits: 11, applied: 11 } } }
  // The rule evidence under the last check (plan 33 §7): rules watched, one lately contradicted.
  const RULES: TreeKb = { facts: { ...FACTS, check: { ...FACTS.check!, rules: { watched: 12, contradicted: 1 } } } }
  // Plan 36: a plan of the topic files alone, waiting for ► write, with topic files over their size limit; a tidy that
  // keeps findings as they are, after a check whose one other trouble is a contradiction with the policy's learning line.
  const OPT_TOPICS: TreeKb = { facts: { ...FACTS, topics: { ...FACTS.topics, over: 10 }, optimize: { at: NOW - 60_000, step: 'plan', verdict: 'split', coreBefore: 16_948, coreAfter: 20_681, topics: 10, files: 62 } } }
  const OPT_KEPT: TreeKb = {
    facts: {
      ...FACTS,
      check: { ...FACTS.check!, verdict: 'tidy', at: NOW - 5 * 60_000, contradictions: 1, others: 0, learning: true },
      optimize: { at: NOW - 60_000, step: 'tidy', edits: 0, applied: 0, kept: 31, contradictions: 1, learning: true },
    },
  }
  /** No knowledge base; a whole one; one in trouble with runs and approvals; not read yet; a CLAUDE.md alone, idle, its init running, its init waiting for ► write; the optimizer's four; the rule evidence; plan 36's two. */
  // a core and a policy without the learning rule: set up, the rule's absence said in blue (plan 37)
  const NO_LEARN: TreeKb = { facts: { ...FACTS, missing: ['learningRule'] } }
  const STATES: TreeKb[] = [{ facts: NONE }, { facts: FACTS }, BUSY, {}, { facts: FRESH }, FRESH_RUN, FRESH_ASKED, OPT_PLAN, OPT_TIDY, OPT_WAIT, OPT_DONE, RULES, OPT_TOPICS, OPT_KEPT, NO_LEARN]
  const OPT: TreeUi = { ...UI, view: 'optimize' }
  const KNOW: TreeUi = { ...UI, view: 'knowledge' }
  // The page as read between turns: while Claude's turn runs, nothing on it pulses (the last test of this block).
  const idleTree = (): TreeState => {
    const s = busyTree()
    return { ...s, main: { ...s.main, isBusy: false } }
  }
  const page = (ui: TreeUi, kb: TreeKb = { facts: FACTS }, cols = 56, rows?: number, extra: Partial<LayoutOptions> = {}, tree: TreeState = idleTree()) =>
    layout(tree, ui, { cols, rows, now: NOW, frame: 0, animate: false, kb, ...extra })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs : [])
  const allSegs = (rows: Row[]) => rows.flatMap(segsOf)
  const pressOf = (rows: Row[], key: string) => allSegs(rows).find(x => x.key === key)?.press

  for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
    for (const rows of [undefined, 40, 24, 16, 12, 10]) {
      test(`${cols} columns, ${rows ?? 'all'} rows: every row fits in every language, classic and HUD, with no, a whole, a troubled and an unread knowledge base`, () => {
        for (const ui of ALL_LANGS) {
          for (const view of ['optimize', 'knowledge'] as const) {
            for (const kb of STATES) {
              for (const look of ['classic', 'hud'] as const) {
                const which = `${ui.lang} ${view} ${look} ${cols}×${rows ?? 'all'} ${kb.facts?.case ?? 'unread'}${kb.runs ? ' busy' : ''}${kb.approve ? ' asked' : ''}`
                // Every page of it (plan 27): `▼` leads to the next until there is none.
                const pages: Row[][] = []
                for (let at: number | undefined = undefined; pages.length < 60; ) {
                  const drawn = page({ ...ui, view, pageAt: at }, kb, cols, rows, { look, theme: 'dark' })
                  pages.push(drawn)
                  const next = pressOf(drawn, 'page:down')
                  if (next?.kind !== 'pageAt') break
                  at = next.at
                }
                for (const drawn of pages) {
                  for (const row of drawn) {
                    expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
                    if (row.kind === 'press') expect(rowWidth(row), `${which}: a pressable row fills the width`).toBe(cols)
                  }
                  if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows > ${rows}`).toBe(true)
                  expect(drawn.at(-1)?.kind, which).toBe('keys')
                }
                if (view === 'knowledge') {
                  // nothing is left out, however short the pane: each skill's button is a page away
                  const all = pages.flat()
                  expect(pressOf(all, 'kb:init'), `${which}: ► Init`).toEqual({ kind: 'kbRun', skill: 'init', args: '' })
                  // set up, the check's and the learning's buttons; before it (plan 30), none: they wait for the init
                  const set = kb.facts !== undefined && frameReady(kb.facts)
                  for (const key of ['kb:check:quick', 'kb:check:thorough', 'kb:learn:now', 'kb:learn:propose']) {
                    if (set) expect(pressOf(all, key), `${which}: ${key}`).toBeDefined()
                    else if (kb.facts) expect(pressOf(all, key), `${which}: ${key}`).toBeUndefined()
                  }
                  if (kb.approve?.includes('init')) expect(pressOf(all, 'kb:init:write'), `${which}: ► write`).toEqual({ kind: 'kbRun', skill: 'init', args: 'write' })
                }
              }
            }
          }
        }
      })
    }
  }
  test('a light theme too', () => {
    for (const cols of [36, 56, 78]) for (const ui of ALL_LANGS) for (const view of ['optimize', 'knowledge'] as const) for (const row of page({ ...ui, view }, BUSY, cols, undefined, { look: 'hud', theme: 'light' })) expect(rowWidth(row) <= cols, lineOf(row)).toBe(true)
  })

  test('the optimizations page: a row a technique, the whole row a button with the knowledge base’s state; a line about it; the note; t goes back', () => {
    const rows = page(OPT)
    const lines = rows.map(lineOf)
    expect(lines.slice(0, 3)).toEqual(['Agent Tree // Forge', 'Optimizations', '─'.repeat(56)])
    expect(lines[3]).toMatch(/^Knowledge base +14\.3 KB · ✓ leave it · 2h ago ▸$/)
    expect(rows[3]!.kind === 'press' && rows[3]!.press).toEqual({ kind: 'knowledge' })
    expect(lines[4]).toBe('  what every session loads, kept small')
    expect(lines.at(-2)).toBe('Optimizations save tokens. Each runs only when you ask.')
    expect(lines.at(-1)).toBe('t: back  h: help')
    expect(segsOf(rows[3]).find(x => x.text === '2h ago')?.color).toBe(TIME_COLOR)
    expect(segsOf(rows[3]).find(x => x.text === '✓')?.color).toBe('success')
    // narrow: the state gives way from its end, the arrow stays
    expect(lineOf(page(OPT, { facts: FACTS }, 36)[3]!)).toMatch(/^Knowledge base +14\.3 KB · ✓ ▸$/)
    // over its budget: ▲ before the size; unread: the arrow alone
    expect(lineOf(page(OPT, { facts: TROUBLE })[3]!)).toMatch(/^Knowledge base +▲ 20\.0 KB · ▲ split it further · 5m ago ▸$/)
    expect(lineOf(page(OPT, {})[3]!)).toMatch(/^Knowledge base +▸$/)
    // in Hungarian
    const hu = page({ ...OPT, lang: 'hu' }).map(lineOf)
    expect(hu[1]).toBe('Optimalizálás')
    expect(hu[3]).toMatch(/^Tudásbázis +14,3 KB · ✓ hagyd így · 2ó ezelőtt ▸$/)
    expect(hu.at(-1)).toBe('t: vissza  h: súgó')
  })

  test('the compaction’s row, first on the context page (plan 34 §13): the share and the tokens in blue, ▲ from 75%, the whole row opens its panel on the page (plan 26)', () => {
    const CTX: TreeUi = { ...UI, view: 'compact' }
    // the row, not the page's heading (`Context` too, plan 34 §13)
    const at = (rows: Row[]) => rows.findIndex((r, i) => i > 2 && lineOf(r).startsWith('Context'))
    const rows = page(CTX)
    const i = at(rows)
    expect(lineOf(rows[i]!)).toMatch(/^Context +47% · 94\.0k \/ 200k ▾$/)
    expect(rows[i]!.kind === 'press' && rows[i]!.press).toEqual({ kind: 'picker', id: 'compact' })
    expect(segsOf(rows[i]).find(x => x.text === 'Context')?.color).toBe(TITLE_COLOR)
    expect(segsOf(rows[i]).find(x => x.text === '47%')?.color).toBe(INFO_COLOR)
    expect(lineOf(rows[i + 1]!)).toBe('  compacts the conversation: a summary call')
    // from 75%, where the HUD's lamp says CAUTION: ▲ and the share yellow
    const full = busyTree()
    full.main.contextPercent = 80
    const high = layout(full, CTX, { cols: 56, now: NOW, frame: 0, animate: false, kb: { facts: FACTS } })
    expect(lineOf(high[at(high)]!)).toMatch(/^Context +▲ 80% · 94\.0k \/ 200k ▾$/)
    expect(segsOf(high[at(high)]).find(x => x.text === '80%')?.color).toBe('warning')
    // its panel opens on the page, under the title, as the options page's language panel: it shows on any page (plan 27)
    const open = page({ ...CTX, picker: 'compact' }).map(lineOf)
    expect(open[1]).toMatch(/^╭─ Compact the conversation/)
    // asked: its state, no button; waiting while the main turn runs, then running
    const asked = busyTree()
    asked.main.compactAsked = NOW - 5_000
    const drawn = () => layout(asked, CTX, { cols: 56, now: NOW, frame: 0, animate: false, kb: { facts: FACTS } })
    expect(lineOf(drawn()[at(drawn())]!)).toMatch(/^Context +‖ queued$/)
    expect(drawn()[at(drawn())]!.kind).toBe('text')
    asked.main.isBusy = false
    expect(lineOf(drawn()[at(drawn())]!)).toMatch(/^Context +◌ compacting$/)
    // every width, every language, the panel open: no row past the pane
    for (const lang of LANGS.map(l => l.code)) {
      for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
        for (const row of layout(busyTree(), { ...CTX, lang, picker: 'compact' }, { cols, now: NOW, frame: 0, animate: false, kb: { facts: FACTS } })) {
          expect(rowWidth(row) <= cols, `${lang} ${cols}: ${lineOf(row)}`).toBe(true)
        }
      }
    }
  })

  test('the rule evidence under the last check: the rules watched, ▲ those lately contradicted (plan 33 §7)', () => {
    const lines = page(KNOW, RULES).map(lineOf)
    const at = lines.findIndex(l => /^  saving /.test(l))
    expect(lines[at + 1]).toMatch(/^  rules +12 watched · ▲ 1 contradicted$/)
    expect(lines[at + 2]).toMatch(/^Changed since/)
    const segs = page(KNOW, RULES).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segs.find(x => x.text === '1 contradicted')?.color).toBe('warning')
    expect(segs.find(x => x.text === '12 watched')?.color).toBe(INFO_COLOR)
    // none contradicted: the count alone; no detectors: no row
    const calm = page(KNOW, { facts: { ...FACTS, check: { ...FACTS.check!, rules: { watched: 3, contradicted: 0 } } } }).map(lineOf)
    expect(calm).toContainEqual(expect.stringMatching(/^  rules +3 watched$/))
    expect(page(KNOW).map(lineOf).some(l => /^  rules /.test(l))).toBe(false)
    // in Hungarian
    expect(page({ ...KNOW, lang: 'hu' }, RULES).map(lineOf)).toContainEqual(expect.stringMatching(/^  szabályok +12 figyelve · ▲ 1 ellentmondva$/))
    // the page's help explains it
    const help = layout(busyTree(), { ...KNOW, view: 'help', helpFrom: 'knowledge' }, { cols: 78, now: NOW, frame: 0, animate: false, kb: RULES }).map(lineOf)
    expect(help).toContainEqual(expect.stringMatching(/^rules +the rules about commands or the environment/))
  })

  test('the knowledge base page: the state, the three skills, the learning’s mode and the options, the note', () => {
    const rows = page(KNOW)
    const lines = rows.map(lineOf)
    expect(lines.slice(0, 3)).toEqual(['Agent Tree // Forge', 'Knowledge base', '─'.repeat(56)])
    expect(lines[3]).toMatch(/^Always loaded  CLAUDE\.md \+ AGENTS\.md +14\.3 KB  ~5\.6k$/)
    expect(lines[4]).toMatch(/^Topic files    14 in AI\/ +110\.9 KB$/)
    expect(lines[5]).toMatch(/^Last check     ✓ leave it +2h ago$/)
    expect(lines[6]).toBe('  saving       ~12% of the recorded work, ≈$4.10')
    expect(lines[7]).toBe('Changed since  AGENTS.md, AI/testing.md')
    // A file new since the recorded state, with a `+` (plan 24); facts kept from before it have no `added`.
    const grown = page(KNOW, { facts: { ...FACTS, changed: { files: ['AGENTS.md'], added: ['AI/kb-skills.md'], appended: [] } } }).map(lineOf)
    expect(grown[7]).toBe('Changed since  AGENTS.md, +AI/kb-skills.md')
    const onlyNew = page(KNOW, { facts: { ...FACTS, changed: { files: [], added: ['AI/kb-skills.md'], appended: [] } } }).map(lineOf)
    expect(onlyNew[7]).toBe('Changed since  +AI/kb-skills.md')
    expect(lines[8]).toBe('─'.repeat(56))
    expect(lines[9]).toBe('Check   ► quick  ► thorough')
    // each skill's line says what it does to the files (plan 30)
    expect(lines[10]).toBe('  only reads: size, repeats, stale text; a verdict')
    expect(lines[11]).toBe('Learn   ► now  ► propose')
    expect(lines[12]).toBe('  writes to AGENTS.md or AI/; ► propose asks first')
    expect(lines[13]).toMatch(/^  last: ✓ 3 entries +1d ago$/)
    // the optimizer (plan 32): its buttons, what it does, and the full pass's estimate from the size (125 KB)
    expect(lines[14]).toBe('Optimize  ► plan  ► tidy  ► full')
    expect(lines[15]).toBe('  splits files over their limit, or tidies; ► write')
    expect(lines[16]).toBe('  ► full: rewording only · ≈ $3–7 · rarely worth it')
    expect(lines[17]).toBe('► Init  ✓ the frame is complete')
    expect(lines[18]).toBe('  proposes, writes after ► write; never overwrites')
    const at = (start: string) => lines.findIndex(l => l.startsWith(start))
    expect(lines[at('Learning')]).toMatch(/^Learning +● writes on its own  ○ proposes first$/)
    expect(lines[at('Check with')]).toMatch(/^Check with +● script  ○ model  ○ off$/)
    expect(lines[at('Check with') + 1]).toBe('  Node counts: exact, fewer tokens')
    // the automation and its timer on by default (the user's request of 2026-11-24); what costs tokens off
    expect(lines[at('Automation')]).toMatch(/^Automation +● on$/)
    expect(lines[at('Timer')]).toMatch(/^Timer +− 10m \+$/)
    for (const label of ['Auto check', 'Auto learn']) expect(lines[at(label)], label).toMatch(new RegExp(`^${label} +○ off$`))
    expect(at('Learning') < at('Check with') && at('Check with') < at('Automation') && at('Automation') < at('Timer') && at('Timer') < at('Auto check') && at('Auto check') < at('Auto learn')).toBe(true)
    expect(lines.slice(-3)).toEqual(['A run starts when Claude is idle, on this session’s', 'model, and costs tokens. It never commits.', 't: back  h: help'])
    // every time in the times' color; the picked mode and way lit
    for (const t of ['2h ago', '1d ago']) expect(allSegs(rows).find(x => x.text === t)?.color, t).toBe(TIME_COLOR)
    expect(segsOf(rows[at('Learning')]).find(x => x.text === '● writes on its own')).toMatchObject({ color: PICKED_COLOR, bold: true })
    expect(segsOf(rows[at('Check with')]).find(x => x.text === '● script')).toMatchObject({ color: PICKED_COLOR, bold: true })
  })

  test('the buttons: each skill with its arguments, the model way when chosen; the mode and the options as presses', () => {
    const rows = page(KNOW)
    // the names of the check and the learning are labels: their buttons follow them (the user's choice of 2026-11-24)
    expect(pressOf(rows, 'kb:check')).toBeUndefined()
    expect(pressOf(rows, 'kb:check:quick')).toEqual({ kind: 'kbRun', skill: 'check', args: '' })
    expect(pressOf(rows, 'kb:check:thorough')).toEqual({ kind: 'kbRun', skill: 'check', args: 'thorough' })
    expect(pressOf(rows, 'kb:learn')).toBeUndefined()
    expect(pressOf(rows, 'kb:learn:now')).toEqual({ kind: 'kbRun', skill: 'learn', args: '' })
    expect(pressOf(rows, 'kb:learn:propose')).toEqual({ kind: 'kbRun', skill: 'learn', args: 'propose' })
    expect(pressOf(rows, 'kb:init')).toEqual({ kind: 'kbRun', skill: 'init', args: '' })
    // no ► write before an init or a proposing learning ran in this session
    expect(pressOf(rows, 'kb:init:write')).toBeUndefined()
    expect(pressOf(rows, 'kb:learn:write')).toBeUndefined()
    // the picked mode is no button; the other one is
    expect(pressOf(rows, 'kb:mode:proposes')).toEqual({ kind: 'kbMode', mode: 'proposes' })
    expect(pressOf(rows, 'kb:mode:writes')).toBeUndefined()
    expect(pressOf(rows, 'option:kbCheck:model')).toEqual({ kind: 'option', field: 'kbCheck', value: 'model' })
    expect(pressOf(rows, 'option:kbCheck:off')).toEqual({ kind: 'option', field: 'kbCheck', value: 'off' })
    expect(pressOf(rows, 'option:kbAuto')).toEqual({ kind: 'option', field: 'kbAuto', value: false })
    expect(pressOf(rows, 'option:kbAutoLearn')).toEqual({ kind: 'option', field: 'kbAutoLearn', value: true })
    expect(pressOf(rows, 'option:kbAutoModel')).toEqual({ kind: 'option', field: 'kbAutoModel', value: true })
    // the timer and the model's run wait on the automation: with it off, dim and no button
    const manual = page(KNOW, { facts: FACTS }, 56, undefined, { settings: { values: { ...DEFAULT_SETTINGS, kbAuto: false } } })
    expect(pressOf(manual, 'option:kbAuto')).toEqual({ kind: 'option', field: 'kbAuto', value: true })
    expect(pressOf(manual, 'option:kbAutoModel')).toBeUndefined()
    expect(pressOf(manual, 'option:kbAutoMinutes:up')).toBeUndefined()
    expect(segsOf(manual.find(r => lineOf(r).startsWith('Auto check'))).find(x => x.text === '○ off')?.dim).toBe(true)
    // the model way: the check runs with `model`
    const model = page(KNOW, { facts: FACTS }, 56, undefined, { settings: { values: { ...DEFAULT_SETTINGS, kbCheck: 'model' } } })
    expect(pressOf(model, 'kb:check:quick')).toEqual({ kind: 'kbRun', skill: 'check', args: 'model' })
    expect(pressOf(model, 'kb:check:thorough')).toEqual({ kind: 'kbRun', skill: 'check', args: 'thorough model' })
    expect(model.map(lineOf)).toContain('  the model counts: no Node, more tokens, less exact')
    // the automation on: its timer steps 0 · 5 · 10 · 30 minutes, the time in the times' color; the model's run a switch
    const auto = page(KNOW, { facts: FACTS }, 56, undefined, { settings: { values: { ...DEFAULT_SETTINGS, kbAuto: true, kbAutoMinutes: 10 } } })
    const timer = auto.find(r => lineOf(r).startsWith('Timer'))!
    expect(lineOf(timer)).toMatch(/^Timer +− 10m \+$/)
    expect(segsOf(timer).find(x => x.text === '10m')?.color).toBe(TIME_COLOR)
    expect(pressOf(auto, 'option:kbAutoMinutes:down')).toEqual({ kind: 'option', field: 'kbAutoMinutes', value: 5 })
    expect(pressOf(auto, 'option:kbAutoMinutes:up')).toEqual({ kind: 'option', field: 'kbAutoMinutes', value: 30 })
    expect(pressOf(auto, 'option:kbAutoModel')).toEqual({ kind: 'option', field: 'kbAutoModel', value: true })
    expect(pressOf(auto, 'option:kbAuto')).toEqual({ kind: 'option', field: 'kbAuto', value: false })
    // the check off: no live numbers, and the automation cannot be switched on
    const off = page(KNOW, { facts: FACTS }, 56, undefined, { settings: { values: { ...DEFAULT_SETTINGS, kbCheck: 'off', kbAuto: true } } })
    expect(pressOf(off, 'option:kbAuto')).toBeUndefined()
    expect(lineOf(off.find(r => lineOf(r).startsWith('Automation'))!)).toMatch(/off$/)
    expect(off.map(lineOf)).toContain('  no live numbers: the last report only')
    // a policy lock: no button
    const locked = page(KNOW, { facts: FACTS }, 56, undefined, { settings: { values: DEFAULT_SETTINGS, locked: ['kbCheck', 'kbAutoLearn'] } })
    expect(pressOf(locked, 'option:kbCheck:model')).toBeUndefined()
    expect(pressOf(locked, 'option:kbAutoLearn')).toBeUndefined()
  })

  test('not set up: the guided start in the skills’ place; ► Init pulsing with its cue; the check and the learning wait, dim, with no button (plan 30)', () => {
    // a CLAUDE.md alone: the steps in order, what the init will do, what the frame lacks
    const rows = page(KNOW, { facts: FRESH })
    const lines = rows.map(lineOf)
    const at = lines.indexOf('Getting started')
    expect(at).toBe(6)
    expect(lines.slice(at + 1, at + 13)).toEqual([
      '1  ► Init  ← start here',
      '   Claude looks at the project, asks a few questions in',
      '   the conversation, then proposes the files. Nothing is',
      '   written until you press ► write.',
      '   missing: AGENTS.md, the map, the policy, the learning',
      '   rule, AI/.kb/ ignored',
      '2  Check   after Init',
      '   only reads: size, repeats, stale text; a verdict',
      '3  Learn   after Init',
      '   writes to AGENTS.md or AI/; ► propose asks first',
      '4  Optimize after Init',
      '   splits files over their limit, or tidies; ► write',
    ])
    for (const key of ['kb:check', 'kb:check:quick', 'kb:check:thorough', 'kb:learn', 'kb:learn:now', 'kb:learn:propose']) expect(pressOf(rows, key), key).toBeUndefined()
    expect(pressOf(rows, 'kb:init')).toEqual({ kind: 'kbRun', skill: 'init', args: '' })
    for (const word of ['Check   ', 'after Init']) expect(allSegs(rows).find(x => x.text === word)?.dim, word).toBe(true)
    expect(allSegs(rows).find(x => x.text.trimStart().startsWith('missing:'))?.color).toBe('warning')
    expect(allSegs(rows).find(x => x.text === '← start here')?.color).toBe(INFO_COLOR)
    // no policy yet: its two settings do not show; the mod's own options do
    for (const label of ['Learning', 'Core size limit', 'Topic file size limit']) expect(lines.some(l => l.startsWith(label)), label).toBe(false)
    expect(lines.some(l => l.startsWith('Check with'))).toBe(true)
    // no knowledge base at all: one line in the state's place, the same steps, no list of what is missing
    const none = page(KNOW, { facts: NONE }).map(lineOf)
    expect(none[3]).toBe('Nothing is loaded into every session yet.')
    expect(none[6]).toBe('1  ► Init  ← start here')
    expect(none.some(l => l.includes('missing:'))).toBe(false)
    // a knowledge base whose frame lacks the policy: the same, the init filling it in
    const partial = page(KNOW, { facts: { ...FACTS, learn: { policy: false }, missing: ['policy', 'learningRule'] } }).map(lineOf)
    expect(partial).toContain('   Claude fills in what the frame lacks, after a few')
    expect(partial).toContain('   missing: the policy, the learning rule')
    // set up, a policy whose setting the page does not recognize: only where it is set
    expect(page(KNOW, { facts: { ...FACTS, learn: { policy: true } } }).map(lineOf).find(l => l.startsWith('Learning'))).toMatch(/^Learning +set in AI\/README\.md$/)
  })

  test('the init under way: its state on its row, no cue; its turn over: ► write pulses beside its cue, as Claude waits in the conversation (plan 30)', () => {
    const queued = page(KNOW, FRESH_RUN).map(lineOf)
    const at = queued.indexOf('Getting started')
    expect(queued[at + 1]).toMatch(/^1  ► Init +‖ queued 14:11$/)
    expect(queued[at + 2]).toBe('   Claude works on it in the conversation.')
    expect(queued.some(l => l.includes('←'))).toBe(false)
    const asked = page(KNOW, FRESH_ASKED)
    const lines = asked.map(lineOf)
    expect(lines[at + 1]).toBe('1  ► Init  ► write  ← when Claude has proposed')
    expect(lines.slice(at + 2, at + 5)).toEqual(['   Claude is waiting for you in the conversation: answer', '   its questions; once it proposes the files, read them', '   and press ► write.'])
    expect(pressOf(asked, 'kb:init:write')).toEqual({ kind: 'kbRun', skill: 'init', args: 'write' })
    // narrow: the cue under the buttons
    const narrow = page(KNOW, FRESH_ASKED, 36).map(lineOf)
    const n = narrow.indexOf('Getting started')
    expect(narrow.slice(n + 1, n + 3)).toEqual(['1  ► Init  ► write', '   ← when Claude has proposed'])
  })

  test('the next step pulses: cyan and the tree’s pulse white by turns (blue on a light theme), live; still and bold without motion, its cue there either way (plan 30)', () => {
    const at = (rows: Row[], key: string) => allSegs(rows).filter(x => x.key === key)
    const drawn = (kb: TreeKb, frame: number, animate = true) => layout(idleTree(), KNOW, { cols: 56, now: NOW, frame, animate, kb })
    // ► Init before anything ran: lit at frame 0, not at frame 4, live both times
    for (const x of at(drawn({ facts: FRESH }, 0), 'kb:init')) expect(x).toMatchObject({ color: PULSE_COLOR, bold: true, live: true })
    for (const x of at(drawn({ facts: FRESH }, 4), 'kb:init')) expect(x).toMatchObject({ color: TITLE_COLOR, bold: true, live: true })
    expect(hasLiveCell(drawn({ facts: FRESH }, 4))).toBe(true)
    // a light theme: blue, where white would wipe the word out
    const light = layout(idleTree(), KNOW, { cols: 56, now: NOW, frame: 0, animate: true, kb: { facts: FRESH }, theme: 'light' })
    for (const x of at(light, 'kb:init')) expect(x).toMatchObject({ color: 'blue', bold: true, live: true })
    // without motion: still, bold, no live cell; the cue's words still there
    const still = drawn({ facts: FRESH }, 0, false)
    for (const x of at(still, 'kb:init')) expect(x).toMatchObject({ color: TITLE_COLOR, bold: true })
    expect(at(still, 'kb:init').some(x => x.live)).toBe(false)
    expect(still.map(lineOf)).toContain('1  ► Init  ← start here')
    // its turn over: ► write pulses, ► Init no longer
    expect(at(drawn(FRESH_ASKED, 0), 'kb:init:write').every(x => x.color === PULSE_COLOR && x.live)).toBe(true)
    expect(at(drawn(FRESH_ASKED, 0), 'kb:init').some(x => x.live)).toBe(false)
    // set up and no check yet: ► quick pulses beside its cue, nothing waits on it; once checked, no pulse
    const unchecked: KbFacts = { ...FACTS }
    delete unchecked.check
    const set = drawn({ facts: unchecked }, 0)
    expect(set.map(lineOf).find(l => l.startsWith('Check '))).toMatch(/^Check   ► quick  ► thorough +← next: a first verdict$/)
    expect(at(set, 'kb:check:quick').every(x => x.live)).toBe(true)
    expect(at(set, 'kb:check:thorough').some(x => x.live)).toBe(false)
    expect(pressOf(set, 'kb:learn:now')).toBeDefined()
    expect(drawn({ facts: FACTS }, 0).map(lineOf).some(l => l.includes('next: a first verdict'))).toBe(false)
    // the optimizations page: not set up, start here, its ▸ pulsing
    const opt = layout(busyTree(), OPT, { cols: 56, now: NOW, frame: 0, animate: true, kb: { facts: FRESH } })
    expect(lineOf(opt[3]!)).toMatch(/^Knowledge base +not set up · ← start here ▸$/)
    expect(segsOf(opt[3]).find(x => x.text === '▸')).toMatchObject({ color: PULSE_COLOR, live: true })
    expect(lineOf(layout(busyTree(), OPT, { cols: 36, now: NOW, frame: 0, animate: true, kb: { facts: FRESH } })[3]!)).toMatch(/^Knowledge base +not set up ▸$/)
  })

  test('every language names its own ► write in the init’s words (plan 30)', () => {
    for (const l of LANGS) {
      const t = wordsFor(l.code).kb
      for (const said of [t.start.initNew, t.start.initFill, t.start.waiting]) expect(said, l.code).toContain(`► ${t.write}`)
    }
  })

  test('trouble: a yellow ▲ and words under the row it is about; a run’s state on its skill’s row; ► write after an init or a proposing learning', () => {
    const rows = page(KNOW, BUSY)
    const lines = rows.map(lineOf)
    const after = (start: string) => lines[lines.findIndex(l => l.startsWith(start)) + 1]
    expect(after('Always loaded')).toBe('  ▲ over the 15 KB size limit')
    expect(after('Topic files')).toBe('  ▲ 1 over 25 KB')
    expect(lines.find(l => l.startsWith('Last check'))).toMatch(/^Last check     ▲ split it further +5m ago$/)
    expect(after('Changed since')).toBe('  ▲ a new section at the end: Notes')
    for (const row of rows.filter(r => lineOf(r).trimStart().startsWith('▲'))) expect(segsOf(row).find(x => x.text === '▲')?.color).toBe('warning')
    // the init first (the frame lacks its parts), its ► write; the check started on its own; the learning queued, its ► write, the compaction's hint
    expect(lines.find(l => l.startsWith('► Init'))).toBe('► Init  ► write  missing: map rows')
    expect(lines.find(l => l.startsWith('Check '))).toMatch(/^Check   ► quick  ► thorough +on its own · ◌ started 14:11$/)
    expect(lines.find(l => l.startsWith('Learn '))).toMatch(/^Learn   ► now  ► propose  ► write +‖ queued 14:11$/)
    expect(after('Learn ')).toBe('  ▲ the session compacted: harvest what came before')
    expect(pressOf(rows, 'kb:init:write')).toEqual({ kind: 'kbRun', skill: 'init', args: 'write' })
    expect(pressOf(rows, 'kb:learn:write')).toEqual({ kind: 'kbRun', skill: 'learn', args: 'write' })
    for (const t of ['14:11', '5m ago']) expect(allSegs(rows).filter(x => x.text === t).every(x => x.color === TIME_COLOR), t).toBe(true)
    // with the learning on its own, no hint
    expect(page(KNOW, BUSY, 56, undefined, { settings: { values: { ...DEFAULT_SETTINGS, kbAutoLearn: true } } }).map(lineOf).some(l => l.includes('compacted'))).toBe(false)
    // a check the mod ran on its own, finished: so said, with what it cost
    const ran = page(KNOW, { facts: FACTS, auto: { hash: 'h1', at: FACTS.check!.at - 30_000, before: 1.2, cost: 0.31 } }).map(lineOf)
    expect(ran[ran.findIndex(l => l.startsWith('Last check')) + 1]).toBe('  on its own · ≈$0.31')
  })

  test('what can be pressed is cyan, with its sign; the chosen value lit; on every page (plan 25)', () => {
    const settings = { values: { ...DEFAULT_SETTINGS, kbAuto: true } }
    const pages: Array<[string, Row[]]> = [
      ['knowledge', page(KNOW, BUSY, 56, undefined, { settings })],
      ['knowledge, whole', page(KNOW, { facts: FACTS }, 56, undefined, { settings })],
      ['optimize', page(OPT)],
      ['options', page({ ...UI, view: 'options' })],
      ['sounds', page({ ...UI, view: 'sounds' })],
      ['notices', page({ ...UI, view: 'notices' })],
    ]
    for (const [name, rows] of pages) {
      // a `▾` picker's value keeps its own color, as in the header (AI/header.md); the `▾` is cyan
      for (const x of allSegs(rows).filter(x => x.press !== undefined && !x.key?.startsWith('picker:'))) expect(x.color === TITLE_COLOR || (x.color === PICKED_COLOR && x.bold === true), `${name}: ${x.text}`).toBe(true)
      // a row that is one button: its name cyan
      for (const row of rows.filter(r => r.kind === 'press')) expect(segsOf(row).find(x => x.text.trim().length > 0)?.color, `${name}: ${lineOf(row)}`).toBe(TITLE_COLOR)
    }
    const rows = pages[0]![1]
    // ► and its word one cyan button
    for (const word of [' quick', ' propose', ' write']) expect(allSegs(rows).find(x => x.text === word)).toMatchObject({ color: TITLE_COLOR })
    // a choice: `●` lit and no button, `○` cyan and a button; a switch the same
    const whole = pages[1]![1]
    expect(allSegs(whole).find(x => x.text === '● writes on its own')).toMatchObject({ color: PICKED_COLOR, bold: true })
    expect(allSegs(whole).find(x => x.text === '● writes on its own')?.press).toBeUndefined()
    expect(allSegs(whole).find(x => x.text === '○ proposes first')).toMatchObject({ color: TITLE_COLOR, key: 'kb:mode:proposes' })
    expect(allSegs(whole).find(x => x.key === 'option:kbAuto')).toMatchObject({ text: '● on', color: PICKED_COLOR, bold: true })
    expect(allSegs(whole).find(x => x.key === 'option:kbAutoLearn')).toMatchObject({ text: '○ off', color: TITLE_COLOR })
    // one that cannot be pressed: dim, its sign kept
    const manual = page(KNOW, { facts: FACTS }, 56, undefined, { settings: { values: { ...DEFAULT_SETTINGS, kbAuto: false } } })
    expect(allSegs(manual).find(x => x.text === '○ off' && x.dim)).toBeDefined()
  })

  test('the size limits: two rows that set the policy’s line, a step of 5 KB within bounds; the defaults dim; the project’s own limit for ▲ (plan 28)', () => {
    const own = { ...FACTS, limits: { core: 20 * 1024, topic: 25 * 1024, set: true } }
    const rows = page(KNOW, { facts: own })
    const lines = rows.map(lineOf)
    const at = (start: string) => lines.findIndex(l => l.startsWith(start))
    expect(lines[at('Core size limit')]).toMatch(/^Core size limit +− 20 KB \+$/)
    expect(lines[at('Topic file size limit')]).toMatch(/^Topic file size limit +− 25 KB \+$/)
    expect(lines[at('Topic file size limit') + 1]).toBe('  this project’s size limits, in AI/README.md')
    expect(at('Learning') < at('Core size limit') && at('Topic file size limit') < at('Check with')).toBe(true)
    expect(pressOf(rows, 'kb:limit:core:down')).toEqual({ kind: 'kbLimit', which: 'core', kb: 15 })
    expect(pressOf(rows, 'kb:limit:core:up')).toEqual({ kind: 'kbLimit', which: 'core', kb: 25 })
    expect(pressOf(rows, 'kb:limit:topic:up')).toEqual({ kind: 'kbLimit', which: 'topic', kb: 30 })
    expect(allSegs(rows).find(x => x.text === '20 KB')?.color).toBe(INFO_COLOR)
    // at a bound the sign is dim and does nothing
    const low = page(KNOW, { facts: { ...FACTS, limits: { core: 5 * 1024, topic: 100 * 1024, set: true } } })
    expect(pressOf(low, 'kb:limit:core:down')).toBeUndefined()
    expect(pressOf(low, 'kb:limit:topic:up')).toBeUndefined()
    // no line in the policy: the defaults, dim and no button, and where to set them
    const unset = page(KNOW, { facts: FACTS }).map(lineOf)
    expect(unset.find(l => l.startsWith('Core size limit'))).toMatch(/^Core size limit +− 15 KB \+$/)
    // the whole stepper dim, its signs kept (plan 25), so it shows what it is
    for (const x of segsOf(page(KNOW, { facts: FACTS }).find(r => lineOf(r).startsWith('Core size limit'))).filter(x => ['−', '15 KB', '+'].includes(x.text))) expect(x.dim, x.text).toBe(true)
    expect(unset).toContain('  the default; ► Init adds the line')
    expect(pressOf(page(KNOW, { facts: FACTS }), 'kb:limit:core:up')).toBeUndefined()
    // the ▲ follows the project's own limit: 20 KB of core over 15 KB, none under 25 KB
    const big = { ...TROUBLE, core: { ...TROUBLE.core, bytes: 20_480 } }
    expect(page(KNOW, { facts: big }).map(lineOf)).toContain('  ▲ over the 15 KB size limit')
    expect(page(KNOW, { facts: { ...big, limits: { core: 25 * 1024, topic: 25 * 1024, set: true } } }).map(lineOf).some(l => l.includes('▲ over the'))).toBe(false)
    // "leave it, over the limit": green, with its ✓
    const over = page(KNOW, { facts: { ...FACTS, check: { ...FACTS.check!, over: true, raiseTo: 20 } } })
    expect(over.map(lineOf).find(l => l.startsWith('Last check'))).toMatch(/^Last check     ✓ leave it, over the limit +2h ago$/)
    expect(allSegs(over).find(x => x.text === 'leave it, over the limit')?.color).toBe('success')
    // every width and language: the rows fit
    for (const l of LANGS) for (const cols of [36, 44, 56, 72, 120]) for (const row of page({ ...KNOW, lang: l.code }, { facts: own }, cols)) expect(rowWidth(row) <= cols, `${l.code} ${cols}: ${lineOf(row)}`).toBe(true)
  })

  test('what a row reports: the labels bold, the values blue, the good green with ✓, trouble yellow with ▲, a run waiting ‖ (plan 25)', () => {
    const whole = page(KNOW, { facts: FACTS })
    const seg = (rows: Row[], text: string) => allSegs(rows).find(x => x.text === text)
    // the labels bold; the values in the pages' blue
    for (const label of ['Always loaded  ', 'Last check     ', 'Changed since  ', 'Check', 'Learn', 'Learning', 'Check with']) expect(seg(whole, label)?.bold, label).toBe(true)
    for (const value of ['CLAUDE.md + AGENTS.md', '14.3 KB', '~5.6k', '14 in AI/', 'AGENTS.md, AI/testing.md']) expect(seg(whole, value)?.color, value).toBe(INFO_COLOR)
    // the good: the verdict, the frame, what the learning kept; each with its ✓
    expect(seg(whole, 'leave it')?.color).toBe('success')
    expect(seg(whole, 'the frame is complete')?.color).toBe('success')
    expect(seg(whole, '3 entries')?.color).toBe('success')
    expect(lineOf(whole.find(r => lineOf(r).startsWith('► Init'))!)).toBe('► Init  ✓ the frame is complete')
    // nothing kept, none yet, nothing changed: the pages' blue
    const quiet = page(KNOW, { facts: { ...FACTS, check: undefined, changed: { files: [], appended: [] }, learn: { ...FACTS.learn, last: undefined, harvested: NOW - 60_000 } } })
    for (const said of ['nothing kept', 'none yet', 'nothing']) expect(seg(quiet, said)?.color, said).toBe(INFO_COLOR)
    // trouble: its sign and its words yellow; the verdict's word too; a frame lacking parts in yellow words
    const busy = page(KNOW, BUSY)
    expect(seg(busy, 'over the 15 KB size limit')?.color).toBe('warning')
    expect(seg(busy, 'split it further')?.color).toBe('warning')
    expect(seg(busy, 'missing: map rows')?.color).toBe('warning')
    // a run: waiting `‖` yellow, at work the spinner in the session model's color, moving with the motion
    expect(seg(busy, '‖')?.color).toBe('warning')
    expect(seg(busy, ' queued ')?.color).toBe(INFO_COLOR)
    expect(seg(busy, '◌')?.color).toBe(modelColor('claude-opus-5-5'))
    const moving = page(KNOW, BUSY, 56, undefined, { animate: true, frame: 3 })
    const spinner = allSegs(moving).find(x => x.live === true && x.color === modelColor('claude-opus-5-5'))
    expect(spinner?.text).toMatch(/^[⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]$/)
    // the Learn row says no mode: the Learning row does
    expect(lineOf(whole.find(r => lineOf(r).startsWith('Learn '))!)).toBe('Learn   ► now  ► propose')
  })

  test('a short pane pages: the head and the keys stay, the rows between a page at a time, nothing left out (plan 27)', () => {
    const full = page(KNOW, BUSY).map(lineOf)
    // all of it fits: no paging row, no `j` or `k`
    expect(full.at(-1)).toBe('t: back  h: help')
    expect(full.some(l => /^▲  ▼/.test(l))).toBe(false)
    // 16 rows: the head (3), a window of 11, the paging row, the keys
    const first = page(KNOW, BUSY, 56, 16)
    const lines = first.map(lineOf)
    const body = full.length - 4
    expect(lines.slice(0, 3)).toEqual(['Agent Tree // Forge', 'Knowledge base', '─'.repeat(56)])
    expect(lines.slice(3, 14)).toEqual(full.slice(3, 14))
    expect(lines[14]).toBe(`▲  ▼  1–11 / ${body}`)
    expect(lines[15]).toBe('j: ▼  t: back  h: help')
    // at the top `▲` is dim and leads nowhere; `▼` cyan, a page on: the rows shown less one
    expect(segsOf(first[14]).find(x => x.text === '▲')).toEqual({ text: '▲', dim: true })
    expect(pressOf(first, 'page:down')).toEqual({ kind: 'pageAt', at: 10, focus: 'page:down' })
    expect(segsOf(first[14]).find(x => x.text === '▼')?.color).toBe(TITLE_COLOR)
    const keys = first[15]!
    expect(keys.kind === 'keys' && keys.items.filter(isButton).map(i => [i.hotkey, i.press])).toEqual([
      ['j', { kind: 'pageAt', at: 10 }],
      ['t', { kind: 'optimize' }],
      ['h', { kind: 'help' }],
    ])
    // the next page starts with the last row of this one; then the last page, `k` back, no `j`
    const second = page({ ...KNOW, pageAt: 10 }, BUSY, 56, 16).map(lineOf)
    expect(second[3]).toBe(lines[13])
    const last = page({ ...KNOW, pageAt: 999 }, BUSY, 56, 16).map(lineOf)
    expect(last.slice(3, 14)).toEqual(full.slice(full.length - 1 - 11, full.length - 1))
    expect(last[14]).toBe(`▲  ▼  ${body - 10}–${body} / ${body}`)
    expect(last[15]).toBe('k: ▲  t: back  h: help')
    // every row of the page is a page away, the lines about the rows and the note too
    const seen = new Set<string>()
    for (let at = 0; ; ) {
      const shown = page({ ...KNOW, pageAt: at }, BUSY, 56, 10)
      for (const l of shown.slice(3, -2).map(lineOf)) seen.add(l)
      const next = pressOf(shown, 'page:down')
      if (next?.kind !== 'pageAt') break
      at = next.at
    }
    for (const l of full.slice(3, -1)) expect(seen.has(l), l).toBe(true)
  })

  test('narrow: the core’s size without the files’ names; buttons that do not fit beside the name go under it; a choice under its label', () => {
    const rows = page(KNOW, BUSY, 36).map(lineOf)
    expect(rows[3]).toMatch(/^Always loaded +20\.0 KB  ~7\.8k$/)
    const learn = rows.findIndex(l => /^Learn +‖ queued/.test(l))
    expect(rows[learn]).toMatch(/^Learn +‖ queued 14:11$/)
    expect(rows[learn + 1]).toBe('  ► now  ► propose  ► write')
    const hu = page({ ...KNOW, lang: 'hu' }, { facts: FACTS }, 36).map(lineOf)
    // a label is never cut for a choice: the choice goes under it whole (plan 25)
    expect(hu[hu.indexOf('Tanulás') + 1]).toBe('  ● magától ír  ○ előbb javasol')
    expect(hu.some(l => l.includes('…') && /^(Tanul|Felmérés)/.test(l))).toBe(false)
    const en = page(KNOW, { facts: FACTS }, 36).map(lineOf)
    const mode = en.findIndex(l => l === 'Learning')
    // too wide for a row of their own as well: one choice a row, none cut (plan 25)
    expect(en.slice(mode + 1, mode + 3)).toEqual(['  ● writes on its own', '  ○ proposes first'])
    expect(segsOf(page(KNOW, { facts: FACTS }, 36).find(r => lineOf(r) === '  ○ proposes first')).find(x => x.text === '○ proposes first')?.press).toEqual({ kind: 'kbMode', mode: 'proposes' })
  })

  test('in Hungarian', () => {
    const lines = page({ ...KNOW, lang: 'hu' }).map(lineOf)
    expect(lines[1]).toBe('Tudásbázis')
    expect(lines[3]).toMatch(/^Mindig betöltve  CLAUDE\.md \+ AGENTS\.md +14,3 KB  ~5\.6k$/)
    expect(lines[4]).toMatch(/^Témafájlok       14 itt: AI\/ +110,9 KB$/)
    expect(lines[5]).toMatch(/^Utolsó felmérés  ✓ hagyd így +2ó ezelőtt$/)
    expect(lines.find(l => l.startsWith('Felmérés '))).toBe('Felmérés  ► gyors  ► alapos')
    expect(lines.find(l => l.startsWith('Tanulás '))).toBe('Tanulás   ► most  ► javasol')
    expect(lines.find(l => l.startsWith('► Init'))).toBe('► Init    ✓ a keret teljes')
    expect(lines.find(l => l.startsWith('Felmérés módja'))).toMatch(/^Felmérés módja +● szkript  ○ modell  ○ ki$/)
    expect(lines.at(-1)).toBe('t: vissza  h: súgó')
  })

  test('the optimizer\'s row (plan 32): its buttons dim before a first check; ► plan pulses on "split it", ► tidy on "tidy it", ► full never', () => {
    const at = (lines: string[]) => lines.findIndex(l => l.startsWith('Optimize'))
    // before a first check: the buttons wait, dim, with why; none is a button
    const unchecked = page(KNOW, { facts: { ...FACTS, check: undefined } })
    expect(lineOf(unchecked[at(unchecked.map(lineOf))]!)).toMatch(/^Optimize  ► plan  ► tidy  ► full +after a check$/)
    for (const key of ['kb:optimize:plan', 'kb:optimize:tidy', 'kb:optimize:tidy-full']) expect(pressOf(unchecked, key), key).toBeUndefined()
    expect(allSegs(unchecked).find(x => x.text === '► plan')?.dim).toBe(true)
    // "leave it": all three pressable, none pulsing
    const leave = page(KNOW, { facts: FACTS }, 56, undefined, { animate: true })
    expect(pressOf(leave, 'kb:optimize:plan')).toEqual({ kind: 'kbRun', skill: 'optimize', args: '' })
    expect(pressOf(leave, 'kb:optimize:tidy')).toEqual({ kind: 'kbRun', skill: 'optimize', args: 'tidy' })
    expect(pressOf(leave, 'kb:optimize:tidy-full')).toEqual({ kind: 'kbRun', skill: 'optimize', args: 'tidy full' })
    for (const key of ['kb:optimize:plan', 'kb:optimize:tidy', 'kb:optimize:tidy-full']) expect(allSegs(leave).find(x => x.key === key)?.live, key).toBeUndefined()
    // "split it": ► plan pulses; "tidy it": ► tidy pulses; ► full never
    const split = page(KNOW, { facts: TROUBLE }, 56, undefined, { animate: true })
    expect(allSegs(split).find(x => x.key === 'kb:optimize:plan')?.live).toBe(true)
    expect(allSegs(split).find(x => x.key === 'kb:optimize:tidy-full')?.live).toBeUndefined()
    const tidy = page(KNOW, { facts: { ...FACTS, check: { ...FACTS.check!, verdict: 'tidy' } } }, 56, undefined, { animate: true })
    expect(allSegs(tidy).find(x => x.key === 'kb:optimize:tidy')?.live).toBe(true)
    expect(allSegs(tidy).find(x => x.key === 'kb:optimize:plan')?.live).toBeUndefined()
    // a plan after the check said keep it: nothing pulses, nothing waits; a newer check lights ► plan again (plan 32 §15)
    const kept = { ...TROUBLE, optimize: { at: TROUBLE.check!.at + 60_000, step: 'plan' as const, verdict: 'keep' as const, coreBefore: 93_714, coreAfter: 13_295, ratio: -0.757 } }
    const keep = page(KNOW, { facts: kept }, 56, undefined, { animate: true })
    expect(allSegs(keep).find(x => x.key === 'kb:optimize:plan')?.live).toBeUndefined()
    expect(pressOf(keep, 'kb:optimize:plan')).toEqual({ kind: 'kbRun', skill: 'optimize', args: '' })
    expect(pressOf(keep, 'kb:optimize:write')).toBeUndefined()
    const again = page(KNOW, { facts: { ...kept, check: { ...kept.check!, at: kept.optimize.at + 60_000 } } }, 56, undefined, { animate: true })
    expect(allSegs(again).find(x => x.key === 'kb:optimize:plan')?.live).toBe(true)
    // the verdict carried out (plan 32 §15): green with `· done` once the optimizer wrote what it asked for, after it
    const lastCheck = (rows: Row[]) => rows.map(lineOf).find(l => l.startsWith('Last check'))
    const doneRows = page(KNOW, { facts: { ...FACTS, check: { ...FACTS.check!, verdict: 'tidy', at: NOW - 5 * 60_000 }, optimize: { at: NOW - 60_000, step: 'tidy-write', edits: 11, applied: 11 } } }, 56)
    expect(lastCheck(doneRows)).toMatch(/^Last check +✓ tidy it · done +5m ago$/)
    expect(allSegs(doneRows).find(x => x.text === ' · done')?.color).toBe('success')
    const splitDone = { ...TROUBLE, optimize: { at: TROUBLE.check!.at + 60_000, step: 'write' as const, verdict: 'split' as const, coreBefore: 93_714, coreAfter: 12_000 } }
    expect(lastCheck(page(KNOW, { facts: splitDone }, 56))).toMatch(/✓ split it further · done/)
    // open still: edits to approve, a plan that said keep it, a check newer than the write, or the other step
    expect(lastCheck(page(KNOW, { facts: { ...FACTS, check: { ...FACTS.check!, verdict: 'tidy', at: NOW - 5 * 60_000 }, optimize: { at: NOW - 60_000, step: 'tidy', edits: 11, applied: 11 } } }, 56))).toMatch(/▲ tidy it +5m ago$/)
    expect(lastCheck(page(KNOW, { facts: { ...TROUBLE, optimize: { ...splitDone.optimize, step: 'plan', verdict: 'keep' } } }, 56))).toMatch(/▲ split it further/)
    expect(lastCheck(page(KNOW, { facts: { ...splitDone, check: { ...splitDone.check!, at: splitDone.optimize.at + 1 } } }, 56))).toMatch(/▲ split it further/)
    expect(lastCheck(page(KNOW, { facts: { ...splitDone, optimize: { ...splitDone.optimize, step: 'tidy-write' } } }, 56))).toMatch(/▲ split it further/)
    // the full pass's line: its estimate from the knowledge base's size
    expect(leave.map(lineOf)).toContain('  ► full: rewording only · ≈ $3–7 · rarely worth it')
  })

  /** The optimizer's `last:` line: the first under its row (the learning has one of its own above). */
  const optLast = (lines: string[]) => lines.slice(lines.findIndex(l => l.startsWith('Optimize'))).find(l => l.startsWith('  last:'))

  test('the optimizer\'s approval pulses alone: ► write after a plan that says split or a list of edits, ► go for the full pass at its stop; its last step under it', () => {
    const plan = page(KNOW, OPT_PLAN, 56, undefined, { animate: true })
    expect(pressOf(plan, 'kb:optimize:write')).toEqual({ kind: 'kbRun', skill: 'optimize', args: 'write' })
    expect(allSegs(plan).find(x => x.key === 'kb:optimize:write')?.live).toBe(true)
    // the verdict's own ► plan waits while the approval does
    expect(allSegs(plan).find(x => x.key === 'kb:optimize:plan')?.live).toBeUndefined()
    const lines = plan.map(lineOf)
    // 56 columns: the gain left out for the time; 72: the whole line
    expect(optLast(lines)).toMatch(/^  last: ▲ plan: split it · 89\.5 KB → 10\.3 KB +3m ago$/)
    expect(optLast(page(KNOW, OPT_PLAN, 72).map(lineOf))).toMatch(/^  last: ▲ plan: split it · 89\.5 KB → 10\.3 KB · ≈ \+50% +3m ago$/)
    expect(allSegs(plan).find(x => x.text.startsWith('plan: split it'))?.color).toBe('warning')
    // a list of edits: ► write runs `tidy write`
    const tidy = page(KNOW, OPT_TIDY)
    expect(pressOf(tidy, 'kb:optimize:tidy-write')).toEqual({ kind: 'kbRun', skill: 'optimize', args: 'tidy write' })
    expect(optLast(tidy.map(lineOf))).toMatch(/^  last: ▲ 2 edits to approve +1m ago$/)
    // the full pass waiting for its word: ► go; while it runs, its state, and nothing pulses
    const waits = { ...OPT_WAIT, runs: {} }
    expect(pressOf(page(KNOW, waits), 'kb:optimize:tidy-full-go')).toEqual({ kind: 'kbRun', skill: 'optimize', args: 'tidy full go' })
    expect(optLast(page(KNOW, waits).map(lineOf))).toMatch(/^  last: ▲ full pass waits · 1[.,]5\d* MB|^  last: ▲ full pass waits · 1\d{3}[.,]\d KB/)
    const running = page(KNOW, OPT_WAIT, 56, undefined, { animate: true })
    expect(running.map(lineOf).find(l => l.startsWith('Optimize'))).toMatch(/started/)
    expect(allSegs(running).find(x => x.key === 'kb:optimize:tidy-full-go')?.live).toBeUndefined()
    // done: green, with its sign
    const done = page(KNOW, { facts: { ...FACTS, optimize: { at: NOW - 60_000, step: 'write', verdict: 'split', coreBefore: 91_636, coreAfter: 9_984 } } })
    expect(optLast(done.map(lineOf))).toMatch(/^  last: ✓ split · 89\.5 KB → 9\.8 KB +1m ago$/)
    expect(pressOf(done, 'kb:optimize:write')).toBeUndefined()
    const clean = page(KNOW, { facts: { ...FACTS, optimize: { at: NOW - 60_000, step: 'tidy', edits: 0, applied: 0 } } })
    expect(optLast(clean.map(lineOf))).toMatch(/^  last: ✓ nothing to fix/)
    expect(allSegs(clean).find(x => x.text === 'nothing to fix')?.color).toBe('success')
  })

  test('plan 36: ► plan pulses for a topic file over its size limit after the verdict\'s own; a tidy\'s kept findings wait for ► write; a contradiction is yours to decide', () => {
    const beat = (rows: Row[], key: string) => allSegs(rows).find(x => x.key === key)?.live
    // "leave it" with a topic file over its limit: ► plan pulses; on "tidy it" ► tidy first, not ► plan
    const over: KbFacts = { ...FACTS, topics: { ...FACTS.topics, over: 3 } }
    expect(beat(page(KNOW, { facts: over }, 56, undefined, { animate: true }), 'kb:optimize:plan')).toBe(true)
    const tidyFirst = page(KNOW, { facts: { ...over, check: { ...over.check!, verdict: 'tidy' } } }, 56, undefined, { animate: true })
    expect(beat(tidyFirst, 'kb:optimize:tidy')).toBe(true)
    expect(beat(tidyFirst, 'kb:optimize:plan')).toBeUndefined()
    // answered since the check (the split written): it rests until a newer check; its words name the topic files
    const answered = page(KNOW, { facts: { ...over, optimize: { at: NOW - 60_000, step: 'write', verdict: 'split', coreBefore: 16_948, coreAfter: 19_100, topics: 4, files: 46 } } }, 56, undefined, { animate: true })
    expect(beat(answered, 'kb:optimize:plan')).toBeUndefined()
    expect(optLast(answered.map(lineOf))).toMatch(/^  last: ✓ split 4 topic files · 46 new +1m ago$/)
    // the topic files' plan: its own words, its ► write pulsing
    const plan = page(KNOW, OPT_TOPICS, 56, undefined, { animate: true })
    expect(optLast(plan.map(lineOf))).toMatch(/^  last: ▲ plan: split 10 topic files · 62 new +1m ago$/)
    expect(beat(plan, 'kb:optimize:write')).toBe(true)
    // a tidy that keeps findings as they are: ► write records them; then recorded, green
    const kept = page(KNOW, OPT_KEPT, 56, undefined, { animate: true })
    expect(pressOf(kept, 'kb:optimize:tidy-write')).toEqual({ kind: 'kbRun', skill: 'optimize', args: 'tidy write' })
    expect(optLast(kept.map(lineOf))).toMatch(/^  last: ▲ 31 kept as they are, to approve +1m ago$/)
    const recorded = page(KNOW, { facts: { ...OPT_KEPT.facts!, optimize: { ...OPT_KEPT.facts!.optimize!, step: 'tidy-write' } } })
    expect(optLast(recorded.map(lineOf))).toMatch(/^  last: ✓ 31 kept as they are, recorded/)
    // a contradiction: under the last check, yours to decide, the Learning row named where it settles it
    const lines = kept.map(lineOf)
    const at = lines.findIndex(l => l.startsWith('Last check'))
    expect(lines[at + 1]).toBe('  ▲ 1 contradiction · yours to decide')
    expect(lines[at + 2]).toBe('  the Learning row below settles it in one press')
    expect(allSegs(kept).find(x => x.text === '1 contradiction · yours to decide')?.color).toBe('warning')
    const plain = page(KNOW, { facts: { ...OPT_KEPT.facts!, check: { ...OPT_KEPT.facts!.check!, learning: undefined } } }).map(lineOf)
    expect(plain).not.toContain('  the Learning row below settles it in one press')
    // the verdict is never "done" while a contradiction stands
    const written: KbFacts = { ...OPT_KEPT.facts!, optimize: { at: NOW - 30_000, step: 'tidy-write', edits: 0, applied: 0, kept: 31 } }
    expect(page(KNOW, { facts: written }).map(lineOf).find(l => l.startsWith('Last check'))).toMatch(/▲ tidy it +5m ago$/)
    // with only contradictions left, ► tidy does not pulse: the tidy cannot settle them; with other findings it does
    const fresh: KbFacts = { ...OPT_KEPT.facts!, optimize: undefined }
    expect(beat(page(KNOW, { facts: fresh }, 56, undefined, { animate: true }), 'kb:optimize:tidy')).toBeUndefined()
    expect(beat(page(KNOW, { facts: { ...fresh, check: { ...fresh.check!, others: 2 } } }, 56, undefined, { animate: true }), 'kb:optimize:tidy')).toBe(true)
    // a tidy that left only contradictions waits for the person
    const forYou = page(KNOW, { facts: { ...FACTS, optimize: { at: NOW - 60_000, step: 'tidy', edits: 0, applied: 0, contradictions: 1 } } })
    expect(optLast(forYou.map(lineOf))).toMatch(/^  last: ▲ nothing to fix · 1 contradiction yours/)
  })

  test('plan 36: the optimizer\'s lines and a contradiction\'s stand whole at 56 columns in every language', () => {
    const states: TreeKb[] = [
      OPT_TOPICS,
      OPT_KEPT,
      { facts: { ...OPT_KEPT.facts!, optimize: { ...OPT_KEPT.facts!.optimize!, step: 'tidy-write' } } },
      { facts: { ...FACTS, optimize: { at: NOW - 60_000, step: 'tidy', edits: 0, applied: 0, contradictions: 1 } } },
      { facts: { ...FACTS, optimize: { at: NOW - 60_000, step: 'write', verdict: 'split', coreBefore: 16_948, coreAfter: 19_100, topics: 4, files: 46 } } },
    ]
    for (const ui of ALL_LANGS) {
      const w = wordsFor(ui.lang)
      for (const kb of states) {
        const lines = page({ ...KNOW, lang: ui.lang }, kb, 56).map(lineOf)
        const check = lines.findIndex(l => l.startsWith(w.kb.lastCheck))
        const from = lines.findIndex(l => l.startsWith(w.kb.opt.label))
        const to = lines.findIndex(l => l.startsWith(`► ${w.kb.init}`))
        const watched = [...lines.slice(check + 1, check + 3).filter(l => !/^\S/.test(l)), ...lines.slice(from, to)]
        for (const l of watched) expect(l.includes('…'), `${ui.lang}: ${l}`).toBe(false)
      }
    }
  })

  test('plan 36: while Claude\'s turn runs nothing on the page pulses; between turns the same buttons do (the live check of 2026-12-01)', () => {
    const live = (rows: Row[]) => [...new Set(allSegs(rows).filter(x => x.live && x.key?.startsWith('kb:')).map(x => x.key))]
    const over: TreeKb = { facts: { ...FACTS, topics: { ...FACTS.topics, over: 5 } } }
    const cases: Array<[TreeKb, string[]]> = [
      [over, ['kb:optimize:plan']],
      [{ facts: { ...FACTS, check: { ...FACTS.check!, verdict: 'tidy' } } }, ['kb:optimize:tidy']],
      [OPT_TOPICS, ['kb:optimize:write']],
      [{ facts: { ...FACTS, check: undefined } }, ['kb:check:quick']],
      [{ facts: FRESH }, ['kb:init']],
      [FRESH_ASKED, ['kb:init:write']],
    ]
    for (const [kb, keys] of cases) {
      expect(live(page(KNOW, kb, 56, undefined, { animate: true }))).toEqual(keys)
      expect(live(page(KNOW, kb, 56, undefined, { animate: true }, busyTree()))).toEqual([])
    }
    // the words beside a step stay: the cue says what the pulse would
    expect(page(KNOW, { facts: FRESH }, 56, undefined, { animate: true }, busyTree()).map(lineOf).some(l => l.includes('← start here'))).toBe(true)
  })

  test('plan 37: a core and a policy without the learning rule are set up: no guided start, nothing locked; the rule\'s absence in blue under ► Init, whole in every language', () => {
    const rows = page(KNOW, NO_LEARN, 56, undefined, { animate: true })
    const lines = rows.map(lineOf)
    expect(lines).not.toContain('Getting started')
    expect(pressOf(rows, 'kb:check:quick')).toBeDefined()
    expect(pressOf(rows, 'kb:optimize:plan')).toBeDefined()
    // the Init row: no yellow list, no ✓; the line under it blue, with what it means and the way back
    const at = lines.findIndex(l => l.startsWith('► Init'))
    expect(lines[at]).not.toMatch(/missing|✓/)
    expect(lines[at + 1]).toBe('  no learning rule in the core: Claude learns only when')
    expect(lines[at + 2]).toBe('  asked; ► Init adds it')
    expect(allSegs(rows).filter(x => x.text.includes('no learning rule')).every(x => x.color === INFO_COLOR)).toBe(true)
    // with another part missing too, that one stays yellow and the learning rule is not in its list
    const both = page(KNOW, { facts: { ...FACTS, missing: ['limits', 'learningRule'] } })
    expect(allSegs(both).find(x => x.text.startsWith('missing:'))).toMatchObject({ text: 'missing: the size limits', color: 'warning' })
    // the frame whole: ✓, no blue line
    expect(page(KNOW).map(lineOf).some(l => l.includes('no learning rule'))).toBe(false)
    // every language, every width: the line is there whole, wrapped, never cut
    for (const l of LANGS) for (const cols of [36, 44, 56, 72]) {
      const w = wordsFor(l.code)
      const shown = page({ ...KNOW, lang: l.code }, NO_LEARN, cols).map(lineOf)
      const from = shown.findIndex(x => x.startsWith(`► ${w.kb.init}`))
      const want = wrapText(w.kb.noLearnRule, cols - 2).map(x => `  ${x}`.trimEnd())
      expect(shown.slice(from + 1, from + 1 + want.length).map(x => x.trimEnd()), `${l.code} ${cols}`).toEqual(want)
    }
  })

  test('the optimizer before the frame: a fourth step that waits, with what it will do (plan 32 §6)', () => {
    const rows = page(KNOW, { facts: FRESH })
    expect(rows.map(lineOf)).toContain('4  Optimize after Init')
    for (const key of ['kb:optimize:plan', 'kb:optimize:tidy', 'kb:optimize:tidy-full']) expect(pressOf(rows, key), key).toBeUndefined()
  })

  test('the optimizer in Hungarian, and in its help', () => {
    const hu = page({ ...KNOW, lang: 'hu' }, OPT_PLAN).map(lineOf)
    expect(hu.find(l => l.startsWith('Optimalizálás'))).toBe('Optimalizálás  ► terv  ► rendez  ► teljes  ► beír')
    expect(hu).toContain('  bontja a korlát fölötti fájlokat, vagy rendez; ► beír')
    const help = layout(busyTree(), { ...KNOW, view: 'help', helpFrom: 'knowledge' }, { cols: 56, now: NOW, frame: 0, animate: false, kb: { facts: FACTS } }).map(lineOf)
    expect(help.some(l => l.startsWith('Optimize'))).toBe(true)
    expect(help.join(' ')).toMatch(/Worth it only\s+after\s+a\s+large\s+rework/)
  })

  test('the HUD redraws the pages as the others: the title bar, the heading in capitals, the rails', () => {
    for (const ui of [OPT, KNOW]) {
      const lines = page(ui, { facts: FACTS }, 56, undefined, { look: 'hud', theme: 'dark' }).map(lineOf)
      expect(lines[0]).toMatch(/^◢◤ AGENT TREE \/\/ FORGE ━+ ◉ NOMINAL$/)
      expect(lines[1]!.trimEnd()).toBe(ui.view === 'optimize' ? 'OPTIMIZATIONS' : 'KNOWLEDGE BASE')
      expect(lines[2]).toMatch(/^┌┄+┐$/)
      expect(lines.some(l => /^└┄+┘$/.test(l))).toBe(true)
    }
  })

  test('the keys row: t opens the optimizations page; its ▲ for trouble with the automation on, and for a compaction unless the learning runs on its own', () => {
    const keys = (kb: TreeKb, values: Settings['values'] = DEFAULT_SETTINGS, cols = 56, lang?: TreeUi['lang']) =>
      layout(busyTree(), { ...UI, ...(lang ? { lang } : {}) }, { cols, now: NOW, frame: 0, animate: false, kb, settings: { values } }).at(-1)!
    const t = keys({ facts: FACTS })
    expect(t.kind === 'keys' && t.items.find(i => isButton(i) && i.hotkey === 't')).toMatchObject({ label: 'optimize', press: { kind: 'optimize' } })
    // trouble shows only with the automation on (and a check that counts); on by default
    expect(lineOf(keys({ facts: TROUBLE }, { ...DEFAULT_SETTINGS, kbAuto: false }))).toBe('f: finished  l: log  t: optimize  o: options  h: help')
    expect(lineOf(keys({ facts: TROUBLE }))).toContain('▲')
    const flagged = keys({ facts: TROUBLE }, { ...DEFAULT_SETTINGS, kbAuto: true })
    expect(lineOf(flagged)).toBe('f: finished  l: log  t: optimize  ▲  o: options  h: help')
    expect(flagged.kind === 'keys' && flagged.items.find(i => !isButton(i) && i.text === '▲')).toEqual({ text: '▲', color: 'warning' })
    expect(lineOf(keys({ facts: TROUBLE }, { ...DEFAULT_SETTINGS, kbAuto: true, kbCheck: 'off' }))).not.toContain('▲')
    // a compaction: the hint, unless the learning runs on its own; never without a knowledge base
    expect(lineOf(keys({ facts: FACTS, compacted: NOW }))).toContain('▲')
    expect(lineOf(keys({ facts: FACTS, compacted: NOW }, { ...DEFAULT_SETTINGS, kbAutoLearn: true }))).not.toContain('▲')
    expect(kbFlag({ facts: NONE, compacted: NOW }, DEFAULT_SETTINGS)).toBe(false)
    expect(kbFlag({}, { ...DEFAULT_SETTINGS, kbAuto: true })).toBe(false)
    // a verdict the optimizer carried out is no trouble: no ▲ by t (plan 32 §15)
    expect(kbFlag(OPT_DONE, { ...DEFAULT_SETTINGS, kbAuto: true })).toBe(false)
    // too wide for one row: two, every label kept, t's ▲ beside it (plan 32 §15)
    const both = (kb: TreeKb, cols: number, lang?: TreeUi['lang'], rows?: number, ui: Partial<TreeUi> = {}) =>
      layout(busyTree(), { ...UI, ...ui, ...(lang ? { lang } : {}) }, { cols, rows, now: NOW, frame: 0, animate: false, kb, settings: { values: DEFAULT_SETTINGS } }).filter(r => r.kind === 'keys').map(lineOf)
    expect(both({ facts: FACTS }, 56, 'hu')).toEqual(['f: befejezett  l: napló  t: optimalizálás', 'o: beállítások  h: súgó'])
    expect(both({ facts: FACTS, compacted: NOW }, 36)).toEqual(['f: finished  l: log  t: optimize  ▲', 'o: options  h: help'])
    // one row where it fits: the hints before the buttons, as ever
    expect(both({ facts: FACTS }, 72)).toHaveLength(1)
    // a pane too short for the second row: the one row, t's label first gone, then every label
    const tall = layout(busyTree(), { ...UI, lang: 'hu', showLog: false }, { cols: 56, now: NOW, frame: 0, animate: false, kb: { facts: FACTS } }).length
    expect(both({ facts: FACTS }, 56, 'hu', tall - 1, { showLog: false })).toEqual(['f: befejezett  l: napló  t:   o: beállítások  h: súgó'])
    expect(both({ facts: FACTS }, 56, 'hu', tall, { showLog: false })).toHaveLength(2)
    // every row of the tree still fits with the sign, in every language and width
    for (const cols of [36, 44, 56, 71, 72, 78, 120]) for (const ui of ALL_LANGS) for (const row of layout(busyTree(), { ...UI, lang: ui.lang }, { cols, now: NOW, frame: 0, animate: false, kb: { facts: TROUBLE }, settings: { values: { ...DEFAULT_SETTINGS, kbAuto: true } } }).filter(r => r.kind === 'keys')) expect(rowWidth(row) <= cols, `${ui.lang} ${cols}`).toBe(true)
  })
})

// ── each page's own help (plan 23) ──────────────────────────────────────

describe('each page’s own help (plan 23)', () => {
  const FROM = ['tree', 'options', 'sounds', 'notices', 'optimize', 'knowledge', 'diet', 'compact'] as const
  const help = (from: (typeof FROM)[number], ui: TreeUi = UI, cols = 56, rows?: number, extra: Partial<LayoutOptions> = {}) =>
    layout(busyTree(), { ...ui, view: 'help', helpFrom: from }, { cols, rows, now: NOW, frame: 0, animate: false, version: '0.2.0', ...extra })
  const keysOf = (row: Row | undefined) => (row?.kind === 'keys' ? row.items.filter(isButton).map(i => i.press.kind) : [])

  for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
    for (const rows of [undefined, 40, 24, 16, 12, 10]) {
      // Eight helps, 24 languages, two looks, every page: over the kit's 5 s on a busy machine (plan 34 added a help).
      test(`${cols} columns, ${rows ?? 'all'} rows: every help fits in every language, classic and HUD; the keys row always shows`, { timeoutMs: 30_000 }, () => {
        for (const ui of ALL_LANGS) {
          for (const from of FROM) {
            for (const look of ['classic', 'hud'] as const) {
              const which = `${ui.lang} help(${from}) ${look} ${cols}×${rows ?? 'all'}`
              // Every page of it (plan 27): `▼` leads to the next until there is none.
              const pages: Row[][] = []
              for (let at: number | undefined = undefined; pages.length < 80; ) {
                const drawn = layout(busyTree(), { ...ui, view: 'help', helpFrom: from, pageAt: at }, { cols, rows, now: NOW, frame: 0, animate: false, version: '0.2.0', look, theme: 'dark' })
                pages.push(drawn)
                const next = drawn.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'page:down')?.press
                if (next?.kind !== 'pageAt') break
                at = next.at
              }
              for (const drawn of pages) {
                for (const row of drawn) expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
                if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows > ${rows}`).toBe(true)
                // the way back always shows, after the paging keys while it pages; a page's help has nothing else
                expect(keysOf(drawn.at(-1)).filter(k => k !== 'pageAt'), which).toEqual(from === 'tree' ? ['options', 'help'] : ['help'])
                // a page's help is wrapped, never cut (but the link, which a click opens whole)
                // A link's text may be cut (its link stays whole): the repository's, and a page's guide (plan 33; the knowledge base's, 2026-11-29).
                if (from !== 'tree') for (const row of drawn) if (!/^(GitHub|(TOKEN_DIET|KNOWLEDGE_BASE|CONTEXT)(\.[a-z]{2})?\.md) /.test(lineOf(row))) expect(lineOf(row).includes('…'), `${which}: ${lineOf(row)}`).toBe(false)
              }
              // nothing left out: the last page ends with the repository's link
              expect(pages.at(-1)!.some(r => lineOf(r).startsWith('GitHub')), which).toBe(true)
            }
          }
        }
      })
    }
  }

  test('a light theme too', () => {
    for (const ui of ALL_LANGS) for (const from of FROM) for (const row of help(from, ui, 56, undefined, { look: 'hud', theme: 'light' })) expect(rowWidth(row) <= 56, lineOf(row)).toBe(true)
  })

  test('the text wraps between words; a sign stays with its word, a number with its unit; a sentence without spaces breaks between its characters', () => {
    expect(wrapText('one two three four', 9)).toEqual(['one two', 'three', 'four'])
    expect(wrapText('starts ► Check by itself', 9)).toEqual(['starts', '► Check', 'by itself'])
    expect(wrapText('keep them under 15 KB', 18)).toEqual(['keep them under', '15 KB'])
    expect(wrapText('', 10)).toEqual([''])
    const cjk = wrapText('毎回のセッションが読み込むもの', 10)
    expect(cjk.every(l => width(l) <= 10)).toBe(true)
    expect(cjk.join('')).toBe('毎回のセッションが読み込むもの')
  })

  test('the optimizations page’s help: its heading, the intro, each sign as the page draws it, the note, the version and the link; h goes back', () => {
    const rows = help('optimize')
    const lines = rows.map(lineOf)
    expect(lines.slice(0, 5)).toEqual(['Agent Tree // Forge', 'Help · Optimizations', '─'.repeat(56), 'Ways to spend fewer tokens. A row opens its page.', '─'.repeat(56)])
    expect(lines[5]).toBe('Knowledge base  what Claude Code loads into every')
    expect(lines[6]).toBe('                session, kept small; the rest waits in')
    expect(lines).toContain('14.3 KB         what every session loads now')
    expect(lines).toContain('✓ leave it      the last check’s verdict; ▲ when it asks')
    expect(lines).toContain('2h ago          when that check ran')
    expect(lines).toContain('▲ 20.0 KB       over its 15 KB size limit')
    expect(lines.slice(-4)).toEqual(['option of its page says so.', 'Version  0.2.0', 'GitHub   https://github.com/JZO001/forge-agent-tree', 'h: back'])
    // the signs in their colors, the time in the times' color
    const segs = rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segs.find(x => x.text === '✓')?.color).toBe('success')
    expect(segs.find(x => x.text === '2h ago')?.color).toBe(TIME_COLOR)
  })

  test('both helps name the project’s own size limits; the defaults where it sets none (plan 28)', () => {
    const own = { kb: { facts: { limits: { core: 20 * 1024, topic: 30 * 1024, set: true } } as unknown as KbFacts } }
    const said = (from: 'knowledge' | 'optimize', extra = {}) => help(from, UI, 120, undefined, extra).map(lineOf).join('\n')
    expect(said('knowledge', own)).toContain('every session reads them; keep them under 20 KB')
    expect(said('knowledge', own)).toContain('each under 30 KB')
    expect(said('knowledge', own)).toMatch(/− 20 KB \+ +the size limits/)
    expect(said('optimize', own)).toMatch(/▲ 25\.0 KB +over its 20 KB size limit/)
    expect(said('knowledge')).toContain('keep them under 15 KB')
    expect(said('knowledge')).toContain('each under 25 KB')
    // every language says the number
    for (const ui of ALL_LANGS) expect(help('knowledge', ui, 120, undefined, own).map(lineOf).join(' '), ui.lang).toContain('20 KB')
  })

  test('the knowledge base page’s help: the state, the skills and their signs, the options, in one label column', () => {
    const lines = help('knowledge').map(lineOf)
    expect(lines[1]).toBe('Help · Knowledge base')
    for (const start of ['Always loaded', 'Topic files', 'Last check', 'saving', 'Changed since', 'Check', '  ► quick', '  ► thorough', 'Learn', '  ► now', '  ► propose', 'Optimize', '  ► plan', '  ► tidy', '  ► full', '  ► go', 'Init', '  ► Init', '  ► write', 'queued · started', '▲', 'Learning', 'Check with', 'Automation', 'Auto check', 'Auto learn']) {
      const line = lines.find(l => l.startsWith(`${start} `))
      expect(line, start).toBeDefined()
      // one column for the whole page: every text starts at the same cell
      expect(line!.slice(0, 18).trimEnd(), start).toBe(start)
      expect(line![18], start).not.toBe(' ')
    }
    expect(lines.find(l => l.startsWith('Auto check'))).toBe('Auto check        starts ► quick by itself on new')
    // each skill: what it does, its two buttons under it, indented (the user's review of 2026-11-24)
    const check = lines.findIndex(l => l.startsWith('Check '))
    expect(lines.slice(check, check + 3)).toEqual(['Check             checks the knowledge base and gives a', '                  verdict', '  ► quick         sizes, repeats, stale text, dead'])
    expect(lines.find(l => l.startsWith('  ► propose '))).toBe('  ► propose       lists it first and writes nothing,')
    // the init first, as the work starts with it, a group of its own with its two buttons; then the page's order
    // (the user's requests of 2026-11-28)
    const order = ['Init ', 'Check ', 'Learn ', 'Optimize '].map(g => lines.findIndex(l => l.startsWith(g)))
    expect(order).toEqual([...order].sort((a, b) => a - b))
    const init = lines.findIndex(l => l.startsWith('Init '))
    expect(lines.slice(init).find(l => l.startsWith('  ► Init '))).toMatch(/^ {2}► Init {10}Claude looks at the project/)
    expect(lines.slice(init).find(l => l.startsWith('  ► write '))).toMatch(/^ {2}► write {9}approves what was proposed/)
    expect(lines).toContain('A run uses this session’s model and costs tokens; it')
    // the narrow view: each label on its own row, its text under it
    const narrow = help('knowledge', UI, 36).map(lineOf)
    const at = narrow.indexOf('Check')
    expect(at > 0).toBe(true)
    expect(narrow[at + 1]).toMatch(/^  checks the knowledge base/)
    expect(narrow).toContain('  ► quick')
  })

  test('in Hungarian', () => {
    const lines = help('knowledge', { ...UI, lang: 'hu' }).map(lineOf)
    expect(lines[1]).toBe('Súgó · Tudásbázis')
    expect(lines.some(l => l.startsWith('Felmérés  '))).toBe(true)
    expect(lines.at(-1)).toBe('h: vissza')
    expect(help('optimize', { ...UI, lang: 'hu' }).map(lineOf)[1]).toBe('Súgó · Optimalizálás')
    expect(help('options', { ...UI, lang: 'hu' }).map(lineOf)[1]).toBe('Súgó · Beállítások')
  })

  test('the options, sounds and notifications pages’ help', () => {
    const options = help('options').map(lineOf)
    expect(options[1]).toBe('Help · Options')
    expect(options).toContain('● ○       a switch: ● on, ○ off; a press flips it')
    expect(options).toContain('− 56 +    a number: a step a press, held to its bounds')
    expect(options).toContain('▾English  the pane’s language; press to choose')
    const sounds = help('sounds').map(lineOf)
    expect(sounds[1]).toBe('Help · Sounds')
    // the switch's label is its signs, `● ○` (plan 25): the column is the master switch's name's
    expect(sounds).toContain('►      plays it now, whatever the switches say')
    expect(sounds).toContain('● ○    this event’s own switch')
    const notices = help('notices').map(lineOf)
    expect(notices[1]).toBe('Help · Notifications')
    expect(notices.some(l => l.startsWith('✓ ✗ '))).toBe(true)
  })

  test('a short pane pages: the head and the keys stay; every line of the help a page away, the link too (plan 27)', () => {
    const full = help('knowledge').map(lineOf)
    expect(full.at(-1)).toBe('h: back')
    expect(full).toContain('j k               page through a help or a page taller')
    const twenty = help('knowledge', UI, 56, 20).map(lineOf)
    expect(twenty.length).toBe(20)
    expect(twenty.slice(0, 3)).toEqual(['Agent Tree // Forge', 'Help · Knowledge base', '─'.repeat(56)])
    expect(twenty.slice(3, 18)).toEqual(full.slice(3, 18))
    expect(twenty.at(-2)).toMatch(/^▲  ▼  1–15 \/ \d+$/)
    expect(twenty.at(-1)).toBe('j: ▼  h: back')
    // the last page: the link, `k` back, no `j`
    const last = help('knowledge', { ...UI, pageAt: 999 }, 56, 20).map(lineOf)
    expect(last.slice(3, 18)).toEqual(full.slice(full.length - 16, full.length - 1))
    expect(last.some(l => l.startsWith('GitHub'))).toBe(true)
    expect(last.at(-1)).toBe('k: ▲  h: back')
    // the smallest pane: 10 rows, a window of 5
    const ten = help('knowledge', UI, 56, 10).map(lineOf)
    expect(ten.length).toBe(10)
    expect(ten.at(-1)).toBe('j: ▼  h: back')
  })

  test('the tree’s help: the legend as before, with t and the ▲ beside it; a short pane keeps its keys', () => {
    const tree = help('tree')
    const lines = tree.map(lineOf)
    expect(lines[1]).toBe('Legend')
    expect(lines).toContain('t    the optimizations page: ways to spend fewer tokens')
    expect(lines).toContain('▲    beside t: one of its pages needs a look')
    expect(lines).toContain('j k  page through a help or a page taller than the pane…')
    expect(lines.at(-1)).toBe('o: options  h: back')
    // a short pane pages (plan 27): its keys stay, `j` first while there is more below
    const short = help('tree', UI, 56, 16).map(lineOf)
    expect(short.length).toBe(16)
    expect(short.at(-1)).toBe('j: ▼  o: options  h: back')
    expect(short[1]).toBe('Legend')
    // with no page named, the tree's help, as before
    expect(layout(busyTree(), { ...UI, view: 'help' }, { cols: 56, now: NOW, frame: 0, animate: false }).map(lineOf)[1]).toBe('Legend')
  })
})

describe('the Token Diet page (plan 33)', () => {
  const MEASURE: DietMeasure = {
    at: NOW - 2 * 3_600_000,
    sessions: 30,
    days: 10,
    groups: { builtin: { n: 4, tokens: 3_601 }, mcp: { n: 15, tokens: 1_210 }, instructions: { n: 5, tokens: 2_199 }, skill: { n: 42, tokens: 5_400 }, agent: { n: 7, tokens: 1_149 } },
    tokens: 13_559,
    items: [
      { name: 'SendFeedback', group: 'builtin', tokens: 1_404 },
      { name: 'ScheduleWakeup', group: 'builtin', tokens: 1_194 },
      { name: 'ReportFindings', group: 'builtin', tokens: 641 },
      { name: 'ShareOnboardingGuide', group: 'builtin', tokens: 361 },
      { name: 'claude_ai_Atlassian_Rovo_2', group: 'mcp', tokens: 446, tools: 41 },
      { name: 'claude_ai_Atlassian_MCP', group: 'mcp', tokens: 304, tools: 28 },
      { name: 'plugin_engineering_datadog', group: 'mcp', tokens: 22, tools: 2 },
    ],
    weekly: 11.37,
    estimated: true,
  }
  const FEW: DietMeasure = { ...MEASURE, sessions: 1, days: 0, groups: {}, tokens: 0, items: [] }
  const NONE: DietMeasure = { at: NOW - 60_000, sessions: 12, days: 9, groups: {}, tokens: 0, items: [], estimated: false }
  /** None yet; one running with none before; too few sessions; nothing unused; a whole one; a whole one measured again. */
  const STATES: TreeDiet[] = [{}, { measuring: true }, { measure: FEW }, { measure: NONE }, { measure: MEASURE }, { measure: MEASURE, measuring: true }]
  const OFF: Settings = { values: { ...DEFAULT_SETTINGS, tokenDiet: false } }
  const DIET: TreeUi = { ...UI, view: 'diet' }
  const OPT: TreeUi = { ...UI, view: 'optimize' }
  const page = (ui: TreeUi, diet: TreeDiet = { measure: MEASURE }, cols = 56, rows?: number, extra: Partial<LayoutOptions> = {}) =>
    layout(busyTree(), ui, { cols, rows, now: NOW, frame: 0, animate: false, diet, ...extra })
  const segsOf = (row: Row | undefined) => (row && row.kind !== 'keys' ? row.segs : [])
  const pressOf = (rows: Row[], key: string) => rows.flatMap(segsOf).find(x => x.key === key)?.press

  for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
    for (const rows of [undefined, 40, 24, 16, 12, 10]) {
      test(`${cols} columns, ${rows ?? 'all'} rows: the page and its row fit in every language, classic and HUD, in every state`, () => {
        for (const ui of ALL_LANGS) {
          for (const diet of STATES) {
            for (const look of ['classic', 'hud'] as const) {
              for (const settings of [undefined, OFF]) {
                const which = `${ui.lang} ${look} ${cols}×${rows ?? 'all'} ${diet.measure ? `${diet.measure.sessions}s/${diet.measure.tokens}t` : 'none'}${diet.measuring ? ' measuring' : ''}${settings ? ' off' : ''}`
                const extra: Partial<LayoutOptions> = { look, theme: 'dark', ...(settings ? { settings } : {}) }
                // Every page of it (plan 27): `▼` leads to the next until there is none.
                const pages: Row[][] = []
                for (let at: number | undefined = undefined; pages.length < 60; ) {
                  const drawn = page({ ...ui, view: 'diet', pageAt: at }, diet, cols, rows, extra)
                  pages.push(drawn)
                  const next = pressOf(drawn, 'page:down')
                  if (next?.kind !== 'pageAt') break
                  at = next.at
                }
                for (const drawn of pages) {
                  for (const row of drawn) {
                    expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
                    if (row.kind === 'press') expect(rowWidth(row), `${which}: a pressable row fills the width`).toBe(cols)
                  }
                  if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows > ${rows}`).toBe(true)
                  expect(drawn.at(-1)?.kind, which).toBe('keys')
                }
                // nothing is left out: the option's switch is a page away, however short the pane
                expect(pressOf(pages.flat(), 'option:tokenDiet'), which).toEqual({ kind: 'option', field: 'tokenDiet', value: settings === undefined ? false : true })
                // the optimizations page's row fills its width and opens the page
                for (const drawn of [page({ ...OPT, lang: ui.lang }, diet, cols, undefined, extra)]) {
                  const row = drawn.find(r => r.kind === 'press' && r.key === 'diet')
                  expect(row !== undefined && rowWidth(row) === cols, `${which}: the row`).toBe(true)
                  expect(row?.kind === 'press' && row.press, which).toEqual({ kind: 'diet' })
                }
              }
            }
          }
        }
      })
    }
  }

  test('a light theme too', () => {
    for (const cols of [36, 56, 78]) for (const ui of ALL_LANGS) for (const diet of STATES) for (const row of page({ ...ui, view: 'diet' }, diet, cols, undefined, { look: 'hud', theme: 'light' })) expect(rowWidth(row) <= cols, lineOf(row)).toBe(true)
  })

  test('the page: its options first, then the unused part a request and its week, the groups, the tools and the servers one by one, what it rests on; t goes back', () => {
    const rows = page(DIET)
    const lines = rows.map(lineOf)
    expect(lines.slice(0, 3)).toEqual(['Agent Tree // Forge', 'Token Diet', '─'.repeat(56)])
    // the switches at the top, each with its line (the user's request of 2026-11-28)
    expect(lines[3]).toMatch(/^Token Diet +● on$/)
    expect(lines[4]).toBe('  measures what requests carry unused; reads local')
    const at = lines.indexOf('Tools')
    expect(lines.findIndex(l => /^Leave out tools +● on$/.test(l)) < at).toBe(true)
    expect(lines[at - 1]).toBe('─'.repeat(56))
    expect(lines[at + 1]).toMatch(/^Unused here +~13\.6k tokens a request$/)
    expect(lines[at + 2]).toMatch(/^ +≥ \$11\.37 a week · estimate$/)
    expect(lines[at + 3]).toMatch(/^Built-in tools +4 · ~3\.6k$/)
    expect(lines[at + 4]).toMatch(/^  SendFeedback +~1\.4k$/)
    expect(lines).toContainEqual(expect.stringMatching(/^MCP servers +15 · ~1\.2k$/))
    expect(lines).toContainEqual(expect.stringMatching(/^  claude_ai_Atlassian_Rovo_2 +41 tools · ~446$/))
    expect(lines).toContainEqual(expect.stringMatching(/^MCP instructions +5 · ~2\.2k · measured only$/))
    expect(lines).toContainEqual(expect.stringMatching(/^Skills +42 · ~5\.4k · measured only$/))
    expect(lines).toContainEqual(expect.stringMatching(/^Measured on +30 sessions · 10 days · 2h ago$/))
    expect(lines).toContainEqual('~ some sizes are estimates')
    expect(lines).toContainEqual(expect.stringMatching(/^Token Diet +● on$/))
    // the lines about the option and the note wrap, never cut
    expect(lines.some(l => l.includes('…'))).toBe(false)
    expect(lines).toContainEqual('  measures what requests carry unused; reads local')
    expect(lines.at(-1)).toBe('t: back  h: help')
    // the values in the pages' blue, the time in the times' color, the measured-only words dim
    const all = rows.flatMap(segsOf)
    expect(all.find(x => x.text === '~13.6k tokens a request')?.color).toBe(INFO_COLOR)
    expect(all.find(x => x.text === '2h ago')?.color).toBe(TIME_COLOR)
    expect(all.find(x => x.text === ' · measured only')?.dim).toBe(true)
    const keys = rows.at(-1)
    expect(keys?.kind === 'keys' && keys.items.filter(isButton).find(i => i.hotkey === 't')?.press).toEqual({ kind: 'optimize' })
  })

  test('its states: none yet, measuring, too few sessions, nothing unused, off', () => {
    const unusedOf = (rows: Row[]) => lineOf(rows.find(r => /^Unused here/.test(lineOf(r)))!)
    const second = (diet: TreeDiet, settings?: Settings) => unusedOf(page(DIET, diet, 56, undefined, settings ? { settings } : {}))
    expect(second({})).toMatch(/^Unused here +not measured yet$/)
    expect(second({ measuring: true })).toMatch(/^Unused here +◌ measuring$/)
    expect(second({ measure: FEW })).toMatch(/^Unused here +too few sessions yet: 1 of 3$/)
    expect(second({ measure: NONE })).toMatch(/^Unused here +✓ nothing unused: every loaded tool ran here$/)
    expect(second({ measure: MEASURE }, OFF)).toMatch(/^Unused here +off$/)
    // a measurement under way keeps the last one's figures on the page
    expect(unusedOf(page(DIET, { measure: MEASURE, measuring: true }))).toMatch(/~13\.6k tokens a request$/)
  })

  test('the optimizations page’s row: the unused part, or why there is none; ▸; a line about it', () => {
    const line = (diet: TreeDiet, cols = 56, settings?: Settings) => {
      const rows = page(OPT, diet, cols, undefined, settings ? { settings } : {})
      return lineOf(rows.find(r => r.kind === 'press' && r.key === 'diet')!)
    }
    expect(line({ measure: MEASURE })).toMatch(/^Token Diet +~13\.6k a request unused ▸$/)
    // where the whole state does not fit, its figure alone
    const huRow = (cols: number) => lineOf(page({ ...OPT, lang: 'hu' }, { measure: MEASURE }, cols).find(r => r.kind === 'press' && r.key === 'diet')!)
    expect(huRow(36)).toMatch(/^Tokendiéta +~13\.6k ▸$/)
    expect(huRow(56)).toMatch(/^Tokendiéta +~13\.6k kérésenként fölösleges ▸$/)
    expect(line({})).toMatch(/^Token Diet +not measured yet ▸$/)
    expect(line({ measure: FEW })).toMatch(/^Token Diet +too few sessions yet: 1 of 3 ▸$/)
    expect(line({ measure: MEASURE }, 56, OFF)).toMatch(/^Token Diet +off ▸$/)
    const lines = page(OPT, { measure: MEASURE }).map(lineOf)
    expect(lines).toContainEqual('  what every request carries that this project never')
    expect(lines).toContainEqual('  uses')
    // in Hungarian
    const hu = page({ ...DIET, lang: 'hu' }).map(lineOf)
    expect(hu[1]).toBe('Tokendiéta')
    expect(hu[3]).toMatch(/^Tokendiéta +● be$/)
    expect(hu[hu.indexOf('Eszközök') + 1]).toMatch(/^Itt nem használt +~13,6k token kérésenként$|^Itt nem használt +~13\.6k token kérésenként$/)
  })

  // ── leaving tools out (plan 33 §5) ──
  const PROPOSING: DietMeasure = {
    ...MEASURE,
    days: 21,
    items: [
      { name: 'SendFeedback', group: 'builtin', tokens: 1_404, proposed: true },
      { name: 'ScheduleWakeup', group: 'builtin', tokens: 1_194, proposed: true },
      { name: 'ReportFindings', group: 'builtin', tokens: 641, kept: true },
      { name: 'ShareOnboardingGuide', group: 'builtin', tokens: 361 },
      { name: 'claude_ai_Atlassian_Rovo_2', group: 'mcp', tokens: 446, tools: 41, proposed: true },
      { name: 'claude_ai_Atlassian_MCP', group: 'mcp', tokens: 304, tools: 28, proposed: true },
      { name: 'plugin_engineering_datadog', group: 'mcp', tokens: 22, tools: 2 },
    ],
  }
  /** Two left out (one not in this measurement), one kept on the page, one proposal seen. */
  const CHOSEN: TreeDiet = {
    measure: PROPOSING,
    out: [
      { name: 'claude_ai_Atlassian_MCP', group: 'mcp', tokens: 304, tools: 28 },
      { name: 'NotebookEdit', group: 'builtin', tokens: 600 },
    ],
    kept: ['ScheduleWakeup'],
    seen: ['SendFeedback'],
  }
  /** Too few sessions to measure, and one left out from before. */
  const FEW_OUT: TreeDiet = { measure: FEW, out: [{ name: 'NotebookEdit', group: 'builtin', tokens: 600 }] }
  const TOOLS_OFF: Settings = { values: { ...DEFAULT_SETTINGS, dietTools: false } }

  for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
    for (const rows of [undefined, 24, 12]) {
      test(`${cols} columns, ${rows ?? 'all'} rows: the proposals, their buttons and what is left out fit in every language, classic and HUD`, () => {
        for (const ui of ALL_LANGS) {
          const d = wordsFor(ui.lang).diet
          for (const diet of [{ measure: PROPOSING }, CHOSEN, FEW_OUT]) {
            for (const look of ['classic', 'hud'] as const) {
              const which = `${ui.lang} ${look} ${cols}×${rows ?? 'all'} ${diet.out ? `out ${diet.out.length}` : 'proposing'}`
              const extra: Partial<LayoutOptions> = { look, theme: 'dark' }
              const pages: Row[][] = []
              for (let at: number | undefined = undefined; pages.length < 60; ) {
                const drawn = page({ ...ui, view: 'diet', pageAt: at }, diet, cols, rows, extra)
                pages.push(drawn)
                const next = pressOf(drawn, 'page:down')
                if (next?.kind !== 'pageAt') break
                at = next.at
              }
              for (const drawn of pages) {
                for (const row of drawn) expect(rowWidth(row) <= cols, `${which}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
                if (rows !== undefined) expect(drawn.length <= rows, `${which}: ${drawn.length} rows > ${rows}`).toBe(true)
              }
              const all = pages.flat()
              const lines = all.map(lineOf)
              // every button whole, a page away at most: never cut
              if (diet !== FEW_OUT) {
                expect(pressOf(all, 'diet:out:claude_ai_Atlassian_Rovo_2'), which).toEqual({ kind: 'dietTool', act: 'out', name: 'claude_ai_Atlassian_Rovo_2' })
                expect(lines.some(l => l.includes(`► ${d.leaveOut}`)), `${which}: ► ${d.leaveOut}`).toBe(true)
                expect(lines.some(l => l.includes(`✕ ${d.keep}`)), `${which}: ✕ ${d.keep}`).toBe(true)
              }
              // `► leave out all` beside each group with two proposals (the user's request of 2026-11-30): whole
              if (diet.out === undefined) {
                for (const g of ['builtin', 'mcp'] as const) expect(pressOf(all, `diet:out-all:${g}`), `${which}: ${g}`).toEqual({ kind: 'dietTool', act: 'out', group: g })
                // paged, a row may show on two pages: counted only where the whole page is drawn
                if (rows === undefined) expect(lines.filter(l => l.includes(`► ${d.leaveAll}`)).length, `${which}: ► ${d.leaveAll}`).toBe(2)
              }
              if (diet.out) {
                expect(pressOf(all, 'diet:back:NotebookEdit'), which).toEqual({ kind: 'dietTool', act: 'back', name: 'NotebookEdit' })
                expect(lines.some(l => l.includes(`↺ ${d.giveBack}`)), `${which}: ↺ ${d.giveBack}`).toBe(true)
                // `↺ give back all` beside Left out: whole
                expect(pressOf(all, 'diet:back-all'), which).toEqual({ kind: 'dietTool', act: 'back' })
                expect(lines.some(l => l.includes(`↺ ${d.giveBackAll}`)), `${which}: ↺ ${d.giveBackAll}`).toBe(true)
              }
              expect(pressOf(all, 'option:dietTools'), which).toEqual({ kind: 'option', field: 'dietTools', value: false })
              // the optimizations page's row with its news fills its width
              const row = page({ ...OPT, lang: ui.lang }, diet, cols, undefined, extra).find(r => r.kind === 'press' && r.key === 'diet')
              expect(row !== undefined && rowWidth(row) === cols, `${which}: the row`).toBe(true)
            }
          }
        }
      })
    }
  }

  test('a proposal: its row and its buttons under it; a kept one says so; one left out shows under Left out with ↺ give back', () => {
    const rows = page(DIET, CHOSEN)
    const lines = rows.map(lineOf)
    const at = (re: RegExp) => lines.findIndex(l => re.test(l))
    const send = at(/^  SendFeedback +~1\.4k$/)
    expect(send > 0).toBe(true)
    expect(lines[send + 1]).toMatch(/^    ► leave out   ✕ keep$/)
    // kept on the page, or kept by the measurement: `► leave out` alone, should the person change their mind
    const wake = at(/^  ScheduleWakeup +kept · ~1\.2k$/)
    expect(wake > 0).toBe(true)
    expect(lines[wake + 1]).toBe('    ► leave out')
    expect(lines[wake + 2]).toMatch(/^  ReportFindings +kept · ~641$/)
    expect(lines[wake + 3]).toBe('    ► leave out')
    expect(lines[wake + 4]).toMatch(/^  ShareOnboardingGuide +~361$/)
    // not a proposal: no buttons
    expect(lines[wake + 5]).toMatch(/^MCP servers/)
    expect(lines).toContainEqual(expect.stringMatching(/^  claude_ai_Atlassian_Rovo_2 +41 tools · ~446$/))
    // `► leave out all` beside the name of each group that holds a proposal, one too, its value on the right (the
    // user's request of 2026-11-30), never beside a measured-only group
    expect(lines).toContainEqual(expect.stringMatching(/^Built-in tools  ► leave out all +4 · ~3\.6k$/))
    expect(lines.filter(l => /leave out all/.test(l)).length).toBe(2)
    const fresh = page(DIET, { measure: PROPOSING })
    const freshLines = fresh.map(lineOf)
    expect(freshLines).toContainEqual(expect.stringMatching(/^Built-in tools  ► leave out all +4 · ~3\.6k$/))
    expect(freshLines).toContainEqual(expect.stringMatching(/^MCP servers  ► leave out all +15 · ~1\.2k$/))
    expect(freshLines.filter(l => /leave out all/.test(l)).length).toBe(2)
    expect(pressOf(fresh, 'diet:out-all:builtin')).toEqual({ kind: 'dietTool', act: 'out', group: 'builtin' })
    expect(pressOf(fresh, 'diet:out-all:mcp')).toEqual({ kind: 'dietTool', act: 'out', group: 'mcp' })
    // where the label, the button and the value do not fit side by side: the button on a row of its own under them
    const narrow = page(DIET, { measure: PROPOSING }, 36).map(lineOf)
    const builtin = narrow.findIndex(l => /^Built-in tools/.test(l))
    expect(narrow[builtin]).toMatch(/^Built-in tools +4 · ~3\.6k$/)
    expect(narrow[builtin + 1]).toBe('  ► leave out all')
    // the one left out is gone from the unused, and shows under Left out
    expect(lines.filter(l => l.includes('claude_ai_Atlassian_MCP')).length).toBe(1)
    // two left out: `↺ give back all` beside Left out (the user's request of 2026-11-30)
    const left = at(/^Left out  ↺ give back all +2 · ~904 tokens a request$/)
    expect(left > 0).toBe(true)
    expect(lines[left + 1]).toMatch(/^  from the next session or compaction: /)
    expect(lines).toContainEqual(expect.stringMatching(/^  claude_ai_Atlassian_MCP +28 tools · ~304$/))
    const nb = at(/^  NotebookEdit +~600$/)
    expect(lines[nb + 1]).toMatch(/^    ↺ give back$/)
    expect(lines).toContainEqual(expect.stringMatching(/^Leave out tools +● on$/))
    expect(lines.some(l => l.includes('…'))).toBe(false)
    // the presses
    expect(pressOf(rows, 'diet:out:SendFeedback')).toEqual({ kind: 'dietTool', act: 'out', name: 'SendFeedback' })
    expect(pressOf(rows, 'diet:keep:SendFeedback')).toEqual({ kind: 'dietTool', act: 'keep', name: 'SendFeedback' })
    expect(pressOf(rows, 'diet:back-all')).toEqual({ kind: 'dietTool', act: 'back' })
    expect(pressOf(rows, 'diet:back:NotebookEdit')).toEqual({ kind: 'dietTool', act: 'back', name: 'NotebookEdit' })
    expect(pressOf(rows, 'diet:out:ScheduleWakeup')).toEqual({ kind: 'dietTool', act: 'out', name: 'ScheduleWakeup' })
    expect(pressOf(rows, 'diet:keep:ScheduleWakeup')).toBeUndefined()
    expect(pressOf(rows, 'diet:out:ShareOnboardingGuide')).toBeUndefined()
    // what can be pressed is cyan with its sign; the kept word in the pages' blue
    const segs = rows.flatMap(segsOf)
    expect(segs.find(x => x.text === '✕')?.color).toBe(TITLE_COLOR)
    expect(segs.find(x => x.text === '↺')?.color).toBe(TITLE_COLOR)
    expect(segs.find(x => x.text === 'kept · ')?.color).toBe(INFO_COLOR)
    // one left out: `↺ give back all` beside it all the same (the user's request after a live look); no proposal in a
    // group: no `► leave out all` beside it
    const one = page(DIET, { ...CHOSEN, out: CHOSEN.out!.slice(0, 1), kept: ['ScheduleWakeup', 'claude_ai_Atlassian_Rovo_2'] }).map(lineOf)
    expect(one).toContainEqual(expect.stringMatching(/^Left out  ↺ give back all +1 · ~304 tokens a request$/))
    expect(one).toContainEqual(expect.stringMatching(/^MCP servers +15 · ~1\.2k$/))
    // in Hungarian
    const hu = page({ ...DIET, lang: 'hu' }, CHOSEN).map(lineOf)
    expect(hu).toContainEqual(expect.stringMatching(/^    ► kihagy   ✕ megtart$/))
    expect(hu).toContainEqual(expect.stringMatching(/^Kihagyva  ↺ mindet visszaad +2 · ~904 token kérésenként$/))
  })

  test('with the tools part off, or the Token Diet: no buttons and no Left out; its switch dim with the Token Diet off', () => {
    const off = page(DIET, CHOSEN, 56, undefined, { settings: TOOLS_OFF })
    const lines = off.map(lineOf)
    expect(lines.some(l => /► leave out|↺ give back|^Left out|kept ·/.test(l))).toBe(false)
    expect(lines).toContainEqual(expect.stringMatching(/^Leave out tools +○ off$/))
    expect(pressOf(off, 'option:dietTools')).toEqual({ kind: 'option', field: 'dietTools', value: true })
    const dim = page(DIET, CHOSEN, 56, undefined, { settings: OFF })
    expect(dim.map(lineOf)).toContainEqual(expect.stringMatching(/^Leave out tools +○ off$/))
    expect(pressOf(dim, 'option:dietTools')).toBeUndefined()
    expect(dim.map(lineOf).some(l => /► leave out|^Left out/.test(l))).toBe(false)
    // too few sessions to propose, yet one left out from before still shows, to give back
    const few = page(DIET, FEW_OUT).map(lineOf)
    expect(few).toContainEqual(expect.stringMatching(/^Left out  ↺ give back all +1 · ~600 tokens a request$/))
  })

  test('new proposals: ▲ n new on the optimizations page’s row, its ▸ pulsing, and ▲ beside t; none once seen', () => {
    const row = (diet: TreeDiet, extra: Partial<LayoutOptions> = {}) => page(OPT, diet, 56, undefined, extra).find(r => r.kind === 'press' && r.key === 'diet')!
    expect(lineOf(row({ measure: PROPOSING }))).toMatch(/^Token Diet +~13\.6k a request unused · ▲ 4 new ▸$/)
    // left out, kept and seen ones are not new
    expect(lineOf(row(CHOSEN))).toMatch(/· ▲ 1 new ▸$/)
    expect(lineOf(row({ ...CHOSEN, seen: ['SendFeedback', 'claude_ai_Atlassian_Rovo_2'] }))).toMatch(/^Token Diet +~13\.6k a request unused ▸$/)
    // where it does not fit whole, the news stays before the figure
    expect(lineOf(page({ ...OPT, lang: 'hu' }, { measure: PROPOSING }, 36).find(r => r.kind === 'press' && r.key === 'diet')!)).toMatch(/▲ 4 új ▸$/)
    const news = segsOf(row({ measure: PROPOSING })).find(x => x.text === '4 new')
    expect(news?.color).toBe('warning')
    // the ▸ pulses with motion (one thing at a time), bold without
    const lit = segsOf(row({ measure: PROPOSING }, { animate: true })).find(x => x.text === '▸')
    expect(lit?.live).toBe(true)
    expect(segsOf(row({ measure: PROPOSING })).find(x => x.text === '▸')?.bold).toBe(true)
    expect(segsOf(row({ measure: MEASURE }, { animate: true })).find(x => x.text === '▸')?.live).toBeUndefined()
    // the tree's keys row: `▲` beside t while new proposals wait
    const keys = (diet: TreeDiet, settings?: Settings) => {
      const k = layout(busyTree(), UI, { cols: 78, now: NOW, frame: 0, animate: false, diet, ...(settings ? { settings } : {}) }).at(-1)!
      return k.kind === 'keys' ? k.items.some(i => !isButton(i) && i.text === '▲') : false
    }
    expect(keys({ measure: PROPOSING })).toBe(true)
    expect(keys({ measure: PROPOSING, seen: PROPOSING.items.map(i => i.name) })).toBe(false)
    expect(keys({ measure: PROPOSING }, TOOLS_OFF)).toBe(false)
    expect(keys({ measure: PROPOSING }, OFF)).toBe(false)
  })

  test('the page’s help explains the buttons, Left out, ▲ n new and the switch; the tree’s help the ▲ beside t', () => {
    const help = layout(busyTree(), { ...UI, view: 'help', helpFrom: 'diet' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    for (const re of [/^► leave out +leaves the tool/, /^► leave out all +beside a group’s name/, /^↺ give back all +brings every one back/, /^✕ keep +keeps it/, /^Left out +what the pane leaves out/, /^↺ give back +brings it back/, /^▲ 2 new +proposals you have not seen/, /^Leave out tools +off: nothing is proposed/]) {
      expect(help, String(re)).toContainEqual(expect.stringMatching(re))
    }
    const opt = layout(busyTree(), { ...UI, view: 'help', helpFrom: 'optimize' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(opt).toContainEqual(expect.stringMatching(/^▲ 2 new +proposals you have not seen/))
    const tree = layout(busyTree(), { ...UI, view: 'help' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(tree).toContain('▲    beside t: one of its pages needs a look')
  })

  test('the page’s help ends with a link to its guide, TOKEN_DIET.md, under the repository’s (plan 33, question 27)', () => {
    const rows = layout(busyTree(), { ...UI, view: 'help', helpFrom: 'diet' }, { cols: 120, now: NOW, frame: 0, animate: false, version: '0.2.0' })
    const lines = rows.map(lineOf)
    const url = 'https://github.com/JZO001/forge-agent-tree/blob/main/docs/TOKEN_DIET.md'
    const at = lines.findIndex(l => l.startsWith('TOKEN_DIET.md'))
    expect(lines[at]).toBe(`TOKEN_DIET.md  ${url}`)
    expect(lines[at - 1]).toMatch(/^GitHub +https:\/\/github\.com\/JZO001\/forge-agent-tree$/)
    expect(rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.text === url)?.href).toBe(url)
    // only the Token Diet's help has it
    const other = layout(busyTree(), { ...UI, view: 'help', helpFrom: 'knowledge' }, { cols: 120, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(other.some(l => l.startsWith('TOKEN_DIET.md'))).toBe(false)
  })

  test('a page’s guide is in the pane’s language: TOKEN_DIET.hu.md in Hungarian, its own file for every language (2026-11-29)', () => {
    const rows = layout(busyTree(), { ...HU, view: 'help', helpFrom: 'diet' }, { cols: 120, now: NOW, frame: 0, animate: false, version: '0.2.0' })
    const url = 'https://github.com/JZO001/forge-agent-tree/blob/main/docs/TOKEN_DIET.hu.md'
    expect(rows.map(lineOf)).toContain(`TOKEN_DIET.hu.md  ${url}`)
    expect(rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.text === url)?.href).toBe(url)
    // each language its own file in docs/, English the original
    for (const l of LANGS) {
      for (const page of ['diet', 'knowledge', 'compact'] as const) {
        const g = guideOf(page, l.code)!
        const name = page === 'diet' ? 'TOKEN_DIET' : page === 'knowledge' ? 'KNOWLEDGE_BASE' : 'CONTEXT'
        expect(g.label, l.code).toBe(l.code === 'en' ? `${name}.md` : `${name}.${l.code}.md`)
        expect(g.url.endsWith(`/docs/${g.label}`), l.code).toBe(true)
      }
    }
    expect(guideOf('options', 'hu')).toBeUndefined()
  })

  test('the knowledge base page’s help ends with a link to its guide, KNOWLEDGE_BASE.md, under the repository’s (the user’s request of 2026-11-29)', () => {
    const rows = layout(busyTree(), { ...UI, view: 'help', helpFrom: 'knowledge' }, { cols: 120, now: NOW, frame: 0, animate: false, version: '0.2.0' })
    const lines = rows.map(lineOf)
    const url = 'https://github.com/JZO001/forge-agent-tree/blob/main/docs/KNOWLEDGE_BASE.md'
    const at = lines.findIndex(l => l.startsWith('KNOWLEDGE_BASE.md'))
    expect(lines[at]).toBe(`KNOWLEDGE_BASE.md  ${url}`)
    expect(lines[at - 1]).toMatch(/^GitHub +https:\/\/github\.com\/JZO001\/forge-agent-tree$/)
    expect(rows.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.text === url)?.href).toBe(url)
    // the other pages' helps have no such link
    for (const from of ['diet', 'optimize', 'options'] as const) {
      const other = layout(busyTree(), { ...UI, view: 'help', helpFrom: from }, { cols: 120, now: NOW, frame: 0, animate: false }).map(lineOf)
      expect(other.some(l => l.startsWith('KNOWLEDGE_BASE.md')), from).toBe(false)
    }
  })

  test('the new signs are one cell: no emoji form', () => {
    for (const sign of ['✕', '↺']) {
      expect(/\p{Extended_Pictographic}/u.test(sign), sign).toBe(false)
      expect(/\p{Emoji_Presentation}/u.test(sign), sign).toBe(false)
      expect(/\p{Emoji}/u.test(sign), sign).toBe(false)
    }
  })
})

describe('the loop sign (plan 33)', () => {
  /** The busy tree with the loop sign on the explorer at work (stuck), on a finished agent, and on main. */
  const looping = (): TreeState => {
    const s = busyTree()
    return {
      ...s,
      main: { ...s.main, loop: { repeat: 3 } },
      agents: s.agents.map(a => (a.id === 'a1' ? { ...a, loop: { repeat: 12, stuck: true as const } } : a.id === 'old1' ? { ...a, loop: { repeat: 4 } } : a)),
    }
  }

  for (const cols of [36, 44, 56, 71, 72, 78, 120]) {
    for (const rows of [undefined, 24, 12, 10]) {
      test(`${cols} columns, ${rows ?? 'all'} rows: the tree with the loop sign fits in every language, classic and HUD`, () => {
        for (const ui of ALL_LANGS) {
          for (const look of ['classic', 'hud'] as const) {
            const drawn = layout(looping(), { ...ui, showFinished: true }, { cols, rows, now: NOW, frame: 0, animate: false, look, theme: 'dark' })
            for (const row of drawn) expect(rowWidth(row) <= cols, `${ui.lang} ${look} ${cols}×${rows ?? 'all'}: ${rowWidth(row)} > ${cols}: ${lineOf(row)}`).toBe(true)
            // the sign itself never gives way: the explorer at work keeps its ↻12
            if (rows === undefined) expect(drawn.some(r => lineOf(r).includes('↻12')), `${ui.lang} ${look} ${cols}`).toBe(true)
          }
        }
      })
    }
  }

  test('the agent’s first line carries ↻n in yellow, its second the words; main too', () => {
    const lines = layout(looping(), { ...UI, showFinished: true }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    const first = lines.find(l => l.includes('Find auth handlers'))!
    expect(first).toMatch(/Find auth handlers ◆1 ↻12 /)
    expect(lines).toContainEqual(expect.stringMatching(/looks stuck · same failure 12×/))
    expect(lines).toContainEqual(expect.stringMatching(/Map the repo ↻4 /))
    expect(lines).toContainEqual(expect.stringMatching(/^main ↻3 /))
    const segs = layout(looping(), UI, { cols: 78, now: NOW, frame: 0, animate: false }).flatMap(r => (r.kind === 'keys' ? [] : r.segs))
    expect(segs.find(x => x.text === ' ↻12')?.color).toBe('warning')
    expect(segs.find(x => x.text.includes('same failure 12×'))?.color).toBe('warning')
    // in Hungarian
    const hu = layout(looping(), { ...UI, lang: 'hu' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(hu).toContainEqual(expect.stringMatching(/beragadtnak tűnik · ugyanaz a hiba 12×/))
  })

  test('the tree help names the sign', () => {
    const help = layout(busyTree(), { ...UI, view: 'help' }, { cols: 78, now: NOW, frame: 0, animate: false }).map(lineOf)
    expect(help).toContainEqual(expect.stringMatching(/^↻n +the same failure came back n times/))
  })

  test('the Token Diet page’s switch for it, dim while the Token Diet is off', () => {
    const page = (settings?: Settings) => layout(busyTree(), { ...UI, view: 'diet' }, { cols: 56, now: NOW, frame: 0, animate: false, diet: {}, ...(settings ? { settings } : {}) })
    const on = page()
    expect(on.map(lineOf)).toContainEqual(expect.stringMatching(/^Loop sign +● on$/))
    const press = on.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'option:dietLoops')?.press
    expect(press).toEqual({ kind: 'option', field: 'dietLoops', value: false })
    const off = page({ values: { ...DEFAULT_SETTINGS, tokenDiet: false } })
    expect(off.map(lineOf)).toContainEqual(expect.stringMatching(/^Loop sign +○ off$/))
    expect(off.flatMap(r => (r.kind === 'keys' ? [] : r.segs)).find(x => x.key === 'option:dietLoops')).toBeUndefined()
  })
})
