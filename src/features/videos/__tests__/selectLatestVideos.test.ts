import { describe, expect, it } from 'vitest'

import type { YouTubeChannelVideo } from '@/integrations/youtube'

import { selectLatestVideos } from '../lib/selectLatestVideos'

function makeVideo(overrides: Partial<YouTubeChannelVideo> = {}): YouTubeChannelVideo {
  return {
    id: 'video-1',
    title: 'Sunday Homily',
    description: 'A reflection on the Sunday Gospel.',
    publishedAt: '2026-08-02T15:00:00.000Z',
    duration: 'PT18M',
    viewCount: '1234',
    thumbnailURL: 'https://i.ytimg.com/vi/video-1/maxresdefault.jpg',

    scheduledStartTime: null,
    scheduledEndTime: null,
    actualStartTime: null,
    actualEndTime: null,

    ...overrides,
  }
}

describe('selectLatestVideos', () => {
  const now = new Date('2026-08-06T12:00:00.000Z')

  it('selects the newest featured video and the next three eligible videos', () => {
    const result = selectLatestVideos(
      [
        makeVideo({
          id: 'fifth',
          publishedAt: '2026-07-19T15:00:00.000Z',
        }),
        makeVideo({
          id: 'newest',
          publishedAt: '2026-08-05T15:00:00.000Z',
        }),
        makeVideo({
          id: 'second',
          publishedAt: '2026-08-03T15:00:00.000Z',
        }),
        makeVideo({
          id: 'third',
          publishedAt: '2026-08-01T15:00:00.000Z',
        }),
        makeVideo({
          id: 'fourth',
          publishedAt: '2026-07-20T15:00:00.000Z',
        }),
      ],
      now,
    )

    expect(result.featured).toMatchObject({
      id: 'newest',
      role: 'featured',
      state: 'video',
    })

    expect(result.secondary).toMatchObject([
      { id: 'fourth', role: 'secondary', state: 'video' },
      { id: 'third', role: 'secondary', state: 'video' },
      { id: 'second', role: 'secondary', state: 'video' },
    ])
  })

  it('maps a completed livestream to replay', () => {
    const result = selectLatestVideos(
      [
        makeVideo({
          id: 'completed-mass',
          scheduledStartTime: '2026-08-02T12:00:00.000Z',
          scheduledEndTime: '2026-08-02T13:30:00.000Z',
          actualStartTime: '2026-08-02T12:01:00.000Z',
          actualEndTime: '2026-08-02T13:28:00.000Z',
        }),
      ],
      now,
    )

    expect(result.featured).toMatchObject({
      id: 'completed-mass',
      state: 'replay',
    })
  })

  it('excludes an upcoming broadcast', () => {
    const result = selectLatestVideos(
      [
        makeVideo({
          id: 'upcoming-mass',
          scheduledStartTime: '2026-08-09T12:00:00.000Z',
          scheduledEndTime: '2026-08-09T13:30:00.000Z',
        }),
      ],
      now,
    )

    expect(result.featured).toBeNull()
    expect(result.secondary).toEqual([])
  })

  it('excludes a currently live broadcast', () => {
    const result = selectLatestVideos(
      [
        makeVideo({
          id: 'live-mass',
          scheduledStartTime: '2026-08-06T11:30:00.000Z',
          scheduledEndTime: '2026-08-06T13:00:00.000Z',
          actualStartTime: '2026-08-06T11:32:00.000Z',
          actualEndTime: null,
        }),
      ],
      now,
    )

    expect(result.featured).toBeNull()
  })

  it('constructs the YouTube URLs from the video ID', () => {
    const result = selectLatestVideos([makeVideo({ id: 'abc123' })], now)

    expect(result.featured?.watchURL).toBe('https://www.youtube.com/watch?v=abc123')

    expect(result.featured?.embedURL).toBe('https://www.youtube.com/embed/abc123')
    expect(result.featured?.viewCount).toBe('1234')
  })

  it('returns an empty selection safely', () => {
    const result = selectLatestVideos([], now)

    expect(result.featured).toBeNull()
    expect(result.secondary).toEqual([])
    expect(result.selectedAt).toBe(now.toISOString())
  })
})
