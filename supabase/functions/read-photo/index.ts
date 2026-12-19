import { encodeBase64 } from '@std/encoding/base64'
import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { readPhotoPrompt, readPhotoReply } from '../_shared/prompts.ts'

// F-05 step 1: read the uploaded photo. The browser uploads the compressed
// JPEG to homework-photos/{user_id}/{session_id}.jpg first; the session id
// comes from that path.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const { subject_id, image_path } = (body ?? {}) as Record<string, unknown>
    const id =
      typeof image_path === 'string'
        ? image_path.match(
            new RegExp(`^${user.id}/([0-9a-f-]{36})\\.jpg$`),
          )?.[1]
        : undefined
    if (!id || typeof subject_id !== 'string') throw badRequest()

    const { data: subject } = await db
      .from('subjects')
      .select('id, name')
      .eq('id', subject_id)
      .maybeSingle()
    if (!subject) throw badRequest()
    const { data: existing } = await db
      .from('photo_sessions')
      .select('id')
      .eq('id', id)
      .maybeSingle()
    if (existing) throw badRequest()

    await assertAiAllowed(usageStore(db), user.id, 'read-photo', aiConfig())

    const { data: file } = await db.storage
      .from('homework-photos')
      .download(image_path as string)
    if (!file) {
      throw new HttpError(
        404,
        'photo_missing',
        'Fotonya belum terkirim. Coba kirim lagi.',
      )
    }
    const reply = await callAi({
      system: readPhotoPrompt(user, subject.name),
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: encodeBase64(new Uint8Array(await file.arrayBuffer())),
          },
        },
      ],
      schema: readPhotoReply,
      thinkingBudget: 0,
    })

    const { error } = await db.from('photo_sessions').insert({
      id,
      user_id: user.id,
      subject_id: subject.id,
      image_path,
      transcription: reply,
      status: reply.is_schoolwork ? 'confirming' : 'rejected',
    })
    if (error) throw error
    return { session_id: id, ...reply }
  }),
)
