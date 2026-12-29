import { describe, expect, it } from 'vitest'
import type { Attempt } from '@/types/domain'
import { badges, dayOf, doneToday, streaks } from './habits'
import { dueReviews, nextReviewLabel, reviewPlan } from './review'

/** Local noon on day n of January 2027, so the test runs in any time zone. */
const at = (day: number, hour = 12) =>
  new Date(2027, 0, day, hour).toISOString()
const now = (day: number, hour = 12) => new Date(2027, 0, day, hour).getTime()

const attempt = (day: number, a: Partial<Attempt> = {}): Attempt => ({
  id: 'a',
  user_id: 'u',
  item_id: 'i1',
  source: 'bank',
  subject_id: 's',
  chapter_id: null,
  photo_session_id: null,
  stepping_stone_set_id: null,
  found_mistake: true,
  wrong_taps: 0,
  fix_correct: true,
  final_correct: null,
  mistake_type_id: null,
  created_at: at(day),
  ...a,
})
const wrong = (day: number, a: Partial<Attempt> = {}) =>
  attempt(day, { found_mistake: false, fix_correct: false, ...a })
const due = (attempts: Attempt[], day: number) =>
  dueReviews(reviewPlan(attempts), now(day)).map((c) => c.item_id)

describe('reviewPlan', () => {
  it('asks a wrong question again the next day, not the same day', () => {
    expect(due([wrong(1)], 1)).toEqual([])
    expect(due([wrong(1)], 2)).toEqual(['i1'])
  })

  it('counts calendar days, not 24 hours', () => {
    const late = [wrong(1, { created_at: at(1, 23) })]
    expect(dueReviews(reviewPlan(late), now(2, 6))).toHaveLength(1)
  })

  it('waits 1, 3, 7 and 14 days, then stops', () => {
    // Attempts arrive newest first, as the history query gives them.
    const run = [attempt(12), attempt(5), attempt(2), wrong(1)]
    expect(due(run.slice(2), 4)).toEqual([])
    expect(due(run.slice(2), 5)).toEqual(['i1'])
    expect(due(run.slice(1), 11)).toEqual([])
    expect(due(run.slice(1), 12)).toEqual(['i1'])
    expect(due(run, 25)).toEqual([])
    expect(due(run, 26)).toEqual(['i1'])
    expect(reviewPlan([attempt(26), ...run])).toEqual([])
  })

  it('starts over after another mistake and ignores early practice', () => {
    expect(due([wrong(5), attempt(2), wrong(1)], 6)).toEqual(['i1'])
    expect(due([attempt(1), wrong(1)], 2)).toEqual(['i1'])
  })

  it('leaves out right answers, photos and stepping stones', () => {
    expect(
      reviewPlan([
        attempt(1),
        wrong(1, { source: 'photo', item_id: null }),
        wrong(1, { source: 'stepping_stone', item_id: null }),
      ]),
    ).toEqual([])
  })

  it('forgets a question an admin withdrew', () => {
    expect(reviewPlan([{ ...wrong(1), prompt: null }])).toEqual([])
  })

  it('names the day of the next review', () => {
    const plan = reviewPlan([wrong(1)])
    expect(nextReviewLabel(plan, now(1))).toBe('besok')
    expect(nextReviewLabel(reviewPlan([attempt(2), wrong(1)]), now(2))).toBe(
      '3 hari lagi',
    )
    expect(nextReviewLabel([], now(1))).toBeNull()
  })
})

describe('streaks', () => {
  it('keeps yesterday’s streak until today is over', () => {
    const three = [attempt(3), attempt(2), attempt(2), attempt(1)]
    expect(streaks(three, now(3))).toEqual({ current: 3, longest: 3 })
    expect(streaks(three, now(4))).toEqual({ current: 3, longest: 3 })
    expect(streaks(three, now(5))).toEqual({ current: 0, longest: 3 })
    expect(streaks([], now(5))).toEqual({ current: 0, longest: 0 })
  })

  it('crosses the end of a month', () => {
    const newYear = new Date(2026, 11, 31, 12).toISOString()
    expect(dayOf(at(1)) - dayOf(newYear)).toBe(1)
  })
})

describe('daily target and badges', () => {
  it('counts only today', () => {
    expect(doneToday([attempt(2), attempt(2), attempt(1)], now(2))).toBe(2)
  })

  it('earns a badge at its target and shows progress before it', () => {
    const list = badges([attempt(2), wrong(1)])
    const get = (id: string) => list.find((b) => b.id === id)
    expect(get('pemula')).toMatchObject({ value: 1, earned: true })
    expect(get('jeli')).toMatchObject({ value: 1, earned: false })
    expect(get('tekun-3')).toMatchObject({ value: 2, earned: false })
    expect(get('bangkit')).toMatchObject({ value: 1, earned: false })
  })
})
