// The knowledge base's size limits (plan 28): a line of the project's policy (`AI/README.md`), as the learning's mode
// is, and so a decision the project keeps in its repository: "This project's size limits are **15 KB** for the core
// and **25 KB** for a topic file." Without the line (an older policy, another language, none), the defaults. The
// user's word is "size limit", never "budget" (2026-11-25): only the code's own names keep the older word.
import { BUDGET, TOPIC_BUDGET } from './measure'

/** The size limits in bytes; `set`: read from the policy's line, not the defaults. */
export type Limits = { core: number; topic: number; set: boolean }

export const DEFAULT_LIMITS: Limits = { core: BUDGET, topic: TOPIC_BUDGET, set: false }

/** A press on the knowledge base page steps a limit by this many KB, within these bounds (plan 28 question 3). */
export const LIMIT_STEP = 5
export const LIMIT_BOUNDS = { core: { min: 5, max: 100 }, topic: { min: 10, max: 100 } } as const

// The policy's line, as the init's template writes it; its two numbers in KB.
const LINE = /(size limits are \*\*)(\d+)( KB\*\* for the core and \*\*)(\d+)( KB\*\* for a topic file)/i

/** The project's size limits from its policy's text; the defaults where it has no such line. */
export function limitsOf(policy: string | undefined): Limits {
  const m = policy === undefined ? null : LINE.exec(policy)
  if (!m) return DEFAULT_LIMITS
  const core = Number(m[2]) * 1024
  const topic = Number(m[4]) * 1024
  return core > 0 && topic > 0 ? { core, topic, set: true } : DEFAULT_LIMITS
}

/**
 * The policy with its size limits set (in KB): only the two numbers of its line change. Undefined where it has no
 * such line: the page then only says where it is set.
 */
export function withLimits(policy: string, core: number, topic: number): string | undefined {
  if (!LINE.test(policy)) return undefined
  return policy.replace(LINE, (_, a: string, _core: string, b: string, _topic: string, c: string) => `${a}${core}${b}${topic}${c}`)
}

/**
 * The core's size limit the check proposes where the core is over its own but a split would gain little (plan 28
 * question 5): its size and a tenth more, rounded up to the next step (15.5 KB: 20 KB; 18.5 KB: 25 KB), in KB.
 */
export function proposedLimit(bytes: number): number {
  return Math.max(LIMIT_BOUNDS.core.min, Math.ceil((bytes * 1.1) / 1024 / LIMIT_STEP) * LIMIT_STEP)
}
