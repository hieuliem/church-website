import 'server-only'

import { getYouTubeChannelVideos } from '@/integrations/youtube/server'

import { selectLatestVideos } from './lib/selectLatestVideos'

import type { LatestVideosSelection } from './types'

export async function getLatestVideos(now = new Date()): Promise<LatestVideosSelection> {
  try {
    const videos = await getYouTubeChannelVideos()

    return selectLatestVideos(videos, now)
  } catch (error) {
    console.error('[LatestVideos] Unable to retrieve channel videos.', error)

    return {
      featured: null,
      secondary: null,
      selectedAt: now.toISOString(),
    }
  }
}
