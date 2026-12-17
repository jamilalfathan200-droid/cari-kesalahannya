import { CameraIcon, GearSixIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Banner } from '@/components/patterns/Banner'
import { HeaderCard } from '@/components/patterns/HeaderCard'
import { SubjectTile } from '@/components/patterns/SubjectTile'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'
import { greeting } from '@/lib/greeting'
import { gradeLabel } from '@/lib/labels'
import { useProfile } from '@/lib/prototype'
import { summarizeAttempts } from '@/lib/stats'
import { countApproved, visibleSubjectTiles } from '@/lib/visibility'

const approved = countApproved(items)

export default function Beranda() {
  const profile = useProfile()
  // shortcut: no attempts are saved before T-21, so the card shows a new student.
  const stats = summarizeAttempts([])
  const tiles = visibleSubjectTiles(profile, subjects, chapters, approved)

  return (
    <>
      <h1 className="sr-only">Beranda</h1>
      <HeaderCard
        nickname={profile.nickname}
        greeting={greeting()}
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

      <section aria-labelledby="mapel" className="mt-8">
        <h2 id="mapel" className="text-xl leading-snug font-bold">
          Ayo cari kesalahannya
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <li key={t.key}>
              <SubjectTile tile={t} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6">
        <Banner
          to="/foto"
          title="Foto PR-ku"
          text="Potret PR-mu, lalu dapat petunjuk tanpa langsung diberi jawaban."
          icon={CameraIcon}
        />
      </div>

      {/* T-10 fills this with the top 3 mistake types per subject. */}
      <section
        aria-labelledby="kesalahan"
        className="bg-card mt-6 rounded-[20px] border p-5"
      >
        <h2 id="kesalahan" className="text-lg leading-snug font-semibold">
          Kesalahan yang sering kamu lewatkan
        </h2>
        <p className="text-muted-foreground mt-1">
          Belum ada data. Yuk mulai latihan!
        </p>
      </section>
    </>
  )
}
