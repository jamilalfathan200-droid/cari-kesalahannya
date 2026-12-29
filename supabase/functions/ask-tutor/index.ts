import { callAi } from '../_shared/ai.ts'
import { requireStudyAi, requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { askTutorPrompt } from '../_shared/prompts.ts'
import { readTalk, safeTutorReply, talkText } from '../_shared/study.ts'

// F-22 (T-67): questions about one chapter. The tutor explains and asks back; it
// never returns the answer of an exercise. Nothing of the talk is stored.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    requireStudyAi(user)
    const { chapter_id, talk } = (body ?? {}) as Record<string, unknown>
    const lines = readTalk(talk)
    if (typeof chapter_id !== 'string' || !lines) throw badRequest()
    const { data: chapter } = await db
      .from('chapters')
      .select('title, subjects(name)')
      .eq('id', chapter_id)
      .maybeSingle()
    if (!chapter) throw badRequest()
    const subject = chapter.subjects as unknown as { name: string }

    await assertAiAllowed(usageStore(db), user.id, 'ask-tutor', aiConfig())
    const { reply, ask } = await callAi({
      system: askTutorPrompt(user, subject.name, chapter.title),
      parts: [{ type: 'text', text: talkText(lines) }],
      schema: safeTutorReply(lines),
      patience: 15_000,
    })
    return { reply, ask }
  }),
)
