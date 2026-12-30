import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import type { PlayResult } from './machine'
import { MathText } from './MathText'

export type MistakeInfo = { label_id: string; hint_rule: string }

function Line({ ok, children }: { ok: boolean; children: string }) {
  const Icon = ok ? CheckCircleIcon : XCircleIcon
  return (
    <li className="flex gap-2.5">
      <Icon
        aria-hidden="true"
        weight="fill"
        className={
          ok
            ? 'text-success mt-0.5 size-5 shrink-0'
            : 'text-destructive mt-0.5 size-5 shrink-0'
        }
      />
      {children}
    </li>
  )
}

/** Summary step: what the mistake was, its rule, the explanation, and how the student did. */
export function Summary({
  result,
  hasFix,
  mistake,
  explanation,
}: {
  result: PlayResult
  /** Order and multiple-choice items have no separate fix step. */
  hasFix: boolean
  mistake?: MistakeInfo
  explanation: string
}) {
  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col gap-2" aria-label="Hasilmu">
        {hasFix ? (
          <>
            <Line ok={result.found_mistake}>
              {result.found_mistake
                ? 'Kamu menemukan kesalahannya sendiri.'
                : 'Kesalahannya ditunjukkan setelah 3 kali salah ketuk.'}
            </Line>
            <Line ok={result.fix_correct}>
              {result.fix_correct
                ? 'Perbaikanmu betul.'
                : 'Perbaikanmu belum tepat.'}
            </Line>
          </>
        ) : (
          <Line ok={result.found_mistake}>
            {result.found_mistake
              ? 'Kamu menjawab dengan benar.'
              : 'Jawaban yang benar ditunjukkan setelah 3 kali mencoba.'}
          </Line>
        )}
        {result.final_correct !== null && (
          <Line ok={result.final_correct}>
            {result.final_correct
              ? 'Jawaban akhirmu betul.'
              : 'Jawaban akhirmu belum tepat.'}
          </Line>
        )}
      </ul>

      {mistake && (
        <div className="border-border bg-card rounded-[20px] border p-4">
          <p className="text-muted-foreground text-sm">Jenis kesalahan</p>
          <p className="mt-0.5 text-lg font-semibold">{mistake.label_id}</p>
          <p className="mt-2">{mistake.hint_rule}</p>
        </div>
      )}

      <div>
        <h3 className="font-semibold">Pembahasan</h3>
        <p className="mt-1">
          <MathText text={explanation} />
        </p>
      </div>
    </div>
  )
}
