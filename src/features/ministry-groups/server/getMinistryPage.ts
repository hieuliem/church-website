import { readPublicContent } from '@/utilities/publicContentCache'
import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type {
  CalendarHymnSet,
  LiturgicalDay,
  Ministry,
  ParishEvent,
  Post,
  ReadingReference,
} from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { slugifyMinistryGroup } from '../lib/slugifyMinistryGroup'

export type MinistryPageData = {
  ministry: Ministry
  events: ParishEvent[]
  liturgicalDays: LiturgicalDay[]
  calendarHymnSets: CalendarHymnSet[]
  readingReferences: ReadingReference[]
  month: string
  posts: Post[]
  fallbackHeroURL: string
}

function currentEasternMonth() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    month: '2-digit',
    timeZone: 'America/New_York',
    year: 'numeric',
  }).formatToParts(new Date())
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  return `${year}-${month}`
}

function resolveMonth(value?: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value ?? '') ? value! : currentEasternMonth()
}

export async function getMinistryPage(
  slug: string,
  requestedMonth?: string,
): Promise<MinistryPageData | null> {
  const month = resolveMonth(requestedMonth)
  return readPublicContent(() => loadMinistryPage(slug, month), ['ministry-page-v5', slug, month])
}

async function loadMinistryPage(slug: string, month: string): Promise<MinistryPageData | null> {
  const payload = await getPayload({ config: configPromise })
  const ministries = await payload.find({
    collection: 'ministries',
    depth: 2,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
  })
  const ministry = ministries.docs[0]

  if (!ministry) return null

  let fallbackHeroURL = '/images/ministries-community-montage.png'
  if (!ministry.heroImage || typeof ministry.heroImage !== 'object') {
    const media = await payload.find({
      collection: 'media',
      depth: 0,
      limit: 100,
      overrideAccess: true,
      pagination: false,
      where: { alt: { contains: ministry.title.split(/\s+/).at(-1) } },
    })
    const matchingImage = media.docs.find(
      (item) => item.alt && slugifyMinistryGroup(item.alt) === ministry.slug,
    )
    const imageURL =
      matchingImage?.sizes?.xlarge?.url ||
      matchingImage?.sizes?.large?.url ||
      matchingImage?.sizes?.medium?.url ||
      matchingImage?.url
    if (imageURL) fallbackHeroURL = getMediaUrl(imageURL, matchingImage.updatedAt)
  }

  const [year, monthNumber] = month.split('-').map(Number)
  // Include a UTC-day buffer because parish events are grouped by America/New_York date.
  const rangeStart = new Date(Date.UTC(year, monthNumber - 1, 0)).toISOString()
  const rangeEnd = new Date(Date.UTC(year, monthNumber, 2)).toISOString()

  const [events, liturgicalDays, posts, readingReferences] = await Promise.all([
    payload.find({
      collection: 'parish-events',
      depth: 1,
      limit: 100,
      overrideAccess: true,
      pagination: false,
      sort: 'startAt',
      where: {
        _status: { equals: 'published' },
        and: [
          { startAt: { greater_than_equal: rangeStart } },
          { startAt: { less_than: rangeEnd } },
        ],
        calendarGroups: { contains: ministry.calendarGroup },
      },
    }),
    payload.find({
      collection: 'liturgical-days',
      depth: 3,
      limit: 40,
      overrideAccess: true,
      pagination: false,
      sort: 'date',
      where: {
        _status: { equals: 'published' },
        and: [{ date: { greater_than_equal: rangeStart } }, { date: { less_than: rangeEnd } }],
      },
    }),
    payload.find({
      collection: 'posts',
      depth: 2,
      limit: 3,
      overrideAccess: true,
      pagination: false,
      sort: '-publishedAt',
      where: {
        _status: { equals: 'published' },
        ministries: { contains: ministry.id },
      },
    }),
    payload.find({
      collection: 'reading-references',
      depth: 0,
      limit: 500,
      overrideAccess: true,
      pagination: false,
    }),
  ])

  const calendarHymnSets = liturgicalDays.docs.length
    ? await payload.find({
        collection: 'calendar-hymn-sets',
        depth: 3,
        limit: 100,
        overrideAccess: true,
        pagination: false,
        where: {
          and: [
            { _status: { equals: 'published' } },
            { calendarGroup: { equals: ministry.calendarGroup } },
            { liturgicalDay: { in: liturgicalDays.docs.map((day) => day.id) } },
          ],
        },
      })
    : null

  return {
    ministry,
    events: events.docs,
    liturgicalDays: liturgicalDays.docs,
    calendarHymnSets: calendarHymnSets?.docs ?? [],
    readingReferences: readingReferences.docs,
    month,
    posts: posts.docs,
    fallbackHeroURL,
  }
}
