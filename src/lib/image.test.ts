import { describe, expect, it } from 'vitest'
import { fitSize } from './image'

describe('fitSize', () => {
  it('shrinks a landscape photo so the long side is 1600', () => {
    expect(fitSize(4000, 3000)).toEqual({ width: 1600, height: 1200 })
  })

  it('shrinks a portrait photo the same way', () => {
    expect(fitSize(3024, 4032)).toEqual({ width: 1200, height: 1600 })
  })

  it('keeps small photos as they are', () => {
    expect(fitSize(1000, 800)).toEqual({ width: 1000, height: 800 })
    expect(fitSize(1600, 1600)).toEqual({ width: 1600, height: 1600 })
  })

  it('never returns a zero side', () => {
    expect(fitSize(8000, 1)).toEqual({ width: 1600, height: 1 })
    expect(fitSize(0, 0)).toEqual({ width: 1, height: 1 })
  })
})
