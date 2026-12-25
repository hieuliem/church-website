export type VaticanNewsItemKind = 'featured' | 'live' | 'video' | 'short' | 'collaboration'

export type VaticanNewsLiveStatus = 'live' | 'upcoming' | 'replay'

export type VaticanNewsItem = {
  id: string
  kind: VaticanNewsItemKind
  liveStatus?: VaticanNewsLiveStatus
  title: string
  description: string | null
  thumbnailURL: string | null
  watchURL: string
  embedURL: string
  publishedAt: string | null
  duration: string | null
  viewCount: string | null
  concurrentViewers: string | null
  scheduledStartTime: string | null
  actualStartTime: string | null
  actualEndTime: string | null
}

export type VaticanNewsLiveSelection = {
  status: VaticanNewsLiveStatus | 'none'
  primary: VaticanNewsItem | null
  additional: VaticanNewsItem[]
}

export type VaticanNewsFeed = {
  channelTitle: string
  channelHandle: string
  channelURL: string
  featured: VaticanNewsItem | null
  live: VaticanNewsLiveSelection
  collaborations: VaticanNewsItem[]
  collaborationsPlaylistURL: string | null
  videos: VaticanNewsItem[]
  shorts: VaticanNewsItem[]
  fetchedAt: string
}
