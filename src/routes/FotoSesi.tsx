import {
  CameraIcon,
  CheckCircleIcon,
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
import { EmptyState } from '@/components/patterns/states'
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
import { subjects } from '@/data/subjects'
import { segmentUnitLabels } from '@/lib/labels'
import { photoSessionKey } from '@/lib/prototype'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { Sound } from '@/components/patterns/Sound'
import type { SubjectSlug } from '@/types/domain'

// Mirrors photo_sessions (TECH-PLAN §3): what the student confirmed and how far the hints went.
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

// shortcut: progress lives in sessionStorage so the staircase can send the student back; T-25 stores it in photo_sessions.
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

export default function FotoSesi() {
  const { sessionId } = useParams()
  const slug = sampleSubject(sessionId)
  const subject = subjects.find((s) => s.slug === slug)
  if (!sessionId || !slug || !subject) {
    return (
      <DetailLayout title="Foto PR" back="/foto">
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
      </DetailLayout>
    )
  }
  return (
    <DetailLayout title={`Foto PR ${subject.name}`} back="/foto">
      <Session key={sessionId} id={sessionId} slug={slug} />
    </DetailLayout>
  )
}

function Session({ id, slug }: { id: string; slug: SubjectSlug }) {
  const [progress, update] = useProgress(id, slug)
  const itemType = fakeReadPhoto(slug).itemType
  const unit = segmentUnitLabels[itemType] ?? 'Bagian'
  const result = progress.confirmed
    ? fakeCheckWork(slug, progress.segments)
    : null

  // Focus the newest heading after a step changes, not on first load.
  const stage = !result
    ? 'confirm'
    : result.allCorrect || progress.solved
      ? 'done'
      : 'check'
  const shown = useRef(stage)
  useEffect(() => {
    if (stage === shown.current) return
    shown.current = stage
    const el = document.getElementById(`sesi-${stage}`)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [stage])

  if (!result) {
    return (
      <Confirm
        progress={progress}
        unit={unit}
        mono={itemType === 'code_error'}
        onConfirm={(question, segments) =>
          update({ question, segments, confirmed: true })
        }
      />
    )
  }

  const review = result.needsReview && (
    <div className="bg-muted mb-5 flex gap-3 rounded-[20px] p-4">
      <WarningCircleIcon
        aria-hidden="true"
        weight="fill"
        className="text-primary mt-0.5 size-5 shrink-0"
      />
      <p>Aku kurang yakin dengan pemeriksaan ini. Coba tanya gurumu juga.</p>
    </div>
  )

  if (result.allCorrect) {
    return (
      <>
        {review}
        <Done
          title="Semua langkahmu sudah benar!"
          text="Aku tidak menemukan kesalahan di jawabanmu."
        />
      </>
    )
  }

  const n = result.index + 1
  const part = `${unit.toLowerCase()} ${n}`
  const stairsTo = `/tangga/${id}?kembali=${encodeURIComponent(`/foto/${id}`)}`
  const toStairs = () => update({ wrongAfter3: 0, tries: 0 })

  function tryFix(answer: string) {
    if (fakeCheckStep(slug, answer)) {
      update({ solved: answer })
      return
    }
    update({
      tries: progress.tries + 1,
      wrongAfter3: progress.wrongAfter3 + (progress.hintLevel === 3 ? 1 : 0),
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="sesi-check">
        {review}
        <div className="flex flex-wrap items-center gap-2">
          <AiBadge>Diperiksa oleh AI</AiBadge>
          <span className="ml-auto">
            <ReportButton what="pemeriksaan ini" />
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
          <MathText text={progress.question} />
        </p>
        <div className="mt-3">
          <SegmentCards
            itemType={itemType}
            segments={progress.segments}
            tapped={[]}
            marked={result.index}
            found={false}
          />
        </div>
        <div aria-live="polite" className="flex flex-col gap-2.5 pt-3">
          {result.hints.slice(0, progress.hintLevel).map((h, i) => (
            <HintBox key={i} title={`Petunjuk ${i + 1}`} text={h} />
          ))}
        </div>
        {!progress.solved && progress.hintLevel < 3 && (
          <Button
            variant="outline"
            className="mt-3 w-full"
            onClick={() =>
              update({ hintLevel: (progress.hintLevel + 1) as 2 | 3 })
            }
          >
            Minta petunjuk lagi
          </Button>
        )}
      </section>

      <section aria-labelledby="sesi-fix">
        <h2 id="sesi-fix" className="text-lg font-semibold">
          Perbaiki {part}
        </h2>
        {progress.solved ? (
          <div className="mt-3 flex flex-col gap-3">
            <p>
              <span className="text-muted-foreground">Jawabanmu: </span>
              <span className="font-semibold">{progress.solved}</span>
            </p>
            <ResultNote correct>
              {result.finalAnswer && (
                <>
                  Jawaban akhirnya:{' '}
                  <span className="font-semibold">{result.finalAnswer}</span>
                </>
              )}
            </ResultNote>
            <p className="text-muted-foreground text-sm">
              Jenis kesalahan: {result.mistakeLabel}
            </p>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            <AnswerForm
              label={`Tulis ${part} yang benar`}
              mono={itemType === 'code_error'}
              onSubmit={tryFix}
            />
            <div aria-live="polite">
              {progress.tries > 0 && (
                <ResultNote key={progress.tries} correct={false}>
                  {progress.hintLevel < 3
                    ? 'Coba baca petunjuknya, atau minta petunjuk lagi.'
                    : 'Coba baca lagi petunjuk 3, lalu tulis ulang.'}
                </ResultNote>
              )}
            </div>
            {progress.hintLevel === 3 &&
              (progress.wrongAfter3 >= 2 ? (
                <div className="bg-muted rounded-[20px] p-4">
                  <p>
                    Sepertinya bagian ini masih membingungkan. Coba soal yang
                    lebih ringan dulu, satu per satu.
                  </p>
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to={stairsTo} onClick={toStairs}>
                      <StairsIcon aria-hidden="true" />
                      Naik tangga pelan-pelan
                    </Link>
                  </Button>
                </div>
              ) : (
                <Button asChild variant="outline" className="w-full">
                  <Link to={stairsTo} onClick={toStairs}>
                    Aku belum paham
                  </Link>
                </Button>
              ))}
          </div>
        )}
      </section>
      {progress.solved && <Done title="Soal ini beres!" />}
    </div>
  )
}

function Confirm({
  progress,
  unit,
  mono,
  onConfirm,
}: {
  progress: Progress
  unit: string
  mono: boolean
  onConfirm: (question: string, segments: string[]) => void
}) {
  const id = useId()
  const [question, setQuestion] = useState(progress.question)
  const [segments, setSegments] = useState(progress.segments)
  const [error, setError] = useState<'question' | 'segments' | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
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
    onConfirm(question.trim(), kept)
  }

  const setAt = (i: number, value: string) =>
    setSegments((s) => s.map((x, j) => (j === i ? value : x)))

  return (
    <section aria-labelledby="sesi-confirm">
      <div className="flex flex-wrap items-center gap-2">
        <AiBadge>Dibaca oleh AI</AiBadge>
        <span className="ml-auto">
          <ReportButton what="hasil bacaan ini" />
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

        <p className="text-muted-foreground text-sm">
          Prototipe: ini contoh hasil bacaan, belum dari fotomu.
        </p>
        <Button type="submit" size="lg">
          Benar, periksa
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
