import 'dotenv/config'

import {
  getYouTubeChannelVideos,
} from '../src/integrations/youtube/getChannelVideos'

const videos = await getYouTubeChannelVideos(10)

console.table(
  videos.map((video) => ({
    id: video.id,
    title: video.title,
    scheduled: video.scheduledStartTime,
    started: video.actualStartTime,
    ended: video.actualEndTime,
  })),
)
