// UI sounds. Levels are baked into the files because iOS ignores
// HTMLAudioElement.volume; where each file comes from is in docs/DESIGN.md "Suara".
const cues = ['press', 'back', 'correct', 'wrong', 'done', 'intro'] as const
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

const load = () =>
  (players ??= new Map(cues.map((c) => [c, new Audio(`/sounds/${c}.mp3`)])))

/** Resolves to false when the browser refuses sound, as it does before the first tap. */
export async function play(cue: Cue, from = 0) {
  if (typeof Audio === 'undefined' || !soundOn()) return true
  // One sound at a time: a result cuts the click that caused it.
  for (const p of load().values()) p.pause()
  const a = load().get(cue)!
  a.currentTime = from
  try {
    await a.play()
    return true
  } catch (e) {
    // A missing file or a cut-off sound stays silent and never breaks the page.
    return (e as Error).name !== 'NotAllowedError'
  }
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
    if (cue) void play(cue)
  }
  document.addEventListener('click', onClick, true)
  // Ready before the first tap, after the page itself has loaded.
  const early = setTimeout(() => soundOn() && load(), 1500)
  return () => {
    clearTimeout(early)
    document.removeEventListener('click', onClick, true)
  }
}
