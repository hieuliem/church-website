export type LatestVideoRole = 'featured' | 'secondary'

export type LatestVideoState = 'replay' | 'video'

export type LatestVideo = {
  id: string
  role: LatestVideoRole
  state: LatestVideoState

  title: string
  description: string | null

  watchURL: string
  embedURL: string
  thumbnailURL: string | null

  publishedAt: string | null
  viewCount: string | null
  scheduledStartTime: string | null
  scheduledEndTime: string | null
  actualStartTime: string | null
  actualEndTime: string | null

  duration: string | null
}

export type LatestVideosSelection = {
  featured: LatestVideo | null
  secondary: LatestVideo | null
  selectedAt: string
}
