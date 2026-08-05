import Link from 'next/link'
import './BroadcastCenterCard.css'

export function BroadcastCenterCard() {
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
