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
import { statusOf, useAdminItems } from '@/data/admin'
import { chapters } from '@/data/chapters'
import { subjects } from '@/data/subjects'
import {
  difficultyLabels,
  itemStatusLabels,
  itemTypeLabels,
} from '@/lib/labels'
import { retryPrototype } from '@/lib/prototype'
import type { Item } from '@/types/domain'

type Status = Item['status']
type StatusFilter = Status | 'all'

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: 'draft', label: 'Draf' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'all', label: 'Semua' },
]

const subjectOf = (i: Item) =>
  chapters.find((c) => c.id === i.chapter_id)?.subject_id

const toNewItem = (
  <Button asChild>
    <Link to="/admin/soal/baru">Buat soal baru</Link>
  </Button>
)

/** PRD F-09: the admin reviews drafts before students see them. */
export default function AdminAntrean() {
  const data = useAdminItems()
  return (
    <>
      <h2 className="sr-only">Antrean soal</h2>
      {data.state === 'loading' ? (
        <LoadingState label="Memuat antrean..." />
      ) : data.state === 'error' ? (
        <LoadFailed title="Antrean gagal dimuat" onRetry={retryPrototype} />
      ) : data.rows.length === 0 ? (
        <EmptyState
          title="Belum ada soal"
          icon={ListChecksIcon}
          action={toNewItem}
        >
          Bank soal masih kosong. Buat soal pertama, atau buat draf dengan AI
          setelah AI tersambung.
        </EmptyState>
      ) : (
        <Queue rows={data.rows} />
      )}
    </>
  )
}

function Queue({ rows }: { rows: Item[] }) {
  // The item page sends back what was decided there.
  const { state } = useLocation()
  const [message, setMessage] = useState(
    (state as { message?: string } | null)?.message ?? '',
  )
  const [status, setStatus] = useState<StatusFilter>('draft')
  const [subject, setSubject] = useState(ALL)

  const shown = rows
    .filter((i) => status === 'all' || statusOf(i) === status)
    .filter((i) => subject === ALL || subjectOf(i) === subject)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
  const counts = (s: StatusFilter) =>
    rows.filter((i) => s === 'all' || statusOf(i) === s).length

  return (
    <div>
      <FilterTabs
        label="Saring status"
        options={statusTabs.map((t) => ({
          value: t.value,
          label: `${t.label} (${counts(t.value)})`,
        }))}
        value={status}
        onChange={(s) => {
          setStatus(s)
          setMessage('')
        }}
      />
      <div className="mt-3">
        <FilterSelect
          id="saring-mapel"
          label="Mapel"
          value={subject}
          onChange={setSubject}
          options={subjects.map((s) => ({ value: s.id, label: s.name }))}
        />
      </div>

      <p role="status" className="mt-4 text-sm">
        {message || (
          <span className="text-muted-foreground">
            {shown.length} soal. Prototipe: dari soal contoh.
          </span>
        )}
      </p>

      {shown.length === 0 ? (
        <EmptyState
          title="Tidak ada soal di sini"
          icon={FunnelSimpleIcon}
          action={
            status === 'draft' ? (
              toNewItem
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setStatus('all')
                  setSubject(ALL)
                }}
              >
                Lihat semua soal
              </Button>
            )
          }
        >
          {status === 'draft'
            ? 'Semua draf sudah diperiksa.'
            : 'Tidak ada soal dengan saringan ini.'}
        </EmptyState>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {shown.map((i) => (
            <QueueCard key={i.id} item={i} status={statusOf(i)} />
          ))}
        </ul>
      )}
    </div>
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
