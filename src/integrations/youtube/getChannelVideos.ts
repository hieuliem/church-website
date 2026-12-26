import { fetchYouTubeAPI, getYouTubeConfiguration } from './client'

import type {
  YouTubeChannelListResponse,
  YouTubeChannelVideo,
  YouTubePlaylistItemsResponse,
  YouTubeThumbnails,
  YouTubeVideoResource,
  YouTubeVideosListResponse,
} from './types'

function getBestThumbnail(thumbnails?: YouTubeThumbnails): string | null {
  return (
    thumbnails?.maxres?.url ??
    thumbnails?.standard?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url ??
    null
  )
}

export function mapYouTubeVideo(video: YouTubeVideoResource): YouTubeChannelVideo | null {
  if (!video.id || !video.snippet?.title) {
    return null
  }

  const live = video.liveStreamingDetails

  return {
    id: video.id,
    title: video.snippet.title,
    description: video.snippet.description?.trim() || null,
    publishedAt: video.snippet.publishedAt ?? null,
    duration: video.contentDetails?.duration ?? null,
    viewCount: video.statistics?.viewCount ?? null,
    thumbnailURL: getBestThumbnail(video.snippet.thumbnails),

    scheduledStartTime: live?.scheduledStartTime ?? null,
    scheduledEndTime: live?.scheduledEndTime ?? null,
    actualStartTime: live?.actualStartTime ?? null,
    actualEndTime: live?.actualEndTime ?? null,

    liveBroadcastContent: video.snippet.liveBroadcastContent ?? null,
    concurrentViewers: live?.concurrentViewers ?? null,
  }
}

async function getUploadsPlaylistId(): Promise<string> {
  const { channelId } = getYouTubeConfiguration()

  const response = await fetchYouTubeAPI<YouTubeChannelListResponse>(
    'channels',
    {
      part: 'contentDetails',
      id: channelId,
    },
    {
      revalidate: 86400,
      tags: ['youtube', 'youtube-channel'],
    },
  )

  const uploadsPlaylistId = response.items?.[0]?.contentDetails?.relatedPlaylists?.uploads

  if (!uploadsPlaylistId) {
    throw new Error('The configured YouTube channel has no uploads playlist.')
  }

  return uploadsPlaylistId
}

async function getRecentVideoIds(uploadsPlaylistId: string, maxResults: number): Promise<string[]> {
  const response = await fetchYouTubeAPI<YouTubePlaylistItemsResponse>(
    'playlistItems',
    {
      part: 'snippet,contentDetails',
      playlistId: uploadsPlaylistId,
      maxResults: String(maxResults),
    },
    {
      revalidate: 60,
      tags: ['youtube', 'youtube-channel-videos'],
    },
  )

  return Array.from(
    new Set(
      (response.items ?? [])
        .map((item) => item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId)
        .filter((videoId): videoId is string => Boolean(videoId)),
    ),
  )
}

export async function getYouTubeChannelVideos(maxResults = 20): Promise<YouTubeChannelVideo[]> {
  const uploadsPlaylistId = await getUploadsPlaylistId()

  const videoIds = await getRecentVideoIds(uploadsPlaylistId, Math.min(Math.max(maxResults, 1), 50))

  if (videoIds.length === 0) {
    return []
  }

  const response = await fetchYouTubeAPI<YouTubeVideosListResponse>(
    'videos',
    {
      part: 'snippet,contentDetails,liveStreamingDetails,statistics',
      id: videoIds.join(','),
    },
    {
      revalidate: 60,
      tags: ['youtube', 'youtube-channel-videos', 'youtube-broadcast'],
    },
  )

  return (response.items ?? [])
    .map(mapYouTubeVideo)
    .filter((video): video is YouTubeChannelVideo => video !== null)
}
