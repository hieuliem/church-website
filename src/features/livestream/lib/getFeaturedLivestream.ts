import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Livestream } from '@/payload-types'

export async function getFeaturedLivestream(now = new Date()): Promise<Livestream | null> {
  const payload = await getPayload({
    config: configPromise,
  })

  const result = await payload.find({
    collection: 'livestreams',
    depth: 1,
    limit: 1,
    sort: 'startAt',
    overrideAccess: true,
    where: {
      and: [
        {
          enabled: {
            equals: true,
          },
        },
        {
          endAt: {
            greater_than: now.toISOString(),
          },
        },
        {
          or: [
            {
              promotionStartsAt: {
                less_than_equal: now.toISOString(),
              },
            },
            {
              promotionStartsAt: {
                exists: false,
              },
            },
          ],
        },
      ],
    },
  })

  const livestream = result.docs[0]

  if (!livestream) {
    return null
  }

  /*
   * When no promotion date is provided, begin promotion
   * at the scheduled start time.
   */
  if (!livestream.promotionStartsAt && new Date(livestream.startAt).getTime() > now.getTime()) {
    return null
  }

  return livestream
}
