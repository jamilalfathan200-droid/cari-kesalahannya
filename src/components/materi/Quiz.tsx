import { useId, useState } from 'react'
import { ResultNote } from '@/components/player/Feedback'
import { MathText } from '@/components/player/MathText'
import { OptionCards } from '@/components/player/OptionCards'
import { shuffle } from '@/components/player/shuffle'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import type { BookPage } from '@/lib/ai'

const TRIES = 2

/** One quiz question from a photographed page: two tries, then the answer and why. */
export function QuizQuestion({
  n,
  question,
}: {
  n: number
  question: BookPage['quiz'][number]
}) {
  const id = useId()
  const [options] = useState(() =>
    shuffle([question.correct, ...question.wrong]),
  )
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const [empty, setEmpty] = useState(false)
  const done = right || wrong.length >= TRIES

  function check() {
    if (picked === null) {
      setEmpty(true)
      return
    }
    if (options[picked] === question.correct) setRight(true)
    else setWrong([...wrong, picked])
    setPicked(null)
  }

  return (
    <li className="rounded-[20px] border p-4">
      <fieldset aria-describedby={empty ? `${id}-empty` : undefined}>
        <legend className="mb-3 font-semibold">
          {n}. <MathText text={question.question} pretty />
        </legend>
        {!done && (
          <OptionCards
            options={options}
            picked={picked}
            onPick={(i) => {
              setPicked(i)
              setEmpty(false)
            }}
          />
        )}
      </fieldset>
      {!done && (
        <Button className="mt-3 w-full" onClick={check}>
          Periksa
        </Button>
      )}
      <div aria-live="polite">
        {empty && (
          <FieldError id={`${id}-empty`}>Pilih satu jawaban dulu.</FieldError>
        )}
        {(done || wrong.length > 0) && (
          <div className="mt-3">
            <ResultNote key={wrong.length} correct={right}>
              {done ? (
                <>
                  <p>
                    Jawabannya:{' '}
                    <span className="font-semibold">
                      <MathText text={question.correct} pretty />
                    </span>
                  </p>
                  <p className="mt-1">
                    <MathText text={question.explanation} pretty />
                  </p>
                </>
              ) : (
                `Bukan "${options[wrong[0]]}". Baca lagi inti materinya, lalu coba sekali lagi.`
              )}
            </ResultNote>
          </div>
        )}
      </div>
    </li>
  )
}
