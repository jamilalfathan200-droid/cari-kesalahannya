import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ChoiceGroup, FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { subjects } from '@/data/subjects'
import { setPrototype, usePrototype } from '@/lib/prototype'
import {
  gradesFor,
  validateOnboarding,
  type OnboardingField,
  type OnboardingValues,
} from '@/lib/schemas/onboarding'
import type { Level } from '@/types/domain'

const electives = subjects.filter(
  (s) => s.is_sma_elective && s.levels.includes('SMA'),
)

// Same order as the form, so the first error gets focus.
const order: OnboardingField[] = [
  'nickname',
  'level',
  'grade',
  'elective_subject_ids',
  'parent_email',
  'consent',
]

const empty: OnboardingValues = {
  nickname: '',
  level: null,
  grade: null,
  elective_subject_ids: [],
  parent_email: '',
  consent: false,
}

// PRD F-02. Asks only what the app needs: no phone, address or school.
export default function Mulai() {
  const { profile } = usePrototype()
  const navigate = useNavigate()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<
    Partial<Record<OnboardingField, string>>
  >({})

  if (profile) return <Navigate to="/" replace />

  // Changing a field clears its old error.
  const set = (patch: Partial<OnboardingValues>) => {
    setValues((v) => ({ ...v, ...patch }))
    setErrors((e) => {
      const next = { ...e }
      for (const k of Object.keys(patch)) delete next[k as OnboardingField]
      return next
    })
  }
  const needsElective =
    values.level === 'SMA' && values.grade !== null && values.grade >= 11

  function submit(e: FormEvent) {
    e.preventDefault()
    const r = validateOnboarding(values)
    if (!r.ok) {
      setErrors(r.errors)
      const first = order.find((f) => r.errors[f])
      document.getElementById(`field-${first}`)?.focus()
      return
    }
    const now = new Date().toISOString()
    // shortcut: saved in this browser only; T-18 writes it to Supabase.
    setPrototype({
      profile: {
        ...r.data,
        id: 'user-prototype',
        role: 'student',
        parent_token: '00000000-0000-0000-0000-000000000000',
        consent_at: now,
        parent_notified_at: null,
        created_at: now,
      },
    })
    navigate('/', { replace: true })
  }

  const describe = (field: OnboardingField, hint?: string) =>
    [hint, errors[field] && `${field}-error`].filter(Boolean).join(' ') ||
    undefined

  return (
    <>
      <PageHeader title="Data awal" />
      <p className="text-muted-foreground mt-2">
        Isi sekali saja. Kami tidak menanyakan nomor HP, alamat, atau nama
        sekolah.
      </p>

      <form noValidate onSubmit={submit} className="mt-6 space-y-7">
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
            aria-describedby={describe('nickname', 'nickname-hint')}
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

        <div>
          <Label htmlFor="field-parent_email" className="text-base">
            Email orang tua atau wali
          </Label>
          <p id="parent_email-hint" className="text-muted-foreground text-sm">
            Orang tua menerima email pemberitahuan dan link untuk menghapus
            data. Prototipe: belum ada email yang dikirim.
          </p>
          <Input
            id="field-parent_email"
            type="email"
            inputMode="email"
            autoComplete="off"
            placeholder="nama@email.com"
            className="mt-2"
            value={values.parent_email}
            onChange={(e) => set({ parent_email: e.target.value })}
            aria-invalid={errors.parent_email ? true : undefined}
            aria-describedby={describe('parent_email', 'parent_email-hint')}
          />
          {errors.parent_email && (
            <FieldError id="parent_email-error">
              {errors.parent_email}
            </FieldError>
          )}
        </div>

        <div>
          <div className="flex gap-3">
            <Checkbox
              id="field-consent"
              className="mt-0.5"
              checked={values.consent}
              onCheckedChange={(v) => set({ consent: v === true })}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={describe('consent')}
            />
            <Label htmlFor="field-consent" className="text-base leading-snug">
              Orang tua/waliku sudah mengizinkan aku memakai aplikasi ini.
            </Label>
          </div>
          {errors.consent && (
            <FieldError id="consent-error">{errors.consent}</FieldError>
          )}
          <Link
            to="/privasi"
            className="text-primary focus-visible:ring-ring mt-1 ml-9 inline-flex min-h-11 items-center rounded-md font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
          >
            Baca kebijakan privasi
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full">
          Simpan dan mulai
        </Button>
      </form>
    </>
  )
}
