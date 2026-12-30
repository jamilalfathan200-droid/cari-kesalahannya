import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { mayUseStudyAi } from '../../../src/lib/features.ts'
import { HttpError } from './cors.ts'

// Service role: bypasses RLS, so every query in the functions filters by the caller's id.
export function serviceClient(): SupabaseClient {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
}

export type Caller = {
  id: string
  level: 'SMP' | 'SMA'
  grade: number
  role: 'student' | 'admin'
  study_ai_notice_at: string | null
}

/** The signed-in caller's id, profile or not (a half-finished sign-up can still delete itself). */
export async function requireAuthId(
  req: Request,
  db: SupabaseClient,
): Promise<string> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  const user = token ? (await db.auth.getUser(token)).data.user : null
  if (!user) throw new HttpError(401, 'unauthorized', 'Masuk dulu, ya.')
  return user.id
}

const NOBODY = '00000000-0000-0000-0000-000000000000'

function claimedId(req: Request): string {
  try {
    const payload = req.headers.get('Authorization')!.split('.')[1]
    const { sub } = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/')),
    )
    return typeof sub === 'string' && /^[0-9a-f-]{36}$/.test(sub) ? sub : NOBODY
  } catch {
    return NOBODY
  }
}

/** The signed-in caller from the Authorization header, with their profile. */
export async function requireUser(
  req: Request,
  db: SupabaseClient,
): Promise<Caller> {
  // The unverified id only saves waiting: the profile counts once Auth confirms it.
  const claimed = claimedId(req)
  const [id, { data: profile }] = await Promise.all([
    requireAuthId(req, db),
    db
      .from('profiles')
      .select('id, level, grade, role, study_ai_notice_at')
      .eq('id', claimed)
      .maybeSingle(),
  ])
  if (!profile || profile.id !== id) {
    throw new HttpError(403, 'no_profile', 'Lengkapi profilmu dulu, ya.')
  }
  return profile as Caller
}

/** The study tools open once the parent was told about them (src/lib/features.ts). */
export function requireStudyAi(user: Caller) {
  if (!mayUseStudyAi(user)) {
    throw new HttpError(
      403,
      'not_open',
      'Fitur ini dibuka setelah orang tuamu mendapat kabar lewat email.',
    )
  }
}
