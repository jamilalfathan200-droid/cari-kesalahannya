import { chapters } from '@/data/chapters'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'

// The app keeps the readable ids of src/data ("sub-fisika", "ch-fisika-11-2");
// the database stores md5(readable id)::uuid (supabase/seed.sql). These two
// functions convert at the boundary, so no lookup request is needed.

/** RFC 1321 MD5 of the UTF-8 bytes, as hex. */
export function md5(input: string): string {
  const bytes = new TextEncoder().encode(input)
  const n = bytes.length
  const words = new Uint32Array((((n + 8) >> 6) + 1) * 16)
  for (let i = 0; i < n; i++) words[i >> 2] |= bytes[i] << ((i % 4) * 8)
  words[n >> 2] |= 0x80 << ((n % 4) * 8)
  words[words.length - 2] = n * 8
  const shifts = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
  let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]
  for (let o = 0; o < words.length; o += 16) {
    let [a, b, c, d] = h
    for (let i = 0; i < 64; i++) {
      const round = i >> 4
      const f =
        round === 0
          ? (b & c) | (~b & d)
          : round === 1
            ? (d & b) | (~d & c)
            : round === 2
              ? b ^ c ^ d
              : c ^ (b | ~d)
      const g = [i, 5 * i + 1, 3 * i + 5, 7 * i][round] % 16
      const k = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32)
      const x = (a + f + k + words[o + g]) | 0
      const s = shifts[round * 4 + (i % 4)]
      ;[a, d, c] = [d, c, b]
      b = (b + ((x << s) | (x >>> (32 - s)))) | 0
    }
    h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d].map((v) => v | 0)
  }
  return h
    .map((v) =>
      [0, 8, 16, 24]
        .map((s) => ((v >>> s) & 255).toString(16).padStart(2, '0'))
        .join(''),
    )
    .join('')
}

/** Readable id → the uuid the seed gave it. */
export function dbId(id: string): string {
  const h = md5(id)
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

let known: Map<string, string> | null = null

/** Database uuid of a subject, chapter or mistake type → readable id; undefined for anything else. */
export function appId(uuid: string): string | undefined {
  known ??= new Map(
    [...subjects, ...chapters, ...mistakeTypes].map((x) => [dbId(x.id), x.id]),
  )
  return known.get(uuid)
}
