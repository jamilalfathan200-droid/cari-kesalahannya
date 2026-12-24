import { assertEquals, assertRejects } from '@std/assert'
import { z } from 'zod'
import { callAi } from './ai.ts'
import { HttpError } from './cors.ts'

const schema = z.object({ ok: z.boolean() })
const env: Record<string, string> = {
  GEMINI_API_KEY: 'test-key',
  AI_MODEL: 'm',
  AI_FAST_MODEL: 'm-lite',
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

Deno.test('bad JSON, then a valid reply from the other model', async () => {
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

/** Replies with each status in turn (200 = a good reply); records model and thinking. */
function scripted(statuses: number[]) {
  const seen: unknown[] = []
  const fetch = (url: string | URL | Request, init?: RequestInit) => {
    const status = statuses[seen.length]
    seen.push([
      /models\/(.+):/.exec(String(url))![1],
      JSON.parse(String(init!.body)).generationConfig.thinkingConfig,
    ])
    if (status === 0) {
      return Promise.reject(new DOMException('slow', 'TimeoutError'))
    }
    return Promise.resolve(
      status === 200
        ? Response.json({
            candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
          })
        : new Response('no', { status }),
    )
  }
  return { deps: { fetch: fetch as typeof globalThis.fetch, get }, seen }
}

Deno.test('each effort starts with a setting its model accepts', async () => {
  const s = scripted([200, 200, 200, 200])
  const ask = { system: 's', parts: [], schema }
  await callAi({ ...ask, effort: 'fast' }, s.deps)
  await callAi({ ...ask, effort: 'quick' }, s.deps)
  await callAi(ask, s.deps)
  await callAi({ ...ask, effort: 'careful' }, s.deps)
  assertEquals(s.seen, [
    ['m-lite', { thinkingLevel: 'minimal' }],
    ['m-lite', { thinkingLevel: 'low' }],
    ['m', { thinkingLevel: 'low' }],
    ['m', { thinkingLevel: 'medium' }],
  ])
})

Deno.test(
  'a refused thinking setting moves to the next one, same model',
  async () => {
    const s = scripted([400, 400, 200])
    await callAi({ system: 's', parts: [], schema }, s.deps)
    assertEquals(s.seen, [
      ['m', { thinkingLevel: 'low' }],
      ['m', { thinkingBudget: 1024 }],
      ['m', undefined],
    ])
  },
)

Deno.test(
  'a busy or slow model hands over to the other one at once',
  async () => {
    for (const status of [429, 503, 404, 0]) {
      const s = scripted([status, 200])
      await callAi({ system: 's', parts: [], schema, effort: 'fast' }, s.deps)
      assertEquals(s.seen, [
        ['m-lite', { thinkingLevel: 'minimal' }],
        ['m', { thinkingLevel: 'low' }],
      ])
    }
  },
)

Deno.test('a silent fast model does not keep the student waiting', async () => {
  const asked: string[] = []
  const fetch = (url: string | URL | Request, init?: RequestInit) => {
    asked.push(/models\/(.+):/.exec(String(url))![1])
    if (asked.length === 1) {
      return new Promise<Response>((_, reject) =>
        init!.signal!.addEventListener('abort', () =>
          reject(init!.signal!.reason),
        ),
      )
    }
    return Promise.resolve(
      Response.json({
        candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
      }),
    )
  }
  const out = await callAi(
    { system: 's', parts: [], schema, effort: 'quick' },
    { fetch: fetch as typeof globalThis.fetch, get, backupAfterMs: 5 },
  )
  assertEquals(out, { ok: true })
  assertEquals(asked, ['m-lite', 'm'])
})
