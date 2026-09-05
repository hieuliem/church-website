export const CALENDAR_GROUP_OPTIONS = [
  { label: 'Parish-wide', value: 'parish' },
  { label: 'VSL School', value: 'vsl' },
  { label: 'TNTT', value: 'tntt' },
  { label: 'Ca đoàn Seraphim', value: 'seraphim' },
  { label: 'Ca đoàn Ave Maria', value: 'ave-maria' },
  { label: 'Ca đoàn Teresa', value: 'teresa' },
  { label: 'OCIA', value: 'ocia' },
] as const

export type CalendarGroup = (typeof CALENDAR_GROUP_OPTIONS)[number]['value']

export const CALENDAR_GROUP_LABELS: Record<CalendarGroup, string> = Object.fromEntries(
  CALENDAR_GROUP_OPTIONS.map((option) => [option.value, option.label]),
) as Record<CalendarGroup, string>

const calendarGroupAliases = new Map<string, CalendarGroup>(
  CALENDAR_GROUP_OPTIONS.flatMap((option) => [
    [option.value, option.value] as const,
    [option.label.toLowerCase(), option.value] as const,
  ]),
)

export function getEventCalendarGroups(event: {
  calendarGroups?: readonly CalendarGroup[] | null
}): CalendarGroup[] {
  return event.calendarGroups?.length ? [...event.calendarGroups] : ['parish']
}

export function isEventOnCalendar(
  event: { calendarGroups?: readonly CalendarGroup[] | null },
  calendar: CalendarGroup,
): boolean {
  return getEventCalendarGroups(event).includes(calendar)
}

export function formatCalendarGroups(groups: readonly CalendarGroup[] | null | undefined): string {
  const resolvedGroups: readonly CalendarGroup[] = groups?.length ? groups : ['parish']
  return resolvedGroups.map((group) => CALENDAR_GROUP_LABELS[group]).join(' | ')
}

export function parseCalendarGroups(value: string): {
  groups: CalendarGroup[]
  invalid: string[]
} {
  const groups = new Set<CalendarGroup>()
  const invalid: string[] = []

  for (const entry of value
    .split(/[|,;]/)
    .map((item) => item.trim())
    .filter(Boolean)) {
    const group = calendarGroupAliases.get(entry.toLowerCase())
    if (group) groups.add(group)
    else invalid.push(entry)
  }

  return {
    groups: groups.size ? [...groups] : ['parish'],
    invalid,
  }
}
