import { ArrowCounterClockwiseIcon, CardsIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { EmptyState } from '@/components/patterns/states'
import { MathText } from '@/components/player/MathText'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import type { Card } from '@/lib/cards'

/** Kartu hafalan (PRD F-21): recall first, then look. Cards not known yet come back at the end. */
export function CardDeck({ cards }: { cards: Card[] }) {
  const [queue, setQueue] = useState(cards)
  const [open, setOpen] = useState(false)
  const top = useRef<HTMLHeadingElement>(null)

  if (cards.length === 0) {
    return (
      <EmptyState title="Belum ada kartu di bab ini" icon={CardsIcon}>
        Isi bab ini lebih cocok dilatih lewat soal.
      </EmptyState>
    )
  }

  const known = cards.length - queue.length
  function next(knows: boolean) {
    const [card, ...rest] = queue
    setQueue(knows ? rest : [...rest, card])
    setOpen(false)
    top.current?.focus()
  }

  const card = queue[0]
  return (
    <div>
      <h2
        ref={top}
        tabIndex={-1}
        className="text-muted-foreground font-medium outline-none"
      >
        {card
          ? `${known} dari ${cards.length} kartu hafal`
          : `Kamu hafal ${cards.length} kartu`}
      </h2>
      <Progress
        aria-hidden="true"
        value={(known / cards.length) * 100}
        className="mt-2"
      />
      {card ? (
        <>
          <div className="mt-4 flex min-h-64 flex-col justify-center gap-4 rounded-[20px] border p-5 text-center break-words">
            <p className="text-xl leading-relaxed font-semibold">
              <MathText text={card.front} />
            </p>
            <div role="status">
              {open && (
                <div className="border-t pt-4">
                  <p className="text-primary text-xl leading-relaxed font-semibold">
                    <MathText text={card.back} />
                  </p>
                  {card.note && (
                    <p className="text-muted-foreground mt-2">
                      <MathText text={card.note} />
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
          {open ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button size="lg" variant="outline" onClick={() => next(false)}>
                Belum hafal
              </Button>
              <Button size="lg" onClick={() => next(true)}>
                Sudah hafal
              </Button>
            </div>
          ) : (
            <Button
              size="lg"
              className="mt-4 w-full"
              onClick={() => setOpen(true)}
            >
              Lihat jawaban
            </Button>
          )}
        </>
      ) : (
        <div className="mt-6 text-center">
          <p>Coba lagi besok supaya hafalanmu bertahan lebih lama.</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setQueue(cards)}
          >
            <ArrowCounterClockwiseIcon aria-hidden="true" />
            Ulangi semua kartu
          </Button>
        </div>
      )}
    </div>
  )
}
