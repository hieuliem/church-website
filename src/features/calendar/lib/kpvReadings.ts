import type { LiturgicalDay } from '@/payload-types'
import type { ReadingCycle } from './readingReference'
import type { ReadingReferences } from './extractReadingReferences'

type KPVContent = { ref?: string | null }
type KPVOption = { isDefault?: boolean; contents?: Record<string, KPVContent> }
type KPVUnit = { options?: KPVOption[] }
type KPVTemplate = { isDefault?: boolean; units?: KPVUnit[] }

export type KPVMassReadings = {
  accessWindow?: { from?: string; to?: string }
  primary?: {
    celebration?: { code: string; color?: string | null; name: string; rank?: string | null } | null
    celebrationCode?: string | null
    matchedKey?: string | null
    setCode?: string | null
    templates?: KPVTemplate[]
  } | null
}

export type KPVDay = {
  celebrations?: Array<{
    code: string
    color?: string | null
    name: string
    rank?: string | null
    status?: string
  }>
  season?: string
  seasonWeek?: number
  temporalDay?: { code?: string; isObserved?: boolean }
  weekday?: number
}

function unique(values: Array<string | null | undefined>) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))]
}

export function extractKPVReferences(payload: KPVMassReadings): ReadingReferences | null {
  const templates = payload.primary?.templates ?? []
  const template = templates.find((item) => item.isDefault) ?? templates[0]
  const contents = (template?.units ?? []).flatMap((unit) => {
    const option = unit.options?.find((item) => item.isDefault) ?? unit.options?.[0]
    return Object.entries(option?.contents ?? {})
  })
  const refs = (prefix: string) =>
    unique(contents.filter(([key]) => key.startsWith(prefix)).map(([, content]) => content.ref))

  const readings = refs('reading/')
  const result = {
    reading1: readings.slice(0, 1),
    reading2: readings.slice(1, 2),
    psalm: refs('responsorial_psalm/'),
    gospel: refs('gospel/'),
  }
  return result.reading1.length && result.gospel.length ? result : null
}

const weekdays = ['Chúa Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const seasonNames: Record<string, string> = {
  advent: 'Mùa Vọng',
  christmas: 'Mùa Giáng Sinh',
  ordinary: 'Thường Niên',
  lent: 'Mùa Chay',
  easter: 'Mùa Phục Sinh',
}
const roman = [
  '0',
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
]

export function getKPVDayMetadata(day: KPVDay, mass: KPVMassReadings) {
  const celebration =
    mass.primary?.celebration ?? day.celebrations?.find((item) => item.status === 'celebrated')
  const season: LiturgicalDay['season'] =
    day.season === 'ordinary'
      ? 'ordinary-time'
      : day.season === 'advent' ||
          day.season === 'christmas' ||
          day.season === 'lent' ||
          day.season === 'easter'
        ? day.season
        : 'ordinary-time'
  const title =
    celebration?.name ||
    `${weekdays[day.weekday ?? 1]} Tuần ${roman[day.seasonWeek ?? 0] ?? day.seasonWeek} ${seasonNames[day.season ?? 'ordinary']}`
  const rank: LiturgicalDay['rank'] =
    celebration?.rank === 'solemnity' ||
    celebration?.rank === 'feast' ||
    celebration?.rank === 'memorial' ||
    celebration?.rank === 'optional-memorial'
      ? celebration.rank
      : day.weekday === 0
        ? 'sunday'
        : 'weekday'
  const defaultColor =
    season === 'advent' || season === 'lent'
      ? 'violet'
      : season === 'ordinary-time'
        ? 'green'
        : 'white'
  const color = ['green', 'white', 'red', 'violet', 'rose', 'gold'].includes(
    celebration?.color ?? '',
  )
    ? (celebration!.color as LiturgicalDay['color'])
    : defaultColor
  const setCode = mass.primary?.setCode ?? ''
  const sundayCycle =
    rank === 'sunday' ? (setCode.match(/-(a|b|c)$/)?.[1] as LiturgicalDay['sundayCycle']) : null
  const weekdayCycle =
    rank === 'weekday' ? (setCode.match(/-(i|ii)$/)?.[1] as LiturgicalDay['weekdayCycle']) : null
  const calendarKey =
    mass.primary?.celebrationCode || mass.primary?.matchedKey || day.temporalDay?.code || setCode
  const cycle: ReadingCycle = sundayCycle
    ? `year-${sundayCycle}`
    : weekdayCycle
      ? (`year-${weekdayCycle.toUpperCase()}` as ReadingCycle)
      : 'proper'

  return { calendarKey, color, cycle, rank, season, sundayCycle, title, weekdayCycle }
}
