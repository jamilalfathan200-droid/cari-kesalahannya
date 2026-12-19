import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import {
  checkWorkPrompt,
  checkWorkReply,
  workText,
} from '../_shared/prompts.ts'
import { mistakeIdFor, needsReview } from '../_shared/tutor.ts'

// F-05 step 2: find the first wrong part of the work the student confirmed.
// The whole AI reply stays in ai_result; the student gets hint 1 only.

const MAX_PARTS = 30

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const { session_id, question, confirmed_segments } = (body ?? {}) as Record<
      string,
      unknown
    >
    const segments = Array.isArray(confirmed_segments)
      ? confirmed_segments.filter((s): s is string => typeof s === 'string')
      : []
    if (
      typeof session_id !== 'string' ||
      typeof question !== 'string' ||
      !question.trim() ||
      question.length > 2000 ||
      segments.length === 0 ||
      segments.length > MAX_PARTS ||
      segments.length !== (confirmed_segments as unknown[]).length ||
      segments.some((s) => !s.trim() || s.length > 500)
    ) {
      throw badRequest()
    }

    const { data: session } = await db
      .from('photo_sessions')
      .select('id, status, subject_id, subjects(slug, name)')
      .eq('id', session_id)
      .eq('user_id', user.id)
      .eq('mode', 'check')
      .maybeSingle()
    if (!session || session.status !== 'confirming') throw badRequest()
    const { id: sessionId, subject_id: subjectId } = session
    const asked = question.trim()
    const subject = session.subjects as unknown as {
      slug: string
      name: string
    }
    const { data: types } = await db
      .from('mistake_types')
      .select('id, code')
      .eq('subject_id', session.subject_id)

    // Claim the session so a double tap cannot check (and pay) twice.
    const { data: claimed } = await db
      .from('photo_sessions')
      .update({ status: 'tutoring' })
      .eq('id', sessionId)
      .eq('status', 'confirming')
      .select('id')
    if (!claimed?.length) throw badRequest()
    try {
      return await checkAndSave()
    } catch (e) {
      await db
        .from('photo_sessions')
        .update({ status: 'confirming' })
        .eq('id', session.id)
      throw e
    }

    async function checkAndSave() {
      await assertAiAllowed(usageStore(db), user.id, 'check-work', aiConfig())
      const reply = await callAi({
        system: checkWorkPrompt(
          user,
          subject.name,
          (types ?? []).map((t) => t.code),
        ),
        parts: [{ text: workText(asked, segments) }],
        schema: checkWorkReply,
      })

      const review = needsReview(reply, segments, subject.slug)
      const index = reply.all_correct
        ? null
        : Math.min(
            Math.max(reply.first_wrong_index ?? 0, 0),
            segments.length - 1,
          )
      const mistakeTypeId = reply.all_correct
        ? null
        : mistakeIdFor(reply.mistake_type, types ?? [])
      const revealed = {
        question: asked,
        wrong_index: index,
        mistake_type_id: mistakeTypeId,
        hints: reply.all_correct ? [] : [reply.hint_1],
        tries: 0,
        wrong_after_3: 0,
      }

      const { error } = await db
        .from('photo_sessions')
        .update({
          confirmed_segments: segments,
          ai_result: { ...reply, mistake_type_id: mistakeTypeId },
          hint_level: reply.all_correct ? 0 : 1,
          needs_review: review,
          status: reply.all_correct ? 'solved' : 'tutoring',
          revealed,
        })
        .eq('id', sessionId)
      if (error) throw error

      // One history row per photo: a found mistake counts until the student fixes it.
      const { error: attemptError } = await db.from('attempts').insert({
        user_id: user.id,
        source: 'photo',
        subject_id: subjectId,
        photo_session_id: sessionId,
        found_mistake: reply.all_correct,
        fix_correct: reply.all_correct,
        mistake_type_id: mistakeTypeId,
      })
      // The tutoring goes on even if history fails; the session row has everything.
      if (attemptError) console.error('attempt not saved', attemptError)

      return {
        all_correct: reply.all_correct,
        first_wrong_index: index,
        mistake_type_id: mistakeTypeId,
        hint_1: reply.all_correct ? null : reply.hint_1,
        needs_review: review,
      }
    }
  }),
)
