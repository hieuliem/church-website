import type { Payload } from 'payload'

import { getEventDateKey, getLiturgicalDateKey } from '@/features/calendar/lib/groupCalendarEntries'
import { getSongMomentValue } from '@/features/calendar/lib/songMoment'

import { SONG_MOMENTS, type CalendarReport, type CalendarReportOptions } from './types'

function addUTCDateDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export async function loadCalendarReport(
  payload: Payload,
  options: CalendarReportOptions,
): Promise<CalendarReport> {
  const broadQueryEnd = addUTCDateDays(options.to, 1)
  const [liturgicalResult, eventsResult] = await Promise.all([
    payload.find({
      collection: 'liturgical-days',
      depth: 3,
      draft: options.includeDrafts,
      limit: 1200,
      overrideAccess: true,
      pagination: false,
      sort: 'date',
      where: {
        and: [
          { date: { greater_than_equal: `${options.from}T00:00:00.000Z` } },
          { date: { less_than: `${broadQueryEnd}T23:59:59.999Z` } },
          ...(options.includeDrafts ? [] : [{ _status: { equals: 'published' as const } }]),
        ],
      },
    }),
    payload.find({
      collection: 'parish-events',
      depth: 0,
      draft: options.includeDrafts,
      limit: 2400,
      overrideAccess: true,
      pagination: false,
      sort: 'startAt',
      where: {
        and: [
          { startAt: { greater_than_equal: `${options.from}T00:00:00.000Z` } },
          { startAt: { less_than: `${broadQueryEnd}T23:59:59.999Z` } },
          ...(options.includeDrafts ? [] : [{ _status: { equals: 'published' as const } }]),
        ],
      },
    }),
  ])

  const groups = new Map<string, CalendarReport['groups'][number]>()

  for (const liturgy of liturgicalResult.docs) {
    const dateKey = getLiturgicalDateKey(liturgy.date)
    if (!dateKey || dateKey < options.from || dateKey > options.to) continue

    const group = groups.get(dateKey) ?? { dateKey, events: [], liturgy: null }
    group.liturgy = liturgy
    groups.set(dateKey, group)
  }

  for (const event of eventsResult.docs) {
    const dateKey = getEventDateKey(event.startAt)
    if (!dateKey || dateKey < options.from || dateKey > options.to) continue

    const group = groups.get(dateKey) ?? { dateKey, events: [], liturgy: null }
    group.events.push(event)
    groups.set(dateKey, group)
  }

  const reportGroups = [...groups.values()].sort((left, right) =>
    left.dateKey.localeCompare(right.dateKey),
  )
  const liturgicalGroups = reportGroups.filter((group) => group.liturgy)
  const completeSongSetCount = liturgicalGroups.filter((group) => {
    const values = new Set(
      (group.liturgy?.parishSongSet ?? []).map((song) => getSongMomentValue(song.moment)),
    )
    return SONG_MOMENTS.every((moment) => values.has(moment))
  }).length

  return {
    from: options.from,
    generatedAt: new Date().toISOString(),
    groups: reportGroups,
    includeDrafts: options.includeDrafts,
    summary: {
      activityCount: reportGroups.reduce((count, group) => count + group.events.length, 0),
      completeSongSetCount,
      liturgicalDayCount: liturgicalGroups.length,
      missingSongSetCount: liturgicalGroups.length - completeSongSetCount,
    },
    to: options.to,
  }
}
