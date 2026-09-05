import type { Endpoint } from 'payload'

import { canUseCalendarTools } from '@/access/roles'
import {
  extractKPVReferences,
  getKPVDayMetadata,
  type KPVDay,
  type KPVMassReadings,
} from '@/features/calendar/lib/kpvReadings'
import { getPayloadDateOnlyValue } from '@/features/calendar/lib/liturgicalCycleGenerator'

const KPV_API = 'https://kpv.vn/api/liturgical'
const PROFILE = 'VIETNAM_SOUTH'

function datesBetween(from: string, to: string) {
  const dates: string[] = []
  const cursor = new Date(`${from}T12:00:00Z`)
  const end = new Date(`${to}T12:00:00Z`)
  while (cursor <= end && dates.length < 45) {
    dates.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return dates
}

async function getJSON<T>(path: string): Promise<T> {
  const response = await fetch(`${KPV_API}/${path}`, { signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`KPV returned ${response.status}.`)
  return response.json() as Promise<T>
}

export const syncKPVReadingsEndpoint: Endpoint = {
  path: '/sync-kpv-readings',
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

    try {
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(
        new Date(),
      )
      const sample = await getJSON<KPVMassReadings>(
        `mass-readings?date=${today}&profile=${PROFILE}`,
      )
      const from = sample.accessWindow?.from
      const to = sample.accessWindow?.to
      if (!from || !to) throw new Error('KPV did not provide an accessible reading window.')

      let daysCreated = 0
      let referencesCreated = 0
      let referencesUpdated = 0
      const failures: string[] = []

      for (const date of datesBetween(from, to)) {
        try {
          const [mass, day] = await Promise.all([
            date === today
              ? sample
              : getJSON<KPVMassReadings>(`mass-readings?date=${date}&profile=${PROFILE}`),
            getJSON<KPVDay>(`day?date=${date}&profile=${PROFILE}`),
          ])
          const references = extractKPVReferences(mass)
          if (!references) throw new Error('No primary reading references returned.')
          const metadata = getKPVDayMetadata(day, mass)
          const existingDays = await req.payload.find({
            collection: 'liturgical-days',
            draft: true,
            limit: 1,
            overrideAccess: true,
            where: {
              date: {
                greater_than_equal: `${date}T00:00:00Z`,
                less_than_equal: `${date}T23:59:59Z`,
              },
            },
          })
          if (!existingDays.docs[0]) {
            await req.payload.create({
              collection: 'liturgical-days',
              context: { disableRevalidate: true },
              draft: false,
              overrideAccess: true,
              data: {
                date: getPayloadDateOnlyValue(date),
                liturgicalCalendarKey: metadata.calendarKey,
                titleVietnamese: metadata.title,
                season: metadata.season,
                rank: metadata.rank,
                color: metadata.color,
                sundayCycle: metadata.sundayCycle,
                weekdayCycle: metadata.weekdayCycle,
                readingsURL: `https://kpv.vn/liturgy/mass-readings?date=${date}&mass=primary`,
                _status: 'published',
              },
            })
            daysCreated += 1
          }

          const identityKey = `${metadata.calendarKey}:${metadata.cycle}`
          const existingReferences = await req.payload.find({
            collection: 'reading-references',
            limit: 1,
            overrideAccess: true,
            where: { identityKey: { equals: identityKey } },
          })
          const data = {
            identityKey,
            celebrationKey: metadata.calendarKey,
            cycle: metadata.cycle,
            titleVietnamese: metadata.title,
            reading1: references.reading1.map((citation) => ({ citation })),
            psalm: references.psalm.map((citation) => ({ citation })),
            reading2: references.reading2.map((citation) => ({ citation })),
            gospel: references.gospel.map((citation) => ({ citation })),
            sourceName: 'kpv' as const,
            sourceURL: `https://kpv.vn/liturgy/mass-readings?date=${date}&mass=primary`,
            capturedAt: new Date().toISOString(),
          }
          if (existingReferences.docs[0]) {
            await req.payload.update({
              collection: 'reading-references',
              id: existingReferences.docs[0].id,
              overrideAccess: true,
              data,
            })
            referencesUpdated += 1
          } else {
            await req.payload.create({
              collection: 'reading-references',
              overrideAccess: true,
              data,
            })
            referencesCreated += 1
          }
        } catch (error) {
          failures.push(`${date}: ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
      }

      return Response.json({
        daysCreated,
        failures,
        from,
        referencesCreated,
        referencesUpdated,
        to,
        message: `Đã đồng bộ KPV từ ${from} đến ${to}.`,
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'KPV reading sync failed.' })
      return Response.json(
        { message: error instanceof Error ? error.message : 'KPV sync failed.' },
        { status: 502 },
      )
    }
  },
}
