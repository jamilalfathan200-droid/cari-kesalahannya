import { check, checkFinal } from '@/lib/check'
import type { PlayableItem, SubjectSlug } from '@/types/domain'

// ItemPlayer flow (TECH-PLAN 2.4) as a pure reducer, so it is unit-tested without React.

/** `review` replaces `fix` for order and multiple-choice items: their answer is the fix. */
export type Phase = 'find' | 'fix' | 'review' | 'final' | 'summary'

export type Checked = { answer: string; correct: boolean }

export type PlayerState = {
  phase: Phase
  wrongTaps: number
  /** Wrong segments or options tapped, in tap order (one can repeat). */
  tapped: number[]
  /** true = found by the student, false = shown after the 3rd wrong tap. */
  found: boolean | null
  fix: Checked | null
  final: Checked | null
}

export type PlayerAction =
  | { type: 'tap'; index: number }
  | { type: 'pick'; index: number; option: string }
  | { type: 'order'; order: number[] }
  | { type: 'checkFix'; answer: string }
  | { type: 'checkFinal'; answer: string }
  | { type: 'continue' }

export type PlayResult = {
  found_mistake: boolean
  wrong_taps: number
  fix_correct: boolean
  final_correct: boolean | null
}

export const MAX_WRONG_TAPS = 3

export const initialState: PlayerState = {
  phase: 'find',
  wrongTaps: 0,
  tapped: [],
  found: null,
  fix: null,
  final: null,
}

type Ctx = { item: PlayableItem; subject: SubjectSlug }

const afterFix = (item: PlayableItem): Phase =>
  item.final_answer ? 'final' : 'summary'

/** Tap types fix the found segment; order and multiple-choice items do not. */
export const hasFixStep = (item: Pick<PlayableItem, 'item_type'>) =>
  item.item_type === 'step_error' ||
  item.item_type === 'sentence_error' ||
  item.item_type === 'code_error'

function attempt(
  item: PlayableItem,
  state: PlayerState,
  correct: boolean,
  mark?: number,
): PlayerState {
  const next: Phase = hasFixStep(item) ? 'fix' : 'review'
  if (correct) return { ...state, found: true, phase: next }
  const wrongTaps = state.wrongTaps + 1
  return {
    ...state,
    wrongTaps,
    tapped: mark === undefined ? state.tapped : [...state.tapped, mark],
    ...(wrongTaps >= MAX_WRONG_TAPS && { found: false, phase: next }),
  }
}

export function reducer(
  { item, subject }: Ctx,
  state: PlayerState,
  action: PlayerAction,
): PlayerState {
  switch (action.type) {
    case 'tap':
      if (state.phase !== 'find' || !hasFixStep(item)) return state
      return attempt(
        item,
        state,
        action.index === item.wrong_index,
        action.index,
      )
    case 'pick':
      if (state.phase !== 'find' || item.item_type !== 'multiple_choice')
        return state
      return attempt(
        item,
        state,
        check(item, action.option, subject).correct,
        action.index,
      )
    case 'order':
      if (state.phase !== 'find' || item.item_type !== 'order_error')
        return state
      return attempt(item, state, check(item, action.order, subject).correct)
    case 'checkFix': {
      if (state.phase !== 'fix' || state.fix || !action.answer.trim())
        return state
      const { correct } = check(item, action.answer, subject)
      return { ...state, fix: { answer: action.answer, correct } }
    }
    case 'checkFinal': {
      if (state.phase !== 'final' || state.final || !action.answer.trim())
        return state
      const { correct } = checkFinal(item, action.answer, subject)
      return { ...state, final: { answer: action.answer, correct } }
    }
    case 'continue':
      if ((state.phase === 'fix' && state.fix) || state.phase === 'review')
        return { ...state, phase: afterFix(item) }
      if (state.phase === 'final' && state.final)
        return { ...state, phase: 'summary' }
      return state
  }
}

export function resultOf(item: PlayableItem, state: PlayerState): PlayResult {
  return {
    found_mistake: state.found === true,
    wrong_taps: state.wrongTaps,
    // Without a fix step, the student's own arrangement or pick is the fix.
    fix_correct: hasFixStep(item)
      ? (state.fix?.correct ?? false)
      : state.found === true,
    final_correct: item.final_answer ? (state.final?.correct ?? false) : null,
  }
}
