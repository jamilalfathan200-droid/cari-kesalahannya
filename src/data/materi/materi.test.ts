import katex from 'katex'
import { describe, expect, test } from 'vitest'
import { splitMath } from '@/components/player/math-text'
import { chapters } from '@/data/chapters'
import { cardsFor } from '@/lib/cards'
import { loadSummary, parseSummaries, type Summary } from '.'

const files = import.meta.glob<string>('./*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const all = Object.entries(files).flatMap(([f, text]) =>
  [...parseSummaries(text)].map(([id, s]) => ({ f: f.slice(2), id, s })),
)

const textsOf = (s: Summary) => [
  ...s.sections.flatMap((x) => [
    x.title,
    ...x.text,
    ...x.points.flatMap((p) => [p.name ?? '', p.text]),
  ]),
  ...s.questions.flatMap((q) => [q.question, q.answer]),
  ...s.points,
  ...s.formulas.flatMap((f) => [f.name, f.text]),
  s.example.question,
  ...s.example.steps,
  s.watchOut,
]

describe('chapter summaries', () => {
  test('every chapter has one, in the file of its subject and level', () => {
    expect(all.map((x) => x.id).sort()).toEqual(
      chapters.map((c) => c.id).sort(),
    )
    for (const { f, id } of all) {
      const c = chapters.find((c) => c.id === id)!
      expect(f).toBe(`${c.subject_id.slice(4)}-${c.level.toLowerCase()}.txt`)
    }
  })

  test('each is complete', () => {
    for (const { id, s } of all) {
      expect(s.points.length, id).toBeGreaterThanOrEqual(3)
      expect(s.points.length, id).toBeLessThanOrEqual(5)
      expect(s.example.question, id).not.toBe('')
      expect(s.example.steps.length, id).toBeGreaterThan(0)
      expect(s.watchOut, id).not.toBe('')
    }
  })

  test('each explains the chapter and has 15 to 30 different cards', () => {
    const thin = all.flatMap(({ id, s }) => {
      const words = s.sections
        .flatMap((x) => [...x.text, ...x.points.map((p) => p.text)])
        .join(' ')
        .split(/\s+/).length
      const cards = cardsFor(s)
      const fronts = new Set(cards.map((c) => c.front.toLowerCase())).size
      return s.sections.length >= 4 &&
        s.sections.every((x) => x.text.length > 0) &&
        words >= 250 &&
        cards.length >= 15 &&
        cards.length <= 30 &&
        fronts === cards.length
        ? []
        : [
            `${id}: ${s.sections.length} parts, ${words} words, ${cards.length} cards, ${fronts} different`,
          ]
    })
    expect(thin).toEqual([])
  })

  test('all formulas render', () => {
    for (const { id, s } of all)
      for (const text of textsOf(s))
        for (const part of splitMath(text)) {
          if (part.math)
            expect(
              () => katex.renderToString(part.text, { throwOnError: true }),
              `${id}: ${part.text}`,
            ).not.toThrow()
          else expect(part.text, id).not.toMatch(/\\[a-z]/)
        }
  })

  test('the page can load one', async () => {
    const s = await loadSummary(chapters[0])
    expect(s?.points.length).toBeGreaterThan(0)
  })

  test('a broken file is refused', () => {
    expect(() => parseSummaries('- x')).toThrow()
    expect(() => parseSummaries('# a\n= name only')).toThrow()
    expect(() => parseSummaries('# a\n# a')).toThrow()
  })
})
