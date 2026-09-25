import { readPublicContent } from '@/utilities/publicContentCache'
import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { slugifyMinistryGroup } from './lib/slugifyMinistryGroup'
import type { MinistryGroup } from './types'

const MINISTRY_FOLDER_NAME = 'hoi-doan'

export async function getMinistryGroups(): Promise<MinistryGroup[]> {
  const configuredGroups = await safeLoad(
    () =>
      readPublicContent(async () => {
        const payload = await getPayload({ config: configPromise })
        const ministries = await payload.find({
          collection: 'ministries',
          depth: 1,
          limit: 100,
          overrideAccess: true,
          pagination: false,
          sort: 'title',
          where: { _status: { equals: 'published' } },
        })

        return ministries.docs.map((ministry) => {
          const image = typeof ministry.heroImage === 'object' ? ministry.heroImage : null
          const imageURL =
            image?.sizes?.large?.url ||
            image?.sizes?.medium?.url ||
            image?.sizes?.small?.url ||
            image?.url
          return {
            id: ministry.id,
            title: ministry.title,
            slug: ministry.slug,
            image: {
              url: imageURL
                ? getMediaUrl(imageURL, image?.updatedAt)
                : '/images/ministries-community-montage.png',
              alt: image?.alt || ministry.title,
            },
          }
        })
      }, ['configured-ministries']),
    'ConfiguredMinistryGroups',
  )

  const legacyGroups = await safeLoad(
    () =>
      readPublicContent(async () => {
        const payload = await getPayload({ config: configPromise })
        const folders = await payload.find({
          collection: 'payload-folders',
          depth: 0,
          limit: 1,
          overrideAccess: true,
          pagination: false,
          where: {
            name: {
              equals: MINISTRY_FOLDER_NAME,
            },
          },
        })
        const folder = folders.docs[0]

        if (!folder) {
          return []
        }

        const media = await payload.find({
          collection: 'media',
          depth: 0,
          limit: 100,
          overrideAccess: true,
          pagination: false,
          sort: 'createdAt',
          where: {
            folder: {
              equals: folder.id,
            },
          },
        })

        return media.docs.flatMap((item) => {
          const title = item.alt?.trim()
          const imageURL =
            item.sizes?.xlarge?.url ||
            item.sizes?.large?.url ||
            item.sizes?.medium?.url ||
            item.sizes?.small?.url ||
            item.sizes?.thumbnail?.url ||
            item.url

          if (!title || !imageURL) {
            return []
          }

          return [
            {
              id: item.id,
              title,
              slug: slugifyMinistryGroup(title),
              image: {
                url: getMediaUrl(imageURL, item.updatedAt),
                alt: title,
              },
            },
          ]
        })
      }, ['legacy-ministries']),
    'LegacyMinistryGroups',
  )

  const configured = configuredGroups ?? []
  const legacy = legacyGroups ?? []
  const legacyBySlug = new Map(legacy.map((group) => [group.slug, group]))
  const resolvedConfigured = configured.map((group) => {
    if (group.image.url !== '/images/ministries-community-montage.png') return group

    const matchingLegacyGroup = legacyBySlug.get(group.slug)
    return matchingLegacyGroup ? { ...group, image: matchingLegacyGroup.image } : group
  })
  const configuredSlugs = new Set(configured.map((group) => group.slug))
  return [...resolvedConfigured, ...legacy.filter((group) => !configuredSlugs.has(group.slug))]
}
