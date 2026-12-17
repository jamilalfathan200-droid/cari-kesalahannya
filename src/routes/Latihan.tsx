import {
  ArrowCounterClockwiseIcon,
  FlagCheckeredIcon,
  MagnifyingGlassIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { ItemPlayer } from '@/components/player/ItemPlayer'
import type { PlayResult } from '@/components/player/machine'
import { NextButton } from '@/components/patterns/NextButton'
import { EmptyState } from '@/components/patterns/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import { difficultyLabels, itemTypeLabels } from '@/lib/labels'

// shortcut: results live only in this page's state; T-21 saves each one as an attempts row.
export default function Latihan() {
  const { chapterId } = useParams()
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<PlayResult[]>([])
  const chapter = chapters.find((c) => c.id === chapterId)
  const subject = subjects.find((s) => s.id === chapter?.subject_id)

  if (!chapter || !subject) {
    return (
      <DetailLayout title="Latihan">
        <EmptyState
          title="Bab tidak ditemukan"
          icon={MagnifyingGlassIcon}
          action={
            <Button asChild variant="outline">
              <Link to="/">Kembali ke Beranda</Link>
            </Button>
          }
        >
          Alamat ini tidak cocok dengan bab mana pun.
        </EmptyState>
      </DetailLayout>
    )
  }

  // SMP disciplines live inside the IPA / IPS tile (TECH-PLAN 2.1).
  const tileKey =
    chapter.level === 'SMP' && subject.smp_group
      ? subject.smp_group.toLowerCase()
      : subject.slug
  const back = `/mapel/${tileKey}`
  const list = items
    .filter((i) => i.chapter_id === chapter.id && i.status === 'approved')
    .sort((a, b) => a.difficulty - b.difficulty)

  if (list.length === 0) {
    return (
      <DetailLayout title={chapter.title} back={back}>
        <EmptyState title="Belum ada soal di bab ini">
          Soal untuk bab ini sedang disiapkan. Coba bab lain dulu.
        </EmptyState>
      </DetailLayout>
    )
  }

  if (index >= list.length) {
    const found = results.filter((r) => r.found_mistake).length
    const fixed = results.filter((r) => r.fix_correct).length
    return (
      <DetailLayout title={chapter.title} back={back} reserveFooter>
        <div className="flex flex-col items-center pt-4 text-center">
          <span
            aria-hidden="true"
            className="bg-primary/10 text-primary grid size-12 place-items-center rounded-full"
          >
            <FlagCheckeredIcon className="size-6" />
          </span>
          <h2 className="mt-4 text-xl font-bold">Bab selesai!</h2>
          {results.length > 0 ? (
            <>
              <p className="text-muted-foreground mt-1">
                Kamu sudah mengerjakan {results.length} soal di bab ini.
              </p>
              <dl className="mt-5 grid w-full grid-cols-2 gap-2.5">
                {[
                  ['Ketemu sendiri', found],
                  ['Perbaikan betul', fixed],
                ].map(([label, n]) => (
                  <div
                    key={label}
                    className="border-border flex flex-col-reverse rounded-[20px] border p-4"
                  >
                    <dt className="text-muted-foreground text-sm">{label}</dt>
                    <dd className="text-xl font-bold">
                      {n} dari {results.length}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="text-muted-foreground mt-1">
              Soal di bab ini belum bisa dimainkan. Jenisnya dibuat di T-08.
            </p>
          )}
          <p className="text-muted-foreground mt-5 text-sm">
            Prototipe: hasil ini belum disimpan ke riwayatmu.
          </p>
          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={() => {
              setIndex(0)
              setResults([])
            }}
          >
            <ArrowCounterClockwiseIcon aria-hidden="true" />
            Ulangi bab ini
          </Button>
        </div>
        <NextButton to={back}>Pilih bab lain</NextButton>
      </DetailLayout>
    )
  }

  const item = list[index]
  const mistake = mistakeTypes.find((m) => m.id === item.mistake_type_id)
  return (
    <DetailLayout title={chapter.title} back={back} reserveFooter>
      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="mr-auto text-sm font-semibold">
            Soal {index + 1} dari {list.length}
          </p>
          <Badge variant="muted">{itemTypeLabels[item.item_type]}</Badge>
          <Badge variant="muted">{difficultyLabels[item.difficulty]}</Badge>
        </div>
        <Progress
          aria-hidden="true"
          value={(index / list.length) * 100}
          className="mt-2"
        />
      </div>
      <ItemPlayer
        key={`${item.id}-${index}`}
        item={item}
        subject={subject.slug}
        mistake={mistake}
        stairsTo="/tangga/demo"
        nextLabel={
          index + 1 < list.length ? 'Soal berikutnya' : 'Selesai bab ini'
        }
        onDone={(r) => setResults((rs) => [...rs, r])}
        onNext={() => {
          setIndex((i) => i + 1)
          window.scrollTo(0, 0)
        }}
      />
    </DetailLayout>
  )
}
