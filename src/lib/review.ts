import type { Attempt } from '@/types/domain'
import { dayOf } from './habits'
import { isMistake } from './stats'

// Ulangan Pintar (PRD F-12): a bank question answered wrong comes back after
// 1, 3, 7 and 14 days. Worked out from the attempts, so nothing extra is stored.

export const REVIEW_DAYS = [1, 3, 7, 14]
/** One sitting stays short; the rest waits for the next one. */
export const REVIEW_SIZE = 10

export type ReviewCard = {
  item_id: string
  /** Good reviews so far; the 4th one ends the series. */
  stage: number
  /** Local day number (dayOf) from which it may be asked. */
  due: number
}

/** Every question still in the series, the longest waiting first. */
export function reviewPlan(
  attempts: (Attempt & { prompt?: string | null })[],
): ReviewCard[] {
  const cards = new Map<string, ReviewCard>()
  const oldestFirst = [...attempts].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  )
  for (const a of oldestFirst) {
    if (a.source !== 'bank' || !a.item_id) continue
    // No prompt: an admin withdrew the question, so it cannot be asked again.
    if (a.prompt === null) continue
    const day = dayOf(a.created_at)
    if (isMistake(a)) {
      cards.set(a.item_id, {
        item_id: a.item_id,
        stage: 0,
        due: day + REVIEW_DAYS[0],
      })
      continue
    }
    const card = cards.get(a.item_id)
    // Right again before its day proves little, so the waiting time stays.
    if (!card || day < card.due) continue
    const stage = card.stage + 1
    if (stage >= REVIEW_DAYS.length) cards.delete(a.item_id)
    else cards.set(a.item_id, { ...card, stage, due: day + REVIEW_DAYS[stage] })
  }
  return [...cards.values()].sort((a, b) => a.due - b.due)
}

export const dueReviews = (plan: ReviewCard[], now = Date.now()) =>
  plan.filter((c) => c.due <= dayOf(now))

/** "besok", "3 hari lagi": when the next question of the plan is due. */
export function nextReviewLabel(plan: ReviewCard[], now = Date.now()) {
  if (plan.length === 0) return null
  const days = plan[0].due - dayOf(now)
  return days <= 0 ? 'hari ini' : days === 1 ? 'besok' : `${days} hari lagi`
}
