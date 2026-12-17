import type { SupabaseClient } from '@supabase/supabase-js'

const BUCKET = 'homework-photos'

/**
 * Deletes a student completely (PRD F-10): their photos first (Storage API,
 * so the files go too), then the auth user. Every table cascades from
 * profiles, which cascades from auth.users; ai_usage keeps only a null id.
 */
export async function deleteAccount(db: SupabaseClient, userId: string) {
  for (;;) {
    const { data: files, error } = await db.storage
      .from(BUCKET)
      .list(userId, { limit: 1000 })
    if (error) throw error
    if (!files?.length) break
    const { error: removeError } = await db.storage
      .from(BUCKET)
      .remove(files.map((f) => `${userId}/${f.name}`))
    if (removeError) throw removeError
  }
  const { error } = await db.auth.admin.deleteUser(userId)
  if (error) throw error
}
