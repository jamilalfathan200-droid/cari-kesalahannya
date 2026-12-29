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

  it('offers Matematika Tingkat Lanjut from grade 11, once chosen', () => {
    const lanjut = ['sub-matematika-lanjut']
    expect(keys(tiles('SMA', 10, lanjut))).not.toContain('matematika-lanjut')
    expect(keys(tiles('SMA', 12))).not.toContain('matematika-lanjut')
    const tile = tiles('SMA', 12, lanjut).find(
      (t) => t.key === 'matematika-lanjut',
    )
    expect(tile?.chapters).toHaveLength(5)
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

  it('lists every chapter of the grade in book order, ready or not', () => {
    const math = tiles('SMP', 8).find((t) => t.key === 'matematika')
    expect(math?.chapters.map((c) => c.chapter.sort_order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
    const ready = math?.chapters.filter((c) => c.approvedCount > 0)
    expect(ready?.map((c) => c.chapter.title)).toEqual([
      'Persamaan dan Pertidaksamaan Linear Satu Variabel',
    ])
    const info = tiles('SMP', 8).find((t) => t.key === 'informatika')
    expect(info?.chapters).toHaveLength(9)
    expect(info?.chapters.every((c) => c.approvedCount === 0)).toBe(true)
  })

  it('keeps the IPA book order across disciplines and labels each chapter', () => {
    const ipa = tiles('SMP', 8).find((t) => t.key === 'ipa')
    expect(ipa?.isGroup).toBe(true)
    expect(ipa?.chapters.map((c) => c.chapter.sort_order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
    expect(ipa?.chapters.map((c) => c.subject.name)).toEqual([
      'Biologi',
      'Biologi',
      'Fisika',
      'Fisika',
      'Fisika',
      'Kimia',
      'Biologi',
      'Biologi',
      'Biologi',
      'Kimia',
      'Kimia',
      'Fisika',
    ])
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
