export const CALENDAR_WORKBOOK_FORMAT = 'chung-nhan-calendar-roundtrip'
export const CALENDAR_WORKBOOK_VERSION = 1

export const CALENDAR_WORKBOOK_SHEETS = {
  activities: 'Parish Activities',
  metadata: '_CHUNG_NHAN',
  overview: 'Overview',
  resources: 'Liturgical Resources',
  songs: 'Parish Song Sets',
} as const

export const CALENDAR_WORKBOOK_HEADER_ROW = 4
export const CALENDAR_WORKBOOK_FIRST_DATA_ROW = 5

export const PARISH_EVENT_CATEGORIES = [
  'worship',
  'formation',
  'ministry',
  'community',
  'service',
] as const
