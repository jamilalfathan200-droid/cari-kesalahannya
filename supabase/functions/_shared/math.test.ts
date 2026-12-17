import { assertEquals } from '@std/assert'
import cases from '../../../tests/fixtures/math-cases.json' with { type: 'json' }
import { mathEqual } from '../../../src/lib/check/math.ts'

// The Edge Functions import the app's checker; this runs the shared fixture under Deno.
type Case = { a: string; b: string; equal: boolean }

for (const c of [...cases.required, ...cases.more] as Case[]) {
  Deno.test(`mathEqual ${c.a} ${c.equal ? '=' : '≠'} ${c.b}`, () => {
    assertEquals(mathEqual(c.a, c.b), c.equal)
  })
}
