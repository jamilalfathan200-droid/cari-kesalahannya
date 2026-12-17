import { FlagCheckeredIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { AiBadge, ReportButton } from '@/components/patterns/ai'
import { NextButton } from '@/components/patterns/NextButton'
import { EmptyState } from '@/components/patterns/states'
import { ItemPlayer } from '@/components/player/ItemPlayer'
import type { PlayResult } from '@/components/player/machine'
import { Button } from '@/components/ui/button'
import { fakeStairs } from '@/data/fake-ai'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { Sound } from '@/components/patterns/Sound'
import { cn } from '@/lib/utils'

/** Only paths inside the app, so the link cannot send students elsewhere. */
const insidePath = (p: string | null) =>
  p && p.startsWith('/') && !p.startsWith('//') && !p.startsWith('/\\')
    ? p
    : null

// Rising blocks, one per step plus the original problem (2-4 steps, TECH-PLAN §6).
const heights = ['h-3', 'h-6', 'h-9', 'h-12', 'h-15']

function Staircase({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="text-sm font-semibold">
        Anak tangga {current + 1} dari {total}
      </p>
      <ol aria-hidden="true" className="mt-2 flex items-end gap-1.5">
        {Array.from({ length: total + 1 }, (_, i) => (
          <li
            key={i}
            className={cn(
              'flex-1 rounded-md',
              heights[i] ?? heights[heights.length - 1],
              i <= current ? 'bg-primary' : 'bg-primary/20',
              i === current && 'ring-primary/30 ring-4',
            )}
          />
        ))}
      </ol>
      <div className="text-muted-foreground mt-1.5 flex justify-between text-sm">
        <span>Mulai</span>
        <span>Soal asli</span>
      </div>
    </div>
  )
}

// shortcut: progress lives in this page's state; T-29 saves current_step and attempts.
export default function Tangga() {
  const { setId } = useParams()
  const [params] = useSearchParams()
  const [index, setIndex] = useState(0)
  const [run, setRun] = useState(0)
  const [last, setLast] = useState<PlayResult | null>(null)
  const found = fakeStairs(setId)

  if (!found) {
    return (
      <DetailLayout title="Batu loncatan">
        <EmptyState
          title="Batu loncatan tidak ditemukan"
          icon={MagnifyingGlassIcon}
          action={
            <Button asChild variant="outline">
              <Link to="/">Ke Beranda</Link>
            </Button>
          }
        >
          Alamat ini tidak cocok dengan batu loncatan mana pun.
        </EmptyState>
      </DetailLayout>
    )
  }

  const { set, borrowed } = found
  const back = insidePath(params.get('kembali')) ?? set.origin
  const steps = set.steps

  if (index >= steps.length) {
    return (
      <DetailLayout title="Batu loncatan" back={back} reserveFooter>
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
          <p className="text-muted-foreground mt-4">
            Kamu sudah naik semua anak tangga.
          </p>
          <h2 className="mt-1 text-xl font-bold">
            Sekarang coba lagi soal awalmu!
          </h2>
          <p className="text-muted-foreground mt-1">
            Pakai yang baru kamu latih untuk memperbaikinya.
          </p>
        </div>
        <NextButton to={back}>Kembali ke soal awal</NextButton>
      </DetailLayout>
    )
  }

  // Not found on their own: the explanation was shown, now the same step again.
  const retry = last !== null && !last.found_mistake
  return (
    <DetailLayout title="Batu loncatan" back={back} reserveFooter>
      <div className="mb-5">
        <Staircase current={index} total={steps.length} />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AiBadge />
          <span className="ml-auto">
            <ReportButton key={index} what="anak tangga ini" />
          </span>
        </div>
        <p className="text-muted-foreground text-sm">
          {borrowed
            ? 'Prototipe: ini contoh batu loncatan Matematika. Nanti AI membuat anak tangga sesuai soalmu.'
            : 'Prototipe: anak tangga ini contoh, belum dibuat AI dari soalmu.'}
        </p>
      </div>
      <ItemPlayer
        key={`${index}-${run}`}
        item={steps[index]}
        subject={set.subject}
        maxWrong={2}
        nextLabel={
          retry
            ? 'Coba lagi anak tangga ini'
            : index + 1 < steps.length
              ? 'Naik ke anak tangga berikutnya'
              : 'Selesai naik tangga'
        }
        onDone={setLast}
        onNext={() => {
          if (retry) setRun((r) => r + 1)
          else setIndex((i) => i + 1)
          setLast(null)
          window.scrollTo(0, 0)
        }}
      />
    </DetailLayout>
  )
}
