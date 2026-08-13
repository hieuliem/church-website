import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import configPromise from '@payload-config'
import { ArrowRight } from 'lucide-react'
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
