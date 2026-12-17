import { describe, expect, it } from 'vitest'
import { check } from '@/lib/check'
import {
  fakeCheckStep,
  fakeCheckWork,
  fakeReadPhoto,
  fakeStairs,
  sampleSubject,
} from './fake-ai'
import { subjects } from './subjects'

describe('fake photo flow', () => {
  it('reads every subject without throwing', () => {
    for (const s of subjects) {
      expect(fakeReadPhoto(s.slug).segments.length).toBeGreaterThan(0)
    }
  })

  it('points at step 1 of 2x + 5 = 13 and accepts a fix', () => {
    const read = fakeReadPhoto('matematika')
    const result = fakeCheckWork('matematika', read.segments)
    expect(result).toMatchObject({ allCorrect: false, index: 0 })
    expect(result.hints.join(' ')).not.toContain('= 4')
    expect(fakeCheckStep('matematika', '2x = 8')).toBe(true)
    expect(fakeCheckStep('matematika', '2x = 13 + 5')).toBe(false)
  })

  it('says all correct when the student fixed the step while confirming', () => {
    expect(
      fakeCheckWork('matematika', ['2x = 13 - 5', '2x = 8', 'x = 4'])
        .allCorrect,
    ).toBe(true)
  })

  it('marks the swapped organ in the biology order', () => {
    const read = fakeReadPhoto('biologi')
    expect(read.itemType).toBe('step_error')
    expect(fakeCheckWork('biologi', read.segments).index).toBe(3)
    expect(fakeCheckStep('biologi', 'usus halus')).toBe(true)
  })

  it('keeps the index inside a shortened list', () => {
    expect(fakeCheckWork('biologi', ['Mulut', 'Lambung']).index).toBe(1)
  })
})

describe('fake stepping stones', () => {
  it('finds sets by sample id', () => {
    expect(sampleSubject('contoh')).toBe('matematika')
    expect(sampleSubject('contoh-bahasa-inggris')).toBe('bahasa-inggris')
    expect(sampleSubject('contoh-xyz')).toBeNull()
    expect(fakeStairs('contoh')?.set.steps).toHaveLength(3)
    expect(fakeStairs('contoh-biologi')?.borrowed).toBe(true)
    expect(fakeStairs('demo')).toBeNull()
  })

  it('has playable steps: one right option, a valid wrong index, a correct fix', () => {
    for (const id of ['contoh', 'contoh-bahasa-inggris']) {
      const { set } = fakeStairs(id)!
      for (const s of set.steps) {
        const right = s.fix_options!.filter((o) => o === s.correct_segment)
        expect(right).toHaveLength(1)
        if (s.wrong_index !== null)
          expect(s.segments[s.wrong_index]).toBeDefined()
        expect(check(s, s.correct_segment, set.subject).correct).toBe(true)
        for (const a of s.accepted_answers)
          expect(check(s, a, set.subject).correct).toBe(true)
      }
    }
  })
})
