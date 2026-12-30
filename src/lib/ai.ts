import { appId, dbId } from './ids'
import type { Stone } from './steppingStones'
import { patch, refetch, refresh, seed, useQuery, type Loaded } from './queries'
import { currentUserId } from './session'
import { supabase } from './supabase'

// Calls to the AI Edge Functions (TECH-PLAN §5). The API key stays on the
// server; the browser sends only the student's session token.

/** A refusal the student should read: AI paused, not readable... */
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

/** Wakes a function that has gone to sleep, while the student is still busy taking a picture or typing. */
export function wake(name: string) {
  const url = import.meta.env.VITE_SUPABASE_URL
  void fetch(`${url}/functions/v1/${name}`, { method: 'OPTIONS' }).catch(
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

/** `look`: where to look in the student's own answer. `ask`: one smaller question. */
export type Coach = { look: string; ask: string }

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
  /** The tutor's reply to the newest wrong answer (T-50). */
  coach?: Coach
  whys?: string[]
  unsplit?: boolean
  labels?: string[]
  total?: number
  can_split?: boolean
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

type State = Partial<
  Pick<
    PhotoSession,
    'status' | 'revealed' | 'hint_level' | 'needs_review' | 'confirmed_segments'
  >
>

/** Runs a step whose reply holds the new state, so the page needs no second request. */
async function step(id: string, call: Promise<State>) {
  const out = await call
  refresh('history')
  const state: State = {}
  for (const k of [
    'status',
    'revealed',
    'hint_level',
    'needs_review',
    'confirmed_segments',
  ] as const)
    if (k in out) Object.assign(state, { [k]: out[k] })
  const shown =
    state.revealed &&
    patch<PhotoSession>(`photo:${id}`, (s) => ({ ...s, ...state }))
  if (!shown) await refetch(`photo:${id}`)
}

const early = new Map<string, Promise<unknown>>()

/** Work the AI does ahead of the tap that needs it, once per text. A failure stays silent: the real step asks again and reports it. */
function ahead(key: string, call: () => Promise<unknown>) {
  let work = early.get(key)
  if (!work) {
    work = call().catch(() => early.delete(key))
    early.set(key, work)
  }
  return work
}

const workKey = (id: string, question: string, segments: string[]) =>
  JSON.stringify([id, question, segments])

/** Checks the work while the student still compares the reading with the photo (T-48). */
export function prepareWork(id: string, question: string, segments: string[]) {
  void ahead(workKey(id, question, segments), () =>
    invoke('check-work', {
      session_id: id,
      question,
      confirmed_segments: segments,
      prepare: true,
    }),
  )
}

export async function checkWork(
  id: string,
  question: string,
  segments: string[],
) {
  await early.get(workKey(id, question, segments))
  await step(
    id,
    invoke('check-work', {
      session_id: id,
      question,
      confirmed_segments: segments,
    }),
  )
}

/** Asks the AI to read the same photo again, more carefully (T-37). */
export const rereadPhoto = (id: string) =>
  after(id, invoke('read-photo', { session_id: id, reread: true }))

/** Lets the AI plan the steps while the student still checks the reading, so starting feels instant (T-42). */
export function prepareGuide(id: string, question: string): Promise<unknown> {
  return ahead(`${id} ${question}`, async () => {
    await invoke('guide-step', { session_id: id, action: 'prepare', question })
    planRest(id)
  })
}

const restKey = (id: string) => `rest ${id}`

/** Plans the steps after step 1 while the student works on it (T-54). On failure the server plans them when they are needed. */
function planRest(id: string) {
  const key = restKey(id)
  const work = invoke('guide-step', { session_id: id, action: 'rest' })
    .catch(() => {})
    .finally(() => early.get(key) === work && early.delete(key))
  early.set(key, work)
}

/** Guide mode (T-38): plan the steps, open formulas, check a step's answer. */
export async function guideStep(
  id: string,
  body:
    | { action: 'start'; question: string; overview: boolean }
    | { action: 'overview' | 'formula' | 'clue' | 'show' }
    | { action: 'split'; task: string }
    | { action: 'answer'; answer: string },
) {
  if (body.action === 'start') await prepareGuide(id, body.question)
  else if (!['overview', 'formula', 'answer'].includes(body.action))
    await early.get(restKey(id))
  if (body.action === 'split') await early.get(splitKey(id, body.task))
  // `planning`: the later steps are on their way, so a right answer waits for them.
  const planning = early.has(restKey(id))
  await step(id, invoke('guide-step', { session_id: id, planning, ...body }))
  // Without AI when the plan is whole already.
  if (body.action === 'start' && !early.has(restKey(id))) planRest(id)
}

const splitKey = (id: string, task: string) => `split ${id} ${task}`

/** Splits a step the student is struggling with before they ask for it (T-53). */
export function prepareSplit(id: string, task: string) {
  void ahead(splitKey(id, task), async () => {
    await early.get(restKey(id))
    return invoke('guide-step', { session_id: id, action: 'prepare-split' })
  })
}

/** Asks the tutor to look at the newest wrong answer (T-50). Silent on failure: formula, clues and splitting still help. */
export async function coachGuide(id: string, r: Revealed) {
  const about = (x: Revealed) =>
    JSON.stringify([id, x.tasks?.at(-1), x.answers?.length, x.tries])
  const out = (await ahead(`coach ${about(r)}`, async () => {
    await early.get(restKey(id))
    return invoke('guide-step', { session_id: id, action: 'coach' })
  })) as { coach?: Coach } | boolean
  if (typeof out !== 'object' || !out.coach) return
  const { coach } = out
  // The student may already be on the next try or step.
  patch<PhotoSession>(`photo:${id}`, (s) =>
    about(s.revealed) === about(r)
      ? { ...s, revealed: { ...s.revealed, coach } }
      : s,
  )
}

export const nextHint = (id: string) =>
  step(id, invoke('next-hint', { session_id: id }))

export const checkStep = (id: string, answer: string) =>
  step(id, invoke('check-step', { session_id: id, answer }))

// ---- Book page and tutor (T-66, T-67); nothing is stored ----

export type BookPage = {
  title: string
  sections: { heading: string; text: string; points: string[] }[]
  formulas: { name: string; text: string }[]
}

export type QuizItem = {
  question: string
  correct: string
  wrong: string[]
  explanation: string
}

/** A complete summary of one photographed page. `before`: the last heading of the page before it. */
export function readPage(subjectSlug: string, photo: Blob, before = '') {
  const form = new FormData()
  form.set('subject_id', dbId(`sub-${subjectSlug}`))
  form.set('photo', photo, 'halaman.jpg')
  form.set('before', before)
  return invoke<BookPage>('read-page', form)
}

/** Questions about the summary; `avoid` are the ones the student already has. */
export const makeQuiz = (
  subjectSlug: string,
  notes: string,
  n: number,
  avoid: string[],
) =>
  invoke<{ quiz: QuizItem[] }>('make-quiz', {
    subject_id: dbId(`sub-${subjectSlug}`),
    notes,
    n,
    avoid,
  })

export type TalkLine = { from: 'student' | 'tutor'; text: string }

/** The tutor's reply to the last line of the talk. */
export const askTutor = (chapterId: string, talk: TalkLine[]) =>
  invoke<{ reply: string; ask: string }>('ask-tutor', {
    chapter_id: dbId(chapterId),
    talk: talk.slice(-7),
  })

// ---- Reports and admin drafts ----

export type ReportRef = {
  table:
    'items' | 'photo_sessions' | 'stepping_stone_sets' | 'subjects' | 'chapters'
  id: string
  /** What the AI wrote, for features that do not store it. */
  excerpt?: string
}

export async function reportAi(ref: ReportRef, note: string) {
  const db = await supabase()
  const { error } = await db.from('ai_reports').insert({
    user_id: currentUserId()!,
    ref_table: ref.table,
    ref_id: ref.id,
    note: note.trim() || null,
    excerpt: ref.excerpt?.slice(0, 2000) ?? null,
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
