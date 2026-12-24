import { CheckIcon, SignOutIcon, TrashIcon } from '@phosphor-icons/react'
import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { FieldError } from '@/components/patterns/form'
import { ProfileFields } from '@/components/patterns/ProfileFields'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { deleteMyData, signOut, updateProfile, useProfile } from '@/lib/session'
import { live } from '@/lib/supabase'
import { play, setSoundOn, soundOn } from '@/lib/sound'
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
]

// PRD page list: change name, grade and electives, sign out, delete my data.
export default function Pengaturan() {
  const profile = useProfile()
  const [values, setValues] = useState<OnboardingValues>(() => ({
    nickname: profile.nickname,
    level: profile.level,
    grade: profile.grade,
    elective_subject_ids: profile.elective_subject_ids,
    // Not editable here; passed along so the shared rules still apply.
    parent_email: profile.parent_email,
    consent: true,
  }))
  const [errors, setErrors] = useState<
    Partial<Record<OnboardingField, string>>
  >({})
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const set = (patch: Partial<OnboardingValues>) => {
    setValues((v) => ({ ...v, ...patch }))
    setSaved(false)
    setSaveFailed(false)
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
    try {
      await updateProfile(profile, r.data)
      setSaved(true)
    } catch {
      setSaveFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Pengaturan" back="/profil" />

      <section aria-labelledby="data-diri" className="mt-5">
        <h2 id="data-diri" className="text-lg font-semibold">
          Data diri
        </h2>
        <form noValidate onSubmit={submit} className="mt-4 space-y-7">
          <ProfileFields values={values} errors={errors} set={set} />

          <div>
            <p className="font-medium">Email orang tua atau wali</p>
            <p className="mt-1 break-all">{profile.parent_email}</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Tidak bisa diubah sendiri, supaya pemberitahuan tetap sampai ke
              orang tuamu. Cara mengubahnya ada di{' '}
              <Link
                to="/privasi"
                className="text-primary font-medium underline underline-offset-4"
              >
                halaman privasi
              </Link>
              .
            </p>
          </div>

          <div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? <Dots>Menyimpan</Dots> : 'Simpan perubahan'}
            </Button>
            <p role="status" className="mt-2 min-h-6 text-sm">
              {saved && (
                <span className="text-success flex items-center gap-1.5 font-medium">
                  <CheckIcon
                    aria-hidden="true"
                    className="size-4"
                    weight="bold"
                  />
                  {live
                    ? 'Perubahan tersimpan.'
                    : 'Perubahan tersimpan. Prototipe: hanya di HP ini.'}
                </span>
              )}
              {saveFailed && (
                <span className="text-destructive font-medium">
                  Belum tersimpan. Periksa internetmu, lalu coba lagi.
                </span>
              )}
            </p>
          </div>
        </form>
      </section>

      <SoundSetting />

      <section aria-labelledby="akun" className="mt-6 border-t pt-6">
        <h2 id="akun" className="text-lg font-semibold">
          Akun
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Datamu tetap tersimpan. Masuk lagi kapan saja.
        </p>
        <Button
          variant="outline"
          className="mt-3 w-full"
          onClick={() => void signOut()}
        >
          <SignOutIcon className="size-5" />
          Keluar
        </Button>
      </section>

      <section aria-labelledby="hapus" className="mt-8 border-t pt-6">
        <h2 id="hapus" className="text-lg font-semibold">
          Hapus semua dataku
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Akun, riwayat latihan, sesi foto, dan foto PR-mu dihapus. Ini tidak
          bisa dibatalkan.
        </p>
        <DeleteDialog />
      </section>
    </>
  )
}

/** Typing HAPUS guards against a slip of the thumb (DESIGN.md "Destructive confirm"). */
function DeleteDialog() {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [error, setError] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [failed, setFailed] = useState(false)

  async function confirm(e: FormEvent) {
    e.preventDefault()
    // Phone keyboards capitalize the first letter, so case does not matter.
    if (typed.trim().toUpperCase() !== 'HAPUS') {
      setError(true)
      document.getElementById(id)?.focus()
      return
    }
    setDeleting(true)
    setFailed(false)
    try {
      await deleteMyData()
    } catch {
      setFailed(true)
      setDeleting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        setTyped('')
        setError(false)
      }}
    >
      <DialogTrigger asChild>
        <Button variant="destructive" className="mt-3 w-full">
          <TrashIcon className="size-5" />
          Hapus semua dataku
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[20px]">
        <DialogHeader className="text-left">
          <DialogTitle className="pr-10">Hapus semua datamu?</DialogTitle>
          <DialogDescription>
            Akun, riwayat, sesi foto, dan foto PR-mu hilang dan tidak bisa
            dikembalikan.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={confirm} className="flex flex-col gap-4">
          <div>
            <Label htmlFor={id} className="text-base">
              Ketik HAPUS untuk memastikan
            </Label>
            <Input
              id={id}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="mt-2"
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value)
                setError(false)
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={
                [!live && `${id}-note`, error && `${id}-error`]
                  .filter(Boolean)
                  .join(' ') || undefined
              }
            />
            {error && (
              <FieldError id={`${id}-error`}>
                Ketik HAPUS dulu, persis seperti itu.
              </FieldError>
            )}
            {!live && (
              <p
                id={`${id}-note`}
                className="text-muted-foreground mt-1 text-sm"
              >
                Prototipe: yang terhapus hanya data di HP ini.
              </p>
            )}
            {failed && (
              <FieldError id={`${id}-failed`}>
                Data belum terhapus. Periksa internetmu, lalu coba lagi.
              </FieldError>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Batal
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={deleting}>
              {deleting ? <Dots>Menghapus</Dots> : 'Hapus semuanya'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function SoundSetting() {
  const [on, setOn] = useState(soundOn)
  return (
    <section aria-labelledby="suara" className="mt-6 border-t pt-6">
      <h2 id="suara" className="text-lg font-semibold">
        Suara
      </h2>
      <div className="mt-3 flex min-h-11 items-center gap-3">
        <Checkbox
          id="field-sound"
          checked={on}
          onCheckedChange={(v) => {
            setSoundOn(v === true)
            setOn(v === true)
            if (v === true) play('correct')
          }}
        />
        <Label htmlFor="field-sound" className="text-base leading-snug">
          Efek suara saat menekan tombol dan menjawab
        </Label>
      </div>
    </section>
  )
}
