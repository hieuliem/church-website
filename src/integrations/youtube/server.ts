import 'server-only'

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
