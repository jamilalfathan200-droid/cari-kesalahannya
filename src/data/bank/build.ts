import { mathEqual } from '@/lib/check'
import type { ItemContent } from '@/lib/schemas/item'
import type { SubjectSlug } from '@/types/domain'
import { chapters } from '../chapters'

// The question bank: at least 20 items for every chapter (T-49). Never import
// this from the app: students load items from the database, one chapter at a time.
//
// facts/<subject>.txt holds one item per line under a "# <chapter id>" heading.
// Fields are split by " ~ ". {right|planted|other|other} marks the planted
// mistake: the student sees "planted", then picks "right" among right/other/other.
//   sentence {..} ~ hint ~ explanation                    a student's statement, or three notes
//   prompt ~ sentence {..} ~ hint ~ explanation           the same after a text or a case;
//                                                         " // " starts a new line: "Baca puisi ini. // line // line"
//   [prompt ~] a || b {..} || c ~ hint ~ explanation      find the wrong sentence
//   $ prompt ~ line||line {..} ~ hint ~ explanation       find the wrong line of code
//   @ prompt ~ a >> b >> c ~ hint ~ explanation           put in order (written in the right order)
// A line may start with [code] to name its mistake type. Append new lines at
// the end of a chapter: the line number is the item's id.
//
// calc/<subject>.ts holds templates for calculations: the numbers and the
// answers are computed, not typed.

export type BankItem = ItemContent & { id: string }

const chapterById = new Map(chapters.map((c) => [c.id, c]))

function slugOf(chapterId: string): SubjectSlug {
  const c = chapterById.get(chapterId)
  if (!c) throw new Error(`unknown chapter ${chapterId}`)
  return c.subject_id.slice(4) as SubjectSlug
}

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  h ^= h >>> 15
  return h >>> 0
}

const NAMES = 'Rani Bima Sari Dimas Wulan Fajar Nisa Raka Tari Galih'.split(' ')

const difficultyAt = (i: number, total: number) =>
  (1 + Math.min(2, Math.floor((i * 3) / total))) as 1 | 2 | 3

const base = {
  wrong_index: null,
  correct_segment: null,
  accepted_answers: [],
  fix_options: null,
  correct_order: null,
  final_answer: null,
} satisfies Partial<ItemContent>

const BRACES = /\{([^{}]*\|[^{}]*)\}/

/** The four versions of a text with one {right|planted|other|other} group. */
function versions(text: string, where: string, code = false) {
  const match = BRACES.exec(text)
  const parts = match?.[1].split('|') ?? []
  if (!match || parts.length !== 4)
    throw new Error(`${where}: needs one {a|b|c|d}: ${text}`)
  const all = parts.map((p) => {
    const s = text.replace(BRACES, () => p)
    return code
      ? s
      : s
          .replace(/ {2,}/g, ' ')
          .replace(/ ([.,?!])/g, '$1')
          .trim()
  })
  return { all, planted: parts[1].trim() }
}

type Fact = {
  id: string
  chapterId: string
  kind: 'fact' | 'passage' | 'code' | 'order'
  prompt: string | null
  body: string
  hint: string
  why: string
  mistake: string
}

function parseFacts(text: string): Fact[] {
  const facts: Fact[] = []
  let chapterId = ''
  let n = 0
  for (const raw of text.split('\n')) {
    let line = raw.trimEnd()
    if (!line) continue
    if (line.startsWith('# ')) {
      chapterId = line.slice(2).trim()
      n = 0
      continue
    }
    n++
    const id = `bank-${chapterId.slice(3)}-${n}`
    const slug = slugOf(chapterId)
    let mistake = 'other'
    const tag = /^\[(\w+)\] ?/.exec(line)
    if (tag) {
      mistake = tag[1]
      line = line.slice(tag[0].length)
    }
    const mark = /^[@$] /.exec(line)?.[0].trim()
    const fields = (mark ? line.slice(2) : line).split(' ~ ')
    if (fields.length !== 4 && (mark || fields.length !== 3))
      throw new Error(`${id}: wrong number of fields: ${line}`)
    const [why, hint, body, prompt] = fields.reverse()
    facts.push({
      id,
      chapterId,
      kind:
        mark === '@'
          ? 'order'
          : mark === '$'
            ? 'code'
            : body.includes('||')
              ? 'passage'
              : 'fact',
      prompt: prompt ?? null,
      body,
      hint,
      why,
      mistake: `mt-${slug}-${mistake}`,
    })
  }
  return facts
}

function orderItem(f: Fact) {
  const right = f.body.split('>>').map((s) => s.trim())
  // Shuffled the same way every time, and never into the right order.
  let shown = right.map((_, i) => i)
  for (let salt = 0; shown.every((v, i) => v === i); salt++)
    shown = [...shown].sort(
      (a, b) => hash(`${f.id}${salt}${a}`) - hash(`${f.id}${salt}${b}`),
    )
  return {
    item_type: 'order_error' as const,
    check_method: 'order' as const,
    prompt: f.prompt!,
    segments: shown.map((i) => right[i]),
    correct_order: right.map((_, i) => shown.indexOf(i)),
    hint_1: `Mulai dari yang paling awal. Ada ${right.length} kartu: mana yang harus terjadi sebelum yang lain?`,
  }
}

const passagePrompt: Partial<Record<SubjectSlug, string>> = {
  'bahasa-indonesia': 'Baca teks ini. Ada satu kalimat yang salah.',
  'bahasa-inggris': 'Baca teks ini. Ada satu kalimat yang salah.',
}

const isLanguage = (slug: SubjectSlug) => slug.startsWith('bahasa-')

function choiceOf(all: string[]) {
  const [right, , a, b] = all
  return {
    check_method: 'choice' as const,
    correct_segment: right,
    fix_options: [right, a, b],
  }
}

function factItem(
  f: Fact,
  i: number,
  notes: string[],
): Omit<ItemContent, 'chapter_id' | 'difficulty'> {
  const slug = slugOf(f.chapterId)
  const common = {
    ...base,
    mistake_type_id: f.mistake,
    hint_2: f.hint,
    explanation: f.why,
  }
  if (f.kind === 'order') return { ...common, ...orderItem(f) }

  if (f.kind === 'code' || f.kind === 'passage') {
    const code = f.kind === 'code'
    const segments = f.body
      .split('||')
      .map((s) => (code ? s.trimEnd() : s.trim()))
    // "Baca catatan tentang Turing." is the instruction, not a sentence to judge.
    const read = !code && /^Baca [^{]*$/.test(segments[0]) && segments.shift()
    const wrong = segments.findIndex((s) => BRACES.test(s))
    if (wrong < 0) throw new Error(`${f.id}: no planted mistake`)
    const { all } = versions(segments[wrong], f.id, code)
    segments[wrong] = all[1]
    return {
      ...common,
      ...choiceOf(all),
      item_type: code ? 'code_error' : 'sentence_error',
      prompt: read
        ? `${read} Ada satu kalimat yang salah.`
        : (f.prompt ?? passagePrompt[slug] ?? 'Ada satu kalimat yang salah.'),
      segments,
      wrong_index: wrong,
      hint_1: `Coba cek lagi ${code ? 'baris' : 'kalimat'} ke-${wrong + 1}.`,
    }
  }

  const { all, planted } = versions(f.body, f.id)
  const h = hash(f.id)
  // Every other plain statement becomes three notes, one of them wrong. Not in
  // the languages: loose notes look like a question whose text is missing.
  const others = notes.filter((s) => s !== all[0])
  if (
    f.prompt === null &&
    i % 2 === 1 &&
    others.length >= 6 &&
    !isLanguage(slug)
  ) {
    const wrong = h % 3
    const segments = [
      others[h % others.length],
      others[(h + 1 + (h % 4)) % others.length],
    ]
    segments.splice(wrong, 0, all[1])
    const name = NAMES[h % NAMES.length]
    return {
      ...common,
      ...choiceOf(all),
      item_type: 'sentence_error',
      prompt: `${name} menulis tiga catatan di bab “${chapterById.get(f.chapterId)!.title}”. Satu catatan salah.`,
      segments,
      wrong_index: wrong,
      hint_1: `Coba cek lagi kalimat ke-${wrong + 1}.`,
    }
  }
  return {
    ...common,
    ...choiceOf(all),
    item_type: 'multiple_choice',
    prompt: `${f.prompt ? `${f.prompt.replaceAll(' // ', '\n')}\n` : ''}Seorang siswa menulis: “${all[1]}” ${slug === 'bahasa-inggris' ? 'Kalimat' : 'Pernyataan'} mana yang benar?`,
    segments: [all[1]],
    hint_1:
      planted.length > 1 && planted.length <= 60
        ? `Perhatikan bagian “${planted}” pada kalimat siswa itu.`
        : 'Baca ulang kalimat siswa itu pelan-pelan. Ada satu bagian yang keliru.',
  }
}

export function buildFacts(text: string): BankItem[] {
  const facts = parseFacts(text)
  const byChapter = new Map<string, Fact[]>()
  for (const f of facts)
    byChapter.set(f.chapterId, [...(byChapter.get(f.chapterId) ?? []), f])
  return [...byChapter].flatMap(([chapterId, list]) => {
    const notes = list
      .filter((f) => f.kind === 'fact' && f.prompt === null)
      .map((f) => versions(f.body, f.id).all[0])
    // A practice starts with the easy items: in the languages, those with a text.
    const hasText = (f: Fact) => f.kind === 'fact' && f.prompt !== null
    const ranked = isLanguage(slugOf(chapterId))
      ? [...list.filter(hasText), ...list.filter((f) => !hasText(f))]
      : list
    return list.map((f, i) => ({
      id: f.id,
      chapter_id: chapterId,
      difficulty: difficultyAt(ranked.indexOf(f), list.length),
      ...factItem(f, i, notes),
    }))
  })
}

/** Number in Indonesian style, without floating point dust: 1.234,5. */
export const num = (x: number) =>
  Number(x.toPrecision(10)).toLocaleString('id-ID', {
    maximumFractionDigits: 6,
  })

/** Template tag: numbers are written in Indonesian style, text stays as it is. */
export const f = (s: TemplateStringsArray, ...v: (string | number)[]) =>
  s.reduce(
    (out, part, i) =>
      out +
      (typeof v[i - 1] === 'number' ? num(v[i - 1] as number) : v[i - 1]) +
      part,
  )

/** One worked answer. The step that starts with "*" is the planted mistake. */
export type Calc = {
  q: string
  s: string[]
  /** [right, other, other] versions of the planted step. */
  o: [string, string, string]
  final?: string
  h: string
  e: string
  m?: string
}

/** One kind of problem with different numbers. */
export type Template = Calc[]

export const t = <R extends [unknown, ...unknown[]]>(
  rows: R[],
  make: (...row: R) => Calc,
): Template => rows.map((row) => make(...row))

export function buildCalc(book: Record<string, Template[]>): BankItem[] {
  return Object.entries(book).flatMap(([key, templates]) => {
    const chapterId = `ch-${key}`
    const slug = slugOf(chapterId)
    // Templates run from easy to hard.
    const list = templates.flatMap((tpl, k) =>
      tpl.map((calc, r) => ({ r, k, calc })),
    )
    return list.map(({ r, k, calc }): BankItem => {
      const wrong = calc.s.findIndex((s) => s.startsWith('*'))
      const id = `calc-${key}-${k + 1}-${r + 1}`
      if (wrong < 0) throw new Error(`${id}: no planted mistake`)
      const segments = calc.s.map((s, i) => (i === wrong ? s.slice(1) : s))
      const [right, a, b] = calc.o
      const exact =
        mathEqual(right, right) &&
        [a, b, segments[wrong]].every((x) => !mathEqual(x, right)) &&
        (calc.final === undefined || mathEqual(calc.final, calc.final))
      return {
        ...base,
        id,
        chapter_id: chapterId,
        item_type: 'step_error',
        check_method: exact ? 'math' : 'choice',
        difficulty: difficultyAt(k, templates.length),
        prompt: calc.q,
        segments,
        wrong_index: wrong,
        correct_segment: right,
        fix_options: [right, a, b],
        final_answer: calc.final ?? null,
        mistake_type_id: `mt-${slug}-${calc.m ?? 'other'}`,
        hint_1: `Coba cek lagi langkah ke-${wrong + 1}.`,
        hint_2: calc.h,
        explanation: calc.e,
      }
    })
  })
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** Exponent as superscript digits: 2 -> ², -3 -> ⁻³. */
export const sup = (n: number) =>
  (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map((d) => SUP[+d]).join('')

export const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b)
/** Fraction in lowest terms: frac(6, 8) -> 3/4. */
export const frac = (a: number, b: number) => {
  const g = gcd(a, b) * Math.sign(b)
  return b / g === 1 ? `${a / g}` : `${a / g}/${b / g}`
}
/** "12/40 = 3/10", or just "3/10" when it cannot be simplified. */
export const fracEq = (a: number, b: number) =>
  frac(a, b) === `${a}/${b}` ? frac(a, b) : `${a}/${b} = ${frac(a, b)}`
