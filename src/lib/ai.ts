import { appId, dbId } from './ids'
import type { Stone } from './steppingStones'
import { patch, refetch, refresh, seed, useQuery, type Loaded } from './queries'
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

type Timing = { trace?: string[]; server_ms?: number }

/** The last AI calls and where their time went; shown to the admin only (AiTiming). */
export const aiTimings: string[] = []

function noteTiming(name: string, started: number, reply: Timing | null) {
  if (!reply?.trace) return
  aiTimings.unshift(
    `${name}: total ${Date.now() - started}ms, server ${reply.server_ms}ms, AI ${reply.trace.join(' > ')}`,
  )
  aiTimings.length = Math.min(aiTimings.length, 6)
}

/** Calls an Edge Function; a refusal becomes an AiError with the function's own message. */
export async function invoke<T>(
  name: string,
  body: object | FormData,
): Promise<T> {
  const db = await supabase()
  const started = Date.now()
  const { data, error } = await db.functions.invoke<T & Timing>(name, { body })
  if (!error) {
    noteTiming(name, started, data)
    return data as T
  }
  // FunctionsHttpError carries the function's own { code, message }.
  const res = (error as { context?: unknown }).context
  if (res instanceof Response) {
    const reply = (await res.json().catch(() => null)) as
      (Timing & { code?: string; message?: string }) | null
    noteTiming(name, started, reply)
    if (reply?.message) throw new AiError(reply.code ?? 'error', reply.message)
  }
  throw offline()
}

// ---- Photo tutoring ----

export type PhotoMode = 'check' | 'guide'

/** Wakes the photo function while the student is still taking the picture. */
export function wakePhotoReader() {
  const url = import.meta.env.VITE_SUPABASE_URL
  void fetch(`${url}/functions/v1/read-photo`, { method: 'OPTIONS' }).catch(
    () => {},
  )
}

/** Sends the compressed photo to the AI reader, which also stores it. Returns the session id. */
export async function startPhotoSession(
  subjectSlug: string,
  photo: Blob,
  mode: PhotoMode = 'check',
) {
  const id = crypto.randomUUID()
  const subject_id = dbId(`sub-${subjectSlug}`)
  const form = new FormData()
  form.set('session_id', id)
  form.set('subject_id', subject_id)
  form.set('mode', mode)
  form.set('photo', photo, 'foto.jpg')
  const { is_schoolwork, question, segments, unreadable_parts } = await invoke<{
    is_schoolwork: boolean
    question: string
    segments: string[]
    unreadable_parts: number
  }>('read-photo', form)
  seed<PhotoSession>(`photo:${id}`, {
    id,
    subject_id,
    mode,
    status: is_schoolwork ? 'confirming' : 'rejected',
    transcription: { question, segments, unreadable_parts },
    confirmed_segments: null,
    hint_level: 0,
    needs_review: false,
    revealed: {},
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
  /** Careful re-reads used (T-37). */
  rereads?: number
  // Guide mode (T-38).
  overview?: string
  step?: number
  tasks?: string[]
  formulas?: (string | null)[]
  answers?: string[]
  shown?: number[]
  clues?: string[]
  clues_left?: number
  can_show?: boolean
  last_step?: boolean
}

export type PhotoSession = {
  id: string
  subject_id: string
  status: string
  mode: PhotoMode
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
        'id, subject_id, status, mode, transcription, confirmed_segments, hint_level, needs_review, revealed',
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

/** Asks the AI to read the same photo again, more carefully (T-37). */
export const rereadPhoto = (id: string) =>
  after(id, invoke('read-photo', { session_id: id, reread: true }))

const plans = new Map<string, Promise<unknown>>()

/** Lets the AI plan the steps while the student still checks the reading, so starting feels instant (T-42). */
export function prepareGuide(id: string, question: string): Promise<unknown> {
  const key = `${id} ${question}`
  let plan = plans.get(key)
  if (!plan) {
    // A failure is not shown here: `start` plans again and reports it.
    plan = invoke('guide-step', {
      session_id: id,
      action: 'prepare',
      question,
    }).catch(() => plans.delete(key))
    plans.set(key, plan)
  }
  return plan
}

/** Guide mode (T-38): plan the steps, open formulas, check a step's answer. */
export async function guideStep(
  id: string,
  body:
    | { action: 'start'; question: string; overview: boolean }
    | { action: 'overview' | 'formula' | 'clue' | 'show' }
    | { action: 'answer'; answer: string },
) {
  if (body.action === 'start') await prepareGuide(id, body.question)
  const out = await invoke<{
    ok: true
    status?: string
    revealed?: Revealed
  }>('guide-step', { session_id: id, ...body })
  const { status, revealed } = out
  const shown =
    status &&
    revealed &&
    patch<PhotoSession>(`photo:${id}`, (s) => ({ ...s, status, revealed }))
  if (!shown) await refetch(`photo:${id}`)
}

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

// ---- Stepping stones (T-29) ----

/** Asks the AI for a staircase; returns the set id. */
export async function startStairs(
  from: { photo: string } | { item: string },
): Promise<string> {
  const { set_id } = await invoke<{ set_id: string }>(
    'stepping-stones',
    'photo' in from
      ? { source: 'photo', session_id: from.photo }
      : { source: 'bank', item_id: from.item },
  )
  // The function reset the photo session's try counters.
  if ('photo' in from) refresh(`photo:${from.photo}`)
  return set_id
}

export type Stairs = {
  id: string
  subject_id: string
  steps: Stone[]
  current_step: number
  completed: boolean
}

/** The student's set (RLS: own rows only); null when missing or unreadable. */
export function useStairs(id: string): Loaded<Stairs | null> {
  return useQuery(`stairs:${id}`, async () => {
    const db = await supabase()
    const { data, error } = await db
      .from('stepping_stone_sets')
      .select('id, subject_id, steps, current_step, completed')
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    // Lazy: steppingStones pulls in mathjs, which must stay out of the first bundle.
    const { readStones } = await import('./steppingStones')
    const steps = readStones(data?.steps)
    if (!data || !steps) return null
    return {
      ...data,
      subject_id: appId(data.subject_id) ?? data.subject_id,
      steps: steps.map((s) => ({
        ...s,
        mistake_type_id: s.mistake_type_id
          ? (appId(s.mistake_type_id) ?? null)
          : null,
      })),
    }
  })
}

/** Remembers where the student is, so a reload continues on the same step. */
export async function saveStairsProgress(
  id: string,
  current_step: number,
  completed: boolean,
) {
  const db = await supabase()
  await db
    .from('stepping_stone_sets')
    .update({ current_step, completed })
    .eq('id', id)
  refresh(`stairs:${id}`)
}
