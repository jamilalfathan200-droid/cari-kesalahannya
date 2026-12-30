import { useState } from 'react'
import { AiBadge } from '@/components/patterns/ai'
import { ChoiceGroup, FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { sampleQuiz } from '@/data/study-ai'
import { AiError, makeQuiz, type QuizItem } from '@/lib/ai'
import { live } from '@/lib/supabase'
import { QuizQuestion } from './Quiz'

const counts = [5, 10, 15].map((n) => ({
  value: String(n),
  label: `${n} soal`,
}))

/** Turns the summary on screen into questions, as many as the student asks for (PRD F-11). */
export function MakeQuiz({
  subject,
  notes,
}: {
  subject: string
  notes: string
}) {
  const [count, setCount] = useState(['10'])
  const [quiz, setQuiz] = useState<QuizItem[]>([])
  const [round, setRound] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function make() {
    setBusy(true)
    setError('')
    try {
      const n = Number(count[0])
      const made = live
        ? (
            await makeQuiz(
              subject,
              notes,
              n,
              quiz.map((q) => q.question),
            )
          ).quiz
        : sampleQuiz
      setQuiz(made)
      setRound(round + 1)
    } catch (e) {
      setError(
        e instanceof AiError ? e.message : 'Soalnya belum jadi. Coba lagi, ya.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      aria-labelledby="buat-soal"
      className="flex flex-col gap-4 border-t pt-6"
    >
      <div>
        <h2 id="buat-soal" className="text-lg font-semibold">
          Buat soal dari materi ini
        </h2>
        <p className="mt-1">
          Uji pemahamanmu dengan soal pilihan ganda dari rangkuman di atas.
        </p>
      </div>
      {quiz.length > 0 && (
        <>
          <AiBadge />
          <ol key={round} className="flex flex-col gap-3">
            {quiz.map((q, i) => (
              <QuizQuestion key={i} n={i + 1} question={q} />
            ))}
          </ol>
        </>
      )}
      <ChoiceGroup
        name="count"
        legend="Jumlah soal"
        type="radio"
        options={counts}
        value={count}
        onChange={(v) => v.length && setCount(v)}
      />
      <Button size="lg" disabled={busy} onClick={() => void make()}>
        {busy ? (
          <Dots>Membuat soal</Dots>
        ) : quiz.length ? (
          'Buat soal lain'
        ) : (
          'Buat soal'
        )}
      </Button>
      <div role="alert">
        {error && <FieldError id="soal-error">{error}</FieldError>}
      </div>
    </section>
  )
}
