import { describe, expect, it } from 'vitest'

import {
  getEventDateKey,
  getLiturgicalDateKey,
  groupCalendarEntries,
} from '@/features/calendar/lib/groupCalendarEntries'
import type { LiturgicalDay, ParishEvent } from '@/payload-types'

function liturgicalDay(overrides: Partial<LiturgicalDay> = {}): LiturgicalDay {
  return {
    id: 1,
    date: '2026-08-16T00:00:00.000Z',
    titleVietnamese: 'Chúa Nhật XX Thường Niên',
    season: 'ordinary-time',
    rank: 'sunday',
    color: 'green',
    readingsURL: 'https://ktcgkpv.org/readings/mass-reading',
    updatedAt: '2026-08-13T12:00:00.000Z',
    createdAt: '2026-08-13T12:00:00.000Z',
    _status: 'published',
    ...overrides,
  }
}

function parishEvent(overrides: Partial<ParishEvent> = {}): ParishEvent {
  return {
    id: 1,
    title: 'Choir Rehearsal',
    startAt: '2026-08-16T17:30:00.000Z',
    category: 'ministry',
    updatedAt: '2026-08-13T12:00:00.000Z',
    createdAt: '2026-08-13T12:00:00.000Z',
    _status: 'published',
    ...overrides,
  }
}

describe('calendar date keys', () => {
  it('preserves a date-only liturgical day across server time zones', () => {
    expect(getLiturgicalDateKey('2026-08-16T00:00:00.000Z')).toBe('2026-08-16')
  })

  it('uses the Richmond date for timed parish events', () => {
    expect(getEventDateKey('2026-08-17T02:00:00.000Z')).toBe('2026-08-16')
  })
})

describe('groupCalendarEntries', () => {
  it('joins liturgy and parish events that share the same Richmond date', () => {
    const groups = groupCalendarEntries([liturgicalDay()], [parishEvent()])

    expect(groups).toHaveLength(1)
    expect(groups[0]).toMatchObject({
      key: '2026-08-16',
      liturgy: { titleVietnamese: 'Chúa Nhật XX Thường Niên' },
      events: [{ title: 'Choir Rehearsal' }],
    })
  })

  it('sorts independent dates chronologically', () => {
    const groups = groupCalendarEntries(
      [liturgicalDay({ date: '2026-08-23T00:00:00.000Z' })],
      [parishEvent({ startAt: '2026-08-16T17:30:00.000Z' })],
    )

    expect(groups.map((group) => group.key)).toEqual(['2026-08-16', '2026-08-23'])
  })
})
