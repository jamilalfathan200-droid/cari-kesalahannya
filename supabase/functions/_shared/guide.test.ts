import { assert, assertEquals } from '@std/assert'
import { z } from 'zod'
import {
  advance,
  canShow,
  canSplit,
  cluesLeft,
  isDone,
  leaks,
  missed,
  openClue,
  openFormula,
  safeCoach,
  safeSubs,
  unsplit,
  showAnswer,
  splitStep,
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

const small = (task: string, answer: string) => ({
  task,
  answer,
  formula: '',
  clues: [],
  why: '',
})

Deno.test(
  'a wrong answer is kept for the tutor and clears old coaching',
  () => {
    let r = missed(startGuide(plan, 'q', false), '2^4')
    assertEquals([r.tries, r.wrong], [1, ['2^4']])
    r = missed({ ...r, coach: { look: 'L', ask: 'A' } }, '2^6')
    assertEquals([r.tries, r.coach, r.asked], [2, undefined, ['A']])
    r = advance(plan, r, '2^5')
    assertEquals([r.tries, r.wrong, r.asked], [0, [], []])
  },
)

Deno.test('an open plan: step 1 is never the last, two clues to come', () => {
  const open = { ...plan, steps: [plan.steps[0]], final_answer: '', open: true }
  const start = startGuide(open, 'q', false)
  let r = withOffers(open, start)
  assertEquals([r.total, r.last_step, r.clues_left], [undefined, false, 0])
  r = withOffers(open, openFormula(open, start))
  assertEquals(r.clues_left, 2)
  // Once whole, the student goes on to step 2.
  assertEquals(advance(plan, r, '2^5').step, 1)
})

Deno.test('a split step comes back after its small tasks', () => {
  const start = missed(startGuide(plan, 'q', false), '10')
  const out = splitStep(plan, start, [
    small('2 x 2?', '4'),
    small('4 x 2?', '8'),
  ])
  let r = withOffers(out.plan, out.revealed)
  assertEquals([r.tasks, r.labels, r.total], [['2 x 2?'], ['1a'], 2])
  assertEquals([r.tries, r.can_split, r.last_step], [0, false, false])
  assertEquals(JSON.stringify(r).includes('4 x 2?'), false)
  r = withOffers(out.plan, advance(out.plan, r, '4'))
  r = withOffers(out.plan, advance(out.plan, r, '8'))
  assertEquals(r.labels, ['1a', '1b', '1'])
  assertEquals(r.tasks.at(-1), plan.steps[0].task)
  assertEquals(canSplit(out.plan, r), false)
  r = withOffers(out.plan, advance(out.plan, r, '2^5'))
  assertEquals([r.labels?.at(-1), r.last_step, r.can_split], ['2', true, true])
  assert(isDone(out.plan, advance(out.plan, r, 'x = 2')))
})

Deno.test('splitting the last step keeps its answer locked', () => {
  const at = advance(plan, startGuide(plan, 'q', false), '2^5')
  const out = splitStep(plan, at, [small('5 - 3 ditulis apa?', '5 - 3')])
  let r = showAnswer(out.plan, { ...out.revealed, tries: 1 })
  assertEquals(r.final_answer, undefined)
  r = { ...r, tries: 1 }
  assertEquals(canShow(out.plan, r), false)
})

Deno.test('leaks finds an unseen answer, not every small number', () => {
  const secrets = ['2^5', 'x = 2']
  const q = ['2^(x+3) = 32']
  for (const bad of [
    'Hasilnya 2^5.',
    'jadi 2 ^ 5 ya',
    'Maka x = 2.',
    'x=2',
    'Jawabannya 2, kan?',
  ])
    assert(leaks(bad, secrets, q), bad)
  for (const fine of [
    'Lihat 2^(x+3) lagi. Ada 2 bagian.',
    '2 x 2 x 2 hasilnya berapa?',
    'Contoh: 3^2 = 9.',
    'x = 2,5 belum pas.',
    'Kamu menulis 2^50.',
  ])
    assertEquals(leaks(fine, secrets, q), false, fine)
  assert(leaks('Pakai kata goes.', ['goes'], ['She go to school.']))
  assertEquals(
    leaks('Lihat kata goes.', ['goes'], ['go / goes / going']),
    false,
  )
  assertEquals(leaks('apa saja', ['', 'x ='], q), false)
})

Deno.test('coaching and small tasks with the answer are refused', () => {
  const r = missed(startGuide(plan, '2^(x+3) = 32', false), '2^4')
  const coach = safeCoach(plan, r)
  assertEquals(
    coach.safeParse({ look: 'Bukan 2^4, tapi 2^5.', ask: 'Ya?' }).success,
    false,
  )
  assert(
    coach.safeParse({
      look: '2^4 baru 16. Basisnya sudah benar.',
      ask: '16 dikali berapa supaya 32?',
    }).success,
  )
  const subs = safeSubs(plan, r)
  const kept = subs.safeParse({
    steps: [
      small('2 x 2 x 2?', '8'),
      small('32 = ?', '2^5'),
      small('Tulis 2^5.', '1'),
    ],
  })
  assertEquals(
    kept.data?.steps.map((s) => s.answer),
    ['8'],
  )
  // Both checks can also be sent to the AI as the shape of its reply.
  for (const shape of [coach, subs]) z.toJSONSchema(shape)
  assertEquals(
    subs.safeParse({ steps: [small('32 = ?', '2^5')] }).success,
    false,
  )
})

Deno.test('small tasks survive the slips an AI makes', () => {
  const steps = [
    { ...plan.steps[0], answer: 'pengurangan' },
    { ...plan.steps[1], answer: '4', also: ['dibagi', 'bagi 2'] },
  ]
  const p = { ...plan, steps, final_answer: 'x = 4' }
  const subs = safeSubs(p, startGuide(p, '2x + 5 = 13', false))
  const kept = (...s: unknown[]) =>
    subs.safeParse({ steps: s }).data?.steps.map((t) => t.answer)
  // A word from a later step, a bare number, no formula, too many tasks.
  const later = { task: 'Dibagi atau dikali?', formula: '', answer: 'dikali' }
  assertEquals(kept(later), ['dikali'])
  assertEquals(kept({ task: 'Angka di depan x?', answer: 2 }), ['2'])
  assertEquals(kept(later, later, later, later, later)?.length, 3)
  // Still refused: the final answer and this step's own.
  assertEquals(kept({ ...later, answer: 'x = 4' }), undefined)
  assertEquals(kept({ ...later, task: 'Pakai pengurangan.' }), undefined)
})

Deno.test('no small tasks: formula and clues open, no second split', () => {
  const r = withOffers(plan, unsplit(plan, startGuide(plan, 'q', false)))
  assertEquals(r.formulas, [plan.steps[0].formula])
  assertEquals([r.clues, r.clues_left], [['CLUE-A', 'CLUE-B'], 0])
  assertEquals(r.can_split, false)
  // The next step can be split again.
  const next = withOffers(plan, advance(plan, r, '2^5'))
  assertEquals([next.can_split, next.unsplit], [true, undefined])
})

Deno.test('the reason after a step does not give the next answer away', () => {
  const steps = plan.steps.map((s, i) => ({
    ...s,
    why: i ? 'Selesai.' : 'Supaya x = 2.',
  }))
  const p = { ...plan, steps }
  let r = advance(p, startGuide(p, 'q', false), '2^5')
  assertEquals(r.whys, [''])
  r = advance(p, r, 'x = 2')
  assertEquals(r.whys, ['', 'Selesai.'])
})
