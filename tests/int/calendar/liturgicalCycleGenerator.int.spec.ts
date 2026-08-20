import { describe, expect, it } from 'vitest'

import {
  buildLiturgicalFoundationPlan,
  buildLiturgicalCyclePlan,
  FOUNDATION_LITURGICAL_YEARS,
  generateRomanCalendar,
  getLiturgicalYearRange,
  getPayloadDateOnlyValue,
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
})
