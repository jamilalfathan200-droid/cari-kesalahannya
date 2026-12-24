import {
  CameraIcon,
  CheckCircleIcon,
  HourglassMediumIcon,
  ImageIcon,
} from '@phosphor-icons/react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { AiTiming } from '@/components/patterns/ai'
import { ChoiceGroup, FieldError } from '@/components/patterns/form'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { subjects } from '@/data/subjects'
import { AiError, startPhotoSession, type PhotoMode, wake } from '@/lib/ai'
import { compressImage } from '@/lib/image'
import { photoSessionKey } from '@/lib/prototype'
import { useProfile } from '@/lib/session'
import { live } from '@/lib/supabase'
import { allowedSubjects } from '@/lib/visibility'
import type { SubjectSlug } from '@/types/domain'

const modes: { value: PhotoMode; label: string }[] = [
  { value: 'check', label: 'Periksa jawabanku' },
  { value: 'guide', label: 'Bimbing aku mengerjakan' },
]

const tips = [
  'Soal dan semua langkah jawabanmu masuk ke foto.',
  'Cahaya cukup terang dan tulisan tidak buram.',
  'Satu soal untuk satu foto.',
]

type Photo =
  | { state: 'none' }
  | { state: 'busy' }
  | { state: 'ready'; url: string; blob: Blob }
  | { state: 'error' }

export default function Foto() {
  const profile = useProfile()
  const navigate = useNavigate()
  const options = allowedSubjects(profile, subjects).map((s) => ({
    value: s.slug,
    label: s.name,
  }))
  const [subject, setSubject] = useState<SubjectSlug[]>([])
  const [subjectError, setSubjectError] = useState(false)
  const [mode, setMode] = useState<PhotoMode[]>(['check'])
  const guide = mode[0] === 'guide'
  const [photo, setPhoto] = useState<Photo>({ state: 'none' })
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)

  // Free the preview's memory when it is replaced or the page closes.
  const url = photo.state === 'ready' ? photo.url : null
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  useEffect(() => {
    if (live) wake('read-photo')
  }, [])

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same photo be picked again
    if (!file) return
    setPhoto({ state: 'busy' })
    setSendError('')
    try {
      const blob = await compressImage(file)
      setPhoto({ state: 'ready', url: URL.createObjectURL(blob), blob })
    } catch {
      setPhoto({ state: 'error' })
    }
  }

  async function send() {
    const slug = subject[0]
    if (!slug) {
      setSubjectError(true)
      document.getElementById('field-subject')?.focus()
      return
    }
    if (live && photo.state === 'ready') {
      setSending(true)
      setSendError('')
      try {
        navigate(`/foto/${await startPhotoSession(slug, photo.blob, mode[0])}`)
      } catch (e) {
        setSendError(
          e instanceof AiError
            ? e.message
            : 'Fotonya belum terkirim. Coba lagi, ya.',
        )
        setSending(false)
      }
      return
    }
    const id = `contoh-${slug}`
    try {
      sessionStorage.removeItem(photoSessionKey(id)) // a new photo starts a new session
    } catch {
      // Storage blocked: the session page starts fresh anyway.
    }
    navigate(`/foto/${id}`)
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
    <>
      <PageHeader title="Foto PR" />
      <p className="text-muted-foreground mt-1">
        {guide
          ? 'Potret soalnya saja. Aku beri tugas langkah demi langkah, kamu yang mengerjakan.'
          : 'Potret soal dan jawabanmu. Kamu dapat petunjuk dulu, bukan langsung jawabannya.'}
      </p>

      <div className="bg-card mt-5 flex flex-col gap-6 rounded-[20px] border p-5">
        <ChoiceGroup
          name="subject"
          legend="Mapel"
          type="radio"
          options={options}
          value={subject}
          onChange={(v) => {
            setSubject(v)
            setSubjectError(false)
          }}
          error={subjectError ? 'Pilih mapelnya dulu.' : undefined}
        />

        {/* shortcut: guide mode has no prototype sample, so the choice shows in live mode only. */}
        {live && (
          <ChoiceGroup
            name="mode"
            legend="Mau dibantu apa?"
            type="radio"
            options={modes}
            value={mode}
            onChange={(v) => v.length && setMode(v)}
          />
        )}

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
                alt="Foto PR-mu"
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
              <Button size="lg" disabled={sending} onClick={() => void send()}>
                {sending ? <Dots>Membaca fotomu</Dots> : 'Kirim foto'}
              </Button>
              {sendError && (
                <div role="alert">
                  <FieldError id="kirim-error">{sendError}</FieldError>
                </div>
              )}
              {sendError && <AiTiming open />}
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
              <Button
                variant="outline"
                onClick={() => gallery.current?.click()}
              >
                <ImageIcon aria-hidden="true" />
                Pilih dari galeri
              </Button>
              {photo.state === 'error' && (
                <div role="alert">
                  <FieldError id="foto-error">
                    Foto ini tidak bisa dibuka. Coba ambil foto lagi atau pilih
                    foto lain.
                  </FieldError>
                </div>
              )}
            </div>
          )}
        </section>

        <section aria-labelledby="tips-title">
          <h2 id="tips-title" className="font-medium">
            Supaya fotomu terbaca
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {(guide
              ? [
                  'Seluruh soal masuk ke foto, termasuk angka dan pilihannya.',
                  ...tips.slice(1),
                ]
              : tips
            ).map((t) => (
              <li key={t} className="flex gap-2.5">
                <CheckCircleIcon
                  aria-hidden="true"
                  weight="fill"
                  className="text-primary mt-0.5 size-5 shrink-0"
                />
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="text-muted-foreground mt-4 text-sm">
        Fotomu dihapus otomatis 7 hari setelah dikirim.
        {!live &&
          ' Prototipe: foto belum dikirim ke mana pun, dan hasil bacaan berikutnya hanya contoh.'}
      </p>
    </>
  )
}
