import { UnitedStates_En } from '@romcal/calendar.united-states'
import { Romcal, type LiturgicalCalendar, type LiturgicalDay as RomcalDay } from 'romcal'

import type { LiturgicalDay } from '@/payload-types'

export const MIN_LITURGICAL_YEAR = 1970
export const MAX_LITURGICAL_YEAR = 2100
export const FOUNDATION_LITURGICAL_YEARS = [2026, 2027, 2028] as const
export const FOUNDATION_START_DATE = '2025-11-30'
export const FOUNDATION_END_DATE = '2028-12-02'
export const DEFAULT_READINGS_URL = 'https://ktcgkpv.org/readings/mass-reading'

export type CyclePlanStatus = 'conflict' | 'ready' | 'unmatched'

export type CyclePlanItem = {
  sourceDate: string
  sourceID: number
  status: CyclePlanStatus
  targetDate: string | null
  title: string
  calendarKey: string | null
  reason: string | null
}

export type LiturgicalCyclePlan = {
  sourceYear: number
  targetYear: number
  sourceStartDate: string
  sourceEndDate: string
  targetStartDate: string
  targetEndDate: string
  items: CyclePlanItem[]
  counts: Record<CyclePlanStatus, number>
}

export type FoundationPlanItem = {
  calendarKey: string | null
  color?: LiturgicalDay['color']
  kind: 'custom' | 'standard'
  liturgicalYear: number
  reason: string | null
  status: CyclePlanStatus
  targetDate: string
  title: string
  titleEnglish: string
}

export type CustomMassInput = {
  clientID: string
  color: LiturgicalDay['color']
  date: string
  titleEnglish?: string | null
  titleVietnamese: string
}

export type LiturgicalFoundationPlan = {
  targetStartDate: string
  targetEndDate: string
  years: number[]
  items: FoundationPlanItem[]
  counts: Record<CyclePlanStatus, number>
}

type SourceDay = Pick<
  LiturgicalDay,
  | 'date'
  | 'id'
  | 'liturgicalCalendarKey'
  | 'rank'
  | 'sundayCycle'
  | 'titleEnglish'
  | 'titleVietnamese'
>

function normalizeTitle(value: string | null | undefined): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function getDateKey(value: string): string {
  return value.slice(0, 10)
}

export function getPayloadDateOnlyValue(dateKey: string): string {
  return `${getDateKey(dateKey)}T12:00:00.000Z`
}

function getRankValue(rank: RomcalDay['rank']): LiturgicalDay['rank'] {
  const values: Record<string, LiturgicalDay['rank']> = {
    SOLEMNITY: 'solemnity',
    SUNDAY: 'sunday',
    FEAST: 'feast',
    MEMORIAL: 'memorial',
    OPTIONAL_MEMORIAL: 'optional-memorial',
    WEEKDAY: 'weekday',
  }

  return values[rank] || 'weekday'
}

function findSourceCalendarDay(source: SourceDay, candidates: RomcalDay[]): RomcalDay | null {
  if (!candidates.length) {
    return null
  }

  if (source.liturgicalCalendarKey) {
    const keyedCandidate = candidates.find(
      (candidate) => candidate.id === source.liturgicalCalendarKey,
    )

    if (keyedCandidate) {
      return keyedCandidate
    }
  }

  const englishTitle = normalizeTitle(source.titleEnglish)

  if (englishTitle) {
    const titleCandidate = candidates.find((candidate) => {
      const candidateTitle = normalizeTitle(candidate.name)
      return (
        candidateTitle === englishTitle ||
        candidateTitle.includes(englishTitle) ||
        englishTitle.includes(candidateTitle)
      )
    })

    if (titleCandidate) {
      return titleCandidate
    }
  }

  const rankCandidates = candidates.filter(
    (candidate) => !candidate.isOptional && getRankValue(candidate.rank) === source.rank,
  )

  if (source.rank === 'sunday' && rankCandidates.length === 1) {
    return rankCandidates[0] || null
  }

  if (!englishTitle && rankCandidates.length === 1 && candidates.length === 1) {
    return rankCandidates[0] || null
  }

  return null
}

function indexCalendarByID(calendar: LiturgicalCalendar): Map<string, RomcalDay> {
  const byID = new Map<string, RomcalDay>()

  for (const days of Object.values(calendar)) {
    for (const day of days) {
      if (!day.isOptional && !byID.has(day.id)) {
        byID.set(day.id, day)
      }
    }
  }

  return byID
}

const FOUNDATION_SIGNIFICANT_WEEKDAYS = new Set([
  'ash_wednesday',
  'holy_thursday',
  'friday_of_the_passion_of_the_lord',
  'holy_saturday',
])

const FOUNDATION_EXCLUDED_SOLEMNITIES = new Set([
  'easter_monday',
  'easter_tuesday',
  'easter_wednesday',
  'easter_thursday',
  'easter_friday',
  'easter_saturday',
])

const VIETNAMESE_TITLES: Record<string, string> = {
  immaculate_conception_of_the_blessed_virgin_mary: 'Lễ Đức Mẹ Vô Nhiễm Nguyên Tội',
  nativity_of_the_lord: 'Lễ Chúa Giáng Sinh',
  holy_family_of_jesus_mary_and_joseph: 'Lễ Thánh Gia Thất',
  mary_mother_of_god: 'Lễ Đức Maria, Mẹ Thiên Chúa',
  epiphany_of_the_lord: 'Lễ Chúa Hiển Linh',
  baptism_of_the_lord: 'Lễ Chúa Giêsu Chịu Phép Rửa',
  sunday_of_the_word_of_god: 'Chúa Nhật III Thường Niên — Chúa Nhật Lời Chúa',
  ash_wednesday: 'Thứ Tư Lễ Tro',
  joseph_spouse_of_mary: 'Lễ Thánh Giuse, Bạn Trăm Năm Đức Maria',
  annunciation_of_the_lord: 'Lễ Truyền Tin',
  palm_sunday_of_the_passion_of_the_lord: 'Chúa Nhật Lễ Lá và Cuộc Thương Khó của Chúa',
  holy_thursday: 'Thứ Năm Tuần Thánh',
  friday_of_the_passion_of_the_lord: 'Thứ Sáu Tuần Thánh',
  holy_saturday: 'Thứ Bảy Tuần Thánh — Vọng Phục Sinh',
  easter_sunday: 'Chúa Nhật Phục Sinh',
  divine_mercy_sunday: 'Chúa Nhật II Phục Sinh — Chúa Nhật Lòng Chúa Thương Xót',
  ascension_of_the_lord: 'Lễ Chúa Thăng Thiên',
  pentecost_sunday: 'Lễ Chúa Thánh Thần Hiện Xuống',
  most_holy_trinity: 'Lễ Chúa Ba Ngôi',
  most_holy_body_and_blood_of_christ: 'Lễ Mình và Máu Thánh Chúa Kitô',
  most_sacred_heart_of_jesus: 'Lễ Thánh Tâm Chúa Giêsu',
  nativity_of_john_the_baptist: 'Lễ Sinh Nhật Thánh Gioan Tẩy Giả',
  peter_and_paul_apostles: 'Lễ Thánh Phêrô và Thánh Phaolô, Tông Đồ',
  transfiguration_of_the_lord: 'Lễ Chúa Hiển Dung',
  assumption_of_the_blessed_virgin_mary: 'Lễ Đức Mẹ Hồn Xác Lên Trời',
  all_saints: 'Lễ Các Thánh Nam Nữ',
  commemoration_of_all_the_faithful_departed: 'Lễ Cầu Cho Các Tín Hữu Đã Qua Đời',
  our_lord_jesus_christ_king_of_the_universe: 'Lễ Chúa Giêsu Kitô Vua Vũ Trụ',
}

function toRomanNumeral(value: number): string {
  const numerals: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ]
  let remaining = value
  let result = ''

  for (const [amount, numeral] of numerals) {
    while (remaining >= amount) {
      result += numeral
      remaining -= amount
    }
  }

  return result
}

export function getVietnameseLiturgicalTitle(day: RomcalDay): string | null {
  const staticTitle = VIETNAMESE_TITLES[day.id]

  if (staticTitle) return staticTitle

  const patterns: Array<[RegExp, (number: number) => string]> = [
    [/^advent_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Mùa Vọng`],
    [/^lent_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Mùa Chay`],
    [/^easter_time_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Phục Sinh`],
    [/^ordinary_time_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Thường Niên`],
  ]

  for (const [pattern, createTitle] of patterns) {
    const match = day.id.match(pattern)
    if (match?.[1]) return createTitle(Number(match[1]))
  }

  return null
}

export function shouldIncludeFoundationDay(day: RomcalDay): boolean {
  if (day.isOptional || FOUNDATION_EXCLUDED_SOLEMNITIES.has(day.id)) return false

  const isSunday = new Date(`${day.date}T00:00:00.000Z`).getUTCDay() === 0

  return isSunday || day.rank === 'SOLEMNITY' || FOUNDATION_SIGNIFICANT_WEEKDAYS.has(day.id)
}

export function buildLiturgicalFoundationPlan({
  calendars,
  customMasses = [],
  existingTargetDates,
}: {
  calendars: Map<number, LiturgicalCalendar>
  customMasses?: CustomMassInput[]
  existingTargetDates: Set<string>
}): LiturgicalFoundationPlan {
  const items: FoundationPlanItem[] = []
  const plannedDates = new Set<string>()

  for (const year of FOUNDATION_LITURGICAL_YEARS) {
    const calendar = calendars.get(year)
    if (!calendar) throw new Error(`The calendar for liturgical year ${year} is missing.`)

    for (const [date, candidates] of Object.entries(calendar)) {
      const day = candidates.find((candidate) => shouldIncludeFoundationDay(candidate))
      if (!day) continue

      const title = getVietnameseLiturgicalTitle(day)
      const status: CyclePlanStatus = existingTargetDates.has(date)
        ? 'conflict'
        : title
          ? 'ready'
          : 'unmatched'

      items.push({
        calendarKey: day.id,
        kind: 'standard',
        liturgicalYear: year,
        reason:
          status === 'conflict'
            ? 'A Liturgical Day already exists for this date.'
            : status === 'unmatched'
              ? 'A Vietnamese title must be added before this celebration can be generated.'
              : null,
        status,
        targetDate: date,
        title: title || day.name,
        titleEnglish: day.name,
      })
      plannedDates.add(date)
    }
  }

  const firstCalendar = calendars.get(FOUNDATION_LITURGICAL_YEARS[0])
  const lastCalendar = calendars.get(FOUNDATION_LITURGICAL_YEARS.at(-1)!)
  if (!firstCalendar || !lastCalendar) throw new Error('The foundation calendar is incomplete.')

  const firstDate = getLiturgicalYearRange(firstCalendar).startDate
  const lastDate = getLiturgicalYearRange(lastCalendar).endDate

  for (const customMass of customMasses) {
    const matchingYear = FOUNDATION_LITURGICAL_YEARS.find((year) => {
      const calendar = calendars.get(year)
      return Boolean(calendar?.[customMass.date])
    })

    if (!matchingYear || customMass.date < firstDate || customMass.date > lastDate) continue

    const isConflict = existingTargetDates.has(customMass.date) || plannedDates.has(customMass.date)

    items.push({
      calendarKey: null,
      color: customMass.color,
      kind: 'custom',
      liturgicalYear: matchingYear,
      reason: isConflict ? 'Another Liturgical Day already occupies this date.' : null,
      status: isConflict ? 'conflict' : 'ready',
      targetDate: customMass.date,
      title: customMass.titleVietnamese,
      titleEnglish: customMass.titleEnglish || '',
    })
    plannedDates.add(customMass.date)
  }

  items.sort(
    (left, right) =>
      left.targetDate.localeCompare(right.targetDate) || left.title.localeCompare(right.title),
  )

  return {
    targetStartDate: firstDate,
    targetEndDate: lastDate,
    years: [...FOUNDATION_LITURGICAL_YEARS],
    items,
    counts: {
      ready: items.filter((item) => item.status === 'ready').length,
      conflict: items.filter((item) => item.status === 'conflict').length,
      unmatched: items.filter((item) => item.status === 'unmatched').length,
    },
  }
}

export function getLiturgicalYearRange(calendar: LiturgicalCalendar): {
  endDate: string
  startDate: string
} {
  const dates = Object.keys(calendar).sort()

  if (!dates.length) {
    throw new Error('The liturgical calendar engine returned no dates.')
  }

  return {
    startDate: dates[0] as string,
    endDate: dates[dates.length - 1] as string,
  }
}

export async function generateRomanCalendar(year: number): Promise<LiturgicalCalendar> {
  const romcal = new Romcal({
    localizedCalendar: UnitedStates_En,
    scope: 'liturgical',
  })

  return romcal.generateCalendar(year)
}

export function buildLiturgicalCyclePlan({
  existingTargetDates,
  sourceCalendar,
  sourceDays,
  sourceYear,
  targetCalendar,
  targetYear,
}: {
  existingTargetDates: Set<string>
  sourceCalendar: LiturgicalCalendar
  sourceDays: SourceDay[]
  sourceYear: number
  targetCalendar: LiturgicalCalendar
  targetYear: number
}): LiturgicalCyclePlan {
  const sourceRange = getLiturgicalYearRange(sourceCalendar)
  const targetRange = getLiturgicalYearRange(targetCalendar)
  const targetByID = indexCalendarByID(targetCalendar)
  const plannedDates = new Set<string>()

  const items = sourceDays.map<CyclePlanItem>((source) => {
    const sourceDate = getDateKey(source.date)
    const sourceCalendarDay = findSourceCalendarDay(source, sourceCalendar[sourceDate] || [])

    if (!sourceCalendarDay) {
      return {
        sourceDate,
        sourceID: source.id,
        status: 'unmatched',
        targetDate: null,
        title: source.titleVietnamese,
        calendarKey: source.liturgicalCalendarKey || null,
        reason: 'No standard Roman-calendar celebration matched this source date.',
      }
    }

    const targetCalendarDay = targetByID.get(sourceCalendarDay.id)

    if (!targetCalendarDay) {
      return {
        sourceDate,
        sourceID: source.id,
        status: 'unmatched',
        targetDate: null,
        title: source.titleVietnamese,
        calendarKey: sourceCalendarDay.id,
        reason:
          'This celebration is not observed in the target year or is displaced by precedence.',
      }
    }

    const targetDate = targetCalendarDay.date

    if (existingTargetDates.has(targetDate) || plannedDates.has(targetDate)) {
      return {
        sourceDate,
        sourceID: source.id,
        status: 'conflict',
        targetDate,
        title: source.titleVietnamese,
        calendarKey: sourceCalendarDay.id,
        reason: 'A Liturgical Day already exists or is already planned for this target date.',
      }
    }

    plannedDates.add(targetDate)

    return {
      sourceDate,
      sourceID: source.id,
      status: 'ready',
      targetDate,
      title: source.titleVietnamese,
      calendarKey: sourceCalendarDay.id,
      reason: null,
    }
  })

  return {
    sourceYear,
    targetYear,
    sourceStartDate: sourceRange.startDate,
    sourceEndDate: sourceRange.endDate,
    targetStartDate: targetRange.startDate,
    targetEndDate: targetRange.endDate,
    items,
    counts: {
      ready: items.filter((item) => item.status === 'ready').length,
      conflict: items.filter((item) => item.status === 'conflict').length,
      unmatched: items.filter((item) => item.status === 'unmatched').length,
    },
  }
}

export function getTargetCalendarDay(
  calendar: LiturgicalCalendar,
  item: CyclePlanItem,
): RomcalDay | null {
  if (!item.targetDate || !item.calendarKey) {
    return null
  }

  return calendar[item.targetDate]?.find((day) => day.id === item.calendarKey) || null
}

export function getPayloadSeason(day: RomcalDay): LiturgicalDay['season'] {
  const season = day.seasons[0]

  const values: Record<string, LiturgicalDay['season']> = {
    ADVENT: 'advent',
    CHRISTMAS_TIME: 'christmas',
    ORDINARY_TIME: 'ordinary-time',
    LENT: 'lent',
    PASCHAL_TRIDUUM: 'holy-week',
    EASTER_TIME: 'easter',
  }

  return values[season] || 'ordinary-time'
}

export function getPayloadRank(day: RomcalDay): LiturgicalDay['rank'] {
  return getRankValue(day.rank)
}

export function getPayloadColor(day: RomcalDay): LiturgicalDay['color'] {
  const values: Record<string, LiturgicalDay['color']> = {
    GREEN: 'green',
    WHITE: 'white',
    RED: 'red',
    PURPLE: 'violet',
    ROSE: 'rose',
    GOLD: 'gold',
    BLACK: 'violet',
  }

  return values[day.colors[0]] || 'green'
}

export function getPayloadSundayCycle(day: RomcalDay): LiturgicalDay['sundayCycle'] {
  const values: Record<string, NonNullable<LiturgicalDay['sundayCycle']>> = {
    YEAR_A: 'a',
    YEAR_B: 'b',
    YEAR_C: 'c',
  }

  return values[day.cycles.sundayCycle] || null
}

export function getPayloadWeekdayCycle(day: RomcalDay): LiturgicalDay['weekdayCycle'] {
  const values: Record<string, NonNullable<LiturgicalDay['weekdayCycle']>> = {
    YEAR_1: 'i',
    YEAR_2: 'ii',
  }

  return values[day.cycles.weekdayCycle] || null
}
