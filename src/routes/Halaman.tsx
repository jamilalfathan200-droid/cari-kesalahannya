import { CheckCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Formulas, KeyPoints } from '@/components/materi/Notes'
import { QuizQuestion } from '@/components/materi/Quiz'
import { AiBadge, AiTiming, ReportButton } from '@/components/patterns/ai'
import { ChoiceGroup } from '@/components/patterns/form'
import { NotOpenYet } from '@/components/patterns/NotOpenYet'
import { PhotoField } from '@/components/photo/PhotoField'
import { Button } from '@/components/ui/button'
import { samplePage } from '@/data/study-ai'
import { subjects } from '@/data/subjects'
import { AiError, readPage, wake, type BookPage } from '@/lib/ai'
import { dbId } from '@/lib/ids'
import { useProfile, useStudyAi } from '@/lib/session'
import { live } from '@/lib/supabase'
import { allowedSubjects } from '@/lib/visibility'
import type { SubjectSlug } from '@/types/domain'

const title = 'Rangkum halaman buku'

const tips = [
  'Satu halaman materi, bukan halaman soal latihan.',
  'Buku dibuka rata, foto diambil tegak lurus dari atas.',
  'Cahaya cukup terang dan tulisan tidak buram.',
]

/** PRD F-11: a photo of a textbook page becomes key points and a short quiz. Nothing is stored. */
export default function Halaman() {
  return useStudyAi() ? <PageReader /> : <NotOpenYet title={title} />
}

function PageReader() {
  const profile = useProfile()
  const [subject, setSubject] = useState<SubjectSlug[]>([])
  const [subjectError, setSubjectError] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState<BookPage | null>(null)

  useEffect(() => {
    if (live) wake('read-page')
  }, [])

  async function send(photo: Blob) {
    if (!subject[0]) {
      setSubjectError(true)
      document.getElementById('field-subject')?.focus()
      return
    }
    setSending(true)
    setError('')
    try {
      setPage(live ? await readPage(subject[0], photo) : samplePage)
      window.scrollTo(0, 0)
    } catch (e) {
      setError(
        e instanceof AiError
          ? e.message
          : 'Fotonya belum terkirim. Coba lagi, ya.',
      )
    } finally {
      setSending(false)
    }
  }

  if (page)
    return (
      <Result page={page} subject={subject[0]} onAgain={() => setPage(null)} />
    )

  return (
    <DetailLayout title={title} back="/foto">
      <p>
        Foto satu halaman materi, atau unggah gambar dan PDF. Kamu dapat inti
        materinya dan kuis singkat dari halaman itu.
      </p>
      <div className="mt-6 flex flex-col gap-6">
        <ChoiceGroup
          name="subject"
          legend="Mapel"
          type="radio"
          options={allowedSubjects(profile, subjects).map((s) => ({
            value: s.slug,
            label: s.name,
          }))}
          value={subject}
          onChange={(v) => {
            setSubject(v)
            setSubjectError(false)
          }}
          error={subjectError ? 'Pilih mapelnya dulu.' : undefined}
        />
        <PhotoField
          alt="Foto halaman bukumu"
          sending={sending}
          sendingLabel="Membaca halaman"
          files
          error={error}
          onPick={() => setError('')}
          onSend={(photo) => void send(photo)}
        />
        <section aria-labelledby="tips-title">
          <h2 id="tips-title" className="font-medium">
            Supaya halamannya terbaca
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {tips.map((t) => (
              <li key={t} className="flex gap-2.5">
                <CheckCircleIcon
                  aria-hidden="true"
                  weight="fill"
                  className="text-primary mt-0.5 size-5 shrink-0"
                />
                {t}
              </li>
            ))}
          </ul>
        </section>
        <p className="text-muted-foreground text-sm">
          Foto dan hasilnya tidak disimpan. Dari file PDF, hanya halaman yang
          kamu pilih yang dikirim. Jangan kirim wajah atau data pribadi.
          {!live && ' Prototipe: hasil berikutnya hanya contoh.'}
        </p>
      </div>
    </DetailLayout>
  )
}

function Result({
  page,
  subject,
  onAgain,
}: {
  page: BookPage
  subject: SubjectSlug
  onAgain: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const excerpt = [
    page.title,
    ...page.points,
    ...page.formulas.map((f) => `${f.name}: ${f.text}`),
    ...page.quiz.map((q) => `${q.question} (${q.correct})`),
  ].join('\n')
  return (
    <DetailLayout title={title} back="/foto">
      <div className="flex flex-col gap-7 break-words">
        <div>
          <div className="flex items-center justify-between gap-2">
            <AiBadge />
            <ReportButton
              what="rangkuman ini"
              target={{
                table: 'subjects',
                id: dbId(`sub-${subject}`),
                excerpt,
              }}
            />
          </div>
          <h2
            ref={heading}
            tabIndex={-1}
            className="font-display mt-1 text-2xl leading-tight font-bold outline-none"
          >
            {page.title}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            AI bisa salah baca. Cocokkan dengan bukumu.
          </p>
        </div>
        <KeyPoints points={page.points} />
        <Formulas formulas={page.formulas} />
        {page.quiz.length > 0 && (
          <section aria-labelledby="kuis">
            <h2 id="kuis" className="text-lg font-semibold">
              Kuis dari halaman ini
            </h2>
            <ol className="mt-3 flex flex-col gap-3">
              {page.quiz.map((q, i) => (
                <QuizQuestion key={q.question} n={i + 1} question={q} />
              ))}
            </ol>
          </section>
        )}
        <Button variant="outline" onClick={onAgain}>
          Foto halaman lain
        </Button>
        <p className="text-muted-foreground text-sm">
          Hasil ini tidak disimpan dan hilang saat kamu meninggalkan halaman.
        </p>
        <AiTiming />
      </div>
    </DetailLayout>
  )
}
