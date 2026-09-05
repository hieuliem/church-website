import type { LiturgicalDay, ParishEvent, ReadingReference } from '@/payload-types'

export type CalendarDateGroup = {
  key: string
  date: Date
  liturgy: LiturgicalDay | null
  readingReference?: ReadingReference | null
  events: ParishEvent[]
}
