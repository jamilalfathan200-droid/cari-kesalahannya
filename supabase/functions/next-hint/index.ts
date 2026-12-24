import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler } from '../_shared/cors.ts'

// F-05: "Minta petunjuk lagi". No AI call; hints 2 and 3 were stored by check-work.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const { session_id } = (body ?? {}) as Record<string, unknown>
    if (typeof session_id !== 'string') throw badRequest()

    const { data: session } = await db
      .from('photo_sessions')
      .select('id, status, hint_level, ai_result, revealed')
      .eq('id', session_id)
      .eq('user_id', user.id)
      .eq('mode', 'check')
      .maybeSingle()
    if (!session || session.status !== 'tutoring') throw badRequest()

    const level = Math.min(session.hint_level + 1, 3)
    const hints = [1, 2, 3]
      .slice(0, level)
      .map((n) => String(session.ai_result?.[`hint_${n}`] ?? ''))
    // The reply carries the new state, so the page needs no second request.
    const state = {
      hint_level: level,
      revealed: { ...session.revealed, hints },
    }
    const { error } = await db
      .from('photo_sessions')
      .update(state)
      .eq('id', session.id)
    if (error) throw error
    return state
  }),
)
