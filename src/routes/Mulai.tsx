import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { FieldError } from '@/components/patterns/form'
import { ProfileFields } from '@/components/patterns/ProfileFields'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createProfile, useSession } from '@/lib/session'
import { live } from '@/lib/supabase'
import {
  validateOnboarding,
  type OnboardingField,
  type OnboardingValues,
} from '@/lib/schemas/onboarding'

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
  const { profile } = useSession()
  const navigate = useNavigate()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<
    Partial<Record<OnboardingField, string>>
  >({})
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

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
  async function submit(e: FormEvent) {
    e.preventDefault()
    const r = validateOnboarding(values)
    if (!r.ok) {
      setErrors(r.errors)
      const first = order.find((f) => r.errors[f])
      document.getElementById(`field-${first}`)?.focus()
      return
    }
    setSaving(true)
    setSaveFailed(false)
    try {
      await createProfile(r.data)
      navigate('/', { replace: true })
    } catch {
      setSaveFailed(true)
      setSaving(false)
    }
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
        <ProfileFields values={values} errors={errors} set={set} />

        <div>
          <Label htmlFor="field-parent_email" className="text-base">
            Email orang tua atau wali
          </Label>
          <p id="parent_email-hint" className="text-muted-foreground text-sm">
            Orang tua menerima email pemberitahuan dan link untuk menghapus
            data.{!live && ' Prototipe: belum ada email yang dikirim.'}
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
              Orang tua/waliku sudah mengizinkan aku memakai aplikasi ini, dan
              aku mengikuti aturan pakainya.
            </Label>
          </div>
          {errors.consent && (
            <FieldError id="consent-error">{errors.consent}</FieldError>
          )}
          <Link
            to="/privasi"
            className="text-primary focus-visible:ring-ring mt-1 ml-9 inline-flex min-h-11 items-center rounded-md font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
          >
            Baca aturan pakai dan privasi
          </Link>
        </div>

        <div>
          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? <Dots>Menyimpan</Dots> : 'Simpan dan mulai'}
          </Button>
          {saveFailed && (
            <FieldError id="save-error">
              Data belum tersimpan. Periksa internetmu, lalu coba lagi.
            </FieldError>
          )}
        </div>
      </form>
    </>
  )
}
