import { FunnelSimpleIcon, NotebookIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ALL, FilterSelect } from '@/components/patterns/FilterSelect'
import { FilterTabs } from '@/components/patterns/FilterTabs'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import { subjectTint } from '@/components/patterns/subject-icons'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { chapters } from '@/data/chapters'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import { useHistory, type HistoryAttempt } from '@/lib/queries'
import { live } from '@/lib/supabase'
import { isMistake } from '@/lib/stats'
import type { Attempt } from '@/types/domain'

const sourceLabels: Record<Attempt['source'], string> = {
  bank: 'Bank soal',
  photo: 'Foto PR',
  stepping_stone: 'Batu loncatan',
}

/** What went wrong, in the student's words. */
const whatWentWrong = (a: Attempt) =>
  !a.found_mistake
    ? 'Belum ketemu sendiri'
    : !a.fix_correct
      ? 'Perbaikan belum tepat'
      : 'Jawaban akhir belum tepat'

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

/** PRD F-08: wrong attempts from the bank, photos and stepping stones, filtered by subject, chapter and mistake type. */
export default function BukuKesalahan() {
  const history = useHistory()
  return (
    <>
      <PageHeader title="Buku Kesalahan" />
      {history.state === 'loading' ? (
        <LoadingState />
      ) : history.state === 'error' ? (
        <LoadFailed
          title="Buku kesalahan belum bisa dimuat"
          onRetry={history.retry}
        />
      ) : (
        <Book attempts={history.data} />
      )}
    </>
  )
}

function Book({ attempts }: { attempts: HistoryAttempt[] }) {
  const [subject, setSubject] = useState(ALL)
  const [chapter, setChapter] = useState(ALL)
  const [mistake, setMistake] = useState(ALL)

  const entries = attempts
    .filter(isMistake)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  if (entries.length === 0) {
    return (
      <EmptyState
        title="Belum ada kesalahan tercatat"
        icon={NotebookIcon}
        action={
          <Button asChild variant="outline">
            <Link to="/">Mulai latihan</Link>
          </Button>
        }
      >
        Soal yang belum tepat dari latihan, foto PR, dan batu loncatan terkumpul
        di sini.
      </EmptyState>
    )
  }

  const inSubject = entries.filter(
    (a) => subject === ALL || a.subject_id === subject,
  )
  const shown = inSubject.filter(
    (a) =>
      (chapter === ALL || a.chapter_id === chapter) &&
      (mistake === ALL || a.mistake_type_id === mistake),
  )
  const subjectOptions = subjects
    .filter((s) => entries.some((a) => a.subject_id === s.id))
    .map((s) => ({ value: s.id, label: s.name }))
  const chapterOptions = chapters
    .filter((c) => inSubject.some((a) => a.chapter_id === c.id))
    .map((c) => ({ value: c.id, label: c.title }))
  const mistakeOptions = mistakeTypes
    .filter((m) => inSubject.some((a) => a.mistake_type_id === m.id))
    .map((m) => ({ value: m.id, label: m.label_id }))
  const clear = () => {
    setSubject(ALL)
    setChapter(ALL)
    setMistake(ALL)
  }

  return (
    <div className="mt-4">
      <FilterTabs
        label="Saring mapel"
        options={[{ value: ALL, label: 'Semua mapel' }, ...subjectOptions]}
        value={subject}
        onChange={(v) => {
          setSubject(v)
          setChapter(ALL)
          setMistake(ALL)
        }}
      />
      {subject !== ALL && (
        <div className="mt-3 flex gap-3">
          {chapterOptions.length > 0 && (
            <FilterSelect
              id="saring-bab"
              label="Bab"
              value={chapter}
              onChange={setChapter}
              options={chapterOptions}
            />
          )}
          <FilterSelect
            id="saring-jenis"
            label="Jenis kesalahan"
            value={mistake}
            onChange={setMistake}
            options={mistakeOptions}
          />
        </div>
      )}

      <p role="status" className="text-muted-foreground mt-4 text-sm">
        {shown.length} dari {entries.length} soal.
        {!live && ' Prototipe: dari riwayat contoh.'}
      </p>

      {shown.length === 0 ? (
        <EmptyState
          title="Tidak ada yang cocok"
          icon={FunnelSimpleIcon}
          action={
            <Button variant="outline" onClick={clear}>
              Hapus saringan
            </Button>
          }
        >
          Tidak ada soal dengan saringan ini.
        </EmptyState>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {shown.map((a) => (
            <Entry key={a.id} attempt={a} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Entry({ attempt: a }: { attempt: HistoryAttempt }) {
  const subject = subjects.find((s) => s.id === a.subject_id)
  const chapter = chapters.find((c) => c.id === a.chapter_id)
  const mistake = mistakeTypes.find((m) => m.id === a.mistake_type_id)
  const title =
    a.prompt ?? `${sourceLabels[a.source]} ${subject?.name ?? ''}`.trim()
  return (
    <li
      style={subjectTint(subject?.color)}
      className="bg-subject rounded-[20px] border p-4"
    >
      <div className="flex gap-3">
        {subject && <SubjectIcon color={subject.color} icon={subject.icon} />}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 leading-snug font-semibold">{title}</p>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {[subject?.name, chapter?.title, dateLabel(a.created_at)]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge variant="muted">{sourceLabels[a.source]}</Badge>
            <Badge variant="muted">{whatWentWrong(a)}</Badge>
            {mistake && <Badge variant="muted">{mistake.label_id}</Badge>}
          </div>
        </div>
      </div>
      {mistake && (
        <div className="mt-3 flex justify-end">
          <Button asChild size="sm">
            <Link to={`/latih/${mistake.id}`}>
              Latih ini
              <span className="sr-only">: {mistake.label_id}</span>
            </Link>
          </Button>
        </div>
      )}
    </li>
  )
}
