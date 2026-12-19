import { describe, expect, it } from 'vitest'
import { prettyPlain, splitMath } from './math-text'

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

describe('prettyPlain', () => {
  it('raises exponents, with or without brackets', () => {
    expect(prettyPlain('2^(x+3) = 32')).toEqual([
      { sup: false, text: '2' },
      { sup: true, text: 'x+3' },
      { sup: false, text: ' = 32' },
    ])
    expect(prettyPlain('x^2 + y^-1')).toEqual([
      { sup: false, text: 'x' },
      { sup: true, text: '2' },
      { sup: false, text: ' + y' },
      { sup: true, text: '-1' },
    ])
  })
  it('keeps nested brackets inside one exponent and a lone caret as typed', () => {
    expect(prettyPlain('e^((a+b)/2)')[1]).toEqual({
      sup: true,
      text: '(a+b)/2',
    })
    expect(prettyPlain('a^(b')).toEqual([{ sup: false, text: 'a^(b' }])
    expect(prettyPlain('a ^ b')).toEqual([{ sup: false, text: 'a ^ b' }])
  })
  it('writes roots and times signs', () => {
    expect(prettyPlain('akar(9) * 2')).toEqual([
      { sup: false, text: '√(9) × 2' },
    ])
  })
})
