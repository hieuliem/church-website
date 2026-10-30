import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getMinistryGroups } from '@/features/ministry-groups'
import { MinistryPlaceholderPage } from '@/features/ministry-groups/components/MinistryPlaceholderPage'
import { SharedMinistryPage } from '@/features/ministry-groups/components/SharedMinistryPage'
import { VincentLiemSchoolPage } from '@/features/ministry-groups/components/VincentLiemSchoolPage'
import { VSL_GROUP_SLUG } from '@/features/ministry-groups/constants'
import { getCachedMinistrySlug } from '@/features/ministry-groups/server/getCachedMinistrySlug'
import { getMinistryPage } from '@/features/ministry-groups/server/getMinistryPage'
import { getVSLPublicURL } from '@/features/school-registration/publicURL'

export const dynamic = 'force-dynamic'

type MinistryGroupPageProps = {
  params: Promise<{
    slug: string
  }>
  searchParams: Promise<{ month?: string }>
  isSubdomain?: boolean
}

async function getMinistryGroup(slug: string) {
  const groups = await getMinistryGroups()

  return groups.find((group) => group.slug === slug) ?? null
}

export async function generateMetadata({ params }: MinistryGroupPageProps): Promise<Metadata> {
  const { slug: requestedSlug } = await params
  const slug = await getCachedMinistrySlug(requestedSlug)
  const data = slug === VSL_GROUP_SLUG ? null : await getMinistryPage(slug)
  const group = data?.ministry ?? (await getMinistryGroup(slug))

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

export default async function MinistryGroupPage({ params, searchParams, isSubdomain = false }: MinistryGroupPageProps) {
  const { slug: requestedSlug } = await params
  const slug = await getCachedMinistrySlug(requestedSlug)
  const { month } = await searchParams

  if (slug === VSL_GROUP_SLUG) {
    const group = await getMinistryGroup(slug)
    if (!group) notFound()
    return <VincentLiemSchoolPage group={group} />
  }
  const data = await getMinistryPage(slug, month)
  if (data) return <SharedMinistryPage data={data} isSubdomain={isSubdomain} />

  const group = await getMinistryGroup(slug)
  if (!group) notFound()

  return <MinistryPlaceholderPage group={group} />
}
