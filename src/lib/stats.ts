import type { Attempt } from '@/types/domain'

/** The three numbers on the Beranda header card. Accuracy is null until there is an attempt. */
export function summarizeAttempts(attempts: Attempt[]) {
  const done = attempts.length
  const found = attempts.filter((a) => a.found_mistake).length
  const right = attempts.filter(
    (a) => a.found_mistake && a.fix_correct && a.final_correct !== false,
  ).length
  return {
    done,
    found,
    accuracy: done ? Math.round((right / done) * 100) : null,
  }
}

/** Distinct items of one chapter the student has finished at least once ("3 dari 8 soal"). */
export function doneItemsInChapter(attempts: Attempt[], chapterId: string) {
  return new Set(
    attempts
      .filter((a) => a.chapter_id === chapterId && a.item_id)
      .map((a) => a.item_id),
  ).size
}

/** A mistake for the mistake profile and the mistake book (TECH-PLAN §3, view my_mistake_profile). */
export const isMistake = (a: Attempt) =>
  !a.found_mistake || !a.fix_correct || a.final_correct === false

/** Profil: total attempts and accuracy per subject, in first-seen order. */
export function statsBySubject(attempts: Attempt[]) {
  const groups = new Map<string, Attempt[]>()
  for (const a of attempts) {
    groups.set(a.subject_id, [...(groups.get(a.subject_id) ?? []), a])
  }
  return [...groups].map(([subject_id, list]) => ({
    subject_id,
    ...summarizeAttempts(list),
  }))
}

const DAY = 86_400_000

/** Beranda card: per subject, the 3 mistake types missed most in the last 30 days. Busiest subject first. */
export function mistakeProfile(attempts: Attempt[], now = Date.now()) {
  const counts = new Map<string, Map<string, number>>()
  for (const a of attempts) {
    if (!a.mistake_type_id || !isMistake(a)) continue
    if (now - Date.parse(a.created_at) > 30 * DAY) continue
    const bySubject = counts.get(a.subject_id) ?? new Map<string, number>()
    bySubject.set(
      a.mistake_type_id,
      (bySubject.get(a.mistake_type_id) ?? 0) + 1,
    )
    counts.set(a.subject_id, bySubject)
  }
  return [...counts]
    .map(([subject_id, types]) => ({
      subject_id,
      total: [...types.values()].reduce((s, n) => s + n, 0),
      top: [...types]
        .map(([mistake_type_id, count]) => ({ mistake_type_id, count }))
        .sort((x, y) => y.count - x.count)
        .slice(0, 3),
    }))
    .sort((x, y) => y.total - x.total)
}
