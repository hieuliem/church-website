import type { Livestream } from '@/payload-types'

export type LivestreamStatus = 'upcoming' | 'live' | 'ended'

export function getLivestreamStatus(
  livestream: Pick<Livestream, 'startAt' | 'endAt'>,
  now = new Date(),
): LivestreamStatus {
  const currentTime = now.getTime()
  const startTime = new Date(livestream.startAt).getTime()
  const endTime = new Date(livestream.endAt).getTime()

  if (currentTime < startTime) {
    return 'upcoming'
  }

  if (currentTime < endTime) {
    return 'live'
  }

  return 'ended'
}

export function shouldPromoteLivestream(
  livestream: Pick<Livestream, 'enabled' | 'promotionStartsAt' | 'startAt' | 'endAt'>,
  now = new Date(),
): boolean {
  if (livestream.enabled === false) {
    return false
  }

  const currentTime = now.getTime()
  const promotionTime = livestream.promotionStartsAt
    ? new Date(livestream.promotionStartsAt).getTime()
    : new Date(livestream.startAt).getTime()
  const endTime = new Date(livestream.endAt).getTime()

  return currentTime >= promotionTime && currentTime < endTime
}

export function getMillisecondsUntilStart(
  livestream: Pick<Livestream, 'startAt'>,
  now = new Date(),
): number {
  return Math.max(0, new Date(livestream.startAt).getTime() - now.getTime())
}
