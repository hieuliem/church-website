import 'server-only'

import type { BroadcastHealth, BroadcastResolution } from './types'

import { getCurrentBroadcast } from './getCurrentBroadcast'

function evaluateResolution(
  resolution: BroadcastResolution,
): Pick<BroadcastHealth, 'status' | 'message'> {
  switch (resolution.reason) {
    case 'youtube-live':
      return {
        status: 'healthy',
        message: 'YouTube is connected and a broadcast is live.',
      }

    case 'youtube-upcoming':
      return {
        status: 'healthy',
        message: 'YouTube is connected and an upcoming broadcast was found.',
      }

    case 'youtube-replay':
      return {
        status: 'healthy',
        message: 'YouTube is connected and a recent replay was found.',
      }

    case 'manual-selected':
      return {
        status: 'healthy',
        message: 'Manual Payload mode is active.',
      }

    case 'youtube-unavailable':
      return {
        status: 'degraded',
        message: 'YouTube is unavailable. The manual Payload fallback is active.',
      }

    case 'youtube-empty':
      return {
        status: 'degraded',
        message: 'YouTube returned no eligible broadcast. The manual Payload fallback is active.',
      }

    case 'hidden':
      return {
        status: 'hidden',
        message: 'Broadcast presentation is intentionally hidden.',
      }

    case 'no-broadcast':
      return {
        status: 'offline',
        message: 'No eligible YouTube or manual Payload broadcast is available.',
      }
  }
}

export async function getBroadcastHealth(): Promise<BroadcastHealth> {
  const resolution = await getCurrentBroadcast()
  const evaluation = evaluateResolution(resolution)

  return {
    ...evaluation,
    resolution,
    checkedAt: new Date().toISOString(),
  }
}

export { evaluateResolution }
