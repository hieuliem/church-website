import { getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import type { Hymn, Media } from '@/payload-types'

const GOOGLE_DRIVE_FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,}$/
const HYMN_ALIAS_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MINISTRY_SUBDOMAIN_PATTERN = /^(?!www\.)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.chungnhan\.org$/i

export function isSafeInternalPath(value?: string | null): value is string {
  if (!value) return false
  return value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
}

export function resolveHymnBackHref({
  from,
  hostname,
}: {
  from?: string | null
  hostname?: string | null
}): string {
  const candidate = from?.trim()
  if (isSafeInternalPath(candidate)) {
    return candidate
  }

  const normalizedHost = (hostname ?? '').split(',')[0].trim().replace(/:\d+$/, '').toLowerCase()
  if (MINISTRY_SUBDOMAIN_PATTERN.test(normalizedHost)) {
    return '/'
  }

  return '/calendar'
}

export function normalizeHymnAlias(value?: string | null): string | null {
  if (!value) return null

  const cleaned = value.trim().replace(/^\/+|\/+$/g, '').toLowerCase()
  return cleaned || null
}

export function validateHymnAlias(value?: string | null): string | true {
  const normalized = normalizeHymnAlias(value)
  if (!normalized) return true

  if (/^\d+$/.test(normalized)) {
    return 'Alias cannot be numbers only (numeric paths are reserved for /hymns/[id]).'
  }

  if (!HYMN_ALIAS_PATTERN.test(normalized)) {
    return 'Use lowercase letters, numbers, and hyphens only (e.g. me-thien-chua).'
  }

  return true
}

export function getHymnPracticeHref(
  hymn?: Pick<Partial<Hymn>, 'id' | 'alias'> | null,
): string | null {
  if (!hymn) return null

  const alias = normalizeHymnAlias(hymn.alias)
  if (alias) {
    return `/hymns/${encodeURIComponent(alias)}`
  }

  if (hymn.id !== undefined && hymn.id !== null) {
    return `/hymns/${hymn.id}`
  }

  return null
}

export type ResolvedHymnAudio =
  | {
      kind: 'audio'
      url: string
      filename?: string | null
      isUploadedMedia: boolean
    }
  | {
      kind: 'youtube'
      videoId: string
      embedURL: string
      watchURL: string
    }
  | {
      kind: 'external'
      url: string
      isGoogleDrive: boolean
    }

export function getGoogleDriveFileID(value?: string | null): string | null {
  if (!value) return null

  const input = value.trim()
  if (!input) return null

  try {
    const url = new URL(input)
    const hostname = url.hostname.toLowerCase()

    if (
      hostname !== 'drive.google.com' &&
      hostname !== 'docs.google.com' &&
      hostname !== 'drive.usercontent.google.com'
    ) {
      return null
    }

    const pathMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/)
    if (pathMatch?.[1] && GOOGLE_DRIVE_FILE_ID_PATTERN.test(pathMatch[1])) {
      return pathMatch[1]
    }

    const queryID = url.searchParams.get('id')?.trim()
    if (queryID && GOOGLE_DRIVE_FILE_ID_PATTERN.test(queryID)) {
      return queryID
    }
  } catch {
    return null
  }

  return null
}

function isMediaObject(value: unknown): value is Media {
  return Boolean(value && typeof value === 'object' && 'url' in value)
}

export function getHymnPDFInfo(hymn?: Partial<Hymn> | null): {
  url: string
  filename: string | null
} | null {
  if (!hymn?.pdf || !isMediaObject(hymn.pdf) || !hymn.pdf.url) {
    return null
  }

  return {
    url: hymn.pdf.url,
    filename: hymn.pdf.filename ?? null,
  }
}

export function resolveHymnAudioSource(hymn?: Partial<Hymn> | null): ResolvedHymnAudio | null {
  if (!hymn) return null

  if (hymn.mp3 && isMediaObject(hymn.mp3) && hymn.mp3.url) {
    return {
      kind: 'audio',
      url: hymn.mp3.url,
      filename: hymn.mp3.filename ?? null,
      isUploadedMedia: true,
    }
  }

  const externalURL = hymn.mp3URL?.trim()
  if (!externalURL) return null

  const youtubeID = getYouTubeVideoID(externalURL)
  if (youtubeID) {
    return {
      kind: 'youtube',
      videoId: youtubeID,
      embedURL: `https://www.youtube-nocookie.com/embed/${youtubeID}?rel=0`,
      watchURL: `https://www.youtube.com/watch?v=${youtubeID}`,
    }
  }

  if (getGoogleDriveFileID(externalURL)) {
    return {
      kind: 'external',
      url: externalURL,
      isGoogleDrive: true,
    }
  }

  return {
    kind: 'audio',
    url: externalURL,
    isUploadedMedia: false,
  }
}
