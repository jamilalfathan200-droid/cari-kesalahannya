import {
  closestCenter,
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  CaretDownIcon,
  CaretUpIcon,
  DotsSixVerticalIcon,
} from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { MathText } from './MathText'

type OrderCardsProps = {
  segments: string[]
  /** Current arrangement: indices into segments, top to bottom. */
  order: number[]
  onChange: (order: number[]) => void
}

const cardClass =
  'border-border bg-card flex min-h-14 items-center gap-2 rounded-[20px] border py-1.5 pr-1.5 pl-3'

function SortableCard({
  id,
  text,
  position,
  total,
  onMove,
  buttonId,
}: {
  id: string
  text: string
  position: number
  total: number
  onMove: (from: number, to: number) => void
  buttonId: (dir: 'up' | 'down') => string
}) {
  const { setNodeRef, listeners, transform, transition, isDragging } =
    useSortable({ id })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      // Press and hold to drag on touch; a swipe still scrolls the page.
      className={cn(
        cardClass,
        'cursor-grab touch-manipulation select-none',
        isDragging &&
          'shadow-float border-primary relative z-10 cursor-grabbing',
      )}
      {...listeners}
    >
      <DotsSixVerticalIcon
        aria-hidden="true"
        className="text-muted-foreground size-5 shrink-0"
      />
      <span className="min-w-0 flex-1 break-words">
        <span className="sr-only">Posisi {position + 1}: </span>
        <MathText text={text} />
      </span>
      <Button
        id={buttonId('up')}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Naikkan ${text}`}
        disabled={position === 0}
        onClick={() => onMove(position, position - 1)}
      >
        <CaretUpIcon weight="bold" />
      </Button>
      <Button
        id={buttonId('down')}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Turunkan ${text}`}
        disabled={position === total - 1}
        onClick={() => onMove(position, position + 1)}
      >
        <CaretDownIcon weight="bold" />
      </Button>
    </li>
  )
}

/** Reorderable cards for order_error: drag (finger or mouse) or the up/down buttons. */
export function OrderCards({ segments, order, onChange }: OrderCardsProps) {
  const uid = useId()
  const [status, setStatus] = useState('')
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
  )
  // dnd-kit treats a falsy id (index 0) badly, so ids are "seg-0", "seg-1", ...
  const segOf = (id: UniqueIdentifier) => Number(String(id).slice(4))
  const label = (id: UniqueIdentifier) => segments[segOf(id)] ?? ''
  const buttonId = (seg: number, dir: 'up' | 'down') => `${uid}-${seg}-${dir}`

  function move(from: number, to: number, fromButton?: 'up' | 'down') {
    if (to < 0 || to >= order.length || from === to) return
    const seg = order[from]
    onChange(arrayMove(order, from, to))
    setStatus(`${segments[seg]} dipindah ke posisi ${to + 1}.`)
    // At the top or bottom the pressed button turns disabled; keep focus on the card's other button.
    if (fromButton && (to === 0 || to === order.length - 1)) {
      const other = fromButton === 'up' ? 'down' : 'up'
      requestAnimationFrame(() =>
        document.getElementById(buttonId(seg, other))?.focus(),
      )
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    move(order.indexOf(segOf(active.id)), order.indexOf(segOf(over.id)))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => `${label(active.id)} diangkat.`,
          onDragOver: () => undefined,
          onDragEnd: ({ active, over }) =>
            over
              ? `${label(active.id)} dilepas.`
              : `${label(active.id)} kembali ke tempatnya.`,
          onDragCancel: ({ active }) =>
            `${label(active.id)} kembali ke tempatnya.`,
        },
      }}
    >
      <SortableContext
        items={order.map((seg) => `seg-${seg}`)}
        strategy={verticalListSortingStrategy}
      >
        <ol className="flex flex-col gap-2.5">
          {order.map((seg, position) => (
            <SortableCard
              key={seg}
              id={`seg-${seg}`}
              text={segments[seg]}
              position={position}
              total={order.length}
              onMove={(from, to) => move(from, to, to < from ? 'up' : 'down')}
              buttonId={(dir) => buttonId(seg, dir)}
            />
          ))}
        </ol>
      </SortableContext>
      <p role="status" className="sr-only">
        {status}
      </p>
    </DndContext>
  )
}

/** The same cards, fixed, e.g. the right order after the check. */
export function StaticOrder({
  segments,
  order,
}: {
  segments: string[]
  order: number[]
}) {
  return (
    <ol className="flex flex-col gap-2.5">
      {order.map((seg, position) => (
        <li key={seg} className={cn(cardClass, 'py-3')}>
          <span
            aria-hidden="true"
            className="bg-muted text-muted-foreground grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold"
          >
            {position + 1}
          </span>
          <span className="min-w-0 flex-1 break-words">
            <MathText text={segments[seg]} />
          </span>
        </li>
      ))}
    </ol>
  )
}
