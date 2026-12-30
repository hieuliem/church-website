import type { Metadata } from 'next'
import { headers } from 'next/headers'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { getUpcomingCalendar } from '@/features/calendar'
import { CalendarBrowser, EmptyCalendar } from '@/features/calendar/components/CalendarBrowser'
import { getEventDateKey } from '@/features/calendar/lib/groupCalendarEntries'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Liturgical & Parish Calendar | Chứng Nhân',
  description:
    'Prepare for the liturgy and follow the prayer, service, formation, and community life of Vietnamese Martyrs Church.',
}

// CMS writes invalidate the public data tag; ISR also refreshes time-based content.
export const revalidate = 300

export default async function CalendarPage() {
  const requestHeaders = await headers()
  const hostname = (requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host') ?? '')
    .split(',')[0]
    .trim()
    .split(':')[0]
    .toLowerCase()
  const showSongSelections = hostname === 'seraphim.chungnhan.org'
  const groups = await getUpcomingCalendar()
  const todayKey = getEventDateKey(new Date()) ?? undefined

  return (
    <main>
      <section
        aria-labelledby="calendar-page-heading"
        className="relative isolate overflow-hidden bg-primary py-20 text-primary-foreground sm:py-24 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_12%,rgba(218,179,93,0.2),transparent_30%),linear-gradient(125deg,transparent_38%,rgba(0,0,0,0.22))]"
        />
        <SiteContainer className="relative">
          <div className="max-w-4xl">
            <EditorialEyebrow tone="inverse">Prayer & Parish Life</EditorialEyebrow>
            <EditorialHeading as="h1" id="calendar-page-heading" balance={false} className="mt-5 max-w-[14ch] text-pretty [overflow-wrap:anywhere]" size="display" tone="inverse">
              Liturgical & Parish Calendar
            </EditorialHeading>
            <SectionDivider className="mt-8" ornament variant="celebration" />
            <p className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              Prepare the prayer of the Church and follow the gatherings, formation, and service that shape our life together.
            </p>
          </div>
        </SiteContainer>
      </section>

      <section aria-labelledby="calendar-agenda-heading" className="py-20 sm:py-24 lg:py-32">
        <SiteContainer>
          <div className="mx-auto max-w-3xl text-center">
            <EditorialEyebrow align="center">The Year Before Us</EditorialEyebrow>
            <EditorialHeading as="h2" id="calendar-agenda-heading" align="center" balance={false} className="mt-4 text-pretty [overflow-wrap:anywhere]" size="xl">
              Worship and parish life, held together.
            </EditorialHeading>
            <SectionDivider align="center" className="mt-7" width="sm" />
            <p className="mt-8 text-pretty text-lg leading-8 text-muted-foreground">
              Choose a day to see its liturgy, readings, music, and parish activities.
            </p>
          </div>

          {groups.length > 0 ? (
            <CalendarBrowser
              groups={groups}
              showSongSelections={showSongSelections}
              todayKey={todayKey}
            />
          ) : (
            <EmptyCalendar />
          )}
        </SiteContainer>
      </section>
    </main>
  )
}
