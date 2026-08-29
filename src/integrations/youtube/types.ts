export type YouTubeThumbnail = {
  url?: string
  width?: number
  height?: number
}

export type YouTubeThumbnails = {
  default?: YouTubeThumbnail
  medium?: YouTubeThumbnail
  high?: YouTubeThumbnail
  standard?: YouTubeThumbnail
  maxres?: YouTubeThumbnail
}

export type YouTubeChannelListResponse = {
  items?: Array<{
    id?: string
    contentDetails?: {
      relatedPlaylists?: {
        uploads?: string
      }
    }
  }>
}

export type YouTubePlaylistItemsResponse = {
  nextPageToken?: string
  items?: Array<{
    snippet?: {
      publishedAt?: string
      resourceId?: {
        videoId?: string
      }
    }
    contentDetails?: {
      videoId?: string
      videoPublishedAt?: string
    }
  }>
}

export type YouTubeVideoResource = {
  id?: string

  snippet?: {
    channelId?: string
    title?: string
    description?: string
    publishedAt?: string
    thumbnails?: YouTubeThumbnails
  }

  contentDetails?: {
    duration?: string
  }

  statistics?: {
    viewCount?: string
  }

  liveStreamingDetails?: {
    actualStartTime?: string
    actualEndTime?: string
    scheduledStartTime?: string
    scheduledEndTime?: string
    activeLiveChatId?: string
  }
}

export type YouTubeVideosListResponse = {
  items?: YouTubeVideoResource[]
}

export type YouTubeChannelVideo = {
  id: string
  title: string
  description: string | null
  publishedAt: string | null
  duration: string | null
  viewCount: string | null
  thumbnailURL: string | null

  scheduledStartTime: string | null
  scheduledEndTime: string | null
  actualStartTime: string | null
  actualEndTime: string | null
}
