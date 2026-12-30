import { callAi } from '../_shared/ai.ts'
import { requireStudyAi, requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { jpegBytes, toPart } from '../_shared/photo.ts'
import { readPagePrompt, readPageReply } from '../_shared/prompts.ts'

// F-11 (T-66, T-70): a photo of a textbook page becomes a complete summary.
// Nothing is stored: not the photo, not the result.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    requireStudyAi(user)
    const { subject_id, photo, before } = (body ?? {}) as Record<
      string,
      unknown
    >
    if (!(photo instanceof File) || typeof subject_id !== 'string')
      throw badRequest()
    const bytes = await jpegBytes(photo)
    const { data: subject } = await db
      .from('subjects')
      .select('name')
      .eq('id', subject_id)
      .maybeSingle()
    if (!subject) throw badRequest()

    await assertAiAllowed(usageStore(db), user.id, 'read-page', aiConfig())
    const page = await callAi({
      system: readPagePrompt(
        user,
        subject.name,
        // It lands in the prompt, so it stays one short line.
        typeof before === 'string'
          ? before.replace(/["\s]+/g, ' ').slice(0, 120)
          : '',
      ),
      parts: [toPart(bytes)],
      schema: readPageReply,
    })
    if (!page.is_book_page || page.sections.length === 0) {
      throw new HttpError(
        422,
        'not_a_page',
        'Foto ini tidak terbaca sebagai halaman materi. Coba foto lagi dengan terang dan lurus. Kalau isinya soal PR, pakai Foto PR.',
      )
    }
    const { title, sections, formulas } = page
    return { title, sections, formulas }
  }),
)
