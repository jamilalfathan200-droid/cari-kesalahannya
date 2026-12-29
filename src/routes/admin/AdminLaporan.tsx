import { CaretDownIcon, ChatCircleTextIcon } from '@phosphor-icons/react'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import type { AiReport } from '@/data/admin'
import { subjects } from '@/data/subjects'
import { useReports } from '@/lib/queries'
import { live } from '@/lib/supabase'

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

/** PRD F-10: what students flagged with "Laporkan", newest first. */
export default function AdminLaporan() {
  const data = useReports()
  return (
    <>
      <h2 className="sr-only">Laporan</h2>
      {data.state === 'loading' ? (
        <LoadingState label="Memuat laporan..." />
      ) : data.state === 'error' ? (
        <LoadFailed title="Laporan gagal dimuat" onRetry={data.retry} />
      ) : data.data.length === 0 ? (
        <EmptyState title="Belum ada laporan" icon={ChatCircleTextIcon}>
          Laporan muncul di sini saat siswa menekan Laporkan pada petunjuk atau
          soal dari AI.
        </EmptyState>
      ) : (
        <>
          <p className="text-muted-foreground text-sm">
            {data.data.length} laporan.{!live && ' Prototipe: laporan contoh.'}
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {[...data.data]
              .sort((a, b) => b.created_at.localeCompare(a.created_at))
              .map((r) => (
                <Report key={r.id} report={r} />
              ))}
          </ul>
        </>
      )}
    </>
  )
}

function Report({ report: r }: { report: AiReport }) {
  const subject = subjects.find((s) => s.id === r.subject_id)
  return (
    <li className="bg-card rounded-[20px] border p-4">
      <div className="flex gap-3">
        {subject && <SubjectIcon color={subject.color} icon={subject.icon} />}
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-semibold">{r.what}</p>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {[subject?.name, timeLabel(r.created_at)]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {r.note ? (
            <blockquote className="border-border mt-2 border-l-2 pl-3">
              {r.note}
            </blockquote>
          ) : (
            <p className="text-muted-foreground mt-2 text-sm">
              Tanpa catatan dari siswa.
            </p>
          )}
          {r.excerpt && (
            <details className="group mt-1">
              <summary className="focus-visible:ring-ring flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md font-medium outline-none focus-visible:ring-[3px] [&::-webkit-details-marker]:hidden">
                Lihat tulisan AI
                <CaretDownIcon
                  aria-hidden="true"
                  className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="bg-muted rounded-[14px] px-4 py-3 text-sm break-words whitespace-pre-line">
                {r.excerpt}
              </p>
            </details>
          )}
          {r.fromPhoto && (
            <p className="text-muted-foreground mt-2 text-sm">
              Foto PR-nya tidak bisa dibuka admin, demi privasi siswa.
            </p>
          )}
        </div>
      </div>
    </li>
  )
}
