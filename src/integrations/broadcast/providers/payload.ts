import type { Livestream, Media } from '@/payload-types'

import { getFeaturedLivestream } from '@/features/livestream/lib/getFeaturedLivestream'
import {
  getYouTubeEmbedURL,
  getYouTubeThumbnailURL,
  getYouTubeVideoID,
} from '@/features/livestream/lib/youtube'

import type { Broadcast, BroadcastState } from '../types'
import type { BroadcastProvider, BroadcastProviderResult } from './types'

function getBroadcastState(
  livestream: Pick<Livestream, 'startAt' | 'endAt'>,
  now: Date,
): BroadcastState {
  const currentTime = now.getTime()
  const startTime = new Date(livestream.startAt).getTime()
  const endTime = new Date(livestream.endAt).getTime()

  if (currentTime < startTime) {
    return 'upcoming'
  }

  if (currentTime < endTime) {
    return 'live'
  }

  return 'replay'
}

function getUploadedThumbnailURL(thumbnail: Livestream['thumbnail']): string | null {
  if (!thumbnail || typeof thumbnail === 'string' || typeof thumbnail === 'number') {
    return null
  }

  return (thumbnail as Media).url ?? null
}

function getDescription(livestream: Livestream, state: BroadcastState): string | null {
  if (state === 'live') {
    return livestream.liveMessage || livestream.preLiveMessage || null
  }

  return livestream.preLiveMessage || livestream.liveMessage || null
}

export function mapPayloadLivestreamToBroadcast(
  livestream: Livestream,
  now = new Date(),
): Broadcast {
  const state = getBroadcastState(livestream, now)
  const videoId = getYouTubeVideoID(livestream.youtubeURL)

  const uploadedThumbnailURL = getUploadedThumbnailURL(livestream.thumbnail)

  return {
    id: String(livestream.id),
    source: 'payload',
    state,
    confidence: 'medium',

    title: livestream.title,
    description: getDescription(livestream, state),
    ctaLabel: livestream.buttonLabel ?? null,

    scheduledStartTime: livestream.startAt,
    scheduledEndTime: livestream.endAt,
    actualStartTime: null,
    actualEndTime: null,

    media: {
      videoId,
      watchURL: livestream.youtubeURL,
      embedURL: getYouTubeEmbedURL(livestream.youtubeURL),
      thumbnailURL: uploadedThumbnailURL || getYouTubeThumbnailURL(livestream.youtubeURL),
    },
  }
}

export const payloadBroadcastProvider: BroadcastProvider = {
  source: 'payload',

  async getCurrentBroadcast({ now = new Date() } = {}): Promise<BroadcastProviderResult> {
    const livestream = await getFeaturedLivestream(now)

    return {
      source: 'payload',
      broadcast: livestream ? mapPayloadLivestreamToBroadcast(livestream, now) : null,
    }
  },
}
