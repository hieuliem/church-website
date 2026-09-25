import { readPublicContent } from '@/utilities/publicContentCache'
import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { getBulletinIssueNumber } from './lib/getBulletinIssueNumber'
import { getBulletinColor } from './lib/getBulletinColor'
import type { FolderBulletin } from './types'

const BULLETIN_FOLDER_NAME = 'bulletins'

export async function getFolderBulletins(limit = 10): Promise<FolderBulletin[]> {
  const bulletins = await safeLoad(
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
              equals: BULLETIN_FOLDER_NAME,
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
          where: {
            and: [
              {
                folder: {
                  equals: folder.id,
                },
              },
              {
                mimeType: {
                  equals: 'application/pdf',
                },
              },
            ],
          },
        })

        return media.docs.flatMap((item) => {
          if (!item.filename || !item.url) {
            return []
          }

          const issueNumber = getBulletinIssueNumber(item.filename)

          if (issueNumber === null) {
            return []
          }

          return [
            {
              id: item.id,
              issueNumber,
              filename: item.filename,
              title: `Parish Bulletin ${issueNumber}`,
              url: getMediaUrl(item.url, item.updatedAt),
              color: getBulletinColor(item.credit),
            },
          ]
        })
      }, ['folder-bulletins']),
    'FolderBulletins',
  )

  return (bulletins ?? [])
    .sort((first, second) => second.issueNumber - first.issueNumber)
    .slice(0, limit)
}
