import { describe, expect, it, vi } from 'vitest'

import type { YouTubeChannelVideo } from '@/integrations/youtube'
import { getYouTubeChannelVideos } from '@/integrations/youtube/server'
import { youtubeBroadcastProvider } from '@/integrations/broadcast/providers/youtube'

vi.mock('@/integrations/youtube/server', () => ({
  getYouTubeChannelVideos: vi.fn(),
}))

function video(id: string, scheduledStartTime: string): YouTubeChannelVideo {
  return {
    id,
    title: 'Sunday Mass',
    description: null,
    publishedAt: null,
    duration: null,
    viewCount: null,
    thumbnailURL: null,
    scheduledStartTime,
    scheduledEndTime: null,
    actualStartTime: null,
    actualEndTime: null,
  }
}

describe('YouTube broadcast schedule', () => {
  it('finds tomorrow’s Mass when it was created before the newest 20 videos', async () => {
    const uploads = [
      video('next-saturday', '2026-10-03T15:00:00Z'),
      ...Array.from({ length: 29 }, (_, index) =>
        video(`later-${index}`, '2026-11-15T12:45:00Z'),
      ),
      video('tomorrow-second-mass', '2026-09-27T14:00:00Z'),
      video('tomorrow-first-mass', '2026-09-27T11:45:00Z'),
    ]
    vi.mocked(getYouTubeChannelVideos).mockImplementation(async (limit = 20) =>
      uploads.slice(0, limit),
    )

    const result = await youtubeBroadcastProvider.getCurrentBroadcast({
      now: new Date('2026-09-26T16:00:00Z'),
    })

    expect(result.broadcast?.id).toBe('tomorrow-first-mass')
    expect(result.broadcast?.scheduledStartTime).toBe('2026-09-27T11:45:00Z')
  })
})
