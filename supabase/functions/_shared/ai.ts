import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import type { z } from 'zod'
import { HttpError } from './cors.ts'
import { aiTrace } from './trace.ts'

// The Claude API with JSON output. The reply is checked with zod; when one
// model fails the other one answers, then a friendly error.

export type Part =
  | Anthropic.Beta.Messages.BetaTextBlockParam
  | Anthropic.Beta.Messages.BetaImageBlockParam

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

/**
 * How long each model thinks. By default both are Haiku (owner's choice, for
 * the cost), so on normal and careful the longer thinking makes it the stronger
 * one. For fast and quick it steps in late and keeps it short.
 */
const THINKING = {
  fast: { lite: 'low', smart: 'low' },
  quick: { lite: 'medium', smart: 'low' },
  normal: { lite: 'medium', smart: 'high' },
  careful: { lite: 'high', smart: 'high' },
} as const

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
  const key = get('ANTHROPIC_API_KEY')
  if (!key) throw aiFailed()
  const client = new Anthropic({
    apiKey: key,
    // Only points tests at a fake server.
    baseURL: get('ANTHROPIC_BASE_URL'),
    fetch: send,
    // The other model is the retry.
    maxRetries: 0,
  })
  const effort = opts.effort ?? 'normal'
  const models = {
    smart: get('CLAUDE_MODEL') ?? 'claude-haiku-5-5',
    lite: get('CLAUDE_FAST_MODEL') ?? 'claude-haiku-5-5',
  }
  const format = betaZodOutputFormat(opts.schema)
  const started = Date.now()

  const finished = new AbortController()

  const ask = async (tier: 'smart' | 'lite'): Promise<T> => {
    const model = models[tier]
    const thinking = THINKING[effort][tier]
    const asked = Date.now()
    let result = 'bad reply'
    try {
      const message = await client.beta.messages.create(
        {
          model,
          // Room for the thinking as well as the reply.
          max_tokens: 16_000,
          system: opts.system,
          messages: [{ role: 'user', content: opts.parts }],
          output_config: { effort: thinking, format },
          // A lesson the safety check stops by mistake goes to another model.
          // Haiku does not take this setting.
          ...(!model.includes('haiku') && {
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default' as const,
          }),
        },
        {
          signal: finished.signal,
          timeout: tier === 'lite' ? 20_000 : 60_000,
        },
      )
      if (message.stop_reason !== 'end_turn') {
        result = String(message.stop_reason)
      } else {
        const text = message.content.findLast((b) => b.type === 'text')
        const parsed = opts.schema.safeParse(JSON.parse(text?.text ?? ''))
        if (parsed.success) {
          result = thinking
          console.log('claude ok', model, thinking, `${Date.now() - started}ms`)
          return parsed.data
        }
      }
      console.error('claude', model, result)
    } catch (e) {
      // Timeout, network, a refused request, or a reply that is not JSON.
      const status = e instanceof Anthropic.APIError ? e.status : undefined
      result = String(status ?? (e as Error).constructor.name)
      // The API's message names settings, never what the student wrote.
      console.error(
        'claude',
        model,
        result,
        status ? (e as Error).message.slice(0, 300) : '',
      )
    } finally {
      aiTrace.getStore()?.push(`${model} ${result} ${Date.now() - asked}ms`)
    }
    throw aiFailed()
  }

  // The second model answers when the first is busy, missing or confused.
  if (effort !== 'fast' && effort !== 'quick') {
    return ask('smart').catch(() => ask('lite'))
  }

  // Someone is waiting: a silent fast model gets company instead of a long wait.
  const first = ask('lite')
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
    return answered ? first : ask('smart')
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
