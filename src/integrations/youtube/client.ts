import 'server-only'

const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3'

export class YouTubeConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'YouTubeConfigurationError'
  }
}

export class YouTubeAPIError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'YouTubeAPIError'
    this.status = status
  }
}

export function getYouTubeAPIKey(): string {
  const apiKey = process.env.YOUTUBE_API_KEY

  if (!apiKey) {
    throw new YouTubeConfigurationError('YOUTUBE_API_KEY is not configured.')
  }

  return apiKey
}

export function getYouTubeConfiguration() {
  const apiKey = getYouTubeAPIKey()
  const channelId = process.env.YOUTUBE_CHANNEL_ID

  if (!channelId) {
    throw new YouTubeConfigurationError('YOUTUBE_CHANNEL_ID is not configured.')
  }

  return {
    apiKey,
    channelId,
  }
}

type YouTubeFetchOptions = {
  revalidate?: number
  tags?: string[]
}

export async function fetchYouTubeAPI<T>(
  pathname: string,
  parameters: Record<string, string>,
  options: YouTubeFetchOptions = {},
): Promise<T> {
  const apiKey = getYouTubeAPIKey()

  const searchParams = new URLSearchParams({
    ...parameters,
    key: apiKey,
  })

  const response = await fetch(`${YOUTUBE_API_BASE_URL}/${pathname}?${searchParams.toString()}`, {
    next: {
      revalidate: options.revalidate ?? 60,
      tags: options.tags ?? ['youtube'],
    },
  })

  if (!response.ok) {
    let detail = ''

    try {
      const body = (await response.json()) as {
        error?: {
          message?: string
        }
      }

      detail = body.error?.message ? ` ${body.error.message}` : ''
    } catch {
      // Preserve the HTTP status when the response is not JSON.
    }

    throw new YouTubeAPIError(
      `YouTube API request failed with ${response.status}.${detail}`,
      response.status,
    )
  }

  return (await response.json()) as T
}
