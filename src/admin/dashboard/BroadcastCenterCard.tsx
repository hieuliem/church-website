import Link from 'next/link'
import './BroadcastCenterCard.css'
import type { ServerProps } from 'payload'
import { canUseBroadcastCenter } from '@/access/roles'

export function BroadcastCenterCard({ user }: ServerProps) {
  if (!canUseBroadcastCenter({ user })) return null
  return (
    <section className="broadcast-dashboard-card">
      <div>
        <p className="broadcast-dashboard-card__eyebrow">CHỨNG NHÂN OPERATING SYSTEM</p>

        <h2>Broadcast Center</h2>

        <p>
          Review YouTube connectivity, manual fallback status, the current homepage broadcast, and
          the latest health check.
        </p>
      </div>

      <Link href="/admin/broadcast-center">Open Broadcast Center</Link>
    </section>
  )
}
