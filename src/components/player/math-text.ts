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

export type PlainPart = { sup: boolean; text: string }

/**
 * Typed math made readable (T-37): "2^(x+3) = 32" gets a superscript, "akar(9)" a root sign, "*" a times sign.
 * shortcut: only exponents, roots and times; fractions stay "(a+b)/2" until students ask for more.
 */
export function prettyPlain(s: string): PlainPart[] {
  const text = s
    .replace(/\b(?:akar|sqrt)\s*\(/gi, '√(')
    .replace(/(\d|\))\s*\*\s*(?=[\d(a-zA-Z])/g, '$1 × ')
  const parts: PlainPart[] = []
  let buf = ''
  let i = 0
  while (i < text.length) {
    if (text[i] !== '^') {
      buf += text[i++]
      continue
    }
    let j = i + 1
    let sup = ''
    if (text[j] === '(') {
      let depth = 0
      for (; j < text.length; j++) {
        if (text[j] === '(') depth++
        else if (text[j] === ')' && --depth === 0) break
      }
      if (j >= text.length) {
        buf += text[i++] // unbalanced: keep the caret as typed
        continue
      }
      sup = text.slice(i + 2, j)
      j++
    } else {
      const m = /^-?[\p{L}\p{N}.]+/u.exec(text.slice(j))
      if (!m) {
        buf += text[i++]
        continue
      }
      sup = m[0]
      j += sup.length
    }
    if (buf) parts.push({ sup: false, text: buf })
    parts.push({ sup: true, text: sup })
    buf = ''
    i = j
  }
  if (buf) parts.push({ sup: false, text: buf })
  return parts
}
