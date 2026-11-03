import type { MassMoment } from '@/payload-types'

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

/**
 * A song moment can arrive as:
 * - an ID when the relation is not populated,
 * - a populated Mass Moment document at depth 1,
 * - a legacy string value from older reports and imports.
 */
export type SongMomentReference = number | MassMoment | string | null | undefined

export function getSongMomentValue(moment: SongMomentReference): string | null {
  if (!moment) return null
  if (typeof moment === 'string') return moment
  if (typeof moment === 'number') return null
  return moment.value ?? null
}

export function getSongMomentId(moment: SongMomentReference): number | null {
  if (!moment) return null
  if (typeof moment === 'number') return moment
  if (typeof moment === 'object') return moment.id
  return null
}

export function getSongMomentLabel(moment: SongMomentReference): string | null {
  if (!moment) return null
  if (typeof moment === 'string') {
    return SONG_MOMENT_LABELS[moment as SongMoment] ?? moment
  }
  if (typeof moment === 'number') return null

  return (
    moment.label ||
    (moment.value ? (SONG_MOMENT_LABELS[moment.value as SongMoment] ?? moment.value) : null)
  )
}
