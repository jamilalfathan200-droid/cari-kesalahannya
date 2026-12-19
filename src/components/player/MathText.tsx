import { useEffect, useState } from 'react'
import { prettyPlain, splitMath } from './math-text'

type Katex = typeof import('katex').default

let katexPromise: Promise<Katex> | null = null
// KaTeX (JS, CSS, fonts) loads only when a text has $...$; until then the TeX source shows as plain text.
function loadKatex() {
  katexPromise ??= Promise.all([
    import('katex'),
    import('katex/dist/katex.min.css'),
  ]).then(([m]) => m.default)
  return katexPromise
}

/** Typed math such as "2^(x+3)" with real superscripts (photo readings, T-37). */
export function PlainMath({ text }: { text: string }) {
  return (
    <>
      {prettyPlain(text).map((p, i) =>
        p.sup ? <sup key={i}>{p.text}</sup> : <span key={i}>{p.text}</span>,
      )}
    </>
  )
}

/** Text with optional inline TeX between $...$ (TECH-PLAN items.prompt); `pretty` also raises typed exponents. */
export function MathText({ text, pretty }: { text: string; pretty?: boolean }) {
  const parts = splitMath(text)
  const hasMath = parts.some((p) => p.math)
  const [katex, setKatex] = useState<Katex | null>(null)

  useEffect(() => {
    if (!hasMath) return
    let alive = true
    loadKatex()
      .then((k) => alive && setKatex(() => k))
      .catch(() => {
        katexPromise = null
      })
    return () => {
      alive = false
    }
  }, [hasMath])

  if (!hasMath) return pretty ? <PlainMath text={text} /> : <>{text}</>
  return (
    <>
      {parts.map((p, i) =>
        p.math && katex ? (
          <span
            key={i}
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(p.text, { throwOnError: false }),
            }}
          />
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  )
}
