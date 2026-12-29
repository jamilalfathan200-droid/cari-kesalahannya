import { LockSimpleIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Button } from '@/components/ui/button'
import { EmptyState } from './states'

/** A page that is built but not open to students yet (src/lib/features.ts). */
export function NotOpenYet({ title }: { title: string }) {
  return (
    <DetailLayout title={title}>
      <EmptyState
        title="Fitur ini belum dibuka"
        icon={LockSimpleIcon}
        action={
          <Button asChild variant="outline">
            <Link to="/">Kembali ke Beranda</Link>
          </Button>
        }
      >
        Kami masih memastikan aturannya untuk siswa. Rangkuman bab dan latihan
        tetap bisa dipakai.
      </EmptyState>
    </DetailLayout>
  )
}
