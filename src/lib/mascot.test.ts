import { describe, expect, it } from 'vitest'
import { mascotLines } from './mascot'

const base = {
  nickname: 'Dian',
  done: 0,
  target: 5,
  due: 0,
  streak: 0,
  hour: 10,
}
const said = (o: Partial<typeof base>) =>
  mascotLines({ ...base, ...o })
    .map((l) => l.text)
    .join(' ')

describe('mascotLines', () => {
  it('greets with a wave and names only real numbers', () => {
    expect(mascotLines(base)[0]).toEqual({
      text: 'Hai, Dian! Ayo kerjakan tugas hari ini.',
      pose: 'wave',
    })
    expect(said({})).not.toMatch(/beruntun|keliru/)
    expect(said({ streak: 2, due: 4 })).toMatch(/2 hari beruntun.*4 soal/)
  })
  it('counts what is left, then stops asking once the target is met', () => {
    expect(said({ done: 3 })).toContain('Tinggal 2 lagi')
    expect(said({ done: 5 })).toContain('tercapai')
    expect(said({ done: 10 })).not.toContain('Tinggal')
  })
  it('sends the student to bed at night', () => {
    expect(said({ hour: 22 })).toContain('tidur')
    expect(said({ hour: 22, done: 5 })).toContain('Tidur')
  })
})
