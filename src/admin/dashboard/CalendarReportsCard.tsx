import Link from 'next/link'

import './CalendarReportsCard.css'
import type { ServerProps } from 'payload'
import { canUseCalendarTools } from '@/access/roles'

export function CalendarReportsCard({ user }: ServerProps) {
  if (!canUseCalendarTools({ user })) return null
  return (
    <section className="calendar-reports-card">
      <div>
        <p>PASTORAL PLANNING</p>
        <h2>Calendar Reports</h2>
        <span>
          Export liturgical days, parish song sets, resources, and activities for any month, year,
          or custom period.
        </span>
      </div>
      <Link href="/admin/calendar-reports">Prepare a report</Link>
    </section>
  )
}
