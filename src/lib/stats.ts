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
