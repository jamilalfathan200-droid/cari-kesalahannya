import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/** Which page of the PDF is shown and sent: one back, one on, or type a number. */
export function PdfPages({
  page,
  pages,
  busy,
  disabled,
  onTurn,
}: {
  page: number
  pages: number
  /** The next page is being drawn. */
  busy: boolean
  disabled: boolean
  onTurn: (page: number) => void
}) {
  const id = useId()
  const [typed, setTyped] = useState(String(page))

  function turn(n: number) {
    setTyped(String(n))
    if (n !== page) onTurn(n)
  }
  const go = () =>
    turn(Math.min(pages, Math.max(1, Number.parseInt(typed) || page)))

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        go()
      }}
    >
      <label htmlFor={id} className="font-medium">
        Halaman yang dirangkum
      </label>
      <div className="mt-2 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label="Halaman sebelumnya"
          disabled={disabled || busy || page === 1}
          onClick={() => turn(page - 1)}
        >
          <CaretLeftIcon aria-hidden="true" />
        </Button>
        <Input
          id={id}
          inputMode="numeric"
          enterKeyHint="go"
          autoComplete="off"
          value={typed}
          disabled={disabled}
          onChange={(e) => setTyped(e.target.value.replace(/\D/g, ''))}
          onBlur={go}
          aria-describedby={`${id}-total`}
          className="flex-1 text-center tabular-nums"
        />
        <span id={`${id}-total`} className="shrink-0 tabular-nums">
          dari {pages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label="Halaman berikutnya"
          disabled={disabled || busy || page === pages}
          onClick={() => turn(page + 1)}
        >
          <CaretRightIcon aria-hidden="true" />
        </Button>
      </div>
      <p role="status" className="text-muted-foreground mt-1 text-sm">
        {busy ? 'Membuka halaman...' : `Halaman ${page} yang akan dikirim.`}
      </p>
    </form>
  )
}
