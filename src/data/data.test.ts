import { describe, expect, it } from 'vitest'
import { chapters } from './chapters'
import { items } from './items'
import { mistakeTypes } from './mistake-types'
import { dummyProfiles } from './profiles'
import { subjects } from './subjects'

const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id))

describe('prototype data', () => {
  it('has unique ids', () => {
    for (const rows of [subjects, chapters, mistakeTypes, items]) {
      expect(ids(rows).size).toBe(rows.length)
    }
  })

  it('links every row to rows that exist', () => {
    const subjectIds = ids(subjects)
    const chapterIds = ids(chapters)
    const mistakeIds = ids(mistakeTypes)
    for (const c of chapters) expect(subjectIds).toContain(c.subject_id)
    for (const m of mistakeTypes) expect(subjectIds).toContain(m.subject_id)
    for (const i of items) {
      expect(chapterIds).toContain(i.chapter_id)
      expect(mistakeIds).toContain(i.mistake_type_id)
      const chapter = chapters.find((c) => c.id === i.chapter_id)
      const mistake = mistakeTypes.find((m) => m.id === i.mistake_type_id)
      expect(mistake?.subject_id).toBe(chapter?.subject_id)
    }
    for (const p of Object.values(dummyProfiles)) {
      for (const id of p.elective_subject_ids) expect(subjectIds).toContain(id)
    }
  })

  it('gives every subject an "other" mistake type and only its own levels', () => {
    for (const s of subjects) {
      expect(mistakeTypes).toContainEqual(
        expect.objectContaining({ subject_id: s.id, code: 'other' }),
      )
      for (const c of chapters.filter((c) => c.subject_id === s.id)) {
        expect(s.levels).toContain(c.level)
        expect(c.level === 'SMP' ? [7, 8, 9] : [10, 11, 12]).toContain(c.grade)
      }
    }
  })

  // docs/BAB.md: every subject has chapters in every grade it is taught in.
  it('has chapters for every subject in every grade it is taught in', () => {
    for (const s of subjects) {
      for (const level of s.levels) {
        for (const grade of level === 'SMP' ? [7, 8, 9] : [10, 11, 12]) {
          // Matematika Tingkat Lanjut starts in grade 11 (src/lib/visibility.ts).
          if (s.slug === 'matematika-lanjut' && grade === 10) continue
          const list = chapters.filter(
            (c) => c.subject_id === s.id && c.grade === grade,
          )
          expect(list.length, `${s.slug} kelas ${grade}`).toBeGreaterThan(0)
        }
      }
    }
  })

  it('numbers chapters 1..n within each book, with no gaps', () => {
    const book = (c: (typeof chapters)[number]) => {
      const s = subjects.find((x) => x.id === c.subject_id)
      const group = c.level === 'SMP' ? s?.smp_group : null
      return `${group ?? c.subject_id}-${c.grade}`
    }
    const books = new Map<string, typeof chapters>()
    for (const c of chapters)
      books.set(book(c), [...(books.get(book(c)) ?? []), c])
    for (const [key, list] of books) {
      const numbers = list.map((c) => c.sort_order).sort((a, b) => a - b)
      expect(numbers, key).toEqual(list.map((_, i) => i + 1))
    }
  })

  it('has one example item per subject', () => {
    const subjectOf = (chapterId: string) =>
      chapters.find((c) => c.id === chapterId)?.subject_id
    expect(new Set(items.map((i) => subjectOf(i.chapter_id))).size).toBe(10)
  })

  // Rules from docs/TECH-PLAN.md §2.2.
  it.each(items.map((i) => [i.id, i] as const))(
    '%s follows the item rules',
    (_, i) => {
      if (i.item_type === 'order_error') {
        expect(i.check_method).toBe('order')
        expect(i.wrong_index).toBeNull()
        const order = i.correct_order ?? []
        expect([...order].sort()).toEqual(i.segments.map((_, n) => n))
        expect(order).not.toEqual(i.segments.map((_, n) => n))
        return
      }
      expect(i.correct_segment).toBeTruthy()
      expect(i.fix_options).toHaveLength(3)
      expect(
        i.fix_options?.filter((o) => o === i.correct_segment),
      ).toHaveLength(1)
      if (i.item_type === 'multiple_choice') {
        expect(i.check_method).toBe('choice')
        expect(i.wrong_index).toBeNull()
      } else {
        expect(i.wrong_index).not.toBeNull()
        expect(i.segments[i.wrong_index ?? -1]).toBeDefined()
        expect(i.segments[i.wrong_index ?? -1]).not.toBe(i.correct_segment)
      }
    },
  )
})
