import { beforeEach, describe, expect, it, vi } from 'vitest'
import { play, setSoundOn, soundOn } from './sound'

// Node has no Audio or localStorage: stub both.
const played: string[] = []
const store = new Map<string, string>()
class FakeAudio {
  currentTime = 0
  src: string
  constructor(src: string) {
    this.src = src
  }
  pause() {}
  play() {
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
    play('correct')
    expect(played).toEqual([expect.stringContaining('correct')])
  })

  it('stays silent when turned off in Pengaturan', () => {
    setSoundOn(false)
    play('back')
    expect(played).toEqual([])
    setSoundOn(true)
    play('back')
    expect(played).toEqual([expect.stringContaining('back')])
  })
})
