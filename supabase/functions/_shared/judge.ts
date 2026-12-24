import type { SupabaseClient } from '@supabase/supabase-js'
import { callAi } from './ai.ts'
import { aiConfig, checkAiAllowed, usageStore } from './limits.ts'
import { checkStepReply } from './prompts.ts'

/** Is the student's answer right? The fast model decides; an unsure "no" gets a second look by the stronger one. */
export async function judge(
  db: SupabaseClient,
  userId: string,
  system: string,
  text: string,
): Promise<boolean> {
  for (const effort of ['fast', 'normal'] as const) {
    const store = usageStore(db)
    await checkAiAllowed(store, userId, 'check-step', aiConfig())
    const [reply] = await Promise.all([
      callAi({ system, parts: [{ text }], schema: checkStepReply, effort }),
      store.add(userId, 'check-step'),
    ])
    if (reply.is_correct || reply.confidence >= 0.7) return reply.is_correct
  }
  return false
}
