import { mathEqual } from './check/math.ts'
import { validateItem } from './schemas/item.ts'
import type { CheckMethod, ItemType, PlayableItem } from '../types/domain.ts'

// Stepping stones (PRD F-06, TECH-PLAN §6). Pure and imported by the
// stepping-stones Edge Function too, so relative imports with .ts only.

/** One step as the AI writes it. */
export type AiStep = {
  idea: string
  item_type: string
  check_method: string
  question: string
  segments: string[]
  wrong_index: number | null
  correct_segment: string
  wrong_options: string[]
  accepted_answers: string[]
  correct_order: number[]
  final_answer: string | null
  hint: string
  explanation: string
}

/** A step as stored in stepping_stone_sets.steps and played by ItemPlayer. */
export type Stone = PlayableItem & { idea: string }

const TERM = /^[\d.,+\-*/^()]*[a-z]?[\d.,+\-*/^()]*$/i

/**
 * Whether `answer` solves the one-letter equation written in `text`
 * ("Tentukan nilai x dari 3x + 4 = 19." and "5"). Null when there is no such
 * equation to check, so prose and multi-variable work are not judged.
 */
export function solvesEquation(text: string, answer: string): boolean | null {
  const tokens = text
    .replace(/\$/g, ' ')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/(\d)\s+[xX]\s+(?=\d)/g, '$1 * ')
    .replace(/=/g, ' = ')
    .split(/\s+/)
    .map((t) => t.replace(/[.,?!;:]+$/, ''))
  const at = tokens.indexOf('=')
  if (at < 0 || tokens.lastIndexOf('=') !== at) return null
  let from = at
  let to = at
  while (from > 0 && tokens[from - 1] && TERM.test(tokens[from - 1])) from--
  while (to + 1 < tokens.length && tokens[to + 1] && TERM.test(tokens[to + 1]))
    to++
  const left = tokens.slice(from, at).join(' ')
  const right = tokens.slice(at + 1, to + 1).join(' ')
  const letters = new Set(`${left} ${right}`.match(/[a-z]/gi) ?? [])
  if (!left || !right || letters.size !== 1) return null
  const value = answer.split('=').pop()!.trim()
  if (/[a-z]/i.test(value) || !mathEqual(value, value)) return null
  const put = (side: string) => side.replace(/[a-z]/gi, `(${value})`)
  return mathEqual(put(left), put(right))
}

/** True when mathjs finds nothing wrong with a math step. */
function mathHolds(s: Stone): boolean {
  const final = s.final_answer
  if (final && !mathEqual(final, final)) return false
  if (final && solvesEquation(s.prompt, final) === false) return false
  if (s.item_type === 'multiple_choice' || s.wrong_index === null) return true
  // The planted mistake must really be wrong, and only one option right.
  const wrong = s.segments[s.wrong_index]
  if (mathEqual(wrong, s.correct_segment)) return false
  return (s.fix_options ?? []).every(
    (o) => o === s.correct_segment || !mathEqual(o, s.correct_segment),
  )
}

/** The AI's step as a playable item, or null when it breaks the item rules or mathjs disagrees. */
export function toStone(
  raw: AiStep,
  mistakeTypeId: string | null,
): Stone | null {
  const result = validateItem({
    chapter_id: 'tangga',
    item_type: raw.item_type as ItemType,
    check_method: raw.check_method as CheckMethod,
    difficulty: 1,
    prompt: raw.question,
    segments: raw.segments,
    wrong_index: raw.wrong_index,
    correct_segment: raw.correct_segment,
    wrong_options: [raw.wrong_options[0] ?? '', raw.wrong_options[1] ?? ''],
    accepted_answers: raw.accepted_answers.join('\n'),
    correct_order: raw.correct_order,
    final_answer: raw.final_answer ?? '',
    mistake_type_id: mistakeTypeId ?? 'none',
    hint_1: raw.hint,
    hint_2: raw.hint,
    explanation: raw.explanation,
  })
  if (!result.ok) return null
  const d = result.data
  const stone: Stone = {
    id: null,
    idea: raw.idea.trim(),
    item_type: d.item_type,
    check_method: d.check_method,
    prompt: d.prompt,
    segments: d.segments,
    wrong_index: d.wrong_index,
    correct_segment: d.correct_segment,
    accepted_answers: d.accepted_answers,
    fix_options: d.fix_options,
    correct_order: d.correct_order,
    final_answer: d.final_answer,
    hint_1: d.hint_1,
    // One hint per step: the player shows it after the 1st wrong tap.
    hint_2: d.hint_1,
    explanation: d.explanation,
    mistake_type_id: mistakeTypeId,
  }
  return d.check_method === 'math' && !mathHolds(stone) ? null : stone
}

/** Steps read back from the database; null when the row is not a usable set. */
export function readStones(steps: unknown): Stone[] | null {
  if (!Array.isArray(steps) || steps.length < 2) return null
  const ok = steps.every(
    (s) =>
      s &&
      typeof s === 'object' &&
      typeof s.prompt === 'string' &&
      typeof s.item_type === 'string' &&
      Array.isArray(s.segments),
  )
  return ok ? (steps as Stone[]) : null
}
