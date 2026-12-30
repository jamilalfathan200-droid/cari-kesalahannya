import { CheckCircleIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Character } from '@/components/patterns/Character'
import { LoadFailed, LoadingState } from '@/components/patterns/states'
import { badges } from '@/lib/habits'
import { useHistory } from '@/lib/queries'
import { play } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { toggleItem, useWardrobe, wardrobe } from '@/lib/wardrobe'

/** Dress the letter C with what the badges opened (PRD F-14). */
export default function Dandani() {
  const history = useHistory()
  const { worn, save } = useWardrobe()
  const [turn, setTurn] = useState(0)

  return (
    <DetailLayout title="Dandani si C">
      <div className="bg-marker grid place-items-center rounded-[20px] border px-5 pt-12 pb-6">
        <Character key={turn} pose={turn ? 'cheer' : 'wave'} className="w-40" />
      </div>
      <p className="mt-4">
        Setiap lencana membuka satu barang. Ketuk barangnya untuk memakai atau
        melepas.
      </p>
      {history.state === 'loading' ? (
        <LoadingState />
      ) : history.state === 'error' ? (
        <LoadFailed
          title="Lencanamu belum bisa dimuat"
          onRetry={history.retry}
        />
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {badges(history.data).map((b) => {
            const item = wardrobe.find((w) => w.badge === b.id)!
            const on = worn.includes(item.id)
            const picture = (
              <Character
                worn={[item.id]}
                className={cn('mx-auto w-20', !b.earned && 'opacity-40')}
              />
            )
            if (!b.earned)
              return (
                <li
                  key={b.id}
                  className="bg-muted flex flex-col rounded-[20px] px-4 pt-7 pb-4"
                >
                  {picture}
                  <p className="mt-3 flex items-start gap-1.5 leading-snug font-semibold">
                    <LockSimpleIcon
                      aria-hidden="true"
                      weight="fill"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      {item.name}
                      <span className="sr-only"> (terkunci)</span>
                    </span>
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-sm">
                    {b.goal}
                  </p>
                  <p className="mt-auto pt-2 text-sm font-medium">
                    {b.value} dari {b.target}
                  </p>
                </li>
              )
            return (
              <li key={b.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    save({ worn: toggleItem(worn, item.id) })
                    setTurn(turn + 1)
                    play('hello')
                  }}
                  className={cn(
                    'bg-card focus-visible:ring-ring focus-visible:ring-offset-background flex h-full w-full flex-col rounded-[20px] border px-4 pt-7 pb-4 text-left transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.97]',
                    on && 'border-primary ring-primary ring-1',
                  )}
                >
                  {picture}
                  <span className="mt-3 leading-snug font-semibold">
                    {item.name}
                  </span>
                  <span className="text-muted-foreground mt-0.5 text-sm">
                    Dari {b.name}
                  </span>
                  <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-medium">
                    {on ? (
                      <>
                        <CheckCircleIcon
                          aria-hidden="true"
                          weight="fill"
                          className="text-primary size-4"
                        />
                        Dipakai
                      </>
                    ) : (
                      'Pakai'
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <p className="text-muted-foreground mt-4 text-sm">
        Pilihanmu tersimpan di HP ini.
      </p>
    </DetailLayout>
  )
}
