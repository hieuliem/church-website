import type { LiturgicalDay, ParishEvent } from '@/payload-types'

export type CalendarDateGroup = {
  key: string
  date: Date
  liturgy: LiturgicalDay | null
  events: ParishEvent[]
}
