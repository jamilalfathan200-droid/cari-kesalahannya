import { describe, expect, it } from 'vitest'
import cases from '../../../tests/fixtures/math-cases.json'
import { mathEqual, normalizeMath, parseScale } from './math'

type Case = { a: string; b: string; equal: boolean; note?: string }
const name = (c: Case) =>
  `${c.a} ${c.equal ? '=' : '≠'} ${c.b}${c.note ? ` (${c.note})` : ''}`

describe('mathEqual: required cases (PRD 6, F-04)', () => {
  it.each((cases.required as Case[]).map((c) => [name(c), c] as const))(
    '%s',
    (_, c) => {
      expect(mathEqual(c.a, c.b)).toBe(c.equal)
      expect(mathEqual(c.b, c.a)).toBe(c.equal)
    },
  )
})

describe('mathEqual: more cases', () => {
  it('has at least 20 extra cases', () => {
    expect(cases.more.length).toBeGreaterThanOrEqual(20)
  })
  it.each((cases.more as Case[]).map((c) => [name(c), c] as const))(
    '%s',
    (_, c) => {
      expect(mathEqual(c.a, c.b)).toBe(c.equal)
      expect(mathEqual(c.b, c.a)).toBe(c.equal)
    },
  )
})

describe('mathEqual: bad input', () => {
  const bad: unknown[] = [
    undefined,
    null,
    8,
    {},
    [],
    '1'.repeat(201),
    '10!',
    'x.constructor',
    'evaluate("1+1")',
    '1; 2',
    '"8"',
    'a:b',
  ]
  it.each(bad.map((b) => [String(b).slice(0, 20), b] as const))(
    'returns false without throwing for %s',
    (_, b) => {
      expect(() => mathEqual(b, '8')).not.toThrow()
      expect(mathEqual(b, '8')).toBe(false)
      expect(mathEqual('8', b)).toBe(false)
    },
  )
})

describe('normalizeMath', () => {
  it.each([
    ['13−5', '13-5'],
    ['6 × 7 · 2', '6 * 7 * 2'],
    ['12 ÷ 4', '12 / 4'],
    ['8:4', '8/4'],
    ['3² + 2³', '3^2 + 2^3'],
    ['100.000', '100000'],
    ['1.234,5', '1234.5'],
    ['2,5', '2.5'],
    ['3.14', '3.14'],
    ['72 km/jam', '72 km/h'],
    ['5 menit 30 detik', '5 min 30 s'],
    ['4 sekon', '4 s'],
    ['3 ons', '3 (100 g)'],
    ['2 liter', '2 L'],
    ['Rp 15.000', '15000'],
    ['Rp15.000,00', '15000.00'],
    ['6 x 7', '6*7'],
    ['2x + 3', '2x + 3'],
    ['1:100.000', '1:100000'],
    ['  2   +  3 ', '2 + 3'],
  ])('%s → %s', (input, output) => {
    expect(normalizeMath(input)).toBe(output)
  })
  it('returns an empty string for non-strings', () => {
    expect(normalizeMath(undefined as unknown as string)).toBe('')
  })
})

describe('parseScale', () => {
  it.each([
    ['1:100.000', 100000],
    ['1 : 50.000', 50000],
    ['1:25000', 25000],
    ['1:0', null],
    ['2:100', null],
    ['5 km', null],
    ['', null],
  ])('%s → %s', (input, output) => {
    expect(parseScale(input)).toBe(output)
  })
})
