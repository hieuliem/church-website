import 'server-only'

import type { Homepage } from '@/payload-types'
import { getYouTubePlaylistID, getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import { getLatestYouTubePlaylistVideo } from '@/integrations/youtube/getLatestPlaylistVideo'

type FormationCarouselData = Homepage['formationCarousel']

function normalizeVideoURL(value?: string | null): string | null {
  const videoID = getYouTubeVideoID(value)

  return videoID ? `https://www.youtube.com/watch?v=${videoID}` : null
}

async function resolveCourseVideo(
  playlistValue?: string | null,
  manualOverride?: string | null,
): Promise<string | null> {
  const manualURL = normalizeVideoURL(manualOverride)

  if (manualURL) {
    return manualURL
  }

  const playlistID = getYouTubePlaylistID(playlistValue)

  if (!playlistID) {
    return null
  }

  try {
    const video = await getLatestYouTubePlaylistVideo(playlistID)

    return video ? `https://www.youtube.com/watch?v=${video.id}` : null
  } catch {
    return null
  }
}

export async function resolveFormationCarousel(
  data?: FormationCarouselData | null,
): Promise<FormationCarouselData | null | undefined> {
  if (!data || data.enabled === false) {
    return data
  }

  const [moralTheologyYoutubeURL, wisdomBooksYoutubeURL, johannineYoutubeURL] = await Promise.all([
    resolveCourseVideo(data.moralTheologyYoutubePlaylist, data.moralTheologyYoutubeURL),
    resolveCourseVideo(data.wisdomBooksYoutubePlaylist, data.wisdomBooksYoutubeURL),
    resolveCourseVideo(data.johannineYoutubePlaylist, data.johannineYoutubeURL),
  ])

  return {
    ...data,
    moralTheologyYoutubeURL,
    wisdomBooksYoutubeURL,
    johannineYoutubeURL,
  }
}
