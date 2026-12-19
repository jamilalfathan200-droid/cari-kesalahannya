import { toStone, type Stone } from '../../../src/lib/steppingStones.ts'
import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { stonesPrompt, stonesReply } from '../_shared/prompts.ts'
import { mistakeIdFor } from '../_shared/tutor.ts'

// F-06: 2-4 easier items leading back to the original problem. Each step must
// pass the item rules and mathjs; one regeneration, then what is still wrong
// is dropped. Fewer than 2 good steps: 422 and the page points back to the
// explanation.

type Origin = {
  subjectId: string
  question: string
  mistake: string
  photoSessionId: string | null
}

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const { source, session_id, item_id } = (body ?? {}) as Record<
      string,
      unknown
    >

    let origin: Origin
    if (source === 'photo' && typeof session_id === 'string') {
      const { data: s } = await db
        .from('photo_sessions')
        .select(
          'id, subject_id, status, hint_level, confirmed_segments, ai_result, revealed',
        )
        .eq('id', session_id)
        .eq('user_id', user.id)
        .eq('mode', 'check')
        .maybeSingle()
      // Only after hint 3, as the page offers it (TECH-PLAN §2.5).
      if (!s || s.status !== 'tutoring' || s.hint_level < 3) throw badRequest()
      // Climbing again reuses the set: no second AI call for one problem.
      const { data: old } = await db
        .from('stepping_stone_sets')
        .select('id')
        .eq('photo_session_id', s.id)
        .limit(1)
        .maybeSingle()
      await db
        .from('photo_sessions')
        .update({ revealed: { ...s.revealed, tries: 0, wrong_after_3: 0 } })
        .eq('id', s.id)
      if (old) return { set_id: old.id }
      const wrong = s.confirmed_segments?.[s.revealed?.wrong_index ?? 0] ?? ''
      origin = {
        subjectId: s.subject_id,
        question: `${s.revealed?.question ?? ''} (siswa menulis: ${wrong})`,
        mistake: await label(
          s.ai_result?.mistake_type_id,
          s.ai_result?.why_wrong,
        ),
        photoSessionId: s.id,
      }
    } else if (source === 'bank' && typeof item_id === 'string') {
      const { data: item } = await db
        .from('items')
        .select(
          'id, status, prompt, segments, wrong_index, mistake_type_id, explanation, chapters(subject_id)',
        )
        .eq('id', item_id)
        .maybeSingle()
      if (!item || item.status !== 'approved') throw badRequest()
      const wrong =
        item.wrong_index === null
          ? ''
          : (item.segments?.[item.wrong_index] ?? '')
      origin = {
        subjectId: (item.chapters as unknown as { subject_id: string })
          .subject_id,
        question: wrong
          ? `${item.prompt} (bagian salah: ${wrong})`
          : item.prompt,
        mistake: await label(item.mistake_type_id, item.explanation),
        photoSessionId: null,
      }
    } else {
      throw badRequest()
    }

    const { data: subject } = await db
      .from('subjects')
      .select('name')
      .eq('id', origin.subjectId)
      .single()
    const { data: types } = await db
      .from('mistake_types')
      .select('id, code')
      .eq('subject_id', origin.subjectId)
    const system = stonesPrompt({
      student: user,
      subject: subject?.name ?? '',
      question: origin.question,
      mistake: origin.mistake,
      codes: (types ?? []).map((t) => t.code),
    })

    const make = async () => {
      const reply = await callAi({
        system,
        parts: [{ text: 'Buat anak tangganya.' }],
        schema: stonesReply,
      })
      const stones = reply.steps.map((raw) =>
        toStone(raw, mistakeIdFor(raw.mistake_type, types ?? [])),
      )
      return {
        good: stones.filter((s): s is Stone => s !== null),
        all: stones.length,
      }
    }
    await assertAiAllowed(
      usageStore(db),
      user.id,
      'stepping-stones',
      aiConfig(),
    )
    let made = await make()
    if (made.good.length < made.all || made.good.length < 2) {
      // The retry counts toward the monthly cap, not the 3 sets a day.
      await assertAiAllowed(
        usageStore(db),
        user.id,
        'stepping-stones-retry',
        aiConfig(),
      )
      const again = await make()
      if (again.good.length >= made.good.length) made = again
    }
    if (made.good.length < 2) {
      throw new HttpError(
        422,
        'no_steps',
        'Anak tangga untuk soal ini belum bisa dibuat. Baca lagi pembahasannya pelan-pelan, ya.',
      )
    }

    const { data: set, error } = await db
      .from('stepping_stone_sets')
      .insert({
        user_id: user.id,
        subject_id: origin.subjectId,
        photo_session_id: origin.photoSessionId,
        steps: made.good.slice(0, 4),
      })
      .select('id')
      .single()
    if (error) throw error
    return { set_id: set.id }

    async function label(id: unknown, why: unknown) {
      const { data } =
        typeof id === 'string'
          ? await db
              .from('mistake_types')
              .select('label_id')
              .eq('id', id)
              .maybeSingle()
          : { data: null }
      return `${data?.label_id ?? 'kesalahan lain'} - ${String(why ?? '')}`
    }
  }),
)
