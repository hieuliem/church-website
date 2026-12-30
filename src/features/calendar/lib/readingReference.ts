import type { LiturgicalDay } from '@/payload-types'

export type ReadingCycle = 'proper' | 'year-a' | 'year-b' | 'year-c' | 'year-I' | 'year-II'

const romanNumerals = new Set([
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
  'XV',
  'XVI',
  'XVII',
  'XVIII',
  'XIX',
  'XX',
  'XXI',
  'XXII',
  'XXIII',
  'XXIV',
  'XXV',
  'XXVI',
  'XXVII',
  'XXVIII',
  'XXIX',
  'XXX',
  'XXXI',
  'XXXII',
  'XXXIII',
  'XXXIV',
])

export function slugifyReadingCelebration(value: string): string {
  const slug = value
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  return slug
    .split('-')
    .map((segment) => {
      const uppercase = segment.toUpperCase()
      return romanNumerals.has(uppercase) ? uppercase : segment
    })
    .join('-')
}

export function getReadingCelebrationKey(
  liturgy: Pick<LiturgicalDay, 'liturgicalCalendarKey' | 'titleVietnamese'>,
): string {
  return liturgy.liturgicalCalendarKey || slugifyReadingCelebration(liturgy.titleVietnamese)
}

export function getReadingCycle(
  liturgy: Pick<LiturgicalDay, 'rank' | 'sundayCycle' | 'weekdayCycle'>,
): ReadingCycle {
  if (liturgy.rank === 'sunday' && liturgy.sundayCycle) {
    return `year-${liturgy.sundayCycle}`
  }

  if (liturgy.rank === 'weekday' && liturgy.weekdayCycle) {
    return `year-${liturgy.weekdayCycle.toUpperCase()}` as ReadingCycle
  }

  return 'proper'
}

export function getReadingReferenceHref(liturgy: LiturgicalDay): string {
  const celebration = encodeURIComponent(getReadingCelebrationKey(liturgy))
  return `/calendar/readings/${celebration}/${getReadingCycle(liturgy)}`
}
