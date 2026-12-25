import { getYouTubePlaylistID, getYouTubeVideoID } from '@/features/livestream/lib/youtube'

const TEMPORARY_PLAYLIST_PREFIXES = ['TLGG', 'RD']
const RAW_YOUTUBE_PLAYLIST_ID_PATTERN = /^(?:PL|UU|OLAK|FL|LL|TLGG|RD)[a-zA-Z0-9_-]{8,}$/

export type ParsedCollaborationsInput = {
  playlistIds: string[]
  videoIds: string[]
  error: string | null
}

function extractPlaylistId(token: string): string | null {
  if (/^https?:\/\//i.test(token)) {
    return getYouTubePlaylistID(token)
  }

  return RAW_YOUTUBE_PLAYLIST_ID_PATTERN.test(token) ? token : null
}

function getTemporaryPlaylistPrefix(playlistId: string | null): string | null {
  if (!playlistId) {
    return null
  }

  for (const prefix of TEMPORARY_PLAYLIST_PREFIXES) {
    if (playlistId.startsWith(prefix)) {
      return prefix
    }
  }

  return null
}

export function parseCollaborationsInput(raw?: string | null): ParsedCollaborationsInput {
  if (!raw || !raw.trim()) {
    return {
      playlistIds: [],
      videoIds: [],
      error: null,
    }
  }

  const tokens = raw
    .split(/[\n,]+/)
    .map((token) => token.trim())
    .filter(Boolean)

  const playlistIds: string[] = []
  const videoIds: string[] = []
  const seenPlaylists = new Set<string>()
  const seenVideos = new Set<string>()

  for (const token of tokens) {
    const playlistId = extractPlaylistId(token)
    const tempPrefix = getTemporaryPlaylistPrefix(playlistId)

    if (tempPrefix) {
      return {
        playlistIds: [],
        videoIds: [],
        error: `Temporary YouTube "${tempPrefix}..." lists (such as "Play all" or Mix queues) cannot be read by the YouTube API. Remove "&list=${tempPrefix}..." to add just that video, or enter a permanent playlist (PL.../UU...) or individual video URLs/IDs.`,
      }
    }

    if (playlistId) {
      if (!seenPlaylists.has(playlistId)) {
        seenPlaylists.add(playlistId)
        playlistIds.push(playlistId)
      }
      continue
    }

    const videoId = getYouTubeVideoID(token)

    if (videoId) {
      if (!seenVideos.has(videoId)) {
        seenVideos.add(videoId)
        videoIds.push(videoId)
      }
      continue
    }

    return {
      playlistIds: [],
      videoIds: [],
      error: `Invalid YouTube URL or ID: "${token}". Enter a permanent playlist URL/ID (PL.../UU...) or individual YouTube video URLs/IDs (separated by new lines or commas).`,
    }
  }

  return {
    playlistIds,
    videoIds,
    error: null,
  }
}
