import type { YouTubeChannelVideo } from '@/integrations/youtube'

import { getYouTubeChannelVideos } from '@/integrations/youtube/server'

import type { Broadcast, BroadcastState } from '../types'
import type { BroadcastProvider, BroadcastProviderResult } from './types'

const REPLAY_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

function getVideoState(video: YouTubeChannelVideo): BroadcastState | null {
  if (video.actualStartTime && !video.actualEndTime) {
    return 'live'
  }

  if (video.scheduledStartTime && !video.actualStartTime) {
    return 'upcoming'
  }

  if (video.actualEndTime) {
    return 'replay'
  }

  return null
}

function toTimestamp(value: string | null): number | null {
  if (!value) {
    return null
  }

  const timestamp = new Date(value).getTime()

  return Number.isNaN(timestamp) ? null : timestamp
}

function isRecentReplay(video: YouTubeChannelVideo, now: Date): boolean {
  const endedAt = toTimestamp(video.actualEndTime)

  if (endedAt === null) {
    return false
  }

  const age = now.getTime() - endedAt

  return age >= 0 && age <= REPLAY_MAX_AGE_MS
}

function selectCurrentVideo(videos: YouTubeChannelVideo[], now: Date): YouTubeChannelVideo | null {
  const livestreams = videos
    .map((video) => ({
      video,
      state: getVideoState(video),
    }))
    .filter(
      (
        item,
      ): item is {
        video: YouTubeChannelVideo
        state: BroadcastState
      } => item.state !== null,
    )

  const live = livestreams.find(({ state }) => state === 'live')

  if (live) {
    return live.video
  }

  const upcoming = livestreams
    .filter(({ state }) => state === 'upcoming')
    .sort((left, right) => {
      const leftTime = toTimestamp(left.video.scheduledStartTime) ?? Number.MAX_SAFE_INTEGER

      const rightTime = toTimestamp(right.video.scheduledStartTime) ?? Number.MAX_SAFE_INTEGER

      return leftTime - rightTime
    })[0]

  if (upcoming) {
    return upcoming.video
  }

  const replay = livestreams
    .filter(({ state, video }) => state === 'replay' && isRecentReplay(video, now))
    .sort((left, right) => {
      const leftTime = toTimestamp(left.video.actualEndTime) ?? 0

      const rightTime = toTimestamp(right.video.actualEndTime) ?? 0

      return rightTime - leftTime
    })[0]

  return replay?.video ?? null
}

function mapYouTubeVideoToBroadcast(video: YouTubeChannelVideo): Broadcast {
  const state = getVideoState(video)

  if (!state) {
    throw new Error(`YouTube video ${video.id} is not a broadcast.`)
  }

  return {
    id: video.id,
    source: 'youtube',
    state,
    confidence: state === 'replay' ? 'medium' : 'high',

    title: video.title,
    description: video.description,
    ctaLabel: null,

    scheduledStartTime: video.scheduledStartTime,
    scheduledEndTime: video.scheduledEndTime,
    actualStartTime: video.actualStartTime,
    actualEndTime: video.actualEndTime,

    media: {
      videoId: video.id,
      watchURL: `https://www.youtube.com/watch?v=${video.id}`,
      embedURL: `https://www.youtube.com/embed/${video.id}`,
      thumbnailURL: video.thumbnailURL,
    },
  }
}

export const youtubeBroadcastProvider: BroadcastProvider = {
  source: 'youtube',

  async getCurrentBroadcast({ now = new Date() } = {}): Promise<BroadcastProviderResult> {
    // Upload order reflects creation time, not the scheduled broadcast date.
    // Use the full playlist page so services scheduled early are still considered.
    const videos = await getYouTubeChannelVideos(50)

    const selectedVideo = selectCurrentVideo(videos, now)

    return {
      source: 'youtube',
      broadcast: selectedVideo ? mapYouTubeVideoToBroadcast(selectedVideo) : null,
    }
  },
}

export { mapYouTubeVideoToBroadcast, selectCurrentVideo }
