import { describe, expect, it } from 'vitest'
import { greeting } from './greeting'

// Times are UTC; WIB = UTC+7.
describe('greeting', () => {
  it.each([
    ['2026-12-17T00:00:00Z', 'Selamat pagi'], // 07:00 WIB
    ['2026-12-17T04:00:00Z', 'Selamat siang'], // 11:00 WIB
    ['2026-12-17T08:30:00Z', 'Selamat sore'], // 15:30 WIB
    ['2026-12-17T11:00:00Z', 'Selamat malam'], // 18:00 WIB
    ['2026-12-17T17:00:00Z', 'Selamat pagi'], // 00:00 WIB next day
  ])('%s -> %s', (iso, expected) => {
    expect(greeting(new Date(iso))).toBe(expected)
  })
})
