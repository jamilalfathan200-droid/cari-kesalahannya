import { describe, expect, it } from 'vitest'
import { listMatch, normalizeChoice, normalizeText } from './text'

describe('normalizeText', () => {
  it.each([
    ['  Ke   Pasar ', 'ke pasar'],
    ['Dia’s “buku”', `dia's "buku"`],
    ['10 – 2 — 1 − 0', '10 - 2 - 1 - 0'],
    ['Baris\tbaru\nlagi', 'baris baru lagi'],
  ])('%s → %s', (input, output) => {
    expect(normalizeText(input)).toBe(output)
  })
  it('returns an empty string for non-strings', () => {
    expect(normalizeText(null as unknown as string)).toBe('')
  })
})

describe('normalizeChoice', () => {
  it('keeps letter case but tidies spaces and quotes', () => {
    expect(normalizeChoice('  Dia pergi ke   “Bandung” ')).toBe(
      'Dia pergi ke "Bandung"',
    )
  })
})

describe('listMatch', () => {
  it('accepts "Ke Pasar" for ["ke pasar"]', () => {
    expect(listMatch('Ke Pasar', ['ke pasar'], 'bahasa-indonesia')).toBe(true)
  })
  it('accepts "ke  pasar" for ["ke pasar"]', () => {
    expect(listMatch('ke  pasar', ['ke pasar'], 'bahasa-indonesia')).toBe(true)
  })
  it('accepts "for i in range(10):" for the Informatika item', () => {
    expect(
      listMatch(
        'for i in range(10):',
        ['for i in range(10):', 'for i in range(0, 10):'],
        'informatika',
      ),
    ).toBe(true)
  })
  it('keeps punctuation exact in code: a missing colon is wrong', () => {
    expect(
      listMatch('for i in range(10)', ['for i in range(10):'], 'informatika'),
    ).toBe(false)
  })
  it('keeps punctuation exact in language subjects', () => {
    expect(
      listMatch(
        'Dia pergi ke pasar',
        ['Dia pergi ke pasar.'],
        'bahasa-indonesia',
      ),
    ).toBe(false)
    expect(
      listMatch(
        'she goes to school',
        ['She goes to school.'],
        'bahasa-inggris',
      ),
    ).toBe(false)
  })
  it('keeps spelling exact', () => {
    expect(listMatch('ke pasr', ['ke pasar'], 'bahasa-indonesia')).toBe(false)
  })
  it('ignores trailing punctuation in other subjects', () => {
    expect(
      listMatch(
        'jika harga naik, permintaan turun',
        ['Jika harga naik, permintaan turun.'],
        'ekonomi',
      ),
    ).toBe(true)
  })
  it('treats curly quotes from phone keyboards as plain ones', () => {
    expect(
      listMatch('print(“Selesai”)', ['print("Selesai")'], 'informatika'),
    ).toBe(true)
  })
  it.each([
    ['', ['']],
    ['   ', ['']],
    [undefined, ['ke pasar']],
    [12, ['12']],
    ['ke pasar', 'ke pasar'],
    ['ke pasar', [null, 3]],
  ])('returns false for bad input %#', (answer, accepted) => {
    expect(() =>
      listMatch(answer, accepted as unknown[], 'bahasa-indonesia'),
    ).not.toThrow()
    expect(listMatch(answer, accepted as unknown[], 'bahasa-indonesia')).toBe(
      false,
    )
  })
})
