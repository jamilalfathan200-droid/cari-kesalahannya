import {
  CheckCircleIcon,
  EnvelopeSimpleIcon,
  GoogleLogoIcon,
} from '@phosphor-icons/react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import * as z from 'zod/mini'
import { DeskScene } from '@/components/brand/DeskScene'
import { LogoMark } from '@/components/brand/LogoMark'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoadingState } from '@/components/patterns/states'
import { ABOUT } from '@/lib/about'
import { clearDeletedNotice, readDeletedNotice } from '@/lib/prototype'
import { sendMagicLink, signInWithGoogle, useSession } from '@/lib/session'
import { live } from '@/lib/supabase'

const emailSchema = z.email('Email belum benar. Contoh: nama@gmail.com')

// Ink brand top + white sheet with the sign-in form, so errors can use the
// normal red on white (DESIGN.md "Full-color intro"). Without Supabase keys
// the sign-in is simulated (prototype).
export default function Masuk() {
  const { ready, entered, profile } = useSession()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [googleError, setGoogleError] = useState<string | null>(null)
  const [deleted] = useState(readDeletedNotice)
  useEffect(clearDeletedNotice, [])

  if (!ready) return <LoadingState />
  if (entered) return <Navigate to={profile ? '/' : '/mulai'} replace />

  async function google() {
    setGoogleError(null)
    try {
      // Live: the page leaves for Google. Prototype: the redirect above takes over.
      await signInWithGoogle()
    } catch (err) {
      setGoogleError(
        err instanceof Error && err.message === 'google_disabled'
          ? 'Masuk dengan Google belum aktif. Pakai link email dulu, ya.'
          : 'Google belum bisa dibuka. Periksa internetmu, lalu coba lagi.',
      )
    }
  }

  async function sendLink(e: FormEvent) {
    e.preventDefault()
    const r = z.safeParse(emailSchema, email.trim())
    if (!r.success) {
      setError(r.error.issues[0].message)
      return
    }
    setError(null)
    setSending(true)
    try {
      await sendMagicLink(r.data)
      setSentTo(r.data)
    } catch (err) {
      setError(
        (err as { status?: number }).status === 429
          ? 'Terlalu sering meminta link. Tunggu beberapa menit, lalu coba lagi.'
          : 'Link belum bisa dikirim. Periksa internetmu, lalu coba lagi.',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-ink bg-kotak mx-auto flex min-h-svh max-w-[480px] flex-col">
      <header className="after-splash animate-in fade-in text-ink-foreground relative overflow-hidden px-6 pt-6 pb-10 duration-500">
        <DeskScene className="absolute top-4 -right-1 w-40" />
        <LogoMark tone="onPrimary" className="relative size-10" />
        <h1 className="relative mt-4 text-5xl leading-none font-extrabold">
          carikes
        </h1>
        <p className="bg-marker text-marker-foreground relative mt-3 w-max -rotate-2 rounded-md px-2.5 py-0.5 font-semibold">
          Cari Kesalahannya
        </p>
        <p className="text-ink-foreground/90 relative mt-3 text-pretty">
          {ABOUT}
        </p>
      </header>

      <main className="after-splash animate-in slide-in-from-bottom-24 fade-in bg-background relative -mt-6 flex-1 rounded-t-[28px] px-6 pt-6 pb-4 duration-500 ease-out">
        {sentTo ? (
          <section aria-live="polite">
            <span
              aria-hidden="true"
              className="bg-primary/10 text-primary grid size-12 place-items-center rounded-full"
            >
              <EnvelopeSimpleIcon className="size-6" />
            </span>
            <h2 className="mt-4 text-xl font-bold">Cek emailmu</h2>
            <p className="text-muted-foreground mt-1">
              Link masuk dikirim ke{' '}
              <span className="text-foreground font-semibold">{sentTo}</span>.
              Buka link itu di HP ini.
            </p>
            {live ? (
              <p className="text-muted-foreground mt-3 text-sm">
                Belum masuk ke kotak masuk? Cek folder Spam atau Promosi.
              </p>
            ) : (
              <>
                <p className="text-muted-foreground mt-3 text-sm">
                  Prototipe: belum ada email yang benar-benar dikirim. Tombol di
                  bawah berlaku seperti link di email.
                </p>
                <Button
                  size="lg"
                  className="mt-5 w-full"
                  onClick={() => void google()}
                >
                  Buka link masuk
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => setSentTo(null)}
            >
              Ganti email
            </Button>
          </section>
        ) : (
          <>
            {deleted && (
              <p
                role="status"
                className="bg-success-soft text-success mb-5 flex gap-2 rounded-[14px] p-3 text-sm font-medium"
              >
                <CheckCircleIcon
                  aria-hidden="true"
                  className="size-5 shrink-0"
                  weight="fill"
                />
                Semua datamu sudah dihapus dari carikes.
              </p>
            )}
            <h2 className="text-xl font-bold">Masuk</h2>
            <Button
              variant="outline"
              size="lg"
              className="mt-4 w-full"
              onClick={() => void google()}
              aria-describedby={googleError ? 'google-error' : undefined}
            >
              <GoogleLogoIcon className="size-5" weight="bold" />
              Masuk dengan Google
            </Button>
            {googleError && (
              <FieldError id="google-error">{googleError}</FieldError>
            )}

            <div
              aria-hidden="true"
              className="text-muted-foreground my-4 flex items-center gap-3 text-sm"
            >
              <span className="bg-border h-px flex-1" />
              atau
              <span className="bg-border h-px flex-1" />
            </div>

            <form noValidate onSubmit={sendLink}>
              <Label htmlFor="email" className="text-base">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nama@email.com"
                className="mt-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'email-error' : undefined}
              />
              {error && <FieldError id="email-error">{error}</FieldError>}
              <Button
                type="submit"
                size="lg"
                className="mt-4 w-full"
                disabled={sending}
              >
                {sending ? <Dots>Mengirim</Dots> : 'Kirim link masuk'}
              </Button>
            </form>

            <p className="text-muted-foreground mt-4 text-sm">
              Dengan masuk, kamu setuju dengan{' '}
              <Link
                to="/privasi"
                className="text-primary font-medium underline underline-offset-4"
              >
                aturan pakai dan kebijakan privasi
              </Link>
              .
              {!live &&
                ' Prototipe: tombol di atas belum memakai akun Google atau email sungguhan.'}
            </p>
          </>
        )}
      </main>

      <footer className="bg-background text-muted-foreground px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm">
        Dibuat oleh{' '}
        <span className="text-foreground font-semibold">alfadev</span>
      </footer>
    </div>
  )
}
