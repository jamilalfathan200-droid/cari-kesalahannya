import { useSyncExternalStore } from 'react'
import type { Profile } from '@/types/domain'

// Prototype-only state until real login lands (T-18): whether the visitor
// signed in, the profile from onboarding (or a dummy one), and the admin-menu
// toggle. Checked by hand: zod would add about 50 KB gzip just for this.
type PrototypeState = {
  entered: boolean
  profile: Profile | null
  admin: boolean
}

const KEY = 'carikes.prototype'
const initial: PrototypeState = { entered: false, profile: null, admin: false }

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
      return { entered: s.entered, profile: s.profile, admin: s.admin }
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

/** For pages under RequireProfile, where a profile always exists. */
export function useProfile() {
  const { profile } = usePrototype()
  if (!profile) {
    throw new Error('useProfile is only for pages under RequireProfile')
  }
  return profile
}

/** sessionStorage key of a prototype photo session's progress (T-25 moves it to photo_sessions). */
export const photoSessionKey = (id: string) => `carikes.foto.${id}`
