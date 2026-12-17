import type { ReactNode } from 'react'

type HeaderCardProps = {
  nickname: string
  /** e.g. "Selamat pagi"; shown before the nickname. */
  greeting?: string
  subtitle: string
  stats: { done: number; found: number; accuracy: number | null }
  /** Round icon buttons on the right, e.g. a link to Pengaturan. */
  action?: ReactNode
}

/** Beranda focal point (DESIGN.md "header card"). Numbers come only from the student's own attempts. */
export function HeaderCard({
  nickname,
  greeting,
  subtitle,
  stats,
  action,
}: HeaderCardProps) {
  const cells = [
    { label: 'Dikerjakan', value: String(stats.done) },
    { label: 'Ketemu', value: String(stats.found) },
    {
      label: 'Akurasi',
      value: stats.accuracy === null ? null : `${stats.accuracy}%`,
    },
  ]
  return (
    <section
      aria-label="Ringkasan belajarmu"
      className="bg-primary text-primary-foreground relative overflow-hidden rounded-[20px] p-5"
    >
      <div
        aria-hidden="true"
        className="border-primary-foreground/10 absolute -top-16 -right-16 size-44 rounded-full border-[28px]"
      />
      <div className="relative flex items-center gap-3">
        <span
          aria-hidden="true"
          className="bg-primary-foreground text-primary grid size-12 shrink-0 place-items-center rounded-full text-lg font-bold"
        >
          {nickname.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-snug font-semibold wrap-break-word">
            {greeting ? `${greeting}, ${nickname}` : nickname}
          </p>
          <p className="text-primary-foreground/80 text-sm">{subtitle}</p>
        </div>
        {action}
      </div>
      <dl className="relative mt-5 grid grid-cols-3 gap-2 text-center">
        {cells.map(({ label, value }) => (
          <div
            key={label}
            className="bg-primary-foreground/10 flex flex-col-reverse rounded-2xl px-1 py-3"
          >
            <dt className="text-primary-foreground/80 text-sm">{label}</dt>
            <dd className="text-xl font-bold">
              {value ?? (
                <>
                  <span aria-hidden="true">-</span>
                  <span className="sr-only">belum ada</span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {stats.done === 0 && (
        <p className="text-primary-foreground/90 relative mt-4 text-sm">
          Belum ada latihan. Angka di atas terisi setelah kamu mengerjakan soal.
        </p>
      )}
    </section>
  )
}
