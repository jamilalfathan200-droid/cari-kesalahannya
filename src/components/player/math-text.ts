export type TextPart = { math: boolean; text: string }

/** Splits "x = $\frac{1}{2}$" into text and TeX parts. "\$" is a plain dollar sign; an unclosed "$" stays text. */
export function splitMath(s: string): TextPart[] {
  const parts: TextPart[] = []
  const re = /(?<!\\)\$((?:\\\$|[^$])+?)(?<!\\)\$/g
  let last = 0
  for (const m of s.matchAll(re)) {
    if (m.index > last)
      parts.push({ math: false, text: s.slice(last, m.index) })
    parts.push({ math: true, text: m[1] })
    last = m.index + m[0].length
  }
  if (last < s.length) parts.push({ math: false, text: s.slice(last) })
  return parts.map((p) =>
    p.math ? p : { ...p, text: p.text.replace(/\\\$/g, '$') },
  )
}
