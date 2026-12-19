import type { z } from 'zod'
import { HttpError } from './cors.ts'

// Gemini REST generateContent with JSON output. The reply is parsed and
// checked with zod; one retry on a bad reply, then a friendly error.

export type Part =
  { text: string } | { inlineData: { mimeType: string; data: string } }

export const aiFailed = () =>
  new HttpError(
    502,
    'ai_error',
    'AI-nya belum bisa menjawab. Coba lagi sebentar lagi, ya.',
  )

type Deps = {
  fetch?: typeof fetch
  get?: (key: string) => string | undefined
}

export async function callAi<T>(
  opts: {
    system: string
    parts: Part[]
    schema: z.ZodType<T>
    /** Thinking tokens: 0 for plain copying (photo reading), more for judging. */
    thinkingBudget?: number
  },
  { fetch: send = fetch, get = (k) => Deno.env.get(k) }: Deps = {},
): Promise<T> {
  const key = get('GEMINI_API_KEY')
  if (!key) throw aiFailed()
  // GEMINI_BASE_URL only points tests at a fake server.
  const base =
    get('GEMINI_BASE_URL') ?? 'https://generativelanguage.googleapis.com'
  const model = get('AI_MODEL') ?? 'gemini-flash-latest'
  // Flash models think by default, which made a photo take tens of seconds.
  let thinking = true
  const body = () =>
    JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: 'user', parts: opts.parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        ...(thinking && {
          thinkingConfig: { thinkingBudget: opts.thinkingBudget ?? 1024 },
        }),
      },
    })

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await send(`${base}/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: body(),
    })
    if (!res.ok) {
      console.error('gemini', res.status, (await res.text()).slice(0, 300))
      // A model that rejects this thinking setting gets one free retry without it.
      if (res.status === 400 && thinking) {
        thinking = false
        attempt--
      }
      continue
    }
    const data = await res.json()
    const text = (data?.candidates?.[0]?.content?.parts ?? [])
      .map((p: { text?: string }) => p.text ?? '')
      .join('')
    try {
      const parsed = opts.schema.safeParse(JSON.parse(text))
      if (parsed.success) return parsed.data
      console.error(
        'gemini reply does not match the schema',
        parsed.error.message,
      )
    } catch {
      console.error('gemini reply is not JSON')
    }
  }
  throw aiFailed()
}
