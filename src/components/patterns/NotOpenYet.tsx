import { LockSimpleIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Button } from '@/components/ui/button'
import { EmptyState } from './states'

/** An AI study page whose parent notice is still to come (src/lib/features.ts). */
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
        Fitur ini terbuka setelah orang tuamu mendapat kabar lewat email.
        Rangkuman bab dan latihan tetap bisa dipakai.
      </EmptyState>
    </DetailLayout>
  )
}
