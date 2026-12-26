export {
  YouTubeAPIError,
  YouTubeConfigurationError,
  fetchYouTubeAPI,
  getYouTubeAPIKey,
  getYouTubeConfiguration,
} from './client'

export { getYouTubeChannelVideos } from './getChannelVideos'
export {
  getYouTubeChannelFeedByHandle,
  getYouTubePlaylistVideos,
  getYouTubeVideoById,
  getYouTubeVideosByIds,
  type YouTubeChannelFeed,
} from './getChannelFeed'

export type {
  YouTubeChannelListResponse,
  YouTubeChannelVideo,
  YouTubePlaylistItemsResponse,
  YouTubeSearchListResponse,
  YouTubeThumbnail,
  YouTubeThumbnails,
  YouTubeVideoResource,
  YouTubeVideosListResponse,
} from './types'
