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
import { aiConfig, checkAiAllowed, usageStore } from '../_shared/limits.ts'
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

// Supabase keeps the function alive for work handed to waitUntil.
declare const EdgeRuntime: { waitUntil(work: Promise<unknown>): void }

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const input = (body ?? {}) as Record<string, unknown>
    const { session_id, action } = input
    if (typeof session_id !== 'string') throw badRequest()

    // Side by side to save a round trip; the owner is compared right after.
    const [user, { data: session }] = await Promise.all([
      requireUser(req, db),
      db
        .from('photo_sessions')
        .select(
          'id, user_id, status, mode, check_step_count, ai_result, revealed, subjects(slug, name)',
        )
        .eq('id', session_id)
        .eq('mode', 'guide')
        .maybeSingle(),
    ])
    if (!session || session.user_id !== user.id) throw badRequest()
    const subject = session.subjects as unknown as {
      slug: string
      name: string
    }
    // The reply carries the new state, so the page needs no second request.
    const save = async (
      revealed: GuideRevealed,
      fields: Record<string, unknown> = {},
    ) => {
      const plan = (fields.ai_result ?? session.ai_result) as GuidePlan
      const status = isDone(plan, revealed) ? 'solved' : 'tutoring'
      const shown = withOffers(plan, revealed)
      const { error } = await db
        .from('photo_sessions')
        .update({ ...fields, status, revealed: shown })
        .eq('id', session.id)
      if (error) throw error
      return { ok: true, status, revealed: shown }
    }

    if (action === 'prepare' || action === 'start') {
      const question =
        typeof input.question === 'string' ? input.question.trim() : ''
      if (
        session.status !== 'confirming' ||
        !question ||
        question.length > 2000
      ) {
        throw badRequest()
      }
      const ready =
        session.ai_result?.steps && session.ai_result.question === question
          ? (session.ai_result as GuidePlan)
          : null
      const makePlan = async (
        effort: 'quick' | 'normal',
        fn = 'guide-plan',
      ) => {
        const store = usageStore(db)
        await checkAiAllowed(store, user.id, fn, aiConfig())
        const [plan] = await Promise.all([
          callAi({
            system: guidePlanPrompt(user, subject.name),
            parts: [{ text: `Soal: ${question}` }],
            schema: guidePlanReply,
            effort,
          }),
          store.add(user.id, fn),
        ])
        return { ...plan, question }
      }

      // Plans ahead while the student still checks the reading (T-42).
      if (action === 'prepare') {
        if (ready) return { ok: true }
        // Only while the student has not started, and only for the question on
        // the board: a slow plan for an older reading must not replace it.
        const store = async (plan: GuidePlan & { question: string }) => {
          const { error } = await db
            .from('photo_sessions')
            .update({ ai_result: plan })
            .eq('id', session.id)
            .eq('status', 'confirming')
            .eq('ai_result->>question', question)
          if (error) throw error
        }
        const [plan, { error }] = await Promise.all([
          makePlan('quick'),
          db
            .from('photo_sessions')
            .update({ ai_result: { question } })
            .eq('id', session.id)
            .eq('status', 'confirming'),
        ])
        if (error) throw error
        await store(plan)
        // The stronger model plans again in the background (T-43). A student
        // who is still reading the board gets its plan; nobody waits for it.
        EdgeRuntime.waitUntil(
          makePlan('normal', 'guide-plan-second')
            .then(store)
            .catch(() => {}),
        )
        return { ok: true }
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
        const plan = ready ?? (await makePlan('quick'))
        return await save(startGuide(plan, question, input.overview === true), {
          ai_result: plan,
        })
      } catch (e) {
        await db
          .from('photo_sessions')
          .update({ status: 'confirming' })
          .eq('id', session.id)
        throw e
      }
    }

    if (session.status !== 'tutoring' || !session.ai_result?.steps)
      throw badRequest()
    const plan = session.ai_result as GuidePlan
    const r = session.revealed as GuideRevealed
    if (isDone(plan, r)) throw badRequest()

    if (action === 'overview') return save({ ...r, overview: plan.overview })
    if (action === 'formula') return save(openFormula(plan, r))
    if (action === 'clue') {
      if (cluesLeft(plan, r) <= 0) throw badRequest()
      return save(openClue(plan, r))
    }
    if (action === 'show') {
      if (!canShow(plan, r)) throw badRequest()
      return save(showAnswer(plan, r))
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
    return save(
      isCorrect ? advance(plan, r, answer) : { ...r, tries: r.tries + 1 },
      { check_step_count: session.check_step_count + 1 },
    )
  }),
)
