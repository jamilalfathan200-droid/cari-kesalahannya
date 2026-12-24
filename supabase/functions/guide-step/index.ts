import type { z } from 'zod'
import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import {
  advance,
  canShow,
  canSplit,
  cluesLeft,
  isDone,
  missed,
  openClue,
  openFormula,
  safeCoach,
  safeSubs,
  showAnswer,
  splitStep,
  startGuide,
  unsplit,
  withOffers,
  type GuideRevealed,
} from '../_shared/guide.ts'
import { judge, judgeAllowed } from '../_shared/judge.ts'
import { aiConfig, checkAiAllowed, usageStore } from '../_shared/limits.ts'
import {
  guideCheckPrompt,
  guideCoachPrompt,
  guideFirstPrompt,
  guideFirstReply,
  guideRestPrompt,
  guideRestReply,
  guideRestText,
  guideSplitPrompt,
  type GuidePlan,
} from '../_shared/prompts.ts'
import { localVerdict } from '../_shared/tutor.ts'

// F-20 guide mode (T-38): the AI plans the question's steps once; the student
// gets one task at a time and opens formulas, never the answers up front. A
// wrong answer gets coaching about that answer, and a step can be split into
// smaller tasks (T-50).

// Supabase keeps the function alive for work handed to waitUntil.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const input = (body ?? {}) as Record<string, unknown>
    const { session_id, action } = input
    if (typeof session_id !== 'string') throw badRequest()

    const allowed = action === 'answer' ? judgeAllowed(db) : null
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

    const askAi = async <T>(
      fn: string,
      system: string,
      text: string,
      schema: z.ZodType<T>,
      patience = 10_000,
    ) => {
      const store = usageStore(db)
      await checkAiAllowed(store, user.id, fn, aiConfig())
      const [reply] = await Promise.all([
        callAi({ system, parts: [{ type: 'text', text }], schema, patience }),
        store.add(user.id, fn),
      ])
      return reply
    }

    /** Plans the steps after step 1 and stores them, unless another request already did. */
    const finish = async (plan: GuidePlan): Promise<GuidePlan> => {
      const { first, steps, final_answer } = await askAi(
        'guide-rest',
        guideRestPrompt(user, subject.name),
        guideRestText(plan),
        guideRestReply,
        25_000,
      )
      const full = {
        overview: plan.overview,
        question: plan.question,
        steps: [{ ...plan.steps[0], ...first }, ...steps],
        final_answer,
      }
      const { data: stored, error } = await db
        .from('photo_sessions')
        .update({ ai_result: full })
        .eq('id', session.id)
        .eq('ai_result->>open', 'true')
        .eq('ai_result->>question', plan.question)
        .select('id')
      if (error) throw error
      if (stored.length) return full
      const { data: now } = await db
        .from('photo_sessions')
        .select('ai_result')
        .eq('id', session.id)
        .single()
      // Neither open nor whole: the student changed the question meanwhile.
      if (!now?.ai_result?.steps || now.ai_result.open) throw badRequest()
      return now.ai_result as GuidePlan
    }

    /** The page has asked for the later steps already: wait for those instead of paying twice. */
    const planned = async (plan: GuidePlan): Promise<GuidePlan> => {
      for (let i = 0; i < 40; i++) {
        const { data: now } = await db
          .from('photo_sessions')
          .select('ai_result')
          .eq('id', session.id)
          .single()
        if (now?.ai_result && !now.ai_result.open) return now.ai_result
        await new Promise((r) => setTimeout(r, 500))
      }
      return finish(plan)
    }

    if (action === 'rest') {
      if (session.ai_result?.open) await finish(session.ai_result as GuidePlan)
      return { ok: true }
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
      const makePlan = async (): Promise<GuidePlan> => {
        const { overview, ...first } = await askAi(
          'guide-plan',
          guideFirstPrompt(user, subject.name),
          `Soal: ${question}`,
          guideFirstReply,
        )
        const steps = [{ ...first, clues: [] }]
        return { overview, steps, final_answer: '', question, open: true }
      }

      // Plans ahead while the student still checks the reading (T-42).
      if (action === 'prepare') {
        if (ready) return { ok: true }
        // Only while the student has not started, and only for the question on
        // the board: a slow plan for an older reading must not replace it.
        const [plan, { error }] = await Promise.all([
          makePlan(),
          db
            .from('photo_sessions')
            .update({ ai_result: { question } })
            .eq('id', session.id)
            .eq('status', 'confirming'),
        ])
        if (error) throw error
        const { error: unsaved } = await db
          .from('photo_sessions')
          .update({ ai_result: plan })
          .eq('id', session.id)
          .eq('status', 'confirming')
          .eq('ai_result->>question', question)
        if (unsaved) throw unsaved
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
        const plan = ready ?? (await makePlan())
        // A prepared plan is stored already, and the later steps may have
        // joined it since it was read here.
        return await save(
          startGuide(plan, question, input.overview === true),
          ready ? {} : { ai_result: plan },
        )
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
    let plan = session.ai_result as GuidePlan
    const r = session.revealed as GuideRevealed
    if (isDone(plan, r)) throw badRequest()

    if (action === 'overview') return save({ ...r, overview: plan.overview })
    if (action === 'formula') return save(openFormula(plan, r))
    // Everything below needs the later steps. The page has them planned already;
    // this is for the student who was faster, or a page that was reloaded.
    // An answer is judged first: a wrong one does not need them.
    if (plan.open && action !== 'answer')
      session.ai_result = plan = await finish(plan)
    if (action === 'clue')
      return save(cluesLeft(plan, r) > 0 ? openClue(plan, r) : r)
    if (action === 'show') {
      if (!canShow(plan, r)) throw badRequest()
      return save(showAnswer(plan, r))
    }
    const facts = {
      student: user,
      subject: subject.name,
      question: r.question,
      done: r.answers.map((a, i) => `${r.tasks[i]}: ${a}`),
      step: plan.steps[r.step],
    }
    if (action === 'split' || action === 'prepare-split') {
      if (!canSplit(plan, r)) throw badRequest()
      const { task } = plan.steps[r.step]
      const ready = plan.split?.task === task ? plan.split.steps : null
      const makeSubs = async () => {
        const { steps } = await askAi(
          'guide-split',
          guideSplitPrompt(facts),
          `Jawaban siswa yang belum tepat: ${r.wrong?.join(' | ') || 'belum mencoba'}`,
          safeSubs(plan, r),
        )
        return steps
      }
      const subs =
        ready ??
        (await makeSubs().catch((e) => {
          // The student who asked for help gets some, not an error (T-56).
          if (
            action === 'split' &&
            e instanceof HttpError &&
            e.code === 'ai_error'
          )
            return null
          throw e
        }))
      if (!subs) return save(unsplit(plan, r))
      if (action === 'prepare-split') {
        if (ready) return { ok: true }
        // Only while this step is still open and whole: the stored plan must
        // not go back to before a split or a later step.
        const { error } = await db
          .from('photo_sessions')
          .update({ ai_result: { ...plan, split: { task, steps: subs } } })
          .eq('id', session.id)
          .eq('status', 'tutoring')
          .eq('revealed->>step', String(r.step))
          .eq('revealed->>can_split', 'true')
        if (error) throw error
        return { ok: true }
      }
      const next = splitStep(plan, r, subs)
      return save(next.revealed, { ai_result: next.plan })
    }
    if (action === 'coach') {
      if (!r.wrong?.length) throw badRequest()
      if (r.coach) return { ok: true, coach: r.coach }
      const coach = await askAi(
        'guide-coach',
        guideCoachPrompt({ ...facts, tries: r.tries, asked: r.asked ?? [] }),
        `Jawaban siswa: ${r.wrong.join(' | lalu: ')}`,
        safeCoach(plan, r),
      )
      // The student may have moved on while the AI was thinking: take the
      // newest state and add the coaching only if it is still about this try.
      const { data: now } = await db
        .from('photo_sessions')
        .select('revealed')
        .eq('id', session.id)
        .single()
      const fresh = now?.revealed as GuideRevealed | undefined
      if (fresh?.tries === r.tries && fresh.tasks.at(-1) === r.tasks.at(-1)) {
        const { error } = await db
          .from('photo_sessions')
          .update({ revealed: { ...fresh, coach } })
          .eq('id', session.id)
          .eq('status', 'tutoring')
          .eq('revealed->>step', String(r.step))
          .eq('revealed->>tries', String(r.tries))
        if (error) throw error
      }
      return { ok: true, coach }
    }
    if (action !== 'answer') throw badRequest()

    const answer = typeof input.answer === 'string' ? input.answer.trim() : ''
    if (!answer || answer.length > 500) throw badRequest()
    const step = plan.steps[r.step]
    const isCorrect =
      localVerdict(subject.slug, step.answer, answer, step.also) ??
      (await judge(
        db,
        user.id,
        guideCheckPrompt(subject.name, r.question, step.task, step.answer),
        `Jawaban siswa: ${answer}`,
        allowed!,
      ))
    if (isCorrect && plan.open)
      session.ai_result = plan = await (input.planning ? planned : finish)(plan)
    return save(isCorrect ? advance(plan, r, answer) : missed(r, answer), {
      check_step_count: session.check_step_count + 1,
    })
  }),
)
