import { describe, expect, it } from 'vitest'
import { splitMath } from './math-text'

describe('splitMath', () => {
  it('keeps plain text as one part', () => {
    expect(splitMath('Tentukan nilai x.')).toEqual([
      { math: false, text: 'Tentukan nilai x.' },
    ])
  })
  it('finds TeX between dollar signs', () => {
    expect(splitMath('Hitung $\\frac{1}{2} + x$ sekarang')).toEqual([
      { math: false, text: 'Hitung ' },
      { math: true, text: '\\frac{1}{2} + x' },
      { math: false, text: ' sekarang' },
    ])
  })
  it('handles two formulas and a formula at the start', () => {
    expect(splitMath('$a$ dan $b$')).toEqual([
      { math: true, text: 'a' },
      { math: false, text: ' dan ' },
      { math: true, text: 'b' },
    ])
  })
  it('treats \\$ and a lone $ as plain text', () => {
    expect(splitMath('Harga \\$5 dan $3')).toEqual([
      { math: false, text: 'Harga $5 dan $3' },
    ])
  })
  it('returns no parts for an empty string', () => {
    expect(splitMath('')).toEqual([])
  })
})
