import {
  CameraIcon,
  FileArrowUpIcon,
  HourglassMediumIcon,
  ImageIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { compressImage } from '@/lib/image'
import { isPdf, openPdf, type Pdf } from '@/lib/pdf'

export type Page = { id: number; url: string; blob: Blob }

let lastId = 0

const cannotOpen =
  'File ini tidak bisa dibuka. Pakai gambar atau PDF tanpa kata sandi. File Word perlu disimpan sebagai PDF dulu.'

/** Collect book pages from the camera, the gallery or a file; a PDF asks which pages (DESIGN.md "Page picker"). */
export function PagePicker({
  pages,
  max,
  onChange,
}: {
  pages: Page[]
  max: number
  onChange: (pages: Page[]) => void
}) {
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const upload = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pdf, setPdf] = useState<Pdf | null>(null)
  useEffect(() => () => pdf?.close(), [pdf])

  const room = max - pages.length

  const add = (blobs: Blob[]) =>
    onChange([
      ...pages,
      ...blobs.map((blob) => ({
        id: ++lastId,
        url: URL.createObjectURL(blob),
        blob,
      })),
    ])

  function remove(page: Page) {
    URL.revokeObjectURL(page.url)
    onChange(pages.filter((p) => p !== page))
  }

  async function addPdfPages(doc: Pdf, from: number, to: number) {
    const blobs: Blob[] = []
    for (let n = from; n <= to; n++) blobs.push(await doc.image(n))
    add(blobs)
  }

  async function work(run: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await run()
    } catch {
      setError(cannotOpen)
    } finally {
      setBusy(false)
    }
  }

  function pick(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])]
    e.target.value = '' // lets the same file be picked again
    if (files.length === 0) return
    setPdf(null)
    void work(async () => {
      const file = files.find(isPdf)
      if (file) {
        const doc = await openPdf(file)
        if (doc.pages > 1) return setPdf(doc)
        await addPdfPages(doc, 1, 1)
        return doc.close()
      }
      const blobs: Blob[] = []
      for (const f of files.slice(0, room)) blobs.push(await compressImage(f))
      add(blobs)
      if (files.length > room)
        setError(`Paling banyak ${max} halaman. Sisanya tidak ikut diambil.`)
    })
  }

  const input = {
    type: 'file',
    className: 'hidden',
    'aria-hidden': true,
    tabIndex: -1,
    onChange: pick,
  } as const

  return (
    <section aria-labelledby="halaman-title">
      <h2 id="halaman-title" className="font-medium">
        Materi yang mau dirangkum
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Boleh lebih dari satu, paling banyak {max} halaman.
      </p>
      <input {...input} ref={camera} accept="image/*" capture="environment" />
      <input {...input} ref={gallery} accept="image/*" multiple />
      <input
        {...input}
        ref={upload}
        accept="image/*,application/pdf,.pdf"
        multiple
      />

      {pages.length > 0 && (
        <ol className="mt-3 grid grid-cols-3 gap-2">
          {pages.map((p, i) => (
            <li key={p.id} className="relative">
              <img
                src={p.url}
                alt={`Halaman ${i + 1}`}
                className="bg-muted aspect-3/4 w-full rounded-[14px] border object-cover"
              />
              <span className="bg-ink text-ink-foreground absolute bottom-1.5 left-1.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums">
                {i + 1}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="absolute top-1 right-1"
                aria-label={`Hapus halaman ${i + 1}`}
                onClick={() => remove(p)}
              >
                <TrashIcon aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ol>
      )}

      {busy ? (
        <p
          role="status"
          className="text-muted-foreground mt-3 flex items-center gap-2 py-6"
        >
          <HourglassMediumIcon aria-hidden="true" className="size-5" />
          Menyiapkan halaman...
        </p>
      ) : pdf && room > 0 ? (
        <PdfRange
          key={`${pdf.pages}-${room}`}
          total={pdf.pages}
          room={room}
          onCancel={() => setPdf(null)}
          onTake={(from, to) =>
            void work(async () => {
              await addPdfPages(pdf, from, to)
              setPdf(null)
            })
          }
        />
      ) : room > 0 ? (
        <div className="mt-3 flex flex-col gap-3">
          <Button
            size="lg"
            variant={pages.length ? 'outline' : 'default'}
            onClick={() => upload.current?.click()}
          >
            <FileArrowUpIcon aria-hidden="true" />
            Unggah file (PDF atau gambar)
          </Button>
          <Button variant="outline" onClick={() => camera.current?.click()}>
            <CameraIcon aria-hidden="true" />
            Foto materi
          </Button>
          <Button variant="outline" onClick={() => gallery.current?.click()}>
            <ImageIcon aria-hidden="true" />
            Pilih dari galeri
          </Button>
        </div>
      ) : (
        <p className="text-muted-foreground mt-3 text-sm">
          Sudah {max} halaman. Hapus satu kalau mau menggantinya.
        </p>
      )}
      <div role="alert">
        {error && <FieldError id="file-error">{error}</FieldError>}
      </div>
    </section>
  )
}

/** Which pages of the PDF to take. Only those are drawn and sent. */
function PdfRange({
  total,
  room,
  onTake,
  onCancel,
}: {
  total: number
  room: number
  onTake: (from: number, to: number) => void
  onCancel: () => void
}) {
  const id = useId()
  const [from, setFrom] = useState('1')
  const [to, setTo] = useState(String(Math.min(total, room)))
  const [error, setError] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    const [a, b] = [Number(from), Number(to)]
    if (!a || !b || a > b || b > total)
      return setError(`Isi angka dari 1 sampai ${total}, urut dari kecil.`)
    if (b - a + 1 > room)
      return setError(`Paling banyak ${room} halaman sekali ambil.`)
    onTake(a, b)
  }

  const field = (label: string, value: string, set: (v: string) => void) => (
    <div className="min-w-0 flex-1">
      <label htmlFor={`${id}-${label}`} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={`${id}-${label}`}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          set(e.target.value.replace(/\D/g, ''))
          setError('')
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 text-center tabular-nums"
      />
    </div>
  )

  return (
    <form
      noValidate
      onSubmit={submit}
      className="bg-card mt-3 flex flex-col gap-3 rounded-[20px] border p-4"
    >
      <p>
        PDF ini punya <strong className="font-semibold">{total}</strong>{' '}
        halaman. Mana yang mau dirangkum?
      </p>
      <div className="flex gap-3">
        {field('Dari halaman', from, setFrom)}
        {field('Sampai halaman', to, setTo)}
      </div>
      <div role="alert">
        {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      </div>
      <Button type="submit">Ambil halaman ini</Button>
      <Button type="button" variant="ghost" onClick={onCancel}>
        Batal
      </Button>
    </form>
  )
}
