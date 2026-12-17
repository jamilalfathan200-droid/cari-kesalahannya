import { serviceClient } from '../_shared/auth.ts'
import { handler, HttpError } from '../_shared/cors.ts'

// F-10: daily (Supabase Cron, 03:00 WIB) removal of homework photos older
// than 7 days, including photos whose session never started. The reading
// text stays; image_path becomes null.

Deno.serve(
  handler(async (_body, req) => {
    const secret = Deno.env.get('CRON_SECRET')
    if (!secret || req.headers.get('x-cron-secret') !== secret) {
      throw new HttpError(401, 'unauthorized', 'Tidak diizinkan.')
    }
    const db = serviceClient()
    const { data: paths, error } = await db.rpc('old_photo_paths', { days: 7 })
    if (error) throw error
    const names = (paths ?? []) as string[]
    for (let i = 0; i < names.length; i += 100) {
      const batch = names.slice(i, i + 100)
      const { error: removeError } = await db.storage
        .from('homework-photos')
        .remove(batch)
      if (removeError) throw removeError
      const { error: updateError } = await db
        .from('photo_sessions')
        .update({ image_path: null })
        .in('image_path', batch)
      if (updateError) throw updateError
    }
    // The parent-link rate limit only needs the last hour.
    await db
      .from('request_log')
      .delete()
      .lt('created_at', new Date(Date.now() - 86_400_000).toISOString())
    return { deleted: names.length }
  }),
)
