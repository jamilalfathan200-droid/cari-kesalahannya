import {
  CameraIcon,
  CheckFatIcon,
  EyeIcon,
  HeartIcon,
  LightningIcon,
  SmileyIcon,
  StarIcon,
} from '@phosphor-icons/react'
import { Dialog } from 'radix-ui'
import { useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { MathText } from '@/components/player/MathText'
import { Button } from '@/components/ui/button'
import { Burst } from './Burst'
import { Sound } from './Sound'

/** One step on the finished sheet; `own` is false when the student opened its answer. */
export type DoneLine = { text: string; own: boolean }

const MAX_LINES = 4
const MAX_STICKERS = 24
const stickers = [
  { Icon: StarIcon, color: 'bg-ink text-marker' },
  { Icon: SmileyIcon, color: 'bg-marker text-marker-foreground' },
  { Icon: HeartIcon, color: 'bg-pen text-pen-foreground' },
  { Icon: LightningIcon, color: 'bg-primary text-primary-foreground' },
]
// The sheet lands first, then the ticks one by one, then the stamp.
const tickAt = (i: number) => 620 + i * 170

/** Full-screen party: the student's own sheet gets ticked and stamped, and takes stickers where it is tapped. */
export function Celebration({
  title,
  text,
  lines,
}: {
  title: string
  text?: string
  lines: DoneLine[]
}) {
  const [open, setOpen] = useState(true)
  const [placed, setPlaced] = useState<{ id: number; x: number; y: number }[]>(
    [],
  )
  const next = useRef(0)
  const shown = lines.slice(0, MAX_LINES)
  const stampAt = tickAt(shown.length) + 80

  function stick(e: MouseEvent<HTMLButtonElement>) {
    const id = next.current++
    const box = e.currentTarget
    // A keyboard press has no position: walk the stickers across the sheet.
    const spot =
      e.detail === 0
        ? {
            x: box.offsetWidth * (0.15 + ((id * 0.37) % 0.7)),
            y: box.offsetHeight * (0.15 + ((id * 0.23) % 0.7)),
          }
        : { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }
    setPlaced((p) => [...p, { id, ...spot }].slice(-MAX_STICKERS))
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).focus()
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            document.getElementById('sesi-done')?.focus()
          }}
          className="party bg-ink bg-kotak text-ink-foreground fixed inset-0 z-50 overflow-x-hidden overflow-y-auto outline-none"
        >
          <Sound cue="done" />
          <div className="mx-auto flex min-h-full max-w-md flex-col gap-4 px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div>
              <Dialog.Title className="font-display text-[2rem] leading-[1.05] font-extrabold text-balance">
                {title}
              </Dialog.Title>
              {text && <p className="mt-2 opacity-80">{text}</p>}
            </div>
            <div className="flex flex-1 flex-col justify-center">
              <div className="party-sheet relative mx-1 -rotate-2">
                <div className="bg-card text-card-foreground rounded-[20px] px-5 pt-5 pb-14">
                  <p className="text-muted-foreground text-sm font-medium">
                    Lembar jawabanmu
                  </p>
                  <ol className="mt-1">
                    {shown.map((line, i) => (
                      <li
                        key={i}
                        className={`flex items-center gap-3 border-b ${shown.length > 3 ? 'min-h-11' : 'min-h-14 text-xl'}`}
                      >
                        <span className="min-w-0 flex-1 truncate font-semibold">
                          <MathText text={line.text} pretty />
                        </span>
                        {line.own ? (
                          <svg
                            viewBox="0 0 32 28"
                            aria-hidden="true"
                            className="text-pen h-7 w-8 shrink-0"
                          >
                            <path
                              className="party-tick"
                              style={{ animationDelay: `${tickAt(i)}ms` }}
                              pathLength={1}
                              d="M3 16 C 6 17, 9 21, 11 25 C 15 15, 21 7, 29 3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={4}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <EyeIcon
                            aria-label="jawabannya dibuka"
                            className="text-muted-foreground size-5 shrink-0"
                          />
                        )}
                      </li>
                    ))}
                  </ol>
                  {lines.length > MAX_LINES && (
                    <p className="text-muted-foreground mt-2 text-sm">
                      dan {lines.length - MAX_LINES} langkah lagi
                    </p>
                  )}
                </div>
                {placed.map(({ id, x, y }) => {
                  const { Icon, color } = stickers[id % stickers.length]
                  return (
                    <span
                      key={id}
                      aria-hidden="true"
                      className="absolute size-0"
                      style={{ left: x, top: y }}
                    >
                      <span
                        className={`party-stamp absolute -top-6 -left-6 grid size-12 place-items-center rounded-full ${color}`}
                        style={{ rotate: `${((id * 53) % 50) - 25}deg` }}
                      >
                        <Icon weight="fill" className="size-7" />
                      </span>
                      <Burst at={{ x: 0, y: 0 }} />
                    </span>
                  )
                })}
                <button
                  type="button"
                  aria-label="Tempel stiker di lembar jawabanmu"
                  onClick={stick}
                  className="focus-visible:ring-marker absolute inset-0 touch-manipulation rounded-[20px] outline-none focus-visible:ring-4"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -bottom-10 rotate-12"
                >
                  <span
                    className="party-stamp bg-marker text-marker-foreground border-ink grid size-28 place-items-center rounded-full border-4"
                    style={{ animationDelay: `${stampAt}ms` }}
                  >
                    <CheckFatIcon weight="fill" className="size-14" />
                  </span>
                  <Burst
                    at={{ x: 56, y: 56 }}
                    size={2.4}
                    delay={(stampAt + 200) / 1000}
                  />
                </span>
              </div>
              <p className="mt-4 max-w-[60%] text-sm opacity-80">
                Ketuk lembarnya untuk menempel stiker.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Button
                asChild
                className="bg-marker text-marker-foreground hover:bg-marker/90 focus-visible:ring-ink-foreground focus-visible:ring-offset-ink shadow-none active:shadow-none"
              >
                <Link to="/foto">
                  <CameraIcon aria-hidden="true" />
                  Kembali ke Foto PR
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="text-foreground focus-visible:ring-marker focus-visible:ring-offset-ink"
              >
                <Link to="/">Ke Beranda</Link>
              </Button>
              <Dialog.Close asChild>
                <Button
                  variant="link"
                  className="text-ink-foreground focus-visible:ring-marker focus-visible:ring-offset-ink"
                >
                  Lihat pengerjaanku
                </Button>
              </Dialog.Close>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
