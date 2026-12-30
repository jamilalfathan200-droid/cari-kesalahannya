import type { Profile } from '@/types/domain'

// Dummy students for the prototype, switchable in Profil > Mode prototipe.
// The nickname and email are placeholders, not real people.
const base = {
  nickname: 'Siswa Contoh',
  role: 'student',
  parent_email: 'orang.tua@example.com',
  parent_token: '00000000-0000-0000-0000-000000000000',
  consent_at: '2026-12-17T00:00:00+07:00',
  parent_notified_at: null,
  study_ai_notice_at: '2026-12-30T00:00:00+07:00',
  created_at: '2026-12-17T00:00:00+07:00',
} as const

export const dummyProfiles = {
  smp8: {
    ...base,
    id: 'user-smp8',
    level: 'SMP',
    grade: 8,
    elective_subject_ids: [],
  },
  sma10: {
    ...base,
    id: 'user-sma10',
    level: 'SMA',
    grade: 10,
    elective_subject_ids: [],
  },
  sma11: {
    ...base,
    id: 'user-sma11',
    level: 'SMA',
    grade: 11,
    elective_subject_ids: ['sub-fisika', 'sub-ekonomi'],
  },
} satisfies Record<string, Profile>

export type DummyProfileKey = keyof typeof dummyProfiles

export const dummyProfileLabels: Record<DummyProfileKey, string> = {
  smp8: 'SMP kelas 8',
  sma10: 'SMA kelas 10',
  sma11: 'SMA kelas 11 (Fisika, Ekonomi)',
}
