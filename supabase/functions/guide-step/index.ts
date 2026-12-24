import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import {
  advance,
  canShow,
  cluesLeft,
  isDone,
  openClue,
  openFormula,
  showAnswer,
  startGuide,
  withOffers,
  type GuideRevealed,
} from '../_shared/guide.ts'
import { judge } from '../_shared/judge.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import {
  guideCheckPrompt,
  guidePlanPrompt,
  guidePlanReply,
  type GuidePlan,
} from '../_shared/prompts.ts'
import { fixIsCorrect, surelyWrong } from '../_shared/tutor.ts'

// F-20 guide mode (T-38): the AI plans the question's steps once; the student
// gets one task at a time and opens formulas, never the answers up front.

const MAX_CHECKS = 20

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const input = (body ?? {}) as Record<string, unknown>
    const { session_id, action } = input
    if (typeof session_id !== 'string') throw badRequest()

    const { data: session } = await db
      .from('photo_sessions')
      .select(
        'id, status, mode, check_step_count, ai_result, revealed, subjects(slug, name)',
      )
      .eq('id', session_id)
      .eq('user_id', user.id)
      .eq('mode', 'guide')
      .maybeSingle()
    if (!session) throw badRequest()
    const subject = session.subjects as unknown as {
      slug: string
      name: string
    }
    const save = async (fields: Record<string, unknown>) => {
      const { error } = await db
        .from('photo_sessions')
        .update(fields)
        .eq('id', session.id)
      if (error) throw error
    }

    if (action === 'start') {
      const { question, overview } = input
      if (
        session.status !== 'confirming' ||
        typeof question !== 'string' ||
        !question.trim() ||
        question.length > 2000
      ) {
        throw badRequest()
      }
      // Claim the session so a double tap cannot plan (and pay) twice.
      const { data: claimed } = await db
        .from('photo_sessions')
        .update({ status: 'tutoring' })
        .eq('id', session.id)
        .eq('status', 'confirming')
        .select('id')
      if (!claimed?.length) throw badRequest()
      try {
        await assertAiAllowed(usageStore(db), user.id, 'guide-plan', aiConfig())
        const plan = await callAi({
          system: guidePlanPrompt(user, subject.name),
          parts: [{ text: `Soal: ${question.trim()}` }],
          schema: guidePlanReply,
        })
        await save({
          ai_result: plan,
          revealed: withOffers(
            plan,
            startGuide(plan, question.trim(), overview === true),
          ),
        })
        return { ok: true }
      } catch (e) {
        await save({ status: 'confirming' })
        throw e
      }
    }

    if (session.status !== 'tutoring' || !session.ai_result) throw badRequest()
    const plan = session.ai_result as GuidePlan
    const r = session.revealed as GuideRevealed
    if (isDone(plan, r)) throw badRequest()

    if (action === 'overview') {
      await save({ revealed: { ...r, overview: plan.overview } })
      return { ok: true }
    }
    if (action === 'formula') {
      await save({ revealed: withOffers(plan, openFormula(plan, r)) })
      return { ok: true }
    }
    if (action === 'clue') {
      if (cluesLeft(plan, r) <= 0) throw badRequest()
      await save({ revealed: withOffers(plan, openClue(plan, r)) })
      return { ok: true }
    }
    if (action === 'show') {
      if (!canShow(plan, r)) throw badRequest()
      const next = showAnswer(plan, r)
      await save({
        revealed: withOffers(plan, next),
        status: isDone(plan, next) ? 'solved' : 'tutoring',
      })
      return { ok: true }
    }
    if (action !== 'answer') throw badRequest()

    const answer = typeof input.answer === 'string' ? input.answer.trim() : ''
    if (!answer || answer.length > 500) throw badRequest()
    if (session.check_step_count >= MAX_CHECKS) {
      throw new HttpError(
        429,
        'step_limit',
        'Batas pemeriksaan untuk soal ini sudah habis. Coba tanya gurumu, ya.',
      )
    }
    const step = plan.steps[r.step]
    let isCorrect = fixIsCorrect(subject.slug, step.answer, answer)
    if (!isCorrect && !surelyWrong(subject.slug, step.answer, answer)) {
      isCorrect = await judge(
        db,
        user.id,
        guideCheckPrompt(subject.name, r.question, step.task, step.answer),
        `Jawaban siswa: ${answer}`,
      )
    }
    const next = isCorrect
      ? advance(plan, r, answer)
      : { ...r, tries: r.tries + 1 }
    const status = isDone(plan, next) ? 'solved' : 'tutoring'
    const revealed = withOffers(plan, next)
    await save({
      check_step_count: session.check_step_count + 1,
      revealed,
      status,
    })
    // The page shows this at once instead of reading the row again.
    return { ok: true, is_correct: isCorrect, status, revealed }
  }),
)
