import { CheckCircleIcon, TrashIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { FieldError } from '@/components/patterns/form'
import { EmptyState, ErrorState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { AiError, invoke } from '@/lib/ai'
import { live } from '@/lib/supabase'

const toPrivacy = (
  <Button asChild variant="outline">
    <Link to="/privasi">Baca kebijakan privasi</Link>
  </Button>
)

// Parents open this from the link in the notification email (PRD F-10).
// Parents get "Anda"; students get "kamu" everywhere else.
export default function HapusData() {
  const [params] = useSearchParams()
  const token = params.get('token')?.trim()
  const [sure, setSure] = useState(false)
  const [error, setError] = useState(false)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  if (!token) {
    return (
      <>
        <PageHeader title="Hapus data anak" />
        <ErrorState title="Link ini tidak lengkap" action={toPrivacy}>
          Buka lagi link dari email carikes. Kalau masih gagal, hubungi kami
          lewat email di halaman privasi.
        </ErrorState>
      </>
    )
  }

  if (done) {
    return (
      <>
        <PageHeader title="Hapus data anak" />
        <div role="status">
          <EmptyState
            title="Data sudah dihapus"
            icon={CheckCircleIcon}
            action={toPrivacy}
          >
            Akun anak Anda dan semua datanya sudah dihapus dari carikes. Kalau
            ingin memakai carikes lagi, anak Anda perlu mendaftar ulang dengan
            izin Anda.
            {!live && (
              <span className="mt-2 block text-sm">
                Prototipe: belum ada data yang benar-benar dihapus.
              </span>
            )}
          </EmptyState>
        </div>
      </>
    )
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!sure) {
      setError(true)
      document.getElementById('field-sure')?.focus()
      return
    }
    if (!live) {
      setDone(true)
      return
    }
    setBusy(true)
    setFailed(null)
    try {
      await invoke('parent-delete-data', { token })
      setDone(true)
    } catch (err) {
      setFailed(
        err instanceof AiError && err.code !== 'network'
          ? err.message
          : 'Belum tersambung. Periksa internet Anda, lalu coba lagi.',
      )
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Hapus data anak" />
      <p className="mt-3">
        Halaman ini untuk orang tua atau wali. Kalau dilanjutkan, semua data
        anak Anda di carikes dihapus:
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>akun dan data awalnya,</li>
        <li>riwayat latihan,</li>
        <li>sesi foto dan foto PR.</li>
      </ul>
      <p className="mt-3 font-medium">Penghapusan tidak bisa dibatalkan.</p>

      <form noValidate onSubmit={submit} className="mt-6">
        <div className="flex gap-3">
          <Checkbox
            id="field-sure"
            className="mt-0.5"
            checked={sure}
            onCheckedChange={(v) => {
              setSure(v === true)
              setError(false)
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'sure-error' : undefined}
          />
          <Label htmlFor="field-sure" className="text-base leading-snug">
            Saya orang tua atau wali, dan saya ingin semua data anak saya
            dihapus.
          </Label>
        </div>
        {error && (
          <FieldError id="sure-error">Centang dulu kotak di atas.</FieldError>
        )}
        {failed && (
          <p role="alert" className="text-destructive mt-4 font-medium">
            {failed}
          </p>
        )}
        <Button
          type="submit"
          variant="destructive"
          className="mt-5 w-full"
          disabled={busy}
        >
          <TrashIcon className="size-5" />
          {busy ? <Dots>Menghapus</Dots> : 'Hapus semua data'}
        </Button>
        {!live && (
          <p className="text-muted-foreground mt-3 text-sm">
            Prototipe: link belum diperiksa dan belum ada data yang dihapus.
          </p>
        )}
      </form>

      <p className="text-muted-foreground mt-8 text-sm">
        Ada pertanyaan dulu?{' '}
        <Link
          to="/privasi"
          className="text-primary font-medium underline underline-offset-4"
        >
          Baca kebijakan privasi
        </Link>
      </p>
    </>
  )
}
