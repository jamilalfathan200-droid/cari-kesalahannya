import { describe, expect, it } from 'vitest'
import { badges } from './habits'
import { parseSaved, toggleItem, wardrobe } from './wardrobe'

describe('wardrobe', () => {
  it('gives every badge exactly one item', () => {
    expect(wardrobe.map((w) => w.badge)).toEqual(badges([]).map((b) => b.id))
  })
  it('replaces an item in the same place and keeps the others', () => {
    expect(toggleItem(['topi', 'tas'], 'toga')).toEqual(['tas', 'toga'])
    expect(toggleItem(['topi', 'tas'], 'topi')).toEqual(['tas'])
  })
  it('survives broken or old storage', () => {
    expect(parseSaved(null)).toEqual({ seen: null, worn: [] })
    expect(parseSaved('{oops')).toEqual({ seen: null, worn: [] })
    expect(parseSaved('{"seen":[],"worn":["topi","mobil"]}')).toEqual({
      seen: [],
      worn: ['topi'],
    })
  })
})
