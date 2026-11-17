import Link from 'next/link'
import type { ServerProps } from 'payload'

import { hasRole } from '@/access/roles'

import './OperationsDashboard.css'

export function OperationsDashboardCard({ user }: ServerProps) {
  if (!hasRole(user, ['administrator'])) return null

  return (
    <section className="operations-dashboard-card">
      <div>
        <p>CHỨNG NHÂN OPERATING SYSTEM</p>
        <h2>Operations Dashboard</h2>
        <p>Review production health, containers, deployments, and pull request previews.</p>
      </div>
      <Link href="/admin/operations">Open dashboard</Link>
    </section>
  )
}
