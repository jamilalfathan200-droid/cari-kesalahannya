import {
  CameraIcon,
  CheckCircleIcon,
  ImageBrokenIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  StairsIcon,
  TrashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { AiBadge, ReportButton } from '@/components/patterns/ai'
import { FieldError } from '@/components/patterns/form'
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
  nextHint,
  usePhotoSession,
  type PhotoSession,
  type ReportRef,
} from '@/lib/ai'
import { appId } from '@/lib/ids'
import { segmentUnitLabels } from '@/lib/labels'
import { photoSessionKey } from '@/lib/prototype'
import { live } from '@/lib/supabase'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { Sound } from '@/components/patterns/Sound'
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
    return <AllCorrect needsReview={result.needsReview} />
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
        <LiveSteps row={row} itemType={photoItemType(subject.slug)} />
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
  if (row.status === 'confirming') {
    return (
      <Confirm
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
  if (allCorrect) return <AllCorrect needsReview={row.needs_review} />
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

function AllCorrect({ needsReview }: { needsReview: boolean }) {
  return (
    <>
      {needsReview && <ReviewNote />}
      <Done
        title="Semua langkahmu sudah benar!"
        text="Aku tidak menemukan kesalahan di jawabanmu."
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
            {busy === 'hint' ? 'Membuka petunjuk...' : 'Minta petunjuk lagi'}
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
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to={stairs.to} onClick={stairs.onOpen}>
                      <StairsIcon aria-hidden="true" />
                      Naik tangga pelan-pelan
                    </Link>
                  </Button>
                </div>
              ) : (
                <Button asChild variant="outline" className="w-full">
                  <Link to={stairs.to} onClick={stairs.onOpen}>
                    Aku belum paham
                  </Link>
                </Button>
              ))}
          </div>
        )}
      </section>
      {view.solved !== null && <Done title="Soal ini beres!" />}
    </div>
  )
}

function Confirm({
  question: initialQuestion,
  segments: initialSegments,
  itemType,
  report,
  onConfirm,
}: {
  question: string
  segments: string[]
  itemType: ItemType
  report?: ReportRef
  onConfirm: (question: string, segments: string[]) => unknown
}) {
  const id = useId()
  const unit = segmentUnitLabels[itemType] ?? 'Bagian'
  const mono = itemType === 'code_error'
  const [question, setQuestion] = useState(initialQuestion)
  const [segments, setSegments] = useState(
    initialSegments.length ? initialSegments : [''],
  )
  const [error, setError] = useState<'question' | 'segments' | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    // Code keeps its indentation, so only fully blank lines are dropped.
    const kept = segments.filter((s) => s.trim() !== '')
    if (!question.trim()) {
      setError('question')
      document.getElementById(`${id}-q`)?.focus()
      return
    }
    if (kept.length === 0) {
      setError('segments')
      document.getElementById(`${id}-s0`)?.focus()
      return
    }
    setBusy(true)
    setFailed('')
    try {
      await onConfirm(question.trim(), kept)
    } catch (err) {
      setFailed(messageOf(err))
    } finally {
      setBusy(false)
    }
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
        Betulkan hanya yang terbaca keliru. Kalau ada jawaban yang menurutmu
        salah, biarkan dulu.
      </p>

      <form noValidate onSubmit={submit} className="mt-4 flex flex-col gap-5">
        <div>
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
            rows={2}
            aria-invalid={error === 'question' || undefined}
            aria-describedby={error === 'question' ? `${id}-qe` : undefined}
            className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring aria-invalid:border-destructive mt-2 w-full rounded-[14px] border px-4 py-3 text-base outline-none focus-visible:ring-[3px]"
          />
          {error === 'question' && (
            <FieldError id={`${id}-qe`}>Tulis soalnya dulu.</FieldError>
          )}
        </div>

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

        {!live && (
          <p className="text-muted-foreground text-sm">
            Prototipe: ini contoh hasil bacaan, belum dari fotomu.
          </p>
        )}
        {failed && (
          <div role="alert">
            <FieldError id={`${id}-fail`}>{failed}</FieldError>
          </div>
        )}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? 'Memeriksa...' : 'Benar, periksa'}
        </Button>
      </form>
    </section>
  )
}

function Done({ title, text }: { title: string; text?: string }) {
  return (
    <div
      id="sesi-done"
      tabIndex={-1}
      className="flex scroll-mt-4 flex-col items-center pt-4 text-center outline-none"
    >
      <Sound cue="done" />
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
            Foto PR lain
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/">Ke Beranda</Link>
        </Button>
      </div>
    </div>
  )
}
