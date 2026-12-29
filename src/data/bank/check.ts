import { check, mathEqual } from '@/lib/check'
import { itemToDraft, validateItem } from '@/lib/schemas/item'
import { chapters } from '../chapters'
import { mistakeTypes } from '../mistake-types'
import type { BankItem } from './build'

const text = (i: BankItem) => [
  i.prompt,
  ...i.segments,
  ...(i.fix_options ?? []),
  i.final_answer ?? '',
  i.hint_1,
  i.hint_2,
  i.explanation,
]

// Case stays: "Bb" and "BB" are different answers.
const plain = (s: string) => s.replace(/\s+/g, ' ').trim()

// "Tema puisi itu", "The text is a": only makes sense with the text on screen.
const NEEDS_TEXT =
  /\b(teks|cerita|cerpen|puisi|pantun|larik|berita|artikel|paragraf|kutipan|kalimat|percakapan|dialog|drama|anekdot|surat|laporan|poster|buku|opini|kisah|resep) (itu|ini|tersebut|berikut|di atas)\b|\b(judul|dalam) (bab|cerita,)|\b(the|this) (text|story|passage|poem|dialogue|poster|news|sentence) (is|was|shows|wants|tells|makes|uses|means)\b|\bin the (text|story|passage|poem)\b/i

/** Every problem of one bank item, empty when it is ready for students. */
export function problemsOf(i: BankItem): string[] {
  const out: string[] = []
  const chapter = chapters.find((c) => c.id === i.chapter_id)
  const mistake = mistakeTypes.find((m) => m.id === i.mistake_type_id)
  if (!chapter) return ['unknown chapter']
  if (mistake?.subject_id !== chapter.subject_id)
    out.push(`mistake type ${i.mistake_type_id}`)
  const valid = validateItem(itemToDraft(i))
  if (!valid.ok) out.push(JSON.stringify(valid.errors))
  if (text(i).some((s) => /undefined|NaN|Infinity|\[object|[—–]| ~ /.test(s)))
    out.push('stray characters')
  // Two dollar signs would turn the words between them into a formula.
  if (i.item_type !== 'code_error' && text(i).some((s) => s.includes('$')))
    out.push('dollar sign')
  if (new Set(i.segments).size !== i.segments.length)
    out.push('repeated segment')
  // A line above the question holds the text; a passage is its own text.
  if (
    /bahasa/.test(chapter.subject_id) &&
    (i.item_type === 'multiple_choice' || i.prompt.includes('menulis tiga')) &&
    !i.prompt.includes('\n') &&
    i.segments.some((s) => NEEDS_TEXT.test(s.replace(/"[^"]*"/g, '')))
  )
    out.push('asks about a text that is not shown')
  if (i.item_type === 'order_error') return out

  const slug = chapter.subject_id.slice(4) as never
  const wrong = i.segments[i.wrong_index ?? 0]
  const [right, ...others] = i.fix_options!
  if (!check(i, right, slug).correct) out.push('right answer not accepted')
  for (const o of [...others, wrong]) {
    if (check(i, o, slug).correct) out.push(`also correct: ${o}`)
    if (plain(o) === plain(right)) out.push(`same as the right answer: ${o}`)
  }
  if (others.some((o) => plain(o) === plain(wrong)))
    out.push('the planted mistake is offered again')
  // "peluangnya 6/36" and "peluangnya 1/6" are both right.
  const split = (s: string) => /^(.*?)([^ ]*)$/.exec(s)!
  const [, head, tail] = split(right)
  for (const o of others) {
    const [, h, end] = split(o)
    if (h === head && mathEqual(end, tail)) out.push(`equal value: ${o}`)
  }
  // Unless the last step is the planted one, the wrong work must not end well.
  const last = i.segments[i.segments.length - 1]
  if (i.final_answer) {
    const end = last.split(' = ').pop()!.replace(/^= /, '')
    if (end === i.final_answer || mathEqual(end, i.final_answer))
      out.push('the wrong work still ends in the right answer')
  }
  return out
}
