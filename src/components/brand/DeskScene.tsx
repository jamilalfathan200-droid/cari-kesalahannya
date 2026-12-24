// "Stabilo di meja": a worksheet with one marked mistake among things from the
// subjects (docs/brand/stabilo.md). Decoration only, for ink surfaces.

const text = { fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 11 }

export function DeskScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 180"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Atom */}
      <g
        fill="none"
        stroke="var(--marker)"
        strokeWidth="2.5"
        transform="translate(34 40)"
      >
        <ellipse rx="24" ry="9" transform="rotate(-24)" />
        <ellipse rx="24" ry="9" transform="rotate(36)" />
        <ellipse rx="24" ry="9" transform="rotate(96)" />
        <circle r="4" fill="var(--pen)" stroke="none" />
      </g>
      {/* Worksheet behind, then the one being checked */}
      <rect
        x="66"
        y="22"
        width="100"
        height="126"
        rx="9"
        transform="rotate(-7 116 85)"
        fill="var(--primary)"
      />
      <g transform="rotate(6 118 88)">
        <rect
          x="66"
          y="24"
          width="104"
          height="130"
          rx="9"
          fill="var(--card)"
        />
        <path
          d="M78 24v130"
          stroke="var(--pen)"
          strokeWidth="1"
          opacity="0.5"
        />
        <g stroke="var(--border)" strokeWidth="1.2">
          <path d="M66 52h104M66 74h104M66 96h104M66 118h104M66 140h104" />
        </g>
        <rect
          x="83"
          y="58"
          width="76"
          height="14"
          rx="3"
          fill="var(--marker)"
        />
        <g fill="var(--ink)" style={text}>
          <text x="86" y="47">
            2x + 5 = 13
          </text>
          <text x="86" y="69">
            2x = 13 + 5
          </text>
          <text x="86" y="91">
            2x = 13 - 5
          </text>
          <text x="86" y="113">
            x = 4
          </text>
        </g>
        {/* The slip: +5 should have become -5 */}
        <path
          d="M158 56c-14-5-31 0-32 9s15 13 27 9 13-15-2-19"
          fill="none"
          stroke="var(--pen)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M126 108l5 6 11-13"
          fill="none"
          stroke="var(--success)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M86 131h46"
          stroke="var(--input)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      {/* Flask */}
      <g transform="translate(14 104)">
        <path
          d="M8 34 5 40a9 9 0 0 0 8 13h28a9 9 0 0 0 8-13l-3-6Z"
          fill="var(--marker)"
        />
        <path
          d="M19 4v16L5 40a9 9 0 0 0 8 13h28a9 9 0 0 0 8-13L35 20V4M15 4h24"
          fill="none"
          stroke="var(--ink-foreground)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="43" r="3" fill="var(--ink)" />
        <circle cx="33" cy="40" r="2" fill="var(--ink)" />
      </g>
      {/* Pencil */}
      <g transform="translate(150 118) rotate(42)">
        <path d="M0 0h42v13H0z" fill="var(--pen)" />
        <path d="M0 4.3h42" stroke="var(--ink)" strokeWidth="1" opacity="0.3" />
        <path d="M-15 6.5 0 0v13Z" fill="var(--edge)" />
        <path d="M-15 6.5-9 4v5Z" fill="var(--ink)" />
        <path
          d="M42 0h5a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-5Z"
          fill="var(--marker)"
        />
      </g>
      {/* Loose marks */}
      <g
        fill="none"
        stroke="var(--ink-foreground)"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <path d="M184 34v10M179 39h10" />
        <path d="M8 84l7 7M15 84l-7 7" />
        <path d="M64 166h10" />
      </g>
      <circle cx="182" cy="66" r="3.5" fill="var(--marker)" />
      <circle cx="62" cy="12" r="3" fill="var(--pen)" />
    </svg>
  )
}
