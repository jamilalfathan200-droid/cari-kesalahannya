import { orderMatch } from '@/lib/check'
import type { Item } from '@/types/domain'
import { md5 } from './ids'

// Simulasi Ujian (PRD F-15): one answer per question, no hints, a clock.
// The running exam lives in this tab's storage, so a reload does not lose it.

/** Tap types: the chosen part's index. Multiple choice: the chosen text. Order: the arrangement. */
export type ExamAnswer = number | string | number[]

export type Exam = {
  userId: string
  title: string
  ids: string[]
  startedAt: number
  endsAt: number
  index: number
  answers: Record<string, ExamAnswer>
  finishedAt: number | null
}

export const EXAM_SIZES = [10, 20, 30]
/** Under this share right, a chapter counts as weak. */
export const PASS = 0.7

export const examMinutes = (questions: number) => Math.ceil(questions * 1.5)

function shuffled<T>(list: T[], random: () => number) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** n random questions, spread evenly over the chapters, chapters together in the given order. */
export function pickQuestions<T extends { chapter_id: string }>(
  pool: T[],
  chapterIds: string[],
  n: number,
  random = Math.random,
): T[] {
  const piles = new Map(
    chapterIds.map((id) => [
      id,
      shuffled(
        pool.filter((i) => i.chapter_id === id),
        random,
      ),
    ]),
  )
  const turns = shuffled(chapterIds, random)
  const picked: T[] = []
  while (picked.length < n) {
    const before = picked.length
    for (const id of turns) {
      const next = picked.length < n && piles.get(id)!.pop()
      if (next) picked.push(next)
    }
    if (picked.length === before) break
  }
  return chapterIds.flatMap((id) => picked.filter((i) => i.chapter_id === id))
}

/** Answer choices in a fixed order per question, so they stay put when the student comes back to it. */
export const examOptions = (item: Pick<Item, 'id' | 'fix_options'>) =>
  [...(item.fix_options ?? [])].sort((a, b) =>
    md5(item.id + a).localeCompare(md5(item.id + b)),
  )

export function isRight(item: Item, answer: ExamAnswer | undefined): boolean {
  if (answer === undefined) return false
  if (item.item_type === 'multiple_choice')
    return answer === item.correct_segment
  if (item.item_type === 'order_error')
    return orderMatch(answer, item.correct_order)
  return answer === item.wrong_index
}

export function gradeExam(items: Item[], answers: Exam['answers']) {
  const chapters = new Map<string, { right: number; total: number }>()
  let right = 0
  for (const item of items) {
    const ok = isRight(item, answers[item.id])
    if (ok) right++
    const c = chapters.get(item.chapter_id) ?? { right: 0, total: 0 }
    chapters.set(item.chapter_id, {
      right: c.right + Number(ok),
      total: c.total + 1,
    })
  }
  return {
    right,
    total: items.length,
    score: items.length ? Math.round((right / items.length) * 100) : 0,
    /** Weakest chapter first. */
    chapters: [...chapters]
      .map(([chapter_id, c]) => ({ chapter_id, ...c }))
      .sort((a, b) => a.right / a.total - b.right / b.total),
  }
}

export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const KEY = 'carikes.ujian'

export function loadExam(userId: string): Exam | null {
  try {
    const e = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Exam | null
    return e && e.userId === userId && Array.isArray(e.ids) ? e : null
  } catch {
    return null
  }
}

export function storeExam(exam: Exam | null) {
  try {
    if (exam) sessionStorage.setItem(KEY, JSON.stringify(exam))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the exam still runs until the page is closed.
  }
}
