import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler } from '../_shared/cors.ts'
import { judge, judgeAllowed } from '../_shared/judge.ts'
import { checkStepPrompt } from '../_shared/prompts.ts'
import { localVerdict } from '../_shared/tutor.ts'

// F-05: checks the student's fix of the marked part. A wrong fix gets only
// "Belum tepat"; the final answer is returned once the fix is right.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const { session_id, answer } = (body ?? {}) as Record<string, unknown>
    if (
      typeof session_id !== 'string' ||
      typeof answer !== 'string' ||
      !answer.trim() ||
      answer.length > 500
    ) {
      throw badRequest()
    }

    const allowed = judgeAllowed(db)
    // Side by side to save a round trip; the owner is compared right after.
    const [user, { data: session }] = await Promise.all([
      requireUser(req, db),
      db
        .from('photo_sessions')
        .select(
          'id, user_id, status, hint_level, check_step_count, ai_result, revealed, subjects(slug, name)',
        )
        .eq('id', session_id)
        .eq('mode', 'check')
        .maybeSingle(),
    ])
    if (
      !session ||
      session.user_id !== user.id ||
      session.status !== 'tutoring'
    ) {
      throw badRequest()
    }
    const subject = session.subjects as unknown as {
      slug: string
      name: string
    }
    const correct = String(session.ai_result?.correct_segment ?? '')

    const isCorrect =
      localVerdict(subject.slug, correct, answer) ??
      (await judge(
        db,
        user.id,
        checkStepPrompt(subject.name, correct),
        `Perbaikan siswa: ${answer.trim()}`,
        allowed,
      ))

    const revealed = session.revealed ?? {}
    const finalAnswer = isCorrect
      ? ((session.ai_result?.final_answer as string | null) ?? null)
      : null
    // The reply carries the new state, so the page needs no second request.
    const state = {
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
    }
    const { error } = await db
      .from('photo_sessions')
      .update({ ...state, check_step_count: session.check_step_count + 1 })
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
    return { is_correct: isCorrect, ...state }
  }),
)
