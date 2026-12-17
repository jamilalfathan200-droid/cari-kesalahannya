import { ChoiceGroup, FieldError } from '@/components/patterns/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { subjects } from '@/data/subjects'
import {
  gradesFor,
  type OnboardingField,
  type OnboardingValues,
} from '@/lib/schemas/onboarding'
import type { Level } from '@/types/domain'

const electives = subjects.filter(
  (s) => s.is_sma_elective && s.levels.includes('SMA'),
)

/** Nickname, level, grade and electives. Shared by Data awal and Pengaturan. */
export function ProfileFields({
  values,
  errors,
  set,
}: {
  values: OnboardingValues
  errors: Partial<Record<OnboardingField, string>>
  set: (patch: Partial<OnboardingValues>) => void
}) {
  const needsElective =
    values.level === 'SMA' && values.grade !== null && values.grade >= 11
  const nicknameDescribed =
    ['nickname-hint', errors.nickname && 'nickname-error']
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <>
      <div>
        <Label htmlFor="field-nickname" className="text-base">
          Nama panggilan
        </Label>
        <p id="nickname-hint" className="text-muted-foreground text-sm">
          Tampil di aplikasi. Boleh bukan nama asli.
        </p>
        <Input
          id="field-nickname"
          autoComplete="nickname"
          maxLength={30}
          className="mt-2"
          value={values.nickname}
          onChange={(e) => set({ nickname: e.target.value })}
          aria-invalid={errors.nickname ? true : undefined}
          aria-describedby={nicknameDescribed}
        />
        {errors.nickname && (
          <FieldError id="nickname-error">{errors.nickname}</FieldError>
        )}
      </div>

      <ChoiceGroup<Level>
        name="level"
        legend="Jenjang"
        type="radio"
        options={[
          { value: 'SMP', label: 'SMP (kelas 7-9)' },
          { value: 'SMA', label: 'SMA (kelas 10-12)' },
        ]}
        value={values.level ? [values.level] : []}
        // A new level clears the grade and electives that belonged to the old one.
        onChange={([level]) =>
          set({ level, grade: null, elective_subject_ids: [] })
        }
        error={errors.level}
      />

      {values.level && (
        <ChoiceGroup<number>
          name="grade"
          legend="Kelas"
          type="radio"
          options={gradesFor(values.level).map((g) => ({
            value: g,
            label: `Kelas ${g}`,
          }))}
          value={values.grade === null ? [] : [values.grade]}
          onChange={([grade]) => set({ grade })}
          error={errors.grade}
        />
      )}

      {needsElective && (
        <ChoiceGroup<string>
          name="elective_subject_ids"
          legend="Mapel pilihan"
          hint="Pilih minimal 1 yang kamu ambil di sekolah."
          type="checkbox"
          options={electives.map((s) => ({ value: s.id, label: s.name }))}
          value={values.elective_subject_ids}
          onChange={(elective_subject_ids) => set({ elective_subject_ids })}
          error={errors.elective_subject_ids}
        />
      )}
    </>
  )
}
