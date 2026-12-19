import { assert, assertEquals } from '@std/assert'
import {
  advance,
  canShow,
  isDone,
  openFormula,
  showAnswer,
  startGuide,
} from './guide.ts'

const plan = {
  overview: 'Samakan basis: 32 = 2^5, lalu samakan pangkat.',
  steps: [
    {
      task: 'Ubah 32 menjadi 2 pangkat berapa.',
      formula: '2^n = 2 x 2 x ... (n kali)',
      answer: '2^5',
    },
    {
      task: 'Samakan pangkatnya dan cari x.',
      formula: 'a^m = a^n maka m = n',
      answer: 'x = 2',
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

Deno.test('a step answer is shown only after the formula and 3 tries', () => {
  let r = startGuide(plan, 'q', false)
  r = { ...r, tries: 3 }
  assertEquals(canShow(r), false)
  r = openFormula(plan, r)
  assertEquals(r.formulas[0], plan.steps[0].formula)
  assert(canShow(r))
  r = showAnswer(plan, r)
  assertEquals(r.answers, ['2^5'])
  assertEquals(r.shown, [0])
  assertEquals(r.step, 1)
  assertEquals(r.tries, 0)
})
