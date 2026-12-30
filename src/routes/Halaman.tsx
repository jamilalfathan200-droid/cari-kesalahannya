import { CheckCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { MakeQuiz } from '@/components/materi/MakeQuiz'
import { Formulas, Sections } from '@/components/materi/Notes'
import type { Section } from '@/components/materi/sections'
import { AiBadge, AiTiming, ReportButton } from '@/components/patterns/ai'
import { ChoiceGroup } from '@/components/patterns/form'
import { NotOpenYet } from '@/components/patterns/NotOpenYet'
import { PagePicker, type Page } from '@/components/photo/PagePicker'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { samplePage } from '@/data/study-ai'
import { subjects } from '@/data/subjects'
import { AiError, readPage, wake, type BookPage } from '@/lib/ai'
import { dbId } from '@/lib/ids'
import { useProfile, useStudyAi } from '@/lib/session'
import { live } from '@/lib/supabase'
import { allowedSubjects } from '@/lib/visibility'
import type { SubjectSlug } from '@/types/domain'

const title = 'Rangkum materi'

/** Pages in one go: each is one AI call from the free daily allocation. */
const MAX_PAGES = 10

const tips = [
  'Halaman materi, bukan halaman soal latihan.',
  'Kalau difoto: buku dibuka rata, potret tegak lurus dari atas.',
  'Cahaya cukup terang dan tulisan tidak buram.',
]

/** PRD F-11: photos or a file of book pages become a complete summary, then questions. Nothing is stored on the server. */
export default function Halaman() {
  return useStudyAi() ? <Summarizer /> : <NotOpenYet title={title} />
}

/** The last summary stays in this tab, so a wrong tap on "back" does not lose it. */
const KEY = 'carikes.rangkum'
type Saved = { subject: SubjectSlug; done: BookPage[] }

function loadSaved(): Saved | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

function save(saved: Saved | null) {
  try {
    if (saved) sessionStorage.setItem(KEY, JSON.stringify(saved))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the summary lasts as long as the page is open.
  }
}

type Failed = { page: Page; n: number; message: string }

function Summarizer() {
  const profile = useProfile()
  const [params] = useSearchParams()
  const options = allowedSubjects(profile, subjects)
  const [first] = useState(loadSaved)
  const [subject, setSubject] = useState<SubjectSlug[]>(() =>
    first
      ? [first.subject]
      : options
          .filter((s) => s.slug === params.get('mapel'))
          .map((s) => s.slug),
  )
  const [subjectError, setSubjectError] = useState(false)
  const [pages, setPages] = useState<Page[]>([])
  /** Summaries by page number, so a retried page lands in its place. */
  const [done, setDone] = useState<(BookPage | undefined)[]>(first?.done ?? [])
  const [failed, setFailed] = useState<Failed[]>([])
  const [reading, setReading] = useState<{ n: number; of: number } | null>(null)
  const open = useRef(true)

  useEffect(() => {
    open.current = true
    if (live) wake('read-page')
    return () => {
      open.current = false
    }
  }, [])

  async function read(list: { page: Page; n: number }[]) {
    if (!subject[0]) {
      setSubjectError(true)
      document.getElementById('field-subject')?.focus()
      return
    }
    window.scrollTo(0, 0)
    setFailed([])
    const now = [...done]
    const bad: Failed[] = []
    let stopped = ''
    for (const [i, { page, n }] of list.entries()) {
      if (stopped) {
        bad.push({ page, n, message: stopped })
        continue
      }
      setReading({ n: i + 1, of: list.length })
      try {
        now[n] = live
          ? await readPage(
              subject[0],
              page.blob,
              now[n - 1]?.sections.at(-1)?.heading,
            )
          : samplePage
      } catch (e) {
        const ai = e instanceof AiError
        const message = ai
          ? e.message
          : 'Halaman ini belum terkirim. Periksa internetmu, lalu coba lagi.'
        // No allocation left or no connection: the other pages would fail too.
        if (!ai || ['ai_paused', 'network'].includes(e.code)) stopped = message
        bad.push({ page, n, message })
      }
      if (!open.current) return
      setDone([...now])
      save({ subject: subject[0], done: now.filter((p) => p !== undefined) })
    }
    setFailed(bad)
    setReading(null)
  }

  function startOver() {
    for (const p of pages) URL.revokeObjectURL(p.url)
    save(null)
    setPages([])
    setDone([])
    setFailed([])
    window.scrollTo(0, 0)
  }

  const ready = done.filter((p) => p !== undefined)

  if (reading || ready.length > 0 || failed.length > 0)
    return (
      <DetailLayout title={title}>
        <div className="flex flex-col gap-7 break-words">
          {ready.length > 0 && <Result pages={ready} subject={subject[0]} />}
          {reading && (
            <p role="status" className="text-muted-foreground">
              <Dots>{`Membaca halaman ${reading.n} dari ${reading.of}`}</Dots>
            </p>
          )}
          {failed.length > 0 && (
            <section
              role="alert"
              className="bg-destructive-soft flex flex-col gap-3 rounded-[20px] p-4"
            >
              <h2 className="font-semibold">Ada halaman yang belum terbaca</h2>
              <ul className="flex flex-col gap-2">
                {failed.map((f) => (
                  <li key={f.n}>
                    <strong className="font-semibold">
                      Halaman {f.n + 1}:
                    </strong>{' '}
                    {f.message}
                  </li>
                ))}
              </ul>
              <Button variant="outline" onClick={() => void read(failed)}>
                Coba lagi halaman itu
              </Button>
            </section>
          )}
          {!reading && ready.length > 0 && (
            <MakeQuiz subject={subject[0]} notes={notesOf(ready)} />
          )}
          {!reading && (
            <Button variant="outline" onClick={startOver}>
              Rangkum materi lain
            </Button>
          )}
          <p className="text-muted-foreground text-sm">
            Rangkuman ini tidak tersimpan di akunmu. Isinya hilang saat kamu
            menutup tab atau merangkum materi lain.
          </p>
          <AiTiming />
        </div>
      </DetailLayout>
    )

  return (
    <DetailLayout title={title}>
      <p>
        Foto materi dari buku atau unggah filenya. AI menulis rangkuman lengkap,
        lalu kamu bisa membuat soal dari materi itu.
      </p>
      <div className="mt-6 flex flex-col gap-6">
        <PagePicker pages={pages} max={MAX_PAGES} onChange={setPages} />
        <ChoiceGroup
          name="subject"
          legend="Mapel"
          type="radio"
          options={options.map((s) => ({ value: s.slug, label: s.name }))}
          value={subject}
          onChange={(v) => {
            setSubject(v)
            setSubjectError(false)
          }}
          error={subjectError ? 'Pilih mapelnya dulu.' : undefined}
        />
        {pages.length > 0 ? (
          <Button
            size="lg"
            onClick={() => void read(pages.map((page, n) => ({ page, n })))}
          >
            Rangkum {pages.length} halaman
          </Button>
        ) : (
          <section aria-labelledby="tips-title">
            <h2 id="tips-title" className="font-medium">
              Supaya materinya terbaca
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
        )}
        <p className="text-muted-foreground text-sm">
          Yang dikirim ke AI hanya halaman yang kamu pilih, dan tidak disimpan.
          Jangan kirim wajah atau data pribadi.
          {!live && ' Prototipe: hasil berikutnya hanya contoh.'}
        </p>
      </div>
    </DetailLayout>
  )
}

/** "Istilah: penjelasan" from the AI becomes a named point; a colon later in the sentence does not. */
const named = (point: string) => {
  const m = /^([^:.]{2,60}): (.+)$/s.exec(point)
  return m ? { name: m[1], text: m[2] } : { text: point }
}

const sectionsOf = (page: BookPage): Section[] =>
  page.sections.map((s) => ({
    title: s.heading,
    text: s.text.split('\n').filter((t) => t.trim()),
    points: s.points.map(named),
  }))

const notesOf = (pages: BookPage[]) =>
  pages
    .map((p) =>
      [
        p.title,
        ...p.sections.flatMap((s) => [`\n${s.heading}`, s.text, ...s.points]),
        ...p.formulas.map((f) => `${f.name}: ${f.text}`),
      ].join('\n'),
    )
    .join('\n\n')

function Result({
  pages,
  subject,
}: {
  pages: BookPage[]
  subject: SubjectSlug
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <>
      <div>
        <div className="flex items-center justify-between gap-2">
          <AiBadge />
          <ReportButton
            what="rangkuman ini"
            target={{
              table: 'subjects',
              id: dbId(`sub-${subject}`),
              excerpt: notesOf(pages),
            }}
          />
        </div>
        <h2
          ref={heading}
          tabIndex={-1}
          className="font-display mt-1 text-2xl leading-tight font-bold outline-none"
        >
          {pages[0].title}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          AI bisa salah baca. Cocokkan dengan bukumu.
        </p>
      </div>
      <Sections sections={pages.flatMap(sectionsOf)} />
      <Formulas formulas={pages.flatMap((p) => p.formulas)} />
    </>
  )
}
