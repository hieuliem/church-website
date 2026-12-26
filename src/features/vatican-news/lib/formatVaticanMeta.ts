export function getYouTubeNoCookieEmbedURL(embedURL: string): string {
  const url = new URL(embedURL)

  if (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com') {
    url.hostname = 'www.youtube-nocookie.com'
  }

  url.searchParams.set('autoplay', '1')
  url.searchParams.set('rel', '0')

  return url.toString()
}

export function formatScheduledDateTime(value: string | null): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  }).format(date)
}

export function formatWatchingCount(value: string | null): string | null {
  if (!value || !/^\d+$/.test(value)) {
    return null
  }

  const count = BigInt(value)

  if (count <= 0n) {
    return null
  }

  return `${new Intl.NumberFormat('en-US').format(count)} watching`
}
