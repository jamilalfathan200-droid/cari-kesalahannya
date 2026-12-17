import { describe, expect, it } from 'vitest'
import { mistakeProfile } from '@/lib/stats'
import { sampleAttempts } from './attempts'
import { dummyProfiles } from './profiles'

describe('sampleAttempts', () => {
  it('keeps an SMP student to SMP chapters and their own subjects', () => {
    const list = sampleAttempts(dummyProfiles.smp8)
    const subjectsSeen = new Set(list.map((a) => a.subject_id))
    expect(subjectsSeen.has('sub-kimia')).toBe(false) // only an SMA kimia item
    expect(subjectsSeen.has('sub-sosiologi')).toBe(false)
    expect(list.every((a) => a.user_id === dummyProfiles.smp8.id)).toBe(true)
  })

  it('drops electives an SMA 11 student did not choose', () => {
    const ids = new Set(
      sampleAttempts(dummyProfiles.sma11).map((a) => a.subject_id),
    )
    expect(ids.has('sub-sosiologi')).toBe(false)
    expect(ids.has('sub-ekonomi')).toBe(true)
  })

  it('shows "Satuan tidak dikonversi" on top of the Fisika card (PRD F-07)', () => {
    const fisika = mistakeProfile(sampleAttempts(dummyProfiles.sma10)).find(
      (s) => s.subject_id === 'sub-fisika',
    )
    expect(fisika?.top[0]).toEqual({
      mistake_type_id: 'mt-fisika-unit_conversion',
      count: 3,
    })
  })
})
