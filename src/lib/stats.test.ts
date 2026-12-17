import { describe, expect, it } from 'vitest'
import type { Attempt } from '@/types/domain'
import {
  doneItemsInChapter,
  mistakeProfile,
  statsBySubject,
  summarizeAttempts,
} from './stats'

const attempt = (a: Partial<Attempt>): Attempt => ({
  id: 'a',
  user_id: 'u',
  item_id: null,
  source: 'bank',
  subject_id: 's',
  chapter_id: null,
  photo_session_id: null,
  stepping_stone_set_id: null,
  found_mistake: true,
  wrong_taps: 0,
  fix_correct: true,
  final_correct: null,
  mistake_type_id: null,
  created_at: '2026-12-17T00:00:00Z',
  ...a,
})

describe('summarizeAttempts', () => {
  it('shows no accuracy before the first attempt', () => {
    expect(summarizeAttempts([])).toEqual({ done: 0, found: 0, accuracy: null })
  })

  it('counts an attempt as right only when every step was right', () => {
    expect(
      summarizeAttempts([
        attempt({}),
        attempt({ final_correct: false }),
        attempt({ fix_correct: false }),
        attempt({ found_mistake: false, fix_correct: false }),
      ]),
    ).toEqual({ done: 4, found: 3, accuracy: 25 })
  })
})

describe('doneItemsInChapter', () => {
  it('counts each item once, only in that chapter', () => {
    const a = [
      attempt({ chapter_id: 'c1', item_id: 'i1' }),
      attempt({ chapter_id: 'c1', item_id: 'i1' }),
      attempt({ chapter_id: 'c1', item_id: 'i2' }),
      attempt({ chapter_id: 'c2', item_id: 'i3' }),
    ]
    expect(doneItemsInChapter(a, 'c1')).toBe(2)
  })
})

describe('statsBySubject', () => {
  it('gives totals and accuracy per subject', () => {
    expect(
      statsBySubject([
        attempt({ subject_id: 'fis' }),
        attempt({ subject_id: 'fis', fix_correct: false }),
        attempt({ subject_id: 'mat' }),
      ]),
    ).toEqual([
      { subject_id: 'fis', done: 2, found: 2, accuracy: 50 },
      { subject_id: 'mat', done: 1, found: 1, accuracy: 100 },
    ])
  })
})

describe('mistakeProfile', () => {
  const now = Date.parse('2026-12-17T00:00:00Z')
  const miss = (
    mistake_type_id: string,
    subject_id = 'fis',
    created_at = '2026-12-16T00:00:00Z',
  ) =>
    attempt({ subject_id, mistake_type_id, found_mistake: false, created_at })

  // PRD 6, F-07: after 3 unit-conversion mistakes it tops the Fisika card.
  it('puts the most missed type first, at most 3 per subject', () => {
    const p = mistakeProfile(
      [
        miss('unit'),
        miss('formula'),
        miss('unit'),
        miss('unit'),
        miss('a'),
        miss('b'),
        miss('sign', 'mat'),
      ],
      now,
    )
    expect(p.map((s) => s.subject_id)).toEqual(['fis', 'mat'])
    expect(p[0].top[0]).toEqual({ mistake_type_id: 'unit', count: 3 })
    expect(p[0].top).toHaveLength(3)
  })

  it('ignores right answers and anything older than 30 days', () => {
    expect(
      mistakeProfile(
        [
          attempt({ mistake_type_id: 'unit' }),
          miss('unit', 'fis', '2026-11-10T00:00:00Z'),
        ],
        now,
      ),
    ).toEqual([])
  })
})
