import type { Attempt } from '@/types/domain'
import { isMistake } from './stats'

// Daily target, study streak and "Detektif" badges (PRD F-14). All of it is
// worked out from the attempts; students are never compared with each other.

export const DAILY_TARGET = 5

/** Day number on this device's calendar; two days in a row differ by 1. */
export function dayOf(when: string | number) {
  const d = new Date(when)
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000
}

export const doneToday = (attempts: Attempt[], now = Date.now()) =>
  attempts.filter((a) => dayOf(a.created_at) === dayOf(now)).length

/** Days in a row with at least one question. Today may still be empty: the streak ends only after a missed day. */
export function streaks(attempts: Attempt[], now = Date.now()) {
  const days = [...new Set(attempts.map((a) => dayOf(a.created_at)))].sort(
    (a, b) => a - b,
  )
  let longest = 0
  let run = 0
  days.forEach((day, i) => {
    run = day - 1 === days[i - 1] ? run + 1 : 1
    longest = Math.max(longest, run)
  })
  const last = days.at(-1)
  return {
    current: last !== undefined && dayOf(now) - last <= 1 ? run : 0,
    longest,
  }
}

/** Bank questions answered wrong once and right later. */
function repaired(attempts: Attempt[]) {
  const wrong = new Set<string>()
  const done = new Set<string>()
  const oldestFirst = [...attempts].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  )
  for (const a of oldestFirst) {
    if (!a.item_id) continue
    if (isMistake(a)) wrong.add(a.item_id)
    else if (wrong.has(a.item_id)) done.add(a.item_id)
  }
  return done.size
}

export type BadgeKind = 'found' | 'streak' | 'repaired' | 'subjects'
export type Badge = {
  id: string
  kind: BadgeKind
  name: string
  goal: string
  target: number
  /** Never more than the target. */
  value: number
  earned: boolean
}

const badgeList: Omit<Badge, 'value' | 'earned'>[] = [
  {
    id: 'pemula',
    kind: 'found',
    name: 'Detektif Pemula',
    goal: 'Temukan 1 kesalahan sendiri',
    target: 1,
  },
  {
    id: 'jeli',
    kind: 'found',
    name: 'Detektif Jeli',
    goal: 'Temukan 25 kesalahan sendiri',
    target: 25,
  },
  {
    id: 'ulung',
    kind: 'found',
    name: 'Detektif Ulung',
    goal: 'Temukan 100 kesalahan sendiri',
    target: 100,
  },
  {
    id: 'tekun-3',
    kind: 'streak',
    name: 'Mulai Tekun',
    goal: 'Belajar 3 hari berturut-turut',
    target: 3,
  },
  {
    id: 'tekun-7',
    kind: 'streak',
    name: 'Seminggu Penuh',
    goal: 'Belajar 7 hari berturut-turut',
    target: 7,
  },
  {
    id: 'tekun-30',
    kind: 'streak',
    name: 'Sebulan Penuh',
    goal: 'Belajar 30 hari berturut-turut',
    target: 30,
  },
  {
    id: 'bangkit',
    kind: 'repaired',
    name: 'Pantang Menyerah',
    goal: 'Betulkan 10 soal yang pernah salah',
    target: 10,
  },
  {
    id: 'penjelajah',
    kind: 'subjects',
    name: 'Penjelajah',
    goal: 'Berlatih di 4 mapel',
    target: 4,
  },
]

export function badges(attempts: Attempt[]): Badge[] {
  const reached: Record<BadgeKind, number> = {
    found: attempts.filter((a) => a.found_mistake).length,
    streak: streaks(attempts).longest,
    repaired: repaired(attempts),
    subjects: new Set(attempts.map((a) => a.subject_id)).size,
  }
  return badgeList.map((b) => ({
    ...b,
    value: Math.min(reached[b.kind], b.target),
    earned: reached[b.kind] >= b.target,
  }))
}
