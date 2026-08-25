import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Hammer } from 'lucide-react'
import { notFound } from 'next/navigation'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { getMinistryGroups } from '@/features/ministry-groups'
import { VincentLiemSchoolPage } from '@/features/ministry-groups/components/VincentLiemSchoolPage'
import { VSL_GROUP_SLUG } from '@/features/ministry-groups/constants'
import { getVSLPublicURL } from '@/features/school-registration/publicURL'
import { SiteContainer } from '@/shared/components'

export const dynamic = 'force-dynamic'

type MinistryGroupPageProps = {
  params: Promise<{
    slug: string
  }>
}

async function getMinistryGroup(slug: string) {
  const groups = await getMinistryGroups()

  return groups.find((group) => group.slug === slug) ?? null
}

export async function generateMetadata({ params }: MinistryGroupPageProps): Promise<Metadata> {
  const { slug } = await params
  const group = await getMinistryGroup(slug)

  if (!group) {
    return {
      title: 'Ministry Group | Chứng Nhân',
    }
  }

  return {
    title: `${group.title} | Chứng Nhân`,
    description: `Learn more about ${group.title} at Vietnamese Martyrs Church in Richmond.`,
    ...(slug === VSL_GROUP_SLUG
      ? {
          alternates: {
            canonical: getVSLPublicURL().toString(),
          },
        }
      : {}),
  }
}

export default async function MinistryGroupPage({ params }: MinistryGroupPageProps) {
  const { slug } = await params
  const group = await getMinistryGroup(slug)

  if (!group) {
    notFound()
  }

  if (slug === VSL_GROUP_SLUG) {
    return <VincentLiemSchoolPage group={group} />
  }

  return (
    <main>
      <section className="relative isolate min-h-[calc(100svh-2.5rem)] overflow-hidden bg-neutral-950 text-white">
        <Image
          src={group.image.url}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(110deg,rgba(10,10,10,0.82)_12%,rgba(10,10,10,0.5)_58%,rgba(10,10,10,0.28)),radial-gradient(circle_at_75%_20%,rgba(184,145,72,0.14),transparent_38%)]"
        />

        <SiteContainer className="relative flex min-h-[calc(100svh-2.5rem)] items-center py-20 sm:py-24 lg:py-32">
          <div className="max-w-5xl">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent backdrop-blur-sm">
              <Hammer aria-hidden="true" className="h-6 w-6" strokeWidth={1.5} />
            </span>

            <EditorialEyebrow className="mt-8" tone="inverse">
              Ministry Page
            </EditorialEyebrow>

            <EditorialHeading
              as="h1"
              balance={false}
              className="mt-5 max-w-none text-[clamp(2.5rem,5vw,4.5rem)]"
              size="display"
              tone="inverse"
            >
              {group.title}
            </EditorialHeading>

            <SectionDivider className="mt-8" ornament variant="celebration" />

            <p className="mt-8 font-serif text-2xl font-semibold text-white/90 sm:text-3xl">
              Trang đang được xây dựng.
            </p>

            <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-white/65">
              Nội dung giới thiệu, sinh hoạt và thông tin liên lạc của hội đoàn sẽ sớm được cập nhật
              tại đây.
            </p>

            <Link
              href="/ministries"
              className="mt-10 inline-flex min-h-12 items-center gap-3 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              Back to Ministries
            </Link>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
