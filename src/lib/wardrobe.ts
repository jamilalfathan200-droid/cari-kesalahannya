import { useMemo, useSyncExternalStore } from 'react'
import { useProfile } from './session'

// What the letter C can wear (PRD F-14). Every badge opens one item. The choice
// and the badges already celebrated stay on this phone, one entry per student.

export type Slot = 'kepala' | 'mata' | 'punggung' | 'tangan' | 'kaki'
export type ItemId =
  | 'topi'
  | 'lup'
  | 'toga'
  | 'kacamata'
  | 'headphone'
  | 'jubah'
  | 'sepatu'
  | 'tas'

/** In the order of the badges in habits.ts. */
export const wardrobe: {
  id: ItemId
  name: string
  slot: Slot
  badge: string
}[] = [
  { id: 'topi', name: 'Topi detektif', slot: 'kepala', badge: 'pemula' },
  { id: 'lup', name: 'Kaca pembesar', slot: 'tangan', badge: 'jeli' },
  { id: 'toga', name: 'Topi wisuda', slot: 'kepala', badge: 'ulung' },
  { id: 'kacamata', name: 'Kacamata', slot: 'mata', badge: 'tekun-3' },
  { id: 'headphone', name: 'Headphone', slot: 'kepala', badge: 'tekun-7' },
  { id: 'jubah', name: 'Jubah', slot: 'punggung', badge: 'tekun-30' },
  { id: 'sepatu', name: 'Sepatu lari', slot: 'kaki', badge: 'bangkit' },
  { id: 'tas', name: 'Tas ransel', slot: 'punggung', badge: 'penjelajah' },
]

/** Puts an item on, or takes it off. One item per place: a new hat replaces the old one. */
export function toggleItem(worn: ItemId[], id: ItemId): ItemId[] {
  if (worn.includes(id)) return worn.filter((w) => w !== id)
  const slotOf = (x: ItemId) => wardrobe.find((w) => w.id === x)?.slot
  return [...worn.filter((w) => slotOf(w) !== slotOf(id)), id]
}

type Saved = {
  /** Badges already celebrated; null on a phone that has not looked yet. */
  seen: string[] | null
  worn: ItemId[]
}

/** Checked by hand: the text comes from the phone's storage. */
export function parseSaved(text: string | null): Saved {
  try {
    const s = JSON.parse(text ?? 'null') as Partial<Saved> | null
    return {
      seen: Array.isArray(s?.seen) ? s.seen : null,
      worn: Array.isArray(s?.worn)
        ? wardrobe.flatMap((w) => (s.worn!.includes(w.id) ? [w.id] : []))
        : [],
    }
  } catch {
    return { seen: null, worn: [] }
  }
}

export const WARDROBE_KEY = 'carikes.si-c.'
/** Also holds the choice when the phone blocks storage; then it lasts until reload. */
const memory = new Map<string, string>()
const listeners = new Set<() => void>()

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useWardrobe() {
  const key = WARDROBE_KEY + useProfile().id
  const text = useSyncExternalStore(subscribe, () => read(key))
  const saved = useMemo(() => parseSaved(text), [text])
  return {
    ...saved,
    save(change: Partial<Saved>) {
      const next = JSON.stringify({ ...parseSaved(read(key)), ...change })
      memory.set(key, next)
      try {
        localStorage.setItem(key, next)
      } catch {
        // Storage blocked: `memory` keeps it until reload.
      }
      listeners.forEach((l) => l())
    },
  }
}
