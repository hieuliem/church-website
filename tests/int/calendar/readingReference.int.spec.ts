import { describe, expect, it } from 'vitest'

import {
  getReadingCycle,
  getReadingReferenceHref,
  SUNDAY_CYCLE_CELEBRATION_KEYS,
} from '@/features/calendar/lib/readingReference'
import type { LiturgicalDay } from '@/payload-types'

function liturgy(overrides: Partial<LiturgicalDay>): LiturgicalDay {
  return {
    id: 1,
    liturgicalCalendarKey: 'twenty_seventh_sunday_in_ordinary_time',
    rank: 'sunday',
    sundayCycle: 'a',
    date: '2026-10-04T12:00:00.000Z',
    ...overrides,
  } as LiturgicalDay
}

describe('calendar reading references', () => {
  it('reuses a canonical celebration page for the Sunday cycle', () => {
    const day = liturgy({})

    expect(getReadingCycle(day)).toBe('year-a')
    expect(getReadingReferenceHref(day)).toBe(
      '/calendar/readings/twenty_seventh_sunday_in_ordinary_time/year-a',
    )
  })

  it('uses the two-year cycle for weekdays', () => {
    const day = liturgy({ rank: 'weekday', sundayCycle: null, weekdayCycle: 'ii' })

    expect(getReadingCycle(day)).toBe('year-II')
  })

  it('uses proper readings for fixed solemnities and feasts', () => {
    for (const key of ['mary_mother_of_god', 'nativity_of_the_lord', 'epiphany_of_the_lord']) {
      const day = liturgy({
        liturgicalCalendarKey: key,
        rank: 'solemnity',
        sundayCycle: 'b',
      })
      expect(getReadingCycle(day)).toBe('proper')
    }
  })

  it('uses the three-year A/B/C cycle for solemnities and feasts whose readings vary by year', () => {
    for (const key of SUNDAY_CYCLE_CELEBRATION_KEYS) {
      const day = liturgy({
        liturgicalCalendarKey: key,
        rank: key === 'holy_family_of_jesus_mary_and_joseph' || key === 'transfiguration_of_the_lord' ? 'feast' : 'solemnity',
        sundayCycle: 'b',
      })
      expect(getReadingCycle(day)).toBe('year-b')
    }
  })

  it('uses a stable title slug when a generated calendar key is unavailable', () => {
    const day = liturgy({
      liturgicalCalendarKey: null,
      titleVietnamese: 'Chúa Nhật XXVII Thường Niên',
    })

    expect(getReadingReferenceHref(day)).toBe(
      '/calendar/readings/chua-nhat-XXVII-thuong-nien/year-a',
    )
  })
})
