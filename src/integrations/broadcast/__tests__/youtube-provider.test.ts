import { describe, expect, it } from 'vitest'

import type { YouTubeChannelVideo } from '@/integrations/youtube'

import { mapYouTubeVideoToBroadcast, selectCurrentVideo } from '@/integrations/broadcast/server'

function makeVideo(overrides: Partial<YouTubeChannelVideo> = {}): YouTubeChannelVideo {
  return {
    id: 'video-1',
    title: 'Sunday Mass',
    description: 'Join our parish community.',
    publishedAt: '2026-08-09T10:00:00.000Z',
    duration: 'PT1H20M',
    viewCount: '1234',
    thumbnailURL: 'https://i.ytimg.com/vi/video-1/maxresdefault.jpg',

    scheduledStartTime: '2026-08-09T12:00:00.000Z',
    scheduledEndTime: null,
    actualStartTime: null,
    actualEndTime: null,

    ...overrides,
  }
}

describe('selectCurrentVideo', () => {
  const now = new Date('2026-08-09T13:00:00.000Z')

  it('prefers a live broadcast', () => {
    const upcoming = makeVideo({
      id: 'upcoming',
      scheduledStartTime: '2026-08-16T12:00:00.000Z',
    })

    const live = makeVideo({
      id: 'live',
      actualStartTime: '2026-08-09T12:00:00.000Z',
    })

    expect(selectCurrentVideo([upcoming, live], now)?.id).toBe('live')
  })

  it('chooses the nearest upcoming broadcast', () => {
    const later = makeVideo({
      id: 'later',
      scheduledStartTime: '2026-08-23T12:00:00.000Z',
    })

    const sooner = makeVideo({
      id: 'sooner',
      scheduledStartTime: '2026-08-16T12:00:00.000Z',
    })

    expect(selectCurrentVideo([later, sooner], now)?.id).toBe('sooner')
  })

  it('uses a recent replay when nothing is live or upcoming', () => {
    const replay = makeVideo({
      id: 'replay',
      actualStartTime: '2026-08-08T12:00:00.000Z',
      actualEndTime: '2026-08-08T13:30:00.000Z',
    })

    expect(selectCurrentVideo([replay], now)?.id).toBe('replay')
  })

  it('ignores an old replay', () => {
    const oldReplay = makeVideo({
      id: 'old-replay',
      actualStartTime: '2026-07-01T12:00:00.000Z',
      actualEndTime: '2026-07-01T13:30:00.000Z',
    })

    expect(selectCurrentVideo([oldReplay], now)).toBeNull()
  })

  it('ignores ordinary uploaded videos', () => {
    const ordinaryVideo = makeVideo({
      scheduledStartTime: null,
      actualStartTime: null,
      actualEndTime: null,
    })

    expect(selectCurrentVideo([ordinaryVideo], now)).toBeNull()
  })
})

describe('mapYouTubeVideoToBroadcast', () => {
  it('normalizes a live YouTube video', () => {
    const result = mapYouTubeVideoToBroadcast(
      makeVideo({
        id: 'live-video',
        actualStartTime: '2026-08-09T12:00:00.000Z',
      }),
    )

    expect(result.source).toBe('youtube')
    expect(result.state).toBe('live')
    expect(result.confidence).toBe('high')
    expect(result.ctaLabel).toBeNull()
    expect(result.scheduledEndTime).toBeNull()

    expect(result.media).toEqual({
      videoId: 'live-video',
      watchURL: 'https://www.youtube.com/watch?v=live-video',
      embedURL: 'https://www.youtube.com/embed/live-video',
      thumbnailURL: 'https://i.ytimg.com/vi/video-1/maxresdefault.jpg',
    })
  })
})
