// Placeholder until the prototype pages land (T-04). The rings echo the
// "magnifier" motif from docs/DESIGN.md: finding the mistake.
export default function ComingSoon() {
  return (
    <main className="bg-primary text-primary-foreground relative mx-auto flex min-h-svh max-w-[480px] flex-col justify-between overflow-hidden px-8 py-16">
      <div
        aria-hidden
        className="absolute -top-24 -right-24 size-72 rounded-full border-[40px] border-white/10"
      />
      <div
        aria-hidden
        className="absolute -bottom-32 -left-28 size-80 rounded-full border-[48px] border-white/10"
      />
      <div className="relative mt-16">
        <h1 className="text-4xl leading-tight font-bold">
          Cari
          <br />
          Kesalahannya
        </h1>
        <p className="mt-4 max-w-72 text-white/90">
          Latihan teliti untuk siswa SMP dan SMA: temukan bagian yang salah,
          lalu perbaiki sendiri.
        </p>
      </div>
      <p className="relative text-sm text-white/90">
        Aplikasi sedang dibangun. Segera hadir.
      </p>
    </main>
  )
}
