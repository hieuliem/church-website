import 'server-only'

import { fetchYouTubeAPI } from './client'
import { mapYouTubeVideo } from './getChannelVideos'

import type {
  YouTubeChannelListResponse,
  YouTubeChannelVideo,
  YouTubePlaylistItemsResponse,
  YouTubeSearchListResponse,
  YouTubeVideosListResponse,
} from './types'

export type YouTubeChannelFeed = {
  channelId: string
  channelTitle: string
  channelHandle: string
  channelURL: string
  liveCandidates: YouTubeChannelVideo[]
  videoCandidates: YouTubeChannelVideo[]
  shortCandidates: YouTubeChannelVideo[]
  fallbackUploads: YouTubeChannelVideo[]
}

type ChannelInfo = {
  id: string
  title: string
  handle: string
  uploadsPlaylistId: string | null
}

function normalizeHandle(handle: string): string {
  return handle.trim().replace(/^@+/, '')
}

async function resolveChannelByHandle(rawHandle: string): Promise<ChannelInfo> {
  const handle = normalizeHandle(rawHandle)

  const response = await fetchYouTubeAPI<YouTubeChannelListResponse>(
    'channels',
    {
      part: 'snippet,contentDetails',
      forHandle: handle,
    },
    {
      revalidate: 86400,
      tags: ['youtube', 'youtube-channel', `youtube-handle:${handle.toLowerCase()}`],
    },
  )

  const channel = response.items?.[0]

  if (!channel?.id) {
    throw new Error(`Could not resolve YouTube channel for handle @${handle}.`)
  }

  return {
    id: channel.id,
    title: channel.snippet?.title?.trim() || `@${handle}`,
    handle: channel.snippet?.customUrl?.replace(/^@+/, '') || handle,
    uploadsPlaylistId: channel.contentDetails?.relatedPlaylists?.uploads ?? null,
  }
}

async function fetchPlaylistVideoIds(
  playlistId: string,
  maxResults: number,
  revalidate: number,
  tag: string,
): Promise<string[]> {
  try {
    const response = await fetchYouTubeAPI<YouTubePlaylistItemsResponse>(
      'playlistItems',
      {
        part: 'snippet,contentDetails',
        playlistId,
        maxResults: String(Math.min(Math.max(maxResults, 1), 50)),
      },
      {
        revalidate,
        tags: ['youtube', tag],
      },
    )

    return Array.from(
      new Set(
        (response.items ?? [])
          .map((item) => item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId)
          .filter((videoId): videoId is string => Boolean(videoId)),
      ),
    )
  } catch {
    return []
  }
}

async function fetchBroadcastSearchIds(
  channelId: string,
  eventType: 'live' | 'upcoming',
  maxResults: number,
  revalidate: number,
): Promise<string[]> {
  try {
    const response = await fetchYouTubeAPI<YouTubeSearchListResponse>(
      'search',
      {
        part: 'snippet',
        channelId,
        type: 'video',
        eventType,
        maxResults: String(Math.min(Math.max(maxResults, 1), 10)),
      },
      {
        revalidate,
        tags: ['youtube', `youtube-search:${channelId}:${eventType}`],
      },
    )

    return Array.from(
      new Set(
        (response.items ?? [])
          .map((item) => item.id?.videoId)
          .filter((videoId): videoId is string => Boolean(videoId)),
      ),
    )
  } catch {
    return []
  }
}

async function fetchVideosByIds(
  videoIds: string[],
  revalidate: number,
  tag: string,
): Promise<Map<string, YouTubeChannelVideo>> {
  const uniqueIds = Array.from(new Set(videoIds))
  const byId = new Map<string, YouTubeChannelVideo>()

  if (uniqueIds.length === 0) {
    return byId
  }

  for (let start = 0; start < uniqueIds.length; start += 50) {
    const batch = uniqueIds.slice(start, start + 50)

    const response = await fetchYouTubeAPI<YouTubeVideosListResponse>(
      'videos',
      {
        part: 'snippet,contentDetails,liveStreamingDetails,statistics',
        id: batch.join(','),
      },
      {
        revalidate,
        tags: ['youtube', tag],
      },
    )

    for (const item of response.items ?? []) {
      const mapped = mapYouTubeVideo(item)

      if (mapped) {
        byId.set(mapped.id, mapped)
      }
    }
  }

  return byId
}

function hydrateOrdered(
  ids: string[],
  byId: Map<string, YouTubeChannelVideo>,
): YouTubeChannelVideo[] {
  const seen = new Set<string>()
  const result: YouTubeChannelVideo[] = []

  for (const id of ids) {
    if (seen.has(id)) {
      continue
    }

    const video = byId.get(id)

    if (video) {
      seen.add(id)
      result.push(video)
    }
  }

  return result
}

export async function getYouTubeChannelFeedByHandle(
  handle: string,
): Promise<YouTubeChannelFeed> {
  const channel = await resolveChannelByHandle(handle)
  const suffix = channel.id.startsWith('UC') ? channel.id.slice(2) : null
  const channelTag = `youtube-feed:${channel.id}`

  // Derived channel playlists (UULV=live, UULF=videos, UUSH=shorts) cost 1 quota unit each.
  // Also check search(eventType=live) cached at 30 min so long-running 24/7 streams are caught.
  const [liveSearchIds, livePlaylistIds, videoPlaylistIds, shortPlaylistIds] = await Promise.all([
    fetchBroadcastSearchIds(channel.id, 'live', 4, 1800),
    suffix
      ? fetchPlaylistVideoIds(`UULV${suffix}`, 12, 300, `${channelTag}:live`)
      : Promise.resolve([]),
    suffix
      ? fetchPlaylistVideoIds(`UULF${suffix}`, 10, 1800, `${channelTag}:videos`)
      : Promise.resolve([]),
    suffix
      ? fetchPlaylistVideoIds(`UUSH${suffix}`, 10, 1800, `${channelTag}:shorts`)
      : Promise.resolve([]),
  ])

  // Only query upcoming search if nothing is currently live via search.
  const upcomingSearchIds =
    liveSearchIds.length === 0
      ? await fetchBroadcastSearchIds(channel.id, 'upcoming', 4, 3600)
      : []

  // Fall back to the official uploads playlist if derived playlists returned empty.
  const needsUploadsFallback = videoPlaylistIds.length === 0 || shortPlaylistIds.length === 0
  const fallbackUploadIds =
    needsUploadsFallback && channel.uploadsPlaylistId
      ? await fetchPlaylistVideoIds(channel.uploadsPlaylistId, 20, 1800, `${channelTag}:uploads`)
      : []

  const allLiveIds = Array.from(
    new Set([...liveSearchIds, ...upcomingSearchIds, ...livePlaylistIds]),
  )

  const allVideoIds = Array.from(
    new Set([...allLiveIds, ...videoPlaylistIds, ...shortPlaylistIds, ...fallbackUploadIds]),
  )

  const videosById = await fetchVideosByIds(allVideoIds, 300, `${channelTag}:details`)

  return {
    channelId: channel.id,
    channelTitle: channel.title,
    channelHandle: channel.handle,
    channelURL: `https://www.youtube.com/@${channel.handle}`,
    liveCandidates: hydrateOrdered(allLiveIds, videosById),
    videoCandidates: hydrateOrdered(videoPlaylistIds, videosById),
    shortCandidates: hydrateOrdered(shortPlaylistIds, videosById),
    fallbackUploads: hydrateOrdered(fallbackUploadIds, videosById),
  }
}

export async function getYouTubeVideoById(videoId: string): Promise<YouTubeChannelVideo | null> {
  const byId = await fetchVideosByIds([videoId], 600, `youtube-video:${videoId}`)

  return byId.get(videoId) ?? null
}

export async function getYouTubeVideosByIds(videoIds: string[]): Promise<YouTubeChannelVideo[]> {
  if (videoIds.length === 0) {
    return []
  }

  const byId = await fetchVideosByIds(videoIds, 1800, 'youtube-videos:batch')

  return hydrateOrdered(videoIds, byId)
}

export async function getYouTubePlaylistVideos(
  playlistId: string,
  maxResults = 6,
): Promise<YouTubeChannelVideo[]> {
  const ids = await fetchPlaylistVideoIds(
    playlistId,
    maxResults,
    1800,
    `youtube-playlist:${playlistId}`,
  )

  if (ids.length === 0) {
    return []
  }

  const byId = await fetchVideosByIds(ids, 1800, `youtube-playlist-details:${playlistId}`)

  return hydrateOrdered(ids, byId)
}
