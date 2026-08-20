import type { ParishEvent } from '@/payload-types'

export function formatReportDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'full',
    timeZone: 'UTC',
  }).format(new Date(`${dateKey}T12:00:00.000Z`))
}

export function formatReportDateShort(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(new Date(`${dateKey}T12:00:00.000Z`))
}

export function formatReportDateTime(value: string | null | undefined): string {
  if (!value) return ''

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/New_York',
  }).format(new Date(value))
}

export function formatEventTime(event: ParishEvent): string {
  if (event.allDay) return 'All day'

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  }).format(new Date(event.startAt))
}

export function formatEnumLabel(value: string | null | undefined): string {
  if (!value) return ''

  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getUSCCBReadingsURL(dateKey: string): string {
  const [year, month, day] = dateKey.split('-')
  if (!year || !month || !day) return 'https://bible.usccb.org/readings/calendar'

  return `https://bible.usccb.org/bible/readings/${month}${day}${year.slice(-2)}.cfm`
}
