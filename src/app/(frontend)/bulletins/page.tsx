import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getFolderBulletins } from '@/features/bulletins'
import { BulletinBrowser } from '@/features/bulletins/BulletinBrowser'
import { BulletinContent } from '@/features/bulletins/BulletinContent'

export const metadata: Metadata = {
  title: 'Weekly Bulletin | Chứng Nhân',
  description:
    'Read or download the latest weekly bulletin from Vietnamese Martyrs Church in Richmond, Virginia.',
}

export const revalidate = 3600

export default async function BulletinsPage() {
  const bulletins = await getFolderBulletins(10)
  return (
    <Suspense fallback={<BulletinContent bulletins={bulletins} />}>
      <BulletinBrowser bulletins={bulletins} />
    </Suspense>
  )
}
