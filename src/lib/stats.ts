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
