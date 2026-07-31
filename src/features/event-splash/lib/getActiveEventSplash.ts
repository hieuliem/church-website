import configPromise from '@payload-config'
import { getPayload } from 'payload'

export async function getActiveEventSplash() {
  const payload = await getPayload({
    config: configPromise,
  })

  const now = new Date().toISOString()

  const result = await payload.find({
    collection: 'event-splashes',
    depth: 1,
    limit: 1,
    sort: '-priority',
    where: {
      and: [
        {
          enabled: {
            equals: true,
          },
        },
        {
          startsAt: {
            less_than_equal: now,
          },
        },
        {
          endsAt: {
            greater_than_equal: now,
          },
        },
      ],
    },
  })

  return result.docs[0] ?? null
}
