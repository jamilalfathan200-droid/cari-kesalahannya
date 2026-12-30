import { useSyncExternalStore } from 'react'
import type { Profile } from '@/types/domain'

// Prototype-only state until real login lands (T-18): whether the visitor
// signed in, the profile from onboarding (or a dummy one), the admin-menu
// toggle and which data state the pages show. Checked by hand: zod would add
// about 50 KB gzip just for this.

/** Data pages show the sample history, nothing (a new student), loading, or a load error. */
export const dataViews = ['sample', 'empty', 'loading', 'error'] as const
export type DataView = (typeof dataViews)[number]

type PrototypeState = {
  entered: boolean
  profile: Profile | null
  admin: boolean
  view: DataView
}

const KEY = 'carikes.prototype'
const initial: PrototypeState = {
  entered: false,
  profile: null,
  admin: false,
  view: 'sample',
}

function isProfile(p: unknown): p is Profile {
  const x = p as Profile | null
  return (
    !!x &&
    typeof x.nickname === 'string' &&
    (x.level === 'SMP' || x.level === 'SMA') &&
    typeof x.grade === 'number' &&
    Array.isArray(x.elective_subject_ids)
  )
}

function load(): PrototypeState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (
      typeof s?.entered === 'boolean' &&
      typeof s.admin === 'boolean' &&
      (s.profile === null || isProfile(s.profile))
    ) {
      return {
        entered: s.entered,
        profile: s.profile,
        admin: s.admin,
        view: dataViews.includes(s.view) ? s.view : 'sample',
      }
    }
  } catch {
    // Storage blocked or broken JSON: start fresh.
  }
  return initial
}

let state = load()
const listeners = new Set<() => void>()

export function setPrototype(patch: Partial<PrototypeState>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Private mode can block storage; the choice then lasts until reload.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePrototype() {
  return useSyncExternalStore(subscribe, () => state)
}

/** sessionStorage key of a prototype photo session's progress (T-25 moves it to photo_sessions). */
export const photoSessionKey = (id: string) => `carikes.foto.${id}`

/** "Coba lagi" on a prototype load error: the retry succeeds. */
export const retryPrototype = () => setPrototype({ view: 'sample' })

const DELETED_KEY = 'carikes.dihapus'

/** "Hapus semua dataku" in the prototype: forget what this browser holds. */
export function wipePrototype() {
  forgetLocalData()
  setPrototype(initial)
}

/** Clears this browser's carikes session data and the letter C's clothes (wardrobe.ts) and leaves a notice for Masuk. */
export function forgetLocalData() {
  try {
    for (const k of Object.keys(sessionStorage)) {
      if (k.startsWith('carikes.')) sessionStorage.removeItem(k)
    }
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith('carikes.si-c.')) localStorage.removeItem(k)
    }
    // The sign-in guard does the redirect; Masuk reads this to confirm.
    sessionStorage.setItem(DELETED_KEY, '1')
  } catch {
    // Storage blocked: nothing was saved there anyway.
  }
}

/** True once after wipePrototype, so Masuk can say the data is gone. */
export function readDeletedNotice() {
  try {
    return sessionStorage.getItem(DELETED_KEY) === '1'
  } catch {
    return false
  }
}

export function clearDeletedNotice() {
  try {
    sessionStorage.removeItem(DELETED_KEY)
  } catch {
    // Nothing to clear.
  }
}
