import { ArrowUpRight, Clock3, MapPin } from 'lucide-react'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { SiteContainer } from '@/shared/components'

import type { VisitSectionData } from '../../types'
import { VisitDetail } from '../VisitDetail'

export type VisitSectionProps = {
  data?: VisitSectionData
}

const defaultVisitData: VisitSectionData = {
  eyebrow: 'Plan Your Visit',

  heading: 'Come as you are. There is room for you here.',

  introduction:
    'Whether this is your first visit or your first time back in many years, we hope you will feel welcomed from the moment you arrive.',

  parishName: 'Church of the Vietnamese Martyrs',

  address: '12500 Patterson Avenue, Richmond, Virginia 23238',

  directionsURL:
    'https://www.google.com/maps/search/?api=1&query=12500+Patterson+Avenue+Richmond+VA+23238',

  massTimes: [
    {
      day: 'Saturday Vigil',
      times: [{ time: '8:00 PM' }],
    },
    {
      day: 'Sunday',
      times: [{ time: '8:00 AM' }, { time: '10:30 AM' }],
    },
    {
      day: 'Monday–Friday',
      times: [{ time: '8:00 AM' }],
    },
  ],

  details: [
    {
      id: 'arrival',
      icon: 'map',
      eyebrow: 'When You Arrive',
      title: 'Enter through the main church doors.',
      description:
        'Parking is available on the parish grounds. Come a few minutes early and a member of our community will be glad to help you find your way.',
    },
    {
      id: 'families',
      icon: 'users',
      eyebrow: 'Families Are Welcome',
      title: 'Children belong in the life of the Church.',
      description:
        'Families and children are always welcome at Mass. Faith formation and youth opportunities are available throughout the parish year.',
    },
    {
      id: 'language',
      icon: 'church',
      eyebrow: 'Worship Together',
      title: 'A Vietnamese Catholic parish family.',
      description:
        'Our liturgy, prayer, music, and community life reflect the faith and cultural heritage of Vietnamese Catholics in Richmond.',
    },
  ],

  primaryCTALabel: 'Get Directions',
  primaryCTAHref:
    'https://www.google.com/maps/search/?api=1&query=12500+Patterson+Avenue+Richmond+VA+23238',

  secondaryCTALabel: 'Contact the Parish',
  secondaryCTAHref: '/contact',
}

export function VisitSection({ data = defaultVisitData }: VisitSectionProps) {
  return (
    <section
      aria-labelledby="visit-heading"
      className="relative isolate overflow-hidden bg-[rgb(var(--editorial-paper)/0.94)] py-24 backdrop-blur-[2px] dark:bg-neutral-900/94 sm:py-28 lg:py-36"
      data-scene="invitation"
      data-visit-section
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-16 h-96 w-96 rounded-full bg-accent/[0.09] blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-primary/[0.06] blur-3xl"
      />

      <SiteContainer className="relative z-10">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)] lg:gap-20">
          <div>
            <EditorialEyebrow>{data.eyebrow}</EditorialEyebrow>

            <EditorialHeading id="visit-heading" className="mt-5 max-w-[13ch]" size="xl">
              {data.heading}
            </EditorialHeading>

            <SectionDivider className="mt-8" ornament variant="celebration" width="lg" />

            <p className="mt-8 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
              {data.introduction}
            </p>

            <div className="mt-14 flex flex-col gap-3 sm:flex-row">
              <a
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.11em] text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none"
                href={data.primaryCTAHref}
                rel="noreferrer"
                target="_blank"
              >
                {data.primaryCTALabel}

                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </a>

              <Link
                className="inline-flex items-center justify-center rounded-full border border-primary/20 px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.11em] text-primary transition-colors hover:bg-primary/[0.06]"
                href={data.secondaryCTAHref}
              >
                {data.secondaryCTALabel}
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-border/70 bg-background/90 shadow-[0_30px_80px_-45px_rgba(0,0,0,0.45)] backdrop-blur-sm">
            <div className="border-b border-border/70 p-7 sm:p-9">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <MapPin aria-hidden="true" className="h-5 w-5" strokeWidth={1.7} />
                </span>

                <div>
                  <p className="font-serif text-2xl font-semibold text-foreground">
                    {data.parishName}
                  </p>

                  <address className="mt-2 max-w-md not-italic text-sm leading-6 text-muted-foreground sm:text-base">
                    {data.address}
                  </address>
                </div>
              </div>
            </div>

            <div className="p-7 sm:p-9">
              <div className="flex items-center gap-3">
                <Clock3 aria-hidden="true" className="h-5 w-5 text-primary" strokeWidth={1.7} />

                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Mass Schedule
                </p>
              </div>

              <div className="mt-6 divide-y divide-border/70">
                {data.massTimes.map((entry) => (
                  <div
                    key={entry.day}
                    className="grid gap-2 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                  >
                    <p className="font-serif text-lg font-semibold text-foreground">{entry.day}</p>

                    <div className="space-y-2 sm:text-right">
                      {entry.times.map((item, index) => (
                        <p key={`${entry.day}-${item.time}-${index}`}>
                          <span className="text-sm font-semibold text-muted-foreground">
                            {item.time}
                          </span>

                          {item.language ? (
                            <span className="mt-0.5 block text-xs leading-5 text-muted-foreground/75">
                              {item.language}
                            </span>
                          ) : null}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {data.details.length > 0 ? (
          <div className="mt-20 grid gap-x-10 md:grid-cols-3 lg:mt-24">
            {data.details.slice(0, 3).map((detail) => (
              <VisitDetail key={detail.id} detail={detail} />
            ))}
          </div>
        ) : null}

        <div className="mt-16 border-t border-border/70 pt-10 text-center sm:mt-20">
          <p className="mx-auto max-w-3xl text-balance font-serif text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
            Your first visit does not have to feel like arriving among strangers.
          </p>

          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-7 text-muted-foreground">
            Come worship with us. Let the parish family welcome you from there.
          </p>
        </div>
      </SiteContainer>
    </section>
  )
}
