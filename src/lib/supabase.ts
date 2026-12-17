import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL
const key: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/**
 * True when the build has Supabase keys. Without them the app runs as the
 * prototype on sample data, so the deployed demo keeps working.
 */
export const live = Boolean(url && key)

let client: Promise<SupabaseClient<Database>> | null = null

/** The Supabase client, loaded on first use so the prototype never downloads it. */
export function supabase(): Promise<SupabaseClient<Database>> {
  if (!url || !key) throw new Error('Supabase is not configured')
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient<Database>(url, key),
  )
  return client
}
