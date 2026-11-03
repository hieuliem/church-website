import type { LiturgicalDay, ParishEvent } from '@/payload-types'

export { SONG_MOMENTS, SONG_MOMENT_LABELS } from '@/features/calendar/lib/songMoment'
export type { SongMoment } from '@/features/calendar/lib/songMoment'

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
