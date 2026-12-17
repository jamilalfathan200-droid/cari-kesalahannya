import { CheckIcon, FlagIcon } from '@phosphor-icons/react'
import { useId, useState, type FormEvent } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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

/** Plain label on everything the AI made or checked (PRD F-06). No icon: AI icons read as hype (antislop R-04). */
export function AiBadge({
  children = 'Dibuat oleh AI',
}: {
  children?: string
}) {
  return <Badge variant="muted">{children}</Badge>
}

/** "Laporkan" for a wrong AI hint or step. shortcut: nothing is sent yet; T-25 writes the note to ai_reports. */
export function ReportButton({ what }: { what: string }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)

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

  function submit(e: FormEvent) {
    e.preventDefault()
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
              className="border-input bg-card placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring mt-2 w-full rounded-[14px] border px-4 py-3 text-base outline-none focus-visible:ring-[3px]"
            />
            <p className="text-muted-foreground mt-1 text-sm">
              Prototipe: laporan belum benar-benar dikirim.
            </p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Batal
              </Button>
            </DialogClose>
            <Button type="submit">Kirim laporan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
