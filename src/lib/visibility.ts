import type { Chapter, Item, Profile, SmpGroup, Subject } from '@/types/domain'

// Which subject tiles and chapters a student sees (docs/TECH-PLAN.md §2.1).

/** SMP shows IPA and IPS as one tile each. Each borrows one member's color, so the palette stays at 10. */
export const smpGroups: Record<
  SmpGroup,
  { name: string; color: string; icon: string }
> = {
  IPA: { name: 'IPA', color: 'subject-fisika', icon: 'microscope' },
  IPS: { name: 'IPS', color: 'subject-ekonomi', icon: 'map' },
}

export type TileChapter = {
  chapter: Chapter
  /** The discipline, e.g. Biologi inside the IPA tile. */
  subject: Subject
  approvedCount: number
}

export type SubjectTile = {
  /** Subject slug, or "ipa" / "ips" for the SMP groups. Used in /mapel/:slug. */
  key: string
  name: string
  color: string
  icon: string
  /** Every chapter of the student's grade, in book order. approvedCount 0 = "Soal sedang disiapkan". */
  chapters: TileChapter[]
  isGroup: boolean
}

/** Approved items per chapter; the database gives the same numbers in the chapter_stats view. */
export function countApproved(items: Pick<Item, 'chapter_id' | 'status'>[]) {
  const counts = new Map<string, number>()
  for (const i of items) {
    if (i.status === 'approved') {
      counts.set(i.chapter_id, (counts.get(i.chapter_id) ?? 0) + 1)
    }
  }
  return counts
}

// Starts in grade 11, so grade 10 (which sees every other SMA subject) skips it.
const FROM_GRADE_11: ReadonlySet<string> = new Set(['matematika-lanjut'])

/** Disciplines the student may use, in display order; SMP IPA/IPS members stay separate (photo subject picker). */
export function allowedSubjects(
  profile: Pick<Profile, 'level' | 'grade' | 'elective_subject_ids'>,
  subjects: Subject[],
) {
  return [...subjects]
    .sort((a, b) => a.sort_order - b.sort_order)
    .filter((s) => s.levels.includes(profile.level))
    .filter((s) => profile.grade > 10 || !FROM_GRADE_11.has(s.slug))
    .filter(
      (s) =>
        profile.level === 'SMP' ||
        profile.grade < 11 ||
        !s.is_sma_elective ||
        profile.elective_subject_ids.includes(s.id),
    )
}

export function visibleSubjectTiles(
  profile: Pick<Profile, 'level' | 'grade' | 'elective_subject_ids'>,
  subjects: Subject[],
  chapters: Chapter[],
  approved: Map<string, number>,
): SubjectTile[] {
  const chaptersOf = (subject: Subject): TileChapter[] =>
    chapters
      .filter((c) => c.subject_id === subject.id && c.grade === profile.grade)
      .map((chapter) => ({
        chapter,
        subject,
        approvedCount: approved.get(chapter.id) ?? 0,
      }))

  const tiles: SubjectTile[] = []
  for (const s of allowedSubjects(profile, subjects)) {
    const group = profile.level === 'SMP' ? s.smp_group : null
    if (!group) {
      tiles.push({
        key: s.slug,
        name: s.name,
        color: s.color,
        icon: s.icon,
        chapters: chaptersOf(s),
        isGroup: false,
      })
      continue
    }
    const key = group.toLowerCase()
    let tile = tiles.find((t) => t.key === key)
    if (!tile) {
      tile = { key, ...smpGroups[group], chapters: [], isGroup: true }
      tiles.push(tile)
    }
    tile.chapters.push(...chaptersOf(s))
  }
  // SMP IPA/IPS mix disciplines; sort_order is the chapter number in their one book.
  for (const t of tiles) {
    t.chapters.sort((a, b) => a.chapter.sort_order - b.chapter.sort_order)
  }
  return tiles
}
