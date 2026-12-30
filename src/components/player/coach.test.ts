import { describe, expect, it } from 'vitest'
import { coachLine } from './coach'
import { initialState, type PlayerState } from './machine'

const pose = (s: Partial<PlayerState>, withFix = true) =>
  coachLine({ ...initialState, ...s }, withFix)?.pose

describe('coachLine', () => {
  it('stays quiet until the first answer and in the summary', () => {
    expect(pose({})).toBeUndefined()
    expect(pose({ phase: 'summary', found: true })).toBeUndefined()
    expect(pose({ phase: 'final', found: true })).toBeUndefined()
  })
  it('cheers for a right answer and thinks along after a wrong one', () => {
    const bad = { answer: 'x', correct: false }
    const good = { answer: 'x', correct: true }
    expect(pose({ wrongTaps: 1 })).toBe('think')
    expect(pose({ phase: 'fix', found: true })).toBe('cheer')
    expect(pose({ phase: 'fix', found: false })).toBe('point')
    expect(pose({ phase: 'fix', found: false, fix: good })).toBe('cheer')
    expect(pose({ phase: 'fix', found: true, fix: bad })).toBe('think')
    expect(pose({ phase: 'review', found: true }, false)).toBe('cheer')
    expect(pose({ phase: 'review', found: false }, false)).toBe('think')
    expect(pose({ phase: 'final', found: true, final: bad })).toBe('think')
  })
})
