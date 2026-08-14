import type { LiturgicalDay, ParishEvent } from '@/payload-types'

import type { CalendarDateGroup } from '../types'

export function getEventDateKey(value: string | Date): string | null {
  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function getLiturgicalDateKey(value: string): string | null {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/)

  if (!match || Number.isNaN(new Date(`${match[1]}T12:00:00Z`).getTime())) {
    return null
  }

  return match[1]
}

export function groupCalendarEntries(
  liturgicalDays: LiturgicalDay[],
  events: ParishEvent[],
): CalendarDateGroup[] {
  const groups = new Map<string, CalendarDateGroup>()

  for (const liturgy of liturgicalDays) {
    const key = getLiturgicalDateKey(liturgy.date)

    if (!key) {
      continue
    }

    groups.set(key, {
      key,
      date: new Date(`${key}T12:00:00Z`),
      liturgy,
      events: groups.get(key)?.events ?? [],
    })
  }

  for (const event of events) {
    const key = getEventDateKey(event.startAt)

    if (!key) {
      continue
    }

    const group = groups.get(key) ?? {
      key,
      date: new Date(`${key}T12:00:00Z`),
      liturgy: null,
      events: [],
    }

    group.events.push(event)
    groups.set(key, group)
  }

  return [...groups.values()].sort((first, second) => first.date.getTime() - second.date.getTime())
}
