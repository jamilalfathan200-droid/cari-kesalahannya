import type { PlayableItem, SubjectSlug } from '../../types/domain.ts'
import { mathEqual } from './math.ts'
import { listMatch, normalizeChoice } from './text.ts'

export { mathEqual, normalizeMath, parseScale } from './math.ts'
export { listMatch, normalizeChoice, normalizeText } from './text.ts'

export type CheckableItem = Pick<
  PlayableItem,
  | 'check_method'
  | 'correct_segment'
  | 'accepted_answers'
  | 'correct_order'
  | 'final_answer'
>

/** A typed or picked fix (string), or the dragged order of segment indices. */
export type Answer = string | number[]

export type CheckResult = { correct: boolean }

export function orderMatch(order: unknown, correct: unknown): boolean {
  return (
    Array.isArray(order) &&
    Array.isArray(correct) &&
    order.length === correct.length &&
    order.every((v, i) => v === correct[i])
  )
}

function targets(item: CheckableItem): string[] {
  const accepted = Array.isArray(item.accepted_answers)
    ? item.accepted_answers
    : []
  return [item.correct_segment, ...accepted].filter(
    (t): t is string => typeof t === 'string' && t.trim() !== '',
  )
}

/** Checks the fix step. Never throws; anything malformed is simply not correct. */
export function check(
  item: CheckableItem,
  answer: unknown,
  subject: SubjectSlug,
): CheckResult {
  if (!item) return { correct: false }
  const list = targets(item)
  switch (item.check_method) {
    case 'math':
      return {
        correct:
          list.some((t) => mathEqual(answer, t)) ||
          listMatch(answer, list, subject),
      }
    case 'accepted_list':
      return { correct: listMatch(answer, list, subject) }
    case 'choice':
      return {
        correct:
          typeof answer === 'string' &&
          typeof item.correct_segment === 'string' &&
          normalizeChoice(answer) === normalizeChoice(item.correct_segment),
      }
    case 'order':
      return { correct: orderMatch(answer, item.correct_order) }
    default:
      return { correct: false }
  }
}

/** Checks the optional final answer (TECH-PLAN 2.2): math items by value, others as text. */
export function checkFinal(
  item: CheckableItem,
  answer: unknown,
  subject: SubjectSlug,
): CheckResult {
  const final = item?.final_answer
  if (typeof final !== 'string' || final.trim() === '')
    return { correct: false }
  const correct =
    item.check_method === 'math'
      ? mathEqual(answer, final) || listMatch(answer, [final], subject)
      : listMatch(answer, [final], subject)
  return { correct }
}
