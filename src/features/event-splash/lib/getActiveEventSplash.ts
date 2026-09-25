import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { readPublicContent } from '@/utilities/publicContentCache'

export async function getActiveEventSplash() {
  // Cache candidates, not the current winner: schedules still change at the exact time.
  const splashes = await readPublicContent(async () => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'event-splashes',
      depth: 1,
      limit: 0,
      pagination: false,
      sort: '-priority',
      overrideAccess: false,
      where: { enabled: { equals: true } },
    })
    return result.docs
  }, ['event-splash-candidates'])

  const now = Date.now()
  return (
    splashes.find(
      (splash) =>
        new Date(splash.startsAt).getTime() <= now && new Date(splash.endsAt).getTime() >= now,
    ) ?? null
  )
}
