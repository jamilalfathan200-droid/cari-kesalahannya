import { CheckIcon } from '@phosphor-icons/react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import type { PlayableItem } from '@/types/domain'
import { ResultNote } from './Feedback'
import type { Checked } from './machine'
import { MathText } from './MathText'
import { shuffle } from './shuffle'

type AnswerFormProps = {
  label: string
  hint?: string
  mono?: boolean
  /** A server check is running: the button waits and says so. */
  busy?: boolean
  /** The student starts typing: time to wake the server that will check it. */
  onStart?: () => void
  onSubmit: (answer: string) => void
}

/** One text answer with its own "Periksa jawaban" button. Used for the typed fix and the final answer. */
export function AnswerForm({
  label,
  hint,
  mono,
  busy = false,
  onStart,
  onSubmit,
}: AnswerFormProps) {
  const id = useId()
  const [value, setValue] = useState('')
  const [empty, setEmpty] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!value.trim()) {
      setEmpty(true)
      input.current?.focus()
      return
    }
    onSubmit(value)
  }

  const describedBy =
    [hint && `${id}-hint`, empty && `${id}-error`].filter(Boolean).join(' ') ||
    undefined
  return (
    <form noValidate onSubmit={submit}>
      <Label htmlFor={id} className="text-base">
        {label}
      </Label>
      {hint && (
        <p id={`${id}-hint`} className="text-muted-foreground text-sm">
          {hint}
        </p>
      )}
      <Input
        ref={input}
        id={id}
        className={cn('mt-2', mono && 'font-mono')}
        value={value}
        onFocus={onStart}
        onChange={(e) => {
          setValue(e.target.value)
          setEmpty(false)
        }}
        // Keyboards must not "fix" the answer for the student.
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize={mono ? 'none' : 'sentences'}
        spellCheck={false}
        enterKeyHint="done"
        aria-invalid={empty || undefined}
        aria-describedby={describedBy}
      />
      {empty && (
        <FieldError id={`${id}-error`}>Tulis jawabanmu dulu.</FieldError>
      )}
      <Button type="submit" className="mt-4 w-full" disabled={busy}>
        {busy ? <Dots>Memeriksa</Dots> : 'Periksa jawaban'}
      </Button>
    </form>
  )
}

function OptionList({
  options,
  mono,
  onSubmit,
}: {
  options: string[]
  mono: boolean
  onSubmit: (answer: string) => void
}) {
  const name = useId()
  const [picked, setPicked] = useState<string | null>(null)
  const [empty, setEmpty] = useState(false)
  const first = useRef<HTMLInputElement>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (picked === null) {
      setEmpty(true)
      first.current?.focus()
      return
    }
    onSubmit(picked)
  }

  return (
    <form noValidate onSubmit={submit}>
      <fieldset aria-describedby={empty ? `${name}-error` : undefined}>
        <legend className="sr-only">Pilih bagian yang benar</legend>
        <div className="flex flex-col gap-2.5">
          {options.map((o, i) => {
            const checked = picked === o
            return (
              <label
                key={o}
                className={cn(
                  'has-focus-visible:ring-ring has-focus-visible:ring-offset-background flex min-h-14 items-start gap-3 rounded-[20px] border p-4 transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-offset-2',
                  checked
                    ? 'border-primary bg-primary/10'
                    : 'border-input bg-card hover:bg-accent',
                )}
              >
                <input
                  ref={i === 0 ? first : undefined}
                  type="radio"
                  name={name}
                  className="sr-only"
                  checked={checked}
                  onChange={() => {
                    setPicked(o)
                    setEmpty(false)
                  }}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2',
                    checked
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input',
                  )}
                >
                  {checked && <CheckIcon weight="bold" className="size-3" />}
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 break-words',
                    mono && 'font-mono whitespace-pre-wrap',
                  )}
                >
                  {mono ? o : <MathText text={o} />}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      {empty && (
        <FieldError id={`${name}-error`}>Pilih salah satu dulu.</FieldError>
      )}
      <Button type="submit" className="mt-4 w-full">
        Periksa jawaban
      </Button>
    </form>
  )
}

const typedHint: Partial<Record<PlayableItem['item_type'], string>> = {
  step_error:
    'Tulis ulang langkahnya. Desimal boleh pakai koma, satuan boleh ditulis seperti km/jam.',
  sentence_error:
    'Tulis ulang kalimatnya, atau cukup bagian yang kamu perbaiki.',
  code_error: 'Tulis ulang baris kodenya.',
}

/** Answer area of the fix step: shuffled options and/or a typed answer, then the result. */
export function FixPanel({
  item,
  result,
  onCheck,
  last,
}: {
  item: PlayableItem
  result: Checked | null
  onCheck: (answer: string) => void
  /** Nothing is asked after this answer. */
  last?: boolean
}) {
  const [options] = useState(() => shuffle(item.fix_options ?? []))
  const mono = item.item_type === 'code_error'

  if (result) {
    return (
      <div className="flex flex-col gap-3">
        <p>
          <span className="text-muted-foreground">Jawabanmu: </span>
          <span className={cn('font-semibold', mono && 'font-mono')}>
            {result.answer}
          </span>
        </p>
        <ResultNote correct={result.correct} last={last}>
          {!result.correct && item.correct_segment && (
            <>
              Yang benar:{' '}
              <span className={cn('font-semibold', mono && 'font-mono')}>
                {mono ? (
                  item.correct_segment
                ) : (
                  <MathText text={item.correct_segment} />
                )}
              </span>
            </>
          )}
        </ResultNote>
      </div>
    )
  }

  const typed = (
    <AnswerForm
      label="Bagian yang benar"
      hint={typedHint[item.item_type]}
      mono={mono}
      onSubmit={onCheck}
    />
  )
  const picker = <OptionList options={options} mono={mono} onSubmit={onCheck} />
  if (options.length === 0) return typed
  if (item.check_method === 'choice') return picker
  return (
    <Tabs defaultValue="pilih">
      <TabsList aria-label="Cara memperbaiki">
        <TabsTrigger value="pilih">Pilih jawaban</TabsTrigger>
        <TabsTrigger value="ketik">Ketik sendiri</TabsTrigger>
      </TabsList>
      <TabsContent value="pilih">{picker}</TabsContent>
      <TabsContent value="ketik">{typed}</TabsContent>
    </Tabs>
  )
}
