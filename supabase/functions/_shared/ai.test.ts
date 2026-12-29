import { assert, assertEquals, assertRejects } from '@std/assert'
import { z } from 'zod'
import { callAi } from './ai.ts'
import { HttpError } from './cors.ts'
import * as prompts from './prompts.ts'
import { aiTrace } from './trace.ts'

const schema = z.object({ ok: z.boolean() })
const env: Record<string, string> = {
  CLOUDFLARE_ACCOUNT_ID: ' 0123456789abcdef0123456789abcdef\u200b',
  CLOUDFLARE_API_TOKEN: 'test-key-0123456789\n-0123456789',
}
const get = (k: string) => env[k]
const ask = {
  system: 's',
  parts: [{ type: 'text' as const, text: 'q' }],
  schema,
}

const message = (content: string, finish_reason = 'stop') =>
  Response.json({
    choices: [{ finish_reason, message: { role: 'assistant', content } }],
  })
const refused = (status: number, code: number, text = '') =>
  Response.json({ errors: [{ code, message: text }] }, { status })

/** A fake Workers AI that gives each reply in turn and records what it was asked. */
function fake(replies: (Response | 'timeout')[]) {
  // deno-lint-ignore no-explicit-any
  const calls: { url: string; headers: Headers; body: any }[] = []
  const fetch = (url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: String(url),
      headers: new Headers(init!.headers),
      body: JSON.parse(String(init!.body)),
    })
    const reply = replies[calls.length - 1]
    return reply === 'timeout'
      ? Promise.reject(new DOMException('slow', 'TimeoutError'))
      : Promise.resolve(reply)
  }
  return { deps: { fetch: fetch as typeof globalThis.fetch, get }, calls }
}

const ok = () => message('{"ok":true}')

Deno.test('one good reply: right address, key in a header only', async () => {
  const f = fake([ok()])
  assertEquals(await callAi(ask, f.deps), { ok: true })
  assertEquals(f.calls.length, 1)
  const [{ url, headers, body }] = f.calls
  assertEquals(
    url,
    'https://api.cloudflare.com/client/v4/accounts/0123456789abcdef0123456789abcdef/ai/v1/chat/completions',
  )
  assertEquals(
    headers.get('authorization'),
    'Bearer test-key-0123456789-0123456789',
  )
  assertEquals((url + JSON.stringify(body)).includes('test-key'), false)
  assertEquals(body.model, '@cf/google/gemma-4-26b-a4b-it')
  assertEquals(body.messages[0], { role: 'system', content: 's' })
  assertEquals(body.response_format.json_schema.schema.required, ['ok'])
})

Deno.test('a refused format is asked again without it', async () => {
  const f = fake([refused(400, 8007, 'Failed to compile json grammar'), ok()])
  assertEquals(await callAi(ask, f.deps), { ok: true })
  assertEquals(
    f.calls.map((c) => 'response_format' in c.body),
    [true, false],
  )
  assert(f.calls.every((c) => !c.body.chat_template_kwargs.enable_thinking))
})

Deno.test('a reply inside a code block still counts', async () => {
  const f = fake([message('```json\n{"ok":true}\n```')])
  assertEquals(await callAi(ask, f.deps), { ok: true })
})

Deno.test(
  'an unusable reply, a busy or a slow model is asked again',
  async () => {
    for (const bad of [
      message('not json'),
      message('{"ok":"yes"}'),
      message('{"ok":true}', 'length'),
      new Response('<html>'),
      Response.json({}),
      refused(429, 3040, 'Capacity temporarily exceeded, please try again.'),
      refused(500, 1),
      'timeout' as const,
    ]) {
      const f = fake([bad, message('{"ok":false}')])
      assertEquals(await callAi(ask, f.deps), { ok: false })
      assertEquals(f.calls.length, 2)
    }
  },
)

Deno.test('a late reply gets company; the first good one wins', async () => {
  const f = fake([])
  let asked = 0
  const fetch = () => (asked++ ? Promise.resolve(ok()) : new Promise(() => {}))
  const deps = { ...f.deps, fetch: fetch as unknown as typeof globalThis.fetch }
  assertEquals(await callAi({ ...ask, patience: 5 }, deps), { ok: true })
  assertEquals(asked, 2)
})

Deno.test('wrong shape twice: a friendly 502', async () => {
  const f = fake([message('{"ok":"yes"}'), message('{"nope":1}')])
  const e = await assertRejects(() => callAi(ask, f.deps), HttpError)
  assertEquals([e.status, e.code], [502, 'ai_error'])
  assertEquals(f.calls.length, 2)
})

Deno.test('free allocation spent: says so and does not ask again', async () => {
  const f = fake([
    refused(429, 3036, 'You have used up your daily free allocation'),
  ])
  const e = await assertRejects(() => callAi(ask, f.deps), HttpError)
  assertEquals([e.status, e.code], [503, 'ai_paused'])
  assert(e.message.includes('jam 7 pagi'))
  assertEquals(f.calls.length, 1)
})

Deno.test(
  'a missing or wrongly pasted setting: named to the admin, no call',
  async () => {
    for (const name of Object.keys(env)) {
      for (const value of [undefined, '••••••••', `curl "${env[name]}" -H x`]) {
        const f = fake([ok()])
        const trace: string[] = []
        const pasted = (k: string) => (k === name ? value : env[k])
        await aiTrace.run(trace, () =>
          assertRejects(
            () => callAi(ask, { ...f.deps, get: pasted }),
            HttpError,
          ),
        )
        assertEquals(trace, [`isian salah: ${name}`])
        assertEquals(f.calls.length, 0)
      }
    }
  },
)

Deno.test(
  'every reply shape can be sent, without the limits Workers AI refuses',
  async () => {
    const shapes = Object.entries(prompts).filter(([n]) => n.endsWith('Reply'))
    assertEquals(shapes.length, 11)
    for (const [name, shape] of shapes) {
      const f = fake([ok(), ok()])
      await callAi({ ...ask, schema: shape as z.ZodType }, f.deps).catch(
        () => {},
      )
      const sent = JSON.stringify(f.calls[0].body.response_format)
      assert(!/"(m(ax|in)(Length|imum)|default|\$schema)":/.test(sent), name)
    }
  },
)
