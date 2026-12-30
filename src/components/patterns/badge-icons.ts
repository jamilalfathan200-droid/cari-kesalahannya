import {
  ArrowCounterClockwiseIcon,
  CompassIcon,
  FlameIcon,
  MagnifyingGlassIcon,
  type Icon,
} from '@phosphor-icons/react'
import type { BadgeKind } from '@/lib/habits'

export const badgeIcons: Record<BadgeKind, Icon> = {
  found: MagnifyingGlassIcon,
  streak: FlameIcon,
  repaired: ArrowCounterClockwiseIcon,
  subjects: CompassIcon,
}
