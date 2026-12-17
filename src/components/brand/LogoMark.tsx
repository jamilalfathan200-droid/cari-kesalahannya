// Logo C (chosen by the owner, 17 Dec 2026): an open ring that reads as the
// letter C (Cari) and a lens; the amber dot in the gap is the mistake found.
// See docs/DESIGN.md "Logo". Decorative by default: pair it with visible text.
type LogoMarkProps = {
  /** onPrimary: white ring on indigo. onLight: indigo ring on light backgrounds. */
  tone?: 'onPrimary' | 'onLight'
  className?: string
}

export function LogoMark({ tone = 'onLight', className }: LogoMarkProps) {
  const ring =
    tone === 'onPrimary' ? 'var(--primary-foreground)' : 'var(--primary)'
  // Brighter amber reads on indigo; the darker hint amber reads on light.
  const dot = tone === 'onPrimary' ? 'var(--brand-amber)' : 'var(--hint)'
  return (
    <svg
      viewBox="11 11 42 42"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M43.3 20.7A16 16 0 1 0 43.3 43.3"
        fill="none"
        stroke={ring}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="47.5" cy="32" r="5" fill={dot} />
    </svg>
  )
}
