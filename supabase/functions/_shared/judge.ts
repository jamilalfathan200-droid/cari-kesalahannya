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

/** Is the student's answer right? The fast model decides; an unsure "no" gets a second look by the stronger one. */
export async function judge(
  db: SupabaseClient,
  userId: string,
  system: string,
  text: string,
  allowed: Promise<void>,
): Promise<boolean> {
  for (const effort of ['fast', 'normal'] as const) {
    await (effort === 'fast' ? allowed : judgeAllowed(db))
    const [reply] = await Promise.all([
      callAi(
        {
          system,
          parts: [{ type: 'text', text }],
          schema: checkStepReply,
          effort,
        },
        // A verdict is one short sentence: silence this long means trouble.
        { backupAfterMs: 1500 },
      ),
      usageStore(db).add(userId, 'check-step'),
    ])
    if (reply.is_correct || reply.confidence >= 0.7) return reply.is_correct
  }
  return false
}
