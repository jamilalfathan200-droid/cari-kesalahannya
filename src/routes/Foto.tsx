import { CheckCircleIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ChoiceGroup } from '@/components/patterns/form'
import { ListCard } from '@/components/patterns/ListCard'
import { PhotoField } from '@/components/photo/PhotoField'
import { subjects } from '@/data/subjects'
import { AiError, startPhotoSession, type PhotoMode, wake } from '@/lib/ai'
import { photoSessionKey } from '@/lib/prototype'
import { useProfile, useStudyAi } from '@/lib/session'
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

export default function Foto() {
  const profile = useProfile()
  const navigate = useNavigate()
  const mayReadPages = useStudyAi()
  const options = allowedSubjects(profile, subjects).map((s) => ({
    value: s.slug,
    label: s.name,
  }))
  const [subject, setSubject] = useState<SubjectSlug[]>([])
  const [subjectError, setSubjectError] = useState(false)
  const [mode, setMode] = useState<PhotoMode[]>(['check'])
  const guide = mode[0] === 'guide'
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  useEffect(() => {
    if (live) wake('read-photo')
  }, [])

  async function send(photo: Blob) {
    const slug = subject[0]
    if (!slug) {
      setSubjectError(true)
      document.getElementById('field-subject')?.focus()
      return
    }
    if (live) {
      setSending(true)
      setSendError('')
      try {
        navigate(`/foto/${await startPhotoSession(slug, photo, mode[0])}`)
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

  return (
    <>
      <PageHeader title="Foto PR" />
      <p className="text-muted-foreground mt-1">
        {guide
          ? 'Potret soalnya saja. Aku beri tugas langkah demi langkah, kamu yang mengerjakan.'
          : 'Potret soal dan jawabanmu. Kamu dapat petunjuk dulu, bukan langsung jawabannya.'}
      </p>

      {mayReadPages && (
        <div className="mt-5">
          <ListCard
            to="/halaman"
            title="Rangkum halaman buku"
            subtitle="Foto satu halaman materi, dapat rangkuman dan kuis."
          />
        </div>
      )}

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

        <PhotoField
          alt="Foto PR-mu"
          sending={sending}
          sendingLabel="Membaca fotomu"
          error={sendError}
          onPick={() => setSendError('')}
          onSend={(blob) => void send(blob)}
        />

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
