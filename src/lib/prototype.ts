import { useSyncExternalStore } from 'react'
import { dummyProfiles, type DummyProfileKey } from '@/data/profiles'

// Prototype-only state until real login lands (T-18): whether the visitor
// passed the intro, which dummy student they are, and the admin-menu toggle.
// Checked by hand: zod would add about 50 KB gzip just for this.
type PrototypeState = {
  entered: boolean
  profileKey: DummyProfileKey
  admin: boolean
}

const KEY = 'carikes.prototype'
const initial: PrototypeState = {
  entered: false,
  profileKey: 'smp8',
  admin: false,
}

function load(): PrototypeState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (
      typeof s?.entered === 'boolean' &&
      typeof s.admin === 'boolean' &&
      Object.hasOwn(dummyProfiles, s.profileKey)
    ) {
      return { entered: s.entered, profileKey: s.profileKey, admin: s.admin }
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
  const s = useSyncExternalStore(subscribe, () => state)
  return { ...s, profile: dummyProfiles[s.profileKey] }
}
