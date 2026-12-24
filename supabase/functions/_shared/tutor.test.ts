import { assertEquals } from '@std/assert'
import { validateItem } from '../../../src/lib/schemas/item.ts'
import { toDraft } from './drafts.ts'
import type { CheckWorkReply } from './prompts.ts'
import {
  fixIsCorrect,
  localVerdict,
  mistakeIdFor,
  needsReview,
  surelyWrong,
} from './tutor.ts'

const reply = (r: Partial<CheckWorkReply>): CheckWorkReply => ({
  all_correct: false,
  first_wrong_index: 0,
  mistake_type: 'sign_change',
  why_wrong: '',
  correct_segment: '2x = 13 - 5',
  final_answer: 'x = 4',
  hint_1: 'h1',
  hint_2: 'h2',
  hint_3: 'h3',
  confidence: 0.9,
  ...r,
})
const work = ['2x = 13 + 5', '2x = 18', 'x = 9']

Deno.test('PRD F-05 example: a sure, consistent check needs no review', () => {
  assertEquals(needsReview(reply({}), work, 'matematika'), false)
})

Deno.test('low confidence asks the student to check with a teacher', () => {
  assertEquals(
    needsReview(reply({ confidence: 0.6 }), work, 'matematika'),
    true,
  )
})

Deno.test(
  'AI says all correct but mathjs disagrees with the final value',
  () => {
    assertEquals(
      needsReview(reply({ all_correct: true }), work, 'matematika'),
      true,
    )
    assertEquals(
      needsReview(
        reply({ all_correct: true }),
        ['2x = 8', 'x = 4'],
        'matematika',
      ),
      false,
    )
  },
)

Deno.test('a pointer outside the work is not trusted', () => {
  assertEquals(
    needsReview(reply({ first_wrong_index: 7 }), work, 'matematika'),
    true,
  )
  assertEquals(
    needsReview(reply({ first_wrong_index: null }), work, 'matematika'),
    true,
  )
})

Deno.test('non-math subjects skip the mathjs check', () => {
  assertEquals(
    needsReview(
      reply({ all_correct: true, final_answer: '5' }),
      ['She go'],
      'bahasa-inggris',
    ),
    false,
  )
})

Deno.test('fixes checked locally: equal values and exact text', () => {
  assertEquals(fixIsCorrect('matematika', '2x = 13 - 5', '2x = 8'), true)
  assertEquals(fixIsCorrect('matematika', '2x = 13 - 5', '2x = 18'), false)
  assertEquals(
    fixIsCorrect(
      'bahasa-inggris',
      'She goes to school every day.',
      'She goes to school every day.',
    ),
    true,
  )
  assertEquals(
    fixIsCorrect(
      'bahasa-inggris',
      'She goes to school every day.',
      'She go to school every day.',
    ),
    false,
  )
})

Deno.test('unknown mistake codes fall back to "other"', () => {
  const types = [
    { id: 'a', code: 'sign_change' },
    { id: 'o', code: 'other' },
  ]
  assertEquals(mistakeIdFor('sign_change', types), 'a')
  assertEquals(mistakeIdFor('made_up', types), 'o')
})

Deno.test('an AI draft passes the admin form rules', () => {
  const types = [{ id: 'mt', code: 'sign_change' }]
  const draft = toDraft(
    {
      check_method: 'math',
      difficulty: 1,
      prompt: 'Tentukan x dari x + 3 = 10.',
      segments: ['x = 10 + 3', 'x = 13'],
      wrong_index: 0,
      correct_segment: 'x = 10 - 3',
      wrong_options: ['x = 3 - 10', 'x = 10 : 3'],
      accepted_answers: ['x = 7'],
      correct_order: [],
      final_answer: '7',
      mistake_type: 'sign_change',
      hint_1: 'Cek langkah 1.',
      hint_2: '+3 pindah ruas jadi apa?',
      explanation: 'x = 10 - 3 = 7.',
    },
    { chapterId: 'ch', itemType: 'step_error', types },
  )
  const result = validateItem(draft)
  assertEquals(result.ok, true)
  // Missing wrong options are reported, not crashed on.
  assertEquals(validateItem({ ...draft, wrong_options: ['', ''] }).ok, false)
})

Deno.test('function notation: f(2) = ... compares by value', () => {
  const right = 'f(2) = 3(2)^2 - 2(2) + 5'
  for (const a of [right, 'f(2)=3(2)²-2(2)+5', '3(2)^2-2(2)+5', 'f(2) = 13']) {
    assertEquals(fixIsCorrect('matematika', right, a), true, a)
  }
  assertEquals(fixIsCorrect('matematika', right, 'f(2) = 12'), false)
  assertEquals(fixIsCorrect('matematika', right, 'f(3) = 13'), false)
})

Deno.test(
  'different whole numbers are wrong without the AI; other forms are not',
  () => {
    const wrong = (c: string, a: string) => surelyWrong('matematika', c, a)
    assertEquals(wrong('x = 2', '3'), true)
    assertEquals(wrong('13', 'f(2) = 12'), true)
    assertEquals(wrong('x = 2', '2'), false)
    // The task may have asked for the exponent only, or the unit may matter.
    assertEquals(wrong('2^5', '5'), false)
    assertEquals(wrong('5 km', '5000'), false)
    assertEquals(wrong('1.5', '15'), false)
    assertEquals(surelyWrong('bahasa-inggris', '2', '3'), false)
  },
)

Deno.test('sums are judged by their result without the AI', () => {
  const right = 'f(2) = 3(2)^2 - 2(2) + 5'
  const wrong = (a: string) => surelyWrong('matematika', right, a)
  assertEquals(wrong('3(2) - 2(2) + 5'), true)
  assertEquals(wrong('3(4) - 4 + 5'), false)
  assertEquals(fixIsCorrect('matematika', right, '3x2^2 - 2x2 + 5'), true)
  // Dots may mean "times" and mixed fractions need reading: left to the AI.
  assertEquals(wrong('3.2^2 - 2.2 + 5'), false)
  assertEquals(surelyWrong('matematika', '3/2', '1 1/2'), false)
  assertEquals(surelyWrong('matematika', '2^5', '5'), false)
})

Deno.test(
  'the computer decides what it can; the rest stays with the AI',
  () => {
    const verdict = (c: string, a: string, also?: string[]) =>
      localVerdict('matematika', c, a, also)
    assertEquals(verdict('x = 4', '4'), true)
    assertEquals(verdict('x = 4', '5'), false)
    assertEquals(verdict('2^5', '5'), null)
    // The plan's other spellings count too.
    assertEquals(verdict('2^5', '5', ['5']), true)
    assertEquals(verdict('2^5', '6', ['5']), false)
    // A unit can change what the number means.
    assertEquals(verdict('5 km', '5', ['5000']), null)
    assertEquals(verdict('20 m/s', '25 m/s'), false)
    assertEquals(verdict('20 m/s', '20 km/jam'), null)
    assertEquals(verdict('2x = 13 - 5', '2x = 18'), false)
    assertEquals(verdict('2x = 13 - 5', '2x = 8'), true)
    // The same equation in another form needs reading.
    assertEquals(verdict('x = 4', '2x = 8'), null)
    assertEquals(verdict('2x + 3', '2x + 5'), false)
    assertEquals(verdict('2x + 3', '3 + 2X'), null)
    assertEquals(verdict('2x + 3', '2y + 3'), null)
    assertEquals(verdict('3x4', '4x3'), null)
    assertEquals(localVerdict('biologi', 'B', 'c'), false)
    assertEquals(localVerdict('biologi', 'B', 'b'), true)
    assertEquals(localVerdict('biologi', 'mitosis', 'pembelahan mitosis'), null)
    assertEquals(
      localVerdict('biologi', 'mitosis', 'Pembelahan mitosis', [
        'pembelahan mitosis',
      ]),
      true,
    )
  },
)
