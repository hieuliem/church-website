export function formatVideoDate(value: string | null): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/New_York',
  }).format(date)
}

export function formatVideoDuration(value: string | null): string | null {
  if (!value) {
    return null
  }

  const match = value.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/)

  if (!match) {
    return null
  }

  const days = Number(match[1] ?? 0)
  const hours = Number(match[2] ?? 0)
  const minutes = Number(match[3] ?? 0)
  const seconds = Number(match[4] ?? 0)

  const totalHours = hours + days * 24

  if (totalHours > 0) {
    return seconds > 0 ? `${totalHours} hr ${minutes} min` : `${totalHours} hr ${minutes} min`
  }

  if (minutes > 0) {
    return `${minutes} min`
  }

  if (seconds > 0) {
    return `${seconds} sec`
  }

  return null
}

export function formatVideoViewCount(value: string | null): string | null {
  if (!value || !/^\d+$/.test(value)) {
    return null
  }

  const viewCount = BigInt(value)
  const formattedCount = new Intl.NumberFormat('en-US').format(viewCount)

  return `${formattedCount} ${viewCount === 1n ? 'view' : 'views'}`
}
