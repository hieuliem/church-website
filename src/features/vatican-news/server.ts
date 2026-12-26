import 'server-only'

import type { Homepage } from '@/payload-types'
import { getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import {
  getYouTubeChannelFeedByHandle,
  getYouTubePlaylistVideos,
  getYouTubeVideoById,
  getYouTubeVideosByIds,
} from '@/integrations/youtube/server'

import { parseCollaborationsInput } from './lib/parseCollaborationsInput'
import {
  buildFeaturedVaticanNewsItem,
  isFeaturedVideoActive,
  selectCollaborationItems,
  selectVaticanNewsFeed,
} from './lib/selectVaticanNewsFeed'
import type { VaticanNewsFeed, VaticanNewsItem } from './types'

export const VATICAN_NEWS_YOUTUBE_HANDLE = 'VaticanNewsEN'

type VaticanNewsConfig = Homepage['vaticanNews']

async function resolveFeaturedItem(
  config?: VaticanNewsConfig | null,
): Promise<VaticanNewsItem | null> {
  if (!isFeaturedVideoActive(config)) {
    return null
  }

  const videoId = getYouTubeVideoID(config?.featuredYoutubeUrl)

  if (!videoId) {
    return null
  }

  let video = null

  try {
    video = await getYouTubeVideoById(videoId)
  } catch (error) {
    console.warn(`[VaticanNews] Unable to retrieve featured video metadata (${videoId}).`, error)
  }

  return buildFeaturedVaticanNewsItem({
    youtubeInput: config?.featuredYoutubeUrl,
    video,
    customTitle: config?.featuredTitle,
    customDescription: config?.featuredDescription,
  })
}

async function resolveCollaborations(config?: VaticanNewsConfig | null): Promise<{
  items: VaticanNewsItem[]
  playlistURL: string | null
}> {
  const parsed = parseCollaborationsInput(config?.collaborationsYoutubePlaylist)

  if (parsed.error || (parsed.playlistIds.length === 0 && parsed.videoIds.length === 0)) {
    return { items: [], playlistURL: null }
  }

  try {
    const [manualVideos, ...playlistBatches] = await Promise.all([
      parsed.videoIds.length > 0 ? getYouTubeVideosByIds(parsed.videoIds) : Promise.resolve([]),
      ...parsed.playlistIds.map((playlistId) => getYouTubePlaylistVideos(playlistId, 6)),
    ])

    const combined = [...manualVideos, ...playlistBatches.flat()]
    const maxItems = parsed.videoIds.length > 3 ? 6 : 3
    const items = selectCollaborationItems(combined, new Date(), maxItems)
    const primaryPlaylistId = parsed.playlistIds[0] ?? null

    return {
      items,
      playlistURL:
        items.length > 0 && primaryPlaylistId
          ? `https://www.youtube.com/playlist?list=${primaryPlaylistId}`
          : null,
    }
  } catch (error) {
    console.warn('[VaticanNews] Unable to retrieve Collaborations items.', error)

    return { items: [], playlistURL: null }
  }
}

export async function getVaticanNewsFeed(
  config?: VaticanNewsConfig | null,
): Promise<VaticanNewsFeed | null> {
  const [channelFeed, featured, collaborations] = await Promise.all([
    getYouTubeChannelFeedByHandle(VATICAN_NEWS_YOUTUBE_HANDLE).catch((error) => {
      console.warn('[VaticanNews] Unable to retrieve @VaticanNewsEN YouTube feed.', error)
      return null
    }),
    resolveFeaturedItem(config),
    resolveCollaborations(config),
  ])

  if (!channelFeed) {
    if (!featured && collaborations.items.length === 0) {
      return null
    }

    return {
      channelTitle: 'Vatican News - English',
      channelHandle: VATICAN_NEWS_YOUTUBE_HANDLE,
      channelURL: `https://www.youtube.com/@${VATICAN_NEWS_YOUTUBE_HANDLE}`,
      featured,
      live: {
        status: 'none',
        primary: null,
        additional: [],
      },
      collaborations: collaborations.items,
      collaborationsPlaylistURL: collaborations.playlistURL,
      videos: [],
      shorts: [],
      fetchedAt: new Date().toISOString(),
    }
  }

  return selectVaticanNewsFeed(
    channelFeed,
    new Date(),
    featured,
    collaborations.items,
    collaborations.playlistURL,
  )
}
