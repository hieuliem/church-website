import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getServerSideURL } from '@/utilities/getURL'
import type { Endpoint } from 'payload'

import { getManagedHymnCalendarGroup, hasRole } from '@/access/roles'
import { getSongbookFilename } from '@/features/calendar/songbookFilename'
import type { Media } from '@/payload-types'
import { mergePdfs } from './mergePdfs'

function isMediaDocument(value: unknown): value is Media {
  return Boolean(value && typeof value === 'object' && 'id' in value)
}

async function loadPdf(media: Media, staticDir?: string): Promise<Buffer> {
  if (media.mimeType !== 'application/pdf') {
    throw new Error(`“${media.filename ?? 'Hymn PDF'}” is not a PDF file.`)
  }

  if (media.filename && media.url && !media.url.startsWith('http')) {
    if (!staticDir) throw new Error(`Cannot locate uploaded PDF “${media.filename}”.`)
    const root = path.resolve(staticDir)
    const filePath = path.resolve(root, media.filename)
    if (!filePath.startsWith(`${root}${path.sep}`)) {
      throw new Error(`Invalid uploaded PDF path for “${media.filename}”.`)
    }
    return readFile(filePath)
  }

  if (!media.url) throw new Error(`The PDF “${media.filename ?? ''}” has no file URL.`)

  const fileURL = new URL(media.url, getServerSideURL())
  const serverURL = new URL(getServerSideURL())
  const isBlobURL = fileURL.hostname.endsWith('.public.blob.vercel-storage.com')
  if (
    fileURL.protocol !== 'https:' &&
    !(fileURL.origin === serverURL.origin && serverURL.protocol === 'http:')
  ) {
    throw new Error('Hymn PDF URLs must use HTTPS.')
  }
  if (fileURL.hostname !== serverURL.hostname && !isBlobURL) {
    throw new Error('Hymn PDF URL is not on an approved media host.')
  }

  const response = await fetch(fileURL, { redirect: 'error', signal: AbortSignal.timeout(30_000) })
  if (!response.ok) {
    throw new Error(`Could not download “${media.filename ?? 'Hymn PDF'}” (${response.status}).`)
  }
  return Buffer.from(await response.arrayBuffer())
}

export const mergeSongbookEndpoint: Endpoint = {
  path: '/:id/merge-songbook',
  method: 'post',
  handler: async (req) => {
    const id = req.routeParams?.id
    if (typeof id !== 'string' || !id) {
      return Response.json({ error: 'A song set ID is required.' }, { status: 400 })
    }

    const isCalendarManager = hasRole(req.user, ['administrator', 'calendar-manager'])
    const isHymnsManager = hasRole(req.user, ['hymns-manager'])
    if (!isCalendarManager && !isHymnsManager) {
      return Response.json({ error: 'You do not have permission to combine songbooks.' }, { status: 403 })
    }

    const songSet = await req.payload.findByID({
      collection: 'calendar-hymn-sets',
      id,
      depth: 3,
      draft: true,
      overrideAccess: true,
      req,
    })

    if (isHymnsManager && getManagedHymnCalendarGroup(req.user) !== songSet.calendarGroup) {
      return Response.json({ error: 'You can only combine songbooks for your assigned group.' }, { status: 403 })
    }

    const calendarDayKey = songSet.calendarDayKey ?? String(songSet.id)
    let filename: string
    try {
      filename = getSongbookFilename(
        songSet.songbookFilename,
        `group-songbook-${calendarDayKey.replace(/[^a-z0-9-]/gi, '-')}`,
      )
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : 'Invalid songbook filename.' },
        { status: 400 },
      )
    }

    const pdfs = (songSet.songSet ?? []).flatMap((entry) => {
      const hymn = entry.hymn && typeof entry.hymn === 'object' ? entry.hymn : null
      return hymn && isMediaDocument(hymn.pdf) ? [hymn.pdf] : []
    })
    if (!pdfs.length) {
      return Response.json({ error: 'This song set has no attached hymn PDFs to combine.' }, { status: 400 })
    }

    const staticDir = req.payload.collections.media.config.upload?.staticDir
    const pdfBytes: Buffer[] = []
    for (const pdf of pdfs) pdfBytes.push(await loadPdf(pdf, staticDir))
    const mergedPDF = Buffer.from(await mergePdfs(pdfBytes))

    const alt = `Group songbook for ${calendarDayKey}`
    const priorMedia = songSet.songbookPDFURL
      ? await req.payload.find({
          collection: 'media',
          depth: 0,
          limit: 2,
          overrideAccess: true,
          req,
          where: {
            and: [
              { url: { equals: songSet.songbookPDFURL } },
              { alt: { equals: alt } },
            ],
          },
        })
      : null

    if (priorMedia && priorMedia.docs.length > 1) {
      return Response.json(
        { error: 'Multiple generated songbook files match this link; choose a different output link first.' },
        { status: 409 },
      )
    }

    const file = {
      data: mergedPDF,
      mimetype: 'application/pdf',
      name: filename,
      size: mergedPDF.byteLength,
    }
    const media = priorMedia?.docs[0]
      ? await req.payload.update({
          collection: 'media',
          id: priorMedia.docs[0].id,
          data: { alt },
          file,
          overrideAccess: true,
          req,
        })
      : await req.payload.create({
          collection: 'media',
          data: { alt },
          file,
          overrideAccess: false,
          req,
        })

    if (!media.url) throw new Error('The merged songbook was uploaded without a public URL.')
    const songbookPDFURL = media.url

    await req.payload.update({
      collection: 'calendar-hymn-sets',
      id: songSet.id,
      data: { songbookPDFURL },
      depth: 0,
      draft: songSet._status === 'draft',
      overrideAccess: false,
      req,
    })

    return Response.json({ songbookPDFURL })
  },
}
