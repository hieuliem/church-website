import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import configPromise from '@payload-config'
import { ArrowRight, BookOpen, CalendarDays, Music2 } from 'lucide-react'
import { getPayload } from 'payload'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { defaultCommunityData } from '@/features/community/components/CommunitySection'
import { MinistryInvitation } from '@/features/community/components/MinistryInvitation'
import { mapHomepageCommunity } from '@/features/community/lib/mapHomepageCommunity'
import { getMinistryGroups, MinistryGroupGallery } from '@/features/ministry-groups'
import { safeLoad } from '@/lib/safe-loader'
import { SiteContainer } from '@/shared/components'
import ministriesCommunityMontage from '../../../../public/images/ministries-community-montage.png'

export const metadata: Metadata = {
  title: 'Ministries | Chứng Nhân',
  description:
    'Discover ways to pray, grow, and serve with the community of Vietnamese Martyrs Church.',
}

// Ministry groups are managed as Media records. Always render against the
// current Payload data so a newly uploaded group never waits on Vercel's Full
// Route Cache, even if an external upload bypasses the revalidation hook.
export const dynamic = 'force-dynamic'

async function getMinistriesPageData() {
  const homepage = await safeLoad(async () => {
    const payload = await getPayload({ config: configPromise })

    return payload.findGlobal({
      slug: 'homepage',
      depth: 1,
    })
  }, 'MinistriesPage')

  return (homepage && mapHomepageCommunity(homepage.community)) || defaultCommunityData
}

export default async function MinistriesPage() {
  const [data, ministryGroups] = await Promise.all([getMinistriesPageData(), getMinistryGroups()])

  return (
    <main>
      <section
        aria-labelledby="ministries-heading"
        className="relative isolate overflow-hidden bg-primary py-20 text-primary-foreground sm:py-24 lg:py-32"
      >
        <Image
          alt=""
          aria-hidden="true"
          className="object-cover object-center"
          fill
          priority
          sizes="100vw"
          src={ministriesCommunityMontage}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.08),transparent_34%),linear-gradient(90deg,rgba(8,29,54,0.68)_0%,rgba(12,37,66,0.36)_50%,rgba(8,29,54,0.32)_100%)]"
        />

        <SiteContainer className="relative">
          <div className="max-w-4xl">
            <EditorialEyebrow tone="inverse">Community in Action</EditorialEyebrow>

            <EditorialHeading
              as="h1"
              id="ministries-heading"
              className="mt-5 max-w-[13ch]"
              size="display"
              tone="inverse"
            >
              Find Your Place
            </EditorialHeading>

            <SectionDivider className="mt-8" ornament variant="celebration" />

            <p className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              {data.closingDescription}
            </p>
          </div>
        </SiteContainer>
      </section>

      <section aria-labelledby="ministry-invitations-heading" className="py-20 sm:py-24 lg:py-32">
        <SiteContainer>
          <div className="mx-auto max-w-3xl text-center">
            <EditorialEyebrow align="center">Ways to Belong</EditorialEyebrow>

            <EditorialHeading
              as="h2"
              id="ministry-invitations-heading"
              align="center"
              className="mt-4"
              size="xl"
            >
              Faith becomes visible when we share it.
            </EditorialHeading>

            <SectionDivider align="center" className="mt-7" width="sm" />

            <p className="mt-8 text-pretty text-lg leading-8 text-muted-foreground">
              {data.truthCaption}
            </p>
          </div>

          <article className="relative mt-14 overflow-hidden rounded-3xl border border-primary/15 bg-[linear-gradient(120deg,rgba(17,54,85,0.98),rgba(26,72,101,0.94))] px-7 py-10 text-primary-foreground shadow-[0_28px_70px_-45px_rgba(8,29,54,0.85)] sm:px-10 sm:py-12 lg:mt-16 lg:px-14">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_90%_12%,rgba(218,179,93,0.22),transparent_30%),radial-gradient(circle_at_5%_100%,rgba(255,255,255,0.07),transparent_34%)]"
            />

            <div className="relative grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
              <div>
                <EditorialEyebrow tone="inverse">Serve the Liturgy</EditorialEyebrow>
                <EditorialHeading as="h3" className="mt-4 max-w-[17ch]" size="lg" tone="inverse">
                  Prepare the prayer and life of the Church.
                </EditorialHeading>
                <SectionDivider className="mt-7" ornament variant="celebration" />
                <p className="mt-7 max-w-2xl text-pretty text-base leading-7 text-white/72 sm:text-lg sm:leading-8">
                  A shared calendar for lectors, musicians, liturgy coordinators, ministry leaders,
                  and everyone preparing the gatherings and service of our parish.
                </p>

                <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm text-white/65">
                  <span className="inline-flex items-center gap-2">
                    <BookOpen
                      aria-hidden="true"
                      className="h-4 w-4 text-accent"
                      strokeWidth={1.5}
                    />
                    Vietnamese Readings
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Music2 aria-hidden="true" className="h-4 w-4 text-accent" strokeWidth={1.5} />
                    Liturgical Music
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays
                      aria-hidden="true"
                      className="h-4 w-4 text-accent"
                      strokeWidth={1.5}
                    />
                    Parish Activities
                  </span>
                </div>
              </div>

              <Link
                href="/calendar"
                className="inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-full border border-white/20 bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-primary shadow-sm transition hover:-translate-y-0.5 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary motion-reduce:transition-none"
              >
                Open Calendar
                <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
              </Link>
            </div>
          </article>

          {data.ministries.length > 0 ? (
            <div className="mt-14 grid gap-6 md:grid-cols-3 lg:mt-16 lg:gap-8">
              {data.ministries.map((ministry) => (
                <MinistryInvitation key={ministry.id} ministry={ministry} showLink={false} />
              ))}
            </div>
          ) : null}

          <MinistryGroupGallery groups={ministryGroups} />

          <div className="mx-auto mt-16 max-w-3xl border-t border-border pt-12 text-center sm:mt-20 sm:pt-16">
            <EditorialHeading as="h2" align="center" size="lg">
              {data.closingHeading}
            </EditorialHeading>

            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
              Tell us where you feel called to serve, or simply begin with a conversation.
            </p>

            <Link
              href="/contact"
              className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Contact the Parish
              <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
