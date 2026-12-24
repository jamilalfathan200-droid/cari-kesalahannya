import type { SupabaseClient } from '@supabase/supabase-js'
import { callAi } from './ai.ts'
import { aiConfig, assertAiAllowed, usageStore } from './limits.ts'
import { checkStepReply } from './prompts.ts'

/** Is the student's answer right? The fast model decides; an unsure "no" gets a second look by the stronger one. */
export async function judge(
  db: SupabaseClient,
  userId: string,
  system: string,
  text: string,
): Promise<boolean> {
  for (const effort of ['fast', 'normal'] as const) {
    await assertAiAllowed(usageStore(db), userId, 'check-step', aiConfig())
    const reply = await callAi({
      system,
      parts: [{ text }],
      schema: checkStepReply,
      effort,
    })
    if (reply.is_correct || reply.confidence >= 0.8) return reply.is_correct
  }
  return false
}
