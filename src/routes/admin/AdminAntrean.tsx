import { FunnelSimpleIcon, ListChecksIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AiBadge } from '@/components/patterns/ai'
import { ALL, FilterSelect } from '@/components/patterns/FilterSelect'
import { FilterTabs } from '@/components/patterns/FilterTabs'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { chapters } from '@/data/chapters'
import { subjects } from '@/data/subjects'
import {
  difficultyLabels,
  itemStatusLabels,
  itemTypeLabels,
} from '@/lib/labels'
import { ADMIN_LIST_LIMIT, useAdminCounts, useAdminItems } from '@/lib/queries'
import { live } from '@/lib/supabase'
import type { Item } from '@/types/domain'

type Status = Item['status']
type StatusFilter = Status | 'all'

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: 'draft', label: 'Draf' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'all', label: 'Semua' },
]

const toNewItem = (
  <Button asChild>
    <Link to="/admin/soal/baru">Buat soal baru</Link>
  </Button>
)

/** PRD F-09: the admin reviews drafts before students see them. */
export default function AdminAntrean() {
  const counts = useAdminCounts()
  return (
    <>
      <h2 className="sr-only">Antrean soal</h2>
      {counts.state === 'loading' ? (
        <LoadingState label="Memuat antrean..." />
      ) : counts.state === 'error' ? (
        <LoadFailed title="Antrean gagal dimuat" onRetry={counts.retry} />
      ) : Object.values(counts.data).every((n) => n === 0) ? (
        <EmptyState
          title="Belum ada soal"
          icon={ListChecksIcon}
          action={toNewItem}
        >
          Bank soal masih kosong. Buat soal pertama, atau buat draf dengan AI
          setelah AI tersambung.
        </EmptyState>
      ) : (
        <Queue counts={counts.data} />
      )}
    </>
  )
}

function Queue({ counts }: { counts: Record<Status, number> }) {
  // The item page sends back what was decided there.
  const { state } = useLocation()
  const [message, setMessage] = useState(
    (state as { message?: string } | null)?.message ?? '',
  )
  const [status, setStatus] = useState<StatusFilter>('draft')
  const [subject, setSubject] = useState(ALL)
  const [chapter, setChapter] = useState(ALL)
  const countOf = (s: StatusFilter) =>
    s === 'all' ? counts.draft + counts.approved + counts.rejected : counts[s]

  return (
    <div>
      <FilterTabs
        label="Saring status"
        options={statusTabs.map((t) => ({
          value: t.value,
          label: `${t.label} (${countOf(t.value).toLocaleString('id-ID')})`,
        }))}
        value={status}
        onChange={(s) => {
          setStatus(s)
          setMessage('')
        }}
      />
      <div className="mt-3 flex flex-col gap-3">
        <FilterSelect
          id="saring-mapel"
          label="Mapel"
          value={subject}
          onChange={(s) => {
            setSubject(s)
            setChapter(ALL)
          }}
          options={subjects.map((s) => ({ value: s.id, label: s.name }))}
        />
        {subject !== ALL && (
          <FilterSelect
            id="saring-bab"
            label="Bab"
            value={chapter}
            onChange={setChapter}
            options={chapters
              .filter((c) => c.subject_id === subject)
              .map((c) => ({
                value: c.id,
                label: `${c.level} ${c.grade} · ${c.title}`,
              }))}
          />
        )}
      </div>
      {message && (
        <p role="status" className="mt-4 text-sm">
          {message}
        </p>
      )}
      <QueueList
        status={status}
        subject={subject}
        chapter={chapter}
        showAll={() => {
          setStatus('all')
          setSubject(ALL)
          setChapter(ALL)
        }}
      />
    </div>
  )
}

function QueueList({
  status,
  subject,
  chapter,
  showAll,
}: {
  status: StatusFilter
  subject: string
  chapter: string
  showAll: () => void
}) {
  const items = useAdminItems({
    status: status === 'all' ? null : status,
    subjectId: subject === ALL ? null : subject,
    chapterId: chapter === ALL ? null : chapter,
  })
  if (items.state === 'loading') return <LoadingState label="Memuat soal..." />
  if (items.state === 'error')
    return <LoadFailed title="Soal gagal dimuat" onRetry={items.retry} />
  const shown = items.data
  if (shown.length === 0)
    return (
      <EmptyState
        title="Tidak ada soal di sini"
        icon={FunnelSimpleIcon}
        action={
          status === 'draft' ? (
            toNewItem
          ) : (
            <Button variant="outline" onClick={showAll}>
              Lihat semua soal
            </Button>
          )
        }
      >
        {status === 'draft'
          ? 'Semua draf sudah diperiksa.'
          : 'Tidak ada soal dengan saringan ini.'}
      </EmptyState>
    )
  return (
    <>
      <p role="status" className="text-muted-foreground mt-4 text-sm">
        {shown.length < ADMIN_LIST_LIMIT
          ? `${shown.length} soal.`
          : `${ADMIN_LIST_LIMIT} soal terbaru. Pilih mapel dan bab untuk melihat yang lain.`}
        {!live && ' Prototipe: dari soal contoh.'}
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {shown.map((i) => (
          <QueueCard key={i.id} item={i} status={i.status} />
        ))}
      </ul>
    </>
  )
}

function QueueCard({ item: i, status }: { item: Item; status: Status }) {
  const chapter = chapters.find((c) => c.id === i.chapter_id)
  const subject = subjects.find((s) => s.id === chapter?.subject_id)
  return (
    <li className="bg-card rounded-[20px] border p-4">
      <div className="flex gap-3">
        {subject && <SubjectIcon color={subject.color} icon={subject.icon} />}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 leading-snug font-semibold">{i.prompt}</p>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {[
              subject?.name,
              chapter && `${chapter.level} ${chapter.grade}`,
              chapter?.title,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge variant={status === 'draft' ? 'default' : 'muted'}>
              {itemStatusLabels[status]}
            </Badge>
            <Badge variant="muted">{itemTypeLabels[i.item_type]}</Badge>
            <Badge variant="muted">{difficultyLabels[i.difficulty]}</Badge>
            {i.created_by === 'ai' ? (
              <AiBadge />
            ) : (
              <Badge variant="muted">Dibuat admin</Badge>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        {/* Approving happens on the item page, after the preview. */}
        <Button
          asChild
          variant={status === 'draft' ? 'default' : 'outline'}
          size="sm"
        >
          <Link to={`/admin/soal/${i.id}`}>
            {status === 'draft' ? 'Periksa' : 'Ubah'}
            <span className="sr-only">: {i.prompt}</span>
          </Link>
        </Button>
      </div>
    </li>
  )
}
