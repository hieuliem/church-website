import crypto from 'node:crypto'
import type { Endpoint } from 'payload'

import { hasRole } from '@/access/roles'
import { getGoogleDriveFileID } from '@/features/calendar/lib/hymnAudio'

const MAX_AUDIO_BYTES = 30 * 1024 * 1024 // 30 MB
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_DRIVE_READONLY_SCOPE = 'https://www.googleapis.com/auth/drive.readonly'

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function normalizePrivateKey(raw: string): string {
  return raw.replace(/\\n/g, '\n').trim()
}

async function getGoogleDriveAccessToken(): Promise<string | null> {
  const email = process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL?.trim()
  const rawKey = process.env.GOOGLE_DRIVE_PRIVATE_KEY?.trim()

  if (!email || !rawKey) {
    return null
  }

  const now = Math.floor(Date.now() / 1000)
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: email,
      scope: GOOGLE_DRIVE_READONLY_SCOPE,
      aud: GOOGLE_TOKEN_URL,
      iat: now,
      exp: now + 300,
    }),
  )
  const unsignedJWT = `${header}.${claimSet}`
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(unsignedJWT)
  signer.end()

  const signature = base64UrlEncode(signer.sign(normalizePrivateKey(rawKey)))
  const assertion = `${unsignedJWT}.${signature}`

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    signal: AbortSignal.timeout(15_000),
  })

  if (!response.ok) {
    return null
  }

  const data = (await response.json()) as { access_token?: string }
  return data.access_token ?? null
}

function sanitizeAudioFilename(candidate: string | null | undefined, fallbackSlug: string): string {
  const base = (candidate || fallbackSlug)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  const safeBase = base || fallbackSlug
  if (/\.(mp3|m4a|ogg|wav)$/i.test(safeBase)) {
    return safeBase
  }

  return `${safeBase}.mp3`
}

function parseFilenameFromContentDisposition(header: string | null): string | null {
  if (!header) return null

  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim())
    } catch {
      return utf8Match[1].trim()
    }
  }

  const quotedMatch = header.match(/filename="([^"]+)"/i)
  if (quotedMatch?.[1]) return quotedMatch[1].trim()

  const bareMatch = header.match(/filename=([^;]+)/i)
  return bareMatch?.[1]?.trim() ?? null
}

function resolveAudioMimeType(contentType: string | null, filename: string): string {
  const normalized = (contentType || '').split(';')[0].trim().toLowerCase()

  if (normalized.startsWith('audio/')) {
    return normalized === 'audio/mp3' ? 'audio/mpeg' : normalized
  }

  if (/\.m4a$/i.test(filename)) return 'audio/mp4'
  if (/\.ogg$/i.test(filename)) return 'audio/ogg'
  if (/\.wav$/i.test(filename)) return 'audio/wav'
  return 'audio/mpeg'
}

function looksLikeHtml(buffer: Buffer, contentType: string | null): boolean {
  if (contentType && contentType.toLowerCase().includes('text/html')) {
    return true
  }

  const head = buffer.subarray(0, 256).toString('utf8').trimStart().toLowerCase()
  return head.startsWith('<!doctype html') || head.startsWith('<html')
}

async function downloadDriveFile(
  fileId: string,
  fallbackSlug: string,
): Promise<{ data: Buffer; filename: string; mimetype: string }> {
  let accessToken: string | null = null
  try {
    accessToken = await getGoogleDriveAccessToken()
  } catch {
    accessToken = null
  }

  if (accessToken) {
    const metaResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=name,mimeType,size&supportsAllDrives=true`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15_000),
      },
    )

    if (metaResponse.ok) {
      const meta = (await metaResponse.json()) as {
        name?: string
        mimeType?: string
        size?: string
      }

      if (meta.size && Number(meta.size) > MAX_AUDIO_BYTES) {
        throw new Error('The Google Drive audio file exceeds the 30 MB limit.')
      }

      const mediaResponse = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(45_000),
        },
      )

      if (mediaResponse.ok) {
        const buffer = Buffer.from(await mediaResponse.arrayBuffer())
        if (buffer.byteLength > MAX_AUDIO_BYTES) {
          throw new Error('The Google Drive audio file exceeds the 30 MB limit.')
        }
        if (buffer.byteLength === 0 || looksLikeHtml(buffer, mediaResponse.headers.get('content-type'))) {
          throw new Error('Google Drive returned a webpage instead of an audio file.')
        }

        const filename = sanitizeAudioFilename(meta.name, fallbackSlug)
        return {
          data: buffer,
          filename,
          mimetype: resolveAudioMimeType(
            meta.mimeType ?? mediaResponse.headers.get('content-type'),
            filename,
          ),
        }
      }
    }
  }

  // Fallback for publicly shared ("Anyone with the link") Google Drive files.
  const publicResponse = await fetch(
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`,
    {
      redirect: 'follow',
      signal: AbortSignal.timeout(45_000),
    },
  )

  if (!publicResponse.ok) {
    throw new Error(
      `Could not download file from Google Drive (${publicResponse.status}). Make sure the file is shared as "Anyone with the link" or shared with the parish Google Drive service account.`,
    )
  }

  const contentLength = Number(publicResponse.headers.get('content-length') || '0')
  if (contentLength > MAX_AUDIO_BYTES) {
    throw new Error('The Google Drive audio file exceeds the 30 MB limit.')
  }

  const buffer = Buffer.from(await publicResponse.arrayBuffer())
  if (buffer.byteLength > MAX_AUDIO_BYTES) {
    throw new Error('The Google Drive audio file exceeds the 30 MB limit.')
  }

  const contentType = publicResponse.headers.get('content-type')
  if (buffer.byteLength === 0 || looksLikeHtml(buffer, contentType)) {
    throw new Error(
      'Google Drive did not return a direct audio file. Confirm the file is shared as "Anyone with the link" (Viewer) or shared with the parish service account.',
    )
  }

  const headerName = parseFilenameFromContentDisposition(
    publicResponse.headers.get('content-disposition'),
  )
  const filename = sanitizeAudioFilename(headerName, fallbackSlug)

  return {
    data: buffer,
    filename,
    mimetype: resolveAudioMimeType(contentType, filename),
  }
}

export const importDriveMP3Endpoint: Endpoint = {
  path: '/:id/import-drive-mp3',
  method: 'post',
  handler: async (req) => {
    const id = req.routeParams?.id
    if (typeof id !== 'string' || !id) {
      return Response.json({ error: 'A hymn ID is required.' }, { status: 400 })
    }

    if (!hasRole(req.user, ['administrator', 'calendar-manager', 'calendar-contributor'])) {
      return Response.json(
        { error: 'You do not have permission to import hymn recordings.' },
        { status: 403 },
      )
    }

    let requestedURL: string | undefined
    try {
      const body = (await req.json?.()) as { url?: string } | undefined
      requestedURL = body?.url?.trim() || undefined
    } catch {
      requestedURL = undefined
    }

    const hymn = await req.payload.findByID({
      collection: 'hymns',
      id,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })

    const sourceURL = requestedURL || hymn.mp3URL?.trim() || ''
    const fileId = getGoogleDriveFileID(sourceURL)
    if (!fileId) {
      return Response.json(
        { error: 'Enter a valid Google Drive file link in Song Audio Link first.' },
        { status: 400 },
      )
    }

    try {
      const fallbackSlug = `hymn-${hymn.id}`
      const downloaded = await downloadDriveFile(fileId, fallbackSlug)

      const media = await req.payload.create({
        collection: 'media',
        data: {
          alt: `MP3 recording for ${hymn.title}`,
        },
        file: {
          data: downloaded.data,
          mimetype: downloaded.mimetype,
          name: downloaded.filename,
          size: downloaded.data.byteLength,
        },
        overrideAccess: true,
        req,
      })

      await req.payload.update({
        collection: 'hymns',
        id: hymn.id,
        data: {
          mp3: media.id,
        },
        draft: hymn._status !== 'published',
        overrideAccess: true,
        req,
      })

      return Response.json({
        filename: media.filename,
        mediaId: media.id,
        mediaURL: media.url,
      })
    } catch (error) {
      return Response.json(
        {
          error:
            error instanceof Error ? error.message : 'Could not import the MP3 from Google Drive.',
        },
        { status: 502 },
      )
    }
  },
}
