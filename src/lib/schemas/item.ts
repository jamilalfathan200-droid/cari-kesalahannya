import type { CheckMethod, Item, ItemType } from '../../types/domain.ts'

// Item rules from docs/TECH-PLAN.md §2.2, for the admin form (T-10) and later
// the AI drafts (T-26). Checked by hand: the rules are mostly about how fields
// relate to each other, which a schema library would not shorten.

export const checkMethodsFor: Record<ItemType, CheckMethod[]> = {
  step_error: ['math', 'accepted_list', 'choice'],
  sentence_error: ['accepted_list', 'choice'],
  code_error: ['accepted_list', 'choice'],
  order_error: ['order'],
  multiple_choice: ['choice'],
}

/** What the admin form edits: Item fields in form-friendly shapes. */
export type ItemDraft = {
  chapter_id: string
  item_type: ItemType
  check_method: CheckMethod
  difficulty: Item['difficulty']
  prompt: string
  /** Tap types: the cards. Order: the shown (wrong) order. Multiple choice: one card, the wrong statement. */
  segments: string[]
  wrong_index: number | null
  correct_segment: string
  /** The two other fix options; the correct one is always correct_segment. */
  wrong_options: [string, string]
  /** One accepted answer per line. */
  accepted_answers: string
  /** Indices into segments, in the right order. */
  correct_order: number[]
  final_answer: string
  mistake_type_id: string
  hint_1: string
  hint_2: string
  explanation: string
}

export type ItemField = keyof ItemDraft

export type ItemContent = Pick<
  Item,
  | 'chapter_id'
  | 'item_type'
  | 'check_method'
  | 'difficulty'
  | 'prompt'
  | 'segments'
  | 'wrong_index'
  | 'correct_segment'
  | 'accepted_answers'
  | 'fix_options'
  | 'correct_order'
  | 'final_answer'
  | 'mistake_type_id'
  | 'hint_1'
  | 'hint_2'
  | 'explanation'
>

export const MAX_SEGMENTS = 8

export const isTapType = (t: ItemType) =>
  t === 'step_error' || t === 'sentence_error' || t === 'code_error'

export function emptyDraft(item_type: ItemType = 'step_error'): ItemDraft {
  return {
    chapter_id: '',
    item_type,
    check_method: checkMethodsFor[item_type][0],
    difficulty: 1,
    prompt: '',
    segments: item_type === 'multiple_choice' ? [''] : ['', '', ''],
    wrong_index: null,
    correct_segment: '',
    wrong_options: ['', ''],
    accepted_answers: '',
    correct_order: item_type === 'multiple_choice' ? [0] : [0, 1, 2],
    final_answer: '',
    mistake_type_id: '',
    hint_1: '',
    hint_2: '',
    explanation: '',
  }
}

export function itemToDraft(item: ItemContent): ItemDraft {
  const others = (item.fix_options ?? []).filter(
    (o) => o !== item.correct_segment,
  )
  return {
    chapter_id: item.chapter_id,
    item_type: item.item_type,
    check_method: item.check_method,
    difficulty: item.difficulty,
    prompt: item.prompt,
    segments: item.segments,
    wrong_index: item.wrong_index,
    correct_segment: item.correct_segment ?? '',
    wrong_options: [others[0] ?? '', others[1] ?? ''],
    accepted_answers: item.accepted_answers.join('\n'),
    correct_order: item.correct_order ?? item.segments.map((_, i) => i),
    final_answer: item.final_answer ?? '',
    mistake_type_id: item.mistake_type_id,
    hint_1: item.hint_1,
    hint_2: item.hint_2,
    explanation: item.explanation,
  }
}

const unitOf: Record<ItemType, string> = {
  step_error: 'langkah',
  sentence_error: 'kalimat',
  code_error: 'baris',
  order_error: 'bagian',
  multiple_choice: 'pernyataan',
}

type Errors = Partial<Record<ItemField, string>>

export function validateItem(
  d: ItemDraft,
): { ok: true; data: ItemContent } | { ok: false; errors: Errors } {
  const errors: Errors = {}
  const type = d.item_type
  const tap = isTapType(type)
  const choice = type === 'multiple_choice'
  const order = type === 'order_error'
  // Code keeps its indentation; everything else is trimmed.
  const segments = d.segments.map((s) =>
    type === 'code_error' ? s.trimEnd() : s.trim(),
  )
  const prompt = d.prompt.trim()
  const correct = d.correct_segment.trim()
  const wrongs = d.wrong_options.map((o) => o.trim())

  if (!d.chapter_id) errors.chapter_id = 'Pilih bab.'
  if (!d.mistake_type_id) errors.mistake_type_id = 'Pilih jenis kesalahan.'
  if (!checkMethodsFor[type].includes(d.check_method)) {
    errors.check_method = 'Cara periksa ini tidak cocok dengan jenis soalnya.'
  }
  if (prompt.length < 5) errors.prompt = 'Tulis soalnya, minimal 5 huruf.'
  else if (prompt.length > 500) errors.prompt = 'Soal maksimal 500 huruf.'

  const min = choice ? 1 : order ? 3 : 2
  const max = choice ? 1 : MAX_SEGMENTS
  if (choice && !segments[0]) {
    errors.segments = 'Tulis pernyataan siswa yang salah.'
  } else if (segments.length < min || segments.some((s) => !s)) {
    errors.segments = `Isi minimal ${min} ${unitOf[type]} dan jangan ada yang kosong.`
  } else if (segments.length > max) {
    errors.segments = `Maksimal ${max} ${unitOf[type]}.`
  }

  if (tap) {
    const wrong = d.wrong_index === null ? undefined : segments[d.wrong_index]
    if (wrong === undefined) {
      errors.wrong_index = `Pilih ${unitOf[type]} yang salah.`
    }
    if (!correct) errors.correct_segment = 'Tulis perbaikan yang benar.'
    else if (correct === wrong) {
      errors.correct_segment = `Perbaikan harus berbeda dari ${unitOf[type]} yang salah.`
    }
  }
  if (choice && !correct) {
    errors.correct_segment = 'Tulis pernyataan yang benar.'
  }
  if (
    (tap || choice) &&
    (wrongs.some((o) => !o) ||
      new Set([correct, ...wrongs]).size < wrongs.length + 1)
  ) {
    errors.wrong_options =
      'Isi 2 pilihan salah yang berbeda dari jawaban benar dan satu sama lain.'
  }
  if (order) {
    const n = segments.length
    const isPermutation =
      d.correct_order.length === n &&
      [...d.correct_order].sort((a, b) => a - b).every((v, i) => v === i)
    if (!isPermutation || d.correct_order.every((v, i) => v === i)) {
      errors.correct_order =
        'Susun urutan benar yang berbeda dari urutan yang ditampilkan.'
    }
  }
  if (d.final_answer.trim().length > 100) {
    errors.final_answer = 'Jawaban akhir maksimal 100 huruf.'
  }
  if (!d.hint_1.trim()) errors.hint_1 = 'Tulis petunjuk 1.'
  if (!d.hint_2.trim()) errors.hint_2 = 'Tulis petunjuk 2.'
  if (!d.explanation.trim()) errors.explanation = 'Tulis pembahasannya.'

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  const accepted = d.accepted_answers
    .split('\n')
    .map((a) => a.trim())
    .filter((a, i, all) => a && a !== correct && all.indexOf(a) === i)
  return {
    ok: true,
    data: {
      chapter_id: d.chapter_id,
      item_type: type,
      check_method: d.check_method,
      difficulty: d.difficulty,
      prompt,
      segments,
      wrong_index: tap ? d.wrong_index : null,
      correct_segment: order ? null : correct,
      accepted_answers: tap ? accepted : [],
      fix_options: order ? null : [correct, ...wrongs],
      correct_order: order ? d.correct_order : null,
      final_answer: order ? null : d.final_answer.trim() || null,
      mistake_type_id: d.mistake_type_id,
      hint_1: d.hint_1.trim(),
      hint_2: d.hint_2.trim(),
      explanation: d.explanation.trim(),
    },
  }
}
