import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  isAuthorizedCronRequest,
  syncKPVReadingsEndpoint,
} from '@/collections/LiturgicalDays/endpoints/syncKPVReadings'
import {
  buildKPVLiturgicalDayData,
  extractKPVReferences,
  getKPVDayMetadata,
  getLiturgicalCyclesForDate,
} from '@/features/calendar/lib/kpvReadings'
import { getReadingCycle } from '@/features/calendar/lib/readingReference'

describe('KPV reading sync', () => {
  it('extracts citations in liturgical order', () => {
    const references = extractKPVReferences({
      primary: {
        templates: [
          {
            units: [
              {
                options: [
                  {
                    isDefault: true,
                    contents: {
                      'reading/1': { ref: '1 Cr 4,1-5' },
                      'responsorial_psalm/1': { ref: 'Tv 36,3-4' },
                    },
                  },
                ],
              },
              { options: [{ contents: { 'gospel/1': { ref: 'Lc 5,33-39' } } }] },
            ],
          },
        ],
      },
    })

    expect(references).toEqual({
      reading1: ['1 Cr 4,1-5'],
      reading2: [],
      psalm: ['Tv 36,3-4'],
      gospel: ['Lc 5,33-39'],
    })
  })

  it('recognizes an even-year weekday and a proper feast', () => {
    const weekday = getKPVDayMetadata(
      { season: 'ordinary', seasonWeek: 22, weekday: 5, temporalDay: { code: 'ot-w22-friday' } },
      { primary: { setCode: 'ot-w22-friday-ii', matchedKey: 'ot-w22-friday' } },
    )
    expect(weekday).toMatchObject({ weekdayCycle: 'ii', cycle: 'year-II', rank: 'weekday' })

    const feast = getKPVDayMetadata(
      { season: 'ordinary', seasonWeek: 23, weekday: 2 },
      {
        primary: {
          celebrationCode: 'nativity-of-mary',
          celebration: {
            code: 'nativity-of-mary',
            color: 'white',
            name: 'Sinh Nhật Đức Trinh Nữ Ma-ri-a',
            rank: 'feast',
          },
        },
      },
    )
    expect(feast).toMatchObject({ calendarKey: 'nativity-of-mary', cycle: 'proper', rank: 'feast' })
  })

  it('gets a web token and refreshes an existing KPV day', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-03T17:00:00Z'))

    const sample = {
      accessWindow: { from: '2027-01-03', to: '2027-01-03' },
      primary: {
        celebrationCode: 'epiphany',
        celebration: {
          code: 'epiphany',
          color: 'white',
          name: 'Lễ Chúa Hiển Linh',
          rank: 'solemnity',
        },
        setCode: 'epiphany',
        templates: [
          {
            isDefault: true,
            units: [
              {
                options: [
                  {
                    isDefault: true,
                    contents: {
                      'reading/1': { ref: 'Is 60,1-6' },
                      'responsorial_psalm/1': { ref: 'Tv 71,1-2' },
                      'gospel/1': { ref: 'Mt 2,1-12' },
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    }
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input)
      if (url === 'https://kpv.vn/api/web-token') {
        return Response.json({ token: 'test-web-token' })
      }
      if (url.includes('mass-readings')) {
        return Response.json(sample)
      }
      if (url.includes('/day?')) {
        return Response.json({
          season: 'christmas',
          seasonWeek: 1,
          weekday: 0,
          temporalDay: { code: 'epiphany' },
        })
      }
      throw new Error(`Unexpected URL: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    const payload = {
      create: vi.fn().mockResolvedValue({}),
      find: vi
        .fn()
        .mockResolvedValueOnce({ docs: [{ id: 42 }] })
        .mockResolvedValueOnce({ docs: [] }),
      logger: { error: vi.fn() },
      update: vi.fn().mockResolvedValue({}),
    }
    const handler = syncKPVReadingsEndpoint.handler as (
      req: never,
    ) => Promise<Response>
    const response = await handler({
      payload,
      user: { collection: 'users', role: 'administrator' },
    } as never)
    const body = (await response.json()) as { daysCreated: number; referencesCreated: number }

    expect(response.status).toBe(200)
    expect(body).toMatchObject({ daysCreated: 0, referencesCreated: 1 })
    expect(payload.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'liturgical-days',
        id: 42,
        data: expect.objectContaining({
          liturgicalCalendarKey: 'epiphany',
          titleVietnamese: 'Lễ Chúa Hiển Linh',
        }),
      }),
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://kpv.vn/api/web-token',
      expect.objectContaining({
        headers: expect.objectContaining({
          Origin: 'https://kpv.vn',
          Referer: 'https://kpv.vn/liturgy/mass-readings',
        }),
      }),
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://kpv.vn/api/liturgical/mass-readings?date=2027-01-03&profile=VIETNAM_SOUTH',
      expect.objectContaining({
        headers: { 'x-kpv-web': 'test-web-token' },
      }),
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      'https://kpv.vn/api/liturgical/day?date=2027-01-03&profile=VIETNAM_SOUTH',
      expect.objectContaining({
        headers: { 'x-kpv-web': 'test-web-token' },
      }),
    )
  })

  it('derives liturgical cycles from date and preserves existing celebration titles and cycles on KPV sync', () => {
    expect(getLiturgicalCyclesForDate('2026-01-01')).toEqual({
      liturgicalYear: 2026,
      sundayCycle: 'a',
      weekdayCycle: 'ii',
    })
    expect(getLiturgicalCyclesForDate('2026-11-29')).toEqual({
      liturgicalYear: 2027,
      sundayCycle: 'b',
      weekdayCycle: 'i',
    })
    expect(getLiturgicalCyclesForDate('2027-01-01')).toEqual({
      liturgicalYear: 2027,
      sundayCycle: 'b',
      weekdayCycle: 'i',
    })
    expect(getLiturgicalCyclesForDate('2028-01-01')).toEqual({
      liturgicalYear: 2028,
      sundayCycle: 'c',
      weekdayCycle: 'ii',
    })

    const metadata = getKPVDayMetadata(
      { season: 'christmas', seasonWeek: 1, weekday: 5 },
      {
        primary: {
          celebrationCode: 'mary-mother-of-god',
          celebration: {
            code: 'mary-mother-of-god',
            color: 'white',
            name: 'Thánh Ma‑ri‑a, Đức Mẹ Chúa Trời',
            rank: 'solemnity',
          },
          setCode: 'mary-mother-of-god',
        },
      },
    )

    const updated = buildKPVLiturgicalDayData({
      date: '2027-01-01',
      dateValue: '2027-01-01T12:00:00.000Z',
      existing: {
        liturgicalCalendarKey: 'mary_mother_of_god',
        titleVietnamese: 'Lễ Đức Maria, Mẹ Thiên Chúa',
        season: 'christmas',
        rank: 'solemnity',
        color: 'white',
        sundayCycle: 'b',
        weekdayCycle: 'i',
      },
      metadata,
    })

    expect(updated).toMatchObject({
      liturgicalCalendarKey: 'mary_mother_of_god',
      titleVietnamese: 'Lễ Đức Maria, Mẹ Thiên Chúa',
      sundayCycle: 'b',
      weekdayCycle: 'i',
      readingsURL: 'https://kpv.vn/liturgy/mass-readings?date=2027-01-01&mass=primary',
      _status: 'published',
    })

    const created = buildKPVLiturgicalDayData({
      date: '2027-01-01',
      dateValue: '2027-01-01T12:00:00.000Z',
      existing: null,
      metadata,
    })

    expect(created).toMatchObject({
      sundayCycle: 'b',
      weekdayCycle: 'i',
    })
    expect(getReadingCycle(updated)).toBe('proper')

    const holyFamily = buildKPVLiturgicalDayData({
      date: '2026-12-27',
      dateValue: '2026-12-27T12:00:00.000Z',
      existing: {
        liturgicalCalendarKey: 'holy_family_of_jesus_mary_and_joseph',
        titleVietnamese: 'Lễ Thánh Gia Thất',
        season: 'christmas',
        rank: 'feast',
        color: 'white',
        sundayCycle: 'b',
        weekdayCycle: 'i',
      },
      metadata,
    })
    expect(getReadingCycle(holyFamily)).toBe('year-b')
  })

  it('keys reading references to match pre-generated liturgical days and weekday cycles', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-03T17:00:00Z'))

    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input)
      if (url === 'https://kpv.vn/api/web-token') {
        return Response.json({ token: 'test-web-token' })
      }
      if (url.includes('mass-readings?date=2027-01-03')) {
        return Response.json({
          accessWindow: { from: '2027-01-03', to: '2027-01-04' },
          primary: {
            celebrationCode: 'epiphany',
            celebration: {
              code: 'epiphany',
              color: 'white',
              name: 'Hiển Linh (KPV)',
              rank: 'solemnity',
            },
            setCode: 'epiphany',
            templates: [
              {
                isDefault: true,
                units: [
                  {
                    options: [
                      {
                        isDefault: true,
                        contents: {
                          'reading/1': { ref: 'Is 60,1-6' },
                          'responsorial_psalm/1': { ref: 'Tv 71,1-2' },
                          'gospel/1': { ref: 'Mt 2,1-12' },
                        },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        })
      }
      if (url.includes('/day?date=2027-01-03')) {
        return Response.json({
          season: 'christmas',
          seasonWeek: 1,
          weekday: 0,
          temporalDay: { code: 'epiphany' },
        })
      }
      if (url.includes('mass-readings?date=2027-01-04')) {
        return Response.json({
          accessWindow: { from: '2027-01-03', to: '2027-01-04' },
          primary: {
            matchedKey: 'after-epiphany-monday',
            setCode: 'after-epiphany-monday',
            templates: [
              {
                isDefault: true,
                units: [
                  {
                    options: [
                      {
                        isDefault: true,
                        contents: {
                          'reading/1': { ref: '1 Ga 3,22–4,6' },
                          'responsorial_psalm/1': { ref: 'Tv 2,7-8' },
                          'gospel/1': { ref: 'Mt 4,12-17' },
                        },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        })
      }
      if (url.includes('/day?date=2027-01-04')) {
        return Response.json({
          season: 'christmas',
          seasonWeek: 2,
          weekday: 1,
          temporalDay: { code: 'after-epiphany-monday' },
        })
      }
      throw new Error(`Unexpected URL: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    const payload = {
      create: vi.fn().mockResolvedValue({}),
      find: vi
        .fn()
        // 2027-01-03 pre-generated liturgical day
        .mockResolvedValueOnce({
          docs: [
            {
              id: 88,
              liturgicalCalendarKey: 'epiphany_of_the_lord',
              titleVietnamese: 'Lễ Chúa Hiển Linh',
              season: 'christmas',
              rank: 'solemnity',
              color: 'white',
              sundayCycle: 'b',
              weekdayCycle: 'i',
            },
          ],
        })
        // 2027-01-03 existing reading reference lookup
        .mockResolvedValueOnce({ docs: [] })
        // 2027-01-04 liturgical day (not yet created)
        .mockResolvedValueOnce({ docs: [] })
        // 2027-01-04 existing reading reference lookup
        .mockResolvedValueOnce({ docs: [] }),
      logger: { error: vi.fn() },
      update: vi.fn().mockResolvedValue({}),
    }

    const handler = syncKPVReadingsEndpoint.handler as (req: never) => Promise<Response>
    const response = await handler({
      payload,
      user: { collection: 'users', role: 'administrator' },
    } as never)

    expect(response.status).toBe(200)
    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'reading-references',
        data: expect.objectContaining({
          identityKey: 'epiphany_of_the_lord:proper',
          celebrationKey: 'epiphany_of_the_lord',
          cycle: 'proper',
          titleVietnamese: 'Lễ Chúa Hiển Linh',
        }),
      }),
    )
    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'reading-references',
        data: expect.objectContaining({
          identityKey: 'after-epiphany-monday:year-I',
          celebrationKey: 'after-epiphany-monday',
          cycle: 'year-I',
        }),
      }),
    )
  })

  it('preserves existing i-catholic.org readingsURL and authenticates cron Bearer tokens', () => {
    const metadata = getKPVDayMetadata(
      { season: 'christmas', seasonWeek: 1, weekday: 5 },
      {
        primary: {
          celebrationCode: 'mary-mother-of-god',
          celebration: {
            code: 'mary-mother-of-god',
            color: 'white',
            name: 'Lễ Đức Maria',
            rank: 'solemnity',
          },
          setCode: 'mary-mother-of-god',
        },
      },
    )

    const preserved = buildKPVLiturgicalDayData({
      date: '2027-01-01',
      dateValue: '2027-01-01T12:00:00.000Z',
      existing: {
        liturgicalCalendarKey: 'mary_mother_of_god',
        readingsURL: 'https://i-catholic.org/lich-phung-vu/2027-01-01',
        titleVietnamese: 'Lễ Đức Maria, Mẹ Thiên Chúa',
      },
      metadata,
    })

    expect(preserved.readingsURL).toBe('https://i-catholic.org/lich-phung-vu/2027-01-01')

    expect(isAuthorizedCronRequest('Bearer top-secret-token', 'top-secret-token')).toBe(true)
    expect(isAuthorizedCronRequest('Bearer wrong-token', 'top-secret-token')).toBe(false)
    expect(isAuthorizedCronRequest('Bearer short', 'top-secret-token')).toBe(false)
    expect(isAuthorizedCronRequest(null, 'top-secret-token')).toBe(false)
    expect(isAuthorizedCronRequest('Bearer top-secret-token', undefined)).toBe(false)
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
