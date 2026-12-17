import { describe, expect, it } from 'vitest'
import { items } from '@/data/items'
import {
  emptyDraft,
  itemToDraft,
  validateItem,
  type ItemContent,
  type ItemDraft,
} from './item'

const content = (i: ItemContent): ItemContent => ({
  chapter_id: i.chapter_id,
  item_type: i.item_type,
  check_method: i.check_method,
  difficulty: i.difficulty,
  prompt: i.prompt,
  segments: i.segments,
  wrong_index: i.wrong_index,
  correct_segment: i.correct_segment,
  accepted_answers: i.accepted_answers,
  fix_options: i.fix_options,
  correct_order: i.correct_order,
  final_answer: i.final_answer,
  mistake_type_id: i.mistake_type_id,
  hint_1: i.hint_1,
  hint_2: i.hint_2,
  explanation: i.explanation,
})

const errorsOf = (d: ItemDraft) => {
  const r = validateItem(d)
  return r.ok ? {} : r.errors
}

const byType = (t: ItemContent['item_type']) =>
  itemToDraft(items.find((i) => i.item_type === t)!)

describe('validateItem', () => {
  it.each(items.map((i) => [i.id, i] as const))(
    '%s passes and round-trips unchanged',
    (_, i) => {
      const r = validateItem(itemToDraft(i))
      expect(r.ok && r.data).toEqual(content(i))
    },
  )

  it('lists every missing field of an empty draft', () => {
    expect(Object.keys(errorsOf(emptyDraft())).sort()).toEqual(
      [
        'chapter_id',
        'correct_segment',
        'explanation',
        'hint_1',
        'hint_2',
        'mistake_type_id',
        'prompt',
        'segments',
        'wrong_index',
        'wrong_options',
      ].sort(),
    )
  })

  it('rejects a check method the item type does not allow', () => {
    const d = { ...byType('sentence_error'), check_method: 'math' as const }
    expect(errorsOf(d).check_method).toBeTruthy()
  })

  it('needs a fix that differs from the wrong part', () => {
    const d = byType('step_error')
    const same = { ...d, correct_segment: d.segments[d.wrong_index!] }
    expect(errorsOf(same).correct_segment).toMatch(/berbeda/)
  })

  it('needs two distinct wrong options', () => {
    const d = byType('code_error')
    const dup = { ...d, wrong_options: ['a', 'a'] as [string, string] }
    expect(errorsOf(dup).wrong_options).toBeTruthy()
    const same = {
      ...d,
      wrong_options: [d.correct_segment, 'b'] as [string, string],
    }
    expect(errorsOf(same).wrong_options).toBeTruthy()
  })

  it('needs a correct order that is a real reshuffle', () => {
    const d = byType('order_error')
    expect(
      errorsOf({ ...d, correct_order: [0, 1, 2, 3, 4] }).correct_order,
    ).toBeTruthy()
    expect(
      errorsOf({ ...d, correct_order: [0, 0, 2, 4, 3] }).correct_order,
    ).toBeTruthy()
  })

  it('needs a wrong index inside the cards', () => {
    expect(
      errorsOf({ ...byType('step_error'), wrong_index: 9 }).wrong_index,
    ).toBeTruthy()
  })

  it('drops blank and repeated accepted answers and keeps code indentation', () => {
    const d = {
      ...byType('code_error'),
      accepted_answers: 'for i in range(0, 10):\n\nfor i in range(0, 10):\n',
    }
    const r = validateItem(d)
    expect(r.ok && r.data.accepted_answers).toEqual(['for i in range(0, 10):'])
    expect(r.ok && r.data.segments[1]).toBe('    print(i)')
  })
})
