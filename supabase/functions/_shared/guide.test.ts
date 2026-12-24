import { assert, assertEquals } from '@std/assert'
import {
  advance,
  canShow,
  cluesLeft,
  isDone,
  openClue,
  openFormula,
  showAnswer,
  startGuide,
  withOffers,
} from './guide.ts'

const plan = {
  overview: 'Samakan basis: 32 = 2^5, lalu samakan pangkat.',
  steps: [
    {
      task: 'Ubah 32 menjadi 2 pangkat berapa.',
      formula: '2^n = 2 x 2 x ... (n kali)',
      answer: '2^5',
      clues: ['CLUE-A', 'CLUE-B'],
    },
    {
      task: 'Samakan pangkatnya dan cari x.',
      formula: 'a^m = a^n maka m = n',
      answer: 'x = 2',
      clues: [],
    },
  ],
  final_answer: 'x = 2',
}

Deno.test(
  'start shows only the first task, the overview only when asked',
  () => {
    const r = startGuide(plan, '2^(x+3) = 32', false)
    assertEquals(r.tasks, [plan.steps[0].task])
    assertEquals(r.overview, undefined)
    assertEquals(JSON.stringify(r).includes('x = 2'), false)
    assertEquals(startGuide(plan, 'q', true).overview, plan.overview)
  },
)

Deno.test(
  'a right answer opens the next task; the last one finishes with the final answer',
  () => {
    let r = startGuide(plan, 'q', false)
    r = advance(plan, r, '32 = 2^5')
    assertEquals(r.step, 1)
    assertEquals(r.tasks.length, 2)
    assertEquals(r.final_answer, undefined)
    r = advance(plan, r, 'x=2')
    assert(isDone(plan, r))
    assertEquals(r.final_answer, 'x = 2')
  },
)

Deno.test('one wrong try unlocks the step answer and the clues', () => {
  let r = startGuide(plan, 'q', false)
  assertEquals(canShow(plan, r), false)
  assertEquals(cluesLeft(plan, r), 0)
  assertEquals(cluesLeft(plan, openFormula(plan, r)), 2)
  r = { ...r, tries: 1 }
  assert(canShow(plan, r))
  assertEquals(cluesLeft(plan, r), 2)
  r = openClue(plan, r)
  assertEquals(r.clues, ['CLUE-A'])
  const sent = JSON.stringify(withOffers(plan, r))
  assertEquals(sent.includes('CLUE-B') || sent.includes('2^5'), false)
  r = openClue(plan, r)
  assertEquals(cluesLeft(plan, r), 0)
  r = showAnswer(plan, r)
  assertEquals(r.answers, ['2^5'])
  assertEquals(r.shown, [0])
  assertEquals(r.step, 1)
  assertEquals(r.tries, 0)
  assertEquals(r.clues, [])
})

Deno.test(
  'the last step holds the final answer: formula and 3 tries first',
  () => {
    let r = advance(plan, startGuide(plan, 'q', false), '32')
    assertEquals(canShow(plan, { ...r, tries: 3 }), false)
    r = openFormula(plan, r)
    assertEquals(r.formulas[1], plan.steps[1].formula)
    assertEquals(canShow(plan, { ...r, tries: 2 }), false)
    assert(canShow(plan, { ...r, tries: 3 }))
  },
)

Deno.test('a plan saved before clues existed simply offers none', () => {
  const old = {
    ...plan,
    steps: plan.steps.map(({ task, formula, answer }) => ({
      task,
      formula,
      answer,
    })),
  } as unknown as typeof plan
  const r = { ...startGuide(old, 'q', false), tries: 1 }
  assertEquals(withOffers(old, r).clues_left, 0)
})
