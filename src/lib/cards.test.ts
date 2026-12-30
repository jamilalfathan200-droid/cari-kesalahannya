import { expect, test } from 'vitest'
import { parseSummaries } from '@/data/materi'
import { cardsFor } from './cards'

test('terms, formulas and questions become cards; points without a term do not', () => {
  const summary = parseSummaries(
    `# ch-x
* Bagian
+ Paragraf.
~ Rusuk :: garis pertemuan dua sisi
~ Poin biasa.
- Ringkas.
= Luas :: $p \\times l$
& Berapa rusuk kubus? :: 12`,
  ).get('ch-x')!
  expect(summary.sections).toEqual([
    {
      title: 'Bagian',
      text: ['Paragraf.'],
      points: [
        { name: 'Rusuk', text: 'garis pertemuan dua sisi' },
        { text: 'Poin biasa.' },
      ],
    },
  ])
  expect(cardsFor(summary).map((c) => [c.front, c.back])).toEqual([
    ['Rusuk', 'garis pertemuan dua sisi'],
    ['Luas', '$p \\times l$'],
    ['Berapa rusuk kubus?', '12'],
  ])
})
