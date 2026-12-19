import { encodeBase64 } from '@std/encoding/base64'
import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient, type Caller } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import {
  readPhotoPrompt,
  readPhotoReply,
  type PhotoMode,
} from '../_shared/prompts.ts'

// F-05 step 1: read the uploaded photo. The browser uploads the compressed
// JPEG to homework-photos/{user_id}/{session_id}.jpg first; the session id
// comes from that path. `{ session_id, reread: true }` reads the same photo
// again, more carefully (T-37).

export const MAX_REREADS = 2

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const input = (body ?? {}) as Record<string, unknown>
    if (input.reread === true) return reread(db, user, input.session_id)

    const { subject_id, image_path } = input
    const mode: PhotoMode = input.mode === 'guide' ? 'guide' : 'check'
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
    const reply = await read(
      db,
      image_path as string,
      readPhotoPrompt(user, subject.name, mode),
      0,
    )

    const { error } = await db.from('photo_sessions').insert({
      id,
      user_id: user.id,
      subject_id: subject.id,
      image_path,
      mode,
      transcription: reply,
      status: reply.is_schoolwork ? 'confirming' : 'rejected',
    })
    if (error) throw error
    return { session_id: id, ...reply }
  }),
)

type Db = ReturnType<typeof serviceClient>

async function read(
  db: Db,
  path: string,
  system: string,
  thinkingBudget: number,
) {
  const { data: file } = await db.storage.from('homework-photos').download(path)
  if (!file) {
    throw new HttpError(
      404,
      'photo_missing',
      'Fotonya belum terkirim. Coba kirim lagi.',
    )
  }
  return callAi({
    system,
    parts: [
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: encodeBase64(new Uint8Array(await file.arrayBuffer())),
        },
      },
    ],
    schema: readPhotoReply,
    thinkingBudget,
  })
}

async function reread(db: Db, user: Caller, sessionId: unknown) {
  if (typeof sessionId !== 'string') throw badRequest()
  const { data: session } = await db
    .from('photo_sessions')
    .select(
      'id, status, mode, image_path, transcription, revealed, subjects(name)',
    )
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .maybeSingle()
  if (!session || session.status !== 'confirming') throw badRequest()
  if (!session.image_path) {
    throw new HttpError(
      404,
      'photo_missing',
      'Fotonya sudah terhapus. Ketik soalnya sendiri, ya.',
    )
  }
  const rereads = Number(session.revealed?.rereads ?? 0)
  if (rereads >= MAX_REREADS) {
    throw new HttpError(
      429,
      'reread_limit',
      'Aku sudah membaca ulang 2 kali. Ketik sendiri bagian yang keliru, ya.',
    )
  }
  // Monthly cap only: a re-read fixes the same photo, it is not a new one.
  await assertAiAllowed(usageStore(db), user.id, 'read-photo-retry', aiConfig())
  const subject = session.subjects as unknown as { name: string }
  const previous = String(session.transcription?.question ?? '')
  const reply = await read(
    db,
    session.image_path,
    readPhotoPrompt(user, subject.name, session.mode as PhotoMode, previous),
    2048,
  )
  // A careful re-read of a photo already accepted as schoolwork keeps it in confirming.
  const { error } = await db
    .from('photo_sessions')
    .update({
      transcription: { ...reply, is_schoolwork: true },
      revealed: { ...(session.revealed ?? {}), rereads: rereads + 1 },
    })
    .eq('id', session.id)
    .eq('status', 'confirming')
  if (error) throw error
  return { session_id: session.id, ...reply, rereads: rereads + 1 }
}
