import { describe, expect, it } from 'vitest'

import type { BroadcastHealth } from '@/integrations/broadcast'

import { getProviderHealthCards } from '@/features/mission-control'

function makeHealth(overrides: Partial<BroadcastHealth> = {}): BroadcastHealth {
  return {
    status: 'healthy',
    message: 'YouTube is connected and a broadcast is live.',
    checkedAt: '2026-08-06T12:00:00.000Z',
    resolution: {
      sourceMode: 'automatic',
      reason: 'youtube-live',
      resolvedAt: '2026-08-06T12:00:00.000Z',
      broadcast: {
        id: 'youtube-1',
        source: 'youtube',
        state: 'live',
        confidence: 'high',

        title: 'Sunday Mass',
        description: null,
        ctaLabel: 'Watch Live',

        scheduledStartTime: '2026-08-06T12:00:00.000Z',
        scheduledEndTime: '2026-08-06T13:30:00.000Z',

        actualStartTime: '2026-08-06T12:00:00.000Z',
        actualEndTime: null,

        media: {
          videoId: 'youtube-1',
          watchURL: 'https://www.youtube.com/watch?v=youtube-1',
          embedURL: 'https://www.youtube.com/embed/youtube-1',
          thumbnailURL: null,
        },
      },
    },
    ...overrides,
  }
}

describe('getProviderHealthCards', () => {
  it('marks YouTube and the homepage healthy when YouTube is selected', () => {
    const cards = getProviderHealthCards(makeHealth())

    expect(cards).toHaveLength(4)

    expect(cards.find((card) => card.id === 'youtube')).toMatchObject({
      status: 'healthy',
      statusLabel: 'Connected',
    })

    expect(cards.find((card) => card.id === 'payload')).toMatchObject({
      status: 'standby',
      statusLabel: 'Ready',
    })

    expect(cards.find((card) => card.id === 'homepage')).toMatchObject({
      status: 'healthy',
      statusLabel: 'Connected',
    })
  })

  it('shows a YouTube failure and active Payload protection', () => {
    const cards = getProviderHealthCards(
      makeHealth({
        status: 'degraded',
        message: 'YouTube is unavailable. The manual Payload fallback is active.',
        resolution: {
          sourceMode: 'automatic',
          reason: 'youtube-unavailable',
          resolvedAt: '2026-08-06T12:00:00.000Z',
          broadcast: {
            ...makeHealth().resolution.broadcast!,
            id: 'payload-1',
            source: 'payload',
            confidence: 'medium',
          },
        },
      }),
    )

    expect(cards.find((card) => card.id === 'youtube')).toMatchObject({
      status: 'error',
      statusLabel: 'Unavailable',
    })

    expect(cards.find((card) => card.id === 'payload')).toMatchObject({
      status: 'warning',
      statusLabel: 'Active',
    })

    expect(cards.find((card) => card.id === 'resolver')).toMatchObject({
      status: 'warning',
      statusLabel: 'Fallback active',
    })
  })

  it('shows the CMS Hero when presentation is hidden', () => {
    const cards = getProviderHealthCards(
      makeHealth({
        status: 'hidden',
        message: 'Broadcast presentation is intentionally hidden.',
        resolution: {
          broadcast: null,
          sourceMode: 'hidden',
          reason: 'hidden',
          resolvedAt: '2026-08-06T12:00:00.000Z',
        },
      }),
    )

    expect(cards.find((card) => card.id === 'homepage')).toMatchObject({
      status: 'standby',
      statusLabel: 'CMS Hero',
    })
  })
})
