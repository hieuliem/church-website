import Link from 'next/link'
import type { ServerProps } from 'payload'

import { canUseSchoolDataTools } from '@/access/roles'

export function VSLAssistedRegistrationCard({ user }: ServerProps) {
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
                VSL SCHOOL · FAMILY SUPPORT
            </p>

            <h2 style={{ margin: '0 0 8px' }}>Assisted Registration</h2>

            <p
                style={{
                    color: 'var(--theme-elevation-650)',
                    margin: '0 0 18px',
                    maxWidth: 720,
                }}
            >
                Help a parent or guardian complete a VSL registration in person without bypassing secure
                Family Portal verification.
            </p>

            <Link href="/admin/vsl-assisted-registration">Open Assisted Registration</Link>
        </section>
    )
}