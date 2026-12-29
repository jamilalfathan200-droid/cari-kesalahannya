import { FlagCheckeredIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { AiBadge, ReportButton } from '@/components/patterns/ai'
import { NextButton } from '@/components/patterns/NextButton'
import {
  EmptyState,
  ErrorState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { ItemPlayer } from '@/components/player/ItemPlayer'
import type { PlayResult } from '@/components/player/machine'
import { Button } from '@/components/ui/button'
import { fakeStairs } from '@/data/fake-ai'
import { CoretanCheer } from '@/components/patterns/Coretan'
import { Sound } from '@/components/patterns/Sound'
import { subjects } from '@/data/subjects'
import {
  AiError,
  saveStairsProgress,
  startStairs,
  useStairs,
  type ReportRef,
} from '@/lib/ai'
import { saveAttempts } from '@/lib/queries'
import { live } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import type { PlayableItem, SubjectSlug } from '@/types/domain'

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

function NotFoundStairs() {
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

export default function Tangga() {
  const { setId = '' } = useParams()
  const [params] = useSearchParams()
  const kembali = insidePath(params.get('kembali'))
  if (!live) return <SampleStairs setId={setId} kembali={kembali} />
  if (setId === 'baru') return <MakeStairs back={kembali ?? '/'} />
  return <LiveStairs id={setId} back={kembali ?? '/'} />
}

function SampleStairs({
  setId,
  kembali,
}: {
  setId: string
  kembali: string | null
}) {
  const found = fakeStairs(setId)
  if (!found) return <NotFoundStairs />
  const { set, borrowed } = found
  return (
    <Climb
      steps={set.steps}
      subject={set.subject}
      back={kembali ?? set.origin}
      note={
        borrowed
          ? 'Prototipe: ini contoh batu loncatan Matematika. Nanti AI membuat anak tangga sesuai soalmu.'
          : 'Prototipe: anak tangga ini contoh, belum dibuat AI dari soalmu.'
      }
    />
  )
}

// One request per problem, even when React runs the effect twice.
const making = new Map<string, Promise<string>>()

/** /tangga/baru?foto=<session> or ?soal=<item>: asks the AI, then moves to the new set. */
function MakeStairs({ back }: { back: string }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const photo = params.get('foto')
  const item = params.get('soal')
  const key = photo ? `foto:${photo}` : item ? `soal:${item}` : null

  useEffect(() => {
    if (!key) return
    let request = making.get(key)
    if (!request) {
      request = startStairs(photo ? { photo } : { item: item! })
      making.set(key, request)
      void request.finally(() => making.delete(key)).catch(() => {})
    }
    let active = true
    request.then(
      (id) => {
        if (active)
          navigate(`/tangga/${id}?kembali=${encodeURIComponent(back)}`, {
            replace: true,
          })
      },
      (e: unknown) => {
        if (active)
          setError(
            e instanceof AiError
              ? e.message
              : 'Belum tersambung. Periksa internetmu, lalu coba lagi.',
          )
      },
    )
    return () => {
      active = false
    }
  }, [key, photo, item, back, navigate])

  if (!key) return <NotFoundStairs />
  return (
    <DetailLayout title="Batu loncatan" back={back}>
      {error ? (
        <ErrorState
          title="Anak tangga belum siap"
          action={
            <Button asChild>
              <Link to={back}>Kembali ke soal awal</Link>
            </Button>
          }
        >
          {error}
        </ErrorState>
      ) : (
        <LoadingState label="Menyiapkan anak tangga untukmu..." />
      )}
    </DetailLayout>
  )
}

function LiveStairs({ id, back }: { id: string; back: string }) {
  const set = useStairs(id)
  if (set.state === 'loading') {
    return (
      <DetailLayout title="Batu loncatan" back={back}>
        <LoadingState />
      </DetailLayout>
    )
  }
  if (set.state === 'error') {
    return (
      <DetailLayout title="Batu loncatan" back={back}>
        <LoadFailed
          title="Batu loncatan belum bisa dimuat"
          onRetry={set.retry}
        />
      </DetailLayout>
    )
  }
  const stairs = set.data
  const subject = subjects.find((s) => s.id === stairs?.subject_id)
  if (!stairs || !subject) return <NotFoundStairs />
  const last = stairs.steps.length
  return (
    <Climb
      steps={stairs.steps}
      subject={subject.slug}
      back={back}
      // A finished set starts again from the first step.
      start={stairs.completed ? 0 : Math.min(stairs.current_step, last - 1)}
      report={{ table: 'stepping_stone_sets', id: stairs.id }}
      onResult={(i, r) =>
        saveAttempts([
          {
            ...r,
            item_id: null,
            subject_id: subject.id,
            chapter_id: null,
            mistake_type_id: stairs.steps[i].mistake_type_id,
            stepping_stone_set_id: stairs.id,
          },
        ]).catch(() => {})
      }
      onMove={(i) =>
        void saveStairsProgress(stairs.id, Math.min(i, last - 1), i >= last)
      }
    />
  )
}

/** The climb: one step per screen, the same step again when it was not found alone, then back to the original problem. */
function Climb({
  steps,
  subject,
  back,
  note,
  start = 0,
  report,
  onResult,
  onMove,
}: {
  steps: PlayableItem[]
  subject: SubjectSlug
  back: string
  note?: string
  start?: number
  report?: ReportRef
  onResult?: (index: number, r: PlayResult) => void
  onMove?: (index: number) => void
}) {
  const [index, setIndex] = useState(start)
  const [run, setRun] = useState(0)
  const [last, setLast] = useState<PlayResult | null>(null)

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
            <ReportButton key={index} what="anak tangga ini" target={report} />
          </span>
        </div>
        {note && <p className="text-muted-foreground text-sm">{note}</p>}
      </div>
      <ItemPlayer
        key={`${index}-${run}`}
        item={steps[index]}
        subject={subject}
        maxWrong={2}
        rung
        nextLabel={
          retry
            ? 'Coba lagi anak tangga ini'
            : index + 1 < steps.length
              ? 'Naik ke anak tangga berikutnya'
              : 'Selesai naik tangga'
        }
        onDone={(r) => {
          setLast(r)
          onResult?.(index, r)
        }}
        onNext={() => {
          if (retry) setRun((r) => r + 1)
          else {
            setIndex(index + 1)
            onMove?.(index + 1)
          }
          setLast(null)
          window.scrollTo(0, 0)
        }}
      />
    </DetailLayout>
  )
}
