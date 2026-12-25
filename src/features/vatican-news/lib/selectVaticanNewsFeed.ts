import { getYouTubeThumbnailURL, getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import type { YouTubeChannelFeed, YouTubeChannelVideo } from '@/integrations/youtube'

import type {
  VaticanNewsFeed,
  VaticanNewsItem,
  VaticanNewsItemKind,
  VaticanNewsLiveSelection,
  VaticanNewsLiveStatus,
} from '../types'

const MAX_VIDEOS = 6
const MAX_SHORTS = 4
const MAX_ADDITIONAL_BROADCASTS = 3
const MAX_COLLABORATIONS = 3
const SHORT_FALLBACK_MAX_SECONDS = 180

function parseTimestamp(value: string | null | undefined): number | null {
  if (!value) {
    return null
  }

  const time = new Date(value).getTime()

  return Number.isNaN(time) ? null : time
}

function parseDurationSeconds(value: string | null | undefined): number | null {
  if (!value) {
    return null
  }

  const match = value.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/)

  if (!match) {
    return null
  }

  const days = Number(match[1] ?? 0)
  const hours = Number(match[2] ?? 0)
  const minutes = Number(match[3] ?? 0)
  const seconds = Number(match[4] ?? 0)
  const total = days * 86400 + hours * 3600 + minutes * 60 + seconds

  return total > 0 ? total : null
}

function parseViewerCount(value: string | null | undefined): number {
  if (!value || !/^\d+$/.test(value)) {
    return 0
  }

  return Number(value)
}

function getComparableTime(video: YouTubeChannelVideo): number {
  return (
    parseTimestamp(video.actualEndTime) ??
    parseTimestamp(video.actualStartTime) ??
    parseTimestamp(video.publishedAt) ??
    parseTimestamp(video.scheduledStartTime) ??
    0
  )
}

function isLiveNow(video: YouTubeChannelVideo, now: Date): boolean {
  if (video.liveBroadcastContent === 'live') {
    return true
  }

  const actualStart = parseTimestamp(video.actualStartTime)

  if (actualStart === null || video.actualEndTime !== null) {
    return false
  }

  const scheduledEnd = parseTimestamp(video.scheduledEndTime)

  return scheduledEnd === null || scheduledEnd >= now.getTime()
}

function isUpcomingBroadcast(video: YouTubeChannelVideo, now: Date): boolean {
  if (isLiveNow(video, now)) {
    return false
  }

  if (video.liveBroadcastContent === 'upcoming') {
    return true
  }

  const scheduledStart = parseTimestamp(video.scheduledStartTime)

  return scheduledStart !== null && scheduledStart > now.getTime() && video.actualStartTime === null
}

function isCompletedLivestream(video: YouTubeChannelVideo): boolean {
  return video.actualEndTime !== null
}

function isFallbackShort(video: YouTubeChannelVideo, now: Date): boolean {
  if (isLiveNow(video, now) || isUpcomingBroadcast(video, now) || isCompletedLivestream(video)) {
    return false
  }

  const durationSeconds = parseDurationSeconds(video.duration)

  return durationSeconds !== null && durationSeconds <= SHORT_FALLBACK_MAX_SECONDS
}

function dedupeVideos(videos: YouTubeChannelVideo[]): YouTubeChannelVideo[] {
  const seen = new Set<string>()
  const unique: YouTubeChannelVideo[] = []

  for (const video of videos) {
    if (seen.has(video.id)) {
      continue
    }

    seen.add(video.id)
    unique.push(video)
  }

  return unique
}

function mapItem(
  video: YouTubeChannelVideo,
  kind: VaticanNewsItemKind,
  liveStatus?: VaticanNewsLiveStatus,
): VaticanNewsItem {
  return {
    id: video.id,
    kind,
    ...(liveStatus ? { liveStatus } : {}),
    title: video.title,
    description: video.description,
    thumbnailURL: video.thumbnailURL,
    watchURL:
      kind === 'short'
        ? `https://www.youtube.com/shorts/${video.id}`
        : `https://www.youtube.com/watch?v=${video.id}`,
    embedURL: `https://www.youtube.com/embed/${video.id}`,
    publishedAt: video.publishedAt,
    duration: video.duration,
    viewCount: video.viewCount,
    concurrentViewers: video.concurrentViewers ?? null,
    scheduledStartTime: video.scheduledStartTime,
    actualStartTime: video.actualStartTime,
    actualEndTime: video.actualEndTime,
  }
}

export type FeaturedVaticanVideoSchedule = {
  featuredYoutubeUrl?: string | null
  featuredStartsAt?: string | null
  featuredEndsAt?: string | null
}

export function isFeaturedVideoActive(
  schedule: FeaturedVaticanVideoSchedule | null | undefined,
  now = new Date(),
): boolean {
  if (!schedule?.featuredYoutubeUrl?.trim()) {
    return false
  }

  const nowTime = now.getTime()
  const startsAt = parseTimestamp(schedule.featuredStartsAt)
  const endsAt = parseTimestamp(schedule.featuredEndsAt)

  if (startsAt !== null && nowTime < startsAt) {
    return false
  }

  if (endsAt !== null && nowTime >= endsAt) {
    return false
  }

  return true
}

export type FeaturedVaticanVideoInput = {
  youtubeInput?: string | null
  video?: YouTubeChannelVideo | null
  customTitle?: string | null
  customDescription?: string | null
}

export function buildFeaturedVaticanNewsItem(
  input: FeaturedVaticanVideoInput,
  now = new Date(),
): VaticanNewsItem | null {
  const videoId = getYouTubeVideoID(input.youtubeInput)

  if (!videoId) {
    return null
  }

  const video = input.video ?? null
  const customTitle = input.customTitle?.trim() || null
  const customDescription = input.customDescription?.trim() || null

  let liveStatus: VaticanNewsLiveStatus | undefined

  if (video) {
    if (isLiveNow(video, now)) {
      liveStatus = 'live'
    } else if (isUpcomingBroadcast(video, now)) {
      liveStatus = 'upcoming'
    } else if (isCompletedLivestream(video)) {
      liveStatus = 'replay'
    }
  }

  const isShortsURL = Boolean(input.youtubeInput && /\/shorts\//i.test(input.youtubeInput))

  return {
    id: videoId,
    kind: 'featured',
    ...(liveStatus ? { liveStatus } : {}),
    title: customTitle || video?.title || 'Featured Vatican Broadcast',
    description: customDescription ?? video?.description ?? null,
    thumbnailURL: video?.thumbnailURL || getYouTubeThumbnailURL(videoId),
    watchURL: isShortsURL
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`,
    embedURL: `https://www.youtube.com/embed/${videoId}`,
    publishedAt: video?.publishedAt ?? null,
    duration: video?.duration ?? null,
    viewCount: video?.viewCount ?? null,
    concurrentViewers: video?.concurrentViewers ?? null,
    scheduledStartTime: video?.scheduledStartTime ?? null,
    actualStartTime: video?.actualStartTime ?? null,
    actualEndTime: video?.actualEndTime ?? null,
  }
}

function selectLiveTab(
  liveCandidates: YouTubeChannelVideo[],
  fallbackUploads: YouTubeChannelVideo[],
  now: Date,
): VaticanNewsLiveSelection {
  const pool = dedupeVideos([...liveCandidates, ...fallbackUploads])

  const liveNow = pool
    .filter((video) => isLiveNow(video, now))
    .sort((left, right) => {
      const viewerDiff =
        parseViewerCount(right.concurrentViewers) - parseViewerCount(left.concurrentViewers)

      if (viewerDiff !== 0) {
        return viewerDiff
      }

      return getComparableTime(right) - getComparableTime(left)
    })

  const upcoming = pool
    .filter((video) => isUpcomingBroadcast(video, now))
    .sort((left, right) => {
      const leftTime = parseTimestamp(left.scheduledStartTime) ?? Number.MAX_SAFE_INTEGER
      const rightTime = parseTimestamp(right.scheduledStartTime) ?? Number.MAX_SAFE_INTEGER

      return leftTime - rightTime
    })

  const replays = pool
    .filter(
      (video) =>
        !isLiveNow(video, now) && !isUpcomingBroadcast(video, now) && isCompletedLivestream(video),
    )
    .sort((left, right) => getComparableTime(right) - getComparableTime(left))

  if (liveNow.length > 0) {
    const primary = mapItem(liveNow[0], 'live', 'live')
    const additional = [
      ...liveNow.slice(1).map((video) => mapItem(video, 'live', 'live')),
      ...upcoming.map((video) => mapItem(video, 'live', 'upcoming')),
      ...replays.map((video) => mapItem(video, 'live', 'replay')),
    ].slice(0, MAX_ADDITIONAL_BROADCASTS)

    return {
      status: 'live',
      primary,
      additional,
    }
  }

  if (upcoming.length > 0) {
    const primary = mapItem(upcoming[0], 'live', 'upcoming')
    const additional = [
      ...upcoming.slice(1).map((video) => mapItem(video, 'live', 'upcoming')),
      ...replays.map((video) => mapItem(video, 'live', 'replay')),
    ].slice(0, MAX_ADDITIONAL_BROADCASTS)

    return {
      status: 'upcoming',
      primary,
      additional,
    }
  }

  if (replays.length > 0) {
    return {
      status: 'replay',
      primary: mapItem(replays[0], 'live', 'replay'),
      additional: replays
        .slice(1, 1 + MAX_ADDITIONAL_BROADCASTS)
        .map((video) => mapItem(video, 'live', 'replay')),
    }
  }

  return {
    status: 'none',
    primary: null,
    additional: [],
  }
}

export function selectCollaborationItems(
  videos: YouTubeChannelVideo[],
  now = new Date(),
  maxItems = MAX_COLLABORATIONS,
): VaticanNewsItem[] {
  return dedupeVideos(videos)
    .slice(0, maxItems)
    .map((video) => {
      let liveStatus: VaticanNewsLiveStatus | undefined

      if (isLiveNow(video, now)) {
        liveStatus = 'live'
      } else if (isUpcomingBroadcast(video, now)) {
        liveStatus = 'upcoming'
      } else if (isCompletedLivestream(video)) {
        liveStatus = 'replay'
      }

      return mapItem(video, 'collaboration', liveStatus)
    })
}

export function selectVaticanNewsFeed(
  feed: Pick<
    YouTubeChannelFeed,
    | 'channelTitle'
    | 'channelHandle'
    | 'channelURL'
    | 'liveCandidates'
    | 'videoCandidates'
    | 'shortCandidates'
    | 'fallbackUploads'
  >,
  now = new Date(),
  featured: VaticanNewsItem | null = null,
  collaborations: VaticanNewsItem[] = [],
  collaborationsPlaylistURL: string | null = null,
): VaticanNewsFeed {
  const live = selectLiveTab(feed.liveCandidates, feed.fallbackUploads, now)

  const rawVideos =
    feed.videoCandidates.length > 0
      ? feed.videoCandidates
      : feed.fallbackUploads.filter((video) => !isFallbackShort(video, now))

  const videos = dedupeVideos(rawVideos)
    .filter((video) => !isLiveNow(video, now) && !isUpcomingBroadcast(video, now))
    .sort((left, right) => getComparableTime(right) - getComparableTime(left))
    .slice(0, MAX_VIDEOS)
    .map((video) => mapItem(video, 'video'))

  const rawShorts =
    feed.shortCandidates.length > 0
      ? feed.shortCandidates
      : feed.fallbackUploads.filter((video) => isFallbackShort(video, now))

  const shorts = dedupeVideos(rawShorts)
    .filter((video) => !isLiveNow(video, now) && !isUpcomingBroadcast(video, now))
    .sort((left, right) => getComparableTime(right) - getComparableTime(left))
    .slice(0, MAX_SHORTS)
    .map((video) => mapItem(video, 'short'))

  return {
    channelTitle: feed.channelTitle,
    channelHandle: feed.channelHandle,
    channelURL: feed.channelURL,
    featured,
    live,
    collaborations,
    collaborationsPlaylistURL,
    videos,
    shorts,
    fetchedAt: now.toISOString(),
  }
}
