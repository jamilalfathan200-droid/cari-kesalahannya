import { assertEquals, assertRejects } from '@std/assert'
import { HttpError } from './cors.ts'
import {
  aiConfig,
  assertAiAllowed,
  jakartaDayStart,
  jakartaMonthStart,
  type UsageStore,
} from './limits.ts'

type Row = { userId: string; fn: string; at: Date }

function memoryStore(rows: Row[] = []): UsageStore & { rows: Row[] } {
  return {
    rows,
    count: (since, by) =>
      Promise.resolve(
        rows.filter(
          (r) =>
            r.at >= since &&
            (!by || (r.userId === by.userId && r.fn === by.fn)),
        ).length,
      ),
    add: (userId, fn) => {
      rows.push({ userId, fn, at: new Date() })
      return Promise.resolve()
    },
  }
}

const on = { enabled: true, monthlyLimit: 5000 }
const code = async (p: Promise<unknown>) => {
  const e = await assertRejects(() => p, HttpError)
  return `${e.status} ${e.code}`
}

Deno.test('Jakarta day starts at 17:00 UTC the day before', () => {
  assertEquals(
    jakartaDayStart(new Date('2026-12-17T16:59:00Z')).toISOString(),
    '2026-12-16T17:00:00.000Z',
  )
  assertEquals(
    jakartaDayStart(new Date('2026-12-17T17:00:00Z')).toISOString(),
    '2026-12-17T17:00:00.000Z',
  )
})

Deno.test('Jakarta month starts on the 1st, 00:00 WIB', () => {
  assertEquals(
    jakartaMonthStart(new Date('2026-12-31T18:00:00Z')).toISOString(),
    '2026-12-31T17:00:00.000Z',
  )
  assertEquals(
    jakartaMonthStart(new Date('2026-12-17T08:00:00Z')).toISOString(),
    '2026-11-30T17:00:00.000Z',
  )
})

Deno.test('config: AI is off unless AI_ENABLED is exactly true', () => {
  assertEquals(
    aiConfig(() => undefined),
    { enabled: false, monthlyLimit: 5000 },
  )
  const env: Record<string, string> = {
    AI_ENABLED: 'true',
    AI_MONTHLY_CALL_LIMIT: '100',
  }
  assertEquals(
    aiConfig((k) => env[k]),
    { enabled: true, monthlyLimit: 100 },
  )
})

Deno.test(
  'the 6th photo of the day is refused; other students are not affected',
  async () => {
    const store = memoryStore()
    for (let i = 0; i < 5; i++)
      await assertAiAllowed(store, 'a', 'read-photo', on)
    assertEquals(
      await code(assertAiAllowed(store, 'a', 'read-photo', on)),
      '429 daily_limit',
    )
    await assertAiAllowed(store, 'b', 'read-photo', on)
    await assertAiAllowed(store, 'a', 'check-work', on)
    assertEquals(store.rows.length, 7)
  },
)

Deno.test('yesterday (WIB) does not count toward today', async () => {
  const now = new Date('2026-12-17T03:00:00Z') // 10:00 WIB
  const yesterday = new Date('2026-12-16T16:00:00Z') // 23:00 WIB the day before
  const store = memoryStore(
    Array.from({ length: 5 }, () => ({
      userId: 'a',
      fn: 'read-photo',
      at: yesterday,
    })),
  )
  await assertAiAllowed(store, 'a', 'read-photo', on, now)
})

Deno.test(
  'kill switch and monthly cap pause AI without recording a call',
  async () => {
    const store = memoryStore()
    assertEquals(
      await code(
        assertAiAllowed(store, 'a', 'check-work', { ...on, enabled: false }),
      ),
      '503 ai_paused',
    )
    await assertAiAllowed(store, 'a', 'check-work', { ...on, monthlyLimit: 1 })
    assertEquals(
      await code(
        assertAiAllowed(store, 'b', 'check-work', { ...on, monthlyLimit: 1 }),
      ),
      '503 ai_paused',
    )
    assertEquals(store.rows.length, 1)
  },
)
