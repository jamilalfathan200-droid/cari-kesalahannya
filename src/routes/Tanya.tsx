import { MagnifyingGlassIcon, PaperPlaneRightIcon } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { AiBadge, AiTiming, ReportButton } from '@/components/patterns/ai'
import { FieldError } from '@/components/patterns/form'
import { NotOpenYet } from '@/components/patterns/NotOpenYet'
import { EmptyState } from '@/components/patterns/states'
import { MathText } from '@/components/player/MathText'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { chapters } from '@/data/chapters'
import { sampleTutorReply } from '@/data/study-ai'
import { AiError, askTutor, wake, type TalkLine } from '@/lib/ai'
import { dbId } from '@/lib/ids'
import { useStudyAi } from '@/lib/session'
import { live } from '@/lib/supabase'
import type { Chapter } from '@/types/domain'

const title = 'Tanya tutor'

const starters = [
  'Jelaskan inti bab ini dengan contoh sehari-hari.',
  'Apa kesalahan yang sering terjadi di bab ini?',
  'Aku bingung mulai dari mana mengerjakan soal bab ini.',
]

/** PRD F-22: ask about one chapter. The tutor explains and asks back; the talk is not stored. */
export default function Tanya() {
  const { chapterId } = useParams()
  const allowed = useStudyAi()
  const chapter = chapters.find((c) => c.id === chapterId)
  if (!allowed) return <NotOpenYet title={title} />
  if (!chapter)
    return (
      <DetailLayout title={title}>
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
  return <Talk key={chapter.id} chapter={chapter} />
}

function Talk({ chapter }: { chapter: Chapter }) {
  const id = useId()
  const [talk, setTalk] = useState<TalkLine[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (live) wake('ask-tutor')
  }, [])
  useEffect(() => {
    if (talk.length > 0) end.current?.scrollIntoView({ block: 'end' })
  }, [talk.length, busy, error])

  async function ask(lines: TalkLine[]) {
    setTalk(lines)
    setBusy(true)
    setError('')
    try {
      const { reply, ask } = live
        ? await askTutor(chapter.id, lines)
        : sampleTutorReply
      setTalk([
        ...lines,
        { from: 'tutor', text: [reply, ask].filter(Boolean).join('\n') },
      ])
    } catch (e) {
      setError(
        e instanceof AiError
          ? e.message
          : 'Pertanyaanmu belum terkirim. Coba lagi, ya.',
      )
    } finally {
      setBusy(false)
    }
  }

  function send(question: string) {
    const clean = question.trim()
    if (busy) return
    if (!clean) {
      setError('Tulis pertanyaanmu dulu.')
      return
    }
    setText('')
    void ask([...talk, { from: 'student', text: clean }])
  }

  const unanswered = talk.at(-1)?.from === 'student'

  return (
    <DetailLayout title={title} back={`/materi/${chapter.id}`}>
      <h2 className="text-lg leading-snug font-semibold">{chapter.title}</h2>
      <p className="mt-1">
        Tutor AI menjelaskan dan memberi langkah awal. Jawaban akhir soal tetap
        kamu yang cari.
      </p>
      <p className="text-muted-foreground mt-2 text-sm">
        AI bisa salah. Percakapan ini tidak disimpan. Jangan tulis nama lengkap,
        alamat, atau nomor HP.
        {!live && ' Prototipe: jawabannya hanya contoh.'}
      </p>

      {talk.length === 0 && (
        <ul className="mt-5 flex flex-col gap-2" aria-label="Contoh pertanyaan">
          {starters.map((s) => (
            <li key={s}>
              <Button
                variant="outline"
                className="h-auto min-h-11 w-full justify-start rounded-[20px] px-4 py-2.5 text-left font-medium whitespace-normal"
                onClick={() => send(s)}
              >
                {s}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ol
        role="log"
        aria-label="Percakapan"
        className="mt-5 flex flex-col gap-4"
      >
        {talk.map((l, i) => (
          <li key={i} className={l.from === 'student' ? 'pl-10' : 'pr-4'}>
            {l.from === 'student' ? (
              <p className="bg-primary text-primary-foreground rounded-[20px] rounded-br-md px-4 py-3 break-words whitespace-pre-line">
                <span className="sr-only">Kamu: </span>
                {l.text}
              </p>
            ) : (
              <>
                <div className="bg-muted flex flex-col gap-2 rounded-[20px] rounded-bl-md px-4 py-3 break-words">
                  {l.text.split('\n').map((line, n) => (
                    <p key={n}>
                      <MathText text={line} pretty />
                    </p>
                  ))}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <AiBadge>Dijawab oleh AI</AiBadge>
                  <ReportButton
                    what="jawaban ini"
                    target={{
                      table: 'chapters',
                      id: dbId(chapter.id),
                      excerpt: `Siswa: ${talk[i - 1]?.text}\n\nAI: ${l.text}`,
                    }}
                  />
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
      {busy && (
        <p role="status" className="text-muted-foreground mt-4">
          <Dots>Tutor sedang berpikir</Dots>
        </p>
      )}

      <form
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          send(text)
        }}
        className="mt-5"
      >
        <label htmlFor={id} className="font-medium">
          Pertanyaanmu
        </label>
        <div className="mt-2 flex items-end gap-2">
          <textarea
            id={id}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (!unanswered) setError('')
            }}
            maxLength={500}
            rows={2}
            aria-invalid={Boolean(error) && !unanswered}
            aria-describedby={error ? `${id}-error` : undefined}
            className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring min-w-0 flex-1 rounded-[14px] border px-4 py-3 text-base outline-none focus-visible:ring-[3px]"
          />
          <Button
            type="submit"
            size="icon-lg"
            aria-label="Kirim pertanyaan"
            disabled={busy}
          >
            <PaperPlaneRightIcon aria-hidden="true" weight="fill" />
          </Button>
        </div>
        <div role="alert">
          {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
        </div>
        {error && unanswered && (
          <Button
            type="button"
            variant="outline"
            className="mt-3 w-full"
            onClick={() => void ask(talk)}
          >
            Kirim ulang pertanyaan
          </Button>
        )}
      </form>
      <AiTiming />
      <div ref={end} />
    </DetailLayout>
  )
}
