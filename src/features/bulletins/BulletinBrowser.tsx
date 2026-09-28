'use client'

import { useSearchParams } from 'next/navigation'
import type { FolderBulletin } from './types'
import { BulletinContent } from './BulletinContent'

export function BulletinBrowser({ bulletins }: { bulletins: FolderBulletin[] }) {
  const searchParams = useSearchParams()
  return <BulletinContent bulletins={bulletins} issue={searchParams.get('issue')} />
}
