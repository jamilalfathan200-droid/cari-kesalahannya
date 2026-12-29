import {
  CameraIcon,
  FileArrowUpIcon,
  HourglassMediumIcon,
  ImageIcon,
} from '@phosphor-icons/react'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
} from 'react'
import { AiTiming } from '@/components/patterns/ai'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { compressImage } from '@/lib/image'
import { isPdf, openPdf, type Pdf } from '@/lib/pdf'
import { PdfPages } from './PdfPages'

type Photo =
  | { state: 'none' }
  | { state: 'busy' }
  | { state: 'ready'; url: string; blob: Blob }
  | { state: 'error' }

/** Take or choose one photo, look at it, send it (DESIGN.md "Photo picker"). The photo is shrunk and loses its location first. */
export function PhotoField({
  alt,
  sending,
  sendingLabel,
  files,
  error,
  onPick,
  onSend,
}: {
  alt: string
  sending: boolean
  sendingLabel: string
  /** Also take a file: an image, or one page of a PDF. */
  files?: boolean
  /** Why the last send failed. */
  error: string
  /** A new photo was chosen, so the old error no longer counts. */
  onPick: () => void
  onSend: (photo: Blob) => void
}) {
  const [photo, setPhoto] = useState<Photo>({ state: 'none' })
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const upload = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [pdf, setPdf] = useState<{ doc: Pdf; page: number } | null>(null)
  const [turning, setTurning] = useState(false)

  const doc = pdf?.doc
  useEffect(() => () => doc?.close(), [doc])

  // Free the preview's memory when it is replaced or the page closes.
  const url = photo.state === 'ready' ? photo.url : null
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same photo be picked again
    if (!file) return
    setPhoto({ state: 'busy' })
    setPdf(null)
    onPick()
    try {
      if (files && isPdf(file)) {
        const doc = await openPdf(file)
        setPdf({ doc, page: 1 })
        show(await doc.image(1))
      } else show(await compressImage(file))
    } catch {
      setPhoto({ state: 'error' })
    }
  }

  const show = (blob: Blob) =>
    setPhoto({ state: 'ready', url: URL.createObjectURL(blob), blob })

  async function turn(page: number) {
    if (!pdf || turning) return
    setTurning(true)
    onPick()
    try {
      show(await pdf.doc.image(page))
      setPdf({ ...pdf, page })
    } catch {
      setPhoto({ state: 'error' })
    } finally {
      setTurning(false)
    }
  }

  function startOver() {
    setPhoto({ state: 'none' })
    setPdf(null)
    onPick()
    heading.current?.focus()
  }

  return (
    <section aria-labelledby="foto-title">
      <h2
        ref={heading}
        id="foto-title"
        tabIndex={-1}
        className="font-medium outline-none"
      >
        {files ? 'Foto atau file' : 'Foto'}
      </h2>
      <FileInput ref={camera} capture="environment" onChange={pick} />
      <FileInput ref={gallery} onChange={pick} />
      {files && (
        <FileInput
          ref={upload}
          accept="image/*,application/pdf,.pdf"
          onChange={pick}
        />
      )}

      {photo.state === 'ready' ? (
        <div className="mt-2 flex flex-col gap-3">
          <img
            src={photo.url}
            alt={alt}
            className="bg-muted max-h-80 w-full rounded-[20px] border object-contain"
          />
          {pdf && pdf.doc.pages > 1 && (
            <PdfPages
              page={pdf.page}
              pages={pdf.doc.pages}
              busy={turning}
              disabled={sending}
              onTurn={(n) => void turn(n)}
            />
          )}
          <Button
            variant="outline"
            disabled={sending || turning}
            onClick={() => (files ? startOver() : camera.current?.click())}
          >
            {!files && <CameraIcon aria-hidden="true" />}
            {files ? 'Ganti foto atau file' : 'Ganti foto'}
          </Button>
          <Button
            size="lg"
            disabled={sending || turning}
            onClick={() => onSend(photo.blob)}
          >
            {sending ? (
              <Dots>{sendingLabel}</Dots>
            ) : pdf ? (
              'Kirim halaman ini'
            ) : (
              'Kirim foto'
            )}
          </Button>
          {error && (
            <div role="alert">
              <FieldError id="kirim-error">{error}</FieldError>
            </div>
          )}
          {error && <AiTiming open />}
        </div>
      ) : photo.state === 'busy' ? (
        <p
          role="status"
          className="text-muted-foreground mt-2 flex items-center gap-2 py-6"
        >
          <HourglassMediumIcon aria-hidden="true" className="size-5" />
          {files ? 'Menyiapkan file...' : 'Menyiapkan foto...'}
        </p>
      ) : (
        <div className="mt-2 flex flex-col gap-3">
          <Button size="lg" onClick={() => camera.current?.click()}>
            <CameraIcon aria-hidden="true" />
            Ambil foto
          </Button>
          <Button variant="outline" onClick={() => gallery.current?.click()}>
            <ImageIcon aria-hidden="true" />
            Pilih dari galeri
          </Button>
          {files && (
            <Button variant="outline" onClick={() => upload.current?.click()}>
              <FileArrowUpIcon aria-hidden="true" />
              Unggah file (PDF atau gambar)
            </Button>
          )}
          {photo.state === 'error' && (
            <div role="alert">
              <FieldError id="foto-error">
                {files
                  ? 'File ini tidak bisa dibuka. Pakai gambar atau PDF tanpa kata sandi. File Word perlu disimpan sebagai PDF dulu.'
                  : 'Foto ini tidak bisa dibuka. Coba ambil foto lagi atau pilih foto lain.'}
              </FieldError>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

/** Opened by the buttons above, so it is hidden from everyone. */
const FileInput = (props: ComponentProps<'input'>) => (
  <input
    type="file"
    accept="image/*"
    className="hidden"
    aria-hidden="true"
    tabIndex={-1}
    {...props}
  />
)
