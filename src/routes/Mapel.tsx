import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ListCard } from '@/components/patterns/ListCard'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import { EmptyState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'
import { usePrototype } from '@/lib/prototype'

// Placeholder chapter list. T-05 adds progress bars and the IPA/IPS tiles.
export default function Mapel() {
  const { slug } = useParams()
  const { profile } = usePrototype()
  const subject = subjects.find((s) => s.slug === slug)

  if (!subject) {
    return (
      <>
        <PageHeader title="Mapel" back="/" />
        <EmptyState
          title="Mapel tidak ditemukan"
          icon={MagnifyingGlassIcon}
          action={
            <Button asChild variant="outline">
              <Link to="/">Kembali ke Beranda</Link>
            </Button>
          }
        >
          Alamat ini tidak cocok dengan mapel mana pun.
        </EmptyState>
      </>
    )
  }

  const list = chapters.filter(
    (c) => c.subject_id === subject.id && c.grade === profile.grade,
  )

  return (
    <>
      <PageHeader title={subject.name} back="/" />
      {list.length === 0 ? (
        <EmptyState title={`Belum ada bab untuk kelas ${profile.grade}`}>
          {subject.name} di prototipe ini belum punya bab untuk kelasmu.
        </EmptyState>
      ) : (
        <ul className="mt-5 space-y-3">
          {list.map((c) => {
            const count = items.filter(
              (i) => i.chapter_id === c.id && i.status === 'approved',
            ).length
            return (
              <li key={c.id}>
                <ListCard
                  to={`/latihan/${c.id}`}
                  title={c.title}
                  leading={
                    <SubjectIcon color={subject.color} icon={subject.icon} />
                  }
                  chips={[
                    `Kelas ${c.grade}`,
                    count ? `${count} soal contoh` : 'Belum ada soal',
                  ]}
                />
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
