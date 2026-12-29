import type { Summary } from '@/data/materi'
import type { Item } from '@/types/domain'

// Flashcards (PRD F-21): the formulas of the summary, plus the sentences of the
// approved questions with the corrected words left out.

export type Card = { id: string; front: string; back: string; note?: string }

const MAX_CARDS = 20

/** The words that differ between the wrong and the right sentence, with what stands around them. */
export function blankOut(wrong: string, right: string) {
  const w = wrong.split(' ')
  const r = right.split(' ')
  let start = 0
  while (start < r.length && start < w.length && r[start] === w[start]) start++
  let end = 0
  while (
    end < r.length - start &&
    end < w.length - start &&
    r[r.length - 1 - end] === w[w.length - 1 - end]
  )
    end++
  const answer = r.slice(start, r.length - end).join(' ')
  const before = r.slice(0, start).join(' ')
  const after = r.slice(r.length - end).join(' ')
  // Without a sentence in front there is no question to answer.
  if (!answer || start < 2) return null
  const stop = /[.,;:?!]$/.exec(answer)?.[0] ?? ''
  return {
    front: [before, `____${stop}`, after].filter(Boolean).join(' '),
    back: stop ? answer.slice(0, -1) : answer,
  }
}

/** Bank multiple choice quotes the wrong sentence: Seorang siswa menulis: “...” */
const QUOTED = /^Seorang siswa menulis: “(.+)” (?:Kalimat|Pernyataan) mana/

function cardOf(item: Item): Card | null {
  // A text to read first does not fit on a card.
  if (item.prompt.includes('\n') || !item.correct_segment) return null
  // Spelling and grammar need the wrong words to make sense; a blank hides them.
  if (/^mt-bahasa-.*(?<!-other)$/.test(item.mistake_type_id)) return null
  const wrong =
    item.item_type === 'multiple_choice'
      ? QUOTED.exec(item.prompt)?.[1]
      : item.item_type === 'sentence_error' && item.wrong_index !== null
        ? item.segments[item.wrong_index]
        : undefined
  if (!wrong || wrong.includes('$')) return null
  const blank = blankOut(wrong, item.correct_segment)
  return blank && { id: item.id, ...blank, note: item.explanation }
}

export function cardsFor(summary: Summary | null, items: Item[]): Card[] {
  const formulas = (summary?.formulas ?? []).map((f, i) => ({
    id: `rumus-${i}`,
    front: f.name,
    back: f.text,
  }))
  const facts = items.flatMap((i) => cardOf(i) ?? [])
  return [...formulas, ...facts].slice(0, MAX_CARDS)
}
