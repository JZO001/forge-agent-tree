/**
 * The compaction at a threshold (plan 34, the user's idea of 2026-11-29): at the end of a main turn the context may
 * call for a compaction. With `compactAuto` on (the default since 0.2.1) the mod runs `/compact` itself, as the panel's
 * button does; off, the pane only says so (the header's `▾` pulses, the optimizations page tells, a sound and a toast
 * once a cycle).
 * Only decisions here, pure; register.tsx acts on them.
 *
 * The replay of 2026-11-29 (plan 34 §9) priced it on the local transcripts: at 50% the net saving was 15–18% of the
 * main conversations' cost, before what a compaction loses (files read again, details gone).
 */
import type { CompactProfiles, CompactValues, TreeState } from '../types'
import { runEnded } from './model'
import { price } from './kb/savings'

/**
 * How much the context must have grown over the last floor before another compaction: the user's two levels (25% and
 * 80%) made automatic (plan 34 §2.1). The floor, what a request carries right after a compaction, is mostly fixed
 * load (the tools, the instructions): 67–139k tokens in the replay, so on a 200k window this keeps the pane from
 * compacting after every turn, and on a 1M window it rarely matters.
 */
export const COMPACT_MARGIN = 200_000
/** Above this share Claude Code compacts on its own (it did at 93–97% in the transcripts): the mod never starts one. */
export const COMPACT_CEILING = 90
/** At least this long after any compaction before the next. */
export const COMPACT_GAP_MS = 10 * 60_000
/** The threshold's values, a step of 5 from 20% to 90%; 0 is off. */
export const COMPACT_STEPS: readonly number[] = [0, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90]
/** The default threshold (the user's choice of 2026-11-29). */
export const COMPACT_AT = 50

/** Whether a subagent or a workflow run still works: its result would come into a conversation already summed up. */
export function workGoesOn(s: TreeState): boolean {
  return s.agents.some(a => a.state === 'starting' || a.state === 'running' || a.state === 'waiting') || (s.runs ?? []).some(r => !runEnded(r))
}

/**
 * Where the next compaction can come, in tokens: the threshold's share of the window, but not before the context has
 * grown `COMPACT_MARGIN` over the last floor. None where that lies above `COMPACT_CEILING` (Claude Code's own comes
 * first), with the threshold off, or the window unknown.
 */
export function compactPoint(s: TreeState, at: number): number | undefined {
  const window = s.main.contextWindow
  if (!(at > 0) || window === undefined || window <= 0) return undefined
  const point = Math.max((at / 100) * window, (s.main.compactFloor ?? 0) + COMPACT_MARGIN)
  return point > (COMPACT_CEILING / 100) * window ? undefined : point
}

/**
 * Whether the main conversation calls for a compaction now, at a turn's end (plan 34 §2.1): its context measured (not
 * the `~` estimate) and at its point, at most `COMPACT_CEILING`; no compaction waiting or running, none within
 * `COMPACT_GAP_MS`; no subagent or workflow run at work.
 */
export function compactDue(s: TreeState, at: number, now: number, pending: boolean): boolean {
  const m = s.main
  if (pending || m.isBusy || m.contextEstimated || m.contextTokens === undefined || m.contextPercent === undefined) return false
  if (m.contextPercent > COMPACT_CEILING) return false
  const point = compactPoint(s, at)
  if (point === undefined || m.contextTokens < point) return false
  if (m.lastCompactAt !== undefined && now - m.lastCompactAt < COMPACT_GAP_MS) return false
  return !workGoesOn(s)
}

/**
 * What a request would cost less after a compaction, in dollars: the tokens over the floor at the session model's
 * cache read price (every request reads the conversation from the cache). An estimate for the toast and the page.
 */
export function compactSaving(s: TreeState): number | undefined {
  const tokens = s.main.contextTokens
  if (tokens === undefined) return undefined
  const over = tokens - (s.main.compactFloor ?? 0)
  return over > 0 ? over * price(s.main.model).r : undefined
}

/** Whether the pane's hint shows: it fired this cycle, and no compaction waits or runs. */
export function compactHinting(s: TreeState, pending: boolean): boolean {
  return s.main.compactHint !== undefined && !pending
}

/** The compaction's options, by the field each profile keeps them in (plan 34 §12). */
export type CompactField = 'compactAt' | 'compactAuto' | 'soundCompact' | 'compactToast'
export const COMPACT_FIELD: Readonly<Record<CompactField, keyof CompactValues>> = { compactAt: 'at', compactAuto: 'auto', soundCompact: 'sound', compactToast: 'toast' }

/** The options as in effect (`/config`), as a profile's values. */
export function optionValues(v: Readonly<Record<string, unknown>>): CompactValues {
  return { at: typeof v.compactAt === 'number' ? v.compactAt : COMPACT_AT, auto: v.compactAuto !== false, sound: v.soundCompact !== false, toast: v.compactToast !== false }
}

/**
 * A new session's profiles (plan 34 §12): the global one as the options stand, the session's own alike; the session's
 * own in force (the user's decision of 2026-11-30, 0.2.1).
 */
export function profilesOf(v: Readonly<Record<string, unknown>>): CompactProfiles {
  const now = optionValues(v)
  return { active: 'local', global: now, local: { ...now } }
}

/**
 * The values in force: the active profile's, else (no profiles kept yet) the options'. A field a policy locks takes the
 * options' value in either profile.
 */
export function compactValues(s: TreeState, v: Readonly<Record<string, unknown>>, locked: readonly string[] = []): CompactValues {
  const p = s.choices?.compact
  const mine = p ? p[p.active] : optionValues(v)
  if (locked.length === 0) return mine
  const forced = optionValues(v)
  const out = { ...mine }
  for (const [field, key] of Object.entries(COMPACT_FIELD) as Array<[CompactField, keyof CompactValues]>) if (locked.includes(field)) (out as Record<string, unknown>)[key] = forced[key]
  return out
}

/** Whether the session's own profile is in force: by default (no profiles kept yet) it is (0.2.1). */
export function compactLocal(s: TreeState): boolean {
  return (s.choices?.compact?.active ?? 'local') === 'local'
}

/** A profile's field set to a value. */
export function withCompactValue(p: CompactProfiles, which: 'global' | 'local', field: CompactField, value: boolean | number): CompactProfiles {
  return { ...p, [which]: { ...p[which], [COMPACT_FIELD[field]]: value } }
}
