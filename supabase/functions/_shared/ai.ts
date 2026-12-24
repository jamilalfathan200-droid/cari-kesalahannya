import { z } from 'zod'
import { HttpError } from './cors.ts'
import { aiTrace } from './trace.ts'

// Cloudflare Workers AI (free plan) with JSON output, through its
// OpenAI-compatible address. The reply is checked with zod; a failed call is
// tried once more, then the student gets a friendly error.

export type Part =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } }

export const aiFailed = () =>
  new HttpError(
    502,
    'ai_error',
    'AI-nya belum bisa menjawab. Coba lagi sebentar lagi, ya.',
  )

const quotaUsed = () =>
  new HttpError(
    503,
    'ai_paused',
    'Jatah AI hari ini sudah habis. Jatahnya terisi lagi jam 7 pagi WIB. Latihan dari bank soal tetap bisa dipakai, ya!',
  )

type Deps = {
  fetch?: typeof fetch
  get?: (key: string) => string | undefined
}

/** The free allocation is spent: Workers AI error 3036. A busy model is 3040. */
const isQuotaUsed = (status: number, text: string) =>
  status === 429 && /\b3036\b|daily free allocation/.test(text)

/**
 * The reply's shape without text lengths and number bounds: Workers AI refuses
 * some of them (error 8007). zod still checks them on the reply.
 */
const shapeOf = (schema: z.ZodType) =>
  JSON.parse(
    JSON.stringify(z.toJSONSchema(schema), (key, value) =>
      /^(\$schema|default|minimum|maximum|minLength|maxLength)$/.test(key)
        ? undefined
        : value,
    ),
  )

/** A copied setting without the line breaks and invisible characters phones add. */
const clean = (value = '') =>
  value.replace(/[\s\u200b-\u200f\u2060\ufeff]/g, '')

export async function callAi<T>(
  opts: {
    system: string
    parts: Part[]
    schema: z.ZodType<T>
    /** After this many ms without a reply, ask once more beside it and take the first good one. */
    patience?: number
  },
  { fetch: send = fetch, get = (k) => Deno.env.get(k) }: Deps = {},
): Promise<T> {
  const account = clean(get('CLOUDFLARE_ACCOUNT_ID'))
  const token = clean(get('CLOUDFLARE_API_TOKEN'))
  // Something else was pasted: name the setting for the admin, never its value.
  const wrong = [
    !/^[0-9a-f]{32}$/.test(account) && 'CLOUDFLARE_ACCOUNT_ID',
    !/^[\w-]{30,100}$/.test(token) && 'CLOUDFLARE_API_TOKEN',
  ].filter(Boolean)
  if (wrong.length) {
    aiTrace.getStore()?.push(`isian salah: ${wrong.join(', ')}`)
    throw aiFailed()
  }
  // The base URL only points tests at a fake server.
  const base = get('CLOUDFLARE_BASE_URL') ?? 'https://api.cloudflare.com'
  const model = get('CLOUDFLARE_MODEL') ?? '@cf/google/gemma-4-26b-a4b-it'
  const body = {
    model,
    messages: [
      { role: 'system', content: opts.system },
      { role: 'user', content: opts.parts },
    ],
    max_completion_tokens: 8000,
    // Thinking can use up the whole reply and leave it empty.
    chat_template_kwargs: { enable_thinking: false },
  }
  const response_format = {
    type: 'json_schema',
    json_schema: { name: 'reply', schema: shapeOf(opts.schema) },
  }

  const stop = new AbortController()
  const ask = async (format: object): Promise<T> => {
    const asked = Date.now()
    let result = 'bad reply'
    try {
      const res = await send(
        `${base}/client/v4/accounts/${account}/ai/v1/chat/completions`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...body, ...format }),
          // Two tries fit in the 150 s an Edge Function may take.
          signal: AbortSignal.any([AbortSignal.timeout(60_000), stop.signal]),
        },
      )
      const text = await res.text()
      if (!res.ok) {
        const code = text.match(/"code":\s*"?(\d+)/)?.[1]
        result = [res.status, code].filter(Boolean).join('/')
        // The API's message names settings, never what the student wrote.
        console.error('ai', model, result, text.slice(0, 300))
        if (isQuotaUsed(res.status, text)) throw quotaUsed()
        throw aiFailed()
      }
      const choice = JSON.parse(text).choices?.[0]
      if (choice?.finish_reason !== 'stop') {
        result = String(choice?.finish_reason)
        throw aiFailed()
      }
      // Some replies come wrapped in a ```json block.
      const reply = String(choice.message?.content ?? '')
        .trim()
        .replace(/^```(?:json)?\s*|\s*```$/g, '')
      const parsed = opts.schema.safeParse(JSON.parse(reply))
      if (!parsed.success) {
        // Which field was wrong, never what it said.
        const [{ path, code }] = parsed.error.issues
        result = ['bad reply', path.join('.'), code].filter(Boolean).join(' ')
        throw aiFailed()
      }
      result = 'ok'
      return parsed.data
    } catch (e) {
      if (e instanceof HttpError) throw e
      // Timeout, network, or a reply that is not JSON.
      result = (e as Error).name
      throw aiFailed()
    } finally {
      // The slower of two tries is dropped once the other has answered.
      if (!stop.signal.aborted) {
        const line = `${model} ${result} ${Date.now() - asked}ms`
        console.log('ai', line)
        aiTrace.getStore()?.push(line)
      }
    }
  }

  const first = ask({ response_format })
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<'late'>((r) => {
    timer = setTimeout(() => r('late'), opts.patience ?? 60_000)
  })
  // The prompt describes the shape too, in case the format was refused.
  const second = Promise.race([first, late]).then(
    (r) => (r === 'late' ? ask({}) : first),
    (e) => {
      // Asking again cannot bring the daily allocation back.
      if (e.code === 'ai_paused') throw e
      return ask({})
    },
  )
  try {
    return await Promise.any([first, second])
  } catch (e) {
    const { errors } = e as AggregateError
    throw errors.find((x) => x.code === 'ai_paused') ?? errors[0]
  } finally {
    clearTimeout(timer)
    stop.abort()
  }
}
