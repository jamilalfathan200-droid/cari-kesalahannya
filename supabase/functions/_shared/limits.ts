import type { SupabaseClient } from '@supabase/supabase-js'
import { HttpError } from './cors.ts'

// Cost guard (PRD 10): a kill switch, a monthly cap on all AI calls, and daily
// caps per student. Every AI call goes through assertAiAllowed first.

export const DAILY_LIMITS: Record<string, number> = {
  'read-photo': 5,
  'stepping-stones': 3,
  // Plans are made ahead while the student checks the reading; a corrected question needs another.
  'guide-plan': 10,
  'draft-items': 50,
}

const dailyMessages: Record<string, string> = {
  'read-photo':
    'Jatah foto hari ini sudah habis. Coba latihan dari bank soal dulu, ya!',
  'stepping-stones':
    'Jatah soal batu loncatan hari ini sudah habis. Coba lagi besok, ya!',
  'guide-plan': 'Jatah bimbingan hari ini sudah habis. Coba lagi besok, ya!',
  'draft-items': 'Batas draf AI hari ini sudah tercapai. Lanjutkan besok.',
}

export const pausedMessage =
  'Fitur AI sedang istirahat. Latihan dari bank soal tetap bisa dipakai, ya!'

export type UsageStore = {
  /** AI calls since `since`; with `by`, only that user's calls to that function. */
  count(since: Date, by?: { userId: string; fn: string }): Promise<number>
  add(userId: string, fn: string): Promise<void>
}

export type AiConfig = { enabled: boolean; monthlyLimit: number }

export function aiConfig(get = (k: string) => Deno.env.get(k)): AiConfig {
  const limit = Number(get('AI_MONTHLY_CALL_LIMIT') ?? 5000)
  return {
    enabled: get('AI_ENABLED') === 'true',
    monthlyLimit: Number.isFinite(limit) ? limit : 5000,
  }
}

// Days and months follow Asia/Jakarta (UTC+7, no daylight saving).
const JAKARTA = 7 * 3600_000
const DAY = 24 * 3600_000

export function jakartaDayStart(now: Date) {
  return new Date(Math.floor((now.getTime() + JAKARTA) / DAY) * DAY - JAKARTA)
}

export function jakartaMonthStart(now: Date) {
  const local = new Date(now.getTime() + JAKARTA)
  return new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - JAKARTA,
  )
}

/** Throws 503 ai_paused or 429 daily_limit; the caller still has to record the call. */
export async function checkAiAllowed(
  store: UsageStore,
  userId: string,
  fn: string,
  config: AiConfig,
  now = new Date(),
) {
  if (!config.enabled) throw new HttpError(503, 'ai_paused', pausedMessage)
  const daily = DAILY_LIMITS[fn]
  const [month, today] = await Promise.all([
    store.count(jakartaMonthStart(now)),
    daily === undefined ? 0 : store.count(jakartaDayStart(now), { userId, fn }),
  ])
  if (month >= config.monthlyLimit) {
    throw new HttpError(503, 'ai_paused', pausedMessage)
  }
  if (daily !== undefined && today >= daily) {
    throw new HttpError(429, 'daily_limit', dailyMessages[fn])
  }
}

/** checkAiAllowed, then records the call. */
export async function assertAiAllowed(
  store: UsageStore,
  userId: string,
  fn: string,
  config: AiConfig,
  now = new Date(),
) {
  await checkAiAllowed(store, userId, fn, config, now)
  await store.add(userId, fn)
}

export function usageStore(db: SupabaseClient): UsageStore {
  return {
    async count(since, by) {
      let q = db
        .from('ai_usage')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', since.toISOString())
      if (by) q = q.eq('user_id', by.userId).eq('function_name', by.fn)
      const { count, error } = await q
      if (error) throw error
      return count ?? 0
    },
    async add(userId, fn) {
      const { error } = await db
        .from('ai_usage')
        .insert({ user_id: userId, function_name: fn })
      if (error) throw error
    },
  }
}
