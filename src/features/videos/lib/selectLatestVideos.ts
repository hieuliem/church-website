import type { YouTubeChannelVideo } from '@/integrations/youtube'

import type { LatestVideo, LatestVideosSelection } from '../types'

function parseDate(value: string | null): number | null {
  if (!value) {
    return null
  }

  const time = new Date(value).getTime()

  return Number.isNaN(time) ? null : time
}

function getComparableTime(video: YouTubeChannelVideo): number {
  return (
    parseDate(video.actualEndTime) ??
    parseDate(video.actualStartTime) ??
    parseDate(video.publishedAt) ??
    parseDate(video.scheduledStartTime) ??
    0
  )
}

function isUpcoming(video: YouTubeChannelVideo, now: Date): boolean {
  const scheduledStart = parseDate(video.scheduledStartTime)

  return scheduledStart !== null && scheduledStart > now.getTime() && video.actualStartTime === null
}

function isLive(video: YouTubeChannelVideo, now: Date): boolean {
  const actualStart = parseDate(video.actualStartTime)

  if (actualStart === null || video.actualEndTime !== null) {
    return false
  }

  const scheduledEnd = parseDate(video.scheduledEndTime)

  return scheduledEnd === null || scheduledEnd >= now.getTime()
}

function isCompletedLivestream(video: YouTubeChannelVideo): boolean {
  return video.actualEndTime !== null
}

function isStandardVideo(video: YouTubeChannelVideo): boolean {
  return (
    video.scheduledStartTime === null &&
    video.actualStartTime === null &&
    video.actualEndTime === null
  )
}

function isEligibleLatestVideo(video: YouTubeChannelVideo, now: Date): boolean {
  if (isUpcoming(video, now) || isLive(video, now)) {
    return false
  }

  return isCompletedLivestream(video) || isStandardVideo(video)
}

function mapLatestVideo(video: YouTubeChannelVideo, role: LatestVideo['role']): LatestVideo {
  return {
    id: video.id,
    role,
    state: isCompletedLivestream(video) ? 'replay' : 'video',

    title: video.title,
    description: video.description,

    watchURL: `https://www.youtube.com/watch?v=${video.id}`,
    embedURL: `https://www.youtube.com/embed/${video.id}`,
    thumbnailURL: video.thumbnailURL,

    publishedAt: video.publishedAt,
    viewCount: video.viewCount,
    scheduledStartTime: video.scheduledStartTime,
    scheduledEndTime: video.scheduledEndTime,
    actualStartTime: video.actualStartTime,
    actualEndTime: video.actualEndTime,

    duration: video.duration,
  }
}

export function selectLatestVideos(
  videos: YouTubeChannelVideo[],
  now = new Date(),
): LatestVideosSelection {
  const eligibleVideos = videos
    .filter((video) => isEligibleLatestVideo(video, now))
    .sort((left, right) => getComparableTime(right) - getComparableTime(left))

  const featured = eligibleVideos[0]
  const secondary = eligibleVideos.slice(1, 4).reverse()

  return {
    featured: featured ? mapLatestVideo(featured, 'featured') : null,

    secondary: secondary.map((video) => mapLatestVideo(video, 'secondary')),

    selectedAt: now.toISOString(),
  }
}
