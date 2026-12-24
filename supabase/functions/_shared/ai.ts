import type { z } from 'zod'
import { HttpError } from './cors.ts'
import { aiTrace } from './trace.ts'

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
  /** Silence from the fast model before the stronger one is asked as well. */
  backupAfterMs?: number
}

/**
 * fast: the student is waiting on a short reply (reading, judging one answer).
 * quick: the student is waiting too, but the AI has to solve something first.
 * careful: the student said the first reading was wrong.
 */
type Effort = 'fast' | 'quick' | 'normal' | 'careful'

// Google's newest Flash models refuse "minimal" and thinkingBudget with a 400;
// Flash-Lite takes "minimal". Starting with a refused setting costs a round trip.
function thinkingSettings(model: string, effort: Effort) {
  const [level, budget] =
    effort === 'careful'
      ? ['medium', 2048]
      : effort === 'fast' && model.includes('lite')
        ? ['minimal', 0]
        : ['low', effort === 'fast' ? 0 : 1024]
  return [
    { thinkingLevel: level },
    ...(level === 'minimal' ? [{ thinkingLevel: 'low' }] : []),
    { thinkingBudget: budget },
    null,
  ]
}

export async function callAi<T>(
  opts: {
    system: string
    parts: Part[]
    schema: z.ZodType<T>
    effort?: Effort
  },
  {
    fetch: send = fetch,
    get = (k) => Deno.env.get(k),
    backupAfterMs = 4000,
  }: Deps = {},
): Promise<T> {
  const key = get('GEMINI_API_KEY')
  if (!key) throw aiFailed()
  // GEMINI_BASE_URL only points tests at a fake server.
  const base =
    get('GEMINI_BASE_URL') ?? 'https://generativelanguage.googleapis.com'
  const effort = opts.effort ?? 'normal'
  const smart = get('AI_MODEL') ?? 'gemini-flash-latest'
  const lite = get('AI_FAST_MODEL') ?? 'gemini-flash-lite-latest'
  const started = Date.now()

  const finished = new AbortController()

  const ask = async (model: string): Promise<T> => {
    for (const thinkingConfig of thinkingSettings(model, effort)) {
      const asked = Date.now()
      const note = (result: string | number) =>
        aiTrace.getStore()?.push(`${model} ${result} ${Date.now() - asked}ms`)
      try {
        const res = await send(
          `${base}/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': key,
            },
            // No temperature: Gemini 3 can loop (and stall) below its default.
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: opts.system }] },
              contents: [{ role: 'user', parts: opts.parts }],
              generationConfig: {
                responseMimeType: 'application/json',
                ...(thinkingConfig && { thinkingConfig }),
              },
            }),
            signal: AbortSignal.any([
              finished.signal,
              AbortSignal.timeout(model === lite ? 20_000 : 60_000),
            ]),
          },
        )
        if (!res.ok) {
          note(res.status)
          console.error(
            'gemini',
            model,
            res.status,
            (await res.text()).slice(0, 300),
          )
          if (res.status === 400) continue // try the next thinking setting
          break
        }
        const data = await res.json()
        const text = (data?.candidates?.[0]?.content?.parts ?? [])
          .map((p: { text?: string }) => p.text ?? '')
          .join('')
        const parsed = opts.schema.safeParse(JSON.parse(text))
        if (parsed.success) {
          note(JSON.stringify(thinkingConfig))
          console.log(
            'gemini ok',
            model,
            JSON.stringify(thinkingConfig),
            `${Date.now() - started}ms`,
          )
          return parsed.data
        }
        note('bad reply')
        console.error('gemini reply does not match the schema', model)
      } catch (e) {
        // Timeout, network, or a reply that is not JSON.
        note((e as Error).name)
        console.error('gemini', model, (e as Error).name)
      }
      break
    }
    throw aiFailed()
  }

  // The second model answers when the first is busy, missing or confused.
  if (effort !== 'fast' && effort !== 'quick') {
    return ask(smart).catch(() => ask(lite))
  }

  // Someone is waiting: a silent fast model gets company instead of a long wait.
  const first = ask(lite)
  let timer: ReturnType<typeof setTimeout> | undefined
  const silence = new Promise<false>((done) => {
    timer = setTimeout(() => done(false), backupAfterMs)
  })
  const backup = async () => {
    const answered = await Promise.race([
      first.then(
        () => true,
        () => false,
      ),
      silence,
    ])
    return answered ? first : ask(smart)
  }
  try {
    return await Promise.any([first, backup()])
  } catch {
    throw aiFailed()
  } finally {
    clearTimeout(timer)
    finished.abort()
  }
}
