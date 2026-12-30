import {
  ArrowCounterClockwiseIcon,
  FlagCheckeredIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { NewBadge } from '@/components/patterns/NewBadge'
import { NextButton } from '@/components/patterns/NextButton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { chapters } from '@/data/chapters'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import { difficultyLabels, itemTypeLabels } from '@/lib/labels'
import { live } from '@/lib/supabase'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { Sound } from '@/components/patterns/Sound'
import type { Item, Subject } from '@/types/domain'
import { ItemPlayer } from './ItemPlayer'
import type { PlayResult } from './machine'
import { UnsavedNote } from './UnsavedNote'
import { useSaveAttempts } from './useSaveAttempts'

type PracticeProps = {
  title: string
  back: string
  /** Forward button on the end screen, e.g. "Pilih bab lain". */
  backLabel: string
  /** "bab", "latihan" or "ulangan": used in "Selesai bab ini", "Ulangi latihan ini". */
  name: string
  list: Item[]
}

/** A run can mix subjects (Ulangan Pintar), so each question brings its own. */
const subjectOf = (item: Item) =>
  subjects.find(
    (s) => s.id === chapters.find((c) => c.id === item.chapter_id)?.subject_id,
  )!

function stairsFor(item: Item, subject: Subject, back: string) {
  const kembali = `kembali=${encodeURIComponent(back)}`
  return live
    ? `/tangga/baru?soal=${item.id}&${kembali}`
    : `/tangga/contoh-${subject.slug}?${kembali}`
}

/** A run of bank items, one per screen, then an end screen. Latihan (one chapter) and "Latih ini" (one mistake type). */
export function Practice({
  title,
  back,
  backLabel,
  name,
  list: initialList,
}: PracticeProps) {
  const { pathname } = useLocation()
  // Frozen at the start: saving refreshes the history, which must not reorder a run.
  const [list] = useState(initialList)
  const [params] = useSearchParams()
  // Back from the staircase: ?soal= opens the item the student climbed from.
  const [index, setIndex] = useState(() =>
    Math.max(
      list.findIndex((i) => i.id === params.get('soal')),
      0,
    ),
  )
  const [results, setResults] = useState<PlayResult[]>([])
  const saving = useSaveAttempts()

  function finish(item: Item, r: PlayResult) {
    setResults((rs) => [...rs, r])
    saving.save([
      {
        ...r,
        item_id: item.id,
        subject_id: subjectOf(item).id,
        chapter_id: item.chapter_id,
        mistake_type_id: item.mistake_type_id,
      },
    ])
  }

  if (index >= list.length) {
    const found = results.filter((r) => r.found_mistake).length
    const fixed = results.filter((r) => r.fix_correct).length
    const Name = name.charAt(0).toUpperCase() + name.slice(1)
    return (
      <DetailLayout title={title} back={back} reserveFooter>
        <div className="flex flex-col items-center pt-4 text-center">
          <Sound cue="done" />
          <CoretanCheer>
            <span
              aria-hidden="true"
              className="bg-primary/10 text-primary grid size-12 place-items-center rounded-full"
            >
              <FlagCheckeredIcon className="size-6" />
            </span>
          </CoretanCheer>
          <h2 className="mt-4 text-xl font-bold">{Name} selesai!</h2>
          <p className="text-muted-foreground mt-1">
            Kamu sudah mengerjakan {results.length} soal di {name} ini.
          </p>
          <dl className="mt-5 grid w-full grid-cols-2 gap-2.5">
            {[
              ['Ketemu sendiri', found],
              ['Perbaikan betul', fixed],
            ].map(([label, n]) => (
              <div
                key={label}
                className="border-border bg-card flex flex-col-reverse rounded-[20px] border p-4"
              >
                <dt className="text-muted-foreground text-sm">{label}</dt>
                <dd className="text-xl font-bold">
                  {n} dari {results.length}
                </dd>
              </div>
            ))}
          </dl>
          {!live && (
            <p className="text-muted-foreground mt-5 text-sm">
              Prototipe: hasil ini belum disimpan ke riwayatmu.
            </p>
          )}
          <UnsavedNote saving={saving} />
          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={() => {
              setIndex(0)
              setResults([])
            }}
          >
            <ArrowCounterClockwiseIcon aria-hidden="true" />
            Ulangi {name} ini
          </Button>
        </div>
        <NextButton to={back}>{backLabel}</NextButton>
        <NewBadge />
      </DetailLayout>
    )
  }

  const item = list[index]
  const subject = subjectOf(item)
  const mistake = mistakeTypes.find((m) => m.id === item.mistake_type_id)
  return (
    <DetailLayout title={title} back={back} reserveFooter>
      <div className="mb-5">
        <div className="flex items-start justify-between gap-2">
          <p className="shrink-0 text-sm font-semibold">
            Soal {index + 1} dari {list.length}
          </p>
          <div className="flex flex-wrap justify-end gap-1.5">
            <Badge variant="muted">{itemTypeLabels[item.item_type]}</Badge>
            <Badge variant="muted">{difficultyLabels[item.difficulty]}</Badge>
          </div>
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
        stairsTo={stairsFor(item, subject, `${pathname}?soal=${item.id}`)}
        nextLabel={
          index + 1 < list.length ? 'Soal berikutnya' : `Selesai ${name} ini`
        }
        onDone={(r) => finish(item, r)}
        onNext={() => {
          setIndex((i) => i + 1)
          window.scrollTo(0, 0)
        }}
      />
    </DetailLayout>
  )
}
