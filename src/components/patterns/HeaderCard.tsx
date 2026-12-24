import type { ReactNode } from 'react'
import { DeskScene } from '@/components/brand/DeskScene'
import { CountUp } from './CountUp'

type HeaderCardProps = {
  nickname: string
  /** e.g. "Selamat pagi"; shown before the nickname. */
  greeting?: string
  subtitle: string
  stats: { done: number; found: number; accuracy: number | null }
  /** Round icon buttons on the right, e.g. a link to Pengaturan. */
  action?: ReactNode
}

/** Beranda focal point (DESIGN.md "header card"): full width, ink, with the desk scene. Numbers come only from the student's own attempts. */
export function HeaderCard({
  nickname,
  greeting,
  subtitle,
  stats,
  action,
}: HeaderCardProps) {
  const cells = [
    { label: 'Dikerjakan', value: stats.done },
    { label: 'Ketemu', value: stats.found },
    {
      label: 'Akurasi',
      value: stats.accuracy,
      suffix: '%',
    },
  ]
  return (
    <section
      aria-label="Ringkasan belajarmu"
      className="bg-ink bg-kotak text-ink-foreground relative -mx-5 -mt-6 overflow-hidden rounded-b-[28px] px-5 pt-6 pb-5"
    >
      <div className="relative flex items-center gap-3">
        <span
          aria-hidden="true"
          className="bg-marker text-marker-foreground grid size-12 shrink-0 place-items-center rounded-full text-lg font-bold"
        >
          {nickname.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-snug font-semibold wrap-break-word">
            {greeting ? `${greeting}, ${nickname}` : nickname}
          </p>
          <p className="text-ink-foreground/80 text-sm">{subtitle}</p>
        </div>
        {action}
      </div>
      <div className="relative mt-3 flex items-center">
        <p className="font-display min-w-0 flex-1 text-[1.7rem] leading-tight font-bold">
          Ada langkah yang salah. <span className="text-marker">Ketemu?</span>
        </p>
        <DeskScene className="-my-1 -mr-3 w-40 shrink-0" />
      </div>
      <dl className="relative mt-3 grid grid-cols-3 gap-2 text-center">
        {cells.map(({ label, value, suffix }) => (
          <div
            key={label}
            className="bg-ink-foreground/10 flex flex-col-reverse rounded-2xl px-1 py-3"
          >
            <dt className="text-ink-foreground/80 text-sm">{label}</dt>
            <dd className="font-display text-2xl font-bold">
              {value !== null ? (
                <CountUp value={value} suffix={suffix} />
              ) : (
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
        <p className="text-ink-foreground/90 relative mt-4 text-sm">
          Belum ada latihan. Angka di atas terisi setelah kamu mengerjakan soal.
        </p>
      )}
    </section>
  )
}
