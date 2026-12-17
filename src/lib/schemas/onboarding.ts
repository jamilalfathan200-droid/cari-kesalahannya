import * as z from 'zod/mini'
import type { Level } from '@/types/domain'

// Onboarding rules (PRD F-02). zod/mini keeps the bundle small (TECH-PLAN §9).

export const gradesFor = (level: Level) =>
  level === 'SMP' ? [7, 8, 9] : [10, 11, 12]

export type OnboardingValues = {
  nickname: string
  level: Level | null
  grade: number | null
  elective_subject_ids: string[]
  parent_email: string
  consent: boolean
}

export type OnboardingField = keyof OnboardingValues

const fields = z.object({
  nickname: z
    .string()
    .check(
      z.minLength(2, 'Nama panggilan minimal 2 huruf.'),
      z.maxLength(30, 'Nama panggilan maksimal 30 huruf.'),
    ),
  level: z.enum(['SMP', 'SMA'], 'Pilih jenjangmu.'),
  grade: z.number('Pilih kelasmu.'),
  elective_subject_ids: z.array(z.string()),
  parent_email: z.email('Email orang tua belum benar. Contoh: nama@gmail.com'),
  consent: z.literal(true, 'Centang izin orang tua dulu.'),
})

export function validateOnboarding(values: OnboardingValues) {
  const v = {
    ...values,
    nickname: values.nickname.trim(),
    parent_email: values.parent_email.trim(),
  }
  const errors: Partial<Record<OnboardingField, string>> = {}
  const result = z.safeParse(fields, v)
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors[issue.path[0] as OnboardingField] ??= issue.message
    }
  }
  if (v.level && v.grade !== null && !gradesFor(v.level).includes(v.grade)) {
    errors.grade ??= 'Pilih kelasmu.'
  }
  const needsElective = v.level === 'SMA' && v.grade !== null && v.grade >= 11
  if (needsElective && v.elective_subject_ids.length === 0) {
    errors.elective_subject_ids = 'Pilih minimal 1 mapel pilihan.'
  }
  if (!result.success || Object.keys(errors).length > 0) {
    return { ok: false as const, errors }
  }
  return {
    ok: true as const,
    data: {
      nickname: result.data.nickname,
      level: result.data.level,
      grade: result.data.grade,
      // Electives only count in grade 11-12.
      elective_subject_ids: needsElective
        ? result.data.elective_subject_ids
        : [],
      parent_email: result.data.parent_email,
    },
  }
}
