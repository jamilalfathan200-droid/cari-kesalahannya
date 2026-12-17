import { GearSixIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { HeaderCard } from '@/components/patterns/HeaderCard'
import { ListCard } from '@/components/patterns/ListCard'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import { chapters } from '@/data/chapters'
import { subjects } from '@/data/subjects'
import { gradeLabel } from '@/lib/labels'
import { usePrototype } from '@/lib/prototype'
import { summarizeAttempts } from '@/lib/stats'

export default function Beranda() {
  const { profile } = usePrototype()
  // shortcut: no attempts are saved before T-21, so the card shows a new student.
  const stats = summarizeAttempts([])
  // Placeholder list; T-05 replaces it with tiles filtered by visibility rules.
  const list = subjects.filter((s) => s.levels.includes(profile.level))

  return (
    <>
      <h1 className="sr-only">Beranda</h1>
      <HeaderCard
        nickname={profile.nickname}
        subtitle={gradeLabel(profile)}
        stats={stats}
        action={
          <Link
            to="/pengaturan"
            aria-label="Pengaturan"
            className="bg-primary-foreground/15 hover:bg-primary-foreground/25 focus-visible:ring-primary-foreground grid size-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-[3px]"
          >
            <GearSixIcon aria-hidden="true" className="size-6" />
          </Link>
        }
      />
      <h2 className="mt-8 text-xl leading-snug font-bold">
        Ayo cari kesalahannya
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Sementara semua mapel {profile.level} tampil di sini. Kotak mapel sesuai
        kelas dan pilihanmu dibuat di T-05.
      </p>
      <ul className="mt-4 space-y-3">
        {list.map((s) => {
          const count = chapters.filter(
            (c) => c.subject_id === s.id && c.grade === profile.grade,
          ).length
          return (
            <li key={s.id}>
              <ListCard
                to={`/mapel/${s.slug}`}
                title={s.name}
                subtitle={`${count} bab untuk kelas ${profile.grade}`}
                leading={<SubjectIcon color={s.color} icon={s.icon} />}
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}
