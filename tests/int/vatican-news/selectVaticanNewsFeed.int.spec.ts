import { describe, expect, it } from 'vitest'

import type { YouTubeChannelVideo } from '@/integrations/youtube'

import { parseCollaborationsInput } from '@/features/vatican-news/lib/parseCollaborationsInput'
import {
  buildFeaturedVaticanNewsItem,
  isFeaturedVideoActive,
  selectCollaborationItems,
  selectVaticanNewsFeed,
} from '@/features/vatican-news/lib/selectVaticanNewsFeed'

function makeVideo(overrides: Partial<YouTubeChannelVideo> = {}): YouTubeChannelVideo {
  return {
    id: 'video-1',
    title: 'Vatican & World News',
    description: 'Daily Vatican news update.',
    publishedAt: '2026-12-24T12:00:00.000Z',
    duration: 'PT14M',
    viewCount: '2500',
    thumbnailURL: 'https://i.ytimg.com/vi/video-1/maxresdefault.jpg',
    scheduledStartTime: null,
    scheduledEndTime: null,
    actualStartTime: null,
    actualEndTime: null,
    liveBroadcastContent: 'none',
    concurrentViewers: null,
    ...overrides,
  }
}

function makeRawFeed(overrides: Partial<Parameters<typeof selectVaticanNewsFeed>[0]> = {}) {
  return {
    channelTitle: 'Vatican News - English',
    channelHandle: 'VaticanNewsEN',
    channelURL: 'https://www.youtube.com/@VaticanNewsEN',
    liveCandidates: [],
    videoCandidates: [],
    shortCandidates: [],
    fallbackUploads: [],
    ...overrides,
  }
}

describe('selectVaticanNewsFeed', () => {
  const now = new Date('2026-12-25T14:00:00.000Z')

  it('prioritizes an active live broadcast and keeps recent replays as additional broadcasts', () => {
    const result = selectVaticanNewsFeed(
      makeRawFeed({
        liveCandidates: [
          makeVideo({
            id: 'live-main',
            title: 'Vatican Media Live - English',
            liveBroadcastContent: 'live',
            actualStartTime: '2025-03-30T09:31:03.000Z',
            concurrentViewers: '3895',
            duration: 'P0D',
          }),
          makeVideo({
            id: 'live-secondary',
            title: 'Urbi et Orbi Blessing',
            liveBroadcastContent: 'live',
            actualStartTime: '2026-12-25T11:00:00.000Z',
            concurrentViewers: '12000',
            duration: 'P0D',
          }),
          makeVideo({
            id: 'replay-1',
            title: 'Press Conference',
            actualStartTime: '2026-12-20T10:00:00.000Z',
            actualEndTime: '2026-12-20T11:00:00.000Z',
            duration: 'PT1H',
          }),
        ],
      }),
      now,
    )

    expect(result.live.status).toBe('live')
    expect(result.live.primary).toMatchObject({
      id: 'live-secondary',
      kind: 'live',
      liveStatus: 'live',
      watchURL: 'https://www.youtube.com/watch?v=live-secondary',
    })
    expect(result.live.additional.map((item) => item.id)).toEqual(['live-main', 'replay-1'])
  })

  it('falls back to the soonest upcoming livestream when nothing is live', () => {
    const result = selectVaticanNewsFeed(
      makeRawFeed({
        liveCandidates: [
          makeVideo({
            id: 'upcoming-later',
            title: 'New Year Mass',
            liveBroadcastContent: 'upcoming',
            scheduledStartTime: '2027-01-01T09:00:00.000Z',
          }),
          makeVideo({
            id: 'upcoming-soon',
            title: 'Angelus Prayer',
            liveBroadcastContent: 'upcoming',
            scheduledStartTime: '2026-12-26T11:00:00.000Z',
          }),
          makeVideo({
            id: 'replay-recent',
            title: 'Christmas Eve Mass',
            actualStartTime: '2026-12-24T18:30:00.000Z',
            actualEndTime: '2026-12-24T20:45:00.000Z',
          }),
        ],
      }),
      now,
    )

    expect(result.live.status).toBe('upcoming')
    expect(result.live.primary?.id).toBe('upcoming-soon')
    expect(result.live.additional.map((item) => item.id)).toEqual([
      'upcoming-later',
      'replay-recent',
    ])
  })

  it('falls back to the most recent completed livestream when nothing is live or upcoming', () => {
    const result = selectVaticanNewsFeed(
      makeRawFeed({
        liveCandidates: [
          makeVideo({
            id: 'older-replay',
            actualStartTime: '2026-11-04T10:58:20.000Z',
            actualEndTime: '2026-11-04T11:54:31.000Z',
          }),
          makeVideo({
            id: 'newest-replay',
            actualStartTime: '2026-11-19T14:02:13.000Z',
            actualEndTime: '2026-11-19T15:01:52.000Z',
          }),
        ],
      }),
      now,
    )

    expect(result.live.status).toBe('replay')
    expect(result.live.primary).toMatchObject({
      id: 'newest-replay',
      liveStatus: 'replay',
    })
    expect(result.live.additional.map((item) => item.id)).toEqual(['older-replay'])
  })

  it('maps videos and shorts with proper limits and URLs', () => {
    const videos = Array.from({ length: 8 }, (_, index) =>
      makeVideo({
        id: `vid-${index + 1}`,
        publishedAt: `2026-12-${String(10 + index).padStart(2, '0')}T12:00:00.000Z`,
      }),
    )

    const shorts = Array.from({ length: 6 }, (_, index) =>
      makeVideo({
        id: `short-${index + 1}`,
        duration: 'PT35S',
        publishedAt: `2026-12-${String(15 + index).padStart(2, '0')}T12:00:00.000Z`,
      }),
    )

    const result = selectVaticanNewsFeed(
      makeRawFeed({
        videoCandidates: videos,
        shortCandidates: shorts,
      }),
      now,
    )

    expect(result.videos).toHaveLength(6)
    expect(result.videos[0]).toMatchObject({
      id: 'vid-8',
      kind: 'video',
      watchURL: 'https://www.youtube.com/watch?v=vid-8',
      embedURL: 'https://www.youtube.com/embed/vid-8',
    })

    expect(result.shorts).toHaveLength(4)
    expect(result.shorts[0]).toMatchObject({
      id: 'short-6',
      kind: 'short',
      watchURL: 'https://www.youtube.com/shorts/short-6',
      embedURL: 'https://www.youtube.com/embed/short-6',
    })
  })

  it('falls back to uploads when derived video or short playlists are empty', () => {
    const result = selectVaticanNewsFeed(
      makeRawFeed({
        fallbackUploads: [
          makeVideo({
            id: 'long-upload',
            duration: 'PT14M',
            publishedAt: '2026-12-24T12:00:00.000Z',
          }),
          makeVideo({
            id: 'short-upload',
            duration: 'PT48S',
            publishedAt: '2026-12-24T11:00:00.000Z',
          }),
        ],
      }),
      now,
    )

    expect(result.videos.map((item) => item.id)).toEqual(['long-upload'])
    expect(result.shorts.map((item) => item.id)).toEqual(['short-upload'])
  })

  it('handles an empty feed safely', () => {
    const result = selectVaticanNewsFeed(makeRawFeed(), now)

    expect(result.featured).toBeNull()
    expect(result.collaborations).toEqual([])
    expect(result.collaborationsPlaylistURL).toBeNull()
    expect(result.live).toEqual({
      status: 'none',
      primary: null,
      additional: [],
    })
    expect(result.videos).toEqual([])
    expect(result.shorts).toEqual([])
  })
})

describe('selectCollaborationItems', () => {
  const now = new Date('2026-12-25T14:00:00.000Z')

  it('preserves playlist order, deduplicates videos, and caps at 3 items', () => {
    const items = selectCollaborationItems(
      [
        makeVideo({ id: 'collab-1', title: 'First Collaboration' }),
        makeVideo({ id: 'collab-1', title: 'Duplicate First' }),
        makeVideo({
          id: 'collab-2',
          title: 'Second Collaboration',
          liveBroadcastContent: 'live',
          actualStartTime: '2026-12-25T12:00:00.000Z',
        }),
        makeVideo({ id: 'collab-3', title: 'Third Collaboration' }),
        makeVideo({ id: 'collab-4', title: 'Fourth Collaboration' }),
      ],
      now,
    )

    expect(items).toHaveLength(3)
    expect(items.map((item) => item.id)).toEqual(['collab-1', 'collab-2', 'collab-3'])
    expect(items[0]).toMatchObject({
      kind: 'collaboration',
      watchURL: 'https://www.youtube.com/watch?v=collab-1',
    })
    expect(items[1]).toMatchObject({
      kind: 'collaboration',
      liveStatus: 'live',
    })
  })
})

describe('parseCollaborationsInput', () => {
  it('parses permanent playlist URLs and raw playlist IDs', () => {
    expect(
      parseCollaborationsInput(
        'https://www.youtube.com/playlist?list=UUsmv_x_1263xEa2x3tpcBXA',
      ),
    ).toEqual({
      playlistIds: ['UUsmv_x_1263xEa2x3tpcBXA'],
      videoIds: [],
      error: null,
    })

    expect(parseCollaborationsInput('PLvfBugR3Zn-A2TtNMnXM7lQ13FGQvex95')).toEqual({
      playlistIds: ['PLvfBugR3Zn-A2TtNMnXM7lQ13FGQvex95'],
      videoIds: [],
      error: null,
    })
  })

  it('parses multiple newline- or comma-separated YouTube video URLs and IDs', () => {
    expect(
      parseCollaborationsInput(
        'https://www.youtube.com/watch?v=d6h7WsrDgxI\nhttps://youtu.be/JRlNf2aQ10s, GQJlZ6-AlAc',
      ),
    ).toEqual({
      playlistIds: [],
      videoIds: ['d6h7WsrDgxI', 'JRlNf2aQ10s', 'GQJlZ6-AlAc'],
      error: null,
    })
  })

  it('rejects temporary TLGG and RD YouTube lists with a helpful message', () => {
    const tlgg = parseCollaborationsInput(
      'https://www.youtube.com/watch?v=d6h7WsrDgxI&list=TLGGqYHAJSqFkZIyNTEyMjAyNg',
    )

    expect(tlgg.error).toContain('TLGG')
    expect(tlgg.playlistIds).toEqual([])
    expect(tlgg.videoIds).toEqual([])

    const rd = parseCollaborationsInput(
      'https://www.youtube.com/watch?v=d6h7WsrDgxI&list=RDd6h7WsrDgxI',
    )

    expect(rd.error).toContain('RD')
  })

  it('returns an error for invalid entries and accepts blank input', () => {
    expect(parseCollaborationsInput('')).toEqual({
      playlistIds: [],
      videoIds: [],
      error: null,
    })
    expect(parseCollaborationsInput('not-a-youtube-link').error).toContain('Invalid YouTube URL')
  })
})

describe('buildFeaturedVaticanNewsItem', () => {
  const now = new Date('2026-12-25T14:00:00.000Z')

  it('accepts a raw 11-character YouTube video ID and hydrates YouTube metadata', () => {
    const item = buildFeaturedVaticanNewsItem(
      {
        youtubeInput: 'EEM7a3mHMR4',
        video: makeVideo({
          id: 'EEM7a3mHMR4',
          title: 'Vatican Media Live - English',
          liveBroadcastContent: 'live',
          actualStartTime: '2025-03-30T09:31:03.000Z',
          concurrentViewers: '4100',
        }),
      },
      now,
    )

    expect(item).toMatchObject({
      id: 'EEM7a3mHMR4',
      kind: 'featured',
      liveStatus: 'live',
      title: 'Vatican Media Live - English',
      watchURL: 'https://www.youtube.com/watch?v=EEM7a3mHMR4',
      embedURL: 'https://www.youtube.com/embed/EEM7a3mHMR4',
    })
  })

  it('accepts a YouTube URL with custom title and description overrides without API metadata', () => {
    const item = buildFeaturedVaticanNewsItem(
      {
        youtubeInput: 'https://youtu.be/JRlNf2aQ10s',
        customTitle: 'Christmas Midnight Mass',
        customDescription: 'Special papal liturgy highlight.',
      },
      now,
    )

    expect(item).toMatchObject({
      id: 'JRlNf2aQ10s',
      kind: 'featured',
      title: 'Christmas Midnight Mass',
      description: 'Special papal liturgy highlight.',
      thumbnailURL: 'https://i.ytimg.com/vi/JRlNf2aQ10s/maxresdefault.jpg',
      watchURL: 'https://www.youtube.com/watch?v=JRlNf2aQ10s',
      embedURL: 'https://www.youtube.com/embed/JRlNf2aQ10s',
    })
  })

  it('preserves Shorts watch URLs and returns null for invalid input', () => {
    const shortItem = buildFeaturedVaticanNewsItem({
      youtubeInput: 'https://www.youtube.com/shorts/GQJlZ6-AlAc',
    })

    expect(shortItem?.watchURL).toBe('https://www.youtube.com/shorts/GQJlZ6-AlAc')
    expect(buildFeaturedVaticanNewsItem({ youtubeInput: 'not-a-valid-url' })).toBeNull()
    expect(buildFeaturedVaticanNewsItem({ youtubeInput: '' })).toBeNull()
  })
})

describe('isFeaturedVideoActive', () => {
  const now = new Date('2026-12-25T15:00:00.000Z')

  it('is active when a URL is set and no start/stop dates are configured', () => {
    expect(
      isFeaturedVideoActive(
        {
          featuredYoutubeUrl: 'https://www.youtube.com/watch?v=d6h7WsrDgxI',
        },
        now,
      ),
    ).toBe(true)
  })

  it('is inactive before start date and active once start date is reached', () => {
    expect(
      isFeaturedVideoActive(
        {
          featuredYoutubeUrl: 'd6h7WsrDgxI',
          featuredStartsAt: '2026-12-25T16:00:00.000Z',
        },
        now,
      ),
    ).toBe(false)

    expect(
      isFeaturedVideoActive(
        {
          featuredYoutubeUrl: 'd6h7WsrDgxI',
          featuredStartsAt: '2026-12-25T15:00:00.000Z',
        },
        now,
      ),
    ).toBe(true)
  })

  it('is active before stop date and inactive at or after stop date', () => {
    expect(
      isFeaturedVideoActive(
        {
          featuredYoutubeUrl: 'd6h7WsrDgxI',
          featuredStartsAt: '2026-12-25T12:00:00.000Z',
          featuredEndsAt: '2026-12-25T18:00:00.000Z',
        },
        now,
      ),
    ).toBe(true)

    expect(
      isFeaturedVideoActive(
        {
          featuredYoutubeUrl: 'd6h7WsrDgxI',
          featuredStartsAt: '2026-12-25T12:00:00.000Z',
          featuredEndsAt: '2026-12-25T15:00:00.000Z',
        },
        now,
      ),
    ).toBe(false)
  })

  it('is inactive when featuredYoutubeUrl is blank', () => {
    expect(
      isFeaturedVideoActive(
        {
          featuredYoutubeUrl: '',
          featuredStartsAt: '2026-12-25T12:00:00.000Z',
          featuredEndsAt: '2026-12-25T18:00:00.000Z',
        },
        now,
      ),
    ).toBe(false)
  })
})
