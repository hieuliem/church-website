import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { slugifyMinistryGroup } from './lib/slugifyMinistryGroup'
import type { MinistryGroup } from './types'

const MINISTRY_FOLDER_NAME = 'hoi-doan'

export async function getMinistryGroups(): Promise<MinistryGroup[]> {
  const result = await safeLoad(async () => {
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
  }, 'MinistryGroups')

  return result ?? []
}
