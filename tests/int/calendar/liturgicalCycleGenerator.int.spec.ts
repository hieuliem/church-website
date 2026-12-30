import { describe, expect, it, vi } from 'vitest'

import { generateLiturgicalCycleEndpoint } from '@/collections/LiturgicalDays/endpoints/generateCycle'
import {
  buildFullYearDailyPlan,
  buildLiturgicalFoundationPlan,
  buildLiturgicalCyclePlan,
  FOUNDATION_LITURGICAL_YEARS,
  generateRomanCalendar,
  getLiturgicalYearRange,
  getPayloadDateOnlyValue,
  getPrimaryCalendarDay,
  getVietnameseLiturgicalTitle,
} from '@/features/calendar/lib/liturgicalCycleGenerator'

describe('liturgical cycle generator', () => {
  it('stores date-only values at noon UTC so Admin never displays the prior day', () => {
    expect(getPayloadDateOnlyValue('2026-08-23')).toBe('2026-08-23T12:00:00.000Z')
    expect(getPayloadDateOnlyValue('2026-08-23T00:00:00.000Z')).toBe('2026-08-23T12:00:00.000Z')
  })

  it('builds the initial A–B–C foundation from Advent I in 2025', async () => {
    const entries = await Promise.all(
      FOUNDATION_LITURGICAL_YEARS.map(
        async (year) => [year, await generateRomanCalendar(year)] as const,
      ),
    )
    const plan = buildLiturgicalFoundationPlan({
      calendars: new Map(entries),
      existingTargetDates: new Set(),
    })

    expect(plan.years).toEqual([2026, 2027, 2028])
    expect(plan.targetStartDate).toBe('2025-11-30')
    expect(plan.targetEndDate).toBe('2028-12-02')
    expect(plan.items[0]).toMatchObject({
      calendarKey: 'advent_1_sunday',
      liturgicalYear: 2026,
      status: 'ready',
      targetDate: '2025-11-30',
      title: 'Chúa Nhật I Mùa Vọng',
    })
    expect(plan.counts.unmatched).toBe(0)
  })

  it('preserves existing foundation dates and selects significant days only', async () => {
    const entries = await Promise.all(
      FOUNDATION_LITURGICAL_YEARS.map(
        async (year) => [year, await generateRomanCalendar(year)] as const,
      ),
    )
    const plan = buildLiturgicalFoundationPlan({
      calendars: new Map(entries),
      existingTargetDates: new Set(['2025-11-30']),
    })

    expect(plan.items.find((item) => item.targetDate === '2025-11-30')?.status).toBe('conflict')
    expect(
      plan.items.some((item) => item.calendarKey === 'friday_of_the_passion_of_the_lord'),
    ).toBe(true)
    expect(plan.items.some((item) => item.calendarKey === 'easter_monday')).toBe(false)
  })

  it('places custom Masses into the foundation by date without replacing occupied dates', async () => {
    const entries = await Promise.all(
      FOUNDATION_LITURGICAL_YEARS.map(
        async (year) => [year, await generateRomanCalendar(year)] as const,
      ),
    )
    const plan = buildLiturgicalFoundationPlan({
      calendars: new Map(entries),
      customMasses: [
        {
          clientID: 'thanksgiving-2026',
          color: 'white',
          date: '2026-11-26',
          titleEnglish: 'Thanksgiving Day',
          titleVietnamese: 'Lễ Tạ Ơn',
        },
        {
          clientID: 'occupied-sunday',
          color: 'gold',
          date: '2025-11-30',
          titleVietnamese: 'Custom Sunday Mass',
        },
      ],
      existingTargetDates: new Set(),
    })

    expect(plan.items.find((item) => item.title === 'Lễ Tạ Ơn')).toMatchObject({
      kind: 'custom',
      liturgicalYear: 2026,
      status: 'ready',
      targetDate: '2026-11-26',
    })
    expect(plan.items.find((item) => item.title === 'Custom Sunday Mass')?.status).toBe('conflict')
    expect(plan.items.map((item) => item.targetDate)).toEqual(
      [...plan.items].map((item) => item.targetDate).sort(),
    )
  })

  it('moves the same Year A Sunday to its correct date three years later', async () => {
    const [sourceCalendar, targetCalendar] = await Promise.all([
      generateRomanCalendar(2026),
      generateRomanCalendar(2029),
    ])

    const plan = buildLiturgicalCyclePlan({
      existingTargetDates: new Set(),
      sourceCalendar,
      sourceDays: [
        {
          id: 21,
          date: '2026-08-23T00:00:00.000Z',
          titleVietnamese: 'Chúa Nhật XXI Thường Niên',
          titleEnglish: 'Twenty-first Sunday in Ordinary Time',
          rank: 'sunday',
          sundayCycle: 'a',
          liturgicalCalendarKey: null,
        },
      ],
      sourceYear: 2026,
      targetCalendar,
      targetYear: 2029,
    })

    expect(plan.counts).toEqual({ ready: 1, conflict: 0, unmatched: 0 })
    expect(plan.items[0]).toMatchObject({
      calendarKey: 'ordinary_time_21_sunday',
      sourceDate: '2026-08-23',
      status: 'ready',
      targetDate: '2029-08-26',
    })
  })

  it('reports an existing target date without overwriting it', async () => {
    const [sourceCalendar, targetCalendar] = await Promise.all([
      generateRomanCalendar(2026),
      generateRomanCalendar(2029),
    ])

    const plan = buildLiturgicalCyclePlan({
      existingTargetDates: new Set(['2029-08-26']),
      sourceCalendar,
      sourceDays: [
        {
          id: 21,
          date: '2026-08-23T00:00:00.000Z',
          titleVietnamese: 'Chúa Nhật XXI Thường Niên',
          titleEnglish: 'Twenty-first Sunday in Ordinary Time',
          rank: 'sunday',
          sundayCycle: 'a',
          liturgicalCalendarKey: 'ordinary_time_21_sunday',
        },
      ],
      sourceYear: 2026,
      targetCalendar,
      targetYear: 2029,
    })

    expect(plan.counts).toEqual({ ready: 0, conflict: 1, unmatched: 0 })
    expect(plan.items[0]?.status).toBe('conflict')
  })

  it('leaves a nonstandard celebration for manual review instead of guessing', async () => {
    const [sourceCalendar, targetCalendar] = await Promise.all([
      generateRomanCalendar(2026),
      generateRomanCalendar(2029),
    ])

    const plan = buildLiturgicalCyclePlan({
      existingTargetDates: new Set(),
      sourceCalendar,
      sourceDays: [
        {
          id: 15,
          date: '2026-08-15T00:00:00.000Z',
          titleVietnamese: 'Lễ Bổn Mạng Giáo Xứ',
          titleEnglish: 'Parish Patronal Feast',
          rank: 'solemnity',
          sundayCycle: null,
          liturgicalCalendarKey: null,
        },
      ],
      sourceYear: 2026,
      targetCalendar,
      targetYear: 2029,
    })

    expect(plan.counts).toEqual({ ready: 0, conflict: 0, unmatched: 1 })
    expect(plan.items[0]?.reason).toContain('No standard Roman-calendar celebration')
  })

  it('uses complete Advent-to-Advent liturgical year ranges', async () => {
    const calendar = await generateRomanCalendar(2029)

    expect(getLiturgicalYearRange(calendar)).toEqual({
      startDate: '2028-12-03',
      endDate: '2029-12-01',
    })
  })

  it('builds a full-year daily plan with Vietnamese titles for weekdays, feasts, and memorials', async () => {
    const calendar = await generateRomanCalendar(2027)
    const plan = buildFullYearDailyPlan({
      calendar,
      existingDraftCount: 2,
      existingTargetDates: new Set(['2026-11-29', '2026-12-25']),
      targetYear: 2027,
    })

    expect(plan.targetStartDate).toBe('2026-11-29')
    expect(plan.targetEndDate).toBe('2027-11-27')
    expect(plan.items.length).toBe(364)
    expect(plan.counts.unmatched).toBe(0)
    expect(plan.counts.conflict).toBe(2)
    expect(plan.counts.ready).toBe(362)
    expect(plan.existingDraftCount).toBe(2)

    expect(plan.items.find((item) => item.targetDate === '2026-11-30')?.title).toBe(
      'Thánh Anrê, Tông Đồ',
    )
    expect(plan.items.find((item) => item.targetDate === '2026-12-01')?.title).toBe(
      'Thứ Ba Tuần I Mùa Vọng',
    )
    expect(plan.items.find((item) => item.targetDate === '2026-12-17')?.title).toBe(
      'Thứ Năm, Ngày 17 tháng 12 — Mùa Vọng',
    )
    expect(plan.items.find((item) => item.targetDate === '2026-12-29')?.title).toBe(
      'Thứ Ba trong Tuần Bát Nhật Giáng Sinh',
    )
    expect(plan.items.find((item) => item.targetDate === '2027-01-06')?.title).toBe(
      'Thứ Tư sau Lễ Hiển Linh',
    )
    expect(plan.items.find((item) => item.targetDate === '2027-02-11')?.title).toBe(
      'Thứ Năm sau Thứ Tư Lễ Tro',
    )
    expect(plan.items.find((item) => item.targetDate === '2027-03-22')?.title).toBe(
      'Thứ Hai Tuần Thánh',
    )
    expect(plan.items.find((item) => item.targetDate === '2027-03-29')?.title).toBe(
      'Thứ Hai trong Tuần Bát Nhật Phục Sinh',
    )
    expect(plan.items.find((item) => item.targetDate === '2027-11-24')?.title).toBe(
      'Thánh Anrê Dũng Lạc, Linh Mục, và Các Bạn Tử Đạo',
    )

    // Verify every primary day across liturgical years 2026–2029 resolves to a Vietnamese title.
    for (const year of [2026, 2027, 2028, 2029]) {
      const yearCalendar = year === 2027 ? calendar : await generateRomanCalendar(year)
      const untranslated = Object.values(yearCalendar)
        .map((days) => getPrimaryCalendarDay(days))
        .filter((day): day is NonNullable<typeof day> => Boolean(day))
        .filter((day) => !getVietnameseLiturgicalTitle(day))
      expect(untranslated).toEqual([])
    }
  })

  it('publishes generated daily entries and optional existing drafts via the generate-cycle endpoint', async () => {
    const calendar = await generateRomanCalendar(2027)
    const allDates = Object.keys(calendar).sort()
    const existingDocs = allDates.slice(0, -1).map((date, index) => ({
      id: index + 1,
      date: `${date}T12:00:00.000Z`,
      titleVietnamese: `Existing ${date}`,
      _status: index === 0 ? 'draft' : 'published',
    }))
    const missingDate = allDates.at(-1)!

    const payload = {
      create: vi.fn().mockImplementation(async ({ data }) => ({
        id: 999,
        titleVietnamese: data.titleVietnamese,
      })),
      find: vi.fn().mockResolvedValue({ docs: existingDocs }),
      logger: { error: vi.fn() },
      update: vi.fn().mockResolvedValue({}),
    }

    const handler = generateLiturgicalCycleEndpoint.handler as (req: never) => Promise<Response>
    const response = await handler({
      json: async () => ({
        action: 'generate',
        mode: 'daily-year',
        publish: true,
        publishExistingDrafts: true,
        targetYear: 2027,
      }),
      payload,
      user: { collection: 'users', role: 'administrator' },
    } as never)

    expect(response.status).toBe(200)
    const body = (await response.json()) as {
      created: Array<{ date: string; id: number; title: string }>
      published: boolean
      publishedExistingDrafts: number
    }
    expect(body.published).toBe(true)
    expect(body.created).toHaveLength(1)
    expect(body.created[0]?.date).toBe(missingDate)
    expect(body.publishedExistingDrafts).toBe(1)

    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'liturgical-days',
        draft: false,
        data: expect.objectContaining({
          _status: 'published',
          readingsURL: `https://kpv.vn/liturgy/mass-readings?date=${missingDate}&mass=primary`,
        }),
      }),
    )
    expect(payload.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'liturgical-days',
        id: 1,
        draft: false,
        data: { _status: 'published' },
      }),
    )
  })
})
