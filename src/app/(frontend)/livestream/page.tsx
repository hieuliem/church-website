import type { Metadata } from 'next'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { LivestreamHero } from '@/features/livestream/components/LivestreamHero'
import { getCurrentBroadcast } from '@/integrations/broadcast/server'
import { safeLoad } from '@/lib/safe-loader'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Livestream | Chứng Nhân',
  description: 'Watch Sunday Mass live from Vietnamese Martyrs Church in Richmond, Virginia.',
}

function LivestreamUnavailable() {
  return (
    <section aria-labelledby="livestream-heading" className="bg-muted py-20 sm:py-24 lg:py-32">
      <SiteContainer>
        <div className="mx-auto max-w-3xl text-center">
          <EditorialEyebrow align="center">Sunday Mass</EditorialEyebrow>

          <EditorialHeading
            as="h1"
            id="livestream-heading"
            align="center"
            className="mt-4"
            size="xl"
          >
            Join Us in Prayer
          </EditorialHeading>

          <SectionDivider align="center" className="mt-7" width="sm" />

          <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            There is no livestream scheduled at this time. Please check our Mass schedule and return
            before the next celebration begins.
          </p>

          <Link
            href="/#mass-times"
            className="mt-9 inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            View Mass Times
          </Link>
        </div>
      </SiteContainer>
    </section>
  )
}

export default async function LivestreamPage() {
  const resolution = await safeLoad(() => getCurrentBroadcast(), 'LivestreamPageBroadcast')
  const broadcast = resolution?.broadcast

  return (
    <main>
      {broadcast ? (
        <LivestreamHero broadcast={broadcast} initialNow={new Date().toISOString()} />
      ) : (
        <LivestreamUnavailable />
      )}
    </main>
  )
}
