import { MagnifyingGlassIcon, WarningIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { CardDeck } from '@/components/materi/CardDeck'
import { NextButton } from '@/components/patterns/NextButton'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { MathText } from '@/components/player/MathText'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { chapters } from '@/data/chapters'
import { loadSummary, type Summary } from '@/data/materi'
import { subjects } from '@/data/subjects'
import { cardsFor } from '@/lib/cards'
import { useChapterItems, useQuery } from '@/lib/queries'
import type { Chapter } from '@/types/domain'

/** PRD F-21: read the core of a chapter, then test your memory with cards. */
export default function Materi() {
  const { chapterId } = useParams()
  const chapter = chapters.find((c) => c.id === chapterId)
  if (!chapter) {
    return (
      <DetailLayout title="Rangkuman">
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
  return <ChapterSummary key={chapter.id} chapter={chapter} />
}

function ChapterSummary({ chapter }: { chapter: Chapter }) {
  const summary = useQuery(`materi:${chapter.id}`, () => loadSummary(chapter))
  const items = useChapterItems(chapter.id)
  const list = items.state === 'ready' ? items.data : null
  const text = summary.state === 'ready' ? summary.data : null
  const cards = useMemo(() => cardsFor(text, list ?? []), [text, list])

  const subject = subjects.find((s) => s.id === chapter.subject_id)!
  const back = `/mapel/${
    chapter.level === 'SMP' && subject.smp_group
      ? subject.smp_group.toLowerCase()
      : subject.slug
  }`

  if (!text) {
    return (
      <DetailLayout title={chapter.title} back={back}>
        {summary.state === 'loading' ? (
          <LoadingState />
        ) : summary.state === 'error' ? (
          <LoadFailed
            title="Rangkuman belum bisa dimuat"
            onRetry={summary.retry}
          />
        ) : (
          <EmptyState title="Rangkuman bab ini belum ada">
            Kamu tetap bisa mengerjakan soalnya.
          </EmptyState>
        )}
      </DetailLayout>
    )
  }

  return (
    <DetailLayout
      title={chapter.title}
      back={back}
      footer={
        <NextButton to={`/latihan/${chapter.id}`}>Latihan bab ini</NextButton>
      }
    >
      <Tabs defaultValue="rangkuman">
        <TabsList aria-label="Isi bab">
          <TabsTrigger value="rangkuman">Rangkuman</TabsTrigger>
          <TabsTrigger value="kartu">Kartu hafalan</TabsTrigger>
        </TabsList>
        <TabsContent value="rangkuman">
          <Reading summary={text} />
        </TabsContent>
        <TabsContent value="kartu" className="pt-2">
          {items.state === 'loading' ? (
            <LoadingState />
          ) : items.state === 'error' ? (
            <LoadFailed title="Kartu belum bisa dimuat" onRetry={items.retry} />
          ) : (
            <CardDeck cards={cards} />
          )}
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}

function Reading({ summary }: { summary: Summary }) {
  return (
    <div className="flex flex-col gap-7 pt-2 break-words">
      <section aria-labelledby="inti">
        <h2 id="inti" className="text-lg font-semibold">
          Inti materi
        </h2>
        <ul className="marker:text-primary mt-2 flex list-disc flex-col gap-2 pl-5">
          {summary.points.map((p) => (
            <li key={p}>
              <MathText text={p} />
            </li>
          ))}
        </ul>
      </section>

      {summary.formulas.length > 0 && (
        <section aria-labelledby="rumus">
          <h2 id="rumus" className="text-lg font-semibold">
            Yang perlu diingat
          </h2>
          <dl className="mt-3 flex flex-col gap-2.5">
            {summary.formulas.map((f) => (
              <div key={f.name} className="bg-muted rounded-2xl px-4 py-3">
                <dt className="text-muted-foreground text-sm">
                  <MathText text={f.name} />
                </dt>
                <dd className="mt-1 overflow-x-auto py-0.5 text-lg font-semibold">
                  <MathText text={f.text} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section aria-labelledby="contoh">
        <h2 id="contoh" className="text-lg font-semibold">
          Contoh soal
        </h2>
        <p className="mt-2 font-medium">
          <MathText text={summary.example.question} />
        </p>
        <ol className="marker:text-muted-foreground mt-3 flex list-decimal flex-col gap-2 pl-5 marker:font-semibold">
          {summary.example.steps.map((s) => (
            <li key={s}>
              {/* The list number sits outside the box that scrolls. */}
              <div className="overflow-x-auto py-0.5">
                <MathText text={s} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="awas"
        className="bg-destructive-soft flex gap-3 rounded-[20px] p-4"
      >
        <WarningIcon
          aria-hidden="true"
          weight="fill"
          className="text-destructive mt-0.5 size-5 shrink-0"
        />
        <div>
          <h2 id="awas" className="font-semibold">
            Awas, sering salah
          </h2>
          <p className="mt-1">
            <MathText text={summary.watchOut} />
          </p>
        </div>
      </section>

      <p className="text-muted-foreground text-sm">
        Rangkuman ini dibuat dengan bantuan AI dan belum diperiksa guru. Kalau
        berbeda dengan buku atau gurumu, ikuti buku atau gurumu.
      </p>
    </div>
  )
}
