import type { SubjectSlug } from '../../types/domain.ts'

/** Phone keyboards insert curly quotes and long dashes; treat them as the plain ones. */
function plainPunctuation(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalizeText(s: string): string {
  return typeof s === 'string' ? plainPunctuation(s).toLowerCase() : ''
}

/** Same as normalizeText but keeps letter case, for picked options where case can be the mistake. */
export function normalizeChoice(s: string): string {
  return typeof s === 'string' ? plainPunctuation(s) : ''
}

// In language answers punctuation is part of the answer; in code it is syntax.
const EXACT_PUNCTUATION: ReadonlySet<SubjectSlug> = new Set([
  'bahasa-indonesia',
  'bahasa-inggris',
  'informatika',
])

/**
 * True when the answer equals one of the accepted answers, ignoring case and
 * extra spaces. Outside the language subjects and Informatika, trailing
 * punctuation is ignored too. Never throws.
 */
export function listMatch(
  answer: unknown,
  accepted: readonly unknown[],
  subject: SubjectSlug,
): boolean {
  if (typeof answer !== 'string' || !Array.isArray(accepted)) return false
  const strip = !EXACT_PUNCTUATION.has(subject)
  const norm = (s: string) => {
    const n = normalizeText(s)
    return strip ? n.replace(/[\s.,;:!?]+$/, '') : n
  }
  const given = norm(answer)
  if (given === '') return false
  return accepted.some((a) => typeof a === 'string' && norm(a) === given)
}
