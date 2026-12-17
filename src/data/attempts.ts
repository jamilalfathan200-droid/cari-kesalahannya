import { usePrototype } from '@/lib/prototype'
import { useProfile } from '@/lib/session'
import { allowedSubjects } from '@/lib/visibility'
import type { Attempt, Profile, SubjectSlug } from '@/types/domain'
import { chapters } from './chapters'
import { items } from './items'
import { subjects } from './subjects'

// A sample practice history for the prototype, so Profil, Beranda and the
// mistake book have something to show. Not a real student's data.
// shortcut: replaced by the student's own attempts rows in T-21 / T-23.

const DAY = 86_400_000

type Row = {
  /** Bank item id, or the subject of a photo / stepping-stone attempt. */
  from: string
  daysAgo: number
  found?: boolean
  fix?: boolean
  final?: boolean | null
  /** Photo attempts name their own mistake type. */
  mistake?: string
}

const bank = (from: string, daysAgo: number, r: Partial<Row> = {}): Row => ({
  from,
  daysAgo,
  ...r,
})

// PRD 6, F-07: three unit-conversion mistakes put it on top of the Fisika card.
const rows: Row[] = [
  bank('item-matematika-1', 1, { found: false }),
  bank('item-matematika-1', 3, { fix: false }),
  bank('item-matematika-1', 6, { final: true }),
  bank('item-biologi-1', 2, { found: false }),
  bank('item-biologi-1', 9),
  bank('item-geografi-1', 4),
  bank('item-bahasa-indonesia-1', 5, { fix: false }),
  bank('item-bahasa-inggris-1', 2, { found: false }),
  bank('item-bahasa-inggris-1', 8, { fix: false }),
  bank('item-kimia-1', 1, { found: false }),
  bank('item-kimia-1', 7),
  bank('item-informatika-1', 3, { fix: false }),
  bank('item-ekonomi-1', 10),
  bank('item-sosiologi-1', 4, { found: false }),
  bank('photo:fisika', 1, {
    found: false,
    mistake: 'mt-fisika-unit_conversion',
  }),
  bank('photo:fisika', 4, { fix: false, mistake: 'mt-fisika-unit_conversion' }),
  bank('photo:fisika', 6, {
    found: false,
    mistake: 'mt-fisika-unit_conversion',
  }),
  bank('photo:fisika', 12, { fix: false, mistake: 'mt-fisika-formula_swap' }),
  bank('photo:matematika', 2, {
    fix: false,
    mistake: 'mt-matematika-sign_change',
  }),
  bank('stairs:matematika', 1),
  bank('stairs:matematika', 1),
]

function toAttempt(r: Row, i: number, userId: string, now: number): Attempt {
  const [kind, slug] = r.from.split(':') as [string, SubjectSlug | undefined]
  const item = items.find((x) => x.id === r.from)
  const chapter = chapters.find((c) => c.id === item?.chapter_id)
  return {
    id: `sample-${i}`,
    user_id: userId,
    item_id: item?.id ?? null,
    source: item ? 'bank' : kind === 'photo' ? 'photo' : 'stepping_stone',
    subject_id: chapter?.subject_id ?? `sub-${slug}`,
    chapter_id: chapter?.id ?? null,
    photo_session_id: kind === 'photo' ? `sample-photo-${i}` : null,
    stepping_stone_set_id: kind === 'stairs' ? `sample-set-${i}` : null,
    found_mistake: r.found ?? true,
    wrong_taps: r.found === false ? 3 : 0,
    fix_correct: r.found !== false && (r.fix ?? true),
    final_correct: r.final ?? null,
    mistake_type_id: item?.mistake_type_id ?? r.mistake ?? null,
    created_at: new Date(now - r.daysAgo * DAY).toISOString(),
  }
}

/** The sample history, limited to what this student could have done: own level and subjects. */
export function sampleAttempts(profile: Profile, now = Date.now()) {
  const allowed = new Set(allowedSubjects(profile, subjects).map((s) => s.id))
  return rows
    .map((r, i) => toAttempt(r, i, profile.id, now))
    .filter((a) => allowed.has(a.subject_id))
    .filter((a) => {
      const chapter = chapters.find((c) => c.id === a.chapter_id)
      return !chapter || chapter.level === profile.level
    })
}

/** The student's history as a data page sees it, following the prototype's data toggle. */
export function useHistory():
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ready'; attempts: Attempt[] } {
  const { view } = usePrototype()
  const profile = useProfile()
  if (view === 'loading') return { state: 'loading' }
  if (view === 'error') return { state: 'error' }
  return {
    state: 'ready',
    attempts: view === 'empty' ? [] : sampleAttempts(profile),
  }
}
