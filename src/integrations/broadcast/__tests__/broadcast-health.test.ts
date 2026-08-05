import { describe, expect, it } from 'vitest'

import type { BroadcastResolution } from '@/integrations/broadcast'

import { evaluateResolution } from '@/integrations/broadcast/server'

const baseResolution: BroadcastResolution = {
  broadcast: null,
  sourceMode: 'automatic',
  reason: 'no-broadcast',
  resolvedAt: '2026-08-05T16:00:00.000Z',
}

describe('evaluateResolution', () => {
  it('reports healthy for a live YouTube broadcast', () => {
    expect(
      evaluateResolution({
        ...baseResolution,
        reason: 'youtube-live',
      }),
    ).toEqual({
      status: 'healthy',
      message: 'YouTube is connected and a broadcast is live.',
    })
  })

  it('reports degraded when Payload is used after a YouTube failure', () => {
    expect(
      evaluateResolution({
        ...baseResolution,
        reason: 'youtube-unavailable',
      }),
    ).toEqual({
      status: 'degraded',
      message: 'YouTube is unavailable. The manual Payload fallback is active.',
    })
  })

  it('reports degraded when YouTube returns no eligible broadcast', () => {
    expect(
      evaluateResolution({
        ...baseResolution,
        reason: 'youtube-empty',
      }),
    ).toEqual({
      status: 'degraded',
      message: 'YouTube returned no eligible broadcast. The manual Payload fallback is active.',
    })
  })

  it('reports offline when neither provider has a broadcast', () => {
    expect(evaluateResolution(baseResolution)).toEqual({
      status: 'offline',
      message: 'No eligible YouTube or manual Payload broadcast is available.',
    })
  })

  it('reports hidden when broadcast presentation is disabled', () => {
    expect(
      evaluateResolution({
        ...baseResolution,
        sourceMode: 'hidden',
        reason: 'hidden',
      }),
    ).toEqual({
      status: 'hidden',
      message: 'Broadcast presentation is intentionally hidden.',
    })
  })
})
