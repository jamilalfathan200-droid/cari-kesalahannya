import { describe, expect, it } from 'vitest'
import { check, checkFinal, mathEqual } from '@/lib/check'
import { itemToDraft, validateItem } from '@/lib/schemas/item'
import type { SubjectSlug } from '@/types/domain'
import seedSql from '../../supabase/seed.sql?raw'
import { chapters } from './chapters'
import { bankItems } from './bank'
import { problemsOf } from './bank/check'
import { items } from './items'
import { mistakeTypes } from './mistake-types'
import {
  allItems,
  buildBankSql,
  buildSeedSql,
  earlyItems,
  type SeedItem,
} from './seed'

const all: SeedItem[] = [...items, ...earlyItems]
const chapterById = new Map(chapters.map((c) => [c.id, c]))
const mistakeById = new Map(mistakeTypes.map((m) => [m.id, m]))
const slugOf = (i: SeedItem) =>
  chapterById.get(i.chapter_id)!.subject_id.slice(4) as SubjectSlug

// Recomputed final answers of every math item, written independently of the item.
const recomputed: Record<string, string> = {
  'item-matematika-1': '(13 - 5) / 2',
  'item-fisika-1': '72 / 3.6 / 4 * 1 m/s^2',
  'item-geografi-1': '5 * 100000 cm',
  'item-matematika-smp-1': '5 + 3 * 4',
  'item-matematika-smp-2': '1/2 + 1/3',
  'item-matematika-smp-4': '(10 + 4) / 2',
  'item-matematika-sma-1': '2^3 * 2^4',
  'item-fisika-smp-2': '1200 m / (5 * 60 s)',
  'item-fisika-smp-3': '50 N * 4 m',
  'item-fisika-smp-5': '0.5 A * 20 ohm',
  'item-fisika-sma-2': '20 N / 4 kg',
  'item-kimia-sma-1': '36 / 18 mol',
  'item-ekonomi-smp-4': '150000 - 120000',
  'item-ekonomi-sma-3': '500 + 200 + 150 + (100 - 80)',
  'item-geografi-smp-1': '1:500000',
  'item-geografi-sma-1': '4 cm * 250000',
  'item-geografi-sma-4': '250000 / 500',
}

describe('seed items', () => {
  it('has the 10 prototype examples and 5 items per subject per level', () => {
    expect(items).toHaveLength(10)
    const perLevel = new Map<string, number>()
    for (const i of all) {
      const c = chapterById.get(i.chapter_id)!
      const key = `${c.subject_id}-${c.level}`
      perLevel.set(key, (perLevel.get(key) ?? 0) + 1)
    }
    expect(perLevel.size).toBe(19)
    expect([...perLevel.values()].every((n) => n === 5)).toBe(true)
    const types = new Set(earlyItems.map((i) => i.item_type))
    expect(types.size).toBe(5)
  })

  it('has unique ids', () => {
    expect(new Set(allItems.map((i) => i.id)).size).toBe(allItems.length)
  })

  it.each(all.map((i) => [i.id, i] as const))('%s is valid', (_, item) => {
    const chapter = chapterById.get(item.chapter_id)
    const mistake = mistakeById.get(item.mistake_type_id)
    expect(chapter).toBeDefined()
    expect(mistake?.subject_id).toBe(chapter?.subject_id)

    // Same rules as the admin form, and the form would save the item unchanged.
    const result = validateItem(itemToDraft(item))
    expect(result.ok ? null : result.errors).toBeNull()
    if (!result.ok) return
    expect(item).toMatchObject(result.data)

    const subject = slugOf(item)
    if (item.item_type === 'order_error') {
      expect(check(item, item.correct_order, subject).correct).toBe(true)
      return
    }
    // The right fix passes, every wrong fix option fails.
    expect(check(item, item.correct_segment, subject).correct).toBe(true)
    for (const a of item.accepted_answers)
      expect(check(item, a, subject).correct, a).toBe(true)
    for (const o of item.fix_options!.slice(1))
      expect(check(item, o, subject).correct, o).toBe(false)
    if (item.final_answer)
      expect(checkFinal(item, item.final_answer, subject).correct).toBe(true)

    if (item.check_method === 'math') {
      expect(recomputed[item.id], 'add a recomputation').toBeDefined()
      expect(mathEqual(recomputed[item.id], item.final_answer)).toBe(true)
      for (const o of item.fix_options!.slice(1))
        expect(mathEqual(o, item.correct_segment), o).toBe(false)
    }
  })
})

describe('question bank (T-49)', () => {
  it('has at least 20 questions in every chapter', () => {
    const count = new Map<string, number>()
    for (const i of bankItems)
      count.set(i.chapter_id, (count.get(i.chapter_id) ?? 0) + 1)
    const few = chapters.filter((c) => (count.get(c.id) ?? 0) < 20)
    expect(few.map((c) => `${c.id}: ${count.get(c.id) ?? 0}`)).toEqual([])
  })

  it('has no broken question', () => {
    const broken = bankItems.flatMap((i) => {
      const problems = problemsOf(i)
      return problems.length ? [`${i.id}: ${problems.join('; ')}`] : []
    })
    expect(broken).toEqual([])
  })

  it('starts every language chapter with questions that show a text', () => {
    const missing = chapters.filter((c) => {
      if (!c.subject_id.includes('bahasa')) return false
      const easy = bankItems.filter(
        (i) => i.chapter_id === c.id && i.difficulty === 1,
      )
      return easy.filter((i) => i.prompt.includes('\n')).length < 6
    })
    expect(missing.map((c) => c.id)).toEqual([])
  })

  it('never asks the same question twice', () => {
    const seen = new Map<string, string>()
    const twice: string[] = []
    for (const i of allItems) {
      const key = JSON.stringify([i.prompt, [...i.segments].sort()])
      if (seen.has(key)) twice.push(`${i.id} = ${seen.get(key)}`)
      seen.set(key, i.id)
    }
    expect(twice).toEqual([])
  })
})

describe('supabase/bank/*.sql', () => {
  it('is up to date (run `npm run seed`)', () => {
    const files = import.meta.glob<string>('../../supabase/bank/*.sql', {
      query: '?raw',
      import: 'default',
      eager: true,
    })
    const onDisk = new Map(
      Object.entries(files).map(([p, sql]) => [p.split('/').pop()!, sql]),
    )
    const built = buildBankSql()
    expect([...onDisk.keys()].sort()).toEqual([...built.keys()].sort())
    for (const [name, sql] of built) expect(onDisk.get(name) === sql).toBe(true)
  })
})

describe('supabase/seed.sql', () => {
  it('is up to date (run `npm run seed`)', () => {
    expect(seedSql).toBe(buildSeedSql())
  })
})
