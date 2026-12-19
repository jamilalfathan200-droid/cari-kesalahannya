import { assertEquals, assertRejects } from '@std/assert'
import { z } from 'zod'
import { callAi } from './ai.ts'
import { HttpError } from './cors.ts'

const schema = z.object({ ok: z.boolean() })
const env: Record<string, string> = {
  GEMINI_API_KEY: 'test-key',
  AI_MODEL: 'm',
}
const get = (k: string) => env[k]

/** A fake Gemini that answers with each text in turn. */
function fakeGemini(texts: string[]) {
  const calls: { url: string; init: RequestInit }[] = []
  const fetch = (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init! })
    const text = texts[calls.length - 1] ?? ''
    return Promise.resolve(
      Response.json({ candidates: [{ content: { parts: [{ text }] } }] }),
    )
  }
  return { fetch: fetch as typeof globalThis.fetch, calls }
}

Deno.test(
  'valid JSON passes on the first call; the key goes in a header',
  async () => {
    const g = fakeGemini(['{"ok":true}'])
    const out = await callAi(
      { system: 's', parts: [{ text: 'q' }], schema },
      { fetch: g.fetch, get },
    )
    assertEquals(out, { ok: true })
    assertEquals(g.calls.length, 1)
    assertEquals(g.calls[0].url.includes('test-key'), false)
    assertEquals(
      (g.calls[0].init.headers as Record<string, string>)['x-goog-api-key'],
      'test-key',
    )
    const body = JSON.parse(String(g.calls[0].init.body))
    assertEquals(body.generationConfig.responseMimeType, 'application/json')
    assertEquals(g.calls[0].url.endsWith('/models/m:generateContent'), true)
  },
)

Deno.test('bad JSON, then a valid reply: one retry', async () => {
  const g = fakeGemini(['not json', '{"ok":false}'])
  assertEquals(
    await callAi({ system: 's', parts: [], schema }, { fetch: g.fetch, get }),
    { ok: false },
  )
  assertEquals(g.calls.length, 2)
})

Deno.test('wrong shape twice: a friendly 502', async () => {
  const g = fakeGemini(['{"ok":"yes"}', '{"nope":1}'])
  const e = await assertRejects(
    () => callAi({ system: 's', parts: [], schema }, { fetch: g.fetch, get }),
    HttpError,
  )
  assertEquals([e.status, e.code], [502, 'ai_error'])
  assertEquals(g.calls.length, 2)
})

Deno.test('no API key: fails without calling out', async () => {
  const g = fakeGemini(['{"ok":true}'])
  await assertRejects(
    () =>
      callAi(
        { system: 's', parts: [], schema },
        { fetch: g.fetch, get: () => undefined },
      ),
    HttpError,
  )
  assertEquals(g.calls.length, 0)
})

Deno.test('thinking is capped; photo reading can turn it off', async () => {
  const g = fakeGemini(['{"ok":true}', '{"ok":true}'])
  await callAi({ system: 's', parts: [], schema }, { fetch: g.fetch, get })
  await callAi(
    { system: 's', parts: [], schema, thinkingBudget: 0 },
    { fetch: g.fetch, get },
  )
  const budgets = g.calls.map(
    (c) =>
      JSON.parse(String(c.init.body)).generationConfig.thinkingConfig
        .thinkingBudget,
  )
  assertEquals(budgets, [1024, 0])
})

Deno.test(
  'a model that rejects a thinking setting gets thinkingLevel, then none',
  async () => {
    const bodies: string[] = []
    const fetch = (_url: string | URL | Request, init?: RequestInit) => {
      bodies.push(String(init!.body))
      return Promise.resolve(
        bodies.length <= 2
          ? new Response('thinking not supported', { status: 400 })
          : Response.json({
              candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
            }),
      )
    }
    const out = await callAi(
      { system: 's', parts: [], schema, thinkingBudget: 0 },
      { fetch: fetch as typeof globalThis.fetch, get },
    )
    assertEquals(out, { ok: true })
    const configs = bodies.map(
      (b) => JSON.parse(b).generationConfig.thinkingConfig,
    )
    assertEquals(configs, [
      { thinkingBudget: 0 },
      { thinkingLevel: 'minimal' },
      undefined,
    ])
  },
)
