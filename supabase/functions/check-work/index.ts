import { encodeHex } from '@std/encoding/hex'
import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler } from '../_shared/cors.ts'
import { aiConfig, checkAiAllowed, usageStore } from '../_shared/limits.ts'
import {
  checkWorkPrompt,
  checkWorkReply,
  workText,
  type CheckWorkReply,
} from '../_shared/prompts.ts'
import { mistakeIdFor, needsReview } from '../_shared/tutor.ts'

// F-05 step 2: find the first wrong part of the work the student confirmed.
// The whole AI reply stays in ai_result; the student gets hint 1 only.
// `prepare: true` (T-48) checks the reading while the student still compares it
// with the photo; confirming the same text then uses that result at once.

const MAX_PARTS = 30

type Prepared = { for?: string; reply?: CheckWorkReply }

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const { session_id, question, confirmed_segments, prepare } = (body ??
      {}) as Record<string, unknown>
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

    // Side by side to save a round trip; the owner is compared right after.
    const [user, { data: session }] = await Promise.all([
      requireUser(req, db),
      db
        .from('photo_sessions')
        .select(
          'id, user_id, status, subject_id, ai_result, subjects(slug, name, mistake_types(id, code))',
        )
        .eq('id', session_id)
        .eq('mode', 'check')
        .maybeSingle(),
    ])
    if (
      !session ||
      session.user_id !== user.id ||
      session.status !== 'confirming'
    ) {
      throw badRequest()
    }
    const { id: sessionId, subject_id: subjectId } = session
    const asked = question.trim()
    const subject = session.subjects as unknown as {
      slug: string
      name: string
      mistake_types: { id: string; code: string }[]
    }
    const types = subject.mistake_types
    const text = workText(asked, segments)
    // A short name for exactly this text, to match a prepared check with it.
    const key = encodeHex(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
    )
    const ready = session.ai_result as Prepared | null

    const askAi = async () => {
      const store = usageStore(db)
      await checkAiAllowed(store, user.id, 'check-work', aiConfig())
      const [reply] = await Promise.all([
        callAi({
          system: checkWorkPrompt(
            user,
            subject.name,
            types.map((t) => t.code),
          ),
          parts: [{ type: 'text', text }],
          schema: checkWorkReply,
        }),
        store.add(user.id, 'check-work'),
      ])
      return reply
    }

    if (prepare === true) {
      if (ready?.for === key) return { ok: true }
      const [reply, { error }] = await Promise.all([
        askAi(),
        db
          .from('photo_sessions')
          .update({ ai_result: { for: key } })
          .eq('id', sessionId)
          .eq('status', 'confirming'),
      ])
      if (error) throw error
      // Only for the text on the board: a slow check of an older one must not replace it.
      const { error: storeError } = await db
        .from('photo_sessions')
        .update({ ai_result: { for: key, reply } })
        .eq('id', sessionId)
        .eq('status', 'confirming')
        .eq('ai_result->>for', key)
      if (storeError) throw storeError
      return { ok: true }
    }

    if (ready?.for === key && ready.reply) {
      return await save(ready.reply, 'confirming')
    }

    // Claim the session so a double tap cannot check (and pay) twice.
    const { data: claimed } = await db
      .from('photo_sessions')
      .update({ status: 'tutoring' })
      .eq('id', sessionId)
      .eq('status', 'confirming')
      .select('id')
    if (!claimed?.length) throw badRequest()
    try {
      return await save(await askAi(), 'tutoring')
    } catch (e) {
      await db
        .from('photo_sessions')
        .update({ status: 'confirming' })
        .eq('id', sessionId)
      throw e
    }

    /** Stores the verdict, only while the session is still in `from`, and returns the new state. */
    async function save(reply: CheckWorkReply, from: string) {
      const index = reply.all_correct
        ? null
        : Math.min(
            Math.max(reply.first_wrong_index ?? 0, 0),
            segments.length - 1,
          )
      const mistakeTypeId = reply.all_correct
        ? null
        : mistakeIdFor(reply.mistake_type, types)
      // What the page shows: it goes back in the reply, so no second request.
      const state = {
        confirmed_segments: segments,
        hint_level: reply.all_correct ? 0 : 1,
        needs_review: needsReview(reply, segments, subject.slug),
        status: reply.all_correct ? 'solved' : 'tutoring',
        revealed: {
          question: asked,
          wrong_index: index,
          mistake_type_id: mistakeTypeId,
          hints: reply.all_correct ? [] : [reply.hint_1],
          tries: 0,
          wrong_after_3: 0,
        },
      }
      const { data: saved, error } = await db
        .from('photo_sessions')
        .update({
          ...state,
          ai_result: { ...reply, mistake_type_id: mistakeTypeId },
        })
        .eq('id', sessionId)
        .eq('status', from)
        .select('id')
      if (error) throw error
      if (!saved.length) throw badRequest()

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
      return state
    }
  }),
)
