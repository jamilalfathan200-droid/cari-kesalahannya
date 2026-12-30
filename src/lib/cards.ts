import type { Summary } from '@/data/materi'

// Flashcards (PRD F-21), all from the chapter's summary: its terms, its formulas,
// and the recall questions written for it. materi.test.ts keeps them at 15 to 30.

export type Card = {
  id: string
  /** What to do with the front; a question speaks for itself. */
  ask?: string
  front: string
  back: string
}

export const cardsFor = (summary: Summary): Card[] =>
  [
    ...summary.sections.flatMap((s) =>
      s.points.flatMap((p) =>
        p.name ? [{ ask: 'Jelaskan', front: p.name, back: p.text }] : [],
      ),
    ),
    ...summary.formulas.map((f) => ({
      ask: 'Sebutkan rumus atau aturannya',
      front: f.name,
      back: f.text,
    })),
    ...summary.questions.map((q) => ({ front: q.question, back: q.answer })),
  ].map((c, i) => ({ id: String(i), ...c }))
