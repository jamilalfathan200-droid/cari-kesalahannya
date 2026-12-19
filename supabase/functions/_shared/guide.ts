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
  /** Steps whose answer was shown after the formula and 3 tries. */
  shown: number[]
  tries: number
  final_answer?: string
}

/** Wrong tries after the formula before a step's answer may be shown. */
export const SHOW_AFTER = 3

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
    return { ...r, answers, tries: 0, final_answer: plan.final_answer }
  }
  const step = r.step + 1
  return {
    ...r,
    step,
    answers,
    tasks: [...r.tasks, plan.steps[step].task],
    formulas: [...r.formulas, null],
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

export const canShow = (r: GuideRevealed) =>
  r.formulas[r.step] != null && r.tries >= SHOW_AFTER

/** Shows the current step's answer (only when canShow) and moves on. */
export function showAnswer(plan: GuidePlan, r: GuideRevealed): GuideRevealed {
  return advance(
    plan,
    { ...r, shown: [...r.shown, r.step] },
    plan.steps[r.step].answer,
  )
}
