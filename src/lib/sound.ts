import back from '@/assets/sounds/back.mp3?no-inline'
import correct from '@/assets/sounds/correct.mp3?no-inline'
import done from '@/assets/sounds/done.mp3?no-inline'
import hello from '@/assets/sounds/hello.mp3?no-inline'
import press from '@/assets/sounds/press.mp3?no-inline'

// The owner's files, except hello: made for the letter C (docs/DESIGN.md "Suara"). Imported, so the
// build puts a hash in each name: a phone cannot replay an old cached sound.
// Levels are baked in because iOS ignores HTMLAudioElement.volume.
const files = { press, back, correct, done, hello }
export type Cue = keyof typeof files

const KEY = 'carikes.suara'
let players: Record<Cue, HTMLAudioElement> | null = null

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

const load = () =>
  (players ??= {
    press: new Audio(files.press),
    back: new Audio(files.back),
    correct: new Audio(files.correct),
    done: new Audio(files.done),
    hello: new Audio(files.hello),
  })

export function play(cue: Cue) {
  if (typeof Audio === 'undefined' || !soundOn()) return
  // One sound at a time: a result cuts the click that caused it.
  for (const p of Object.values(load())) p.pause()
  const a = load()[cue]
  a.currentTime = 0
  // Blocked or missing: stay silent, never break the page.
  a.play().catch(() => {})
}

/** The sound a control makes when touched; null for places that are not a control. */
export function cueFor(target: Element): Cue | null {
  const el = target.closest(
    'button, a[href], summary, label, [role=checkbox], [role=option]',
  )
  if (!el || el.getAttribute('aria-current') === 'page') return null
  // A label over a text field only moves the cursor there.
  const field = el instanceof HTMLLabelElement ? el.control : null
  if (field?.matches('textarea, input:not([type=radio],[type=checkbox])'))
    return null
  const name = el.getAttribute('aria-label') ?? el.textContent.trim()
  return el.matches('a[href="/"]') || name.startsWith('Kembali')
    ? 'back'
    : 'press'
}

/** Every button and link clicks. It runs before the app's own handlers, so a result's sound replaces this one. */
export function soundOnPress() {
  let last = -Infinity
  const onClick = (e: MouseEvent) => {
    // A label passes its click on to the checkbox: one tap, one sound.
    if (e.timeStamp - last < 50) return
    last = e.timeStamp
    const cue = e.target instanceof Element && cueFor(e.target)
    if (cue) play(cue)
  }
  document.addEventListener('click', onClick, true)
  // Ready before the first tap, after the page itself has loaded.
  const early = setTimeout(() => soundOn() && load(), 1500)
  return () => {
    clearTimeout(early)
    document.removeEventListener('click', onClick, true)
  }
}
