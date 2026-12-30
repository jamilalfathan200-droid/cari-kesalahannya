import { mayUseStudyAi } from './features'
import { useSyncExternalStore } from 'react'
import type { Tables } from '@/types/database'
import type { Level, Profile } from '@/types/domain'
import { appId, dbId } from './ids'
import {
  forgetLocalData,
  setPrototype,
  usePrototype,
  wipePrototype,
} from './prototype'
import { live, supabase } from './supabase'

// Who is signed in and their profile (T-18). With Supabase keys this follows
// Supabase Auth and the profiles row; without them it reads the prototype
// store, so pages and guards use one API either way.

export type Session = {
  /** False until the first auth check finishes. */
  ready: boolean
  /** The profile could not be loaded (network); offer "Coba lagi". */
  failed: boolean
  entered: boolean
  profile: Profile | null
  admin: boolean
  /** Live only: the parent email is being sent right now. */
  notifying: boolean
}

type LiveState = {
  ready: boolean
  failed: boolean
  notifying: boolean
  userId: string | null
  profile: Profile | null
}

let state: LiveState = {
  ready: false,
  failed: false,
  notifying: false,
  userId: null,
  profile: null,
}
const listeners = new Set<() => void>()

function setState(patch: Partial<LiveState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function toProfile(row: Tables<'profiles'>): Profile {
  return {
    ...row,
    level: row.level as Level,
    role: row.role === 'admin' ? 'admin' : 'student',
    elective_subject_ids: row.elective_subject_ids.flatMap(
      (id) => appId(id) ?? [],
    ),
  }
}

async function loadProfile(userId: string | null) {
  if (!userId) {
    setState({ ready: true, failed: false, userId: null, profile: null })
    return
  }
  try {
    const db = await supabase()
    const { data, error } = await db
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (error) throw error
    setState({
      ready: true,
      failed: false,
      userId,
      profile: data ? toProfile(data) : null,
    })
  } catch {
    setState({ ready: true, failed: true, userId, profile: null })
  }
}

if (live) {
  supabase()
    .then((db) =>
      db.auth.onAuthStateChange((_event, session) => {
        const id = session?.user.id ?? null
        if (state.ready && !state.failed && id === state.userId) return
        // Deferred: awaiting Supabase inside this callback deadlocks its auth lock.
        setTimeout(() => void loadProfile(id), 0)
      }),
    )
    .catch(() => setState({ ready: true, failed: true }))
}

export function useSession(): Session {
  const proto = usePrototype()
  const s = useSyncExternalStore(subscribe, () => state)
  if (!live) {
    return {
      ready: true,
      failed: false,
      entered: proto.entered,
      profile: proto.profile,
      admin: proto.admin,
      notifying: false,
    }
  }
  return {
    ready: s.ready,
    failed: s.failed,
    entered: s.userId !== null,
    profile: s.profile,
    admin: s.profile?.role === 'admin',
    notifying: s.notifying,
  }
}

/** For pages under RequireProfile, where a profile always exists. */
export function useProfile(): Profile {
  const { profile } = useSession()
  if (!profile) {
    throw new Error('useProfile is only for pages under RequireProfile')
  }
  return profile
}

/** The signed-in user's id (live) for rows that store it; null in the prototype. */
export const currentUserId = () => (live ? state.userId : null)

/** "Coba lagi" after a failed profile load. */
export function retrySession() {
  if (live) void loadProfile(state.userId)
}

const callbackUrl = () => `${window.location.origin}/auth/callback`

/** Leaves the page for Google; the prototype just marks the visitor as signed in. */
export async function signInWithGoogle() {
  if (!live) {
    setPrototype({ entered: true })
    return
  }
  // Until the owner turns Google on (T-17), the redirect would end on a raw error page.
  const settings = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`,
    { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } },
  ).then((r) => r.json() as Promise<{ external?: { google?: boolean } }>)
  if (!settings.external?.google) throw new Error('google_disabled')
  const db = await supabase()
  const { error } = await db.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: callbackUrl() },
  })
  if (error) throw error
}

/** Sends the magic link; in the prototype nothing is sent. */
export async function sendMagicLink(email: string) {
  if (!live) return
  const db = await supabase()
  const { error } = await db.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: callbackUrl() },
  })
  if (error) throw error
}

export async function signOut() {
  if (!live) {
    setPrototype({ entered: false })
    return
  }
  const db = await supabase()
  await db.auth.signOut()
}

export type ProfileInput = Pick<
  Profile,
  'nickname' | 'level' | 'grade' | 'elective_subject_ids' | 'parent_email'
>

/** Onboarding (/mulai): creates the profile with consent given now. */
export async function createProfile(input: ProfileInput) {
  const now = new Date().toISOString()
  if (!live) {
    setPrototype({
      profile: {
        ...input,
        id: 'user-prototype',
        role: 'student',
        parent_token: '00000000-0000-0000-0000-000000000000',
        consent_at: now,
        parent_notified_at: null,
        study_ai_notice_at: now,
        created_at: now,
      },
    })
    return
  }
  if (!state.userId) throw new Error('Not signed in')
  const db = await supabase()
  const { data, error } = await db
    .from('profiles')
    .insert({
      ...input,
      id: state.userId,
      elective_subject_ids: input.elective_subject_ids.map(dbId),
      consent_at: now,
    })
    .select()
    .single()
  if (error) throw error
  setState({ profile: toProfile(data) })
  void notifyParent()
}

/**
 * Emails the parent (Edge Function notify-parent). Never throws: on failure
 * parent_notified_at stays empty and Beranda offers "Kirim lagi".
 */
export async function notifyParent() {
  if (!live || state.notifying) return
  setState({ notifying: true })
  try {
    const db = await supabase()
    const { data, error } = await db.functions.invoke<{ ok: boolean }>(
      'notify-parent',
      { method: 'POST' },
    )
    if (!error && data?.ok && state.profile) {
      const now = new Date().toISOString()
      setState({
        profile: {
          ...state.profile,
          parent_notified_at: now,
          study_ai_notice_at: now,
        },
      })
    }
  } catch {
    // Banner on Beranda covers it.
  } finally {
    setState({ notifying: false })
  }
}

/** Pengaturan: name, grade and electives. The parent email stays as it is. */
export async function updateProfile(
  profile: Profile,
  input: Omit<ProfileInput, 'parent_email'>,
) {
  if (!live) {
    setPrototype({ profile: { ...profile, ...input } })
    return
  }
  const db = await supabase()
  const { data, error } = await db
    .from('profiles')
    .update({
      nickname: input.nickname,
      level: input.level,
      grade: input.grade,
      elective_subject_ids: input.elective_subject_ids.map(dbId),
    })
    .eq('id', profile.id)
    .select()
    .single()
  if (error) throw error
  setState({ profile: toProfile(data) })
}

/** "Hapus semua dataku": deletes the account and everything in it (Edge Function delete-my-data). */
export async function deleteMyData() {
  if (!live) {
    wipePrototype()
    return
  }
  const db = await supabase()
  const { error } = await db.functions.invoke('delete-my-data', {
    method: 'POST',
  })
  if (error) throw error
  forgetLocalData()
  await db.auth.signOut({ scope: 'local' })
}

/** Whether this account may open "Rangkum materi" and "Tanya tutor" (src/lib/features.ts). */
export function useStudyAi(): boolean {
  const { admin, profile } = useSession()
  return admin || (profile !== null && mayUseStudyAi(profile))
}
