import { MathText } from '@/components/player/MathText'

/** Key points of a chapter or a photographed page. */
export function KeyPoints({ points }: { points: string[] }) {
  return (
    <section aria-labelledby="inti">
      <h2 id="inti" className="text-lg font-semibold">
        Inti materi
      </h2>
      <ul className="marker:text-primary mt-2 flex list-disc flex-col gap-2 pl-5">
        {points.map((p) => (
          <li key={p}>
            <MathText text={p} pretty />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Formulas({
  formulas,
}: {
  formulas: { name: string; text: string }[]
}) {
  if (formulas.length === 0) return null
  return (
    <section aria-labelledby="rumus">
      <h2 id="rumus" className="text-lg font-semibold">
        Yang perlu diingat
      </h2>
      <dl className="mt-3 flex flex-col gap-2.5">
        {formulas.map((f) => (
          <div key={f.name} className="bg-muted rounded-2xl px-4 py-3">
            <dt className="text-muted-foreground text-sm">
              <MathText text={f.name} pretty />
            </dt>
            <dd className="mt-1 overflow-x-auto py-0.5 text-lg font-semibold">
              <MathText text={f.text} pretty />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
