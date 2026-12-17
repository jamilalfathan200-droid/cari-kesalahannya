import { createClient, type SupabaseClient } from '@supabase/supabase-js'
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

/** The signed-in caller from the Authorization header, with their profile. */
export async function requireUser(
  req: Request,
  db: SupabaseClient,
): Promise<Caller> {
  const id = await requireAuthId(req, db)
  const { data: profile } = await db
    .from('profiles')
    .select('id, level, grade, role')
    .eq('id', id)
    .maybeSingle()
  if (!profile) {
    throw new HttpError(403, 'no_profile', 'Lengkapi profilmu dulu, ya.')
  }
  return profile as Caller
}
