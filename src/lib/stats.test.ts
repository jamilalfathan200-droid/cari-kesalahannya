import { describe, expect, it } from 'vitest'
import type { Attempt } from '@/types/domain'
import { doneItemsInChapter, summarizeAttempts } from './stats'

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
