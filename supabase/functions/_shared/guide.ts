import {
  guideCoachReply,
  guideSubsReply,
  type GuideCoach,
  type GuidePlan,
  type SmallTask,
} from './prompts.ts'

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
  /** Wrong answers for the current step, newest last. */
  wrong?: string[]
  /** The tutor's reply to the newest wrong answer, and the questions it asked before (T-50). */
  coach?: GuideCoach
  asked?: string[]
  /** Why each finished step was done. */
  whys?: string[]
  /** No small tasks could be made for this step; its formula and clues are open instead (T-56). */
  unsplit?: boolean
  // What the page may offer now; set by withOffers.
  clues_left?: number
  can_show?: boolean
  can_split?: boolean
  last_step?: boolean
  /** "2", or "2a" for a small task on the way to step 2; one per shown task. */
  labels?: string[]
  /** Steps without the small tasks. */
  total?: number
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

const freshStep = {
  clues: [],
  tries: 0,
  wrong: [],
  coach: undefined,
  asked: [],
  unsplit: undefined,
}

/** Records the current step's answer and opens the next task, or finishes. */
export function advance(
  plan: GuidePlan,
  r: GuideRevealed,
  answer: string,
): GuideRevealed {
  const answers = [...r.answers, answer]
  const why = plan.steps[r.step].why ?? ''
  const whys = [
    ...(r.whys ?? r.answers.map(() => '')),
    // The next answers stay hidden, whatever the AI wrote here.
    leaks(why, secretsFrom(plan, r.step + 1), [r.question, ...answers])
      ? ''
      : why,
  ]
  if (answers.length >= plan.steps.length) {
    return {
      ...r,
      ...freshStep,
      answers,
      whys,
      final_answer: plan.final_answer,
    }
  }
  const step = r.step + 1
  return {
    ...r,
    ...freshStep,
    step,
    answers,
    whys,
    tasks: [...r.tasks, plan.steps[step].task],
    formulas: [...r.formulas, null],
  }
}

/** A wrong answer: counted, kept for the tutor, and the old coaching goes. */
export const missed = (r: GuideRevealed, answer: string): GuideRevealed => ({
  ...r,
  tries: r.tries + 1,
  wrong: [...(r.wrong ?? []), answer].slice(-4),
  asked: [...(r.asked ?? []), ...(r.coach ? [r.coach.ask] : [])].slice(-4),
  coach: undefined,
})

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
  !plan.open && r.step === plan.steps.length - 1

export const canShow = (plan: GuidePlan, r: GuideRevealed) =>
  isLast(plan, r)
    ? r.formulas[r.step] != null && r.tries >= SHOW_LAST_AFTER
    : r.tries >= SHOW_AFTER

/** Clues the student may still open, once the formula is open or a try was wrong. An open plan still gets its two; older plans have none. */
export const cluesLeft = (plan: GuidePlan, r: GuideRevealed) =>
  r.tries > 0 || r.formulas[r.step] != null
    ? (plan.open ? 2 : (plan.steps[r.step].clues ?? []).length) -
      (r.clues ?? []).length
    : 0

export const openClue = (plan: GuidePlan, r: GuideRevealed): GuideRevealed => {
  const open = r.clues ?? []
  return { ...r, clues: [...open, plan.steps[r.step].clues[open.length]] }
}

/** A step can be split once; the small tasks themselves cannot. */
export const canSplit = (plan: GuidePlan, r: GuideRevealed) =>
  !plan.steps[r.step].sub && !plan.steps[r.step - 1]?.sub && !r.unsplit

/** No small tasks came: the student gets the formula and every clue at once. */
export const unsplit = (plan: GuidePlan, r: GuideRevealed): GuideRevealed => ({
  ...openFormula(plan, r),
  clues: plan.steps[r.step].clues ?? [],
  unsplit: true,
})

/** Puts the small tasks in front of the current step, which comes back after them. */
export function splitStep(
  plan: GuidePlan,
  r: GuideRevealed,
  subs: SmallTask[],
): { plan: GuidePlan; revealed: GuideRevealed } {
  const at = r.step
  return {
    plan: {
      ...plan,
      steps: [
        ...plan.steps.slice(0, at),
        ...subs.map((s) => ({ ...s, clues: [], sub: true })),
        ...plan.steps.slice(at),
      ],
    },
    revealed: {
      ...r,
      ...freshStep,
      tasks: [...r.tasks.slice(0, at), subs[0].task],
      formulas: [...r.formulas.slice(0, at), null],
    },
  }
}

function labels(plan: GuidePlan) {
  let main = 1
  let small = 0
  return plan.steps.map((s) => {
    if (s.sub) return `${main}${'abcd'[small++]}`
    small = 0
    return `${main++}`
  })
}

/** Tells the page which buttons to offer, without sending the hidden plan. */
export const withOffers = (
  plan: GuidePlan,
  r: GuideRevealed,
): GuideRevealed => ({
  ...r,
  clues_left: cluesLeft(plan, r),
  can_show: canShow(plan, r),
  can_split: canSplit(plan, r),
  last_step: isLast(plan, r),
  labels: labels(plan).slice(0, r.tasks.length),
  total: plan.open ? undefined : plan.steps.filter((s) => !s.sub).length,
})

/** Shows the current step's answer (only when canShow) and moves on. */
export function showAnswer(plan: GuidePlan, r: GuideRevealed): GuideRevealed {
  return advance(
    plan,
    { ...r, shown: [...r.shown, r.step] },
    plan.steps[r.step].answer,
  )
}

// ---- Keeping answers out of what the AI writes (T-50) ----

const compact = (s: string) => s.toLowerCase().replace(/\s+/g, '')
const resultOf = (s: string) => s.split('=').pop()!

/** Answers of this step and all later ones, in every accepted spelling. */
export const secretsFrom = (plan: GuidePlan, step: number) => [
  ...plan.steps.slice(step).flatMap((s) => [s.answer, ...(s.also ?? [])]),
  plan.final_answer,
]

/**
 * Does the text give away a secret the student has not seen yet? One character
 * ("2") is too common to ban, so it counts only as a result: "= 2", "adalah 2".
 * shortcut: an answer said in other words ("dua pangkat lima") passes; the
 * prompt forbids it, and this check catches the plain slip.
 */
export function leaks(text: string, secrets: string[], seen: string[]) {
  const values = new Set(secrets.flatMap((s) => [s, resultOf(s)]).map(compact))
  return [...values].some((v) => {
    if (!v) return false
    const chars = [...v]
      .map((c) => c.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&'))
      .join('\\s*')
    const alone = `(?<![\\p{L}\\p{N}^])${chars}(?![\\p{L}\\p{N}^]|[.,]\\p{N})`
    if (seen.some((s) => new RegExp(alone, 'iu').test(s))) return false
    const found =
      v.length > 1
        ? alone
        : `(?:=|adalah|hasilnya|jawabannya|yaitu|jadi)\\s*${chars}(?![\\p{L}\\p{N}^]|[.,]\\p{N})`
    return new RegExp(found, 'iu').test(text)
  })
}

const seenBy = (r: GuideRevealed) => [
  r.question,
  r.overview ?? '',
  ...r.tasks,
  ...r.formulas.map((f) => f ?? ''),
  ...r.answers,
  ...(r.clues ?? []),
  ...(r.wrong ?? []),
]

/** Coaching that gives the answer away counts as a bad reply, so the next model is asked. */
export const safeCoach = (plan: GuidePlan, r: GuideRevealed) =>
  guideCoachReply.refine(
    (c) => !leaks(`${c.look} ${c.ask}`, secretsFrom(plan, r.step), seenBy(r)),
  )

/** Small tasks that do not hold the step's or the final answer; at least one has to be left. Words of later steps are fine (T-56). */
export const safeSubs = (plan: GuidePlan, r: GuideRevealed) => {
  const secrets = [plan.steps[r.step].answer, plan.final_answer]
  const same = new Set(secrets.map((s) => compact(resultOf(s))))
  // overwrite, not transform: a transform cannot be sent to the AI as a shape.
  return guideSubsReply
    .overwrite(({ steps }) => ({
      steps: steps
        .filter(
          (s) =>
            !same.has(compact(resultOf(s.answer))) &&
            !leaks(`${s.task} \n ${s.formula}`, secrets, seenBy(r)),
        )
        .slice(0, 3),
    }))
    .refine(({ steps }) => steps.length > 0)
}
