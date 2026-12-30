import {
  ChatCircleTextIcon,
  FileArrowUpIcon,
  MagnifyingGlassIcon,
  WarningIcon,
} from '@phosphor-icons/react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { CardDeck } from '@/components/materi/CardDeck'
import { Formulas, KeyPoints, Sections } from '@/components/materi/Notes'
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
import { useQuery } from '@/lib/queries'
import { useStudyAi } from '@/lib/session'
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
  const text = summary.state === 'ready' ? summary.data : null
  const cards = useMemo(() => (text ? cardsFor(text) : []), [text])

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
          <Reading summary={text} chapter={chapter} />
        </TabsContent>
        <TabsContent value="kartu" className="pt-2">
          <CardDeck cards={cards} />
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}

function Reading({ summary, chapter }: { summary: Summary; chapter: Chapter }) {
  const mayAsk = useStudyAi()
  return (
    <div className="flex flex-col gap-7 pt-2 break-words">
      <Sections sections={summary.sections} />
      <Formulas formulas={summary.formulas} />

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

      <KeyPoints points={summary.points} />

      {mayAsk && (
        <div className="flex flex-col gap-3">
          <Button asChild variant="outline">
            <Link to={`/tanya/${chapter.id}`}>
              <ChatCircleTextIcon aria-hidden="true" />
              Tanya tutor AI
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={`/halaman?mapel=${chapter.subject_id.slice(4)}`}>
              <FileArrowUpIcon aria-hidden="true" />
              Rangkum dari buku atau filemu
            </Link>
          </Button>
        </div>
      )}

      <p className="text-muted-foreground text-sm">
        Rangkuman ini dibuat dengan bantuan AI dan belum diperiksa guru. Kalau
        berbeda dengan buku atau gurumu, ikuti buku atau gurumu.
      </p>
    </div>
  )
}
