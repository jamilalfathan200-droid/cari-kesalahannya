import { describe, expect, it } from 'vitest'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'
import {
  allowedSubjects,
  countApproved,
  visibleSubjectTiles,
} from './visibility'

const approved = countApproved(items)
const tiles = (level: 'SMP' | 'SMA', grade: number, electives: string[] = []) =>
  visibleSubjectTiles(
    { level, grade, elective_subject_ids: electives },
    subjects,
    chapters,
    approved,
  )
const keys = (t: ReturnType<typeof tiles>) => t.map((x) => x.key)

// PRD section 6, F-03.
describe('visibleSubjectTiles', () => {
  it('shows SMP students 6 tiles with IPA and IPS grouped', () => {
    expect(keys(tiles('SMP', 8))).toEqual([
      'matematika',
      'ipa',
      'ips',
      'bahasa-indonesia',
      'bahasa-inggris',
      'informatika',
    ])
  })

  it('shows SMA grade 10 all 10 subjects', () => {
    expect(tiles('SMA', 10)).toHaveLength(10)
  })

  it('shows SMA grade 11 only required subjects plus chosen electives', () => {
    expect(keys(tiles('SMA', 11, ['sub-fisika', 'sub-ekonomi']))).toEqual([
      'matematika',
      'fisika',
      'ekonomi',
      'bahasa-indonesia',
      'bahasa-inggris',
    ])
    expect(keys(tiles('SMA', 12, ['sub-sosiologi']))).toEqual([
      'matematika',
      'sosiologi',
      'bahasa-indonesia',
      'bahasa-inggris',
    ])
  })

  it('hides chapters without approved items and keeps the empty tile', () => {
    const smp = tiles('SMP', 8)
    const math = smp.find((t) => t.key === 'matematika')
    expect(math?.chapters.map((c) => c.chapter.title)).toEqual([
      'Persamaan Linear Satu Variabel',
    ])
    expect(smp.find((t) => t.key === 'informatika')?.chapters).toEqual([])
  })

  it('labels IPA chapters with their discipline', () => {
    const ipa = tiles('SMP', 8).find((t) => t.key === 'ipa')
    expect(ipa?.isGroup).toBe(true)
    expect(ipa?.chapters.map((c) => c.subject.name)).toEqual(['Biologi'])
  })
})

describe('countApproved', () => {
  it('ignores draft and rejected items', () => {
    const counts = countApproved([
      { chapter_id: 'a', status: 'approved' },
      { chapter_id: 'a', status: 'draft' },
      { chapter_id: 'b', status: 'rejected' },
    ])
    expect(counts.get('a')).toBe(1)
    expect(counts.has('b')).toBe(false)
  })
})

describe('allowedSubjects', () => {
  const slugs = (
    level: 'SMP' | 'SMA',
    grade: number,
    electives: string[] = [],
  ) =>
    allowedSubjects(
      { level, grade, elective_subject_ids: electives },
      subjects,
    ).map((s) => s.slug)

  it('lists SMP disciplines one by one, without Sosiologi', () => {
    const smp = slugs('SMP', 7)
    expect(smp).toHaveLength(9)
    expect(smp).toContain('biologi')
    expect(smp).not.toContain('sosiologi')
  })

  it('limits SMA grade 11-12 to required subjects plus electives', () => {
    expect(slugs('SMA', 11, ['sub-sosiologi'])).toEqual([
      'matematika',
      'sosiologi',
      'bahasa-indonesia',
      'bahasa-inggris',
    ])
  })
})
