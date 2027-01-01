import { revalidateTag } from 'next/cache'
import type { Endpoint } from 'payload'

import { canUseCalendarTools } from '@/access/roles'
import {
  extractICatholicReferences,
  getICatholicReadingsURL,
} from '@/features/calendar/lib/iCatholicReadings'
import { getReadingCelebrationKey, getReadingCycle } from '@/features/calendar/lib/readingReference'
import { PUBLIC_CONTENT_TAG } from '@/utilities/publicContentCache'

const MAX_DAYS_PER_REQUEST = 35
const FETCH_CONCURRENCY = 4

type SyncICatholicBody = {
  from?: unknown
  month?: unknown
  to?: unknown
}

function expirePublicCalendarCache() {
  try {
    revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 })
  } catch (error) {
    if (error instanceof Error && error.message.includes('static generation store missing')) return
    throw error
  }
}

function resolveDateRange(body: SyncICatholicBody): { from: string; to: string } | null {
  if (typeof body.month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(body.month.trim())) {
    const [year, month] = body.month.trim().split('-').map(Number)
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
    const paddedMonth = String(month).padStart(2, '0')
    return {
      from: `${year}-${paddedMonth}-01`,
      to: `${year}-${paddedMonth}-${String(lastDay).padStart(2, '0')}`,
    }
  }

  const from = typeof body.from === 'string' ? body.from.trim() : ''
  const to = typeof body.to === 'string' ? body.to.trim() : ''

  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to) {
    return null
  }

  return { from, to }
}

function datesBetween(from: string, to: string): string[] {
  const dates: string[] = []
  const cursor = new Date(`${from}T12:00:00Z`)
  const end = new Date(`${to}T12:00:00Z`)
  while (cursor <= end && dates.length < MAX_DAYS_PER_REQUEST) {
    dates.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return dates
}

async function fetchICatholicDayReferences(date: string) {
  const url = getICatholicReadingsURL(date)
  const response = await fetch(url, {
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      'User-Agent': 'ChungNhanChurchCalendar/1.0 (+https://chungnhan.org)',
    },
    signal: AbortSignal.timeout(15_000),
  })

  if (!response.ok) {
    throw new Error(`i-Catholic returned ${response.status}.`)
  }

  const html = await response.text()
  const references = extractICatholicReferences(html)
  if (!references) {
    throw new Error('No Mass reading citations found on i-Catholic page.')
  }

  return { references, url }
}

export const syncICatholicReadingsEndpoint: Endpoint = {
  path: '/sync-icatholic-readings',
  method: 'post',
  handler: async (req) => {
    if (!req.user) {
      return Response.json(
        { message: 'Phiên đăng nhập Admin chưa được gửi. Vui lòng đăng nhập lại rồi thử lần nữa.' },
        { status: 401 },
      )
    }
    if (!canUseCalendarTools(req)) {
      return Response.json(
        {
          message: `Tài khoản vai trò “${req.user.role || 'unknown'}” không có quyền đồng bộ lịch.`,
        },
        { status: 403 },
      )
    }

    let body: SyncICatholicBody = {}
    if (req.json) {
      try {
        body = ((await req.json()) as SyncICatholicBody) ?? {}
      } catch {
        return Response.json({ message: 'Invalid JSON request body.' }, { status: 400 })
      }
    }

    const range = resolveDateRange(body)
    if (!range) {
      return Response.json(
        { message: 'Provide a valid month (YYYY-MM) or date range (from/to YYYY-MM-DD).' },
        { status: 400 },
      )
    }

    const dates = datesBetween(range.from, range.to)
    if (dates.length === 0) {
      return Response.json({ message: 'No dates in range.' }, { status: 400 })
    }

    const effectiveTo = dates[dates.length - 1] ?? range.to

    try {
      const existingDaysResult = await req.payload.find({
        collection: 'liturgical-days',
        depth: 0,
        draft: true,
        limit: MAX_DAYS_PER_REQUEST + 5,
        overrideAccess: true,
        pagination: false,
        where: {
          and: [
            { date: { greater_than_equal: `${range.from}T00:00:00.000Z` } },
            { date: { less_than_equal: `${effectiveTo}T23:59:59.999Z` } },
          ],
        },
      })

      const dayByDate = new Map(existingDaysResult.docs.map((day) => [day.date.slice(0, 10), day]))

      let referencesCreated = 0
      let referencesUpdated = 0
      let daysUpdated = 0
      let skippedMissingDays = 0
      const failures: string[] = []

      // Fetch HTML pages in small parallel batches, then persist sequentially.
      for (let index = 0; index < dates.length; index += FETCH_CONCURRENCY) {
        const batch = dates.slice(index, index + FETCH_CONCURRENCY)
        const fetched = await Promise.all(
          batch.map(async (date) => {
            const existingDay = dayByDate.get(date)
            if (!existingDay) {
              return { date, kind: 'missing-day' as const }
            }

            try {
              const result = await fetchICatholicDayReferences(date)
              return { date, existingDay, kind: 'ok' as const, ...result }
            } catch (error) {
              return {
                date,
                error: error instanceof Error ? error.message : 'Unknown error',
                kind: 'error' as const,
              }
            }
          }),
        )

        for (const entry of fetched) {
          if (entry.kind === 'missing-day') {
            skippedMissingDays += 1
            continue
          }

          if (entry.kind === 'error') {
            failures.push(`${entry.date}: ${entry.error}`)
            continue
          }

          try {
            const { date, existingDay, references, url } = entry
            const celebrationKey = getReadingCelebrationKey(existingDay)
            const cycle = getReadingCycle(existingDay)
            const identityKey = `${celebrationKey}:${cycle}`

            const existingReferences = await req.payload.find({
              collection: 'reading-references',
              depth: 0,
              limit: 1,
              overrideAccess: true,
              pagination: false,
              where: { identityKey: { equals: identityKey } },
            })

            const data = {
              identityKey,
              celebrationKey,
              cycle,
              titleVietnamese: existingDay.titleVietnamese,
              reading1: references.reading1.map((citation) => ({ citation })),
              psalm: references.psalm.map((citation) => ({ citation })),
              reading2: references.reading2.map((citation) => ({ citation })),
              gospel: references.gospel.map((citation) => ({ citation })),
              sourceName: 'i-catholic' as const,
              sourceURL: url,
              alternateSourceURL: `https://kpv.vn/liturgy/mass-readings?date=${date}&mass=primary`,
              capturedAt: new Date().toISOString(),
            }

            if (existingReferences.docs[0]) {
              await req.payload.update({
                collection: 'reading-references',
                context: { disableRevalidate: true },
                id: existingReferences.docs[0].id,
                overrideAccess: true,
                data,
              })
              referencesUpdated += 1
            } else {
              await req.payload.create({
                collection: 'reading-references',
                context: { disableRevalidate: true },
                overrideAccess: true,
                data,
              })
              referencesCreated += 1
            }

            if (existingDay.readingsURL !== url) {
              await req.payload.update({
                collection: 'liturgical-days',
                context: { disableRevalidate: true },
                draft: existingDay._status !== 'published',
                id: existingDay.id,
                overrideAccess: true,
                data: {
                  readingsURL: url,
                },
              })
              daysUpdated += 1
            }
          } catch (error) {
            failures.push(
              `${entry.date}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            )
          }
        }
      }

      if (referencesCreated > 0 || referencesUpdated > 0 || daysUpdated > 0) {
        expirePublicCalendarCache()
      }

      return Response.json({
        daysUpdated,
        failures,
        from: range.from,
        message: `Đã đồng bộ i-Catholic từ ${range.from} đến ${effectiveTo}.`,
        referencesCreated,
        referencesUpdated,
        skippedMissingDays,
        to: effectiveTo,
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'i-Catholic reading sync failed.' })
      return Response.json(
        { message: error instanceof Error ? error.message : 'i-Catholic sync failed.' },
        { status: 502 },
      )
    }
  },
}
