import {
  CameraIcon,
  BookOpenTextIcon,
  ChartBarIcon,
  EnvelopeSimpleIcon,
  ExamIcon,
  GearSixIcon,
  NotebookIcon,
} from '@phosphor-icons/react'
import { Link } from 'react-router'
import type { Attempt } from '@/types/domain'
import { CoretanUnderline } from '@/components/patterns/Coretan'
import { HeaderCard } from '@/components/patterns/HeaderCard'
import { Reveal } from '@/components/patterns/Reveal'
import { SwipeCards } from '@/components/patterns/SwipeCards'
import { TodayCard } from '@/components/patterns/TodayCard'
import { SubjectTile } from '@/components/patterns/SubjectTile'
import { LoadFailed, LoadingState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { chapters } from '@/data/chapters'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import { greeting } from '@/lib/greeting'
import { gradeLabel } from '@/lib/labels'
import { useApprovedCounts, useHistory } from '@/lib/queries'
import { notifyParent, useProfile, useSession, useStudyAi } from '@/lib/session'
import { mistakeProfile, summarizeAttempts } from '@/lib/stats'
import { live } from '@/lib/supabase'
import { visibleSubjectTiles } from '@/lib/visibility'

export default function Beranda() {
  const profile = useProfile()
  const maySummarize = useStudyAi()
  const history = useHistory()
  const counts = useApprovedCounts()
  const attempts = history.state === 'ready' ? history.data : []
  const stats = summarizeAttempts(attempts)

  return (
    <>
      <h1 className="sr-only">Beranda</h1>
      <HeaderCard
        nickname={profile.nickname}
        greeting={greeting()}
        subtitle={gradeLabel(profile)}
        stats={stats}
        action={
          <Link
            to="/pengaturan"
            aria-label="Pengaturan"
            className="bg-ink-foreground/15 hover:bg-ink-foreground/25 focus-visible:ring-marker grid size-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-[3px]"
          >
            <GearSixIcon aria-hidden="true" className="size-6" />
          </Link>
        }
      />

      {live && !profile.parent_notified_at && <ParentEmailRetry />}
      {!maySummarize && profile.parent_notified_at && (
        <p className="bg-card mt-6 rounded-[20px] border p-4">
          Rangkum materi dan Tanya tutor AI segera dibuka untukmu.{' '}
          <Link
            to="/privasi"
            className="text-primary focus-visible:ring-ring rounded-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-[3px]"
          >
            Baca aturan pakai dan privasi yang baru
          </Link>
        </p>
      )}

      <section aria-label="Menu cepat" className="mt-4">
        <SwipeCards
          cards={[
            ...(maySummarize
              ? [
                  {
                    to: '/halaman',
                    title: 'Rangkum materi',
                    text: 'Foto buku atau unggah PDF, dapat rangkuman lengkap, lalu buat soalnya.',
                    icon: BookOpenTextIcon,
                    tone: 'pen' as const,
                  },
                ]
              : []),
            {
              to: '/foto',
              title: 'Foto PR-ku',
              text: 'Potret PR-mu, lalu dapat petunjuk tanpa langsung diberi jawaban.',
              icon: CameraIcon,
              tone: 'primary',
            },
            {
              to: '/ujian',
              title: 'Simulasi Ujian',
              text: 'Pilih bab, kerjakan dengan batas waktu, lalu lihat nilaimu.',
              icon: ExamIcon,
              tone: 'ink',
            },
            {
              to: '/buku-kesalahan',
              title: 'Ulangi yang salah',
              text: 'Soal yang pernah keliru tersimpan di Buku Kesalahan.',
              icon: NotebookIcon,
              tone: 'marker',
            },
            {
              to: '/profil',
              title: 'Lihat hasilmu',
              text: 'Akurasi dan jumlah soal untuk setiap mapel.',
              icon: ChartBarIcon,
              tone: 'pen',
            },
          ]}
        />
      </section>

      {history.state === 'ready' && <TodayCard attempts={history.data} />}

      <section aria-labelledby="mapel" className="mt-6">
        <h2 id="mapel" className="text-xl leading-snug font-bold">
          Ayo cari <CoretanUnderline>kesalahannya</CoretanUnderline>
        </h2>
        {counts.state === 'loading' ? (
          <LoadingState />
        ) : counts.state === 'error' ? (
          <LoadFailed title="Mapel belum bisa dimuat" onRetry={counts.retry} />
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {visibleSubjectTiles(profile, subjects, chapters, counts.data).map(
              (t, i) => (
                <Reveal
                  as="li"
                  key={t.key}
                  effect={i % 2 ? 'slide-left' : 'slide-right'}
                >
                  <SubjectTile tile={t} />
                </Reveal>
              ),
            )}
          </ul>
        )}
        {profile.grade > 10 && (
          <Link
            to="/pengaturan"
            className="text-primary focus-visible:ring-ring mt-3 inline-flex min-h-11 items-center rounded-md font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
          >
            Ubah mapel pilihan
          </Link>
        )}
      </section>

      <section
        aria-labelledby="kesalahan"
        className="bg-card mt-6 rounded-[20px] border p-5"
      >
        <h2 id="kesalahan" className="text-lg leading-snug font-semibold">
          Kesalahan yang sering kamu lewatkan
        </h2>
        {history.state === 'loading' ? (
          <LoadingState />
        ) : history.state === 'error' ? (
          <LoadFailed
            title="Daftar ini belum bisa dimuat"
            onRetry={history.retry}
          />
        ) : (
          <MistakeList attempts={attempts} />
        )}
      </section>
    </>
  )
}

/** Shown until the parent notice is sent (T-28); the profile is already saved. */
function ParentEmailRetry() {
  const { notifying } = useSession()
  return (
    <section
      aria-live="polite"
      className="bg-card mt-6 flex items-start gap-3 rounded-[20px] border p-4"
    >
      <EnvelopeSimpleIcon
        aria-hidden="true"
        className="text-primary mt-0.5 size-6 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Email ke orang tuamu belum terkirim</p>
        <p className="text-muted-foreground mt-0.5 text-sm">
          Orang tuamu perlu tahu kamu mendaftar di carikes.
        </p>
        <Button
          variant="outline"
          className="mt-3"
          disabled={notifying}
          onClick={() => void notifyParent()}
        >
          {notifying ? <Dots>Mengirim</Dots> : 'Kirim lagi'}
        </Button>
      </div>
    </section>
  )
}

/** PRD F-07: per subject, the 3 mistake types missed most in the last 30 days, each with "Latih ini". */
function MistakeList({ attempts }: { attempts: Attempt[] }) {
  const groups = mistakeProfile(attempts)
  if (groups.length === 0) {
    return (
      <p className="text-muted-foreground mt-1">
        Belum ada data. Yuk mulai latihan!
      </p>
    )
  }
  return (
    <>
      <p className="text-muted-foreground mt-1 text-sm">
        Dari 30 hari terakhir.{!live && ' Prototipe: dari riwayat contoh.'}
      </p>
      {groups.map((g) => {
        const subject = subjects.find((x) => x.id === g.subject_id)
        return (
          <div key={g.subject_id} className="mt-4">
            <h3 className="flex items-center gap-2 font-semibold">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: `var(--${subject?.color})` }}
              />
              {subject?.name}
            </h3>
            <ul className="mt-1 divide-y">
              {g.top.map((t) => (
                <li
                  key={t.mistake_type_id}
                  className="flex items-center gap-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug">
                      {mistakeTypes.find((m) => m.id === t.mistake_type_id)
                        ?.label_id ?? 'Kesalahan lain'}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {t.count} kali
                    </p>
                  </div>
                  <Button asChild size="sm">
                    <Link to={`/latih/${t.mistake_type_id}`}>
                      Latih ini
                      <span className="sr-only">
                        :{' '}
                        {
                          mistakeTypes.find((m) => m.id === t.mistake_type_id)
                            ?.label_id
                        }
                      </span>
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </>
  )
}
