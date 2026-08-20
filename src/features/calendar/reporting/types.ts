import type { LiturgicalDay, ParishEvent } from '@/payload-types'

export const SONG_MOMENTS = [
  'entrance',
  'responsorial-psalm',
  'offertory',
  'communion',
  'recessional',
] as const

export type SongMoment = (typeof SONG_MOMENTS)[number]

export const SONG_MOMENT_LABELS: Record<SongMoment, string> = {
  entrance: 'Nhập lễ / Entrance',
  'responsorial-psalm': 'Đáp ca / Responsorial Psalm',
  offertory: 'Dâng lễ / Offertory',
  communion: 'Hiệp lễ / Communion',
  recessional: 'Kết lễ / Recessional',
}

export type CalendarReportGroup = {
  dateKey: string
  events: ParishEvent[]
  liturgy: LiturgicalDay | null
}

export type CalendarReport = {
  from: string
  generatedAt: string
  groups: CalendarReportGroup[]
  includeDrafts: boolean
  summary: {
    activityCount: number
    completeSongSetCount: number
    liturgicalDayCount: number
    missingSongSetCount: number
  }
  to: string
}

export type CalendarReportOptions = {
  from: string
  includeDrafts: boolean
  to: string
}
