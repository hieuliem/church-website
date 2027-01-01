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

/**
 * Solemnities and feasts whose Lectionary readings follow the three-year A/B/C Sunday cycle
 * rather than having fixed proper readings every year.
 */
export const SUNDAY_CYCLE_CELEBRATION_KEYS = new Set([
  'holy_family_of_jesus_mary_and_joseph',
  'baptism_of_the_lord',
  'ascension_of_the_lord',
  'pentecost_sunday',
  'most_holy_trinity',
  'most_holy_body_and_blood_of_christ',
  'most_sacred_heart_of_jesus',
  'transfiguration_of_the_lord',
  'our_lord_jesus_christ_king_of_the_universe',
])

export function getReadingCelebrationKey(
  liturgy: Pick<LiturgicalDay, 'liturgicalCalendarKey' | 'titleVietnamese'>,
): string {
  return liturgy.liturgicalCalendarKey || slugifyReadingCelebration(liturgy.titleVietnamese)
}

export function getReadingCycle(
  liturgy: Pick<LiturgicalDay, 'rank' | 'sundayCycle' | 'weekdayCycle'> & {
    liturgicalCalendarKey?: LiturgicalDay['liturgicalCalendarKey']
  },
): ReadingCycle {
  if (
    liturgy.sundayCycle &&
    (liturgy.rank === 'sunday' ||
      (liturgy.liturgicalCalendarKey
        ? SUNDAY_CYCLE_CELEBRATION_KEYS.has(liturgy.liturgicalCalendarKey)
        : false))
  ) {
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
