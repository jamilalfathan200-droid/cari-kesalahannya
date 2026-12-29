import { useSyncExternalStore } from 'react'
import {
  adminItems,
  decide,
  sampleReports,
  statusOf,
  type AiReport,
} from '@/data/admin'
import { sampleAttempts } from '@/data/attempts'
import { chapters } from '@/data/chapters'
import { items as sampleItems } from '@/data/items'
import type { ItemContent } from '@/lib/schemas/item'
import type { Json, Tables } from '@/types/database'
import type { Attempt, Item, Level, Profile } from '@/types/domain'
import { appId, dbId } from './ids'
import { retryPrototype, usePrototype } from './prototype'
import { currentUserId, useProfile } from './session'
import { live, supabase } from './supabase'
import { countApproved } from './visibility'

// Data for the pages (T-20 to T-23). Without Supabase keys every hook returns
// the prototype's sample data and follows its "Tampilan data" switch; with keys
// it reads the database. Rows come back with the app's readable ids (ids.ts).

export type Loaded<T> =
  | { state: 'loading' }
  | { state: 'error'; retry: () => void }
  | { state: 'ready'; data: T }

type Entry = {
  data?: unknown
  failed: boolean
  fetching: boolean
  stale: boolean
  load?: () => Promise<unknown>
  pending?: Promise<void>
}

const cache = new Map<string, Entry>()
const listeners = new Set<() => void>()
let version = 0

function notify() {
  version++
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

function fetchEntry(e: Entry, load: () => Promise<unknown>) {
  e.fetching = true
  e.stale = false
  e.pending = load()
    .then((data) => {
      e.data = data
      e.failed = false
    })
    .catch(() => {
      e.failed = true
    })
    .finally(() => {
      e.fetching = false
      notify()
    })
}

/** Marks cached queries whose key starts with prefix as stale; open pages refetch and keep showing the old rows meanwhile. */
export function refresh(prefix: string) {
  for (const [k, e] of cache) if (k.startsWith(prefix)) e.stale = true
  notify()
}

/** Loads one cached query again now; resolves once the new rows are shown, so a button can stay busy until then. */
export async function refetch(key: string) {
  const e = cache.get(key)
  if (!e?.load) return
  await e.pending
  fetchEntry(e, e.load)
  await e.pending
}

/** Puts a reply that already holds the new rows into the cache, saving a second request. */
export function patch<T>(key: string, change: (data: T) => T) {
  const e = cache.get(key)
  if (!e?.data) return false
  e.data = change(e.data as T)
  notify()
  return true
}

/** Fills the cache with a row the app already knows, so the next page opens without loading. */
export function seed<T>(key: string, data: T) {
  cache.set(key, { data, failed: false, fetching: false, stale: false })
}

/** Cached read; key null (the prototype) skips it. */
export function useQuery<T>(
  key: string | null,
  load: () => Promise<T>,
): Loaded<T> {
  useSyncExternalStore(subscribe, () => version)
  if (key === null) return { state: 'loading' }
  let e = cache.get(key)
  if (!e) {
    e = { failed: false, fetching: false, stale: true }
    cache.set(key, e)
  }
  e.load = load
  if (e.stale && !e.fetching) fetchEntry(e, load)
  if ('data' in e) return { state: 'ready', data: e.data as T }
  if (e.failed && !e.fetching)
    return {
      state: 'error',
      retry: () => {
        e.failed = false
        e.stale = true
        notify()
      },
    }
  return { state: 'loading' }
}

/** The prototype's stand-in for a query, following the "Tampilan data" switch. */
function useSample<T>(sample: () => T, empty: T): Loaded<T> {
  const { view } = usePrototype()
  if (view === 'loading') return { state: 'loading' }
  if (view === 'error') return { state: 'error', retry: retryPrototype }
  return { state: 'ready', data: view === 'empty' ? empty : sample() }
}

/** Throws the PostgREST error so useQuery shows the error state. */
async function rows<T>(
  q: PromiseLike<{ data: T | null; error: unknown }>,
): Promise<T> {
  const { data, error } = await q
  if (error) throw error
  return data as T
}

const readable = (uuid: string) => appId(uuid) ?? uuid

function toItem(row: Tables<'items'>): Item {
  return {
    ...row,
    chapter_id: readable(row.chapter_id),
    mistake_type_id: readable(row.mistake_type_id),
    item_type: row.item_type as Item['item_type'],
    check_method: row.check_method as Item['check_method'],
    difficulty: row.difficulty as Item['difficulty'],
    segments: row.segments as string[],
    fix_options: row.fix_options as string[] | null,
    status: row.status as Item['status'],
    created_by: row.created_by as Item['created_by'],
  }
}

export type HistoryAttempt = Attempt & {
  /** The bank item's question, for the mistake book. */
  prompt: string | null
}

function toAttempt(
  row: Tables<'attempts'> & {
    items: { prompt: string } | null
    photo_sessions?: { revealed: Json } | null
  },
): HistoryAttempt {
  const { items, photo_sessions, ...a } = row
  const photo = photo_sessions?.revealed as { question?: string } | null
  return {
    ...a,
    source: a.source as Attempt['source'],
    subject_id: readable(a.subject_id),
    chapter_id: a.chapter_id && readable(a.chapter_id),
    mistake_type_id: a.mistake_type_id && readable(a.mistake_type_id),
    prompt: items?.prompt ?? photo?.question ?? null,
  }
}

const withPrompt = (a: Attempt): HistoryAttempt => ({
  ...a,
  prompt: sampleItems.find((i) => i.id === a.item_id)?.prompt ?? null,
})

// ---- Student ----

const sampleCounts = countApproved(sampleItems)

/** Approved items per chapter (view chapter_stats). */
export function useApprovedCounts(): Loaded<Map<string, number>> {
  const query = useQuery(live ? 'chapter-stats' : null, async () => {
    const db = await supabase()
    const data = await rows(
      db.from('chapter_stats').select('chapter_id, approved_count'),
    )
    return new Map(
      data.flatMap((r) =>
        r.chapter_id && r.approved_count
          ? [[readable(r.chapter_id), r.approved_count] as const]
          : [],
      ),
    )
  })
  // The prototype's chapter readiness ignores its "Tampilan data" switch, as before.
  return live ? query : { state: 'ready', data: sampleCounts }
}

const PAGE = 1000

/** The student's attempts, newest first, with the bank question for each. */
export function useHistory(): Loaded<HistoryAttempt[]> {
  const profile = useProfile()
  const sample = useSample(
    () => sampleAttempts(profile).map(withPrompt),
    [] as HistoryAttempt[],
  )
  const query = useQuery(live ? `history:${profile.id}` : null, async () => {
    const db = await supabase()
    const all: HistoryAttempt[] = []
    // The API gives at most 1000 rows at a time; streaks and badges need them all.
    for (;;) {
      const page = await rows(
        db
          .from('attempts')
          .select('*, items(prompt), photo_sessions(revealed)')
          .order('created_at', { ascending: false })
          .order('id')
          .range(all.length, all.length + PAGE - 1),
      )
      all.push(...page.map(toAttempt))
      if (page.length < PAGE) return all
    }
  })
  return live ? query : sample
}

/** Approved items of one chapter, easy first (T-21 puts unanswered ones first on the page). */
export function useChapterItems(chapterId: string): Loaded<Item[]> {
  const sample = useSample(
    () =>
      sampleItems
        .filter((i) => i.chapter_id === chapterId && i.status === 'approved')
        .sort((a, b) => a.difficulty - b.difficulty),
    [],
  )
  const query = useQuery(
    live ? `items:chapter:${chapterId}` : null,
    async () => {
      const db = await supabase()
      const data = await rows(
        db
          .from('items')
          .select('*')
          .eq('chapter_id', dbId(chapterId))
          .eq('status', 'approved')
          .order('difficulty')
          .order('created_at')
          .order('id'),
      )
      return data.map(toItem)
    },
  )
  return live ? query : sample
}

/** "Latih ini": up to 5 approved items of a mistake type at the student's level, easy first. */
export function useMistakeItems(
  mistakeTypeId: string,
  level: Level,
): Loaded<Item[]> {
  const sample = useSample(() => {
    const levelChapters = new Set(
      chapters.filter((c) => c.level === level).map((c) => c.id),
    )
    return sampleItems
      .filter(
        (i) =>
          i.mistake_type_id === mistakeTypeId &&
          i.status === 'approved' &&
          levelChapters.has(i.chapter_id),
      )
      .sort((a, b) => a.difficulty - b.difficulty)
      .slice(0, 5)
  }, [])
  const query = useQuery(
    live ? `items:mistake:${mistakeTypeId}:${level}` : null,
    async () => {
      const db = await supabase()
      const data = await rows(
        db
          .from('items')
          .select('*, chapters!inner(level)')
          .eq('mistake_type_id', dbId(mistakeTypeId))
          .eq('status', 'approved')
          .eq('chapters.level', level)
          .order('difficulty')
          .order('id')
          .limit(5),
      )
      return data.map(toItem)
    },
  )
  return live ? query : sample
}

/** The given items that are still approved, in the given order. */
export function useItems(ids: string[]): Loaded<Item[]> {
  const inOrder = (list: Item[]) =>
    ids.flatMap((id) => list.find((i) => i.id === id) ?? [])
  const sample = useSample(() => inOrder(sampleItems), [])
  const query = useQuery(
    live && ids.length > 0 ? `items:ids:${ids.join()}` : null,
    async () => {
      const db = await supabase()
      const data = await rows(
        db.from('items').select('*').in('id', ids).eq('status', 'approved'),
      )
      return inOrder(data.map(toItem))
    },
  )
  return live ? query : sample
}

/** Every approved question of the chapters, only what an exam needs to choose from. */
export async function examPool(
  chapterIds: string[],
): Promise<{ id: string; chapter_id: string }[]> {
  if (!live)
    return sampleItems.filter(
      (i) => i.status === 'approved' && chapterIds.includes(i.chapter_id),
    )
  const db = await supabase()
  const all: { id: string; chapter_id: string }[] = []
  for (;;) {
    const page = await rows(
      db
        .from('items')
        .select('id, chapter_id')
        .in('chapter_id', chapterIds.map(dbId))
        .eq('status', 'approved')
        .order('id')
        .range(all.length, all.length + PAGE - 1),
    )
    all.push(...page.map((r) => ({ ...r, chapter_id: readable(r.chapter_id) })))
    if (page.length < PAGE) return all
  }
}

export type AttemptInput = Pick<
  Attempt,
  | 'item_id'
  | 'subject_id'
  | 'chapter_id'
  | 'mistake_type_id'
  | 'found_mistake'
  | 'wrong_taps'
  | 'fix_correct'
  | 'final_correct'
> & { stepping_stone_set_id?: string }

/** Saves finished bank items (T-21) or stepping stones (T-29), all or none. The prototype keeps nothing. */
export async function saveAttempts(list: AttemptInput[]) {
  if (!live || list.length === 0) return
  const userId = currentUserId()
  if (!userId) throw new Error('Not signed in')
  const db = await supabase()
  const { error } = await db.from('attempts').insert(
    list.map((a) => ({
      ...a,
      user_id: userId,
      source: a.stepping_stone_set_id ? 'stepping_stone' : 'bank',
      subject_id: dbId(a.subject_id),
      chapter_id: a.chapter_id && dbId(a.chapter_id),
      mistake_type_id: a.mistake_type_id && dbId(a.mistake_type_id),
    })),
  )
  if (error) throw error
  refresh(`history:${userId}`)
}

// ---- Admin ----

export type ItemFilter = {
  status: Item['status'] | null
  subjectId: string | null
  chapterId: string | null
}

/** The admin list shows at most this many questions; one chapter always fits. */
export const ADMIN_LIST_LIMIT = 100

const adminSample = () => adminItems.map((i) => ({ ...i, status: statusOf(i) }))

/** Items that match the filters, newest first; admins also see drafts and rejected ones (RLS). */
export function useAdminItems({
  status,
  subjectId,
  chapterId,
}: ItemFilter): Loaded<Item[]> {
  const sample = useSample(
    () =>
      adminSample()
        .filter(
          (i) =>
            (!status || i.status === status) &&
            (!chapterId || i.chapter_id === chapterId) &&
            (!subjectId ||
              chapters.find((c) => c.id === i.chapter_id)?.subject_id ===
                subjectId),
        )
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [],
  )
  const query = useQuery(
    live ? `admin-items:list:${status}:${subjectId}:${chapterId}` : null,
    async () => {
      const db = await supabase()
      let q = db.from('items').select('*, chapters!inner(subject_id)')
      if (status) q = q.eq('status', status)
      if (subjectId) q = q.eq('chapters.subject_id', dbId(subjectId))
      if (chapterId) q = q.eq('chapter_id', dbId(chapterId))
      const data = await rows(
        q
          .order('created_at', { ascending: false })
          .order('id')
          .limit(ADMIN_LIST_LIMIT),
      )
      return data.map(toItem)
    },
  )
  return live ? query : sample
}

/** How many items have each status. */
export function useAdminCounts(): Loaded<Record<Item['status'], number>> {
  const sample = useSample(
    () => {
      const n = { draft: 0, approved: 0, rejected: 0 }
      for (const i of adminSample()) n[i.status]++
      return n
    },
    { draft: 0, approved: 0, rejected: 0 },
  )
  const query = useQuery(live ? 'admin-items:counts' : null, async () => {
    const db = await supabase()
    const count = async (status: Item['status']) => {
      const { count, error } = await db
        .from('items')
        .select('id', { count: 'exact', head: true })
        .eq('status', status)
      if (error) throw error
      return count ?? 0
    }
    const [draft, approved, rejected] = await Promise.all([
      count('draft'),
      count('approved'),
      count('rejected'),
    ])
    return { draft, approved, rejected }
  })
  return live ? query : sample
}

/** One item for the admin form; null when the address matches none. */
export function useAdminItem(id: string): Loaded<Item | null> {
  const sample = useSample(
    () => adminSample().find((i) => i.id === id) ?? null,
    null,
  )
  const query = useQuery(live ? `admin-items:one:${id}` : null, async () => {
    if (!/^[\da-f-]{36}$/i.test(id)) return null
    const db = await supabase()
    const row = await rows(
      db.from('items').select('*').eq('id', id).maybeSingle(),
    )
    return row && toItem(row)
  })
  return live ? query : sample
}

/** Approve or reject a draft (PRD F-09). */
export async function reviewItem(
  item: Item,
  status: 'approved' | 'rejected',
  reviewer: Profile,
) {
  if (!live) {
    decide(item.id, status)
    return
  }
  const db = await supabase()
  const { error } = await db
    .from('items')
    .update({
      status,
      reviewed_by: reviewer.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', item.id)
  if (error) throw error
  refresh('admin-items')
  refresh('chapter-stats')
  refresh('items:')
}

/** Creates a draft or updates an item from the admin form. Returns the item id. */
export async function saveItem(content: ItemContent, id?: string) {
  if (!live) return id ?? null
  const db = await supabase()
  const row = {
    ...content,
    chapter_id: dbId(content.chapter_id),
    mistake_type_id: dbId(content.mistake_type_id),
  }
  const { data, error } = id
    ? await db
        .from('items')
        // An edited question belongs to the admin: the bank files skip it from now on.
        .update({ ...row, created_by: 'human' })
        .eq('id', id)
        .select('id')
        .single()
    : await db
        .from('items')
        .insert({ ...row, status: 'draft', created_by: 'human' })
        .select('id')
        .single()
  if (error) throw error
  refresh('admin-items')
  refresh('items:')
  refresh('chapter-stats')
  return data.id
}

const reportWhat: Record<string, string> = {
  items: 'Soal di bank soal',
  photo_sessions: 'Petunjuk AI di foto PR',
  stepping_stone_sets: 'Soal batu loncatan',
  subjects: 'Rangkuman halaman buku',
  chapters: 'Jawaban tutor AI',
}

/** What students flagged with "Laporkan" (ai_reports), newest first. */
export function useReports(): Loaded<AiReport[]> {
  const sample = useSample(() => sampleReports, [])
  const query = useQuery(live ? 'reports' : null, async () => {
    const db = await supabase()
    const data = await rows(
      db
        .from('ai_reports')
        .select('*')
        .order('created_at', { ascending: false }),
    )
    // Item reports name their subject; photo sessions stay private to the student.
    const itemIds = data
      .filter((r) => r.ref_table === 'items')
      .map((r) => r.ref_id)
    const reported = itemIds.length
      ? await rows(db.from('items').select('id, chapter_id').in('id', itemIds))
      : []
    const subjectOf = new Map(
      reported.map((i) => [
        i.id,
        chapters.find((c) => c.id === readable(i.chapter_id))?.subject_id ?? '',
      ]),
    )
    return data.map((r): AiReport => ({
      id: r.id,
      what: reportWhat[r.ref_table] ?? r.ref_table,
      subject_id:
        r.ref_table === 'subjects'
          ? readable(r.ref_id)
          : r.ref_table === 'chapters'
            ? (chapters.find((c) => c.id === readable(r.ref_id))?.subject_id ??
              '')
            : (subjectOf.get(r.ref_id) ?? ''),
      note: r.note,
      fromPhoto: ['photo_sessions', 'stepping_stone_sets'].includes(
        r.ref_table,
      ),
      excerpt: r.excerpt,
      created_at: r.created_at,
    }))
  })
  return live ? query : sample
}
