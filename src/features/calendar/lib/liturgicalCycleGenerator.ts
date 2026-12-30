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

export type DailyYearPlanItem = {
  calendarKey: string
  color: LiturgicalDay['color']
  liturgicalYear: number
  rank: LiturgicalDay['rank']
  reason: string | null
  status: CyclePlanStatus
  targetDate: string
  title: string
  titleEnglish: string
}

export type FullYearDailyPlan = {
  counts: Record<CyclePlanStatus, number>
  existingDraftCount: number
  items: DailyYearPlanItem[]
  targetEndDate: string
  targetStartDate: string
  targetYear: number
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
  // Solemnities, major feasts, and Triduum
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
  holy_monday: 'Thứ Hai Tuần Thánh',
  holy_tuesday: 'Thứ Ba Tuần Thánh',
  holy_wednesday: 'Thứ Tư Tuần Thánh',
  holy_thursday: 'Thứ Năm Tuần Thánh',
  friday_of_the_passion_of_the_lord: 'Thứ Sáu Tuần Thánh',
  holy_saturday: 'Thứ Bảy Tuần Thánh — Vọng Phục Sinh',
  easter_sunday: 'Chúa Nhật Phục Sinh',
  easter_monday: 'Thứ Hai trong Tuần Bát Nhật Phục Sinh',
  easter_tuesday: 'Thứ Ba trong Tuần Bát Nhật Phục Sinh',
  easter_wednesday: 'Thứ Tư trong Tuần Bát Nhật Phục Sinh',
  easter_thursday: 'Thứ Năm trong Tuần Bát Nhật Phục Sinh',
  easter_friday: 'Thứ Sáu trong Tuần Bát Nhật Phục Sinh',
  easter_saturday: 'Thứ Bảy trong Tuần Bát Nhật Phục Sinh',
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

  // Feasts
  andrew_apostle: 'Thánh Anrê, Tông Đồ',
  our_lady_of_guadalupe: 'Đức Mẹ Guadalupe',
  stephen_the_first_martyr: 'Thánh Têphanô, Tử Đạo Tiên Khởi',
  john_apostle: 'Thánh Gioan, Tông Đồ, Thánh Sử',
  holy_innocents_martyrs: 'Các Thánh Anh Hài, Tử Đạo',
  conversion_of_saint_paul_the_apostle: 'Thánh Phaolô Tông Đồ Trở Lại',
  presentation_of_the_lord: 'Lễ Dâng Chúa Giêsu trong Đền Thánh',
  chair_of_saint_peter_the_apostle: 'Lễ Lập Tông Tòa Thánh Phêrô',
  mark_evangelist: 'Thánh Máccô, Thánh Sử',
  philip_and_james_apostles: 'Thánh Philípphê và Thánh Giacôbê, Tông Đồ',
  matthias_apostle: 'Thánh Mátthia, Tông Đồ',
  visitation_of_mary: 'Lễ Đức Maria Thăm Viếng Bà Êlisabét',
  thomas_apostle: 'Thánh Tôma, Tông Đồ',
  mary_magdalene: 'Thánh Maria Mađalêna',
  james_apostle: 'Thánh Giacôbê, Tông Đồ',
  lawrence_of_rome_deacon: 'Thánh Laurensô, Phó Tế, Tử Đạo',
  bartholomew_apostle: 'Thánh Batôlômêô, Tông Đồ',
  nativity_of_the_blessed_virgin_mary: 'Lễ Sinh Nhật Đức Trinh Nữ Maria',
  exaltation_of_the_holy_cross: 'Lễ Suy Tôn Thánh Giá',
  matthew_apostle: 'Thánh Mátthêu, Tông Đồ, Thánh Sử',
  michael_gabriel_and_raphael_archangels: 'Các Tổng Lãnh Thiên Thần Micae, Gabriel và Raphael',
  luke_evangelist: 'Thánh Luca, Thánh Sử',
  simon_and_jude_apostles: 'Thánh Simon và Thánh Giuđa, Tông Đồ',
  dedication_of_the_lateran_basilica: 'Lễ Cung Hiến Thánh Đường Latêranô',

  // Obligatory memorials (General Roman & United States)
  francis_xavier_priest: 'Thánh Phanxicô Xaviê, Linh Mục',
  ambrose_of_milan_bishop: 'Thánh Ambrôsiô, Giám Mục, Tiến Sĩ Hội Thánh',
  lucy_of_syracuse_virgin: 'Thánh Lucia, Trinh Nữ, Tử Đạo',
  john_of_the_cross_priest: 'Thánh Gioan Thánh Giá, Linh Mục, Tiến Sĩ Hội Thánh',
  basil_the_great_and_gregory_nazianzen_bishops:
    'Thánh Basiliô Cả và Thánh Grêgôriô Nadien, Giám Mục, Tiến Sĩ Hội Thánh',
  elizabeth_ann_seton_religious: 'Thánh Êlisabét An Seton, Nữ Tu',
  john_nepomucene_neumann_bishop: 'Thánh Gioan Neumann, Giám Mục',
  anthony_of_egypt_abbot: 'Thánh Antôn, Viện Phụ',
  agnes_of_rome_virgin: 'Thánh Anê, Trinh Nữ, Tử Đạo',
  francis_de_sales_bishop: 'Thánh Phanxicô Salêsiô, Giám Mục, Tiến Sĩ Hội Thánh',
  timothy_of_ephesus_and_titus_of_crete_bishops: 'Thánh Timôthêô và Thánh Titô, Giám Mục',
  thomas_aquinas_priest: 'Thánh Tôma Aquinô, Linh Mục, Tiến Sĩ Hội Thánh',
  john_bosco_priest: 'Thánh Gioan Bôscô, Linh Mục',
  agatha_of_sicily_virgin: 'Thánh Agata, Trinh Nữ, Tử Đạo',
  paul_miki_and_companions_martyrs: 'Thánh Phaolô Miki và Các Bạn Tử Đạo',
  scholastica_of_nursia_virgin: 'Thánh Côlastica, Trinh Nữ',
  cyril_constantine_the_philosopher_monk_and_methodius_michael_of_thessaloniki_bishop:
    'Thánh Cyrillô, Đan Sĩ, và Thánh Mêtôđiô, Giám Mục',
  polycarp_of_smyrna_bishop: 'Thánh Pôlycáp, Giám Mục, Tử Đạo',
  john_baptist_de_la_salle_priest: 'Thánh Gioan Baotixita Lasan, Linh Mục',
  stanislaus_of_szczepanow_bishop: 'Thánh Stanislaô, Giám Mục, Tử Đạo',
  catherine_of_siena_virgin: 'Thánh Catarina Siêna, Trinh Nữ, Tiến Sĩ Hội Thánh',
  athanasius_of_alexandria_bishop: 'Thánh Athanasiô, Giám Mục, Tiến Sĩ Hội Thánh',
  mary_mother_of_the_church: 'Đức Trinh Nữ Maria, Mẹ Hội Thánh',
  philip_neri_priest: 'Thánh Philípphê Nêri, Linh Mục',
  justin_martyr: 'Thánh Giustinô, Tử Đạo',
  charles_lwanga_and_companions_martyrs: 'Thánh Carôlô Lwanga và Các Bạn Tử Đạo',
  boniface_of_mainz_bishop: 'Thánh Bônifatiô, Giám Mục, Tử Đạo',
  immaculate_heart_of_mary: 'Trái Tim Vô Nhiễm Đức Mẹ',
  barnabas_apostle: 'Thánh Barnaba, Tông Đồ',
  anthony_of_padua_priest: 'Thánh Antôn Pađôva, Linh Mục, Tiến Sĩ Hội Thánh',
  aloysius_gonzaga_religious: 'Thánh Luy Gôngdaga, Tu Sĩ',
  irenaeus_of_lyon_bishop: 'Thánh Irênê, Giám Mục, Tử Đạo, Tiến Sĩ Hội Thánh',
  benedict_of_nursia_abbot: 'Thánh Biển Đức, Viện Phụ',
  kateri_tekakwitha_virgin: 'Thánh Kateri Tekakwitha, Trinh Nữ',
  bonaventure_of_bagnoregio_bishop: 'Thánh Bônaventura, Giám Mục, Tiến Sĩ Hội Thánh',
  joachim_and_anne_parents_of_mary: 'Thánh Gioakim và Thánh Anna, Song Thân Đức Maria',
  martha_of_bethany_mary_of_bethany_and_lazarus_of_bethany:
    'Thánh Mácta, Thánh Maria và Thánh Ladarô',
  ignatius_of_loyola_priest: 'Thánh Inhaxiô Loyôla, Linh Mục',
  alphonsus_mary_liguori_bishop: 'Thánh Anphongsô Maria Ligôri, Giám Mục, Tiến Sĩ Hội Thánh',
  john_mary_vianney_priest: 'Thánh Gioan Maria Vianney, Linh Mục',
  dominic_de_guzman_priest: 'Thánh Đa Minh, Linh Mục',
  clare_of_assisi_virgin: 'Thánh Clara, Trinh Nữ',
  maximilian_mary_raymund_kolbe_priest: 'Thánh Maximiliânô Maria Kolbê, Linh Mục, Tử Đạo',
  bernard_of_clairvaux_abbot: 'Thánh Bênađô, Viện Phụ, Tiến Sĩ Hội Thánh',
  pius_x_pope: 'Thánh Piô X, Giáo Hoàng',
  queenship_of_the_blessed_virgin_mary: 'Đức Maria Nữ Vương',
  monica_of_hippo: 'Thánh Mônica',
  augustine_of_hippo_bishop: 'Thánh Augustinô, Giám Mục, Tiến Sĩ Hội Thánh',
  passion_of_saint_john_the_baptist: 'Thánh Gioan Tẩy Giả Bị Trảm Quyết',
  gregory_i_the_great_pope: 'Thánh Grêgôriô Cả, Giáo Hoàng, Tiến Sĩ Hội Thánh',
  peter_claver_priest: 'Thánh Phêrô Claver, Linh Mục',
  john_chrysostom_bishop: 'Thánh Gioan Kim Khẩu, Giám Mục, Tiến Sĩ Hội Thánh',
  our_lady_of_sorrows: 'Đức Mẹ Sầu Bi',
  cornelius_i_pope_and_cyprian_of_carthage_bishop_martyrs:
    'Thánh Cornêliô, Giáo Hoàng, và Thánh Cyprianô, Giám Mục, Tử Đạo',
  andrew_kim_tae_gon_priest_paul_chong_ha_sang_and_companions_martyrs:
    'Thánh Anrê Kim Têgon, Linh Mục, Thánh Phaolô Chông Hasang và Các Bạn Tử Đạo',
  pius_francesco_forgione_priest: 'Thánh Piô Năm Dấu, Linh Mục',
  vincent_de_paul_priest: 'Thánh Vinh Sơn Phaolô, Linh Mục',
  jerome_of_stridon_priest: 'Thánh Giêrônimô, Linh Mục, Tiến Sĩ Hội Thánh',
  therese_of_the_child_jesus_and_the_holy_face_of_lisieux_virgin:
    'Thánh Têrêsa Hài Đồng Giêsu, Trinh Nữ, Tiến Sĩ Hội Thánh',
  holy_guardian_angels: 'Các Thiên Thần Hộ Thủ',
  francis_of_assisi: 'Thánh Phanxicô Assisi',
  our_lady_of_the_rosary: 'Đức Mẹ Mân Côi',
  teresa_of_jesus_of_avila_virgin: 'Thánh Têrêsa Giêsu, Trinh Nữ, Tiến Sĩ Hội Thánh',
  ignatius_of_antioch_bishop: 'Thánh Inhaxiô Antiôkia, Giám Mục, Tử Đạo',
  john_de_brebeuf_isaac_jogues_priests_and_companions_martyrs:
    'Thánh Gioan Brêbơf, Thánh Isaac Giôgơ, Linh Mục, và Các Bạn Tử Đạo',
  charles_borromeo_bishop: 'Thánh Carôlô Bôrômêô, Giám Mục',
  leo_i_the_great_pope: 'Thánh Lêô Cả, Giáo Hoàng, Tiến Sĩ Hội Thánh',
  martin_of_tours_bishop: 'Thánh Máctinô Thành Tours, Giám Mục',
  josaphat_kuntsevych_bishop: 'Thánh Giôsaphát, Giám Mục, Tử Đạo',
  frances_xavier_cabrini_virgin: 'Thánh Phanxica Xaviê Cabrini, Trinh Nữ',
  elizabeth_of_hungary_religious: 'Thánh Êlisabét Hunggari, Nữ Tu',
  presentation_of_the_blessed_virgin_mary: 'Đức Mẹ Dâng Mình trong Đền Thánh',
  cecilia_of_rome_virgin: 'Thánh Cêcilia, Trinh Nữ, Tử Đạo',
  andrew_dung_lac_priest_and_companions_martyrs:
    'Thánh Anrê Dũng Lạc, Linh Mục, và Các Bạn Tử Đạo',
}

const VIETNAMESE_WEEKDAY_NAMES: Record<string, string> = {
  monday: 'Thứ Hai',
  tuesday: 'Thứ Ba',
  wednesday: 'Thứ Tư',
  thursday: 'Thứ Năm',
  friday: 'Thứ Sáu',
  saturday: 'Thứ Bảy',
}

const VIETNAMESE_WEEKDAY_BY_UTC_DAY = [
  'Chúa Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const

const VIETNAMESE_SEASON_LABELS: Record<string, string> = {
  advent: 'Mùa Vọng',
  lent: 'Mùa Chay',
  easter_time: 'Mùa Phục Sinh',
  ordinary_time: 'Thường Niên',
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

function getVietnameseWeekdayForDate(dateKey: string): string {
  const utcDay = new Date(`${dateKey.slice(0, 10)}T12:00:00Z`).getUTCDay()
  return VIETNAMESE_WEEKDAY_BY_UTC_DAY[utcDay] ?? 'Ngày'
}

export function getVietnameseLiturgicalTitle(day: RomcalDay): string | null {
  const staticTitle = VIETNAMESE_TITLES[day.id]

  if (staticTitle) return staticTitle

  const sundayPatterns: Array<[RegExp, (number: number) => string]> = [
    [/^advent_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Mùa Vọng`],
    [/^lent_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Mùa Chay`],
    [/^easter_time_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Phục Sinh`],
    [/^ordinary_time_(\d+)_sunday$/, (week) => `Chúa Nhật ${toRomanNumeral(week)} Thường Niên`],
  ]

  for (const [pattern, createTitle] of sundayPatterns) {
    const match = day.id.match(pattern)
    if (match?.[1]) return createTitle(Number(match[1]))
  }

  const weekdayMatch = day.id.match(
    /^(advent|lent|easter_time|ordinary_time)_(\d+)_(monday|tuesday|wednesday|thursday|friday|saturday)$/,
  )
  if (weekdayMatch?.[1] && weekdayMatch[2] && weekdayMatch[3]) {
    const weekday = VIETNAMESE_WEEKDAY_NAMES[weekdayMatch[3]]
    const seasonLabel = VIETNAMESE_SEASON_LABELS[weekdayMatch[1]]
    if (weekday && seasonLabel) {
      return `${weekday} Tuần ${toRomanNumeral(Number(weekdayMatch[2]))} ${seasonLabel}`
    }
  }

  const adventDecemberMatch = day.id.match(/^advent_december_(\d+)$/)
  if (adventDecemberMatch?.[1]) {
    const weekday = getVietnameseWeekdayForDate(day.date)
    return `${weekday}, Ngày ${Number(adventDecemberMatch[1])} tháng 12 — Mùa Vọng`
  }

  const christmasOctaveMatch = day.id.match(/^christmas_octave_day_(\d+)$/)
  if (christmasOctaveMatch?.[1]) {
    const weekday = getVietnameseWeekdayForDate(day.date)
    return `${weekday} trong Tuần Bát Nhật Giáng Sinh`
  }

  const christmasJanuaryMatch = day.id.match(/^christmas_time_january_(\d+)$/)
  if (christmasJanuaryMatch?.[1]) {
    const weekday = getVietnameseWeekdayForDate(day.date)
    return `${weekday}, Ngày ${Number(christmasJanuaryMatch[1])} tháng 1 — Mùa Giáng Sinh`
  }

  const afterEpiphanyMatch = day.id.match(
    /^(monday|tuesday|wednesday|thursday|friday|saturday)_after_epiphany$/,
  )
  if (afterEpiphanyMatch?.[1]) {
    const weekday = VIETNAMESE_WEEKDAY_NAMES[afterEpiphanyMatch[1]]
    if (weekday) return `${weekday} sau Lễ Hiển Linh`
  }

  const afterAshWednesdayMatch = day.id.match(/^(thursday|friday|saturday)_after_ash_wednesday$/)
  if (afterAshWednesdayMatch?.[1]) {
    const weekday = VIETNAMESE_WEEKDAY_NAMES[afterAshWednesdayMatch[1]]
    if (weekday) return `${weekday} sau Thứ Tư Lễ Tro`
  }

  return null
}

export function getPrimaryCalendarDay(candidates: RomcalDay[] | undefined): RomcalDay | null {
  if (!candidates?.length) return null
  return candidates.find((candidate) => !candidate.isOptional) ?? candidates[0] ?? null
}

export function buildFullYearDailyPlan({
  calendar,
  existingDraftCount = 0,
  existingTargetDates,
  targetYear,
}: {
  calendar: LiturgicalCalendar
  existingDraftCount?: number
  existingTargetDates: Set<string>
  targetYear: number
}): FullYearDailyPlan {
  const { startDate, endDate } = getLiturgicalYearRange(calendar)
  const sortedDates = Object.keys(calendar).sort()
  const items: DailyYearPlanItem[] = []

  for (const date of sortedDates) {
    const day = getPrimaryCalendarDay(calendar[date])
    if (!day) continue

    const isConflict = existingTargetDates.has(date)
    const status: CyclePlanStatus = isConflict ? 'conflict' : 'ready'
    const title = getVietnameseLiturgicalTitle(day) || day.name

    items.push({
      calendarKey: day.id,
      color: getPayloadColor(day),
      liturgicalYear: targetYear,
      rank: getPayloadRank(day),
      reason: isConflict ? 'A Liturgical Day already exists for this date.' : null,
      status,
      targetDate: date,
      title,
      titleEnglish: day.name,
    })
  }

  return {
    counts: {
      ready: items.filter((item) => item.status === 'ready').length,
      conflict: items.filter((item) => item.status === 'conflict').length,
      unmatched: 0,
    },
    existingDraftCount,
    items,
    targetEndDate: endDate,
    targetStartDate: startDate,
    targetYear,
  }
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
