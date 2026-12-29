import { describe, expect, it } from 'vitest'
import { items } from '@/data/items'
import type { Item } from '@/types/domain'
import {
  clock,
  examMinutes,
  examOptions,
  gradeExam,
  isRight,
  pickQuestions,
} from './exam'

const pool = ['a', 'b', 'c'].flatMap((c) =>
  Array.from({ length: c === 'c' ? 1 : 20 }, (_, i) => ({
    id: `${c}${i}`,
    chapter_id: c,
  })),
)
const count = (list: { chapter_id: string }[], c: string) =>
  list.filter((i) => i.chapter_id === c).length

describe('pickQuestions', () => {
  it('spreads the questions over the chapters without repeating one', () => {
    const got = pickQuestions(pool, ['a', 'b', 'c'], 11)
    expect(new Set(got.map((i) => i.id)).size).toBe(11)
    expect([count(got, 'a'), count(got, 'b'), count(got, 'c')]).toEqual([
      5, 5, 1,
    ])
  })

  it('takes what there is when the chapters hold too few', () => {
    expect(pickQuestions(pool, ['c'], 10)).toHaveLength(1)
    expect(pickQuestions(pool, [], 10)).toEqual([])
  })
})

const byType = (t: Item['item_type']) => items.find((i) => i.item_type === t)!

describe('grading', () => {
  it('knows the right answer of every kind of question', () => {
    const tap = byType('step_error')
    expect(isRight(tap, tap.wrong_index!)).toBe(true)
    expect(isRight(tap, tap.wrong_index! + 1)).toBe(false)
    const choice = byType('multiple_choice')
    expect(isRight(choice, choice.correct_segment!)).toBe(true)
    expect(
      isRight(
        choice,
        examOptions(choice).find((o) => o !== choice.correct_segment)!,
      ),
    ).toBe(false)
    const order = byType('order_error')
    expect(isRight(order, order.correct_order!)).toBe(true)
    expect(isRight(order, [...order.correct_order!].reverse())).toBe(false)
    expect(isRight(order, undefined)).toBe(false)
  })

  it('counts unanswered questions as wrong and puts the weakest chapter first', () => {
    const list = [
      byType('step_error'),
      byType('multiple_choice'),
      byType('order_error'),
    ]
    const g = gradeExam(list, { [list[0].id]: list[0].wrong_index! })
    expect(g).toMatchObject({ right: 1, total: 3, score: 33 })
    expect(g.chapters.at(-1)).toEqual({
      chapter_id: list[0].chapter_id,
      right: 1,
      total: 1,
    })
  })
})

describe('clock', () => {
  it('counts down to 0:00 and never below', () => {
    expect(clock(examMinutes(20) * 60_000)).toBe('30:00')
    expect(clock(61_000)).toBe('1:01')
    expect(clock(-5)).toBe('0:00')
  })
})
