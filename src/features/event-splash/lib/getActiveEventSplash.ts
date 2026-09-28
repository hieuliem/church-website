import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { readPublicContent } from '@/utilities/publicContentCache'

export async function getEventSplashCandidates() {
  return readPublicContent(async () => {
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
}

export async function getActiveEventSplash() {
  const splashes = await getEventSplashCandidates()
  const now = Date.now()
  return (
    splashes.find(
      (splash) =>
        new Date(splash.startsAt).getTime() <= now && new Date(splash.endsAt).getTime() >= now,
    ) ?? null
  )
}
