import { describe, expect, it } from 'vitest'
import { validateOnboarding, type OnboardingValues } from './onboarding'

const valid: OnboardingValues = {
  nickname: ' Dita ',
  level: 'SMP',
  grade: 8,
  elective_subject_ids: ['sub-fisika'],
  parent_email: ' ibu@example.com ',
  consent: true,
}

// PRD section 6, F-02.
describe('validateOnboarding', () => {
  it('accepts a complete form, trims text and drops electives below grade 11', () => {
    expect(validateOnboarding(valid)).toEqual({
      ok: true,
      data: {
        nickname: 'Dita',
        level: 'SMP',
        grade: 8,
        elective_subject_ids: [],
        parent_email: 'ibu@example.com',
      },
    })
  })

  it('reports every missing field at once, in Indonesian', () => {
    const r = validateOnboarding({
      nickname: ' ',
      level: null,
      grade: null,
      elective_subject_ids: [],
      parent_email: 'bukan-email',
      consent: false,
    })
    expect(r.ok).toBe(false)
    expect(!r.ok && r.errors).toEqual({
      nickname: 'Nama panggilan minimal 2 huruf.',
      level: 'Pilih jenjangmu.',
      grade: 'Pilih kelasmu.',
      parent_email: 'Email orang tua belum benar. Contoh: nama@gmail.com',
      consent: 'Centang izin orang tua dulu.',
    })
  })

  it('needs at least 1 elective in SMA grade 11-12', () => {
    const r = validateOnboarding({
      ...valid,
      level: 'SMA',
      grade: 11,
      elective_subject_ids: [],
    })
    expect(!r.ok && r.errors.elective_subject_ids).toBe(
      'Pilih minimal 1 mapel pilihan.',
    )
    const ok = validateOnboarding({ ...valid, level: 'SMA', grade: 12 })
    expect(ok.ok && ok.data.elective_subject_ids).toEqual(['sub-fisika'])
  })

  it('rejects a grade outside the chosen level', () => {
    const r = validateOnboarding({ ...valid, level: 'SMA', grade: 8 })
    expect(!r.ok && r.errors.grade).toBe('Pilih kelasmu.')
  })
})
