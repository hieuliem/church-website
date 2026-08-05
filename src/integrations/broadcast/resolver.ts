import type {
  Broadcast,
  BroadcastResolution,
  BroadcastResolutionReason,
  BroadcastResolverOptions,
} from './types'

import type { BroadcastProvider, BroadcastProviderResult } from './providers/types'

export type BroadcastResolverDependencies = {
  youtubeProvider: BroadcastProvider
  payloadProvider: BroadcastProvider
  logger?: Pick<Console, 'info' | 'warn' | 'error'>
}

function getYouTubeReason(broadcast: Broadcast): BroadcastResolutionReason {
  switch (broadcast.state) {
    case 'live':
      return 'youtube-live'

    case 'upcoming':
      return 'youtube-upcoming'

    case 'replay':
    case 'archived':
      return 'youtube-replay'
  }
}

function createResolution({
  broadcast,
  sourceMode,
  reason,
  now,
}: {
  broadcast: Broadcast | null
  sourceMode: BroadcastResolution['sourceMode']
  reason: BroadcastResolutionReason
  now: Date
}): BroadcastResolution {
  return {
    broadcast,
    sourceMode,
    reason,
    resolvedAt: now.toISOString(),
  }
}

async function loadProvider(
  provider: BroadcastProvider,
  now: Date,
): Promise<BroadcastProviderResult> {
  return provider.getCurrentBroadcast({ now })
}

export function createBroadcastResolver({
  youtubeProvider,
  payloadProvider,
  logger = console,
}: BroadcastResolverDependencies) {
  return async function resolveBroadcast(
    options: BroadcastResolverOptions = {},
  ): Promise<BroadcastResolution> {
    const sourceMode = options.sourceMode ?? 'automatic'
    const now = options.now ?? new Date()

    if (sourceMode === 'hidden') {
      return createResolution({
        broadcast: null,
        sourceMode,
        reason: 'hidden',
        now,
      })
    }

    if (sourceMode === 'manual') {
      const manualResult = await loadProvider(payloadProvider, now)

      return createResolution({
        broadcast: manualResult.broadcast,
        sourceMode,
        reason: manualResult.broadcast ? 'manual-selected' : 'no-broadcast',
        now,
      })
    }

    try {
      const youtubeResult = await loadProvider(youtubeProvider, now)

      if (youtubeResult.broadcast) {
        return createResolution({
          broadcast: youtubeResult.broadcast,
          sourceMode,
          reason: getYouTubeReason(youtubeResult.broadcast),
          now,
        })
      }
    } catch (error) {
      logger.warn('[BroadcastResolver] YouTube provider failed; using manual fallback.', error)

      const manualResult = await loadProvider(payloadProvider, now)

      return createResolution({
        broadcast: manualResult.broadcast,
        sourceMode,
        reason: manualResult.broadcast ? 'youtube-unavailable' : 'no-broadcast',
        now,
      })
    }

    const manualResult = await loadProvider(payloadProvider, now)

    return createResolution({
      broadcast: manualResult.broadcast,
      sourceMode,
      reason: manualResult.broadcast ? 'youtube-empty' : 'no-broadcast',
      now,
    })
  }
}
