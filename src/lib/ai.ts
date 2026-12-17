import { dbId } from './ids'
import { refetch, refresh, useQuery, type Loaded } from './queries'
import { currentUserId } from './session'
import { supabase } from './supabase'

// Calls to the AI Edge Functions (TECH-PLAN §5). The API key stays on the
// server; the browser sends only the student's session token.

/** A refusal the student should read: daily limit, AI paused, not readable... */
export class AiError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

const offline = () =>
  new AiError(
    'network',
    'Belum tersambung. Periksa internetmu, lalu coba lagi.',
  )

/** Calls an Edge Function; a refusal becomes an AiError with the function's own message. */
export async function invoke<T>(name: string, body: object): Promise<T> {
  const db = await supabase()
  const { data, error } = await db.functions.invoke<T>(name, { body })
  if (!error) return data as T
  // FunctionsHttpError carries the function's own { code, message }.
  const res = (error as { context?: unknown }).context
  if (res instanceof Response) {
    const reply = (await res.json().catch(() => null)) as {
      code?: string
      message?: string
    } | null
    if (reply?.message) throw new AiError(reply.code ?? 'error', reply.message)
  }
  throw offline()
}

// ---- Photo tutoring ----

/** Uploads the compressed photo to the student's own folder, then lets the AI read it. Returns the session id. */
export async function startPhotoSession(subjectSlug: string, photo: Blob) {
  const db = await supabase()
  const id = crypto.randomUUID()
  const path = `${currentUserId()}/${id}.jpg`
  const { error } = await db.storage
    .from('homework-photos')
    .upload(path, photo, { contentType: 'image/jpeg' })
  if (error) throw offline()
  await invoke('read-photo', {
    subject_id: dbId(`sub-${subjectSlug}`),
    image_path: path,
  })
  return id
}

export type Revealed = {
  question?: string
  wrong_index?: number | null
  mistake_type_id?: string | null
  hints?: string[]
  tries?: number
  wrong_after_3?: number
  solved?: string
  final_answer?: string | null
}

export type PhotoSession = {
  id: string
  subject_id: string
  status: string
  transcription: {
    question?: string
    segments?: string[]
    unreadable_parts?: number
  } | null
  confirmed_segments: string[] | null
  hint_level: number
  needs_review: boolean
  revealed: Revealed
}

/** The student's photo session; hidden hints and answers are not readable (RLS column grants). */
export function usePhotoSession(id: string): Loaded<PhotoSession | null> {
  return useQuery(`photo:${id}`, async () => {
    const db = await supabase()
    const { data, error } = await db
      .from('photo_sessions')
      .select(
        'id, subject_id, status, transcription, confirmed_segments, hint_level, needs_review, revealed',
      )
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    return data as PhotoSession | null
  })
}

/** Runs a step, then waits for the updated session so the page never shows the old state as done. */
const after = async <T>(id: string, call: Promise<T>) => {
  const out = await call
  refresh('history')
  await refetch(`photo:${id}`)
  return out
}

export const checkWork = (id: string, question: string, segments: string[]) =>
  after(
    id,
    invoke('check-work', {
      session_id: id,
      question,
      confirmed_segments: segments,
    }),
  )

export const nextHint = (id: string) =>
  after(id, invoke('next-hint', { session_id: id }))

export const checkStep = (id: string, answer: string) =>
  after(
    id,
    invoke<{ is_correct: boolean }>('check-step', { session_id: id, answer }),
  )

// ---- Reports and admin drafts ----

export type ReportRef = {
  table: 'items' | 'photo_sessions' | 'stepping_stone_sets'
  id: string
}

export async function reportAi(ref: ReportRef, note: string) {
  const db = await supabase()
  const { error } = await db.from('ai_reports').insert({
    user_id: currentUserId()!,
    ref_table: ref.table,
    ref_id: ref.id,
    note: note.trim() || null,
  })
  if (error) throw error
  refresh('reports')
}

export async function draftWithAi(chapterId: string, itemType: string, n = 3) {
  const out = await invoke<{ created: number; dropped: number }>(
    'draft-items',
    { chapter_id: dbId(chapterId), item_type: itemType, n },
  )
  refresh('admin-items')
  return out
}
