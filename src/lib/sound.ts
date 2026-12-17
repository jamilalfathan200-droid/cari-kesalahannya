// UI sounds: the "soft" pack of uisfx (CC0), levels baked into the files because
// iOS ignores HTMLAudioElement.volume (docs/DESIGN.md "Suara").
const cues = ['tap', 'next', 'correct', 'wrong', 'done'] as const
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
  // All five load on the first sound, so the first "Betul!" is not late.
  players ??= new Map(cues.map((c) => [c, new Audio(`/sounds/${c}.mp3`)]))
  // One sound at a time: "selesai" cuts the "lanjut" tap that opened it.
  for (const p of players.values()) p.pause()
  const a = players.get(cue)!
  a.currentTime = 0
  // Blocked autoplay or a missing file: stay silent, never break the page.
  a.play().catch(() => {})
}
