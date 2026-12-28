import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { HymnPracticeView } from '@/features/calendar/components/HymnPracticeView'
import {
  getHymnPDFInfo,
  normalizeHymnAlias,
  resolveHymnAudioSource,
  resolveHymnBackHref,
} from '@/features/calendar/lib/hymnAudio'
import { getSongMomentLabel } from '@/features/calendar/lib/songMoment'
import type { Hymn } from '@/payload-types'
import { readPublicContent } from '@/utilities/publicContentCache'

export const revalidate = 300

async function getPublishedHymn(rawParam: string): Promise<Hymn | null> {
  const decoded = decodeURIComponent(rawParam).trim()
  if (!decoded) return null

  const isNumericId = /^\d+$/.test(decoded)

  if (isNumericId) {
    const numericId = Number(decoded)
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return null
    }

    return readPublicContent(async () => {
      const payload = await getPayload({ config: configPromise })
      try {
        return await payload.findByID({
          collection: 'hymns',
          id: numericId,
          depth: 2,
          draft: false,
          overrideAccess: false,
        })
      } catch {
        return null
      }
    }, ['hymn-practice', `id:${numericId}`])
  }

  const normalizedAlias = normalizeHymnAlias(decoded)
  if (!normalizedAlias) return null

  return readPublicContent(async () => {
    const payload = await getPayload({ config: configPromise })
    try {
      const result = await payload.find({
        collection: 'hymns',
        depth: 2,
        draft: false,
        limit: 1,
        overrideAccess: false,
        pagination: false,
        where: {
          alias: {
            equals: normalizedAlias,
          },
        },
      })

      return result.docs[0] ?? null
    } catch {
      return null
    }
  }, ['hymn-practice', `alias:${normalizedAlias}`])
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const hymn = await getPublishedHymn(id)

  if (!hymn) {
    return {
      title: 'Hymn Not Found | Chứng Nhân',
    }
  }

  return {
    title: `${hymn.title} — Practice | Chứng Nhân`,
    description: hymn.firstBriefVerse
      ? `Listen and follow the PDF score for ${hymn.title}: ${hymn.firstBriefVerse}`
      : `Listen and follow the PDF score for ${hymn.title}.`,
  }
}

export default async function HymnPracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ from?: string | string[] }>
}) {
  const [{ id }, resolvedSearchParams, requestHeaders] = await Promise.all([
    params,
    searchParams,
    headers(),
  ])
  const hymn = await getPublishedHymn(id)

  if (!hymn) {
    notFound()
  }

  const fromParam = Array.isArray(resolvedSearchParams.from)
    ? resolvedSearchParams.from[0]
    : resolvedSearchParams.from
  const hostname = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host')
  const backHref = resolveHymnBackHref({ from: fromParam, hostname })

  const authors = (hymn.author ?? [])
    .map((author) => (author && typeof author === 'object' ? author.label : null))
    .filter((label): label is string => Boolean(label))

  return (
    <HymnPracticeView
      audio={resolveHymnAudioSource(hymn)}
      authors={authors}
      backHref={backHref}
      firstBriefVerse={hymn.firstBriefVerse}
      momentLabel={getSongMomentLabel(hymn.moment)}
      pdf={getHymnPDFInfo(hymn)}
      title={hymn.title}
    />
  )
}
