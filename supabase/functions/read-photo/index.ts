import { encodeBase64 } from '@std/encoding/base64'
import { callAi, type Part } from '../_shared/ai.ts'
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

    const [{ data: subject }, { data: existing }, photo] = await Promise.all([
      db.from('subjects').select('id, name').eq('id', subject_id).maybeSingle(),
      db.from('photo_sessions').select('id').eq('id', id).maybeSingle(),
      loadPhoto(db, image_path as string),
    ])
    if (!subject || existing) throw badRequest()

    await assertAiAllowed(usageStore(db), user.id, 'read-photo', aiConfig())
    const reply = await readFirst(
      db,
      user.id,
      photo,
      readPhotoPrompt(user, subject.name, mode),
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

async function loadPhoto(db: Db, path: string): Promise<Part> {
  const { data: file } = await db.storage.from('homework-photos').download(path)
  if (!file) {
    throw new HttpError(
      404,
      'photo_missing',
      'Fotonya belum terkirim. Coba kirim lagi.',
    )
  }
  return {
    inlineData: {
      mimeType: 'image/jpeg',
      data: encodeBase64(new Uint8Array(await file.arrayBuffer())),
    },
  }
}

/** Fast reading; when it has gaps or sees no homework, the stronger model reads the photo too. */
async function readFirst(db: Db, userId: string, photo: Part, system: string) {
  const ask = (effort: 'fast' | 'normal') =>
    callAi({ system, parts: [photo], schema: readPhotoReply, effort })
  const quick = await ask('fast')
  if (
    quick.is_schoolwork &&
    quick.unreadable_parts === 0 &&
    quick.question.trim()
  ) {
    return quick
  }
  try {
    await assertAiAllowed(
      usageStore(db),
      userId,
      'read-photo-retry',
      aiConfig(),
    )
    return await ask('normal')
  } catch {
    return quick // The student can still fix the gaps on the question board.
  }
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
  const photo = await loadPhoto(db, session.image_path)
  // Monthly cap only: a re-read fixes the same photo, it is not a new one.
  await assertAiAllowed(usageStore(db), user.id, 'read-photo-retry', aiConfig())
  const subject = session.subjects as unknown as { name: string }
  const previous = String(session.transcription?.question ?? '')
  const reply = await callAi({
    system: readPhotoPrompt(
      user,
      subject.name,
      session.mode as PhotoMode,
      previous,
    ),
    parts: [photo],
    schema: readPhotoReply,
    effort: 'careful',
  })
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
