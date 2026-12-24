import type { GuidePlan } from './prompts.ts'

// T-38 guide mode: which parts of the stored plan the student has been shown.
// The plan stays in ai_result; only `revealed` reaches the browser.

export type GuideRevealed = {
  question: string
  overview?: string
  /** Index of the step being worked on. */
  step: number
  tasks: string[]
  formulas: (string | null)[]
  /** The student's correct answers (or the shown answer) per finished step. */
  answers: string[]
  /** Steps whose answer the student chose to see. */
  shown: number[]
  tries: number
  /** Clues opened for the current step. */
  clues?: string[]
  // What the page may offer now; set by withOffers.
  clues_left?: number
  can_show?: boolean
  last_step?: boolean
  final_answer?: string
}

/** Wrong tries before a step's answer may be shown. The last step gives away the final answer, so it needs more. */
export const SHOW_AFTER = 1
export const SHOW_LAST_AFTER = 3

export function startGuide(
  plan: GuidePlan,
  question: string,
  withOverview: boolean,
): GuideRevealed {
  return {
    question,
    ...(withOverview && { overview: plan.overview }),
    step: 0,
    tasks: [plan.steps[0].task],
    formulas: [null],
    answers: [],
    shown: [],
    tries: 0,
  }
}

export const isDone = (plan: GuidePlan, r: GuideRevealed) =>
  r.answers.length >= plan.steps.length

/** Records the current step's answer and opens the next task, or finishes. */
export function advance(
  plan: GuidePlan,
  r: GuideRevealed,
  answer: string,
): GuideRevealed {
  const answers = [...r.answers, answer]
  if (answers.length >= plan.steps.length) {
    return {
      ...r,
      answers,
      clues: [],
      tries: 0,
      final_answer: plan.final_answer,
    }
  }
  const step = r.step + 1
  return {
    ...r,
    step,
    answers,
    tasks: [...r.tasks, plan.steps[step].task],
    formulas: [...r.formulas, null],
    clues: [],
    tries: 0,
  }
}

export const openFormula = (
  plan: GuidePlan,
  r: GuideRevealed,
): GuideRevealed => ({
  ...r,
  formulas: r.formulas.map((f, i) =>
    i === r.step
      ? plan.steps[i].formula || 'Tidak ada rumus khusus di langkah ini.'
      : f,
  ),
})

const isLast = (plan: GuidePlan, r: GuideRevealed) =>
  r.step === plan.steps.length - 1

export const canShow = (plan: GuidePlan, r: GuideRevealed) =>
  isLast(plan, r)
    ? r.formulas[r.step] != null && r.tries >= SHOW_LAST_AFTER
    : r.tries >= SHOW_AFTER

/** Clues the student may still open, once the formula is open or a try was wrong. Older plans have no clues. */
export const cluesLeft = (plan: GuidePlan, r: GuideRevealed) =>
  r.tries > 0 || r.formulas[r.step] != null
    ? (plan.steps[r.step].clues ?? []).length - (r.clues ?? []).length
    : 0

export const openClue = (plan: GuidePlan, r: GuideRevealed): GuideRevealed => {
  const open = r.clues ?? []
  return { ...r, clues: [...open, plan.steps[r.step].clues[open.length]] }
}

/** Tells the page which buttons to offer, without sending the hidden plan. */
export const withOffers = (
  plan: GuidePlan,
  r: GuideRevealed,
): GuideRevealed => ({
  ...r,
  clues_left: cluesLeft(plan, r),
  can_show: canShow(plan, r),
  last_step: isLast(plan, r),
})

/** Shows the current step's answer (only when canShow) and moves on. */
export function showAnswer(plan: GuidePlan, r: GuideRevealed): GuideRevealed {
  return advance(
    plan,
    { ...r, shown: [...r.shown, r.step] },
    plan.steps[r.step].answer,
  )
}
