import ExcelJS, { type Cell, type Row, type Worksheet } from 'exceljs'
import type { Payload } from 'payload'

import type { LiturgicalDay, ParishEvent } from '@/payload-types'
import { parseCalendarGroups, type CalendarGroup } from '@/features/calendar/calendarGroups'
import { getEventDateKey, getLiturgicalDateKey } from '@/features/calendar/lib/groupCalendarEntries'
import { getSongMomentId, getSongMomentValue } from '@/features/calendar/lib/songMoment'

import { SONG_MOMENTS, type SongMoment } from './types'
import {
  CALENDAR_WORKBOOK_FIRST_DATA_ROW,
  CALENDAR_WORKBOOK_FORMAT,
  CALENDAR_WORKBOOK_HEADER_ROW,
  CALENDAR_WORKBOOK_SHEETS,
  CALENDAR_WORKBOOK_VERSION,
  PARISH_EVENT_CATEGORIES,
} from './workbookContract'

type ImportAction = 'create' | 'error' | 'skip' | 'update'

export type CalendarImportItem = {
  action: ImportAction
  label: string
  message: string
  row: number
  sheet: string
}

export type CalendarImportPreview = {
  canApply: boolean
  items: CalendarImportItem[]
  summary: Record<ImportAction, number>
  workbook: { from: string; to: string; version: number }
}

type LiturgicalChanges = {
  data: Partial<LiturgicalDay>
  doc: LiturgicalDay
}

type EventOperation =
  | { action: 'create'; data: Omit<ParishEvent, 'createdAt' | 'id' | 'updatedAt'> }
  | { action: 'update'; data: Partial<ParishEvent>; id: ParishEvent['id'] }

type PreparedImport = {
  eventOperations: EventOperation[]
  liturgicalChanges: Map<string, LiturgicalChanges>
  preview: CalendarImportPreview
}

const CATEGORY_LABELS = new Map(
  PARISH_EVENT_CATEGORIES.flatMap((value) => [
    [value, value],
    [value.replaceAll('-', ' '), value],
    [
      {
        community: 'community life',
        formation: 'faith formation',
        ministry: 'ministry gathering',
        service: 'service & outreach',
        worship: 'worship & prayer',
      }[value],
      value,
    ],
  ]),
)

function text(cell: Cell): string {
  if (cell.value && typeof cell.value === 'object' && 'text' in cell.value) {
    return String(cell.value.text ?? '').trim()
  }
  return cell.text.trim()
}

function url(cell: Cell): string | null {
  if (cell.value && typeof cell.value === 'object' && 'hyperlink' in cell.value) {
    return String(cell.value.hyperlink || '').trim() || null
  }
  return text(cell) || null
}

function headerMap(worksheet: Worksheet): Map<string, number> {
  const headers = new Map<string, number>()
  worksheet.getRow(CALENDAR_WORKBOOK_HEADER_ROW).eachCell((cell, column) => {
    headers.set(text(cell).toLowerCase(), column)
  })
  return headers
}

function cell(row: Row, headers: Map<string, number>, name: string): Cell {
  const column = headers.get(name.toLowerCase())
  if (!column) throw new Error(`The “${name}” column is missing.`)
  return row.getCell(column)
}

function dateKey(value: Cell): string | null {
  if (value.value instanceof Date) {
    return value.value.toISOString().slice(0, 10)
  }
  const candidate = text(value)
  if (!candidate) return null
  const iso = candidate.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
  if (iso) return iso
  const parsed = new Date(candidate)
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10)
}

function wallTimeToISO(value: Cell | Date, fallbackDate: string): string | null {
  let parts: [number, number, number, number, number, number]
  const rawValue = value instanceof Date ? value : value.value

  if (rawValue instanceof Date) {
    parts = [
      rawValue.getUTCFullYear(),
      rawValue.getUTCMonth() + 1,
      rawValue.getUTCDate(),
      rawValue.getUTCHours(),
      rawValue.getUTCMinutes(),
      rawValue.getUTCSeconds(),
    ]
  } else {
    const candidate = value instanceof Date ? '' : text(value)
    if (!candidate) return null
    const parsed = new Date(candidate)
    if (Number.isNaN(parsed.getTime())) return null
    parts = [
      parsed.getFullYear(),
      parsed.getMonth() + 1,
      parsed.getDate(),
      parsed.getHours(),
      parsed.getMinutes(),
      parsed.getSeconds(),
    ]
  }

  if (parts[0] < 1900) {
    const [year, month, day] = fallbackDate.split('-').map(Number)
    parts[0] = year
    parts[1] = month
    parts[2] = day
  }

  const desired = Date.UTC(parts[0], parts[1] - 1, parts[2], parts[3], parts[4], parts[5])
  let result = desired
  const formatter = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    timeZone: 'America/New_York',
    year: 'numeric',
  })

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const rendered = formatter.formatToParts(new Date(result))
    const get = (type: Intl.DateTimeFormatPartTypes) =>
      Number(rendered.find((part) => part.type === type)?.value ?? 0)
    const observed = Date.UTC(
      get('year'),
      get('month') - 1,
      get('day'),
      get('hour') % 24,
      get('minute'),
      get('second'),
    )
    result += desired - observed
  }

  return new Date(result).toISOString()
}

function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== 'id')
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, normalize(entry)]),
    )
  }
  return value ?? null
}

function same(left: unknown, right: unknown): boolean {
  return JSON.stringify(normalize(left)) === JSON.stringify(normalize(right))
}

function addItem(items: CalendarImportItem[], item: CalendarImportItem) {
  items.push(item)
}

async function prepareCalendarImport(payload: Payload, input: Buffer): Promise<PreparedImport> {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(input)
  const metadata = workbook.getWorksheet(CALENDAR_WORKBOOK_SHEETS.metadata)
  const values = new Map<string, string>()
  metadata?.eachRow((row) => values.set(text(row.getCell(1)), text(row.getCell(2))))

  if (values.get('format') !== CALENDAR_WORKBOOK_FORMAT) {
    throw new Error(
      'This is not a CHỨNG NHÂN round-trip calendar workbook. Export a fresh report first.',
    )
  }
  const workbookVersion = Number(values.get('version'))
  if (![1, CALENDAR_WORKBOOK_VERSION].includes(workbookVersion)) {
    throw new Error(
      'This workbook version is no longer supported. Export a fresh report and try again.',
    )
  }

  const songsSheet = workbook.getWorksheet(CALENDAR_WORKBOOK_SHEETS.songs)
  const activitiesSheet = workbook.getWorksheet(CALENDAR_WORKBOOK_SHEETS.activities)
  const resourcesSheet = workbook.getWorksheet(CALENDAR_WORKBOOK_SHEETS.resources)
  if (!songsSheet || !activitiesSheet || !resourcesSheet) {
    throw new Error('One or more import sheets are missing. Export a fresh report and try again.')
  }

  const from = values.get('from') || ''
  const to = values.get('to') || ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    throw new Error(
      'The workbook reporting period is invalid. Export a fresh report and try again.',
    )
  }
  if (songsSheet.rowCount + activitiesSheet.rowCount + resourcesSheet.rowCount > 5000) {
    throw new Error('This workbook contains too many rows to import safely.')
  }
  const liturgicalResult = await payload.find({
    collection: 'liturgical-days',
    depth: 0,
    draft: true,
    limit: 1500,
    overrideAccess: true,
    pagination: false,
    where: {
      and: [
        { date: { greater_than_equal: `${from}T00:00:00.000Z` } },
        { date: { less_than_equal: `${to}T23:59:59.999Z` } },
      ],
    },
  })
  const liturgyByID = new Map(liturgicalResult.docs.map((doc) => [String(doc.id), doc]))
  const liturgyByDate = new Map(
    liturgicalResult.docs.map((doc) => [
      getLiturgicalDateKey(doc.date) || doc.date.slice(0, 10),
      doc,
    ]),
  )
  const [hymnsResult, massMomentsResult] = await Promise.all([
    payload.find({
      collection: 'hymns',
      depth: 0,
      draft: true,
      limit: 100,
      overrideAccess: true,
      pagination: false,
    }),
    payload.find({
      collection: 'mass-moments',
      depth: 0,
      limit: 100,
      overrideAccess: true,
      pagination: false,
    }),
  ])
  const hymnByTitle = new Map(hymnsResult.docs.map((hymn) => [hymn.title, hymn]))
  const massMomentByValue = new Map(
    massMomentsResult.docs.flatMap((moment) =>
      moment.value ? [[moment.value, moment] as const] : [],
    ),
  )
  const liturgicalChanges = new Map<string, LiturgicalChanges>()
  const eventOperations: EventOperation[] = []
  const items: CalendarImportItem[] = []

  const resolveLiturgy = (row: Row, headers: Map<string, number>) => {
    const id = text(cell(row, headers, 'Record ID'))
    const date = dateKey(cell(row, headers, 'Date'))
    return (id && liturgyByID.get(id)) || (date && liturgyByDate.get(date)) || null
  }

  const mergeLiturgy = (
    doc: LiturgicalDay,
    changes: Partial<LiturgicalDay>,
    item: Omit<CalendarImportItem, 'action' | 'message'>,
  ) => {
    const key = String(doc.id)
    const pending = liturgicalChanges.get(key) ?? { data: {}, doc }
    let changed = false
    let conflict = false
    for (const [field, next] of Object.entries(changes)) {
      const typedField = field as keyof LiturgicalDay
      if (same(doc[typedField], next)) continue
      if (Object.prototype.hasOwnProperty.call(pending.data, field)) {
        if (!same(pending.data[typedField], next)) conflict = true
        else changed = true
        continue
      }
      pending.data[typedField] = next as never
      changed = true
    }
    liturgicalChanges.set(key, pending)
    addItem(items, {
      ...item,
      action: conflict ? 'error' : changed ? 'update' : 'skip',
      message: conflict
        ? 'The same field has conflicting edits on another sheet.'
        : changed
          ? 'Will update this Liturgical Day as a draft.'
          : 'No changes detected.',
    })
  }

  const songHeaders = headerMap(songsSheet)
  songsSheet.eachRow((row, rowNumber) => {
    if (rowNumber < CALENDAR_WORKBOOK_FIRST_DATA_ROW || !text(cell(row, songHeaders, 'Date')))
      return
    const doc = resolveLiturgy(row, songHeaders)
    const label = text(cell(row, songHeaders, 'Celebration')) || `Row ${rowNumber}`
    if (!doc) {
      addItem(items, {
        action: 'error',
        label,
        message: 'No matching Liturgical Day was found. Keep the hidden Record ID and date intact.',
        row: rowNumber,
        sheet: songsSheet.name,
      })
      return
    }
    const songHeadersByMoment: Record<SongMoment, string> = {
      entrance: 'Nhập lễ / Entrance',
      'responsorial-psalm': 'Đáp ca / Responsorial Psalm',
      offertory: 'Dâng lễ / Offertory',
      communion: 'Hiệp lễ / Communion',
      recessional: 'Kết lễ / Recessional',
    }
    const existingByMoment = new Map(
      (doc.parishSongSet ?? []).flatMap((song) => {
        const value = getSongMomentValue(song.moment)
        const momentID = getSongMomentId(song.moment)
        const hymnID = typeof song.hymn === 'number' ? song.hymn : song.hymn?.id
        return value && momentID && hymnID
          ? [[value, { hymn: hymnID, moment: momentID }] as const]
          : []
      }),
    )
    const parishSongSet = SONG_MOMENTS.flatMap((moment) => {
      const title = text(cell(row, songHeaders, songHeadersByMoment[moment]))
      const momentID = massMomentByValue.get(moment)?.id
      if (!title || !momentID) return []

      const hymn = hymnByTitle.get(title)
      if (hymn) return [{ hymn: hymn.id, moment: momentID }]

      // Keep an existing selection when the workbook title no longer matches a hymn.
      const existing = existingByMoment.get(moment)
      return existing ? [existing] : []
    })
    mergeLiturgy(
      doc,
      { parishSongSet, parishSongSetPDFURL: url(cell(row, songHeaders, 'Songbook PDF')) },
      { label, row: rowNumber, sheet: songsSheet.name },
    )
  })

  const resourceHeaders = headerMap(resourcesSheet)
  resourcesSheet.eachRow((row, rowNumber) => {
    if (rowNumber < CALENDAR_WORKBOOK_FIRST_DATA_ROW || !text(cell(row, resourceHeaders, 'Date')))
      return
    const doc = resolveLiturgy(row, resourceHeaders)
    const label = text(cell(row, resourceHeaders, 'Vietnamese Celebration')) || `Row ${rowNumber}`
    if (!doc) {
      addItem(items, {
        action: 'error',
        label,
        message: 'No matching Liturgical Day was found. Keep the hidden Record ID and date intact.',
        row: rowNumber,
        sheet: resourcesSheet.name,
      })
      return
    }
    const readingsURL = url(cell(row, resourceHeaders, 'Vietnamese Readings'))
    if (!readingsURL) {
      addItem(items, {
        action: 'error',
        label,
        message: 'Vietnamese Readings is required.',
        row: rowNumber,
        sheet: resourcesSheet.name,
      })
      return
    }
    mergeLiturgy(
      doc,
      {
        parishSongSetPDFURL: url(cell(row, resourceHeaders, 'Parish Songbook PDF')),
        preparationNotes: text(cell(row, resourceHeaders, 'Preparation Notes')) || null,
        readingsURL,
        suggestedSongsURL: url(cell(row, resourceHeaders, 'Suggested Songs')),
      },
      { label, row: rowNumber, sheet: resourcesSheet.name },
    )
  })

  const activityHeaders = headerMap(activitiesSheet)
  for (
    let rowNumber = CALENDAR_WORKBOOK_FIRST_DATA_ROW;
    rowNumber <= activitiesSheet.rowCount;
    rowNumber += 1
  ) {
    const row = activitiesSheet.getRow(rowNumber)
    const title = text(cell(row, activityHeaders, 'Activity'))
    const id = text(cell(row, activityHeaders, 'Record ID'))
    if (!title && !id) continue
    const calendarDate = dateKey(cell(row, activityHeaders, 'Calendar Date'))
    const categoryText = text(cell(row, activityHeaders, 'Category')).toLowerCase()
    const category = CATEGORY_LABELS.get(categoryText)
    const calendars =
      workbookVersion >= 2
        ? parseCalendarGroups(text(cell(row, activityHeaders, 'Shared Calendars')))
        : { groups: ['parish'] as CalendarGroup[], invalid: [] }
    const allDay = /^yes|true|1$/i.test(text(cell(row, activityHeaders, 'All Day')))
    const label = title || `Row ${rowNumber}`
    if (!title || !calendarDate || !category) {
      addItem(items, {
        action: 'error',
        label,
        message: 'Activity, Calendar Date, and a valid Category are required.',
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    if (calendars.invalid.length) {
      addItem(items, {
        action: 'error',
        label,
        message: `Unknown shared calendar: ${calendars.invalid.join(', ')}. Use a calendar name from the Shared Calendars field.`,
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    if (calendarDate < from || calendarDate > to) {
      addItem(items, {
        action: 'error',
        label,
        message: `Calendar Date must stay within the exported period (${from} through ${to}).`,
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    const startAt =
      wallTimeToISO(cell(row, activityHeaders, 'Starts'), calendarDate) ||
      (allDay ? wallTimeToISO(new Date(`${calendarDate}T12:00:00Z`), calendarDate) : null)
    const endAt = wallTimeToISO(cell(row, activityHeaders, 'Ends'), calendarDate)
    if (!startAt) {
      addItem(items, {
        action: 'error',
        label,
        message: 'A start date and time is required unless the activity is marked All Day.',
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    if (getEventDateKey(startAt) !== calendarDate) {
      addItem(items, {
        action: 'error',
        label,
        message: 'Calendar Date must match the date in Starts.',
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    if (endAt && new Date(endAt) < new Date(startAt)) {
      addItem(items, {
        action: 'error',
        label,
        message: 'Ends must follow Starts.',
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    const data = {
      allDay,
      calendarGroups: calendars.groups,
      category,
      contactEmail: text(cell(row, activityHeaders, 'Contact')) || null,
      endAt,
      location: text(cell(row, activityHeaders, 'Location')) || null,
      ministryName: text(cell(row, activityHeaders, 'Ministry')) || null,
      registrationURL: url(cell(row, activityHeaders, 'Information')),
      startAt,
      summary: text(cell(row, activityHeaders, 'Summary')) || null,
      title,
    }
    if (!id) {
      eventOperations.push({ action: 'create', data: { ...data, _status: 'draft' } })
      addItem(items, {
        action: 'create',
        label,
        message: 'Will create a new Parish Event draft.',
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
      continue
    }
    try {
      const existing = await payload.findByID({
        collection: 'parish-events',
        depth: 0,
        draft: true,
        id,
        overrideAccess: true,
      })
      const comparable = Object.fromEntries(
        Object.keys(data).map((key) => [key, existing[key as keyof ParishEvent]]),
      )
      if (same(comparable, data)) {
        addItem(items, {
          action: 'skip',
          label,
          message: 'No changes detected.',
          row: rowNumber,
          sheet: activitiesSheet.name,
        })
      } else {
        eventOperations.push({
          action: 'update',
          data: { ...data, _status: 'draft' },
          id: existing.id,
        })
        addItem(items, {
          action: 'update',
          label,
          message: 'Will update this Parish Event as a draft.',
          row: rowNumber,
          sheet: activitiesSheet.name,
        })
      }
    } catch {
      addItem(items, {
        action: 'error',
        label,
        message: 'The hidden Record ID no longer matches a Parish Event.',
        row: rowNumber,
        sheet: activitiesSheet.name,
      })
    }
  }

  const summary: Record<ImportAction, number> = { create: 0, error: 0, skip: 0, update: 0 }
  for (const item of items) summary[item.action] += 1
  return {
    eventOperations,
    liturgicalChanges,
    preview: {
      canApply: summary.error === 0 && summary.create + summary.update > 0,
      items,
      summary,
      workbook: { from, to, version: workbookVersion },
    },
  }
}

export async function previewCalendarWorkbookImport(payload: Payload, input: Buffer) {
  return (await prepareCalendarImport(payload, input)).preview
}

export async function applyCalendarWorkbookImport(payload: Payload, input: Buffer) {
  const prepared = await prepareCalendarImport(payload, input)
  if (!prepared.preview.canApply) {
    throw new Error(
      prepared.preview.summary.error > 0
        ? 'Resolve the workbook errors before importing.'
        : 'No importable changes were found.',
    )
  }

  for (const { data, doc } of prepared.liturgicalChanges.values()) {
    if (Object.keys(data).length === 0) continue
    await payload.update({
      collection: 'liturgical-days',
      data: { ...data, _status: 'draft' },
      draft: true,
      id: doc.id,
      overrideAccess: true,
    })
  }
  for (const operation of prepared.eventOperations) {
    if (operation.action === 'create') {
      await payload.create({
        collection: 'parish-events',
        data: operation.data,
        draft: true,
        overrideAccess: true,
      })
    } else {
      await payload.update({
        collection: 'parish-events',
        data: operation.data,
        draft: true,
        id: operation.id,
        overrideAccess: true,
      })
    }
  }

  return {
    ...prepared.preview,
    applied: {
      created: prepared.eventOperations.filter((operation) => operation.action === 'create').length,
      updated:
        [...prepared.liturgicalChanges.values()].filter(({ data }) => Object.keys(data).length > 0)
          .length +
        prepared.eventOperations.filter((operation) => operation.action === 'update').length,
    },
  }
}
