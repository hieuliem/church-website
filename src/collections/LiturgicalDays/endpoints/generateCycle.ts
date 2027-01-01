import { revalidateTag } from 'next/cache'
import type { Endpoint, Payload } from 'payload'

import type { LiturgicalDay } from '@/payload-types'
import { canUseCalendarTools } from '@/access/roles'
import {
  buildFullYearDailyPlan,
  buildLiturgicalFoundationPlan,
  buildLiturgicalCyclePlan,
  DEFAULT_READINGS_URL,
  FOUNDATION_END_DATE,
  FOUNDATION_LITURGICAL_YEARS,
  FOUNDATION_START_DATE,
  generateRomanCalendar,
  getLiturgicalYearRange,
  getPayloadColor,
  getPayloadDateOnlyValue,
  getPayloadRank,
  getPayloadSeason,
  getPayloadSundayCycle,
  getPayloadWeekdayCycle,
  getPrimaryCalendarDay,
  getTargetCalendarDay,
  MAX_LITURGICAL_YEAR,
  MIN_LITURGICAL_YEAR,
  type FullYearDailyPlan,
  type LiturgicalCyclePlan,
  type LiturgicalFoundationPlan,
  type CustomMassInput,
} from '@/features/calendar/lib/liturgicalCycleGenerator'
import { getICatholicReadingsURL } from '@/features/calendar/lib/iCatholicReadings'
import { getSongMomentId } from '@/features/calendar/lib/songMoment'
import { PUBLIC_CONTENT_TAG } from '@/utilities/publicContentCache'

type GenerateCycleBody = {
  action?: unknown
  customMasses?: unknown
  mode?: unknown
  publish?: unknown
  publishExistingDrafts?: unknown
  targetYear?: unknown
}

type GeneratorMode = 'daily-year' | 'foundation' | 'renewal'

function expirePublicCalendarCache() {
  try {
    revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 })
  } catch (error) {
    if (error instanceof Error && error.message.includes('static generation store missing')) return
    throw error
  }
}

const LITURGICAL_COLORS: LiturgicalDay['color'][] = [
  'green',
  'white',
  'red',
  'violet',
  'rose',
  'gold',
]

function parseCustomMasses(value: unknown): CustomMassInput[] {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 25) {
    throw new Error('Add no more than 25 custom Masses at a time.')
  }

  return value.map((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Custom Mass ${index + 1} is invalid.`)
    }

    const candidate = entry as Record<string, unknown>
    const date = typeof candidate.date === 'string' ? candidate.date.trim() : ''
    const titleVietnamese =
      typeof candidate.titleVietnamese === 'string' ? candidate.titleVietnamese.trim() : ''
    const titleEnglish =
      typeof candidate.titleEnglish === 'string' ? candidate.titleEnglish.trim() : ''
    const color = LITURGICAL_COLORS.includes(candidate.color as LiturgicalDay['color'])
      ? (candidate.color as LiturgicalDay['color'])
      : 'white'

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
      throw new Error(`Choose a valid date for custom Mass ${index + 1}.`)
    }
    if (date < FOUNDATION_START_DATE || date > FOUNDATION_END_DATE) {
      throw new Error(
        `Custom Mass ${index + 1} must fall between ${FOUNDATION_START_DATE} and ${FOUNDATION_END_DATE}.`,
      )
    }
    if (!titleVietnamese || titleVietnamese.length > 200 || titleEnglish.length > 200) {
      throw new Error(`Custom Mass ${index + 1} needs a valid title.`)
    }

    return {
      clientID:
        typeof candidate.clientID === 'string' && candidate.clientID
          ? candidate.clientID.slice(0, 100)
          : `custom-${index + 1}`,
      color,
      date,
      titleEnglish: titleEnglish || null,
      titleVietnamese,
    }
  })
}

async function getCyclePlan(payload: Payload, targetYear: number) {
  const sourceYear = targetYear - 3
  const [sourceCalendar, targetCalendar] = await Promise.all([
    generateRomanCalendar(sourceYear),
    generateRomanCalendar(targetYear),
  ])
  const sourceRange = getLiturgicalYearRange(sourceCalendar)
  const targetRange = getLiturgicalYearRange(targetCalendar)

  const [sourceResult, targetResult] = await Promise.all([
    payload.find({
      collection: 'liturgical-days',
      depth: 0,
      draft: false,
      limit: 500,
      overrideAccess: true,
      pagination: false,
      sort: 'date',
      where: {
        and: [
          { date: { greater_than_equal: `${sourceRange.startDate}T00:00:00.000Z` } },
          { date: { less_than_equal: `${sourceRange.endDate}T23:59:59.999Z` } },
        ],
      },
    }),
    payload.find({
      collection: 'liturgical-days',
      depth: 0,
      draft: true,
      limit: 500,
      overrideAccess: true,
      pagination: false,
      where: {
        and: [
          { date: { greater_than_equal: `${targetRange.startDate}T00:00:00.000Z` } },
          { date: { less_than_equal: `${targetRange.endDate}T23:59:59.999Z` } },
        ],
      },
    }),
  ])

  const plan = buildLiturgicalCyclePlan({
    existingTargetDates: new Set(targetResult.docs.map((day) => day.date.slice(0, 10))),
    sourceCalendar,
    sourceDays: sourceResult.docs,
    sourceYear,
    targetCalendar,
    targetYear,
  })

  return {
    plan,
    sourceByID: new Map(sourceResult.docs.map((day) => [day.id, day])),
    targetCalendar,
  }
}

async function getFoundationPlan(payload: Payload, customMasses: CustomMassInput[]) {
  const calendarEntries = await Promise.all(
    FOUNDATION_LITURGICAL_YEARS.map(
      async (year) => [year, await generateRomanCalendar(year)] as const,
    ),
  )
  const calendars = new Map<number, Awaited<ReturnType<typeof generateRomanCalendar>>>(
    calendarEntries,
  )
  const firstCalendar = calendars.get(FOUNDATION_LITURGICAL_YEARS[0])
  const lastCalendar = calendars.get(FOUNDATION_LITURGICAL_YEARS.at(-1)!)

  if (!firstCalendar || !lastCalendar) {
    throw new Error('The initial three-year calendar could not be prepared.')
  }

  const foundationRange = {
    startDate: getLiturgicalYearRange(firstCalendar).startDate,
    endDate: getLiturgicalYearRange(lastCalendar).endDate,
  }
  const existingResult = await payload.find({
    collection: 'liturgical-days',
    depth: 0,
    draft: true,
    limit: 1000,
    overrideAccess: true,
    pagination: false,
    where: {
      and: [
        { date: { greater_than_equal: `${foundationRange.startDate}T00:00:00.000Z` } },
        { date: { less_than_equal: `${foundationRange.endDate}T23:59:59.999Z` } },
      ],
    },
  })

  return {
    calendars,
    plan: buildLiturgicalFoundationPlan({
      calendars,
      customMasses,
      existingTargetDates: new Set(existingResult.docs.map((day) => day.date.slice(0, 10))),
    }),
  }
}

async function getDailyYearPlan(payload: Payload, targetYear: number) {
  const calendar = await generateRomanCalendar(targetYear)
  const range = getLiturgicalYearRange(calendar)
  const existingResult = await payload.find({
    collection: 'liturgical-days',
    depth: 0,
    draft: true,
    limit: 500,
    overrideAccess: true,
    pagination: false,
    where: {
      and: [
        { date: { greater_than_equal: `${range.startDate}T00:00:00.000Z` } },
        { date: { less_than_equal: `${range.endDate}T23:59:59.999Z` } },
      ],
    },
  })

  const existingDrafts = existingResult.docs.filter((day) => day._status !== 'published')

  return {
    calendar,
    existingDrafts,
    plan: buildFullYearDailyPlan({
      calendar,
      existingDraftCount: existingDrafts.length,
      existingTargetDates: new Set(existingResult.docs.map((day) => day.date.slice(0, 10))),
      targetYear,
    }),
  }
}

function getCycleYear(value: unknown, minYear = MIN_LITURGICAL_YEAR + 3): number | null {
  const year = typeof value === 'number' ? value : Number(value)

  if (!Number.isInteger(year) || year < minYear || year > MAX_LITURGICAL_YEAR) {
    return null
  }

  return year
}

function getDailyYearResponse(plan: FullYearDailyPlan) {
  return {
    ...plan,
    mode: 'daily-year' as const,
    message:
      plan.counts.ready === 0 && plan.existingDraftCount === 0
        ? `Every day in liturgical year ${plan.targetYear} is already present and published.`
        : null,
  }
}

function getPlanResponse(plan: LiturgicalCyclePlan) {
  return {
    ...plan,
    message:
      plan.items.length === 0
        ? `No source records were found in liturgical year ${plan.sourceYear}.`
        : null,
  }
}

function getFoundationResponse(plan: LiturgicalFoundationPlan) {
  return {
    ...plan,
    mode: 'foundation' as const,
    message:
      plan.counts.unmatched > 0
        ? `${plan.counts.unmatched} celebration${plan.counts.unmatched === 1 ? '' : 's'} need a Vietnamese title and will remain untouched.`
        : null,
  }
}

export const generateLiturgicalCycleEndpoint: Endpoint = {
  path: '/generate-cycle',
  method: 'post',
  handler: async (req) => {
    if (!canUseCalendarTools(req)) {
      return Response.json({ message: 'Calendar Manager access required.' }, { status: 403 })
    }

    if (!req.json) {
      return Response.json({ message: 'Invalid request.' }, { status: 400 })
    }

    let body: GenerateCycleBody

    try {
      body = (await req.json()) as GenerateCycleBody
    } catch {
      return Response.json({ message: 'Invalid request.' }, { status: 400 })
    }

    const mode: GeneratorMode =
      body.mode === 'renewal'
        ? 'renewal'
        : body.mode === 'daily-year'
          ? 'daily-year'
          : 'foundation'
    const targetYear =
      mode === 'renewal'
        ? getCycleYear(body.targetYear, MIN_LITURGICAL_YEAR + 3)
        : mode === 'daily-year'
          ? getCycleYear(body.targetYear, MIN_LITURGICAL_YEAR)
          : null

    if ((mode === 'renewal' || mode === 'daily-year') && !targetYear) {
      const minYear = mode === 'renewal' ? MIN_LITURGICAL_YEAR + 3 : MIN_LITURGICAL_YEAR
      return Response.json(
        {
          message: `Choose a liturgical year ending between ${minYear} and ${MAX_LITURGICAL_YEAR}.`,
        },
        { status: 400 },
      )
    }

    const action = body.action === 'generate' ? 'generate' : 'preview'
    const publish = body.publish === true
    const publishExistingDrafts = publish && body.publishExistingDrafts === true
    let customMasses: CustomMassInput[] = []
    let activeItem: { date: string; title: string } | null = null

    if (mode === 'foundation') {
      try {
        customMasses = parseCustomMasses(body.customMasses)
      } catch (error) {
        return Response.json(
          { message: error instanceof Error ? error.message : 'Invalid custom Masses.' },
          { status: 400 },
        )
      }
    }

    try {
      if (mode === 'daily-year') {
        if (!targetYear) throw new Error('A target year is required for full-year generation.')

        const { calendar, existingDrafts, plan } = await getDailyYearPlan(req.payload, targetYear)

        if (action === 'preview') {
          return Response.json(getDailyYearResponse(plan))
        }

        const created: Array<{ date: string; id: number; title: string }> = []

        for (const item of plan.items.filter((candidate) => candidate.status === 'ready')) {
          activeItem = { date: item.targetDate, title: item.title }
          const targetDay = getPrimaryCalendarDay(calendar[item.targetDate])

          if (!targetDay) continue

          const createdDay = await req.payload.create({
            collection: 'liturgical-days',
            context: { disableRevalidate: true },
            draft: !publish,
            overrideAccess: true,
            data: {
              date: getPayloadDateOnlyValue(item.targetDate),
              titleVietnamese: item.title,
              titleEnglish: item.titleEnglish,
              season: getPayloadSeason(targetDay),
              rank: getPayloadRank(targetDay),
              color: getPayloadColor(targetDay),
              sundayCycle: getPayloadSundayCycle(targetDay),
              weekdayCycle: getPayloadWeekdayCycle(targetDay),
              liturgicalCalendarKey: item.calendarKey,
              readingsURL: getICatholicReadingsURL(item.targetDate),
              suggestedSongsURL: null,
              parishSongSetPDFURL: null,
              parishSongSet: [],
              preparationNotes: null,
              _status: publish ? 'published' : 'draft',
            } satisfies Omit<LiturgicalDay, 'createdAt' | 'id' | 'updatedAt'>,
          })

          created.push({
            id: createdDay.id,
            date: item.targetDate,
            title: createdDay.titleVietnamese,
          })
        }

        let publishedExistingDrafts = 0

        if (publishExistingDrafts) {
          for (const draftDay of existingDrafts) {
            activeItem = {
              date: draftDay.date.slice(0, 10),
              title: draftDay.titleVietnamese,
            }
            await req.payload.update({
              collection: 'liturgical-days',
              id: draftDay.id,
              context: { disableRevalidate: true },
              draft: false,
              overrideAccess: true,
              data: {
                _status: 'published',
              },
            })
            publishedExistingDrafts += 1
          }
        }

        if (publish && (created.length > 0 || publishedExistingDrafts > 0)) {
          expirePublicCalendarCache()
        }

        const statusWord = publish ? 'published' : 'draft'
        const parts: string[] = []
        if (created.length > 0) {
          parts.push(
            `${created.length} ${statusWord} Liturgical Day${created.length === 1 ? '' : 's'} created`,
          )
        }
        if (publishedExistingDrafts > 0) {
          parts.push(
            `${publishedExistingDrafts} existing draft${publishedExistingDrafts === 1 ? '' : 's'} published`,
          )
        }

        return Response.json({
          ...getDailyYearResponse(plan),
          created,
          published: publish,
          publishedExistingDrafts,
          message: parts.length
            ? `${parts.join(' and ')} for liturgical year ${targetYear}.`
            : `No changes were needed for liturgical year ${targetYear}.`,
        })
      }
      if (mode === 'foundation') {
        const { calendars, plan } = await getFoundationPlan(req.payload, customMasses)

        if (action === 'preview') {
          return Response.json(getFoundationResponse(plan))
        }

        const created: Array<{ date: string; id: number; title: string }> = []

        for (const item of plan.items.filter((candidate) => candidate.status === 'ready')) {
          activeItem = { date: item.targetDate, title: item.title }
          const calendar = calendars.get(item.liturgicalYear)
          const targetDay = calendar?.[item.targetDate]?.find((day) =>
            item.kind === 'custom' ? !day.isOptional : day.id === item.calendarKey,
          )

          if (!targetDay) continue

          const createdDay = await req.payload.create({
            collection: 'liturgical-days',
            context: { disableRevalidate: true },
            draft: true,
            overrideAccess: true,
            data: {
              date: getPayloadDateOnlyValue(item.targetDate),
              titleVietnamese: item.title,
              titleEnglish: item.titleEnglish,
              season: getPayloadSeason(targetDay),
              rank: item.kind === 'custom' ? 'feast' : getPayloadRank(targetDay),
              color: item.kind === 'custom' ? item.color || 'white' : getPayloadColor(targetDay),
              sundayCycle: getPayloadSundayCycle(targetDay),
              weekdayCycle: getPayloadWeekdayCycle(targetDay),
              liturgicalCalendarKey: item.kind === 'custom' ? null : item.calendarKey,
              readingsURL: DEFAULT_READINGS_URL,
              suggestedSongsURL: null,
              parishSongSetPDFURL: null,
              parishSongSet: [],
              preparationNotes: null,
              _status: 'draft',
            } satisfies Omit<LiturgicalDay, 'createdAt' | 'id' | 'updatedAt'>,
          })

          created.push({
            id: createdDay.id,
            date: item.targetDate,
            title: createdDay.titleVietnamese,
          })
        }

        return Response.json({
          ...getFoundationResponse(plan),
          created,
          message: `${created.length} draft Liturgical Day${created.length === 1 ? '' : 's'} created for the 2026–2028 A–B–C foundation.`,
        })
      }

      if (!targetYear) throw new Error('A target year is required for renewal.')

      const { plan, sourceByID, targetCalendar } = await getCyclePlan(req.payload, targetYear)

      if (action === 'preview') {
        return Response.json(getPlanResponse(plan))
      }

      const created: Array<{ date: string; id: number; title: string }> = []

      for (const item of plan.items.filter((candidate) => candidate.status === 'ready')) {
        activeItem = { date: item.targetDate || item.sourceDate, title: item.title }
        const source = sourceByID.get(item.sourceID)
        const targetDay = getTargetCalendarDay(targetCalendar, item)

        if (!source || !targetDay || !item.targetDate || !item.calendarKey) {
          continue
        }

        const createdDay = await req.payload.create({
          collection: 'liturgical-days',
          context: { disableRevalidate: true },
          draft: true,
          overrideAccess: true,
          data: {
            date: getPayloadDateOnlyValue(item.targetDate),
            titleVietnamese: source.titleVietnamese,
            titleEnglish: source.titleEnglish,
            season: getPayloadSeason(targetDay),
            rank: getPayloadRank(targetDay),
            color: getPayloadColor(targetDay),
            sundayCycle: getPayloadSundayCycle(targetDay),
            weekdayCycle: getPayloadWeekdayCycle(targetDay),
            liturgicalCalendarKey: item.calendarKey,
            readingsURL: source.readingsURL,
            suggestedSongsURL: source.suggestedSongsURL,
            parishSongSetPDFURL: source.parishSongSetPDFURL,
            parishSongSet: source.parishSongSet?.flatMap((song) => {
              const moment = getSongMomentId(song.moment)
              const hymn = typeof song.hymn === 'number' ? song.hymn : song.hymn?.id

              return moment ? [{ hymn: hymn ?? undefined, moment }] : []
            }),
            preparationNotes: null,
            _status: 'draft',
          } satisfies Omit<LiturgicalDay, 'createdAt' | 'id' | 'updatedAt'>,
        })

        created.push({
          id: createdDay.id,
          date: item.targetDate,
          title: createdDay.titleVietnamese,
        })
      }

      return Response.json({
        ...getPlanResponse(plan),
        created,
        message: `${created.length} draft Liturgical Day${created.length === 1 ? '' : 's'} created for ${targetYear}.`,
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Liturgical cycle generation failed.' })

      return Response.json(
        {
          message: activeItem
            ? `Generation stopped at ${activeItem.date} — ${activeItem.title}. Refresh the preview to resume safely; completed drafts will not be duplicated.`
            : 'Generation stopped before any drafts were created. Refresh the preview and try again.',
        },
        { status: 500 },
      )
    }
  },
}
