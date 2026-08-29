import 'server-only'

import { fetchYouTubeAPI } from './client'
import { mapYouTubeVideo } from './getChannelVideos'

import type {
  YouTubeChannelVideo,
  YouTubePlaylistItemsResponse,
  YouTubeVideosListResponse,
} from './types'

type PlaylistCandidate = {
  publishedAt: string | null
  videoID: string
}

function getComparableTime(value: string | null): number {
  if (!value) {
    return 0
  }

  const time = new Date(value).getTime()

  return Number.isNaN(time) ? 0 : time
}

async function getPlaylistCandidates(playlistID: string): Promise<PlaylistCandidate[]> {
  const candidates: PlaylistCandidate[] = []

  let pageToken: string | undefined
  let pages = 0

  do {
    const response = await fetchYouTubeAPI<YouTubePlaylistItemsResponse>(
      'playlistItems',
      {
        part: 'snippet,contentDetails',
        playlistId: playlistID,
        maxResults: '50',
        ...(pageToken ? { pageToken } : {}),
      },
      {
        revalidate: 3600,
        tags: ['youtube', 'youtube-playlist', `youtube-playlist:${playlistID}`],
      },
    )

    for (const item of response.items ?? []) {
      const videoID = item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId

      if (!videoID) {
        continue
      }

      candidates.push({
        videoID,
        publishedAt: item.contentDetails?.videoPublishedAt ?? item.snippet?.publishedAt ?? null,
      })
    }

    pageToken = response.nextPageToken
    pages += 1
  } while (pageToken && pages < 10)

  return candidates
}

export async function getLatestYouTubePlaylistVideo(
  playlistID: string,
): Promise<YouTubeChannelVideo | null> {
  const candidates = await getPlaylistCandidates(playlistID)

  const latest = candidates.sort(
    (a, b) => getComparableTime(b.publishedAt) - getComparableTime(a.publishedAt),
  )[0]

  if (!latest) {
    return null
  }

  const response = await fetchYouTubeAPI<YouTubeVideosListResponse>(
    'videos',
    {
      part: 'snippet,contentDetails,liveStreamingDetails,statistics',
      id: latest.videoID,
    },
    {
      revalidate: 3600,
      tags: ['youtube', 'youtube-playlist-videos'],
    },
  )

  const video = response.items?.[0]

  return video ? mapYouTubeVideo(video) : null
}
