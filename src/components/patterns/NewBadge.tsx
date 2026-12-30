import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { badges } from '@/lib/habits'
import { useHistory } from '@/lib/queries'
import { toggleItem, useWardrobe, wardrobe } from '@/lib/wardrobe'
import { badgeIcons } from './badge-icons'
import { Burst } from './Burst'
import { Character } from './Character'
import { Sound } from './Sound'

/** A badge just earned gets stamped, with its item for the letter C. One at a time, each once. */
export function NewBadge() {
  const history = useHistory()
  const { seen, worn, save } = useWardrobe()
  const [free, setFree] = useState(false)

  // Not over the opening screen, and a beat after the page itself.
  useEffect(() => {
    const look = setInterval(() => {
      if ('splash' in document.documentElement.dataset) return
      setFree(true)
      clearInterval(look)
    }, 600)
    return () => clearInterval(look)
  }, [])

  const earned =
    history.state === 'ready'
      ? badges(history.data).filter((b) => b.earned)
      : null

  // First look on this phone: badges from before are not news.
  const first = earned !== null && seen === null
  useEffect(() => {
    if (first) save({ seen: earned.map((b) => b.id) })
  })

  const badge = seen && earned?.find((b) => !seen.includes(b.id))
  const item = badge && wardrobe.find((w) => w.badge === badge.id)
  if (!free || !badge || !item) return null

  const Glyph = badgeIcons[badge.kind]
  const dressed = worn.includes(item.id) ? worn : toggleItem(worn, item.id)
  const close = () => save({ seen: [...seen, badge.id] })
  return (
    <Dialog key={badge.id} open onOpenChange={close}>
      <DialogContent className="bg-ink text-ink-foreground max-h-[calc(100svh-2rem)] justify-items-center gap-0 overflow-x-clip overflow-y-auto rounded-[28px] text-center sm:max-w-sm">
        <Sound cue="done" />
        <span aria-hidden="true" className="relative mt-4 -rotate-6">
          <span
            className="party-stamp bg-marker text-marker-foreground grid size-24 place-items-center rounded-full"
            style={{ animationDelay: '250ms' }}
          >
            <Glyph weight="fill" className="size-12" />
          </span>
          <Burst at={{ x: 48, y: 48 }} size={1.6} delay={0.45} />
        </span>
        <DialogTitle className="font-display mt-5 text-2xl leading-tight font-bold">
          Lencana baru: {badge.name}
        </DialogTitle>
        <DialogDescription className="text-ink-foreground/80 mt-1 text-base">
          {badge.goal}. Berhasil!
        </DialogDescription>
        <div className="bg-background text-foreground mt-5 flex w-full items-center gap-4 rounded-[20px] px-4 pt-6 pb-4 text-left">
          <Character pose="cheer" worn={dressed} className="w-20 shrink-0" />
          <p>
            Hadiahnya untuk si C:{' '}
            <span className="font-semibold">{item.name}</span>.
          </p>
        </div>
        <Button
          className="bg-marker text-marker-foreground hover:bg-marker/90 focus-visible:ring-ink-foreground focus-visible:ring-offset-ink mt-5 w-full shadow-none active:shadow-none"
          onClick={() => {
            save({ worn: dressed })
            close()
          }}
        >
          Pakaikan sekarang
        </Button>
        <Button
          variant="link"
          className="text-ink-foreground focus-visible:ring-marker focus-visible:ring-offset-ink mt-1"
          onClick={close}
        >
          Nanti saja
        </Button>
      </DialogContent>
    </Dialog>
  )
}
