import { check, mathEqual } from '../../../src/lib/check/index.ts'
import type { SubjectSlug } from '../../../src/types/domain.ts'
import type { CheckWorkReply } from './prompts.ts'

// Rules around the AI's answer that the computer can check (TECH-PLAN §6).

/** Subjects whose answers are numbers, so mathjs can double-check the AI. */
export const MATH_SUBJECTS = new Set<string>([
  'matematika',
  'matematika-lanjut',
  'fisika',
  'kimia',
  'ekonomi',
  'geografi',
])

const parses = (s: string) => mathEqual(s, s)

/** The value after the last "=", or the whole line. */
const resultOf = (line: string) => line.split('=').pop()!.trim()

/** "Aku kurang yakin": low confidence, a pointer outside the work, or mathjs disagrees about the result. */
export function needsReview(
  reply: CheckWorkReply,
  segments: string[],
  subject: string,
): boolean {
  if (reply.confidence < 0.7) return true
  const i = reply.first_wrong_index
  if (!reply.all_correct && (i === null || i < 0 || i >= segments.length)) {
    return true
  }
  const last = segments.at(-1)
  if (MATH_SUBJECTS.has(subject) && reply.final_answer && last) {
    const student = resultOf(last)
    const right = resultOf(reply.final_answer)
    if (parses(student) && parses(right)) {
      return mathEqual(student, right) !== reply.all_correct
    }
  }
  return false
}

// mathjs cannot evaluate "f(2) = 13": f is unknown to it, so compare the values.
const label = (s: string) => /^\s*([a-z]\([^()=]*\))\s*=/i.exec(s)

function dropLabels(a: string, b: string): [string, string] {
  const [la, lb] = [label(a), label(b)]
  const name = (m: RegExpExecArray) => m[1].replace(/\s/g, '')
  if (la && lb && name(la) !== name(lb)) return [a, b]
  return [a.slice(la?.[0].length ?? 0), b.slice(lb?.[0].length ?? 0)]
}

/** Local check of a typed fix; true means correct without asking the AI. */
export function fixIsCorrect(
  subject: string,
  correct: string,
  answer: string,
): boolean {
  const isMath = MATH_SUBJECTS.has(subject)
  if (isMath) {
    ;[correct, answer] = dropLabels(correct, answer)
    // "3x4" typed for 3 times 4, unless the right answer has an x of its own.
    if (!/x/i.test(correct)) {
      answer = answer.replace(/(?<=[\d)])\s*[x×]\s*(?=[\d(])/gi, ' * ')
    }
  }
  return check(
    {
      check_method: isMath ? 'math' : 'accepted_list',
      correct_segment: correct,
      accepted_answers: [],
      correct_order: null,
      final_answer: null,
    },
    answer,
    subject as SubjectSlug,
  ).correct
}

/** What the computer can decide about an answer; null leaves it to the AI. */
export function localVerdict(
  subject: string,
  correct: string,
  answer: string,
  also: string[] = [],
): boolean | null {
  if ([correct, ...also].some((c) => fixIsCorrect(subject, c, answer)))
    return true
  const [c, a] = [choice(correct), choice(answer)]
  if (c && a) return false
  // "2^5" also written "5": another whole number is neither. Not when the right
  // answer has words or a unit, which may change what a number means.
  const others = MATH_SUBJECTS.has(subject) && sum(correct) ? also : []
  return [correct, ...others].some((c) => surelyWrong(subject, c, answer))
    ? false
    : null
}

// The letter of a multiple-choice answer: "B", "b.", "(B)".
const choice = (s: string) => /^\s*\(?([a-e])[.)]?\s*$/i.exec(s)?.[1]

// "x = 12 cm" or "20 m/s": the number and its unit.
const measured = (s: string) => {
  const m =
    /^\s*(?:[a-z]\w*\s*=)?\s*(-?\d+)\s*([a-z°%][a-z°%/²³^\d]*)\s*$/i.exec(s)
  return m && { n: Number(m[1]), unit: m[2].toLowerCase() }
}

// "x = 12", "f(2) = 12" or "12": the whole number, else null.
const wholeNumber = (s: string) =>
  /^\s*(?:[a-z]\w*\s*(?:\([^()=]*\))?\s*=)?\s*(-?\d+)\s*$/i.exec(s)?.[1]

// Digits and operators only. No commas, dots (3.2 may mean 3 x 2) or "1 1/2".
const sum = (s: string) => {
  const value = s.replace(/^\s*[a-z]\w*\s*(?:\([^()=]*\))?\s*=/i, '')
  return /^[\d\s+\-*/^()²³]+$/.test(value) &&
    !/\d\s+\d/.test(value) &&
    mathEqual(value, value)
    ? value
    : null
}

const compact = (s: string) => s.toLowerCase().replace(/\s+/g, '')

// "2x + 3": one-letter variables. "3x4" and "x 4" may mean times.
const algebra = (s: string) => {
  const value = s.toLowerCase()
  return /^[\da-z\s+\-*/^()²³]+$/.test(value) &&
    /[a-z]/.test(value) &&
    !/[a-z]\s*[a-z\d]|\d\s+\d/.test(value) &&
    mathEqual(value, value)
    ? value
    : null
}
const letters = (s: string) => [...new Set(s.match(/[a-z]/g))].sort().join('')

/** Different whole numbers, or two sums with different results, need no AI. Anything else might. */
export function surelyWrong(
  subject: string,
  correct: string,
  answer: string,
): boolean {
  const [c, a] = [wholeNumber(correct), wholeNumber(answer)]
  if (!MATH_SUBJECTS.has(subject)) return false
  // "2x = 13 - 5" against "2x = 18": the same left side, so compare the rest.
  const [cp, ap] = [correct.split('='), answer.split('=')]
  if (cp.length === 2 && ap.length === 2 && compact(cp[0]) === compact(ap[0])) {
    const [cr, ar] = [sum(cp[1]), sum(ap[1])]
    return cr && ar ? !mathEqual(ar, cr) : surelyWrong(subject, cp[1], ap[1])
  }
  if (c && a) return Number(c) !== Number(a)
  const [cm, am] = [measured(correct), measured(answer)]
  if (cm && am && cm.unit === am.unit) return cm.n !== am.n
  // A number against a sum stays with the AI: "5" can answer "2 pangkat berapa".
  if (c || a) return false
  const [cs, as] = [sum(correct), sum(answer)]
  if (cs && as) return !mathEqual(as, cs)
  const [cx, ax] = [algebra(correct), algebra(answer)]
  return !!cx && !!ax && letters(cx) === letters(ax) && !mathEqual(ax, cx)
}

/** The mistake type id for the AI's code, else the subject's "other". */
export function mistakeIdFor(
  code: string,
  types: { id: string; code: string }[],
): string | null {
  return (
    types.find((t) => t.code === code)?.id ??
    types.find((t) => t.code === 'other')?.id ??
    null
  )
}
