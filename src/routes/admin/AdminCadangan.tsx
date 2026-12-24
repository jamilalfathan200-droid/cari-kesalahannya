import { CheckIcon, CopyIcon, KeyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

type Keys = { secret: string; open: string }

/** T-33: makes the key pair that locks the weekly backup. The secret key stays in this browser tab. */
export default function AdminCadangan() {
  const [keys, setKeys] = useState<Keys | null>(null)
  const [saved, setSaved] = useState(false)
  const [failed, setFailed] = useState(false)

  async function make() {
    setFailed(false)
    try {
      const age = await import('age-encryption')
      const secret = await age.generateX25519Identity()
      setKeys({ secret, open: await age.identityToRecipient(secret) })
    } catch {
      setFailed(true)
    }
  }

  return (
    <>
      <h2 className="text-lg font-semibold">Kunci cadangan</h2>
      <p className="mt-2">
        Data carikes disalin seminggu sekali dan dikunci. Kunci gembok ada dua:
        yang publik untuk mengunci, yang rahasia untuk membuka.
      </p>
      {!keys ? (
        <>
          <p className="text-muted-foreground mt-2 text-sm">
            Cukup dibuat sekali. Kalau dibuat lagi, cadangan lama tetap memakai
            kunci yang lama.
          </p>
          <Button className="mt-4 w-full" onClick={() => void make()}>
            <KeyIcon aria-hidden="true" />
            Buat kunci
          </Button>
          {failed && (
            <p role="alert" className="text-destructive mt-3 text-sm">
              Kunci gagal dibuat. Periksa internetmu, lalu coba lagi.
            </p>
          )}
        </>
      ) : (
        <>
          <KeyCard
            title="1. Kunci rahasia"
            note="Simpan di catatan pribadi. Jangan kirim ke siapa pun, termasuk Claude Code. Kalau hilang, cadangan tidak bisa dibuka."
            value={keys.secret}
            copyLabel="Salin kunci rahasia"
          />
          <div className="mt-4 flex items-start gap-3">
            <Checkbox
              id="kunci-disimpan"
              className="mt-0.5"
              checked={saved}
              onCheckedChange={(v) => setSaved(v === true)}
            />
            <Label htmlFor="kunci-disimpan" className="leading-snug">
              Kunci rahasia sudah saya simpan
            </Label>
          </div>
          {saved && (
            <KeyCard
              title="2. Kunci publik"
              note="Yang ini bukan rahasia. Kirim ke Claude Code untuk dipasang."
              value={keys.open}
              copyLabel="Salin kunci publik"
            />
          )}
        </>
      )}
    </>
  )
}

function KeyCard({
  title,
  note,
  value,
  copyLabel,
}: {
  title: string
  note: string
  value: string
  copyLabel: string
}) {
  const [copied, setCopied] = useState<boolean | null>(null)
  return (
    <section className="bg-card mt-4 rounded-[20px] border p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 text-sm">{note}</p>
      <p className="bg-muted mt-3 rounded-[14px] p-3 font-mono text-sm break-all select-all">
        {value}
      </p>
      <Button
        variant="outline"
        className="mt-3 w-full"
        onClick={() =>
          void navigator.clipboard.writeText(value).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        {copied ? (
          <CheckIcon aria-hidden="true" />
        ) : (
          <CopyIcon aria-hidden="true" />
        )}
        {copyLabel}
      </Button>
      <p role="status" className="text-muted-foreground mt-2 text-sm">
        {copied === true && 'Tersalin.'}
        {copied === false &&
          'Tidak bisa menyalin. Tekan lama tulisannya, lalu pilih Salin.'}
      </p>
    </section>
  )
}
