import { readPublicContent } from '@/utilities/publicContentCache'
import 'server-only'

import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'

import { safeLoad } from '@/lib/safe-loader'
import type { LiturgicalDay, ParishEvent } from '@/payload-types'

import { isEventOnCalendar, type CalendarGroup } from './calendarGroups'
import { groupCalendarEntries } from './lib/groupCalendarEntries'
import { getEventDateKey } from './lib/groupCalendarEntries'
import type { CalendarDateGroup } from './types'
import {
  getReadingCelebrationKey,
  getReadingCycle,
  slugifyReadingCelebration,
  type ReadingCycle,
} from './lib/readingReference'

export async function getUpcomingCalendar(limit = 40): Promise<CalendarDateGroup[]> {
  const entries = await safeLoad(
    () =>
      readPublicContent(async () => {
        const payload = await getPayload({ config: configPromise })
        const todayKey = getEventDateKey(new Date())
        const today = new Date(`${todayKey ?? new Date().toISOString().slice(0, 10)}T00:00:00Z`)
        const windowEnd = new Date(today)
        windowEnd.setMonth(windowEnd.getMonth() + 12)

        const [liturgicalDays, parishEvents, readingReferences] = await Promise.all([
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
            limit: 500,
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
          payload.find({
            collection: 'reading-references',
            depth: 0,
            limit: 500,
            overrideAccess: false,
            pagination: false,
          }),
        ])

        const parishCalendarEvents = parishEvents.docs.filter((event) =>
          isEventOnCalendar(event, 'parish'),
        )

        const referencesByIdentity = new Map(
          readingReferences.docs.map((reference) => [reference.identityKey, reference]),
        )

        return groupCalendarEntries(liturgicalDays.docs, parishCalendarEvents)
          .map((group) => {
            if (!group.liturgy) return group

            const identityKey = `${getReadingCelebrationKey(group.liturgy)}:${getReadingCycle(group.liturgy)}`
            return { ...group, readingReference: referencesByIdentity.get(identityKey) ?? null }
          })
          .filter((group) => !todayKey || group.key >= todayKey)
      }, [
        'upcoming-calendar',
        String(limit),
        getEventDateKey(new Date()) ?? new Date().toISOString().slice(0, 10),
      ]),
    'UpcomingCalendar',
  )

  return entries ?? []
}

export async function getLiturgicalDayByDate(dateKey: string): Promise<LiturgicalDay | null> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null

  const day = await safeLoad(
    () =>
      readPublicContent(async () => {
        const payload = await getPayload({ config: configPromise })
        const result = await payload.find({
          collection: 'liturgical-days',
          depth: 1,
          draft: false,
          limit: 1,
          overrideAccess: false,
          pagination: false,
          where: {
            and: [
              { date: { greater_than_equal: `${dateKey}T00:00:00.000Z` } },
              { date: { less_than_equal: `${dateKey}T23:59:59.999Z` } },
            ],
          },
        })

        return result.docs[0] || null
      }, ['liturgical-day', dateKey]),
    `LiturgicalDay:${dateKey}`,
  )

  return day ?? null
}

export async function getLiturgicalDayByReadingReference(
  celebration: string,
  cycle: ReadingCycle,
): Promise<LiturgicalDay | null> {
  const day = await safeLoad(
    () =>
      readPublicContent(async () => {
        const payload = await getPayload({ config: configPromise })
        const conditions: Where[] = [{ liturgicalCalendarKey: { equals: celebration } }]

        if (cycle === 'year-a' || cycle === 'year-b' || cycle === 'year-c') {
          conditions.push({ sundayCycle: { equals: cycle.slice(-1) } })
        } else if (cycle === 'year-I' || cycle === 'year-II') {
          conditions.push({ weekdayCycle: { equals: cycle.replace('year-', '').toLowerCase() } })
        }

        const result = await payload.find({
          collection: 'liturgical-days',
          depth: 1,
          draft: false,
          limit: 1,
          overrideAccess: false,
          pagination: false,
          sort: 'date',
          where: {
            and: conditions,
          },
        })

        if (result.docs[0]) return result.docs[0]

        const fallbackConditions = conditions.slice(1)
        const fallback = await payload.find({
          collection: 'liturgical-days',
          depth: 1,
          draft: false,
          limit: 500,
          overrideAccess: false,
          pagination: false,
          sort: 'date',
          where: fallbackConditions.length > 0 ? { and: fallbackConditions } : undefined,
        })

        return (
          fallback.docs.find(
            (candidate) =>
              slugifyReadingCelebration(candidate.titleVietnamese).toLowerCase() ===
              celebration.toLowerCase(),
          ) || null
        )
      }, ['liturgical-reading', celebration, cycle]),
    `LiturgicalReading:${celebration}:${cycle}`,
  )

  return day ?? null
}

export async function getCalendarGroupEvents(
  calendar: CalendarGroup,
  from: string,
  to: string,
): Promise<ParishEvent[]> {
  const events = await safeLoad(
    () =>
      readPublicContent(async () => {
        const payload = await getPayload({ config: configPromise })
        const result = await payload.find({
          collection: 'parish-events',
          depth: 1,
          draft: false,
          limit: 500,
          overrideAccess: false,
          pagination: false,
          sort: 'startAt',
          where: {
            and: [
              { startAt: { greater_than_equal: `${from}T00:00:00.000Z` } },
              { startAt: { less_than_equal: `${to}T23:59:59.999Z` } },
            ],
          },
        })

        return result.docs.filter((event) => isEventOnCalendar(event, calendar))
      }, ['calendar-group', calendar, from, to]),
    `CalendarGroup:${calendar}`,
  )

  return events ?? []
}
