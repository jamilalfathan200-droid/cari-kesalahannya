import { describe, expect, it } from 'vitest'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'
import type { Item, SubjectSlug } from '@/types/domain'
import { check, checkFinal, orderMatch, type CheckableItem } from '.'

const base: CheckableItem = {
  check_method: 'accepted_list',
  correct_segment: null,
  accepted_answers: [],
  correct_order: null,
  final_answer: null,
}

describe('check dispatches by check_method', () => {
  const math: CheckableItem = {
    ...base,
    check_method: 'math',
    correct_segment: '2x = 13 - 5',
    accepted_answers: ['2x = 8'],
    final_answer: '4',
  }
  it('math: accepts an equal value, rejects a different one', () => {
    expect(check(math, '2x = 8', 'matematika')).toEqual({ correct: true })
    expect(check(math, '2x=13−5', 'matematika')).toEqual({ correct: true })
    expect(check(math, '2x = 18', 'matematika')).toEqual({ correct: false })
  })

  const list: CheckableItem = {
    ...base,
    correct_segment: 'Dia pergi ke pasar.',
    accepted_answers: ['ke pasar'],
  }
  it('accepted_list: accepts any listed answer', () => {
    expect(check(list, 'Ke Pasar', 'bahasa-indonesia').correct).toBe(true)
    expect(check(list, 'dia pergi ke pasar.', 'bahasa-indonesia').correct).toBe(
      true,
    )
    expect(check(list, 'di pasar', 'bahasa-indonesia').correct).toBe(false)
  })

  const choice: CheckableItem = {
    ...base,
    check_method: 'choice',
    correct_segment: 'Kami pergi ke Bandung.',
  }
  it('choice: letter case counts, so capitalization items can use it', () => {
    expect(check(choice, 'Kami pergi ke Bandung.', 'bahasa-indonesia')).toEqual(
      { correct: true },
    )
    expect(check(choice, 'Kami pergi ke bandung.', 'bahasa-indonesia')).toEqual(
      { correct: false },
    )
  })

  const order: CheckableItem = {
    ...base,
    check_method: 'order',
    correct_order: [0, 1, 2, 4, 3],
  }
  it('order: needs the exact sequence', () => {
    expect(check(order, [0, 1, 2, 4, 3], 'biologi').correct).toBe(true)
    expect(check(order, [0, 1, 2, 3, 4], 'biologi').correct).toBe(false)
    expect(check(order, '0,1,2,4,3', 'biologi').correct).toBe(false)
  })

  it('never throws on a malformed item or answer', () => {
    const weird = [
      null,
      { ...base, check_method: 'unknown' },
      { ...base, accepted_answers: null },
      { ...base, check_method: 'math', correct_segment: '((' },
      { ...base, check_method: 'order', correct_order: null },
    ] as unknown as CheckableItem[]
    for (const item of weird)
      for (const answer of [undefined, null, 5, {}, [], '((', 'x'])
        expect(() => check(item, answer, 'matematika')).not.toThrow()
    expect(check(weird[1], 'x', 'matematika').correct).toBe(false)
  })

  it('checkFinal: math by value, others as text, false without a final answer', () => {
    expect(checkFinal(math, 'x = 4', 'matematika').correct).toBe(true)
    expect(checkFinal(math, '8/2', 'matematika').correct).toBe(true)
    expect(checkFinal(math, '9', 'matematika').correct).toBe(false)
    expect(
      checkFinal(
        { ...list, final_answer: 'ke pasar' },
        'Ke pasar',
        'bahasa-indonesia',
      ).correct,
    ).toBe(true)
    expect(checkFinal(list, 'ke pasar', 'bahasa-indonesia').correct).toBe(false)
    expect(() =>
      checkFinal(null as unknown as CheckableItem, '1', 'matematika'),
    ).not.toThrow()
  })
})

describe('orderMatch', () => {
  it.each([
    [[1, 0], [1, 0], true],
    [[0, 1], [1, 0], false],
    [[0], [0, 1], false],
    [null, [0], false],
    [[0], 'x', false],
  ])('%j vs %j → %s', (a, b, expected) => {
    expect(orderMatch(a, b)).toBe(expected)
  })
})

function subjectOf(item: Item): SubjectSlug {
  const chapter = chapters.find((c) => c.id === item.chapter_id)
  const subject = subjects.find((s) => s.id === chapter?.subject_id)
  if (!subject) throw new Error(`no subject for ${item.id}`)
  return subject.slug
}

describe('every example item works with the checker', () => {
  it.each(items.map((i) => [i.id, i] as const))('%s', (_, item) => {
    const subject = subjectOf(item)
    if (item.check_method === 'order') {
      expect(check(item, item.correct_order, subject).correct).toBe(true)
      const shown = item.segments.map((_, i) => i)
      expect(check(item, shown, subject).correct).toBe(false)
      return
    }
    for (const answer of [item.correct_segment, ...item.accepted_answers])
      expect(check(item, answer, subject).correct, String(answer)).toBe(true)
    // Exactly one of the three options is right (TECH-PLAN 2.2).
    if (item.fix_options) {
      const right = item.fix_options.filter(
        (o) => check(item, o, subject).correct,
      )
      expect(right).toEqual([item.correct_segment])
    }
    if (item.final_answer)
      expect(checkFinal(item, item.final_answer, subject).correct).toBe(true)
  })
})
