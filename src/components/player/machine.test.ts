import { describe, expect, it } from 'vitest'
import { items } from '@/data/items'
import {
  initialState,
  reducer,
  resultOf,
  type PlayerAction,
  type PlayerState,
} from './machine'

const math = items.find((i) => i.id === 'item-matematika-1')!
const indo = items.find((i) => i.id === 'item-bahasa-indonesia-1')!
const code = items.find((i) => i.id === 'item-informatika-1')!

function play(
  item: typeof math,
  subject: Parameters<typeof reducer>[0]['subject'],
  actions: PlayerAction[],
): PlayerState {
  return actions.reduce(
    (s, a) => reducer({ item, subject }, s, a),
    initialState,
  )
}

describe('ItemPlayer flow', () => {
  it('matematika: find, type the fix, answer 4, then summary', () => {
    const s = play(math, 'matematika', [
      { type: 'tap', index: 0 },
      { type: 'checkFix', answer: '2x = 13 - 5' },
      { type: 'continue' },
      { type: 'checkFinal', answer: '4' },
      { type: 'continue' },
    ])
    expect(s.phase).toBe('summary')
    expect(resultOf(math, s)).toEqual({
      found_mistake: true,
      wrong_taps: 0,
      fix_correct: true,
      final_correct: true,
    })
  })

  it('wrong tap 1 and 2 stay in find; the 3rd reveals the mistake and moves to fix', () => {
    const one = play(math, 'matematika', [{ type: 'tap', index: 1 }])
    expect(one).toMatchObject({ phase: 'find', wrongTaps: 1, tapped: [1] })
    const two = play(math, 'matematika', [
      { type: 'tap', index: 1 },
      { type: 'tap', index: 2 },
    ])
    expect(two).toMatchObject({ phase: 'find', wrongTaps: 2 })
    const three = play(math, 'matematika', [
      { type: 'tap', index: 1 },
      { type: 'tap', index: 2 },
      { type: 'tap', index: 1 },
    ])
    expect(three).toMatchObject({
      phase: 'fix',
      wrongTaps: 3,
      found: false,
      tapped: [1, 2, 1],
    })
    expect(resultOf(math, three).found_mistake).toBe(false)
  })

  it('a correct tap after 2 wrong ones still counts as found', () => {
    const s = play(math, 'matematika', [
      { type: 'tap', index: 2 },
      { type: 'tap', index: 1 },
      { type: 'tap', index: 0 },
    ])
    expect(s).toMatchObject({ phase: 'fix', found: true, wrongTaps: 2 })
  })

  it('bahasa indonesia: "kepasar" fixed by typing "ke pasar"; no final step', () => {
    const s = play(indo, 'bahasa-indonesia', [
      { type: 'tap', index: 1 },
      { type: 'checkFix', answer: 'ke pasar' },
      { type: 'continue' },
    ])
    expect(s.phase).toBe('summary')
    expect(resultOf(indo, s)).toEqual({
      found_mistake: true,
      wrong_taps: 0,
      fix_correct: true,
      final_correct: null,
    })
  })

  it('a wrong fix is recorded once and cannot be retried', () => {
    const s = play(code, 'informatika', [
      { type: 'tap', index: 0 },
      { type: 'checkFix', answer: 'for i in range(1, 9):' },
      { type: 'checkFix', answer: 'for i in range(10):' },
    ])
    expect(s.fix).toEqual({ answer: 'for i in range(1, 9):', correct: false })
  })

  it('ignores blank answers, taps after find and continue before checking', () => {
    const found = play(math, 'matematika', [{ type: 'tap', index: 0 }])
    const ctx = { item: math, subject: 'matematika' as const }
    expect(reducer(ctx, found, { type: 'checkFix', answer: '  ' })).toBe(found)
    expect(reducer(ctx, found, { type: 'tap', index: 1 })).toBe(found)
    expect(reducer(ctx, found, { type: 'continue' })).toBe(found)
    expect(
      reducer(ctx, initialState, { type: 'checkFinal', answer: '4' }),
    ).toBe(initialState)
  })
})

const bio = items.find((i) => i.id === 'item-biologi-1')!
const kimia = items.find((i) => i.id === 'item-kimia-1')!

describe('ItemPlayer flow: order and multiple choice', () => {
  it('order: a wrong order counts as a wrong tap; the right one opens review, then summary', () => {
    const s = play(bio, 'biologi', [
      { type: 'order', order: [0, 1, 2, 3, 4] },
      { type: 'order', order: [0, 1, 2, 4, 3] },
    ])
    expect(s).toMatchObject({ phase: 'review', found: true, wrongTaps: 1 })
    const end = reducer({ item: bio, subject: 'biologi' }, s, {
      type: 'continue',
    })
    expect(end.phase).toBe('summary')
    expect(resultOf(bio, end)).toEqual({
      found_mistake: true,
      wrong_taps: 1,
      fix_correct: true,
      final_correct: null,
    })
  })

  it('order: 3 wrong checks show the answer', () => {
    const wrong: PlayerAction = { type: 'order', order: [0, 1, 2, 3, 4] }
    const s = play(bio, 'biologi', [wrong, wrong, wrong])
    expect(s).toMatchObject({ phase: 'review', found: false, wrongTaps: 3 })
    expect(resultOf(bio, s)).toMatchObject({
      found_mistake: false,
      fix_correct: false,
    })
  })

  it('multiple choice: a wrong pick is marked, the right pick opens review', () => {
    const s = play(kimia, 'kimia', [
      { type: 'pick', index: 2, option: 'H₂ + O₂ → 2H₂O' },
      { type: 'pick', index: 0, option: '2H₂ + O₂ → 2H₂O' },
    ])
    expect(s).toMatchObject({
      phase: 'review',
      found: true,
      wrongTaps: 1,
      tapped: [2],
    })
  })

  it('ignores actions meant for another item type', () => {
    const ctx = { item: bio, subject: 'biologi' as const }
    expect(reducer(ctx, initialState, { type: 'tap', index: 3 })).toBe(
      initialState,
    )
    expect(
      reducer(ctx, initialState, { type: 'pick', index: 0, option: 'Mulut' }),
    ).toBe(initialState)
    const mathCtx = { item: math, subject: 'matematika' as const }
    expect(
      reducer(mathCtx, initialState, { type: 'order', order: [0, 1, 2] }),
    ).toBe(initialState)
  })
})

describe('ItemPlayer flow: stepping stones', () => {
  it('shows the answer after 2 wrong taps when maxWrong is 2', () => {
    const ctx = { item: math, subject: 'matematika' as const, maxWrong: 2 }
    const once = reducer(ctx, initialState, { type: 'tap', index: 1 })
    expect(once.phase).toBe('find')
    const twice = reducer(ctx, once, { type: 'tap', index: 2 })
    expect(twice).toMatchObject({ phase: 'fix', found: false, wrongTaps: 2 })
  })
})
