import type { Metadata } from 'next'
import { PayloadImage as Image } from '@/components/Media/PayloadImage'
import Link from 'next/link'
import configPromise from '@payload-config'
import { ArrowRight } from 'lucide-react'
import { getPayload } from 'payload'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { safeLoad } from '@/lib/safe-loader'
import type { Homepage, Media } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Our Pastor | Chứng Nhân',
  description:
    'Meet the pastor of Vietnamese Martyrs Church and read his welcome to our parish community.',
}

type PastorWelcomeData = NonNullable<Homepage['pastorWelcome']>

const defaults = {
  eyebrow: 'A Message From Our Pastor',
  heading: 'Welcome to Our Parish Community',
  pastorName: 'Antôn Đinh Minh Tiên, O.P.',
  pastorTitle: 'Pastor',
  message:
    'We warmly welcome you to Nhà Thờ Các Thánh Tử Đạo Việt Nam. May our parish be a place where you encounter Christ, grow in faith, and find a spiritual home.',
  signature: 'In Christ,',
}

function getPortrait(portrait: PastorWelcomeData['portrait']) {
  if (!portrait || typeof portrait === 'string' || typeof portrait === 'number') {
    return null
  }

  return portrait as Media
}

async function getPastorWelcome() {
  const homepage = await safeLoad(async () => {
    const payload = await getPayload({ config: configPromise })

    return payload.findGlobal({
      slug: 'homepage',
      depth: 1,
    })
  }, 'PastorPage')

  return homepage?.pastorWelcome
}

export default async function PastorPage() {
  const data = await getPastorWelcome()
  const portrait = getPortrait(data?.portrait)
  const pastorName = data?.pastorName || defaults.pastorName
  const pastorTitle = data?.pastorTitle || defaults.pastorTitle

  return (
    <main>
      <section
        aria-labelledby="pastor-page-heading"
        className="relative isolate overflow-hidden bg-primary py-16 text-primary-foreground sm:py-20 lg:py-28"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,0.12),transparent_34%),linear-gradient(125deg,transparent_40%,rgba(0,0,0,0.2))]"
        />

        <SiteContainer className="relative">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.12fr)_minmax(320px,0.72fr)] lg:gap-20">
            <div>
              <EditorialEyebrow tone="inverse">
                {data?.eyebrow || defaults.eyebrow}
              </EditorialEyebrow>

              <EditorialHeading
                as="h1"
                id="pastor-page-heading"
                className="mt-5 max-w-[13ch]"
                size="display"
                tone="inverse"
              >
                {data?.heading || defaults.heading}
              </EditorialHeading>

              <SectionDivider className="mt-8" ornament variant="celebration" />

              <blockquote className="mt-8 max-w-3xl">
                <p className="text-pretty font-serif text-xl leading-9 text-white/85 sm:text-2xl sm:leading-10">
                  “{data?.message || defaults.message}”
                </p>
              </blockquote>

              <div className="mt-8 border-l border-accent/70 pl-5">
                <p className="font-serif text-lg italic text-white/70">
                  {data?.signature || defaults.signature}
                </p>
                <p className="mt-1 font-serif text-xl font-semibold text-white">{pastorName}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                  {pastorTitle}
                </p>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2rem] border border-white/10"
              />
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white/10 shadow-2xl">
                {portrait?.url ? (
                  <Image
                    resource={portrait}
                    src={portrait.url}
                    alt={portrait.alt || `Portrait of ${pastorName}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 36vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-white/15 via-white/5 to-accent/20 p-8 text-center">
                    <p className="max-w-xs font-serif text-2xl font-semibold text-white/80">
                      {pastorName}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </SiteContainer>
      </section>

      <section aria-labelledby="pastoral-presence-heading" className="py-20 sm:py-24 lg:py-32">
        <SiteContainer>
          <div className="mx-auto max-w-3xl text-center">
            <EditorialEyebrow align="center">Pastoral Presence</EditorialEyebrow>
            <EditorialHeading
              as="h2"
              id="pastoral-presence-heading"
              align="center"
              className="mt-4"
              size="xl"
            >
              Walking Together in Faith
            </EditorialHeading>
            <SectionDivider align="center" className="mt-7" width="sm" />

            <p className="mt-8 text-pretty text-lg leading-8 text-muted-foreground">
              Our pastor accompanies the parish in prayer, sacramental life, and service. Whether
              you are returning to the Church, visiting for the first time, or seeking a spiritual
              home, there is a place for you among us.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-4xl gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            <div className="bg-background p-8 text-center sm:p-10">
              <EditorialHeading as="h3" align="center" size="sm">
                Come Worship With Us
              </EditorialHeading>
              <p className="mt-4 leading-7 text-muted-foreground">
                Find Sunday Mass times and everything you need for your first visit.
              </p>
              <Link
                href="/#mass-times"
                className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 font-semibold text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                Plan Your Visit
                <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="bg-muted/40 p-8 text-center sm:p-10">
              <EditorialHeading as="h3" align="center" size="sm">
                Begin a Conversation
              </EditorialHeading>
              <p className="mt-4 leading-7 text-muted-foreground">
                Reach out to the parish office with a question, prayer need, or introduction.
              </p>
              <Link
                href="/contact"
                className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 font-semibold text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                Contact the Parish
                <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
