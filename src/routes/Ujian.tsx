import { CaretDownIcon, ExamIcon } from '@phosphor-icons/react'
import { useId, useState, type FormEvent } from 'react'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { ExamResult } from '@/components/exam/ExamResult'
import { ExamRun } from '@/components/exam/ExamRun'
import { ChoiceGroup, FieldError } from '@/components/patterns/form'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dots } from '@/components/ui/dots'
import { Label } from '@/components/ui/label'
import { chapters } from '@/data/chapters'
import { subjects } from '@/data/subjects'
import {
  EXAM_SIZES,
  examMinutes,
  loadExam,
  pickQuestions,
  storeExam,
  type Exam,
} from '@/lib/exam'
import { examPool, useApprovedCounts, useItems } from '@/lib/queries'
import { useProfile } from '@/lib/session'
import { visibleSubjectTiles, type SubjectTile } from '@/lib/visibility'

const title = 'Simulasi Ujian'

/** PRD F-15: choose chapters, answer against the clock, see the score and the weak chapters. */
export default function Ujian() {
  const profile = useProfile()
  const [exam, setExam] = useState(() => loadExam(profile.id))
  function keep(next: Exam | null) {
    storeExam(next)
    setExam(next)
    window.scrollTo(0, 0)
  }
  if (!exam) return <Setup onStart={keep} />
  return <Running key={exam.startedAt} exam={exam} onChange={keep} />
}

function Running({
  exam,
  onChange,
}: {
  exam: Exam
  onChange: (exam: Exam | null) => void
}) {
  const items = useItems(exam.ids)
  if (items.state !== 'ready') {
    return (
      <DetailLayout title={title}>
        {items.state === 'loading' ? (
          <LoadingState />
        ) : (
          <LoadFailed title="Soal belum bisa dimuat" onRetry={items.retry} />
        )}
      </DetailLayout>
    )
  }
  if (items.data.length === 0) {
    return (
      <DetailLayout title={title}>
        <EmptyState
          title="Soalnya sudah tidak ada"
          icon={ExamIcon}
          action={
            <Button onClick={() => onChange(null)}>Buat simulasi baru</Button>
          }
        >
          Soal di simulasi ini sudah ditarik.
        </EmptyState>
      </DetailLayout>
    )
  }
  return exam.finishedAt ? (
    <ExamResult exam={exam} items={items.data} onAgain={() => onChange(null)} />
  ) : (
    <ExamRun exam={exam} items={items.data} onChange={onChange} />
  )
}

function Setup({ onStart }: { onStart: (exam: Exam) => void }) {
  const counts = useApprovedCounts()
  if (counts.state !== 'ready') {
    return (
      <DetailLayout title={title}>
        {counts.state === 'loading' ? (
          <LoadingState />
        ) : (
          <LoadFailed title="Mapel belum bisa dimuat" onRetry={counts.retry} />
        )}
      </DetailLayout>
    )
  }
  return <SetupForm counts={counts.data} onStart={onStart} />
}

function SetupForm({
  counts,
  onStart,
}: {
  counts: Map<string, number>
  onStart: (exam: Exam) => void
}) {
  const profile = useProfile()
  // Exams also ask about earlier years, so those chapters can be added.
  const first = profile.level === 'SMP' ? 7 : 10
  const grades = Array.from(
    { length: profile.grade - first + 1 },
    (_, i) => profile.grade - i,
  )
  const tilesOf = (grade: number) =>
    visibleSubjectTiles({ ...profile, grade }, subjects, chapters, counts).map(
      (t) => ({
        ...t,
        chapters: t.chapters.filter((c) => c.approvedCount > 0),
      }),
    )
  const tiles = tilesOf(profile.grade).filter((t) => t.chapters.length > 0)
  const chaptersOf = (key: string, grade: number) =>
    tilesOf(grade).find((t) => t.key === key)?.chapters ?? []
  const idsOf = (t: SubjectTile | undefined) =>
    t?.chapters.map((c) => c.chapter.id) ?? []

  const [subject, setSubject] = useState(tiles[0]?.key ?? '')
  const [picked, setPicked] = useState<string[]>(() => idsOf(tiles[0]))
  const [size, setSize] = useState(EXAM_SIZES[0])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const id = useId()

  if (tiles.length === 0) {
    return (
      <DetailLayout title={title}>
        <EmptyState title="Belum ada soal untuk kelasmu" icon={ExamIcon}>
          Soal sedang disiapkan. Coba lagi nanti.
        </EmptyState>
      </DetailLayout>
    )
  }

  const available = picked.reduce((n, c) => n + (counts.get(c) ?? 0), 0)
  const questions = Math.min(size, available)

  async function start(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (picked.length === 0) {
      setError('Pilih paling sedikit satu bab.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const pool = await examPool(picked)
      const order = chapters.map((c) => c.id).filter((c) => picked.includes(c))
      const ids = pickQuestions(pool, order, size).map((i) => i.id)
      if (ids.length === 0) throw new Error('No questions')
      const now = Date.now()
      onStart({
        userId: profile.id,
        title: tiles.find((t) => t.key === subject)?.name ?? '',
        ids,
        startedAt: now,
        endsAt: now + examMinutes(ids.length) * 60_000,
        index: 0,
        answers: {},
        finishedAt: null,
      })
    } catch {
      setError('Soal belum bisa disiapkan. Periksa internetmu, lalu coba lagi.')
      setBusy(false)
    }
  }

  return (
    <DetailLayout title={title}>
      <p>
        Kerjakan soal tanpa petunjuk dan dengan batas waktu. Di akhir kamu
        melihat nilai dan bab yang masih perlu dilatih.
      </p>
      <form
        noValidate
        onSubmit={(e) => void start(e)}
        className="mt-6 flex flex-col gap-6"
      >
        <ChoiceGroup
          name="ujian-mapel"
          legend="Mapel"
          type="radio"
          options={tiles.map((t) => ({ value: t.key, label: t.name }))}
          value={[subject]}
          onChange={([key]) => {
            setSubject(key)
            setPicked(idsOf(tiles.find((t) => t.key === key)))
            setError('')
          }}
        />
        <div>
          <p className="font-medium">Bab yang diujikan</p>
          <div className="mt-2 flex flex-col gap-2.5">
            {grades.map((grade) => (
              <GradeChapters
                key={`${subject}-${grade}`}
                grade={grade}
                open={grade === profile.grade}
                list={chaptersOf(subject, grade)}
                picked={picked}
                onChange={(next) => {
                  setPicked(next)
                  setError('')
                }}
              />
            ))}
          </div>
        </div>
        <ChoiceGroup
          name="ujian-jumlah"
          legend="Jumlah soal"
          hint={
            picked.length > 0 && questions > 0
              ? `${questions} soal dari ${picked.length} bab, waktunya ${examMinutes(questions)} menit.`
              : undefined
          }
          type="radio"
          options={EXAM_SIZES.map((n) => ({ value: n, label: `${n} soal` }))}
          value={[size]}
          onChange={([n]) => setSize(n)}
        />
        <div>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy}
            aria-describedby={error ? `${id}-error` : undefined}
          >
            {busy ? <Dots>Menyiapkan soal</Dots> : 'Mulai ujian'}
          </Button>
          <div role="alert">
            {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
          </div>
        </div>
      </form>
    </DetailLayout>
  )
}

/** The chapters of one grade, folded away for earlier years. */
function GradeChapters({
  grade,
  open,
  list,
  picked,
  onChange,
}: {
  grade: number
  open: boolean
  list: SubjectTile['chapters']
  picked: string[]
  onChange: (picked: string[]) => void
}) {
  const id = useId()
  if (list.length === 0) return null
  const ids = list.map((c) => c.chapter.id)
  const chosen = ids.filter((c) => picked.includes(c)).length
  const toggle = (some: string[], on: boolean) =>
    onChange([...picked.filter((p) => !some.includes(p)), ...(on ? some : [])])
  return (
    <details open={open} className="group bg-card rounded-[20px] border px-4">
      <summary className="focus-visible:ring-ring flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md font-semibold outline-none focus-visible:ring-[3px]">
        Kelas {grade}
        <span className="text-muted-foreground ml-auto text-sm font-normal">
          {chosen} dari {ids.length} bab
        </span>
        <CaretDownIcon
          aria-hidden="true"
          className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <fieldset className="pb-2">
        <legend className="sr-only">Bab kelas {grade}</legend>
        <CheckRow
          id={`${id}-all`}
          label={`Semua bab kelas ${grade}`}
          checked={chosen === ids.length}
          onChange={(on) => toggle(ids, on)}
          bold
        />
        {list.map(({ chapter }) => (
          <CheckRow
            key={chapter.id}
            id={`${id}-${chapter.id}`}
            label={chapter.title}
            checked={picked.includes(chapter.id)}
            onChange={(on) => toggle([chapter.id], on)}
          />
        ))}
      </fieldset>
    </details>
  )
}

function CheckRow({
  id,
  label,
  checked,
  onChange,
  bold,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (on: boolean) => void
  bold?: boolean
}) {
  return (
    <div className="flex min-h-11 items-center gap-3">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
      />
      <Label
        htmlFor={id}
        className={`flex-1 py-2 text-base leading-snug ${bold ? 'font-semibold' : 'font-normal'}`}
      >
        {label}
      </Label>
    </div>
  )
}
