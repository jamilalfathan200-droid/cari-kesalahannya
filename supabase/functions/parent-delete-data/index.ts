import { deleteAccount } from '../_shared/account.ts'
import { serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'

// F-10: the delete link in the parent email. Public, so guessing tokens is
// slowed down: 10 tries per hour per IP (stored hashed, never the raw IP).

const MAX_PER_HOUR = 10
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function sha256(s: string) {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(s),
  )
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
}

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? ''
    const key = `parent-delete:${await sha256(ip)}`
    await db.from('request_log').insert({ key })
    const { count } = await db
      .from('request_log')
      .select('id', { count: 'exact', head: true })
      .eq('key', key)
      .gte('created_at', new Date(Date.now() - 3600_000).toISOString())
    if ((count ?? 0) > MAX_PER_HOUR) {
      throw new HttpError(
        429,
        'too_many',
        'Terlalu banyak percobaan. Coba lagi 1 jam lagi.',
      )
    }

    const { token } = (body ?? {}) as Record<string, unknown>
    if (typeof token !== 'string' || !UUID.test(token)) throw badRequest()
    const { data: profile } = await db
      .from('profiles')
      .select('id')
      .eq('parent_token', token)
      .maybeSingle()
    if (!profile) {
      throw new HttpError(
        404,
        'not_found',
        'Link ini sudah tidak berlaku. Mungkin datanya sudah dihapus.',
      )
    }
    await deleteAccount(db, profile.id)
    return { ok: true }
  }),
)
