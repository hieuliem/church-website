import { describe, expect, it } from 'vitest'

import type { Livestream } from '@/payload-types'

import { mapPayloadLivestreamToBroadcast } from '@/integrations/broadcast/server'

const baseLivestream: Livestream = {
  id: 42,
  title: 'Sunday Mass',
  enabled: true,
  youtubeURL: 'https://www.youtube.com/watch?v=CKuQ6kpvN7s',
  startAt: '2026-08-09T12:00:00.000Z',
  endAt: '2026-08-09T14:00:00.000Z',
  promotionStartsAt: '2026-08-08T12:00:00.000Z',
  thumbnail: null,
  preLiveMessage: 'Join us for Sunday Mass',
  liveMessage: 'Sunday Mass is live now',
  buttonLabel: 'Watch on YouTube',
  createdAt: '2026-08-01T12:00:00.000Z',
  updatedAt: '2026-08-01T12:00:00.000Z',
}

describe('mapPayloadLivestreamToBroadcast', () => {
  it('maps an upcoming manual livestream', () => {
    const result = mapPayloadLivestreamToBroadcast(
      baseLivestream,
      new Date('2026-08-09T11:00:00.000Z'),
    )

    expect(result).toEqual({
      id: '42',
      source: 'payload',
      state: 'upcoming',
      confidence: 'medium',
      title: 'Sunday Mass',
      ctaLabel: 'Watch on YouTube',
      description: 'Join us for Sunday Mass',
      scheduledStartTime: '2026-08-09T12:00:00.000Z',
      scheduledEndTime: '2026-08-09T14:00:00.000Z',
      actualStartTime: null,
      actualEndTime: null,
      media: {
        videoId: 'CKuQ6kpvN7s',
        watchURL: 'https://www.youtube.com/watch?v=CKuQ6kpvN7s',
        embedURL: 'https://www.youtube.com/embed/CKuQ6kpvN7s',
        thumbnailURL: 'https://i.ytimg.com/vi/CKuQ6kpvN7s/maxresdefault.jpg',
      },
    })
  })

  it('maps an active manual livestream', () => {
    const result = mapPayloadLivestreamToBroadcast(
      baseLivestream,
      new Date('2026-08-09T13:00:00.000Z'),
    )

    expect(result.state).toBe('live')
    expect(result.description).toBe('Sunday Mass is live now')
  })

  it('maps an ended livestream as a replay', () => {
    const result = mapPayloadLivestreamToBroadcast(
      baseLivestream,
      new Date('2026-08-09T15:00:00.000Z'),
    )

    expect(result.state).toBe('replay')
  })

  it('prefers an uploaded thumbnail', () => {
    const result = mapPayloadLivestreamToBroadcast(
      {
        ...baseLivestream,
        thumbnail: {
          id: 7,
          alt: 'Sunday Mass altar',
          url: '/api/media/file/sunday-mass.jpg',
          filename: 'sunday-mass.jpg',
          mimeType: 'image/jpeg',
          filesize: 1000,
          width: 1600,
          height: 900,
          focalX: 50,
          focalY: 50,
          createdAt: '2026-08-01T12:00:00.000Z',
          updatedAt: '2026-08-01T12:00:00.000Z',
        },
      } as Livestream,
      new Date('2026-08-09T11:00:00.000Z'),
    )

    expect(result.media.thumbnailURL).toBe('/api/media/file/sunday-mass.jpg')
  })

  it('returns null media values for an invalid URL', () => {
    const result = mapPayloadLivestreamToBroadcast(
      {
        ...baseLivestream,
        youtubeURL: 'not-a-youtube-url',
      },
      new Date('2026-08-09T11:00:00.000Z'),
    )

    expect(result.media.videoId).toBeNull()
    expect(result.media.embedURL).toBeNull()
    expect(result.media.thumbnailURL).toBeNull()
  })
})
