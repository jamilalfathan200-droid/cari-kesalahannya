import { EnvelopeSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { FieldError } from '@/components/patterns/form'
import { LoadFailed, LoadingState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { AiError, invoke } from '@/lib/ai'
import { useQuery } from '@/lib/queries'
import { live, supabase } from '@/lib/supabase'

/** Students whose parents still need the notice about the study tools. */
async function waiting() {
  if (!live) return 3
  const db = await supabase()
  const { count, error } = await db
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .is('study_ai_notice_at', null)
    .not('parent_notified_at', 'is', null)
  if (error) throw error
  return count ?? 0
}

/** T-68: the owner emails the parents, which opens the study tools for those students. */
export default function AdminKabar() {
  const loaded = useQuery('study-ai-notice', waiting)
  const [left, setLeft] = useState<number | null>(null)
  const [sent, setSent] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (loaded.state === 'loading') return <LoadingState />
  if (loaded.state === 'error')
    return <LoadFailed title="Data belum bisa dimuat" onRetry={loaded.retry} />
  const rest = left ?? loaded.data

  async function send() {
    setBusy(true)
    setError('')
    try {
      const r = live
        ? await invoke<{ sent: number; left: number }>('announce-study-ai', {})
        : { sent: rest, left: 0 }
      setSent(r.sent)
      setLeft(r.left)
    } catch (e) {
      setError(
        e instanceof AiError ? e.message : 'Email belum terkirim. Coba lagi.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h2 className="text-lg font-semibold">Kabar ke orang tua</h2>
      <p className="mt-2">
        Rangkum materi dan Tanya tutor AI terbuka untuk seorang siswa setelah
        orang tuanya mendapat email tentang fitur itu. Siswa baru mendapatnya
        otomatis saat mendaftar.
      </p>
      <p className="mt-4 text-lg font-semibold">
        {rest === 0
          ? 'Semua orang tua sudah diberi kabar.'
          : `${rest} orang tua belum diberi kabar.`}
      </p>
      {rest > 0 && (
        <Button
          size="lg"
          className="mt-4 w-full"
          disabled={busy}
          onClick={() => void send()}
        >
          {busy ? (
            <Dots>Mengirim</Dots>
          ) : (
            <>
              <EnvelopeSimpleIcon aria-hidden="true" />
              Kirim email dan buka fiturnya
            </>
          )}
        </Button>
      )}
      <p role="status" className="text-muted-foreground mt-3 text-sm">
        {sent !== null &&
          `${sent} email terkirim.${rest > 0 ? ' Tekan lagi untuk sisanya. Kalau tetap tidak berkurang, coba lagi besok.' : ''}`}
      </p>
      <div role="alert">
        {error && <FieldError id="kabar-error">{error}</FieldError>}
      </div>
    </>
  )
}
