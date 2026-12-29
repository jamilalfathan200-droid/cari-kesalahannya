import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import type { useSaveAttempts } from './useSaveAttempts'

export function UnsavedNote({
  saving,
}: {
  saving: ReturnType<typeof useSaveAttempts>
}) {
  const { unsaved, retrying, retry } = saving
  if (unsaved.length === 0) return null
  return (
    <div
      role="alert"
      className="bg-destructive-soft mt-5 w-full rounded-[14px] p-4 text-left"
    >
      <p className="font-medium">
        {unsaved.length} hasil belum tersimpan ke riwayatmu.
      </p>
      <p className="text-muted-foreground mt-1 text-sm">
        Periksa internetmu, lalu coba lagi.
      </p>
      <Button
        className="mt-3 w-full"
        onClick={() => void retry()}
        disabled={retrying}
      >
        {retrying ? <Dots>Menyimpan</Dots> : 'Coba simpan lagi'}
      </Button>
    </div>
  )
}
