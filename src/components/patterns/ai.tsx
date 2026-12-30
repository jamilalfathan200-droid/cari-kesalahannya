import { CheckIcon, FlagIcon } from '@phosphor-icons/react'
import { useId, useState, type FormEvent } from 'react'
import { FieldError } from '@/components/patterns/form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { aiTimings, reportAi, type ReportRef } from '@/lib/ai'
import { useProfile } from '@/lib/session'
import { live } from '@/lib/supabase'

/** Plain label on everything the AI made or checked (PRD F-06). No icon: AI icons read as hype (antislop R-04). */
export function AiBadge({
  children = 'Dibuat oleh AI',
}: {
  children?: string
}) {
  return <Badge variant="muted">{children}</Badge>
}

/** "Laporkan" for a wrong AI hint or step. Live with a target, the note goes to ai_reports for the admin. */
export function ReportButton({
  what,
  target,
}: {
  what: string
  target?: ReportRef
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const sends = live && target

  if (sent) {
    return (
      <p
        role="status"
        className="text-muted-foreground flex min-h-11 items-center gap-1.5 text-sm"
      >
        <CheckIcon aria-hidden="true" className="size-4" weight="bold" />
        Terima kasih, laporanmu tercatat.
      </p>
    )
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (sends) {
      setBusy(true)
      setFailed(false)
      try {
        await reportAi(target, note)
      } catch {
        setFailed(true)
        return
      } finally {
        setBusy(false)
      }
    }
    setOpen(false)
    setSent(true)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <FlagIcon aria-hidden="true" />
          Laporkan
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[20px]">
        <DialogHeader className="text-left">
          <DialogTitle className="pr-10">Laporkan {what}</DialogTitle>
          <DialogDescription>
            Kalau ada yang keliru, tulis singkat di sini. Tim carikes akan
            memeriksanya.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor={id} className="text-base">
              Apa yang keliru? (boleh dikosongkan)
            </Label>
            <textarea
              id={id}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
              className="border-input bg-field placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring mt-2 w-full rounded-[14px] border px-4 py-3 text-base outline-none focus-visible:ring-[3px]"
            />
            {target?.excerpt && (
              <p className="text-muted-foreground mt-1 text-sm">
                {target.table === 'chapters'
                  ? 'Pertanyaanmu dan jawaban AI ini ikut terkirim ke tim carikes.'
                  : 'Rangkuman dan kuis ini ikut terkirim ke tim carikes.'}
              </p>
            )}
            {!sends && (
              <p className="text-muted-foreground mt-1 text-sm">
                Prototipe: laporan belum benar-benar dikirim.
              </p>
            )}
          </div>
          {failed && (
            <div role="alert">
              <FieldError id={`${id}-fail`}>
                Laporan belum terkirim. Periksa internetmu, lalu coba lagi.
              </FieldError>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Batal
              </Button>
            </DialogClose>
            <Button type="submit" disabled={busy}>
              {busy ? <Dots>Mengirim</Dots> : 'Kirim laporan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Where the waiting time goes, for the owner: production logs are out of reach on a phone. A failed call shows its error code. */
export function AiTiming({ open }: { open?: boolean }) {
  if (useProfile().role !== 'admin' || aiTimings.length === 0) return null
  return (
    <details open={open} className="text-muted-foreground mt-8 text-sm">
      <summary className="flex min-h-11 cursor-pointer items-center">
        Waktu AI (hanya terlihat oleh admin)
      </summary>
      <ul className="flex flex-col gap-1 break-words">
        {aiTimings.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </details>
  )
}
