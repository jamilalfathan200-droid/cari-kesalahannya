import { useLocation, useNavigate } from 'react-router'
import { LogoMark } from '@/components/brand/LogoMark'
import { Button } from '@/components/ui/button'
import { setPrototype } from '@/lib/prototype'

// Full-color intro from DESIGN.md, with the owner's creator credit. T-05 adds
// the Google button and email field; for now one button opens the prototype.
export default function Masuk() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const from = (state as { from?: string } | null)?.from ?? '/'

  function openPrototype() {
    setPrototype({ entered: true })
    navigate(from, { replace: true })
  }

  return (
    <div className="bg-primary text-primary-foreground relative mx-auto flex min-h-svh max-w-[480px] flex-col overflow-hidden px-8 pt-16 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Rings = the magnifier lens motif (DESIGN.md). */}
      <div
        aria-hidden="true"
        className="border-primary-foreground/10 absolute -top-24 -right-24 size-72 rounded-full border-[40px]"
      />
      <div
        aria-hidden="true"
        className="border-primary-foreground/10 absolute -bottom-32 -left-28 size-80 rounded-full border-[48px]"
      />
      <main className="relative mt-8 flex flex-1 flex-col">
        <LogoMark tone="onPrimary" className="size-14" />
        <h1 className="mt-6 text-5xl leading-none font-bold">carikes</h1>
        <p className="mt-2 text-lg font-semibold">Cari Kesalahannya</p>
        <p className="text-primary-foreground/90 mt-4 max-w-72">
          Latihan teliti untuk siswa SMP dan SMA: temukan bagian yang salah,
          lalu perbaiki sendiri.
        </p>
        <div className="mt-auto pt-12">
          <Button
            size="lg"
            onClick={openPrototype}
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 focus-visible:ring-primary-foreground focus-visible:ring-offset-primary w-full"
          >
            Lihat prototipe
          </Button>
          <p className="text-primary-foreground/90 mt-3 text-sm">
            Ini prototipe, belum perlu akun. Tombol masuk dengan Google dan
            email dibuat di T-05.
          </p>
        </div>
      </main>
      <footer className="text-primary-foreground/90 relative mt-8 text-sm">
        Dibuat oleh{' '}
        <span className="text-primary-foreground font-semibold">alfadev</span>
      </footer>
    </div>
  )
}
