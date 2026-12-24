import { assert, assertEquals, assertRejects } from '@std/assert'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { callAi } from './ai.ts'
import { HttpError } from './cors.ts'
import * as prompts from './prompts.ts'

const schema = z.object({ ok: z.boolean() })
const env: Record<string, string> = {
  ANTHROPIC_API_KEY: 'test-key',
  CLAUDE_MODEL: 'm',
  CLAUDE_FAST_MODEL: 'haiku',
}
const get = (k: string) => env[k]
const ask = {
  system: 's',
  parts: [{ type: 'text' as const, text: 'q' }],
  schema,
}

const message = (text: string, stop_reason = 'end_turn') =>
  Response.json({
    type: 'message',
    role: 'assistant',
    stop_reason,
    content: [
      { type: 'thinking', thinking: '', signature: 'x' },
      { type: 'text', text },
    ],
  })

type Reply = Response | 'timeout' | 'silent'

/** A fake Claude API that gives each reply in turn and records what it was asked. */
function fake(replies: Reply[]) {
  // deno-lint-ignore no-explicit-any
  const calls: { url: string; headers: Headers; body: any }[] = []
  const fetch = (url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: String(url),
      headers: new Headers(init!.headers),
      body: JSON.parse(String(init!.body)),
    })
    const reply = replies[calls.length - 1]
    if (reply === 'timeout') {
      return Promise.reject(new DOMException('slow', 'TimeoutError'))
    }
    if (reply === 'silent') {
      return new Promise<Response>((_, reject) =>
        init!.signal!.addEventListener('abort', () =>
          reject(new DOMException('stopped', 'AbortError')),
        ),
      )
    }
    return Promise.resolve(reply)
  }
  return {
    deps: { fetch: fetch as typeof globalThis.fetch, get },
    calls,
    asked: () => calls.map((c) => [c.body.model, c.body.output_config.effort]),
  }
}

const ok = () => message('{"ok":true}')

Deno.test('one good reply: right address, key in a header only', async () => {
  const f = fake([ok()])
  assertEquals(await callAi(ask, f.deps), { ok: true })
  assertEquals(f.calls.length, 1)
  const [{ url, headers, body }] = f.calls
  assertEquals(new URL(url).pathname, '/v1/messages')
  assertEquals(headers.get('authorization'), 'Bearer test-key')
  assertEquals((url + JSON.stringify(body)).includes('test-key'), false)
  assertEquals(body.system, 's')
  assertEquals(body.output_config.format.type, 'json_schema')
  assertEquals(body.output_config.format.schema.required, ['ok'])
})

Deno.test('Haiku is never sent the refusal fallback', async () => {
  const f = fake([message('', 'refusal'), ok()])
  await callAi(ask, f.deps)
  assertEquals(
    f.calls.map((c) => [c.body.model, c.body.fallbacks]),
    [
      ['m', 'default'],
      ['haiku', undefined],
    ],
  )
  assertEquals(
    f.calls.map((c) => c.headers.get('anthropic-beta')),
    ['server-side-fallback-2026-07-01', null],
  )
})

Deno.test('an unusable reply moves on to the other model', async () => {
  for (const bad of [
    message('not json'),
    message('{"ok":"yes"}'),
    message('{"ok":true}', 'max_tokens'),
    message('{"ok":true}', 'schema_enforcement_failed'),
  ]) {
    const f = fake([bad, message('{"ok":false}')])
    assertEquals(await callAi(ask, f.deps), { ok: false })
    assertEquals(f.calls.length, 2)
  }
})

Deno.test('wrong shape twice: a friendly 502', async () => {
  const f = fake([message('{"ok":"yes"}'), message('{"nope":1}')])
  const e = await assertRejects(() => callAi(ask, f.deps), HttpError)
  assertEquals([e.status, e.code], [502, 'ai_error'])
  assertEquals(f.calls.length, 2)
})

Deno.test('no API key: fails without calling out', async () => {
  const f = fake([ok()])
  await assertRejects(
    () => callAi(ask, { ...f.deps, get: () => undefined }),
    HttpError,
  )
  assertEquals(f.calls.length, 0)
})

Deno.test('each effort picks its model and how long it thinks', async () => {
  const f = fake([ok(), ok(), ok(), ok()])
  for (const effort of ['fast', 'quick', 'normal', 'careful'] as const) {
    await callAi({ ...ask, effort }, f.deps)
  }
  assertEquals(f.asked(), [
    ['haiku', 'low'],
    ['haiku', 'medium'],
    ['m', 'high'],
    ['m', 'high'],
  ])
})

Deno.test('without model settings everything runs on Haiku', async () => {
  const f = fake([message('not json'), ok()])
  const onlyKey = (k: string) =>
    k === 'ANTHROPIC_API_KEY' ? 'test-key' : undefined
  await callAi(ask, { ...f.deps, get: onlyKey })
  assertEquals(f.asked(), [
    ['claude-haiku-5-5', 'high'],
    ['claude-haiku-5-5', 'medium'],
  ])
  assertEquals(
    f.calls.map((c) => c.body.fallbacks),
    [undefined, undefined],
  )
})

Deno.test('a busy or slow model hands over at once', async () => {
  const no = (status: number) => new Response('{}', { status })
  for (const bad of [no(429), no(529), no(404), no(400), 'timeout' as const]) {
    const f = fake([bad, ok()])
    await callAi({ ...ask, effort: 'fast' }, f.deps)
    assertEquals(f.asked(), [
      ['haiku', 'low'],
      ['m', 'low'],
    ])
  }
})

Deno.test('a silent fast model does not keep the student waiting', async () => {
  const f = fake(['silent', ok()])
  assertEquals(
    await callAi({ ...ask, effort: 'quick' }, { ...f.deps, backupAfterMs: 5 }),
    { ok: true },
  )
  assertEquals(
    f.asked().map(([model]) => model),
    ['haiku', 'm'],
  )
})

Deno.test('every reply shape can be sent as an output format', () => {
  const shapes = Object.entries(prompts).filter(([n]) => n.endsWith('Reply'))
  assertEquals(shapes.length, 8)
  for (const [name, shape] of shapes) {
    const { schema } = betaZodOutputFormat(shape as z.ZodType)
    const text = JSON.stringify(schema)
    // The API refuses these keywords; the SDK turns them into descriptions.
    for (const word of ['maxLength', 'minimum', 'maxItems', 'default']) {
      assert(!text.includes(`"${word}":`), `${name} still has ${word}`)
    }
  }
})
