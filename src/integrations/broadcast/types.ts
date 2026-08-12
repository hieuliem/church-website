export type BroadcastState = 'upcoming' | 'live' | 'replay' | 'archived'

export type BroadcastSource = 'youtube' | 'payload'

export type BroadcastConfidence = 'high' | 'medium' | 'low'

export type BroadcastMedia = {
  videoId: string | null
  watchURL: string
  embedURL: string | null
  thumbnailURL: string | null
}

export type Broadcast = {
  id: string
  source: BroadcastSource
  state: BroadcastState
  confidence: BroadcastConfidence

  title: string
  description: string | null
  ctaLabel: string | null

  scheduledStartTime: string | null
  scheduledEndTime: string | null
  actualStartTime: string | null
  actualEndTime: string | null

  media: BroadcastMedia
}

export type BroadcastSourceMode = 'automatic' | 'manual' | 'hidden'

export type BroadcastResolutionReason =
  | 'youtube-live'
  | 'youtube-upcoming'
  | 'youtube-replay'
  | 'manual-selected'
  | 'youtube-unavailable'
  | 'youtube-empty'
  | 'hidden'
  | 'no-broadcast'

export type BroadcastResolution = {
  broadcast: Broadcast | null
  sourceMode: BroadcastSourceMode
  reason: BroadcastResolutionReason
  resolvedAt: string
}

export type BroadcastResolverOptions = {
  sourceMode?: BroadcastSourceMode
  now?: Date
}

export type BroadcastHealthStatus = 'healthy' | 'degraded' | 'offline' | 'hidden'

export type BroadcastHealth = {
  status: BroadcastHealthStatus
  resolution: BroadcastResolution
  message: string
  checkedAt: string
}
