import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Livestream } from '@/payload-types'
import { readPublicContent } from '@/utilities/publicContentCache'

export async function getFeaturedLivestream(now = new Date()): Promise<Livestream | null> {
  const livestreams = await readPublicContent(async () => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'livestreams',
      depth: 1,
      limit: 0,
      pagination: false,
      sort: 'startAt',
      overrideAccess: false,
      where: { enabled: { equals: true } },
    })
    return result.docs
  }, ['livestream-candidates'])

  // Evaluate schedules on each request without waking Postgres.
  return (
    livestreams.find(
      (livestream) =>
        new Date(livestream.endAt).getTime() > now.getTime() &&
        new Date(livestream.promotionStartsAt || livestream.startAt).getTime() <= now.getTime(),
    ) ?? null
  )
}
