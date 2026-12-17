import { describe, expect, it } from 'vitest'
import { appId, dbId, md5 } from './ids'

describe('ids', () => {
  // Values from Postgres: select md5('...')::uuid
  it('matches Postgres md5()::uuid', () => {
    expect(dbId('sub-matematika')).toBe('c2e2500d-c53d-239d-fd67-8453a38adabe')
    expect(dbId('ch-matematika-8-3')).toBe(
      '040539d8-5c35-0bb2-5162-3f92579dd62d',
    )
    expect(dbId('')).toBe('d41d8cd9-8f00-b204-e980-0998ecf8427e')
    expect(dbId('ä€')).toBe('f1e21d53-66cf-f108-f242-f8e4853aabae')
  })

  it('handles inputs across the 56-byte padding edge', () => {
    // md5 of 55, 56 and 64 "a"s (RFC 1321 style test vectors).
    expect(md5('a'.repeat(55))).toBe('ef1772b6dff9a122358552954ad0df65')
    expect(md5('a'.repeat(56))).toBe('3b0c8ac703f828b04c6c197006d17218')
    expect(md5('a'.repeat(64))).toBe('014842d480b571495a4a0363793f7367')
  })

  it('maps known uuids back and ignores others', () => {
    expect(appId(dbId('ch-fisika-11-2'))).toBe('ch-fisika-11-2')
    expect(appId(dbId('mt-kimia-other'))).toBe('mt-kimia-other')
    expect(appId('00000000-0000-0000-0000-000000000000')).toBeUndefined()
  })
})
