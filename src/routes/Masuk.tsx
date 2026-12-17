import {
  CheckCircleIcon,
  EnvelopeSimpleIcon,
  GoogleLogoIcon,
} from '@phosphor-icons/react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import * as z from 'zod/mini'
import { LogoMark } from '@/components/brand/LogoMark'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  clearDeletedNotice,
  readDeletedNotice,
  setPrototype,
  usePrototype,
} from '@/lib/prototype'

const emailSchema = z.email('Email belum benar. Contoh: nama@gmail.com')

// Indigo brand top + white sheet with the sign-in form, so errors can use the
// normal red on white (DESIGN.md "Full-color intro"). Sign-in is simulated
// until T-18 connects Supabase Auth.
export default function Masuk() {
  const { entered, profile } = usePrototype()
  const navigate = useNavigate()
  const { state } = useLocation()
  const from = (state as { from?: string } | null)?.from ?? '/'
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [deleted] = useState(readDeletedNotice)
  useEffect(clearDeletedNotice, [])

  if (entered) return <Navigate to={profile ? '/' : '/mulai'} replace />

  function signIn() {
    setPrototype({ entered: true })
    navigate(profile ? from : '/mulai', { replace: true })
  }

  function sendLink(e: FormEvent) {
    e.preventDefault()
    const r = z.safeParse(emailSchema, email.trim())
    if (!r.success) {
      setError(r.error.issues[0].message)
      return
    }
    setError(null)
    setSentTo(r.data)
  }

  return (
    <div className="bg-primary mx-auto flex min-h-svh max-w-[480px] flex-col">
      <header className="text-primary-foreground relative overflow-hidden px-6 pt-8 pb-12">
        {/* Rings = the magnifier lens motif (DESIGN.md). */}
        <div
          aria-hidden="true"
          className="border-primary-foreground/10 absolute -top-24 -right-24 size-72 rounded-full border-[40px]"
        />
        <LogoMark tone="onPrimary" className="relative size-10" />
        <h1 className="relative mt-4 text-5xl leading-none font-bold">
          carikes
        </h1>
        <p className="relative mt-2 text-lg font-semibold">Cari Kesalahannya</p>
        <p className="text-primary-foreground/90 relative mt-2 max-w-72">
          Temukan bagian yang salah, lalu perbaiki sendiri.
        </p>
      </header>

      <main className="bg-card relative -mt-6 flex-1 rounded-t-[20px] px-6 pt-6 pb-4">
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
            <p className="text-muted-foreground mt-3 text-sm">
              Prototipe: belum ada email yang benar-benar dikirim. Tombol di
              bawah berlaku seperti link di email.
            </p>
            <Button size="lg" className="mt-5 w-full" onClick={signIn}>
              Buka link masuk
            </Button>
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
              onClick={signIn}
            >
              <GoogleLogoIcon className="size-5" weight="bold" />
              Masuk dengan Google
            </Button>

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
              <Button type="submit" size="lg" className="mt-4 w-full">
                Kirim link masuk
              </Button>
            </form>

            <p className="text-muted-foreground mt-4 text-sm">
              Dengan masuk, kamu setuju dengan{' '}
              <Link
                to="/privasi"
                className="text-primary font-medium underline underline-offset-4"
              >
                kebijakan privasi
              </Link>
              . Prototipe: tombol di atas belum memakai akun Google atau email
              sungguhan.
            </p>
          </>
        )}
      </main>

      <footer className="bg-card text-muted-foreground px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm">
        Dibuat oleh{' '}
        <span className="text-foreground font-semibold">alfadev</span>
      </footer>
    </div>
  )
}
