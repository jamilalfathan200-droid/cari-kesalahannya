import { check, type CheckableItem } from '@/lib/check'
import type { Item, ItemType, PlayableItem, SubjectSlug } from '@/types/domain'
import { chapters } from './chapters'
import { items } from './items'
import { mistakeTypes } from './mistake-types'
import { subjects } from './subjects'

// Prototype stand-ins for the AI Edge Functions (TECH-PLAN §5): read-photo,
// check-work, check-step and stepping-stones. Nothing here looks at the photo.
// The "reading" is each subject's example item, so the flow can be clicked
// through. T-25, T-26 and T-29 replace this file with real calls.

/** "contoh" (matematika) or "contoh-<subject slug>"; the prototype's session and set ids. */
export function sampleSubject(id: string | undefined): SubjectSlug | null {
  if (id === 'contoh') return 'matematika'
  const slug = id?.startsWith('contoh-') ? id.slice('contoh-'.length) : null
  return subjects.find((s) => s.slug === slug)?.slug ?? null
}

function sourceItem(slug: SubjectSlug): Item {
  // The elective has no example item of its own; Matematika's stands in.
  const subjectId = `sub-${slug === 'matematika-lanjut' ? 'matematika' : slug}`
  const chapterIds = new Set(
    chapters.filter((c) => c.subject_id === subjectId).map((c) => c.id),
  )
  const item = items.find((i) => chapterIds.has(i.chapter_id))
  if (!item) throw new Error(`No example item for ${slug}`)
  return item
}

/** First wrong segment: the stored index, or the first place the order goes wrong. */
function wrongIndexOf(item: Item) {
  if (item.wrong_index !== null) return item.wrong_index
  const at = item.correct_order?.findIndex((v, i) => v !== i) ?? -1
  return Math.max(0, at)
}

function correctSegmentOf(item: Item) {
  if (item.correct_segment) return item.correct_segment
  const order = item.correct_order ?? []
  return item.segments[order[wrongIndexOf(item)]] ?? ''
}

// Photo segments are lines of work, so order and choice items read as steps or sentences.
const photoTypes: Record<ItemType, ItemType> = {
  step_error: 'step_error',
  sentence_error: 'sentence_error',
  code_error: 'code_error',
  order_error: 'step_error',
  multiple_choice: 'sentence_error',
}

export type FakeReading = {
  question: string
  segments: string[]
  /** Decides the card label: Langkah, Kalimat or Baris. */
  itemType: ItemType
}

/** read-photo: what the AI "read" from the photo. */
export function fakeReadPhoto(slug: SubjectSlug): FakeReading {
  const item = sourceItem(slug)
  return {
    question: item.prompt,
    segments: [...item.segments],
    itemType: photoTypes[item.item_type],
  }
}

// Hint 3 explains the rule with a different small example (TECH-PLAN §6 check-work).
const hint3: Partial<Record<SubjectSlug, string>> = {
  matematika:
    'Saat suku pindah ruas, tandanya berubah. Contoh lain: y + 7 = 10 menjadi y = 10 - 7.',
  'bahasa-inggris':
    'Untuk he, she, atau it dalam simple present, kata kerja ditambah -s atau -es. Contoh lain: "He play football" menjadi "He plays football".',
}

export type FakeCheck = {
  allCorrect: boolean
  index: number
  hints: [string, string, string]
  needsReview: boolean
  mistakeLabel: string
  finalAnswer: string | null
}

function fixItem(item: Item): CheckableItem {
  return {
    check_method: item.check_method === 'math' ? 'math' : 'accepted_list',
    correct_segment: correctSegmentOf(item),
    accepted_answers: item.accepted_answers,
    correct_order: null,
    final_answer: item.final_answer,
  }
}

/** check-work: finds the planted mistake; if the student already fixed it while confirming, all is correct. */
export function fakeCheckWork(
  slug: SubjectSlug,
  segments: string[],
): FakeCheck {
  const item = sourceItem(slug)
  const index = Math.min(wrongIndexOf(item), segments.length - 1)
  const mistake = mistakeTypes.find((m) => m.id === item.mistake_type_id)
  return {
    allCorrect: check(fixItem(item), segments[index], slug).correct,
    index,
    hints: [
      item.hint_1,
      item.hint_2,
      hint3[slug] ?? mistake?.hint_rule ?? item.explanation,
    ],
    // Long physics calculations stand in for "AI unsure" (confidence < 0.7).
    needsReview: slug === 'fisika',
    mistakeLabel: mistake?.label_id ?? 'Kesalahan lain',
    finalAnswer: item.final_answer,
  }
}

/** check-step: the typed fix, checked locally like the real function does before calling AI. */
export function fakeCheckStep(slug: SubjectSlug, answer: string) {
  return check(fixItem(sourceItem(slug)), answer, slug).correct
}

type StepFields = Pick<
  PlayableItem,
  | 'item_type'
  | 'check_method'
  | 'prompt'
  | 'segments'
  | 'hint_1'
  | 'explanation'
> &
  Partial<PlayableItem>

const step = (fields: StepFields): PlayableItem => ({
  id: null,
  mistake_type_id: null,
  wrong_index: null,
  correct_segment: null,
  accepted_answers: [],
  fix_options: null,
  correct_order: null,
  final_answer: null,
  // Stepping stones carry one hint (TECH-PLAN §6), shown after the 1st wrong tap.
  hint_2: fields.hint_1,
  ...fields,
})

export type FakeStairs = {
  subject: SubjectSlug
  steps: PlayableItem[]
  /** The original problem, used when the link does not say where to go back. */
  origin: string
}

// PRD 6, F-06: the first step is an everyday story without x; the last one is
// close to the original 2x + 5 = 13. English practises he/she/it + verb-s.
const stairs: Partial<Record<SubjectSlug, FakeStairs>> = {
  matematika: {
    subject: 'matematika',
    origin: '/latihan/ch-matematika-8-3',
    steps: [
      step({
        item_type: 'multiple_choice',
        check_method: 'choice',
        prompt:
          'Uang jajan Dina ditambah Rp5.000 oleh ibunya, sekarang jadi Rp13.000. Dina menulis: "Uang jajanku mula-mula 13.000 + 5.000." Mana yang benar?',
        segments: ['Uang jajanku mula-mula 13.000 + 5.000.'],
        correct_segment: 'Rp8.000, dari 13.000 - 5.000',
        fix_options: [
          'Rp8.000, dari 13.000 - 5.000',
          'Rp18.000, dari 13.000 + 5.000',
          'Rp5.000, karena itu tambahannya',
        ],
        hint_1:
          'Uangnya bertambah 5.000. Untuk tahu uang sebelum ditambah, 5.000 itu harus diapakan?',
        explanation:
          'Uang mula-mula ditambah 5.000 menjadi 13.000. Untuk kembali ke uang mula-mula, kurangi lagi: 13.000 - 5.000 = 8.000.',
      }),
      step({
        item_type: 'step_error',
        check_method: 'math',
        prompt: 'Tentukan nilai x dari x + 5 = 13.',
        segments: ['x = 13 + 5', 'x = 18'],
        wrong_index: 0,
        correct_segment: 'x = 13 - 5',
        accepted_answers: ['x = 8'],
        fix_options: ['x = 13 - 5', 'x = 5 - 13', 'x = 13 : 5'],
        final_answer: '8',
        hint_1:
          'Sama seperti uang jajan Dina: +5 pindah ke ruas kanan. Tandanya jadi apa?',
        explanation: '+5 pindah ke ruas kanan menjadi -5, jadi x = 13 - 5 = 8.',
      }),
      step({
        item_type: 'step_error',
        check_method: 'math',
        prompt: 'Tentukan nilai x dari 3x + 4 = 19.',
        segments: ['3x = 19 + 4', '3x = 23', 'x = 23 : 3'],
        wrong_index: 0,
        correct_segment: '3x = 19 - 4',
        accepted_answers: ['3x = 15'],
        fix_options: ['3x = 19 - 4', '3x = 4 - 19', 'x = 19 - 4'],
        final_answer: '5',
        hint_1: 'Coba cek lagi langkah ke-1: +4 pindah ruas.',
        explanation:
          '+4 pindah ke ruas kanan menjadi -4, jadi 3x = 19 - 4 = 15. Lalu x = 15 : 3 = 5.',
      }),
    ],
  },
  'bahasa-inggris': {
    subject: 'bahasa-inggris',
    origin: '/latihan/ch-bahasa-inggris-8-5',
    steps: [
      step({
        item_type: 'sentence_error',
        check_method: 'accepted_list',
        prompt: 'Ada satu kalimat yang salah.',
        segments: ['I eat rice.', 'He eat rice.', 'They eat rice.'],
        wrong_index: 1,
        correct_segment: 'He eats rice.',
        accepted_answers: ['eats'],
        fix_options: ['He eats rice.', 'He eating rice.', 'He are eat rice.'],
        hint_1:
          'Untuk he, she, dan it, kata kerjanya mendapat tambahan huruf apa?',
        explanation:
          'Dalam simple present, subjek he, she, atau it memakai kata kerja ber-s: He eats rice.',
      }),
      step({
        item_type: 'sentence_error',
        check_method: 'accepted_list',
        prompt: 'Ada satu kalimat yang salah.',
        segments: [
          'My brother plays football.',
          'She watch TV every night.',
          'We like music.',
        ],
        wrong_index: 1,
        correct_segment: 'She watches TV every night.',
        accepted_answers: ['watches'],
        fix_options: [
          'She watches TV every night.',
          'She watchs TV every night.',
          'She watching TV every night.',
        ],
        hint_1: 'Kata kerja yang berakhiran -ch mendapat -es untuk she.',
        explanation: 'Watch berakhiran -ch, jadi untuk she menjadi watches.',
      }),
    ],
  },
}

/** stepping-stones: the set for an id. `borrowed` = this subject has no sample yet, so Matematika stands in. */
export function fakeStairs(
  setId: string | undefined,
): { set: FakeStairs; borrowed: boolean } | null {
  const slug = sampleSubject(setId)
  if (!slug) return null
  const own = stairs[slug]
  return own
    ? { set: own, borrowed: false }
    : { set: stairs.matematika!, borrowed: true }
}
