import type { SVGProps } from 'react'
import type { MascotLine, Pose } from '@/lib/mascot'
import { useWardrobe, type ItemId } from '@/lib/wardrobe'

/**
 * The letter C itself, dressed as the student chose (/dandani). `pose` plays
 * one gesture when it appears; give it a new `key` to play again. Without a
 * pose it stands still.
 */
export function Character({
  pose,
  worn,
  className = '',
}: {
  pose?: Pose
  /** Shows these items instead of the student's own choice. */
  worn?: ItemId[]
  className?: string
}) {
  const saved = useWardrobe().worn
  return (
    <svg
      viewBox="0 0 124 126"
      aria-hidden="true"
      focusable="false"
      className={`mascot overflow-visible ${className}`}
      data-pose={pose}
    >
      <Figure happy={pose === 'cheer'} worn={worn ?? saved} />
    </svg>
  )
}

/** A small C with a bubble that says one line, e.g. about the student's answer. */
export function CharacterSays({ line }: { line: MascotLine }) {
  return (
    <div className="flex items-center gap-3 pt-3">
      <Character
        key={line.text}
        pose={line.pose}
        className="w-16 shrink-0 self-end"
      />
      <p className="bubble bg-field before:bg-field rounded-[16px] px-4 py-2.5 leading-snug font-medium">
        {line.text}
      </p>
    </div>
  )
}

const ink = { fill: 'var(--ink)' }
const pen = { fill: 'var(--pen)' }
const line = (color: string, width: number): SVGProps<SVGPathElement> => ({
  fill: 'none',
  stroke: `var(--${color})`,
  strokeWidth: width,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
})

/** Drawn from the logo: the ring is the body, its gap the mouth, the red dot the mistake it found. */
function Figure({ happy, worn }: { happy: boolean; worn: ItemId[] }) {
  const has = (id: ItemId) => worn.includes(id)
  const limb = line('ink', 5)
  return (
    <g className="mascot-all">
      <path d="M50 98V118H42M72 98V118H80" {...limb} />
      {has('sepatu') && (
        <g>
          <path d="M53 108V122H35Q33 114 43 112L47 108Z" {...pen} />
          <path d="M69 108V122H87Q89 114 79 112L75 108Z" {...pen} />
          <path d="M35 122H53M69 122H87" {...line('field', 3.5)} />
        </g>
      )}
      <g className="mascot-body">
        {has('jubah') && (
          <path
            d="M34 24C4 44 0 82 -7 108Q3 103 12 111Q22 103 34 110Q36 104 40 98C26 78 26 50 40 26Z"
            {...pen}
          />
        )}
        {has('tas') && (
          <g>
            <rect x="0" y="40" width="34" height="48" rx="11" {...pen} />
            <path d="M8 40Q10 32 20 34" {...line('pen', 5)} />
            <path d="M4 66H14V76H4" {...line('ink', 3)} />
          </g>
        )}
        <g className="mascot-left">
          <path d="M20 74L5 91" {...limb} />
          <circle cx="4" cy="92" r="5.5" {...ink} />
        </g>
        <g className="mascot-right">
          <path d="M91 84L109 101" {...limb} />
          {has('lup') && (
            <g>
              <path d="M110 102L111.5 110" {...limb} />
              <circle
                cx="113"
                cy="118"
                r="9.5"
                fill="var(--field)"
                stroke="var(--ink)"
                strokeWidth="4"
              />
              <path
                d="M108.5 118Q109 114 113 113.5"
                {...line('primary', 2.5)}
              />
            </g>
          )}
          <circle cx="110" cy="102" r="5.5" {...ink} />
        </g>
        <circle
          className="mascot-ring"
          cx="60"
          cy="58"
          r="32"
          pathLength="360"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <circle cx="94" cy="58" r="7.5" {...pen} />
        <g className="mascot-eyes">
          {[45, 70].map((x) => (
            <g key={x}>
              <circle cx={x} cy="29" r="10.5" fill="var(--field)" />
              {happy ? (
                <path
                  d={`M${x - 5} 31Q${x} 23 ${x + 5} 31`}
                  {...line('ink', 3.5)}
                />
              ) : (
                <g className="mascot-pupils">
                  <circle cx={x} cy="29" r="5.5" {...ink} />
                  <circle cx={x + 2} cy="27" r="1.8" fill="var(--field)" />
                </g>
              )}
            </g>
          ))}
        </g>
        {has('kacamata') && (
          <g {...line('ink', 4)}>
            <circle cx="44" cy="29" r="12" />
            <circle cx="71" cy="29" r="12" />
            <path d="M56 28H59M32 27L25 24M83 27L90 24" />
          </g>
        )}
        {has('headphone') && (
          <g>
            <path d="M17 52C14 -8 98 -10 96 38" {...line('ink', 6)} />
            <rect x="9" y="44" width="15" height="25" rx="7" {...pen} />
            <rect x="88" y="30" width="14" height="23" rx="7" {...pen} />
          </g>
        )}
        {has('topi') && (
          <g transform="rotate(-6 57 14)">
            <path d="M36 14Q36 -10 48 -8Q57 -3 66 -8Q78 -10 78 14Z" {...ink} />
            <path d="M36 9H78" {...line('pen', 6)} strokeLinecap="butt" />
            <ellipse cx="57" cy="14" rx="34" ry="5" {...ink} />
          </g>
        )}
        {has('toga') && (
          <g>
            <path d="M37 4V16Q57 24 77 16V4Z" {...ink} />
            <path d="M57 -12L98 2L57 16L16 2Z" {...ink} />
            <path d="M57 2L89 6V20" {...line('pen', 3.5)} />
            <circle cx="89" cy="22" r="4" {...pen} />
          </g>
        )}
      </g>
    </g>
  )
}
