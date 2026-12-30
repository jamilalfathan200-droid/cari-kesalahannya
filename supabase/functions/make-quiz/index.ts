import { callAi } from '../_shared/ai.ts'
import { requireStudyAi, requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { makeQuizPrompt, makeQuizReply } from '../_shared/prompts.ts'
import { usableQuiz } from '../_shared/study.ts'

// F-11 (T-70): questions from the summary the student has on screen. Nothing is stored.

const MAX_NOTES = 30_000
const COUNTS = [5, 10, 15]

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    requireStudyAi(user)
    const { subject_id, notes, n, avoid } = (body ?? {}) as Record<
      string,
      unknown
    >
    if (
      typeof subject_id !== 'string' ||
      typeof notes !== 'string' ||
      !notes.trim() ||
      !COUNTS.includes(n as number)
    )
      throw badRequest()
    const { data: subject } = await db
      .from('subjects')
      .select('name')
      .eq('id', subject_id)
      .maybeSingle()
    if (!subject) throw badRequest()
    const seen = (Array.isArray(avoid) ? avoid : [])
      .filter((q) => typeof q === 'string')
      .slice(-15)
      .map((q) => q.slice(0, 200))

    await assertAiAllowed(usageStore(db), user.id, 'make-quiz', aiConfig())
    const { quiz } = await callAi({
      system: makeQuizPrompt(user, subject.name, n as number, seen),
      parts: [{ type: 'text', text: notes.slice(0, MAX_NOTES) }],
      schema: makeQuizReply,
    })
    return { quiz: usableQuiz(quiz) }
  }),
)
