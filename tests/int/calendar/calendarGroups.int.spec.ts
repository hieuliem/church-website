import { describe, expect, it } from 'vitest'

import {
  formatCalendarGroups,
  getEventCalendarGroups,
  isEventOnCalendar,
  parseCalendarGroups,
} from '@/features/calendar/calendarGroups'

describe('shared ministry calendars', () => {
  it('keeps legacy events on the parish calendar', () => {
    expect(getEventCalendarGroups({})).toEqual(['parish'])
    expect(isEventOnCalendar({}, 'parish')).toBe(true)
    expect(isEventOnCalendar({}, 'vsl')).toBe(false)
  })

  it('allows one event to appear on several group calendars', () => {
    const event = { calendarGroups: ['parish', 'vsl', 'tntt'] as const }

    expect(isEventOnCalendar(event, 'parish')).toBe(true)
    expect(isEventOnCalendar(event, 'vsl')).toBe(true)
    expect(isEventOnCalendar(event, 'tntt')).toBe(true)
    expect(isEventOnCalendar(event, 'ocia')).toBe(false)
  })

  it('round-trips labels used by the Excel planning workbook', () => {
    const parsed = parseCalendarGroups('VSL School | TNTT')

    expect(parsed).toEqual({ groups: ['vsl', 'tntt'], invalid: [] })
    expect(formatCalendarGroups(parsed.groups)).toBe('VSL School | TNTT')
  })

  it('reports unknown calendar labels instead of silently discarding them', () => {
    expect(parseCalendarGroups('VSL School | Unknown Group')).toEqual({
      groups: ['vsl'],
      invalid: ['Unknown Group'],
    })
  })
})
