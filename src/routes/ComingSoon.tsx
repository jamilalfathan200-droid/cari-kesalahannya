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
        <p className="text-sm font-medium text-white/80">SMP · SMA</p>
        <h1 className="mt-2 text-4xl leading-tight font-bold">
          Cari
          <br />
          Kesalahannya
        </h1>
        <p className="mt-4 max-w-64 text-white/85">
          Temukan bagian yang salah, perbaiki, dan jadi makin teliti.
        </p>
      </div>
      <p className="text-primary shadow-float relative self-start rounded-full bg-white px-5 py-3 font-semibold">
        Segera hadir
      </p>
    </main>
  )
}
