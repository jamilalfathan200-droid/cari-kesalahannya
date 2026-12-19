import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { checkStepPrompt, checkStepReply } from '../_shared/prompts.ts'
import { fixIsCorrect } from '../_shared/tutor.ts'

// F-05: checks the student's fix of the marked part. A wrong fix gets only
// "Belum tepat"; the final answer is returned once the fix is right.

const MAX_CHECKS = 10

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const { session_id, answer } = (body ?? {}) as Record<string, unknown>
    if (
      typeof session_id !== 'string' ||
      typeof answer !== 'string' ||
      !answer.trim() ||
      answer.length > 500
    ) {
      throw badRequest()
    }

    const { data: session } = await db
      .from('photo_sessions')
      .select(
        'id, status, hint_level, check_step_count, ai_result, revealed, subjects(slug, name)',
      )
      .eq('id', session_id)
      .eq('user_id', user.id)
      .eq('mode', 'check')
      .maybeSingle()
    if (!session || session.status !== 'tutoring') throw badRequest()
    if (session.check_step_count >= MAX_CHECKS) {
      throw new HttpError(
        429,
        'step_limit',
        'Batas pemeriksaan untuk soal ini sudah habis. Coba tanya gurumu, ya.',
      )
    }
    const subject = session.subjects as unknown as {
      slug: string
      name: string
    }
    const correct = String(session.ai_result?.correct_segment ?? '')

    let isCorrect = fixIsCorrect(subject.slug, correct, answer)
    if (!isCorrect) {
      await assertAiAllowed(usageStore(db), user.id, 'check-step', aiConfig())
      const reply = await callAi({
        system: checkStepPrompt(subject.name, correct),
        parts: [{ text: `Perbaikan siswa: ${answer.trim()}` }],
        schema: checkStepReply,
      })
      isCorrect = reply.is_correct
    }

    const revealed = session.revealed ?? {}
    const finalAnswer = isCorrect
      ? ((session.ai_result?.final_answer as string | null) ?? null)
      : null
    const { error } = await db
      .from('photo_sessions')
      .update({
        check_step_count: session.check_step_count + 1,
        status: isCorrect ? 'solved' : 'tutoring',
        revealed: isCorrect
          ? { ...revealed, solved: answer.trim(), final_answer: finalAnswer }
          : {
              ...revealed,
              tries: (revealed.tries ?? 0) + 1,
              wrong_after_3:
                (revealed.wrong_after_3 ?? 0) +
                (session.hint_level === 3 ? 1 : 0),
            },
      })
      .eq('id', session.id)
    if (error) throw error

    if (isCorrect) {
      const { error: attemptError } = await db
        .from('attempts')
        .update({ fix_correct: true })
        .eq('photo_session_id', session.id)
        .eq('user_id', user.id)
      if (attemptError) console.error('attempt not updated', attemptError)
    }
    return isCorrect
      ? { is_correct: true, feedback: 'Betul!', final_answer: finalAnswer }
      : { is_correct: false, feedback: 'Belum tepat.' }
  }),
)
