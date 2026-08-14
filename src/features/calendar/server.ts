import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { safeLoad } from '@/lib/safe-loader'

import { groupCalendarEntries } from './lib/groupCalendarEntries'
import { getEventDateKey } from './lib/groupCalendarEntries'
import type { CalendarDateGroup } from './types'

export async function getUpcomingCalendar(limit = 40): Promise<CalendarDateGroup[]> {
  const entries = await safeLoad(async () => {
    const payload = await getPayload({ config: configPromise })
    const todayKey = getEventDateKey(new Date())
    const today = new Date(`${todayKey ?? new Date().toISOString().slice(0, 10)}T00:00:00Z`)
    const windowEnd = new Date(today)
    windowEnd.setMonth(windowEnd.getMonth() + 12)

    const [liturgicalDays, parishEvents] = await Promise.all([
      payload.find({
        collection: 'liturgical-days',
        depth: 1,
        draft: false,
        limit,
        overrideAccess: false,
        pagination: false,
        sort: 'date',
        where: {
          and: [
            { date: { greater_than_equal: today.toISOString() } },
            { date: { less_than_equal: windowEnd.toISOString() } },
          ],
        },
      }),
      payload.find({
        collection: 'parish-events',
        depth: 1,
        draft: false,
        limit: limit * 2,
        overrideAccess: false,
        pagination: false,
        sort: 'startAt',
        where: {
          and: [
            { startAt: { greater_than_equal: today.toISOString() } },
            { startAt: { less_than_equal: windowEnd.toISOString() } },
          ],
        },
      }),
    ])

    return groupCalendarEntries(liturgicalDays.docs, parishEvents.docs).filter(
      (group) => !todayKey || group.key >= todayKey,
    )
  }, 'UpcomingCalendar')

  return entries ?? []
}
