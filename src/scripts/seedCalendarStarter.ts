import 'dotenv/config'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { LiturgicalDay } from '@/payload-types'

const readingsURL = 'https://ktcgkpv.org/readings/mass-reading'
const suggestedSongsURL = 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30'

type StarterLiturgicalDay = Pick<
  LiturgicalDay,
  'color' | 'date' | 'rank' | 'season' | 'sundayCycle' | 'titleEnglish' | 'titleVietnamese'
>

const starterLiturgicalDays: StarterLiturgicalDay[] = [
  {
    date: '2026-08-15T00:00:00.000Z',
    titleVietnamese: 'Lễ Đức Mẹ Hồn Xác Lên Trời',
    titleEnglish: 'The Assumption of the Blessed Virgin Mary',
    season: 'ordinary-time',
    rank: 'solemnity',
    color: 'white',
    sundayCycle: null,
  },
  ...[
    ['2026-08-16', 'XX', 'Twentieth'],
    ['2026-08-23', 'XXI', 'Twenty-first'],
    ['2026-08-30', 'XXII', 'Twenty-second'],
    ['2026-09-06', 'XXIII', 'Twenty-third'],
    ['2026-09-13', 'XXIV', 'Twenty-fourth'],
    ['2026-09-20', 'XXV', 'Twenty-fifth'],
    ['2026-09-27', 'XXVI', 'Twenty-sixth'],
    ['2026-10-04', 'XXVII', 'Twenty-seventh'],
    ['2026-10-11', 'XXVIII', 'Twenty-eighth'],
    ['2026-10-18', 'XXIX', 'Twenty-ninth'],
    ['2026-10-25', 'XXX', 'Thirtieth'],
  ].map<StarterLiturgicalDay>(([date, roman, english]) => ({
    date: `${date}T00:00:00.000Z`,
    titleVietnamese: `Chúa Nhật ${roman} Thường Niên`,
    titleEnglish: `${english} Sunday in Ordinary Time`,
    season: 'ordinary-time',
    rank: 'sunday',
    color: 'green',
    sundayCycle: 'a',
  })),
  {
    date: '2026-11-01T00:00:00.000Z',
    titleVietnamese: 'Lễ Các Thánh Nam Nữ',
    titleEnglish: 'Solemnity of All Saints',
    season: 'ordinary-time',
    rank: 'solemnity',
    color: 'white',
    sundayCycle: null,
  },
  {
    date: '2026-11-08T00:00:00.000Z',
    titleVietnamese: 'Chúa Nhật XXXII Thường Niên',
    titleEnglish: 'Thirty-second Sunday in Ordinary Time',
    season: 'ordinary-time',
    rank: 'sunday',
    color: 'green',
    sundayCycle: 'a',
  },
  {
    date: '2026-11-15T00:00:00.000Z',
    titleVietnamese: 'Chúa Nhật XXXIII Thường Niên',
    titleEnglish: 'Thirty-third Sunday in Ordinary Time',
    season: 'ordinary-time',
    rank: 'sunday',
    color: 'green',
    sundayCycle: 'a',
  },
  {
    date: '2026-11-22T00:00:00.000Z',
    titleVietnamese: 'Lễ Chúa Giêsu Kitô Vua Vũ Trụ',
    titleEnglish: 'Our Lord Jesus Christ, King of the Universe',
    season: 'ordinary-time',
    rank: 'solemnity',
    color: 'white',
    sundayCycle: 'a',
  },
  ...[
    ['2026-11-29', 'I', 'First', 'violet'],
    ['2026-12-06', 'II', 'Second', 'violet'],
    ['2026-12-13', 'III', 'Third', 'rose'],
    ['2026-12-20', 'IV', 'Fourth', 'violet'],
  ].map<StarterLiturgicalDay>(([date, roman, english, color]) => ({
    date: `${date}T00:00:00.000Z`,
    titleVietnamese: `Chúa Nhật ${roman} Mùa Vọng`,
    titleEnglish: `${english} Sunday of Advent`,
    season: 'advent',
    rank: 'sunday',
    color: color as LiturgicalDay['color'],
    sundayCycle: 'b',
  })),
  {
    date: '2026-12-25T00:00:00.000Z',
    titleVietnamese: 'Lễ Chúa Giáng Sinh',
    titleEnglish: 'The Nativity of the Lord',
    season: 'christmas',
    rank: 'solemnity',
    color: 'white',
    sundayCycle: null,
  },
  {
    date: '2026-12-27T00:00:00.000Z',
    titleVietnamese: 'Lễ Thánh Gia Thất',
    titleEnglish: 'The Holy Family of Jesus, Mary and Joseph',
    season: 'christmas',
    rank: 'feast',
    color: 'white',
    sundayCycle: 'b',
  },
]

async function seedCalendarStarter() {
  const payload = await getPayload({ config: configPromise })
  let createdDays = 0
  let skippedDays = 0

  for (const day of starterLiturgicalDays) {
    const dateKey = day.date.slice(0, 10)
    const dateValue = `${dateKey}T12:00:00.000Z`
    const existing = await payload.find({
      collection: 'liturgical-days',
      depth: 0,
      draft: true,
      limit: 1,
      overrideAccess: true,
      pagination: false,
      where: {
        and: [
          { date: { greater_than_equal: `${dateKey}T00:00:00.000Z` } },
          { date: { less_than_equal: `${dateKey}T23:59:59.999Z` } },
        ],
      },
    })

    if (existing.docs.length > 0) {
      skippedDays += 1
      continue
    }

    await payload.create({
      collection: 'liturgical-days',
      context: {
        disableRevalidate: true,
      },
      draft: false,
      overrideAccess: true,
      data: {
        ...day,
        date: dateValue,
        readingsURL,
        suggestedSongsURL,
        _status: 'published',
      },
    })
    createdDays += 1
  }

  const starterEvents = await payload.find({
    collection: 'parish-events',
    depth: 0,
    draft: true,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: {
      title: {
        equals: 'STARTER — Edit this parish event',
      },
    },
  })

  let createdEventTemplate = false

  if (starterEvents.docs.length === 0) {
    await payload.create({
      collection: 'parish-events',
      context: {
        disableRevalidate: true,
      },
      draft: true,
      overrideAccess: true,
      data: {
        title: 'STARTER — Edit this parish event',
        summary:
          'Replace this draft with a real parish activity, confirm its date and details, then publish it.',
        startAt: '2026-08-22T14:00:00.000-04:00',
        category: 'community',
        location: 'Add the event location',
        _status: 'draft',
      },
    })
    createdEventTemplate = true
  }

  payload.logger.info(
    `Calendar starter ready: ${createdDays} liturgical days created, ${skippedDays} skipped, event template ${createdEventTemplate ? 'created' : 'already present'}.`,
  )
}

seedCalendarStarter()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
