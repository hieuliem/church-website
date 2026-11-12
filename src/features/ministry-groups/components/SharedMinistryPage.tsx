import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Mail, Phone, Users } from 'lucide-react'

import { Media } from '@/components/Media'
import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { SiteContainer } from '@/shared/components'

import type { MinistryPageData } from '../server/getMinistryPage'
import { MinistryCalendar } from './MinistryCalendar'
import { MinistryGalleries } from './MinistryGalleries'
import { MinistryPosts } from './MinistryPosts'

function SectionHeading({ eyebrow, title, id }: { eyebrow: string; title: string; id: string }) {
  return (
    <div className="max-w-3xl">
      <EditorialEyebrow>{eyebrow}</EditorialEyebrow>
      <EditorialHeading as="h2" id={id} className="mt-4" size="lg">
        {title}
      </EditorialHeading>
      <SectionDivider className="mt-6" width="sm" />
    </div>
  )
}

export function SharedMinistryPage({
  data,
  isSubdomain = false,
}: {
  data: MinistryPageData
  isSubdomain?: boolean
}) {
  const {
    ministry,
    events,
    fallbackHeroURL,
    liturgicalDays,
    calendarHymnSets,
    month,
    posts,
    readingReferences,
  } = data
  const heroImage = typeof ministry.heroImage === 'object' ? ministry.heroImage : null
  const galleries = ministry.galleryImages ?? []
  const display = ministry.display ?? {}
  const labels = ministry.sectionLabels ?? {}

  return (
    <main>
      <section className="relative isolate flex h-[36svh] min-h-[270px] max-h-[430px] items-end overflow-hidden bg-neutral-950 text-white">
        {heroImage && (
          <Media
            fill
            imgClassName="object-cover object-center opacity-65"
            pictureClassName="absolute inset-0"
            priority
            resource={heroImage}
            size="100vw"
          />
        )}
        {!heroImage && (
          <Image
            src={fallbackHeroURL}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-65"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,18,27,0.2),rgba(8,18,27,0.82)),linear-gradient(100deg,rgba(8,18,27,0.58),transparent_72%)]"
        />
        <SiteContainer className="relative w-full pb-10 pt-24 sm:pb-12">
          <div className="max-w-4xl">
            <Link
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/75 transition hover:text-white"
              href="/ministries"
            >
              <ArrowLeft className="h-4 w-4" /> Ministries
            </Link>
            <EditorialHeading
              as="h1"
              balance={false}
              className="mt-5 w-full max-w-full text-pretty text-[clamp(1.9rem,9vw,4rem)] leading-[1.05] [overflow-wrap:anywhere]"
              size="display"
              tone="inverse"
            >
              {ministry.title}
            </EditorialHeading>
            {ministry.patronName && (
              <p className="mt-4 font-serif text-xl text-accent">{ministry.patronName}</p>
            )}
            <p
              className={
                ministry.calendarGroup === 'seraphim'
                  ? 'mt-4 max-w-3xl border-l-2 border-amber-300/80 pl-4 font-serif text-xl font-medium italic leading-8 text-amber-200 sm:text-2xl'
                  : 'mt-3 max-w-2xl text-base leading-7 text-white/80 sm:text-lg'
              }
            >
              {ministry.calendarGroup === 'seraphim'
                ? 'Phục Vụ trong Lòng Mến'
                : ministry.introduction}
            </p>
          </div>
        </SiteContainer>
      </section>

      {ministry.mission && (
        <section aria-labelledby="ministry-about" className="py-20 sm:py-24">
          <SiteContainer className="max-w-none">
            <SectionHeading
              eyebrow={labels.aboutEyebrow || 'About & Mission'}
              id="ministry-about"
              title={labels.aboutHeading || 'Our life together'}
            />
            <p className="mt-8 w-full max-w-none whitespace-pre-line text-lg leading-8 text-muted-foreground">
              {ministry.mission}
            </p>
            {ministry.rehearsalDetails && (
              <div className="mt-8 max-w-3xl rounded-2xl border border-primary/15 bg-primary/5 p-6">
                <h3 className="font-serif text-xl font-semibold">
                  {labels.scheduleHeading || 'Schedule & rehearsal'}
                </h3>
                <p className="mt-3 whitespace-pre-line leading-7 text-muted-foreground">
                  {ministry.rehearsalDetails}
                </p>
              </div>
            )}
          </SiteContainer>
        </section>
      )}

      {display.showCalendar !== false && (
        <section aria-labelledby="ministry-calendar" className="bg-muted/35 py-20 sm:py-24">
          <SiteContainer>
            <SectionHeading
              eyebrow={labels.calendarEyebrow || 'Upcoming Events'}
              id="ministry-calendar"
              title={labels.calendarHeading || 'Group calendar'}
            />
            <MinistryCalendar
              events={events}
              calendarHymnSets={calendarHymnSets}
              key={month}
              liturgicalDays={liturgicalDays}
              readingReferences={readingReferences}
              ministrySlug={ministry.slug}
              month={month}
              isSubdomain={isSubdomain}
            />
          </SiteContainer>
        </section>
      )}
      {display.showPosts !== false && (
        <section aria-labelledby="ministry-posts" className="py-20 sm:py-24">
          <SiteContainer>
            <SectionHeading
              eyebrow={labels.postsEyebrow || 'Latest Stories'}
              id="ministry-posts"
              title={labels.postsHeading || `From ${ministry.title}`}
            />
            <MinistryPosts posts={posts} />
          </SiteContainer>
        </section>
      )}
      {display.showGalleries !== false && (
        <section aria-labelledby="ministry-gallery" className="bg-muted/35 py-20 sm:py-24">
          <SiteContainer>
            <SectionHeading
              eyebrow={labels.galleryEyebrow || 'Celebrations'}
              id="ministry-gallery"
              title={labels.galleryHeading || 'Event galleries'}
            />
            <MinistryGalleries images={galleries} />
          </SiteContainer>
        </section>
      )}

      <section aria-labelledby="ministry-contact" className="py-20 sm:py-24">
        <SiteContainer>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow={labels.contactEyebrow || 'Contact & Leadership'}
                id="ministry-contact"
                title={labels.contactHeading || 'Connect with us'}
              />
              <div className="mt-8 space-y-4">
                {ministry.leaders?.map((leader) => (
                  <div className="flex items-start gap-3" key={leader.id}>
                    <Users className="mt-1 h-5 w-5 text-primary" />
                    <p>
                      <span className="font-semibold">{leader.name}</span>
                      {leader.role && (
                        <span className="block text-sm text-muted-foreground">{leader.role}</span>
                      )}
                    </p>
                  </div>
                ))}
                {ministry.contactEmail && (
                  <a
                    className="flex items-center gap-3 hover:text-primary"
                    href={`mailto:${ministry.contactEmail}`}
                  >
                    <Mail className="h-5 w-5 text-primary" />
                    {ministry.contactEmail}
                  </a>
                )}
                {ministry.contactPhone && (
                  <a
                    className="flex items-center gap-3 hover:text-primary"
                    href={`tel:${ministry.contactPhone}`}
                  >
                    <Phone className="h-5 w-5 text-primary" />
                    {ministry.contactPhone}
                  </a>
                )}
              </div>
            </div>
            <div className="rounded-3xl bg-primary p-8 text-primary-foreground sm:p-10">
              <EditorialEyebrow tone="inverse">
                {labels.participationEyebrow || 'Participate'}
              </EditorialEyebrow>
              <h2 className="mt-4 font-serif text-3xl font-semibold">
                {ministry.joinHeading || 'Join or participate'}
              </h2>
              <p className="mt-5 whitespace-pre-line leading-8 text-white/75">
                {ministry.joinBody ||
                  `We welcome parishioners who would like to learn more about ${ministry.title}. Contact the ministry leadership to get started.`}
              </p>
              {ministry.contactEmail && (
                <a
                  className="mt-8 inline-flex rounded-full bg-white px-6 py-3 font-semibold text-primary"
                  href={`mailto:${ministry.contactEmail}`}
                >
                  {labels.contactButtonLabel || 'Contact the ministry'}
                </a>
              )}
            </div>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
