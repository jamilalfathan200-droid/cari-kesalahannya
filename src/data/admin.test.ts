import { describe, expect, it } from 'vitest'
import { itemToDraft, validateItem } from '@/lib/schemas/item'
import { adminItems, draftItems, sampleReports } from './admin'
import { chapters } from './chapters'
import { mistakeTypes } from './mistake-types'
import { subjects } from './subjects'

describe('admin sample data', () => {
  it('has unique ids across the bank and the drafts', () => {
    expect(new Set(adminItems.map((i) => i.id)).size).toBe(adminItems.length)
  })

  it.each(draftItems.map((i) => [i.id, i] as const))(
    '%s follows the item rules and links to its subject',
    (_, i) => {
      expect(validateItem(itemToDraft(i)).ok).toBe(true)
      const chapter = chapters.find((c) => c.id === i.chapter_id)
      const mistake = mistakeTypes.find((m) => m.id === i.mistake_type_id)
      expect(chapter).toBeDefined()
      expect(mistake?.subject_id).toBe(chapter?.subject_id)
      expect(i.status).not.toBe('approved')
    },
  )

  it('reports point at real subjects', () => {
    for (const r of sampleReports) {
      expect(subjects.map((s) => s.id)).toContain(r.subject_id)
    }
  })
})
