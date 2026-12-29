import {
  CameraIcon,
  HourglassMediumIcon,
  ImageIcon,
} from '@phosphor-icons/react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { AiTiming } from '@/components/patterns/ai'
import { FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { compressImage } from '@/lib/image'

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
  error,
  onPick,
  onSend,
}: {
  alt: string
  sending: boolean
  sendingLabel: string
  /** Why the last send failed. */
  error: string
  /** A new photo was chosen, so the old error no longer counts. */
  onPick: () => void
  onSend: (photo: Blob) => void
}) {
  const [photo, setPhoto] = useState<Photo>({ state: 'none' })
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)

  // Free the preview's memory when it is replaced or the page closes.
  const url = photo.state === 'ready' ? photo.url : null
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same photo be picked again
    if (!file) return
    setPhoto({ state: 'busy' })
    onPick()
    try {
      const blob = await compressImage(file)
      setPhoto({ state: 'ready', url: URL.createObjectURL(blob), blob })
    } catch {
      setPhoto({ state: 'error' })
    }
  }

  const fileInput = (ref: typeof camera, capture: boolean) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={capture ? 'environment' : undefined}
      className="hidden"
      aria-hidden="true"
      tabIndex={-1}
      onChange={pick}
    />
  )

  return (
    <section aria-labelledby="foto-title">
      <h2 id="foto-title" className="font-medium">
        Foto
      </h2>
      {fileInput(camera, true)}
      {fileInput(gallery, false)}

      {photo.state === 'ready' ? (
        <div className="mt-2 flex flex-col gap-3">
          <img
            src={photo.url}
            alt={alt}
            className="bg-muted max-h-80 w-full rounded-[20px] border object-contain"
          />
          <Button
            variant="outline"
            disabled={sending}
            onClick={() => camera.current?.click()}
          >
            <CameraIcon aria-hidden="true" />
            Ganti foto
          </Button>
          <Button
            size="lg"
            disabled={sending}
            onClick={() => onSend(photo.blob)}
          >
            {sending ? <Dots>{sendingLabel}</Dots> : 'Kirim foto'}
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
          Menyiapkan foto...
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
          {photo.state === 'error' && (
            <div role="alert">
              <FieldError id="foto-error">
                Foto ini tidak bisa dibuka. Coba ambil foto lagi atau pilih foto
                lain.
              </FieldError>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
