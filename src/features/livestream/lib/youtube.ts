const YOUTUBE_VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/

export function getYouTubeVideoID(value?: string | null): string | null {
  if (!value) {
    return null
  }

  const input = value.trim()

  if (YOUTUBE_VIDEO_ID_PATTERN.test(input)) {
    return input
  }

  try {
    const url = new URL(input)
    const hostname = url.hostname.replace(/^www\./, '').toLowerCase()

    if (hostname === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0]

      return id && YOUTUBE_VIDEO_ID_PATTERN.test(id) ? id : null
    }

    if (hostname === 'youtube.com' || hostname === 'm.youtube.com') {
      if (url.pathname === '/watch') {
        const id = url.searchParams.get('v')

        return id && YOUTUBE_VIDEO_ID_PATTERN.test(id) ? id : null
      }

      const segments = url.pathname.split('/').filter(Boolean)

      if (
        ['embed', 'live', 'shorts'].includes(segments[0]) &&
        segments[1] &&
        YOUTUBE_VIDEO_ID_PATTERN.test(segments[1])
      ) {
        return segments[1]
      }
    }
  } catch {
    return null
  }

  return null
}

export function getYouTubeEmbedURL(value?: string | null): string | null {
  const videoID = getYouTubeVideoID(value)

  if (!videoID) {
    return null
  }

  const parameters = new URLSearchParams({
    autoplay: '1',
    modestbranding: '1',
    rel: '0',
  })

  return `https://www.youtube.com/embed/${videoID}?${parameters.toString()}`
}

export function getYouTubeThumbnailURL(value?: string | null): string | null {
  const videoID = getYouTubeVideoID(value)

  return videoID ? `https://i.ytimg.com/vi/${videoID}/maxresdefault.jpg` : null
}
