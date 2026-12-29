import { expect, test } from 'vitest'
import type { Item } from '@/types/domain'
import { blankOut, cardsFor } from './cards'

test('blankOut leaves out the words that were corrected', () => {
  expect(
    blankOut(
      'Hewan endemik Sulawesi adalah komodo.',
      'Hewan endemik Sulawesi adalah anoa.',
    ),
  ).toEqual({ front: 'Hewan endemik Sulawesi adalah ____.', back: 'anoa' })
  expect(
    blankOut(
      'Kita bernapas lewat perut besar setiap saat.',
      'Kita bernapas lewat paru-paru setiap saat.',
    ),
  ).toEqual({
    front: 'Kita bernapas lewat ____ setiap saat.',
    back: 'paru-paru',
  })
})

test('blankOut gives no card without a sentence in front of the gap', () => {
  expect(blankOut('Usus menyerap air.', 'Lambung mencerna.')).toBeNull()
  expect(blankOut('sama saja', 'sama saja')).toBeNull()
})

const item = (x: Partial<Item>) =>
  ({
    id: 'i',
    item_type: 'sentence_error',
    check_method: 'choice',
    prompt: 'Ada catatan yang salah.',
    segments: ['Benar.', 'Ibu kota Jawa Barat adalah Garut.'],
    wrong_index: 1,
    correct_segment: 'Ibu kota Jawa Barat adalah Bandung.',
    mistake_type_id: 'mt-geografi-other',
    explanation: 'Karena.',
    ...x,
  }) as Item

test('cardsFor puts formulas first and skips what does not fit on a card', () => {
  const summary = {
    points: [],
    formulas: [{ name: 'Luas', text: '$p \\times l$' }],
    example: { question: '', steps: [] },
    watchOut: '',
  }
  const cards = cardsFor(summary, [
    item({}),
    item({ prompt: 'Baca teks.\nIni teksnya.' }),
    item({ item_type: 'step_error' }),
    item({ mistake_type_id: 'mt-bahasa-indonesia-preposition' }),
    item({
      item_type: 'multiple_choice',
      wrong_index: null,
      prompt:
        'Seorang siswa menulis: “Gula rasanya asin.” Pernyataan mana yang benar?',
      correct_segment: 'Gula rasanya manis.',
    }),
  ])
  expect(cards.map((c) => c.back)).toEqual([
    '$p \\times l$',
    'Bandung',
    'manis',
  ])
})
