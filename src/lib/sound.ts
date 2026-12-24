// UI sounds: the "soft" pack of uisfx (CC0), levels baked into the files because
// iOS ignores HTMLAudioElement.volume (docs/DESIGN.md "Suara").
const cues = [
  'press',
  'open',
  'check',
  'back',
  'swipe',
  'tap',
  'next',
  'correct',
  'wrong',
  'done',
] as const
export type Cue = (typeof cues)[number]

const KEY = 'carikes.suara'
let players: Map<Cue, HTMLAudioElement> | null = null

export const soundOn = () => {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // Storage blocked: the choice lasts until reload.
  }
}

export function play(cue: Cue) {
  if (typeof Audio === 'undefined' || !soundOn()) return
  // All load on the first sound, so the first "Betul!" is not late.
  players ??= new Map(cues.map((c) => [c, new Audio(`/sounds/${c}.mp3`)]))
  // One sound at a time: "selesai" cuts the "lanjut" tap that opened it.
  for (const p of players.values()) p.pause()
  const a = players.get(cue)!
  a.currentTime = 0
  // Blocked autoplay or a missing file: stay silent, never break the page.
  a.play().catch(() => {})
}

/** The sound a control makes when touched; null for places that are not a control. */
export function cueFor(target: Element): Cue | null {
  const el = target.closest(
    'button, a[href], summary, label, [role=checkbox], [role=option]',
  )
  if (!el) return null
  if (el.getAttribute('aria-current') === 'page') return null
  if (el instanceof HTMLElement && el.dataset.sfx) return el.dataset.sfx as Cue
  if (el.matches('label, [role=checkbox], [role=option], [aria-pressed]')) {
    // A label over a text field only moves the cursor there.
    const field = el instanceof HTMLLabelElement ? el.control : null
    const text = field?.matches(
      'textarea, input:not([type=radio],[type=checkbox])',
    )
    return text ? null : 'check'
  }
  return el.matches('summary, [aria-expanded]') ? 'open' : 'press'
}

/** Every button and link clicks softly. It runs before the app's own handlers, so a handler's own sound replaces this one. */
export function soundOnPress() {
  const onClick = (e: MouseEvent) => {
    const cue = e.target instanceof Element && cueFor(e.target)
    if (cue) play(cue)
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}
