import { timingSafeEqual } from 'node:crypto'

import { revalidateTag } from 'next/cache'
import type { Endpoint, Payload } from 'payload'

import { canUseCalendarTools } from '@/access/roles'
import {
  buildKPVLiturgicalDayData,
  extractKPVReferences,
  getKPVDayMetadata,
  type KPVDay,
  type KPVMassReadings,
} from '@/features/calendar/lib/kpvReadings'
import { getPayloadDateOnlyValue } from '@/features/calendar/lib/liturgicalCycleGenerator'
import { getReadingCelebrationKey, getReadingCycle } from '@/features/calendar/lib/readingReference'
import { PUBLIC_CONTENT_TAG } from '@/utilities/publicContentCache'

const KPV_API = 'https://kpv.vn/api/liturgical'
const KPV_ORIGIN = 'https://kpv.vn'
const KPV_REFERER = `${KPV_ORIGIN}/liturgy/mass-readings`
const KPV_WEB_TOKEN_API = `${KPV_ORIGIN}/api/web-token`
const PROFILE = 'VIETNAM_SOUTH'
const FETCH_CONCURRENCY = 4

export type KPVSyncResult = {
  daysCreated: number
  failures: string[]
  from: string
  message: string
  referencesCreated: number
  referencesUpdated: number
  to: string
}

function expirePublicCalendarCache() {
  try {
    revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 })
  } catch (error) {
    if (error instanceof Error && error.message.includes('static generation store missing')) return
    throw error
  }
}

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

async function getKPVWebToken(): Promise<string> {
  const response = await fetch(KPV_WEB_TOKEN_API, {
    headers: {
      Origin: KPV_ORIGIN,
      Referer: KPV_REFERER,
      'Sec-Fetch-Dest': 'empty',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Site': 'same-origin',
    },
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`KPV web-token returned ${response.status}.`)

  const body = (await response.json()) as { token?: string }
  if (!body.token) throw new Error('KPV did not return a web token.')
  return body.token
}

async function createKPVJSONFetcher() {
  let webToken = await getKPVWebToken()

  return async function getKPVJSON<T>(path: string): Promise<T> {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await fetch(`${KPV_API}/${path}`, {
        headers: { 'x-kpv-web': webToken },
        signal: AbortSignal.timeout(15_000),
      })
      if (response.ok) return response.json() as Promise<T>

      if (response.status === 401 && attempt === 0) {
        webToken = await getKPVWebToken()
        continue
      }

      throw new Error(`KPV returned ${response.status}.`)
    }

    throw new Error('KPV web-token retry failed.')
  }
}

export async function runKPVReadingsSync(payload: Payload): Promise<KPVSyncResult> {
  const getKPVJSON = await createKPVJSONFetcher()
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(
    new Date(),
  )
  const sample = await getKPVJSON<KPVMassReadings>(
    `mass-readings?date=${today}&profile=${PROFILE}`,
  )
  const from = sample.accessWindow?.from
  const to = sample.accessWindow?.to
  if (!from || !to) throw new Error('KPV did not provide an accessible reading window.')

  const dates = datesBetween(from, to)
  let daysCreated = 0
  let daysUpdated = 0
  let referencesCreated = 0
  let referencesUpdated = 0
  const failures: string[] = []

  // Fetch KPV days in small concurrent batches, then persist sequentially.
  for (let index = 0; index < dates.length; index += FETCH_CONCURRENCY) {
    const batch = dates.slice(index, index + FETCH_CONCURRENCY)
    const fetched = await Promise.all(
      batch.map(async (date) => {
        try {
          const [mass, day] = await Promise.all([
            date === today
              ? sample
              : getKPVJSON<KPVMassReadings>(`mass-readings?date=${date}&profile=${PROFILE}`),
            getKPVJSON<KPVDay>(`day?date=${date}&profile=${PROFILE}`),
          ])
          const references = extractKPVReferences(mass)
          if (!references) throw new Error('No primary reading references returned.')
          const metadata = getKPVDayMetadata(day, mass)
          return { date, kind: 'ok' as const, metadata, references }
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
      if (entry.kind === 'error') {
        failures.push(`${entry.date}: ${entry.error}`)
        continue
      }

      try {
        const { date, metadata, references } = entry
        const existingDays = await payload.find({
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
        const existingDay = existingDays.docs[0]
        const liturgicalDayData = buildKPVLiturgicalDayData({
          date,
          dateValue: getPayloadDateOnlyValue(date),
          existing: existingDay,
          metadata,
        })
        if (existingDay) {
          await payload.update({
            collection: 'liturgical-days',
            context: { disableRevalidate: true },
            id: existingDay.id,
            overrideAccess: true,
            data: liturgicalDayData,
          })
          daysUpdated += 1
        } else {
          await payload.create({
            collection: 'liturgical-days',
            context: { disableRevalidate: true },
            draft: false,
            overrideAccess: true,
            data: liturgicalDayData,
          })
          daysCreated += 1
        }

        const celebrationKey = getReadingCelebrationKey(liturgicalDayData)
        const cycle = getReadingCycle(liturgicalDayData)
        const identityKey = `${celebrationKey}:${cycle}`
        const existingReferences = await payload.find({
          collection: 'reading-references',
          limit: 1,
          overrideAccess: true,
          where: { identityKey: { equals: identityKey } },
        })
        const data = {
          identityKey,
          celebrationKey,
          cycle,
          titleVietnamese: liturgicalDayData.titleVietnamese,
          reading1: references.reading1.map((citation) => ({ citation })),
          psalm: references.psalm.map((citation) => ({ citation })),
          reading2: references.reading2.map((citation) => ({ citation })),
          gospel: references.gospel.map((citation) => ({ citation })),
          sourceName: 'kpv' as const,
          sourceURL: `https://kpv.vn/liturgy/mass-readings?date=${date}&mass=primary`,
          capturedAt: new Date().toISOString(),
        }
        if (existingReferences.docs[0]) {
          await payload.update({
            collection: 'reading-references',
            context: { disableRevalidate: true },
            id: existingReferences.docs[0].id,
            overrideAccess: true,
            data,
          })
          referencesUpdated += 1
        } else {
          await payload.create({
            collection: 'reading-references',
            context: { disableRevalidate: true },
            overrideAccess: true,
            data,
          })
          referencesCreated += 1
        }
      } catch (error) {
        failures.push(`${entry.date}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }
  }

  if (daysCreated > 0 || daysUpdated > 0 || referencesCreated > 0 || referencesUpdated > 0) {
    expirePublicCalendarCache()
  }

  return {
    daysCreated,
    failures,
    from,
    referencesCreated,
    referencesUpdated,
    to,
    message: `Đã đồng bộ KPV từ ${from} đến ${to}.`,
  }
}

export function isAuthorizedCronRequest(
  authorizationHeader: string | null,
  expectedSecret: string | undefined,
): boolean {
  if (!expectedSecret || !authorizationHeader) return false
  const expected = `Bearer ${expectedSecret}`
  const actualBuf = Buffer.from(authorizationHeader)
  const expectedBuf = Buffer.from(expected)
  if (actualBuf.length !== expectedBuf.length) return false
  return timingSafeEqual(actualBuf, expectedBuf)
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
      const result = await runKPVReadingsSync(req.payload)
      return Response.json(result)
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'KPV reading sync failed.' })
      return Response.json(
        { message: error instanceof Error ? error.message : 'KPV sync failed.' },
        { status: 502 },
      )
    }
  },
}
