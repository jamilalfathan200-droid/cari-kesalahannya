import { describe, expect, it } from 'vitest'
import { check } from './check'
import {
  readStones,
  solvesEquation,
  toStone,
  type AiStep,
} from './steppingStones'

const step = (fields: Partial<AiStep> = {}): AiStep => ({
  idea: 'Pindah ruas',
  item_type: 'step_error',
  check_method: 'math',
  question: 'Tentukan nilai x dari 3x + 4 = 19.',
  segments: ['3x = 19 + 4', '3x = 23', 'x = 23 : 3'],
  wrong_index: 0,
  correct_segment: '3x = 19 - 4',
  wrong_options: ['3x = 4 - 19', 'x = 19 - 4'],
  accepted_answers: ['3x = 15'],
  correct_order: [],
  final_answer: '5',
  hint: '+4 pindah ruas. Tandanya jadi apa?',
  explanation: '3x = 19 - 4 = 15, jadi x = 5.',
  ...fields,
})

describe('solvesEquation', () => {
  it('checks the answer of a one-letter equation in a sentence', () => {
    expect(solvesEquation('Tentukan nilai x dari 3x + 4 = 19.', '5')).toBe(true)
    expect(solvesEquation('Tentukan nilai x dari 3x + 4 = 19.', '6')).toBe(
      false,
    )
    expect(solvesEquation('Berapa x jika 2x + 5 = 13?', 'x = 4')).toBe(true)
    expect(solvesEquation('Selesaikan $y - 7 = 2$', '9')).toBe(true)
  })
  it('gives no verdict when there is nothing to check', () => {
    expect(solvesEquation('Uang Dina bertambah Rp5.000.', '8000')).toBeNull()
    expect(solvesEquation('x + y = 10', '5')).toBeNull()
    expect(solvesEquation('Hasil 2 x 3 = ...', '6')).toBeNull()
    expect(solvesEquation('a = 3', 'tiga')).toBeNull()
  })
})

describe('toStone', () => {
  it('turns a sound step into a playable item with one hint', () => {
    const s = toStone(step(), 'mt-1')!
    expect(s.prompt).toBe('Tentukan nilai x dari 3x + 4 = 19.')
    expect(s.hint_2).toBe(s.hint_1)
    expect(s.fix_options).toContain('3x = 19 - 4')
    expect(s.mistake_type_id).toBe('mt-1')
    expect(check(s, '3x = 15', 'matematika').correct).toBe(true)
  })
  it('drops a math step whose answer does not solve the question', () => {
    expect(toStone(step({ final_answer: '6' }), null)).toBeNull()
  })
  it('drops a math step whose "mistake" is not wrong', () => {
    expect(toStone(step({ segments: ['3x = 15', '3x = 15'] }), null)).toBeNull()
    expect(
      toStone(step({ wrong_options: ['3x = 15', 'x = 19 - 4'] }), null),
    ).toBeNull()
  })
  it('drops a step that breaks the item rules', () => {
    expect(toStone(step({ wrong_index: 7 }), null)).toBeNull()
    expect(toStone(step({ item_type: 'order_error' }), null)).toBeNull()
  })
  it('keeps a language step', () => {
    const s = toStone(
      step({
        item_type: 'sentence_error',
        check_method: 'accepted_list',
        question: 'Ada satu kalimat yang salah.',
        segments: ['I eat rice.', 'He eat rice.'],
        wrong_index: 1,
        correct_segment: 'He eats rice.',
        wrong_options: ['He eating rice.', 'He are eat rice.'],
        accepted_answers: ['eats'],
        final_answer: null,
      }),
      null,
    )
    expect(s?.segments).toEqual(['I eat rice.', 'He eat rice.'])
  })
})

describe('readStones', () => {
  it('accepts stored steps and refuses broken rows', () => {
    const s = toStone(step(), null)!
    expect(readStones([s, s])).toHaveLength(2)
    expect(readStones([s])).toBeNull()
    expect(readStones('x')).toBeNull()
    expect(readStones([s, { prompt: 1 }])).toBeNull()
  })
})
