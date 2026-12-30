import {
  ArrowCounterClockwiseIcon,
  ArrowsLeftRightIcon,
  HandTapIcon,
} from '@phosphor-icons/react'
import { useRef, useState, type PointerEvent } from 'react'
import { MathText } from '@/components/player/MathText'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import type { Card } from '@/lib/cards'
import { play } from '@/lib/sound'

/** A swipe this long, in px, answers the card. */
const FAR = 90
const face =
  'col-start-1 row-start-1 flex flex-col justify-center gap-3 rounded-[20px] border p-5 text-center break-words backface-hidden'

/** Kartu hafalan (PRD F-21): recall first, then turn it over. Cards not known yet come back at the end. */
export function CardDeck({ cards }: { cards: Card[] }) {
  const [queue, setQueue] = useState(cards)
  const [turn, setTurn] = useState(0)
  const [open, setOpen] = useState(false)
  /** The card whose answer was opened; it stays drawn while the card turns back. */
  const [opened, setOpened] = useState(-1)
  const top = useRef<HTMLHeadingElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; sideways: boolean } | null>(null)
  const leaving = useRef(false)

  const known = cards.length - queue.length

  function show(side: boolean) {
    setOpen(side)
    if (side) setOpened(turn)
  }

  function flip() {
    if (leaving.current) return
    play('press')
    show(!open)
  }

  /** The card flies to the side of the answer, then the next one comes up. */
  function answer(knows: boolean) {
    if (leaving.current) return
    leaving.current = true
    const side = knows ? 1 : -1
    const el = sheet.current!
    el.style.transition = 'transform 220ms ease-in'
    el.style.transform = `translateX(${side * 130}%) rotate(${side * 14}deg)`
    el.style.setProperty('--pull', String(side))
    setTimeout(() => {
      leaving.current = false
      const [card, ...rest] = queue
      setQueue(knows ? rest : [...rest, card])
      setTurn(turn + 1)
      setOpen(false)
      top.current?.focus({ preventScroll: true })
    }, 220)
  }

  function pull(dx: number) {
    const el = sheet.current!
    el.style.transition = dx ? 'none' : 'transform 200ms ease-out'
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 22}deg)` : ''
    el.style.setProperty('--pull', String(dx / FAR))
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.isPrimary && e.button === 0 && !leaving.current)
      drag.current = { x: e.clientX, y: e.clientY, sideways: false }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = Math.abs(e.clientY - d.y)
    if (!d.sideways && Math.max(Math.abs(dx), dy) > 10) {
      // Up or down is an ordinary scroll; the question side stays put.
      if (dy > Math.abs(dx) || !open) {
        drag.current = null
        return
      }
      d.sideways = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (d.sideways) pull(dx)
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    drag.current = null
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.sideways) flip()
    else if (Math.abs(dx) > FAR) answer(dx > 0)
    else pull(0)
  }

  const card = queue[0]
  return (
    <div className="-mx-5 overflow-x-clip px-5">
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
          <div className="relative mt-4 mb-7">
            {/* The cards still waiting underneath. */}
            {queue.length > 2 && (
              <div
                aria-hidden="true"
                className="bg-card absolute inset-x-6 -bottom-4 h-12 rounded-[20px] border"
              />
            )}
            {queue.length > 1 && (
              <div
                aria-hidden="true"
                className="bg-card absolute inset-x-3 -bottom-2 h-12 rounded-[20px] border"
              />
            )}
            {/* Touch and mouse only; the buttons below do the same for keyboards and screen readers. */}
            <div
              key={turn}
              ref={sheet}
              data-kartu
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={() => {
                drag.current = null
                pull(0)
              }}
              className="animate-in fade-in zoom-in-95 relative cursor-pointer touch-pan-y duration-200 select-none perspective-distant"
            >
              <div
                className={`grid min-h-64 transition-transform duration-500 transform-3d ${open ? 'rotate-y-180' : ''}`}
              >
                <div aria-hidden={open} className={`${face} bg-card`}>
                  {card.ask && (
                    <p className="text-muted-foreground text-sm">{card.ask}</p>
                  )}
                  <p className="text-xl leading-relaxed font-semibold">
                    <MathText text={card.front} />
                  </p>
                </div>
                <div
                  role="status"
                  className={`${face} bg-card-coral rotate-y-180`}
                >
                  {opened === turn && (
                    <div aria-hidden={!open} className="flex flex-col gap-3">
                      <p className="text-muted-foreground text-sm">
                        <MathText text={card.front} />
                      </p>
                      <p className="text-lg leading-relaxed font-semibold">
                        <MathText text={card.back} />
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <span
                aria-hidden="true"
                style={{ opacity: 'clamp(0, var(--pull, 0), 1)' }}
                className="bg-marker text-marker-foreground border-ink pointer-events-none absolute top-4 left-4 -rotate-12 rounded-full border-2 px-4 py-1.5 font-bold"
              >
                Hafal
              </span>
              <span
                aria-hidden="true"
                style={{ opacity: 'clamp(0, var(--pull, 0) * -1, 1)' }}
                className="bg-ink text-ink-foreground pointer-events-none absolute top-4 right-4 rotate-12 rounded-full px-4 py-1.5 font-bold"
              >
                Belum
              </span>
            </div>
          </div>
          {open ? (
            <div className="grid grid-cols-2 gap-3">
              <Button size="lg" variant="outline" onClick={() => answer(false)}>
                Belum hafal
              </Button>
              <Button size="lg" onClick={() => answer(true)}>
                Sudah hafal
              </Button>
            </div>
          ) : (
            <Button size="lg" className="w-full" onClick={() => show(true)}>
              Lihat jawaban
            </Button>
          )}
          <p className="text-muted-foreground mt-3 flex items-center justify-center gap-2 text-sm">
            {open ? (
              <>
                <ArrowsLeftRightIcon
                  aria-hidden="true"
                  className="size-5 shrink-0"
                />
                Geser ke kanan kalau hafal, ke kiri kalau belum.
              </>
            ) : (
              <>
                <HandTapIcon aria-hidden="true" className="size-5 shrink-0" />
                Ingat dulu jawabannya, lalu ketuk kartunya.
              </>
            )}
          </p>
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
