import Link from 'next/link'
import type { ServerProps } from 'payload'

import { canUseSchoolDataTools } from '@/access/roles'

export function SchoolDataExchangeCard({ user }: ServerProps) {
  if (!canUseSchoolDataTools({ user })) return null
  return (
    <section
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 12,
        marginBottom: 24,
        padding: 24,
      }}
    >
      <p
        style={{
          color: 'var(--theme-success-500)',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '.14em',
          margin: '0 0 8px',
        }}
      >
        VSL SCHOOL · PROTECTED DATA
      </p>
      <h2 style={{ margin: '0 0 8px' }}>School Rosters &amp; Data Exchange</h2>
      <p style={{ color: 'var(--theme-elevation-650)', margin: '0 0 18px', maxWidth: 720 }}>
        Prepare a privacy-minimized roster, a restricted emergency roster, or a controlled Excel
        round trip with preview.
      </p>
      <Link href="/admin/school-data-exchange">Open School Data Exchange</Link>
    </section>
  )
}
