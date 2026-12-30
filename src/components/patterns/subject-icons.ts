import type { CSSProperties } from 'react'
import {
  AtomIcon,
  CodeIcon,
  CoinsIcon,
  DnaIcon,
  FlaskIcon,
  FunctionIcon,
  GlobeHemisphereEastIcon,
  MapTrifoldIcon,
  MathOperationsIcon,
  MicroscopeIcon,
  TextAaIcon,
  TranslateIcon,
  UsersThreeIcon,
  type Icon,
} from '@phosphor-icons/react'

export const subjectIcons: Record<string, Icon> = {
  math: MathOperationsIcon,
  function: FunctionIcon,
  atom: AtomIcon,
  flask: FlaskIcon,
  dna: DnaIcon,
  coins: CoinsIcon,
  globe: GlobeHemisphereEastIcon,
  users: UsersThreeIcon,
  text: TextAaIcon,
  translate: TranslateIcon,
  code: CodeIcon,
  microscope: MicroscopeIcon,
  map: MapTrifoldIcon,
}

/** Goes with `bg-subject`: a light box in the subject's own color. */
export const subjectTint = (color?: string) =>
  ({ '--tint': `var(--${color ?? 'primary'})` }) as CSSProperties
