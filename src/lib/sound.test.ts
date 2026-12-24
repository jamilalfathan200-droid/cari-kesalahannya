import { beforeEach, describe, expect, it, vi } from 'vitest'
import { play, setSoundOn, soundOn } from './sound'

// Node has no Audio or localStorage: stub both.
const played: string[] = []
const store = new Map<string, string>()
let blocked = false
class FakeAudio {
  currentTime = 0
  src: string
  constructor(src: string) {
    this.src = src
  }
  pause() {}
  play() {
    if (blocked) return Promise.reject(new DOMException('', 'NotAllowedError'))
    played.push(this.src)
    return Promise.resolve()
  }
}
vi.stubGlobal('Audio', FakeAudio)
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
})

describe('sound', () => {
  beforeEach(() => {
    played.length = 0
    store.clear()
  })

  it('is on by default and plays the cue file', () => {
    expect(soundOn()).toBe(true)
    void play('correct')
    expect(played).toEqual(['/sounds/correct.mp3'])
  })

  it('stays silent when turned off in Pengaturan', () => {
    setSoundOn(false)
    void play('wrong')
    expect(played).toEqual([])
    setSoundOn(true)
    void play('wrong')
    expect(played).toEqual(['/sounds/wrong.mp3'])
  })

  it('tells the opening screen when the browser refuses sound', async () => {
    expect(await play('intro')).toBe(true)
    blocked = true
    expect(await play('intro')).toBe(false)
    blocked = false
  })
})
