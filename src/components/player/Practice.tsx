import {
  ArrowCounterClockwiseIcon,
  FlagCheckeredIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { NextButton } from '@/components/patterns/NextButton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Progress } from '@/components/ui/progress'
import { mistakeTypes } from '@/data/mistake-types'
import { difficultyLabels, itemTypeLabels } from '@/lib/labels'
import { saveAttempt, type AttemptInput } from '@/lib/queries'
import { live } from '@/lib/supabase'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { Sound } from '@/components/patterns/Sound'
import type { Item, Subject } from '@/types/domain'
import { ItemPlayer } from './ItemPlayer'
import type { PlayResult } from './machine'

type PracticeProps = {
  title: string
  back: string
  /** Forward button on the end screen, e.g. "Pilih bab lain". */
  backLabel: string
  /** "bab" or "latihan": used in "Selesai bab ini", "Ulangi latihan ini". */
  name: string
  list: Item[]
  subject: Subject
}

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
  subject,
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
  // Results that failed to save, kept in memory for "Coba simpan lagi" (T-21).
  const [unsaved, setUnsaved] = useState<AttemptInput[]>([])
  const [retrying, setRetrying] = useState(false)

  async function save(attempts: AttemptInput[]) {
    const failed: AttemptInput[] = []
    for (const a of attempts) await saveAttempt(a).catch(() => failed.push(a))
    return failed
  }

  function finish(item: Item, r: PlayResult) {
    setResults((rs) => [...rs, r])
    const attempt: AttemptInput = {
      ...r,
      item_id: item.id,
      subject_id: subject.id,
      chapter_id: item.chapter_id,
      mistake_type_id: item.mistake_type_id,
    }
    void save([attempt]).then((failed) => {
      if (failed.length > 0) setUnsaved((u) => [...u, ...failed])
    })
  }

  async function retryUnsaved() {
    setRetrying(true)
    const failed = await save(unsaved)
    setUnsaved(failed)
    setRetrying(false)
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
                className="border-border flex flex-col-reverse rounded-[20px] border p-4"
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
          {unsaved.length > 0 && (
            <div
              role="alert"
              className="bg-destructive-soft mt-5 w-full rounded-[14px] p-4 text-left"
            >
              <p className="font-medium">
                {unsaved.length} hasil belum tersimpan ke riwayatmu.
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                Periksa internetmu, lalu coba lagi.
              </p>
              <Button
                className="mt-3 w-full"
                onClick={() => void retryUnsaved()}
                disabled={retrying}
              >
                {retrying ? <Dots>Menyimpan</Dots> : 'Coba simpan lagi'}
              </Button>
            </div>
          )}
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
      </DetailLayout>
    )
  }

  const item = list[index]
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
