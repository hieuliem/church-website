import { describe, expect, it, vi } from 'vitest'

import type { Broadcast, BroadcastProvider } from '@/integrations/broadcast'

import { createBroadcastResolver } from '@/integrations/broadcast'

const fixedNow = new Date('2026-08-09T12:00:00.000Z')

function makeBroadcast(overrides: Partial<Broadcast> = {}): Broadcast {
  return {
    ctaLabel: null,
    id: 'youtube-video-1',
    source: 'youtube',
    state: 'live',
    confidence: 'high',
    title: 'Sunday Mass',
    description: null,
    scheduledStartTime: '2026-08-09T12:00:00.000Z',
    actualStartTime: '2026-08-09T12:00:00.000Z',
    actualEndTime: null,
    scheduledEndTime: null,
    media: {
      videoId: 'youtube-video-1',
      watchURL: 'https://www.youtube.com/watch?v=youtube-video-1',
      embedURL: 'https://www.youtube.com/embed/youtube-video-1',
      thumbnailURL: 'https://i.ytimg.com/vi/youtube-video-1/maxresdefault.jpg',
    },
    ...overrides,
  }
}

function makeProvider(
  source: BroadcastProvider['source'],
  implementation: BroadcastProvider['getCurrentBroadcast'],
): BroadcastProvider {
  return {
    source,
    getCurrentBroadcast: implementation,
  }
}

describe('createBroadcastResolver', () => {
  it('returns null without calling providers in hidden mode', async () => {
    const youtubeProvider = makeProvider('youtube', vi.fn())

    const payloadProvider = makeProvider('payload', vi.fn())

    const resolveBroadcast = createBroadcastResolver({
      youtubeProvider,
      payloadProvider,
    })

    const result = await resolveBroadcast({
      sourceMode: 'hidden',
      now: fixedNow,
    })

    expect(result).toEqual({
      broadcast: null,
      sourceMode: 'hidden',
      reason: 'hidden',
      resolvedAt: fixedNow.toISOString(),
    })

    expect(youtubeProvider.getCurrentBroadcast).not.toHaveBeenCalled()

    expect(payloadProvider.getCurrentBroadcast).not.toHaveBeenCalled()
  })

  it('uses only the Payload provider in manual mode', async () => {
    const manualBroadcast = makeBroadcast({
      id: 'manual-1',
      source: 'payload',
      confidence: 'medium',
    })

    const youtubeProvider = makeProvider('youtube', vi.fn())

    const payloadProvider = makeProvider(
      'payload',
      vi.fn().mockResolvedValue({
        source: 'payload',
        broadcast: manualBroadcast,
      }),
    )

    const resolveBroadcast = createBroadcastResolver({
      youtubeProvider,
      payloadProvider,
    })

    const result = await resolveBroadcast({
      sourceMode: 'manual',
      now: fixedNow,
    })

    expect(result.broadcast).toEqual(manualBroadcast)
    expect(result.reason).toBe('manual-selected')

    expect(youtubeProvider.getCurrentBroadcast).not.toHaveBeenCalled()
  })

  it('prefers an active YouTube broadcast in automatic mode', async () => {
    const youtubeBroadcast = makeBroadcast()

    const youtubeProvider = makeProvider(
      'youtube',
      vi.fn().mockResolvedValue({
        source: 'youtube',
        broadcast: youtubeBroadcast,
      }),
    )

    const payloadProvider = makeProvider('payload', vi.fn())

    const resolveBroadcast = createBroadcastResolver({
      youtubeProvider,
      payloadProvider,
    })

    const result = await resolveBroadcast({
      now: fixedNow,
    })

    expect(result.broadcast).toEqual(youtubeBroadcast)
    expect(result.reason).toBe('youtube-live')

    expect(payloadProvider.getCurrentBroadcast).not.toHaveBeenCalled()
  })

  it('uses the manual fallback when YouTube returns no broadcast', async () => {
    const manualBroadcast = makeBroadcast({
      id: 'manual-1',
      source: 'payload',
      state: 'upcoming',
      confidence: 'medium',
    })

    const youtubeProvider = makeProvider(
      'youtube',
      vi.fn().mockResolvedValue({
        source: 'youtube',
        broadcast: null,
      }),
    )

    const payloadProvider = makeProvider(
      'payload',
      vi.fn().mockResolvedValue({
        source: 'payload',
        broadcast: manualBroadcast,
      }),
    )

    const resolveBroadcast = createBroadcastResolver({
      youtubeProvider,
      payloadProvider,
    })

    const result = await resolveBroadcast({
      now: fixedNow,
    })

    expect(result.broadcast).toEqual(manualBroadcast)
    expect(result.reason).toBe('youtube-empty')
  })

  it('uses the manual fallback when YouTube throws', async () => {
    const manualBroadcast = makeBroadcast({
      id: 'manual-1',
      source: 'payload',
      confidence: 'medium',
    })

    const youtubeProvider = makeProvider(
      'youtube',
      vi.fn().mockRejectedValue(new Error('YouTube unavailable')),
    )

    const payloadProvider = makeProvider(
      'payload',
      vi.fn().mockResolvedValue({
        source: 'payload',
        broadcast: manualBroadcast,
      }),
    )

    const logger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    }

    const resolveBroadcast = createBroadcastResolver({
      youtubeProvider,
      payloadProvider,
      logger,
    })

    const result = await resolveBroadcast({
      now: fixedNow,
    })

    expect(result.broadcast).toEqual(manualBroadcast)
    expect(result.reason).toBe('youtube-unavailable')
    expect(logger.warn).toHaveBeenCalledOnce()
  })

  it('returns no-broadcast when neither provider has content', async () => {
    const youtubeProvider = makeProvider(
      'youtube',
      vi.fn().mockResolvedValue({
        source: 'youtube',
        broadcast: null,
      }),
    )

    const payloadProvider = makeProvider(
      'payload',
      vi.fn().mockResolvedValue({
        source: 'payload',
        broadcast: null,
      }),
    )

    const resolveBroadcast = createBroadcastResolver({
      youtubeProvider,
      payloadProvider,
    })

    const result = await resolveBroadcast({
      now: fixedNow,
    })

    expect(result.broadcast).toBeNull()
    expect(result.reason).toBe('no-broadcast')
  })
})
