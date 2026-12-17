import { check, checkFinal } from '@/lib/check'
import type { PlayableItem, SubjectSlug } from '@/types/domain'

// ItemPlayer flow (TECH-PLAN 2.4) as a pure reducer, so it is unit-tested without React.

export type Phase = 'find' | 'fix' | 'final' | 'summary'

export type Checked = { answer: string; correct: boolean }

export type PlayerState = {
  phase: Phase
  wrongTaps: number
  /** Wrong segments tapped, in tap order (a segment can repeat). */
  tapped: number[]
  /** true = found by the student, false = shown after the 3rd wrong tap. */
  found: boolean | null
  fix: Checked | null
  final: Checked | null
}

export type PlayerAction =
  | { type: 'tap'; index: number }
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

export function reducer(
  { item, subject }: Ctx,
  state: PlayerState,
  action: PlayerAction,
): PlayerState {
  switch (action.type) {
    case 'tap': {
      if (state.phase !== 'find') return state
      if (action.index === item.wrong_index)
        return { ...state, found: true, phase: 'fix' }
      const wrongTaps = state.wrongTaps + 1
      return {
        ...state,
        wrongTaps,
        tapped: [...state.tapped, action.index],
        ...(wrongTaps >= MAX_WRONG_TAPS && { found: false, phase: 'fix' }),
      }
    }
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
      if (state.phase === 'fix' && state.fix)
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
    fix_correct: state.fix?.correct ?? false,
    final_correct: item.final_answer ? (state.final?.correct ?? false) : null,
  }
}
