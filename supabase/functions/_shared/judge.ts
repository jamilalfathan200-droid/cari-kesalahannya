import type { SupabaseClient } from '@supabase/supabase-js'
import { callAi } from './ai.ts'
import { aiConfig, checkAiAllowed, usageStore } from './limits.ts'
import { checkStepReply } from './prompts.ts'

/** The cost check for one verdict. Start it beside the first queries, so the AI is not kept waiting for it. */
export function judgeAllowed(db: SupabaseClient): Promise<void> {
  const allowed = checkAiAllowed(usageStore(db), '', 'check-step', aiConfig())
  // Most answers never need the AI; then nobody awaits a refusal.
  allowed.catch(() => {})
  return allowed
}

/** Is the student's answer right? An unsure "no" gets a second look. */
export async function judge(
  db: SupabaseClient,
  userId: string,
  system: string,
  text: string,
  allowed: Promise<void>,
): Promise<boolean> {
  for (const second of [false, true]) {
    await (second ? judgeAllowed(db) : allowed)
    const [reply] = await Promise.all([
      callAi({
        system,
        parts: [{ type: 'text', text }],
        schema: checkStepReply,
      }),
      usageStore(db).add(userId, 'check-step'),
    ])
    if (reply.is_correct || reply.confidence >= 0.7) return reply.is_correct
  }
  return false
}
