import { encodeBase64 } from '@std/encoding/base64'
import { callAi, type Part } from '../_shared/ai.ts'
import { requireUser, serviceClient, type Caller } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import {
  aiConfig,
  assertAiAllowed,
  checkAiAllowed,
  usageStore,
} from '../_shared/limits.ts'
import {
  readPhotoPrompt,
  readPhotoReply,
  type PhotoMode,
} from '../_shared/prompts.ts'

// F-05 step 1: read the photo. The browser sends the compressed JPEG itself
// (`photo`, form data); it is stored while the AI already reads it. Pages opened
// before T-42 upload it first and send `image_path` instead. `{ session_id, reread: true }` reads the same photo
// again, more carefully (T-37).

export const MAX_REREADS = 2

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    const input = (body ?? {}) as Record<string, unknown>
    if (input.reread === true) return reread(db, user, input.session_id)

    const { subject_id, photo } = input
    const mode: PhotoMode = input.mode === 'guide' ? 'guide' : 'check'
    const upload = photo instanceof File ? photo : null
    const image_path = upload
      ? `${user.id}/${input.session_id}.jpg`
      : input.image_path
    const id =
      typeof image_path === 'string'
        ? image_path.match(
            new RegExp(`^${user.id}/([0-9a-f-]{36})\\.jpg$`),
          )?.[1]
        : undefined
    if (!id || typeof subject_id !== 'string') throw badRequest()
    const bytes = upload && (await jpegBytes(upload))

    const store = usageStore(db)
    const [{ data: subject }, { data: existing }, image] = await Promise.all([
      db.from('subjects').select('id, name').eq('id', subject_id).maybeSingle(),
      db.from('photo_sessions').select('id').eq('id', id).maybeSingle(),
      bytes ? toPart(bytes) : loadPhoto(db, image_path as string),
      checkAiAllowed(store, user.id, 'read-photo', aiConfig()),
    ])
    if (!subject || existing) throw badRequest()

    const [reply] = await Promise.all([
      readFirst(db, user.id, image, readPhotoPrompt(user, subject.name, mode)),
      store.add(user.id, 'read-photo'),
      bytes && storePhoto(db, image_path as string, bytes),
    ])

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

const MAX_BYTES = 2 * 1024 * 1024 // as the homework-photos bucket

async function jpegBytes(file: File) {
  if (file.size > MAX_BYTES) throw badRequest()
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw badRequest()
  return bytes
}

const toPart = (bytes: Uint8Array): Part => ({
  inlineData: { mimeType: 'image/jpeg', data: encodeBase64(bytes) },
})

async function storePhoto(db: Db, path: string, bytes: Uint8Array) {
  const { error } = await db.storage
    .from('homework-photos')
    .upload(path, bytes, { contentType: 'image/jpeg' })
  if (error) throw error
}

async function loadPhoto(db: Db, path: string): Promise<Part> {
  const { data: file } = await db.storage.from('homework-photos').download(path)
  if (!file) {
    throw new HttpError(
      404,
      'photo_missing',
      'Fotonya belum terkirim. Coba kirim lagi.',
    )
  }
  return toPart(new Uint8Array(await file.arrayBuffer()))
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
