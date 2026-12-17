// Self-contained (only imports mathjs) so Supabase Edge Functions can reuse it.
import {
  addDependencies,
  create,
  divideDependencies,
  evaluateDependencies,
  multiplyDependencies,
  parseDependencies,
  powDependencies,
  subtractDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  UnitDependencies,
  type MathNode,
  type Unit,
} from 'mathjs'

// A small instance: arithmetic and units only, so no matrix, range or import
// functions exist for a typed answer to call.
const math = create({
  evaluateDependencies,
  parseDependencies,
  addDependencies,
  subtractDependencies,
  multiplyDependencies,
  divideDependencies,
  powDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  UnitDependencies,
})

const MAX_LENGTH = 200
const REL_TOLERANCE = 1e-6
const ABS_TOLERANCE = 1e-9

/** Indonesian number style: "100.000" = 100000, "1.234,5" = 1234.5, "2,5" = 2.5. */
function normalizeNumbers(s: string): string {
  return s.replace(/\d[\d.,]*\d/g, (token) => {
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(token))
      return token.replace(/\./g, '').replace(',', '.')
    if (/^\d+,\d+$/.test(token)) return token.replace(',', '.')
    return token
  })
}

/** "1:100.000" gives 100000; anything that is not a map scale gives null. */
export function parseScale(s: string): number | null {
  if (typeof s !== 'string') return null
  const match = /^\s*1\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(normalizeNumbers(s))
  if (!match) return null
  const denominator = Number(match[1])
  return denominator > 0 ? denominator : null
}

export function normalizeMath(s: string): string {
  if (typeof s !== 'string') return ''
  let out = s
    .normalize('NFC')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[×·∙⋅]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\bRp\.?\s*/gi, '')
  out = normalizeNumbers(out)
  if (parseScale(out) === null) out = out.replace(/(\d)\s*:\s*(?=\d)/g, '$1/')
  return (
    out
      // Students write "2 x 3" for times; a letter x next to a number elsewhere stays a variable.
      .replace(/(\d)\s+[xX]\s+(?=\d)/g, '$1*')
      .replace(/\bjam\b/gi, 'h')
      .replace(/\bmenit\b/gi, 'min')
      .replace(/\b(detik|sekon)\b/gi, 's')
      .replace(/\bons\b/gi, '(100 g)')
      .replace(/\bliter\b/gi, 'L')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/** Splits "a = 20 / 4 = 5 m/s^2" into its parts. A leading "=" (a continued line) is allowed; other empty parts are not. */
function splitSides(s: string): string[] | null {
  const parts = normalizeMath(s)
    .split('=')
    .map((p) => p.trim())
  if (parts.length > 1 && parts[0] === '') parts.shift()
  return parts.every((p) => p !== '') ? parts : null
}

function near(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false
  return (
    Math.abs(a - b) <=
    Math.max(ABS_TOLERANCE, REL_TOLERANCE * Math.max(Math.abs(a), Math.abs(b)))
  )
}

function siValue(u: Unit): number {
  // A bare unit like "km" has value null until it is multiplied by a number.
  const value = u.value ?? (math.multiply(1, u) as Unit).value
  return typeof value === 'number' ? value : NaN
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') return near(a, b)
  if (math.isUnit(a) && math.isUnit(b))
    return a.equalBase(b) && near(siValue(a), siValue(b))
  return false
}

function parseSide(side: string): MathNode | number {
  const scale = parseScale(side)
  if (scale !== null) return 1 / scale
  if (side.includes(':')) throw new Error('":" is only allowed in a map scale')
  return math.parse(side)
}

/** Free symbols that are not unit names; they are treated as variables. */
function variables(node: MathNode | number): string[] {
  if (typeof node === 'number') return []
  return node
    .filter((n) => n.type === 'SymbolNode')
    .map((n) => (n as MathNode & { name: string }).name)
    .filter((name) => !math.Unit.isValuelessUnit(name))
}

function evaluateSide(node: MathNode | number, scope: Map<string, number>) {
  return typeof node === 'number' ? node : node.evaluate(scope)
}

// Expressions with variables ("2x", "s / t") are compared at a few fixed points.
const POINTS = [0, 1, 2]
const pointValue = (variable: number, point: number) =>
  (((variable + 1) * 0.7183 + (point + 1) * 1.4142) % 3) + 0.5

function sidesEqual(a: string, b: string): boolean {
  const na = parseSide(a)
  const nb = parseSide(b)
  const names = [...new Set([...variables(na), ...variables(nb)])]
  const points = names.length === 0 ? [0] : POINTS
  return points.every((point) => {
    const scope = new Map(names.map((n, i) => [n, pointValue(i, point)]))
    return valuesEqual(evaluateSide(na, scope), evaluateSide(nb, scope))
  })
}

/**
 * True when two typed answers mean the same value: "13 - 5" = "8", "72 km/jam" = "20 m/s".
 * Units are converted; a number never equals a value with a unit. In a chain
 * like "a = 20 / 4 = 5 m/s^2" the last parts must match, and the first parts
 * too when both answers have a left side. Never throws.
 */
export function mathEqual(a: unknown, b: unknown): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  if (a.length > MAX_LENGTH || b.length > MAX_LENGTH) return false
  try {
    const sa = splitSides(a)
    const sb = splitSides(b)
    if (!sa || !sb) return false
    if (!sidesEqual(sa[sa.length - 1], sb[sb.length - 1])) return false
    return sa.length < 2 || sb.length < 2 || sidesEqual(sa[0], sb[0])
  } catch {
    return false
  }
}
