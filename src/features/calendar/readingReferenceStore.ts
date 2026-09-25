import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { LiturgicalDay, ReadingReference } from '@/payload-types'

import type { ReadingReferences } from './lib/extractReadingReferences'
import {
  getReadingCelebrationKey,
  getReadingCycle,
  type ReadingCycle,
} from './lib/readingReference'

export type StoredReadingReference = {
  alternateSourceURL: string | null
  references: ReadingReferences
  sourceName: ReadingReference['sourceName']
  sourceURL: string
}

type CaptureReadingReferenceInput = StoredReadingReference & {
  liturgy: LiturgicalDay
}

function identityKey(celebrationKey: string, cycle: ReadingCycle) {
  return `${celebrationKey}:${cycle}`
}

function citations(rows: { citation: string }[] | null | undefined): string[] {
  return rows?.map((row) => row.citation).filter(Boolean) || []
}

function toStoredReference(record: ReadingReference): StoredReadingReference {
  return {
    alternateSourceURL: record.alternateSourceURL || null,
    references: {
      gospel: citations(record.gospel),
      psalm: citations(record.psalm),
      reading1: citations(record.reading1),
      reading2: citations(record.reading2),
    },
    sourceName: record.sourceName,
    sourceURL: record.sourceURL,
  }
}

async function findReadingReference(
  celebrationKey: string,
  cycle: ReadingCycle,
): Promise<ReadingReference | null> {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'reading-references',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { identityKey: { equals: identityKey(celebrationKey, cycle) } },
  })

  return result.docs[0] || null
}

export async function getStoredReadingReference(
  liturgy: LiturgicalDay,
): Promise<StoredReadingReference | null> {
  const record = await findReadingReference(
    getReadingCelebrationKey(liturgy),
    getReadingCycle(liturgy),
  )
  return record ? toStoredReference(record) : null
}

export async function captureReadingReference({
  alternateSourceURL,
  liturgy,
  references,
  sourceName,
  sourceURL,
}: CaptureReadingReferenceInput): Promise<StoredReadingReference> {
  if (references.reading1.length === 0 || references.gospel.length === 0) {
    return { alternateSourceURL, references, sourceName, sourceURL }
  }

  const celebrationKey = getReadingCelebrationKey(liturgy)
  const cycle = getReadingCycle(liturgy)
  const payload = await getPayload({ config: configPromise })

  try {
    const record = await payload.create({
      collection: 'reading-references',
      // This capture runs during page rendering, where Next forbids tag invalidation.
      // Calendar caches pick up automatically captured citations on their hourly refresh.
      context: { disableRevalidate: true },
      overrideAccess: true,
      data: {
        alternateSourceURL,
        capturedAt: new Date().toISOString(),
        celebrationKey,
        cycle,
        gospel: references.gospel.map((citation) => ({ citation })),
        identityKey: identityKey(celebrationKey, cycle),
        psalm: references.psalm.map((citation) => ({ citation })),
        reading1: references.reading1.map((citation) => ({ citation })),
        reading2: references.reading2.map((citation) => ({ citation })),
        sourceName,
        sourceURL,
        titleVietnamese: liturgy.titleVietnamese,
      },
    })

    return toStoredReference(record)
  } catch {
    const existing = await findReadingReference(celebrationKey, cycle)
    return existing
      ? toStoredReference(existing)
      : { alternateSourceURL, references, sourceName, sourceURL }
  }
}
