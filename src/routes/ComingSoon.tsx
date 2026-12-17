import { LogoMark } from '@/components/brand/LogoMark'

// Placeholder until the prototype pages land (T-04). The rings echo the
// "magnifier" motif from docs/DESIGN.md: finding the mistake.
export default function ComingSoon() {
  return (
    <div className="bg-primary text-primary-foreground relative mx-auto flex min-h-svh max-w-[480px] flex-col justify-between overflow-hidden px-8 pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div
        aria-hidden
        className="absolute -top-24 -right-24 size-72 rounded-full border-[40px] border-white/10"
      />
      <div
        aria-hidden
        className="absolute -bottom-32 -left-28 size-80 rounded-full border-[48px] border-white/10"
      />
      <main className="relative mt-12">
        <LogoMark tone="onPrimary" className="size-14" />
        <h1 className="mt-6 text-4xl leading-tight font-bold">
          Cari
          <br />
          Kesalahannya
        </h1>
        <p className="mt-4 max-w-72 text-white/90">
          Latihan teliti untuk siswa SMP dan SMA: temukan bagian yang salah,
          lalu perbaiki sendiri.
        </p>
      </main>
      <footer className="relative mt-16 space-y-1 text-sm text-white/90">
        <p>Aplikasi sedang dibangun. Segera hadir.</p>
        <p>
          Dibuat oleh <span className="font-semibold text-white">alfadev</span>
        </p>
      </footer>
    </div>
  )
}
