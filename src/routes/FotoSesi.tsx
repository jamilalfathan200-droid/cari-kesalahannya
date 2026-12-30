import {
  ArrowClockwiseIcon,
  BookOpenTextIcon,
  CameraIcon,
  CaretDownIcon,
  CheckCircleIcon,
  EyeIcon,
  PencilSimpleIcon,
  ImageBrokenIcon,
  LightbulbIcon,
  MathOperationsIcon,
  MagnifyingGlassIcon,
  PlayIcon,
  PlusIcon,
  StairsIcon,
  TrashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { AiBadge, AiTiming, ReportButton } from '@/components/patterns/ai'
import { FieldError } from '@/components/patterns/form'
import { Reveal } from '@/components/patterns/Reveal'
import { WithHelp } from '@/components/patterns/WithHelp'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { HintBox, ResultNote } from '@/components/player/Feedback'
import { AnswerForm } from '@/components/player/FixPanel'
import { MathText } from '@/components/player/MathText'
import { SegmentCards } from '@/components/player/SegmentCards'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  fakeCheckStep,
  fakeCheckWork,
  fakeReadPhoto,
  sampleSubject,
} from '@/data/fake-ai'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import {
  AiError,
  checkStep,
  checkWork,
  coachGuide,
  guideStep,
  nextHint,
  prepareGuide,
  prepareSplit,
  prepareWork,
  rereadPhoto,
  usePhotoSession,
  wake,
  type PhotoSession,
  type ReportRef,
} from '@/lib/ai'
import { appId } from '@/lib/ids'
import { segmentUnitLabels } from '@/lib/labels'
import { photoSessionKey } from '@/lib/prototype'
import { live } from '@/lib/supabase'
import { Celebration, type DoneLine } from '@/components/patterns/Celebration'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { play } from '@/lib/sound'
import type { ItemType, SubjectSlug } from '@/types/domain'

// Prototype progress, mirroring photo_sessions (TECH-PLAN §3).
type Progress = {
  question: string
  segments: string[]
  confirmed: boolean
  hintLevel: 1 | 2 | 3
  /** Wrong fixes after hint 3; two of them offer the staircase (PRD flow, photo step 6). */
  wrongAfter3: number
  tries: number
  solved: string | null
}

function isProgress(x: unknown): x is Progress {
  const p = x as Progress | null
  return (
    !!p &&
    typeof p.question === 'string' &&
    Array.isArray(p.segments) &&
    p.segments.every((s) => typeof s === 'string') &&
    typeof p.confirmed === 'boolean' &&
    [1, 2, 3].includes(p.hintLevel) &&
    typeof p.wrongAfter3 === 'number' &&
    typeof p.tries === 'number' &&
    (p.solved === null || typeof p.solved === 'string')
  )
}

// shortcut: the prototype keeps progress in sessionStorage; live mode reads photo_sessions.
function useProgress(id: string, slug: SubjectSlug) {
  const key = photoSessionKey(id)
  const [progress, setProgress] = useState<Progress>(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null')
      if (isProgress(saved)) return saved
    } catch {
      // Blocked storage or broken JSON: start from the reading.
    }
    const read = fakeReadPhoto(slug)
    return {
      question: read.question,
      segments: read.segments,
      confirmed: false,
      hintLevel: 1,
      wrongAfter3: 0,
      tries: 0,
      solved: null,
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(progress))
    } catch {
      // Without storage the session lasts until the page closes.
    }
  }, [key, progress])
  const update = (patch: Partial<Progress>) =>
    setProgress((p) => ({ ...p, ...patch }))
  return [progress, update] as const
}

/** Focus the newest heading after a step changes, not on first load. */
function useStageFocus(stage: string) {
  const shown = useRef(stage)
  useEffect(() => {
    if (stage === shown.current) return
    shown.current = stage
    const el = document.getElementById(`sesi-${stage}`)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [stage])
}

/** True once the question is finished in front of the student; opening a finished one again is no party. */
function useJustDone(done: boolean) {
  const [wasOpen] = useState(!done)
  return done && wasOpen
}

const notFound = (
  <EmptyState
    title="Sesi foto tidak ditemukan"
    icon={MagnifyingGlassIcon}
    action={
      <Button asChild variant="outline">
        <Link to="/foto">Foto PR baru</Link>
      </Button>
    }
  >
    Alamat ini tidak cocok dengan sesi foto mana pun.
  </EmptyState>
)

export default function FotoSesi() {
  const { sessionId } = useParams()
  if (live && sessionId) return <LiveSession key={sessionId} id={sessionId} />
  const slug = sampleSubject(sessionId)
  const subject = subjects.find((s) => s.slug === slug)
  if (!sessionId || !slug || !subject) {
    return (
      <DetailLayout title="Foto PR" back="/foto">
        {notFound}
      </DetailLayout>
    )
  }
  return (
    <DetailLayout title={`Foto PR ${subject.name}`} back="/foto">
      <SampleSession key={sessionId} id={sessionId} slug={slug} />
    </DetailLayout>
  )
}

/** Card labels for a photo: Langkah, Kalimat or Baris, by subject. */
const photoItemType = (slug: SubjectSlug) => fakeReadPhoto(slug).itemType

function SampleSession({ id, slug }: { id: string; slug: SubjectSlug }) {
  const [progress, update] = useProgress(id, slug)
  const itemType = photoItemType(slug)
  const result = progress.confirmed
    ? fakeCheckWork(slug, progress.segments)
    : null
  useStageFocus(
    !result
      ? 'confirm'
      : result.allCorrect || progress.solved
        ? 'done'
        : 'check',
  )
  const justDone = useJustDone(!!result?.allCorrect)

  if (!result) {
    return (
      <Confirm
        question={progress.question}
        segments={progress.segments}
        itemType={itemType}
        onConfirm={(question, segments) =>
          update({ question, segments, confirmed: true })
        }
      />
    )
  }
  if (result.allCorrect) {
    return (
      <AllCorrect
        needsReview={result.needsReview}
        segments={progress.segments}
        fresh={justDone}
      />
    )
  }
  const stairsTo = `/tangga/${id}?kembali=${encodeURIComponent(`/foto/${id}`)}`
  return (
    <Tutor
      itemType={itemType}
      view={{
        question: progress.question,
        segments: progress.segments,
        index: result.index,
        hints: result.hints.slice(0, progress.hintLevel),
        needsReview: result.needsReview,
        tries: progress.tries,
        wrongAfter3: progress.wrongAfter3,
        solved: progress.solved,
        finalAnswer: result.finalAnswer,
        mistakeLabel: result.mistakeLabel,
      }}
      onHint={() =>
        update({ hintLevel: Math.min(progress.hintLevel + 1, 3) as 2 | 3 })
      }
      onFix={(answer) => {
        if (fakeCheckStep(slug, answer)) {
          update({ solved: answer })
          return
        }
        update({
          tries: progress.tries + 1,
          wrongAfter3:
            progress.wrongAfter3 + (progress.hintLevel === 3 ? 1 : 0),
        })
      }}
      stairs={{
        to: stairsTo,
        onOpen: () => update({ wrongAfter3: 0, tries: 0 }),
      }}
    />
  )
}

function LiveSession({ id }: { id: string }) {
  const session = usePhotoSession(id)
  const row = session.state === 'ready' ? session.data : null
  const subject = subjects.find((s) => row && s.id === appId(row.subject_id))
  return (
    <DetailLayout
      title={subject ? `Foto PR ${subject.name}` : 'Foto PR'}
      back="/foto"
    >
      {session.state === 'loading' ? (
        <LoadingState label="Memuat sesi foto..." />
      ) : session.state === 'error' ? (
        <LoadFailed
          title="Sesi foto belum bisa dimuat"
          onRetry={session.retry}
        />
      ) : !row || !subject ? (
        notFound
      ) : (
        <>
          <LiveSteps row={row} itemType={photoItemType(subject.slug)} />
          <AiTiming />
        </>
      )}
    </DetailLayout>
  )
}

/** Turns a step's refusal into the text the student reads. */
const messageOf = (e: unknown) =>
  e instanceof AiError ? e.message : 'Ada gangguan. Coba lagi, ya.'

function LiveSteps({
  row,
  itemType,
}: {
  row: PhotoSession
  itemType: ItemType
}) {
  const r = row.revealed
  const allCorrect = row.status === 'solved' && r.wrong_index == null
  useStageFocus(
    row.status === 'confirming'
      ? 'confirm'
      : row.status === 'solved'
        ? 'done'
        : row.status === 'tutoring'
          ? 'check'
          : row.status,
  )
  const justDone = useJustDone(allCorrect)
  const report: ReportRef = { table: 'photo_sessions', id: row.id }

  if (row.status === 'rejected') {
    return (
      <EmptyState
        title="Ini sepertinya bukan PR"
        icon={ImageBrokenIcon}
        action={
          <Button asChild>
            <Link to="/foto">
              <CameraIcon aria-hidden="true" />
              Foto PR lain
            </Link>
          </Button>
        }
      >
        Aku hanya bisa membantu soal pelajaran sekolah. Coba foto soal dan
        jawabanmu, ya.
      </EmptyState>
    )
  }
  const reread = () => rereadPhoto(row.id)
  if (row.status === 'confirming' && row.mode === 'guide') {
    return (
      <GuideIntro
        key={r.rereads ?? 0}
        row={row}
        itemType={itemType}
        report={report}
        reread={reread}
      />
    )
  }
  if (row.mode === 'guide') return <Guide row={row} report={report} />
  if (row.status === 'confirming') {
    return (
      <Confirm
        key={r.rereads ?? 0}
        reread={reread}
        prepareFor={row.id}
        question={row.transcription?.question ?? ''}
        segments={row.transcription?.segments ?? ['']}
        itemType={itemType}
        report={report}
        onConfirm={(question, segments) =>
          checkWork(row.id, question, segments)
        }
      />
    )
  }
  if (allCorrect) {
    return (
      <AllCorrect
        needsReview={row.needs_review}
        segments={row.confirmed_segments ?? []}
        fresh={justDone}
      />
    )
  }
  return (
    <Tutor
      itemType={itemType}
      report={report}
      view={{
        question: r.question ?? '',
        segments: row.confirmed_segments ?? [],
        index: r.wrong_index ?? 0,
        hints: r.hints ?? [],
        needsReview: row.needs_review,
        tries: r.tries ?? 0,
        wrongAfter3: r.wrong_after_3 ?? 0,
        solved: row.status === 'solved' ? (r.solved ?? '') : null,
        finalAnswer: r.final_answer ?? null,
        mistakeLabel:
          mistakeTypes.find((m) => m.id === appId(r.mistake_type_id ?? ''))
            ?.label_id ?? 'Kesalahan lain',
      }}
      onHint={() => nextHint(row.id)}
      onFix={(answer) => checkStep(row.id, answer)}
      stairs={{
        to: `/tangga/baru?foto=${row.id}&kembali=${encodeURIComponent(`/foto/${row.id}`)}`,
        onOpen: () => {},
      }}
    />
  )
}

/** Guide mode before the plan: confirm the question, then pick how to start. */
function GuideIntro({
  row,
  itemType,
  report,
  reread,
}: {
  row: PhotoSession
  itemType: ItemType
  report: ReportRef
  reread: () => Promise<unknown>
}) {
  const [question, setQuestion] = useState<string | null>(null)
  const [busy, setBusy] = useState<'overview' | 'direct' | null>(null)
  const [error, setError] = useState('')
  useStageFocus(question === null ? 'confirm' : 'start')
  const read = question ?? row.transcription?.question?.trim()
  useEffect(() => {
    if (read) void prepareGuide(row.id, read)
  }, [row.id, read])

  if (question === null) {
    return (
      <Confirm
        guide
        question={question ?? row.transcription?.question ?? ''}
        segments={[]}
        itemType={itemType}
        report={report}
        reread={reread}
        onConfirm={(q) => setQuestion(q)}
      />
    )
  }

  async function start(overview: boolean) {
    if (busy || question === null) return
    setBusy(overview ? 'overview' : 'direct')
    setError('')
    try {
      await guideStep(row.id, { action: 'start', question, overview })
    } catch (e) {
      setError(messageOf(e))
      setBusy(null)
    }
  }

  return (
    <section aria-labelledby="sesi-start" className="flex flex-col gap-4">
      <QuestionBoard question={question} />
      <h2
        id="sesi-start"
        tabIndex={-1}
        className="scroll-mt-4 text-lg font-semibold outline-none"
      >
        Mau mulai dari mana?
      </h2>
      <WithHelp
        name="Paparkan rumus soalnya"
        help="Kamu lihat dulu rumus dan urutan pengerjaannya, baru mulai langkah 1. Cocok kalau kamu belum tahu harus pakai rumus apa."
      >
        <Button disabled={busy !== null} onClick={() => void start(true)}>
          <BookOpenTextIcon aria-hidden="true" />
          {busy === 'overview' ? (
            <Dots>Menyiapkan</Dots>
          ) : (
            'Paparkan rumus soalnya'
          )}
        </Button>
      </WithHelp>
      <WithHelp
        name="Langsung mulai"
        help="Kamu langsung mengerjakan langkah 1 tanpa melihat rumus. Rumusnya tetap bisa dibuka nanti kalau kamu butuh."
      >
        <Button
          variant="outline"
          disabled={busy !== null}
          onClick={() => void start(false)}
        >
          <PlayIcon aria-hidden="true" />
          {busy === 'direct' ? <Dots>Menyiapkan</Dots> : 'Langsung mulai'}
        </Button>
      </WithHelp>
      <Button
        variant="ghost"
        disabled={busy !== null}
        onClick={() => setQuestion(null)}
      >
        <PencilSimpleIcon aria-hidden="true" />
        Ubah soal
      </Button>
      <div aria-live="polite">
        {error && (
          <div role="alert">
            <FieldError id="sesi-start-error">{error}</FieldError>
          </div>
        )}
      </div>
    </section>
  )
}

function QuestionBoard({ question }: { question: string }) {
  return (
    <div className="bg-card rounded-[20px] border p-4">
      <h3 className="text-muted-foreground text-sm font-medium">Papan soal</h3>
      <p className="mt-1 text-lg leading-relaxed break-words whitespace-pre-line">
        <MathText text={question} pretty />
      </p>
    </div>
  )
}

/** Guide mode (F-20): one task at a time; formulas on request; answers stay on the server. */
function Guide({ row, report }: { row: PhotoSession; report: ReportRef }) {
  const r = row.revealed
  const tasks = r.tasks ?? []
  const answers = r.answers ?? []
  const formulas = r.formulas ?? []
  const step = r.step ?? 0
  const tries = r.tries ?? 0
  const done = row.status === 'solved'
  // Sessions from before T-50 have no labels.
  const label = (i: number) => r.labels?.[i] ?? `${i + 1}`
  const small = (i: number) => /[a-z]$/.test(label(i))
  const justDone = useJustDone(done)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  useStageFocus(done ? 'done' : `step-${label(step)}`)
  // Every wrong answer gets a look from the tutor; the verdict does not wait for it.
  const thisTry = `${label(step)}-${tries}`
  const [coached, setCoached] = useState('')
  const needsCoach = !done && tries > 0 && !r.coach
  const coaching = needsCoach && coached !== thisTry
  useEffect(() => {
    if (!coaching) return
    let here = true
    void coachGuide(row.id, r).then(() => here && setCoached(thisTry))
    return () => {
      here = false
    }
  }, [coaching, row.id, r, thisTry])
  // A student who opens the formula or answers wrong may split the step next.
  const task = tasks[step]
  const maySplit = !done && r.can_split && (tries > 0 || formulas[step] != null)
  useEffect(() => {
    if (maySplit) prepareSplit(row.id, task)
  }, [maySplit, row.id, task])
  // A step answered by the student; the last one is announced by Done.
  const heard = useRef(step)
  useEffect(() => {
    if (!done && step > heard.current && !r.shown?.includes(step - 1))
      play('correct')
    heard.current = step
  }, [step, done, r.shown])

  async function run(kind: string, call: () => Promise<unknown>) {
    if (busy) return
    setBusy(kind)
    setError('')
    try {
      await call()
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setBusy(null)
    }
  }

  const help = (action: 'overview' | 'formula' | 'clue' | 'show') =>
    void run(action, () => guideStep(row.id, { action }))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <AiBadge>Dibimbing oleh AI</AiBadge>
        <span className="ml-auto">
          <ReportButton what="bimbingan ini" target={report} />
        </span>
      </div>
      <QuestionBoard question={r.question ?? ''} />
      {r.overview ? (
        <details
          open
          className="bg-hint-soft text-hint-foreground rounded-[20px] px-4"
        >
          <summary className="flex min-h-12 cursor-pointer items-center gap-3 font-semibold">
            <LightbulbIcon
              aria-hidden="true"
              weight="fill"
              className="text-hint size-5 shrink-0"
            />
            Rumus dan rencana
            <CaretDownIcon aria-hidden="true" className="ml-auto size-4" />
          </summary>
          <p className="pb-4">
            <MathText text={r.overview} pretty />
          </p>
        </details>
      ) : (
        !done && (
          <WithHelp
            name="Paparkan rumus soalnya"
            help="Menampilkan rumus dan urutan pengerjaan untuk seluruh soal, tanpa jawabannya."
          >
            <Button
              variant="outline"
              disabled={busy !== null}
              onClick={() => help('overview')}
            >
              <BookOpenTextIcon aria-hidden="true" />
              {busy === 'overview' ? (
                <Dots>Membuka</Dots>
              ) : (
                'Paparkan rumus soalnya'
              )}
            </Button>
          </WithHelp>
        )
      )}

      <ol className="flex flex-col gap-3">
        {tasks.map((task, i) =>
          !done && i === step ? (
            <Reveal
              as="li"
              key={label(i)}
              className="bg-card border-primary flex flex-col gap-4 rounded-[20px] border-2 p-4"
            >
              <div>
                <h2
                  id={`sesi-step-${label(i)}`}
                  tabIndex={-1}
                  className="text-primary scroll-mt-4 font-semibold outline-none"
                >
                  Langkah {label(i)}
                  {r.total && !small(i) && (
                    <span className="text-muted-foreground font-medium">
                      {' '}
                      dari {r.total}
                    </span>
                  )}
                </h2>
                {i > 0 && small(i - 1) && !small(i) && (
                  <p className="text-muted-foreground mt-1 text-sm">
                    Sekarang pakai hasil langkah kecil di atas.
                  </p>
                )}
                <p className="mt-1 text-lg">
                  <MathText text={task} pretty />
                </p>
              </div>
              <div
                aria-live="polite"
                className="flex flex-col gap-2.5 empty:hidden"
              >
                {formulas[i] && (
                  <HintBox
                    title={`Rumus langkah ${label(i)}`}
                    text={formulas[i]}
                    pretty
                  />
                )}
                {(r.clues ?? []).map((clue, n) => (
                  <HintBox
                    key={n}
                    title={`Petunjuk ${n + 1}`}
                    text={clue}
                    pretty
                  />
                ))}
                {r.unsplit && (
                  <p className="text-muted-foreground text-sm">
                    Tugas kecilnya belum bisa dibuat untuk langkah ini. Coba
                    pakai rumus dan petunjuk di atas, ya.
                  </p>
                )}
              </div>
              <AnswerForm
                key={label(i)}
                label={`Jawaban langkah ${label(i)}`}
                busy={busy === 'answer'}
                onStart={() => wake('guide-step')}
                onSubmit={(answer) =>
                  void run('answer', () =>
                    guideStep(row.id, { action: 'answer', answer }),
                  )
                }
              />
              <div
                aria-live="polite"
                className="flex flex-col gap-2.5 empty:hidden"
              >
                {error ? (
                  <div role="alert">
                    <FieldError id="sesi-guide-error">{error}</FieldError>
                  </div>
                ) : (
                  tries > 0 && (
                    <ResultNote key={tries} correct={false}>
                      {coaching ? (
                        <Dots>Sebentar, aku lihat dulu jawabanmu</Dots>
                      ) : r.coach ? (
                        'Baca arahan di bawah, lalu tulis lagi.'
                      ) : formulas[i] ? (
                        'Coba pakai rumus di atas, lalu tulis lagi.'
                      ) : (
                        'Coba lagi, atau buka rumus langkah ini.'
                      )}
                      {r.last_step && !r.can_show && (
                        <p className="mt-1">
                          Ini langkah terakhir. Jawabannya bisa dibuka setelah
                          rumusnya kamu buka dan kamu mencoba 3 kali.
                        </p>
                      )}
                    </ResultNote>
                  )
                )}
                {r.coach && (
                  <HintBox
                    key={`coach-${thisTry}`}
                    title="Dari jawabanmu"
                    text={r.coach.look}
                    ask={r.coach.ask}
                    pretty
                  />
                )}
              </div>
              {(r.can_split ||
                !formulas[i] ||
                (r.clues_left ?? 0) > 0 ||
                r.can_show) && (
                <section
                  aria-label={`Bantuan langkah ${label(i)}`}
                  className="flex flex-col gap-2 border-t pt-4"
                >
                  <h3 className="text-sm font-semibold">Butuh bantuan?</h3>
                  {r.can_split && (
                    <WithHelp
                      name="Pecah jadi lebih kecil"
                      help="Langkah ini dibagi menjadi 2 atau 3 tugas kecil yang lebih mudah. Setelah itu kamu kembali ke langkah ini."
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy !== null}
                        onClick={() =>
                          void run('split', () =>
                            guideStep(row.id, { action: 'split', task }),
                          )
                        }
                      >
                        <StairsIcon aria-hidden="true" />
                        {busy === 'split' ? (
                          <Dots>Memecah langkah</Dots>
                        ) : (
                          'Pecah jadi lebih kecil'
                        )}
                      </Button>
                    </WithHelp>
                  )}
                  {!formulas[i] && (
                    <WithHelp
                      name="Rumus langkah ini"
                      help="Menampilkan rumus atau aturan yang dipakai di langkah ini saja, tanpa jawabannya."
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy !== null}
                        onClick={() => help('formula')}
                      >
                        <MathOperationsIcon aria-hidden="true" />
                        {busy === 'formula' ? (
                          <Dots>Membuka</Dots>
                        ) : (
                          'Rumus langkah ini'
                        )}
                      </Button>
                    </WithHelp>
                  )}
                  {(r.clues_left ?? 0) > 0 && (
                    <WithHelp
                      name="Minta petunjuk"
                      help="Memberi tahu cara memakai rumusnya di soal ini, lalu contoh lain yang mirip. Ada 2 petunjuk, dan jawabannya tidak disebut."
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy !== null}
                        onClick={() => help('clue')}
                      >
                        <LightbulbIcon aria-hidden="true" />
                        {busy === 'clue' ? (
                          <Dots>Membuka</Dots>
                        ) : (
                          'Minta petunjuk'
                        )}
                      </Button>
                    </WithHelp>
                  )}
                  {r.can_show && (
                    <WithHelp
                      name="Lihat jawaban"
                      help="Menampilkan jawaban langkah ini, lalu kamu lanjut ke langkah berikutnya. Boleh dipakai kalau sudah buntu."
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy !== null}
                        onClick={() => help('show')}
                      >
                        <EyeIcon aria-hidden="true" />
                        {busy === 'show' ? (
                          <Dots>Membuka</Dots>
                        ) : (
                          'Lihat jawaban'
                        )}
                      </Button>
                    </WithHelp>
                  )}
                </section>
              )}
            </Reveal>
          ) : (
            <Reveal
              as="li"
              key={label(i)}
              className="bg-card rounded-[20px] border p-4"
            >
              <h2 className="text-muted-foreground text-sm font-medium">
                Langkah {label(i)}
              </h2>
              <p className="mt-1">
                <MathText text={task} pretty />
              </p>
              <p
                className={`mt-2 flex items-center gap-2 font-semibold ${(r.shown ?? []).includes(i) ? 'text-muted-foreground' : 'text-success'}`}
              >
                {(r.shown ?? []).includes(i) ? (
                  <EyeIcon aria-hidden="true" className="size-5 shrink-0" />
                ) : (
                  <CheckCircleIcon
                    aria-hidden="true"
                    weight="fill"
                    className="size-5 shrink-0"
                  />
                )}
                <span className="min-w-0 break-words">
                  {(r.shown ?? []).includes(i) ? 'Jawabannya: ' : 'Jawabanmu: '}
                  <MathText text={answers[i] ?? ''} pretty />
                </span>
              </p>
              {r.whys?.[i] && (
                <p className="text-muted-foreground mt-1 text-sm">
                  <MathText text={r.whys[i]} pretty />
                </p>
              )}
              {formulas[i] && (
                <details className="mt-1">
                  <summary className="text-muted-foreground flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    Rumus yang dipakai
                    <CaretDownIcon aria-hidden="true" className="size-4" />
                  </summary>
                  <p>
                    <MathText text={formulas[i]} pretty />
                  </p>
                </details>
              )}
            </Reveal>
          ),
        )}
      </ol>

      {done && (
        <>
          {(r.shown ?? []).includes(tasks.length - 1) ? (
            <p className="bg-muted rounded-[20px] p-4">
              Jawaban akhirnya:{' '}
              <span className="font-semibold">
                <MathText text={r.final_answer ?? ''} pretty />
              </span>
            </p>
          ) : (
            <ResultNote correct>
              {r.final_answer && (
                <>
                  Jawaban akhirnya:{' '}
                  <span className="font-semibold">
                    <MathText text={r.final_answer} pretty />
                  </span>
                </>
              )}
            </ResultNote>
          )}
          <Done
            title="Kamu menyelesaikan soal ini!"
            lines={
              justDone && !r.shown?.includes(tasks.length - 1)
                ? answers.map((text, i) => ({
                    text,
                    own: !r.shown?.includes(i),
                  }))
                : null
            }
          />
        </>
      )}
    </div>
  )
}

function ReviewNote() {
  return (
    <div className="bg-muted mb-5 flex gap-3 rounded-[20px] p-4">
      <WarningCircleIcon
        aria-hidden="true"
        weight="fill"
        className="text-primary mt-0.5 size-5 shrink-0"
      />
      <p>Aku kurang yakin dengan pemeriksaan ini. Coba tanya gurumu juga.</p>
    </div>
  )
}

const own = (text: string): DoneLine => ({ text, own: true })

function AllCorrect({
  needsReview,
  segments,
  fresh,
}: {
  needsReview: boolean
  segments: string[]
  /** Checked just now, not opened again later. */
  fresh: boolean
}) {
  return (
    <>
      {needsReview && <ReviewNote />}
      <Done
        title="Semua langkahmu sudah benar!"
        text="Aku tidak menemukan kesalahan di jawabanmu."
        lines={fresh && !needsReview ? segments.map(own) : null}
      />
    </>
  )
}

type TutorView = {
  question: string
  segments: string[]
  index: number
  /** Hints shown so far, 1 to 3. */
  hints: string[]
  needsReview: boolean
  tries: number
  wrongAfter3: number
  solved: string | null
  finalAnswer: string | null
  mistakeLabel: string
}

/** The check step: the ring on the first wrong part, hints, and the fix box. */
function Tutor({
  view,
  itemType,
  onHint,
  onFix,
  stairs,
  report,
}: {
  view: TutorView
  itemType: ItemType
  onHint: () => unknown
  onFix: (answer: string) => unknown
  stairs: { to: string; onOpen: () => void } | null
  report?: ReportRef
}) {
  const [busy, setBusy] = useState<'hint' | 'fix' | null>(null)
  const [error, setError] = useState('')
  const unit = segmentUnitLabels[itemType] ?? 'Bagian'
  const part = `${unit.toLowerCase()} ${view.index + 1}`
  const hintLevel = view.hints.length
  const justDone = useJustDone(view.solved !== null)

  async function run(kind: 'hint' | 'fix', step: () => unknown) {
    if (busy) return
    setBusy(kind)
    setError('')
    try {
      await step()
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="sesi-check">
        {view.needsReview && <ReviewNote />}
        <div className="flex flex-wrap items-center gap-2">
          <AiBadge>Diperiksa oleh AI</AiBadge>
          <span className="ml-auto">
            <ReportButton what="pemeriksaan ini" target={report} />
          </span>
        </div>
        <h2
          id="sesi-check"
          tabIndex={-1}
          className="mt-2 scroll-mt-4 text-lg font-semibold outline-none"
        >
          Ada bagian yang perlu dicek
        </h2>
        <p className="mt-1">
          <MathText text={view.question} />
        </p>
        <div className="mt-3">
          <SegmentCards
            itemType={itemType}
            segments={view.segments}
            tapped={[]}
            marked={view.index}
            found={false}
          />
        </div>
        <div aria-live="polite" className="flex flex-col gap-2.5 pt-3">
          {view.hints.map((h, i) => (
            <HintBox key={i} title={`Petunjuk ${i + 1}`} text={h} />
          ))}
        </div>
        {!view.solved && hintLevel < 3 && (
          <Button
            variant="outline"
            className="mt-3 w-full"
            disabled={busy !== null}
            onClick={() => void run('hint', onHint)}
          >
            {busy === 'hint' ? (
              <Dots>Membuka petunjuk</Dots>
            ) : (
              'Minta petunjuk lagi'
            )}
          </Button>
        )}
      </section>

      <section aria-labelledby="sesi-fix">
        <h2 id="sesi-fix" className="text-lg font-semibold">
          Perbaiki {part}
        </h2>
        {view.solved !== null ? (
          <div className="mt-3 flex flex-col gap-3">
            <p>
              <span className="text-muted-foreground">Jawabanmu: </span>
              <span className="font-semibold">{view.solved}</span>
            </p>
            <ResultNote correct>
              {view.finalAnswer && (
                <>
                  Jawaban akhirnya:{' '}
                  <span className="font-semibold">{view.finalAnswer}</span>
                </>
              )}
            </ResultNote>
            <p className="text-muted-foreground text-sm">
              Jenis kesalahan: {view.mistakeLabel}
            </p>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            <AnswerForm
              label={`Tulis ${part} yang benar`}
              mono={itemType === 'code_error'}
              busy={busy === 'fix'}
              onStart={() => live && wake('check-step')}
              onSubmit={(answer) => void run('fix', () => onFix(answer))}
            />
            <div aria-live="polite">
              {error ? (
                <div role="alert">
                  <FieldError id="sesi-error">{error}</FieldError>
                </div>
              ) : (
                view.tries > 0 && (
                  <ResultNote key={view.tries} correct={false}>
                    {hintLevel < 3
                      ? 'Coba baca petunjuknya, atau minta petunjuk lagi.'
                      : 'Coba baca lagi petunjuk 3, lalu tulis ulang.'}
                  </ResultNote>
                )
              )}
            </div>
            {stairs &&
              hintLevel === 3 &&
              (view.wrongAfter3 >= 2 ? (
                <div className="bg-muted rounded-[20px] p-4">
                  <p>
                    Sepertinya bagian ini masih membingungkan. Coba soal yang
                    lebih ringan dulu, satu per satu.
                  </p>
                  <WithHelp
                    name="Naik tangga pelan-pelan"
                    help="Kamu dapat 2 sampai 4 soal yang lebih mudah dulu. Setelah itu kamu kembali ke soal ini."
                  >
                    <Button asChild variant="outline">
                      <Link to={stairs.to} onClick={stairs.onOpen}>
                        <StairsIcon aria-hidden="true" />
                        Naik tangga pelan-pelan
                      </Link>
                    </Button>
                  </WithHelp>
                </div>
              ) : (
                <WithHelp
                  name="Aku belum paham"
                  help="Kamu dapat 2 sampai 4 soal yang lebih mudah dulu. Setelah itu kamu kembali ke soal ini."
                >
                  <Button asChild variant="outline">
                    <Link to={stairs.to} onClick={stairs.onOpen}>
                      Aku belum paham
                    </Link>
                  </Button>
                </WithHelp>
              ))}
          </div>
        )}
      </section>
      {view.solved !== null && (
        <Done
          title="Soal ini beres!"
          lines={
            justDone
              ? view.segments.slice(0, view.index).concat(view.solved).map(own)
              : null
          }
        />
      )}
    </div>
  )
}

/** How read-photo marks a part it could not read. */
const GAP = '[tidak terbaca]'

/** Code keeps its indentation, so only fully blank lines are dropped. */
const filled = (segments: string[]) => segments.filter((s) => s.trim() !== '')

function Confirm({
  question: initialQuestion,
  segments: initialSegments,
  itemType,
  report,
  guide = false,
  reread,
  prepareFor,
  onConfirm,
}: {
  question: string
  segments: string[]
  itemType: ItemType
  report?: ReportRef
  /** Guide mode: the photo holds only the question, so there are no answer lines. */
  guide?: boolean
  /** Careful re-read (live mode). */
  reread?: () => Promise<unknown>
  /** Session whose work the AI may already check while the student reads (live mode). */
  prepareFor?: string
  onConfirm: (question: string, segments: string[]) => unknown
}) {
  const id = useId()
  const unit = segmentUnitLabels[itemType] ?? 'Bagian'
  const mono = itemType === 'code_error'
  const [question, setQuestion] = useState(initialQuestion)
  const [editing, setEditing] = useState(!initialQuestion.trim())
  const [segments, setSegments] = useState(
    initialSegments.length ? initialSegments : [''],
  )
  const [error, setError] = useState<'question' | 'segments' | null>(null)
  const [busy, setBusy] = useState<'confirm' | 'reread' | null>(null)
  const [failed, setFailed] = useState('')

  // At once for the reading as it came, then after each pause in the typing.
  const edited = useRef(false)
  useEffect(() => {
    if (!prepareFor) return
    const [q, kept] = [question.trim(), filled(segments)]
    const wait = edited.current ? 1500 : 0
    edited.current = true
    // Gaps the student still has to fill make a check pointless.
    if (!q || !kept.length || [q, ...kept].some((s) => s.includes(GAP))) return
    const timer = setTimeout(() => prepareWork(prepareFor, q, kept), wait)
    return () => clearTimeout(timer)
  }, [prepareFor, question, segments])

  async function run(kind: 'confirm' | 'reread', step: () => unknown) {
    setBusy(kind)
    setFailed('')
    try {
      await step()
    } catch (err) {
      setFailed(messageOf(err))
    } finally {
      setBusy(null)
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    const kept = filled(segments)
    if (!question.trim()) {
      setError('question')
      setEditing(true)
      setTimeout(() => document.getElementById(`${id}-q`)?.focus())
      return
    }
    if (!guide && kept.length === 0) {
      setError('segments')
      document.getElementById(`${id}-s0`)?.focus()
      return
    }
    await run('confirm', () => onConfirm(question.trim(), guide ? [] : kept))
  }

  const setAt = (i: number, value: string) =>
    setSegments((s) => s.map((x, j) => (j === i ? value : x)))

  return (
    <section aria-labelledby="sesi-confirm">
      <div className="flex flex-wrap items-center gap-2">
        <AiBadge>Dibaca oleh AI</AiBadge>
        <span className="ml-auto">
          <ReportButton what="hasil bacaan ini" target={report} />
        </span>
      </div>
      <h2
        id="sesi-confirm"
        tabIndex={-1}
        className="mt-2 scroll-mt-4 text-lg font-semibold outline-none"
      >
        Ini yang aku baca dari fotomu. Sudah benar?
      </h2>
      <p className="text-muted-foreground mt-1">
        {guide
          ? 'Cocokkan dengan fotomu. Kalau ada yang keliru, ketik sendiri atau minta aku membaca ulang.'
          : 'Betulkan hanya yang terbaca keliru. Kalau ada jawaban yang menurutmu salah, biarkan dulu.'}
      </p>

      <form noValidate onSubmit={submit} className="mt-4 flex flex-col gap-5">
        <div className="bg-card rounded-[20px] border p-4">
          {editing ? (
            <>
              <Label htmlFor={`${id}-q`} className="text-base">
                Soal
              </Label>
              <textarea
                id={`${id}-q`}
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value)
                  setError(null)
                }}
                rows={4}
                aria-invalid={error === 'question' || undefined}
                aria-describedby={`${id}-qh${error === 'question' ? ` ${id}-qe` : ''}`}
                className="border-input bg-field focus-visible:border-ring focus-visible:ring-ring aria-invalid:border-destructive mt-2 w-full rounded-[14px] border px-4 py-3 text-base outline-none focus-visible:ring-[3px]"
              />
              <p id={`${id}-qh`} className="text-muted-foreground text-sm">
                Pangkat pakai ^, misalnya 2^(x+3). Akar: akar(9).
              </p>
              {error === 'question' && (
                <FieldError id={`${id}-qe`}>Tulis soalnya dulu.</FieldError>
              )}
            </>
          ) : (
            <>
              <h3 className="text-muted-foreground text-sm font-medium">
                Papan soal
              </h3>
              <p className="mt-1 text-lg leading-relaxed break-words whitespace-pre-line">
                <MathText text={question} pretty />
              </p>
            </>
          )}
          <div className="mt-3 flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing((x) => !x)}
            >
              {editing ? (
                <>
                  <EyeIcon aria-hidden="true" />
                  Lihat di papan soal
                </>
              ) : (
                <>
                  <PencilSimpleIcon aria-hidden="true" />
                  Ketik sendiri
                </>
              )}
            </Button>
            {reread && (
              <WithHelp
                name="Baca ulang lebih teliti"
                help="AI membaca fotomu sekali lagi dengan lebih teliti. Butuh waktu lebih lama. Pakai kalau soal di papan tidak sama dengan fotomu."
              >
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy !== null}
                  onClick={() => void run('reread', reread)}
                >
                  <ArrowClockwiseIcon aria-hidden="true" />
                  {busy === 'reread' ? (
                    <Dots>Membaca ulang</Dots>
                  ) : (
                    'Baca ulang lebih teliti'
                  )}
                </Button>
              </WithHelp>
            )}
          </div>
        </div>

        {!guide && (
          <fieldset
            aria-describedby={error === 'segments' ? `${id}-se` : undefined}
          >
            <legend className="font-medium">Jawabanmu</legend>
            <ol className="mt-2 flex flex-col gap-3">
              {segments.map((s, i) => (
                <li key={i}>
                  <Label htmlFor={`${id}-s${i}`} className="text-sm">
                    {unit} {i + 1}
                  </Label>
                  <div className="mt-1 flex gap-2">
                    <Input
                      id={`${id}-s${i}`}
                      value={s}
                      onChange={(e) => {
                        setAt(i, e.target.value)
                        setError(null)
                      }}
                      className={mono ? 'font-mono' : undefined}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize={mono ? 'none' : undefined}
                      spellCheck={false}
                    />
                    {segments.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-12"
                        aria-label={`Hapus ${unit.toLowerCase()} ${i + 1}`}
                        onClick={() =>
                          setSegments((x) => x.filter((_, j) => j !== i))
                        }
                      >
                        <TrashIcon aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            {error === 'segments' && (
              <FieldError id={`${id}-se`}>
                Tulis paling tidak satu {unit.toLowerCase()}.
              </FieldError>
            )}
            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full"
              onClick={() => setSegments((x) => [...x, ''])}
            >
              <PlusIcon aria-hidden="true" />
              Tambah {unit.toLowerCase()}
            </Button>
          </fieldset>
        )}

        {!live && (
          <p className="text-muted-foreground text-sm">
            Prototipe: ini contoh hasil bacaan, belum dari fotomu.
          </p>
        )}
        <div aria-live="polite">
          {failed && (
            <div role="alert">
              <FieldError id={`${id}-fail`}>{failed}</FieldError>
            </div>
          )}
        </div>
        <Button type="submit" size="lg" disabled={busy !== null}>
          <CheckCircleIcon aria-hidden="true" />
          {busy === 'confirm' ? (
            guide ? (
              <Dots>Menyiapkan</Dots>
            ) : (
              <Dots>Memeriksa</Dots>
            )
          ) : guide ? (
            'Soal sudah benar'
          ) : (
            'Benar, periksa'
          )}
        </Button>
      </form>
    </section>
  )
}

function Done({
  title,
  text,
  lines,
}: {
  title: string
  text?: string
  /** The student's steps for the full-screen party; null when there is nothing to celebrate now. */
  lines: DoneLine[] | null
}) {
  return (
    <div
      id="sesi-done"
      tabIndex={-1}
      className="flex scroll-mt-4 flex-col items-center pt-4 text-center outline-none"
    >
      {lines && <Celebration title={title} text={text} lines={lines} />}
      <CoretanCheer>
        <span
          aria-hidden="true"
          className="bg-success-soft text-success grid size-12 place-items-center rounded-full"
        >
          <CheckCircleIcon weight="fill" className="size-6" />
        </span>
      </CoretanCheer>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {text && <p className="text-muted-foreground mt-1">{text}</p>}
      <div className="mt-5 flex w-full flex-col gap-3">
        <Button asChild>
          <Link to="/foto">
            <CameraIcon aria-hidden="true" />
            Kembali ke Foto PR
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/">Ke Beranda</Link>
        </Button>
      </div>
    </div>
  )
}
