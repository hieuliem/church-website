import Link from 'next/link'
import type { ServerProps } from 'payload'

import { canUseSchoolRosters, hasRole } from '@/access/roles'

export function SchoolRostersCard({ user }: ServerProps) {
  if (!canUseSchoolRosters({ user })) return null
  const isTeacher = hasRole(user, ['school-teacher'])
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
        VSL SCHOOL · CLASS PLACEMENT
      </p>
      <h2 style={{ margin: '0 0 8px' }}>Class Rosters</h2>
      <p style={{ color: 'var(--theme-elevation-650)', margin: '0 0 18px', maxWidth: 720 }}>
        {isTeacher
          ? 'Open the privacy-minimized rosters for classes assigned to your staff profile.'
          : 'Assign teachers and assistants, place registered students, and view privacy-minimized class cards.'}
      </p>
      <Link href="/admin/school-rosters">Open Class Rosters</Link>
    </section>
  )
}
